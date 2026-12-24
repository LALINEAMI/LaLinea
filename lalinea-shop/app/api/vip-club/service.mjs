import {orderHistory,voucherHistory} from './history.mjs';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createGame, applyMove, visibleGame } from './engine.mjs';

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const isId = x => typeof x === 'string' && UUID.test(x);
const digest = s => createHash('sha256').update(s).digest('hex');
const failures = {
  INVALID_REQUEST:[400,'Controlla i dati e riprova.'],
  INVALID_REWARD:[400,'Premio non disponibile.'],
  UNAUTHORIZED:[401,'Numero o PIN non corretti.'],
  SESSION_EXPIRED:[401,'Sessione terminata. Accedi di nuovo.'],
  FORBIDDEN:[403,'Richiesta non autorizzata.'],
  INVALID_PICKUP:[404,'Codice di ritiro non valido.'],
  ALREADY_USED:[409,'Codice già utilizzato. Non consegnare di nuovo il premio.'],
  BALANCE_CHANGED:[409,'Il saldo è cambiato. Aggiorna i punti e verifica il premio.'],
  INSUFFICIENT_POINTS:[409,'I punti disponibili non bastano per questo premio.'],
  REQUEST_CONFLICT:[409,'Richiesta già utilizzata. Controlla i tuoi premi.'],
  STALE_MOVE:[409,'Partita aggiornata. Ricontrolla la griglia.'],
  GAME_PAUSED:[503,'I giochi a punti sono temporaneamente sospesi.'],
  HISTORY_PAUSED:[503,'Storico non disponibile in questo momento. Riprova più tardi.'],
  GAME_EXPIRED:[410,'Partita scaduta. Avviane una nuova.'],
  GAME_NOT_FOUND:[404,'Partita non trovata.'],
  INVALID_GAME:[400,'Partita non valida.'],
  REWARD_PAUSED:[503,'Riscatto momentaneamente sospeso. I punti restano sul tuo conto.'],
  RATE_LIMITED:[429,'Troppi tentativi. Riprova tra cinque minuti.'],
  UNAVAILABLE:[503,'Servizio VIP momentaneamente non disponibile. Controlla il saldo e i premi prima di riprovare.']
};
class ClubError extends Error {
  constructor(code,msg,status) {
    const info=failures[code] || failures.UNAVAILABLE;
    super(msg || info[1]); this.status=status || info[0]; this.code=code;
  }
}
function fail(code){throw new ClubError(code)}
function must(ok){if(!ok)fail('INVALID_REQUEST')}
function checked(result){if(!result || result.error)fail('UNAVAILABLE');return result.data}
function play(fn){
  try{return fn()}catch(err){
    if(Number.isInteger(err?.status) && err.status>=400 && err.status<500)throw new ClubError(err.code,err.message,err.status);
    throw err;
  }
}
function reply(data,status=200){
  return Response.json(data,{status,headers:{
    'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin'
  }});
}
async function readBody(req) {
  // Next can use an internal URL behind a proxy. Check the browser's exact
  // public origin against Host and allow plain HTTP only on local loopback.
  const url=new URL(req.url), host=(req.headers.get('host')||url.host).toLowerCase();
  const local=/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host);
  const expected=(local && url.protocol==='http:'?'http://':'https://')+host;
  if(req.method!=='POST' || req.headers.get('origin')!==expected || url.search ||
     req.headers.get('sec-fetch-site')==='cross-site') fail('FORBIDDEN');
  must(/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''));
  must(Number(req.headers.get('content-length')||0)<=2048 && req.body);
  const reader=req.body.getReader(), data=[];
  let size=0;
  while(true){
    const chunk=await reader.read();
    if(chunk.done)break;
    size+=chunk.value.byteLength;
    if(size>2048){await reader.cancel();fail('INVALID_REQUEST')}
    data.push(chunk.value);
  }
  let body;
  try{body=JSON.parse(Buffer.concat(data).toString('utf8'))}catch{fail('INVALID_REQUEST')}
  must(body && typeof body==='object' && !Array.isArray(body) && typeof body.action==='string');
  return body;
}

export async function handleClub(req,{database,compare,env,now=Date.now}){
  try{
    const b=await readBody(req), op=b.action;
    const db=database();
    const key=(env.VIP_CLUB_RITIRO_KEY||'').trim();
    const collectionEnabled=key.length>=32 && key.length<=256;
    const pickupEnabled=collectionEnabled && env.VIP_CLUB_GADGET==='1';
    const gamesEnabled=env.VIP_CLUB_GIOCHI==='1';
    const archiveEnabled=env.VIP_CLUB_STORICO_GIOCHI==='1';
    const vouchersEnabled=env.VIP_CLUB_BUONI==='1';
    const flags={pickupEnabled,vouchersEnabled,gamesEnabled,archiveEnabled};
    const network=(req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
    async function rate(subject,limit){
      const privateSalt=env.SB_SECRET || env.SUPABASE_SERVICE_ROLE_KEY || key;
      if(!privateSalt)fail('UNAVAILABLE');
      const bucket=createHmac('sha256',privateSalt).update('llvc-v1|'+subject).digest('hex');
      if(!checked(await db.rpc('llvc_rate_limit_v1',{p_bucket:bucket,p_limit:limit})))fail('RATE_LIMITED');
    }
    async function call(customer,action,args={}){
      const result=checked(await db.rpc('llvc_v1',{p_customer:customer,p_op:action,p_args:args}));
      if(!result || typeof result!=='object')fail('UNAVAILABLE');
      if(result.code)fail(Object.hasOwn(failures,result.code)?result.code:'UNAVAILABLE');
      return result;
    }
    if(op==='status'){
      // Dry run. No customer data is queried and no game or reward is created.
      const probe=checked(await db.rpc('llvc_v1',{p_customer:null,p_op:'profile',p_args:{}}));
      if(probe?.code!=='INVALID_REQUEST' || !(env.SB_SECRET || env.SUPABASE_SERVICE_ROLE_KEY || collectionEnabled))fail('UNAVAILABLE');
      return reply({club:'llvc-v1',build:'my-linea-2',daily:50,...flags});
    }
    if(op==='inspect' || op==='pickup'){
      if(!collectionEnabled)fail('REWARD_PAUSED');
      must(typeof b.code==='string' && /^RIT-[A-F0-9]{32}$/.test(b.code) && (op==='inspect'||isId(b.requestId)));
      await rate('pickup|'+network,60);
      if(typeof b.key!=='string' || b.key.length>256 ||
        !timingSafeEqual(Buffer.from(digest(key)),Buffer.from(digest(b.key.trim()))))fail('FORBIDDEN');
      return reply(await call(null,op,{code:b.code,requestId:b.requestId}));
    }
    if(op==='login'){
      must(typeof b.telefono==='string' && typeof b.pin==='string');
      const telefono=b.telefono.trim(), pin=b.pin.trim();
      must(/^[+0-9() .-]{5,32}$/.test(telefono) && telefono.replace(/\D/g,'').length>=5 && pin && pin.length<=128);
      await rate('login|'+network,60);
      await rate('phone|'+telefono.replace(/\D/g,''),10);
      const member=checked(await db.from('vip_customers').select('id,pin_hash').eq('telefono',telefono).maybeSingle());
      // Equalize the cost of an unknown account and a wrong PIN.
      const hash=member?.pin_hash || '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
      if(!await compare(pin,hash) || !member?.pin_hash)fail('UNAUTHORIZED');
      const profile=await call(member.id,'profile');
      const session=randomBytes(32).toString('hex');
      checked(await db.from('llvc_auth_v1').insert({customer_id:member.id,
        token_hash:digest(session),fingerprint:digest(member.pin_hash)}));
      // No requests to the operations dashboard. QR stays in the existing Area VIP.
      return reply({...profile,...flags,tessera:null,session});
    }
    if(typeof b.session!=='string'|| !/^[a-f0-9]{64}$/.test(b.session))fail('SESSION_EXPIRED');
    const token=digest(b.session);
    if(op==='logout'){
      checked(await db.from('llvc_auth_v1').delete().eq('token_hash',token));
      return reply({ok:true});
    }
    const session=checked(await db.from('llvc_auth_v1').select('customer_id,fingerprint,vip_customers!inner(pin_hash)')
      .eq('token_hash',token).gt('valid_until',new Date(now()).toISOString()).maybeSingle());
    if(!session?.vip_customers?.pin_hash || session.fingerprint!==digest(session.vip_customers.pin_hash))fail('SESSION_EXPIRED');
    const user=session.customer_id;
    if(op==='profile')return reply({...await call(user,'profile'),...flags});
    if (op==='orders' || op==='archive') {
      const page=b.page??0;
      must(Number.isSafeInteger(page) && page>=0 && page<=10000);
      if(op==='archive'){
        must(['game','milanese'].includes(b.source));
        if(!archiveEnabled)fail('HISTORY_PAUSED');
      }
      try {
        return reply(op==='orders' ? await orderHistory(db,user,page)
          : await voucherHistory(db,user,b.source,page,now()));
      }catch{fail('HISTORY_PAUSED')}
    }
    if(op==='redeem'){
      must(isId(b.requestId) && Number.isSafeInteger(b.expectedBalance) && b.expectedBalance>=0 && b.expectedBalance<=2147483647);
      const gadget=['key','case'].includes(b.sku);
      if(!gadget && !['cento','due','cinque','otto'].includes(b.sku))fail('INVALID_REWARD');
      if(!(gadget?pickupEnabled:vouchersEnabled))fail('REWARD_PAUSED');
      const receipt=await call(user,'redeem',{sku:b.sku,requestId:b.requestId,expectedBalance:b.expectedBalance});
      return reply({...receipt,...flags});
    }
    must(['start','state','move'].includes(op));
    if(!gamesEnabled)fail('GAME_PAUSED');
    let game;
    if(op==='start'){
      must(isId(b.requestId) && ['memory','stars'].includes(b.type));
      game=await call(user,'start',{requestId:b.requestId,state:play(()=>createGame(b.type,now()))});
    }else{
      must(isId(b.id));
      game=await call(user,'state',{id:b.id});
      if(op==='move' && !game.state.done){
        must(Number.isSafeInteger(b.version) && Number.isInteger(b.index));
        if(b.version!==game.version)fail('STALE_MOVE');
        const next=play(()=>applyMove(game.state,b.index,now()));
        game=await call(user,'move',{id:b.id,version:game.version,state:next});
      }
    }
    const view=play(()=>visibleGame(game.state,now()));
    return reply({game:{...view,id:game.id,version:game.version},award:game.award,today:game.today,balance:game.balance});
  }catch(err){
    const failure=err instanceof ClubError?err:new ClubError('UNAVAILABLE');
    return reply({code:failure.code,error:failure.message},failure.status);
  }
}
