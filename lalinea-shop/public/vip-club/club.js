'use strict';
(()=>{
const el=id=>document.getElementById(id);
const view=el('view'),drawer=el('sheet'),tabs=el('tabs'),top=el('top');
const num=n=>new Intl.NumberFormat('it-IT',{useGrouping:'always'}).format(n);
const safe=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
const site='/vip';
const menu=[['home','Home'],['gift','Premi'],['ticket','Riscatti'],['play','Giochi'],['user','Profilo']];
const prizes=[['cento','Buono da 100 €',2000],['key','Portachiavi',2000],['due','Buono da 200 €',4000],['case','Cover LaLinea',5000],['cinque','Buono da 500 €',6000],['otto','Buono da 800 €',10000]];
const genres={memory:'Memoria VIP',stars:'Stelle VIP'};
const action=(a,t,c='',alt='')=>'<button type="button" class="'+c+'" data-go="'+a+'"'+(alt?' aria-label="'+alt+'"':'')+'>'+t+'</button>';
const heading=(t,link='',a='')=>'<div class="section-title"><h2>'+t+'</h2>'+(link?action(a,link,'textlink'):'')+'</div>';
const anchor=(path,t,c='ghost full')=>'<a class="'+c+'" href="'+path+'" rel="noreferrer">'+t+'</a>';
const brand=action('go:home',sign+'<span>MY LINEA '+icon('key',15)+'</span>','wordmark','MY LINEA, Home');
const support='https://t.me/LaLineaInfoAssistenza';
const isPick=sku=>sku==='key'||sku==='case';
const bySku=sku=>prizes.find(p=>p[0]===sku);
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
const when=stamp=>new Date(stamp).toLocaleString('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const requests=new Set();
let account=null,session='',limit=0,epoch=0,revision=0,lastSync=0,lastDay='',busy=false;
let tab='home',filter='all',stop=null,hide=false,quote=null,pending=null,sending=false,refreshing=false;
let toastTimer;
const alive=()=>account && Date.now()<limit;
function notify(msg){
 clearTimeout(toastTimer);
 const t=el('toast');t.textContent=msg;t.classList.add('on');
 toastTimer=setTimeout(()=>{t.classList.remove('on');t.textContent=''},3100);
}
function fail(message,code,status=0){return Object.assign(new Error(message),{code,status})}
const expired=()=>fail('Sessione terminata. Accedi di nuovo.','SESSION_EXPIRED',401);
async function api(action,body={}){
 const generation=epoch,login=action==='login';
 if(!login&&!alive()){if(account)reset(expired().message);throw expired()}
 const ctrl=new AbortController();requests.add(ctrl);
 const timer=setTimeout(()=>ctrl.abort(),action==='login'?22000:15000);
 let response,data;
 try{
  response=await fetch('/api/vip-club',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify(login?{action,...body}:{action,...body,session}),credentials:'same-origin',mode:'same-origin',
   cache:'no-store',redirect:'error',referrerPolicy:'same-origin',signal:ctrl.signal});
  data=await response.json();
 }catch{
  if(generation!==epoch)throw expired();
  if(!login&&response?.status===401){reset(expired().message);throw expired()}
  throw fail('Connessione interrotta. Riprova.','NETWORK');
 }finally{clearTimeout(timer);requests.delete(ctrl)}
 if(generation!==epoch)throw expired();
 if(!login&&response.status===401){reset(expired().message);throw expired()}
 if(!response.ok)throw fail(typeof data?.error==='string'?data.error:'Operazione non riuscita. Riprova.',String(data?.code||'UNAVAILABLE'),response.status);
 return data;
}
function update(data,login=false){
 if(typeof data?.cliente?.nome!=='string'||!Number.isSafeInteger(data.cliente.punti)||!Array.isArray(data.movimenti)||
    !Number.isSafeInteger(data.today)||!Array.isArray(data.redemptions)||(login&&(!data.session||typeof data.session!=='string')))
    throw fail('Risposta incompleta. Aggiorna il profilo.','INVALID_RESPONSE');
 const svg=login?data.tessera?.svg:account?.tessera?.svg;
 account={cliente:data.cliente,movimenti:data.movimenti,today:data.today,redemptions:data.redemptions,
   tessera:typeof svg==='string'&&/^data:image\/svg\+xml;base64,[A-Za-z0-9+/]+=*$/.test(svg)?{svg}:null,
   archiveEnabled:data.archiveEnabled===true,gamesEnabled:data.gamesEnabled===true,pickupEnabled:data.pickupEnabled===true,vouchersEnabled:data.vouchersEnabled===true};
 lastSync=Date.now();lastDay=day();revision++;
}
function reset(msg=''){
 ++epoch;++revision;
 for(const controller of requests)controller.abort();
 requests.clear();clearTimeout(toastTimer);el('toast').textContent='';el('toast').classList.remove('on');
 closeSheet();account=null;session='';limit=0;lastDay='';
 clearList();pending=null;quote=null;sending=false;refreshing=false;tab='home';busy=false;hide=false;filter='all';
 top.innerHTML='<div class="topin">'+brand+anchor('https://t.me/LaLineaInfoAssistenza','Assistenza','textlink')+'</div>';
 tabs.innerHTML='';tabs.hidden=true;
 view.innerHTML=`<section class="signin">
 <div class="pass"><div class="member cover">${waves()}<div class="pressmark">${logo}</div>
 <div class="clubmark">${gem} VIP CLUB</div><h1>MY<br>LINEA ${icon('key',28)}</h1>
 <div class="accesslogo">${icon('qr',22)} Tessera digitale</div></div></div>
 <div class="signin-form"><h2>La tua area VIP</h2><p>Accedi con lo stesso numero e PIN che usi sul sito LaLinea.</p>
 <form id="access" method="post" autocomplete="off">
 <label for="tel">Numero di telefono</label><input id="tel" type="tel" required maxlength="32" inputmode="tel" placeholder="Il tuo numero" autocomplete="tel">
 <label for="pin">PIN personale</label><div class="inputpin"><input id="pin" type="password" maxlength="128" inputmode="numeric" placeholder="Il tuo PIN" required autocomplete="off">${action('reveal',icon('eye',21),'peek','Mostra il PIN')}</div>
 <p class="notice" role="alert" id="notice"></p>
 <button class="yellow full" id="enter" type="submit">${icon('lock',18)}Entra in MY LINEA</button>
 </form>${anchor(site,'Apri l’area VIP sul sito','siteLink')}</div></section>`;
 el('notice').textContent=msg;el('access').addEventListener('submit',access);window.scrollTo(0,0)
}
async function access(e){
 e.preventDefault();if(busy)return;
 const generation=++epoch;
 const enter=el('enter'),label=enter.innerHTML,pin=el('pin'),tel=el('tel');
 if(!tel.value.trim()||!pin.value.trim()){el('notice').textContent='Inserisci telefono e PIN.';return}
 busy=true;enter.disabled=true;enter.textContent='Accesso in corso…';el('notice').textContent='';
 try {
  const started=Date.now();
  const request=api('login',{telefono:tel.value.trim(),pin:pin.value.trim()});
  pin.value='';pin.type='password';
  const reveal=document.querySelector('[data-go="reveal"]');
  reveal.innerHTML=icon('eye',21);reveal.setAttribute('aria-label','Mostra il PIN');
  const data=await request;
  if(generation!==epoch)return;
  update(data,true);session=data.session;limit=started+15*60*1000;
  el('access').reset();navigate('home')
 }catch(error){if(generation===epoch&&el('notice'))el('notice').textContent=error.message}
 finally{if(generation===epoch){busy=false;enter.disabled=false;enter.innerHTML=label;pin.value=''}}
}
function logout(){
 // Revoke on the server while erasing the in-memory session immediately.
 if(session)fetch('/api/vip-club',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({action:'logout',session}),credentials:'same-origin',mode:'same-origin',
  cache:'no-store',redirect:'error',referrerPolicy:'same-origin',keepalive:true}).catch(()=>{});
 reset();
}
function closeSheet(){
 if(stop){stop();stop=null}
 if(drawer.open)drawer.close();
 drawer.replaceChildren();document.body.classList.remove('dialogue');quote=null;
}
function show(t,b,style=''){
 closeSheet();drawer.className=style;
 drawer.innerHTML='<div class="sheet-inner"><div class="sheet-head"><h2 id="sheetTitle">'+safe(t)+'</h2>'+action('close',icon('close'),'exit','Chiudi')+'</div>'+b+'</div>';
 drawer.showModal();document.body.classList.add('dialogue');drawer.scrollTop=0
}
function qrButton(compact){
 return account.tessera?action('qr',icon('qr',19)+(compact?'Mostra QR':'La mia tessera'),compact?'yellow showqr':'yellow full'):
   anchor(site,icon('qr',19)+(compact?'Tessera sul sito':'Tessera e QR sul sito'),compact?'yellow showqr':'yellow full');
}
function card(){
 const n=account.cliente.punti,next=prizes.find(p=>p[2]>n);
 return `<div class="pass"><div class="member">${waves()}<div class="pressmark">${logo}</div>
 ${action('go:user',gem+'Socio VIP','gold')}
 <div class="score">${action('hide','Punti disponibili '+icon(hide?'hidden':'eye',18),'eye',hide?'Mostra il saldo':'Nascondi il saldo')}<div class="figure ${num(n).length>6?'long':''}">${hide?'••••':num(n)}</div></div>
 <div class="cardbottom">${qrButton(true)}<span>MY LINEA</span></div></div>
 ${action('go:gift','<span class="track-label"><b>'+(next?'Verso '+num(next[2])+' pt':'Catalogo VIP')+'</b><span>'+(next&&!hide?'Mancano '+num(next[2]-n)+' pt':'Vedi premi')+'</span></span><i class="track"><i style="width:'+(hide?0:next?Math.max(0,100*n/next[2]):100)+'%"></i></i>','levelbar')}</div>`
}
const enabled=sku=>isPick(sku)?account.pickupEnabled:account.vouchersEnabled;
function prize([id,name,cost]){
 const off=!enabled(id),locked=off||cost>account.cliente.punti;
 return action('prize:'+id,'<div class="visual">'+art(id)+'</div><div class="rewardname">'+name+'</div><div class="amount">'+(locked?icon('lock',15):coin)+num(cost)+' pt</div>'+(off?'<small class="off">Non disponibile</small>':''),'reward r'+id);
}
function movement(m){
 const date=when(m.created_at);
 return '<div class="line"><div class="symbol">'+icon(m.punti<0?'gift':'points',21)+'</div><div class="grow"><b>'+safe(m.descrizione||'Movimento punti')+'</b><small>'+safe(date)+'</small></div><b class="change '+(m.punti<0?'minus':'')+'">'+(hide?'•••':(m.punti>0?'+':'')+num(m.punti)+' pt')+'</b></div>'
}
function history(list){return '<div class="panel">'+(list.length?list.map(movement).join(''):'<p class="noitems">Nessun movimento da mostrare.</p>')+'</div>'}
function game(id){return `<button class="promo" data-go="game:${id}"><span><strong>${genres[id]}</strong><small>${id==='stars'?'Prendi le stelle in 15 secondi':'Trova le 6 coppie'}</small><span class="yellow playnow">${icon('play',20)}Gioca</span></span>${id==='stars'?'<span class="giantstar">'+icon('star',100)+'</span>':'<span class="minicards"><i></i><i>'+logo+'</i></span>'}</button>`}
const choose=(arr)=>'<div class="filters">'+arr.map(([k,t])=>'<button data-go="filter:'+k+'" aria-pressed="'+(k===filter)+'">'+t+'</button>').join('')+'</div>';
function total(){
 const n=account.today,left=Math.max(0,50-n);
 return '<div class="daily panel"><div class="split"><b>Punti dai giochi oggi</b><strong>'+num(n)+' / 50</strong></div>'+
   '<i class="track"><i style="width:'+Math.min(100,Math.max(0,n*2))+'%"></i></i>'+
   '<p>'+(left?'Puoi ancora guadagnare '+(left===1?'1 punto':num(left)+' punti')+'.':'Limite giornaliero raggiunto.')+
   ' Il limite di 50 punti vale per i due giochi insieme e si rinnova a mezzanotte, ora italiana. I punti degli acquisti sono esclusi.</p></div>';
}
function wallet(){
 const active=filter!=='used';
 const items=account.redemptions.map((r,i)=>({r,i})).filter(({r})=>!!r.used!==active);
 const cards=items.map(({r,i})=>{
  const label=bySku(r.sku)?.[1]||'Premio VIP';
  const status=active?(isPick(r.sku)?'Mostra codice di ritiro':'Mostra codice'):(isPick(r.sku)?'Ritirato':'Utilizzato');
  return action('coupon:'+i,'<span><span class="walletname">'+label+'</span><small>'+safe(when(r.created_at))+'</small><small>'+num(r.price)+' punti</small><span class="couponcode">'+status+'</span></span>'+icon(active?(isPick(r.sku)?'gift':'ticket'):'check',32),'coupon'+(active?'':' used'));
 }).join('');
 const none='<div class="empty">'+icon('ticket',35)+'<p>'+(active?'Qui troverai i codici dei premi che riscatti.':'Nessun premio utilizzato.')+'</p>'+action(active?'go:gift':'filter:active',active?'Vedi premi':'Vedi disponibili','primary')+'</div>';
 return '<div class="compact">'+heading('I miei riscatti','Aggiorna','refresh')+pendingNote()+(account.archiveEnabled?action('go:archive',icon('play')+'Buoni dei giochi','ghost full'):'')+choose([['active','Disponibili'],['used','Utilizzati']])+(cards||none)+'</div>';
}
function pendingNote(){
 if(!pending)return '';
 return '<div class="pending" role="status"><p>Stiamo verificando il riscatto. Controlla il portafoglio prima di procedere.</p>'+action('checkPending','Verifica esito','ghost full')+'</div>';
}
const archiveNames={game:'LaLinea Game',milanese:'La Milanese'};
const asMoney=value=>Number.isSafeInteger(value)?new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(value/100):'—';
const stamp=value=>value?safe(when(value)):'Data non disponibile';
let list={sequence:0,source:'game',page:0};
function clearList(){
 list={sequence:list.sequence+1,source:'game',page:0};
}
async function loadList(page=0,source='game'){
 if(!alive()||!['orders','archive'].includes(tab)||!Number.isSafeInteger(page)||page<0||!Object.hasOwn(archiveNames,source))return;
 const target=tab, generation=epoch, sequence=list.sequence+1;
 list={sequence,source,page,loading:true};
 paint();window.scrollTo(0,0);
 try{
  const result=await api(target,target==='orders'?{page}:{page,source});
  if(generation!==epoch||list.sequence!==sequence||tab!==target)return;
  if(result?.page!==page||!Array.isArray(result.items)||(target==='archive'&&result.source!==source))throw Error();
  list={sequence,source,page,items:result.items,more:result.more===true};
 }catch{
  if(generation!==epoch||list.sequence!==sequence||tab!==target)return;
  list={sequence,source,page,failed:true};
 }
 paint()
}
function orderRow(row,index){
 return action('order:'+index,'<span class="symbol">'+icon('bag',21)+'</span><span class="grow"><b>Ordine '+(row.ref?'#'+safe(row.ref):'VIP')+'</b><small>'+stamp(row.date)+'</small></span><span class="order-state">'+safe(row.status)+'</span>','line order-row')
}
function orderDetail(row){
 if(!row)return;
 const detail=(label,value)=>'<div class="split"><span>'+label+'</span><b>'+value+'</b></div>';
 show('Il tuo ordine'+(row.ref?' #'+row.ref:''),'<p>'+stamp(row.date)+'</p>'+
   detail('Stato',safe(row.status))+detail('Prodotti',asMoney(row.products))+detail('Consegna',asMoney(row.delivery))+
   (row.points==null?'':detail('Punti accreditati',hide?'•••':num(row.points)+' pt'))+
   '<p>Gli importi di prodotti e consegna sono riportati separatamente. Eventuali sconti non sono indicati qui.</p>'+
   action('close','Chiudi','yellow full'),'private-code')
}
function gameVoucher(row,index){
 const label=archiveNames[list.source],active=row.status==='Disponibile'&&row.code;
 const inside='<span><span class="walletname">'+label+'</span><small>'+stamp(row.date)+'</small>'+
  '<span class="couponcode">'+(active?'Mostra codice':safe(row.status))+'</span></span><strong>'+asMoney(row.amount)+'</strong>';
 return active?action('showGameCode:'+index,inside,'coupon'):'<div class="coupon used">'+inside+'</div>';
}
function showGameCode(row){
 if(!row?.code||row.status!=='Disponibile')return;
 show('Buono '+archiveNames[list.source],'<div class="center"><h3>'+asMoney(row.amount)+'</h3><p>'+
  (row.expiry?'Scade il '+stamp(row.expiry)+'. ':'')+'Tieni il codice per te. La validità viene verificata sul sito.</p>'+
  '<div class="code" id="private-code" dir="ltr">'+safe(row.code)+'</div>'+action('copy',icon('copy',18)+'Copia codice','yellow full')+
  '<small id="copied" role="status"></small></div>','private-code');
}
function listPage(){
 const isOrder=tab==='orders', title=isOrder?'I miei ordini':'Buoni dei giochi';
 const nav=isOrder?'':'<div class="filters">'+Object.entries(archiveNames).map(([k,name])=>'<button data-go="source:'+k+'" aria-pressed="'+(list.source===k)+'">'+name+'</button>').join('')+'</div>';
 const back=isOrder?'go:home':'go:ticket';
 let contents='';
 if(list.loading)contents='<p role="status" class="panel noitems">Caricamento in corso…</p>';
 else if(list.failed)contents='<div class="panel noitems"><p role="status">Lo storico non è disponibile in questo momento.</p>'+action('reloadList','Riprova','ghost full')+'</div>';
 else if(!list.items?.length)contents='<p class="panel noitems">'+(list.page?'Nessun altro risultato.':isOrder?'Non hai ancora ordini registrati.':'Nessun buono registrato per questo gioco.')+'</p>';
 else contents=isOrder?'<div class="panel">'+list.items.map(orderRow).join('')+'</div>':list.items.map(gameVoucher).join('');
 if(!list.loading&&(list.page||list.more)){
   contents+='<div class="pages">'+(list.page?action('page:'+ (list.page-1),'Precedenti','ghost'):'')+'<span>Pagina '+(list.page+1)+'</span>'+(list.more?action('page:'+(list.page+1),'Successivi','ghost'):'')+'</div>';
 }
 return '<div class="compact">'+heading(title,list.loading?'':'Aggiorna','reloadList')+nav+contents+action(back,isOrder?'Torna alla home':'Torna ai riscatti','ghost full')+'</div>';
}
function quickLinks(){
 return '<div class="shortcuts">'+action('go:orders',icon('bag',24)+'Ordini')+
   action('go:ticket',icon('ticket',24)+'Buoni')+
   anchor('/classifica',icon('trophy',24)+'Classifica','quick')+'</div>';
}
function gameLinks(){
 return '<div class="panel explore">'+anchor('/lalinea-game/index.html',icon('play',23)+'<span>LaLinea Game<small>Apri il gioco sul sito</small></span>','line')+
   anchor('/classifica',icon('trophy',23)+'<span>Classifica LaLinea Games<small>Scopri i risultati dei giocatori</small></span>','line')+'</div>';
}
function paused(){
 return '<div class="panel noitems"><p>I giochi a punti sono in pausa. Puoi consultare la classifica e gli altri giochi.</p></div>';
}

function paint(){
 if(!account)return;
 const name=(account.cliente.nome||'Socio').trim(),first=name.split(/\s+/)[0]||'Socio';
 top.innerHTML='<div class="topin">'+brand+'<div class="topcontrols">'+action('go:points',icon('points',23),'bell','Storico punti')+action('go:user',safe(Array.from(first)[0].toLocaleUpperCase('it-IT')),'avatar','Il mio profilo')+'</div></div>';
 tabs.hidden=false;tabs.innerHTML=menu.map(([k,t])=>'<button data-go="go:'+k+'" '+((tab==='archive'?'ticket':tab==='orders'||tab==='points'?'user':tab)===k?'aria-current="page"':'')+'>'+icon(k,24)+'<span>'+t+'</span></button>').join('');
 const shop='<div class="grid shop">'+prizes.filter(p=>filter==='all'||(filter==='vouchers'?!isPick(p[0]):isPick(p[0]))).map(prize).join('')+'</div>';
 switch(tab){
 case 'home':view.innerHTML=`<div class="dashboard"><section class="personal"><div class="greet"><h1>Ciao, ${safe(first)}</h1>${action('refresh',icon('reset',19),'refresh','Aggiorna il saldo')}</div>${card()}${pendingNote()}${quickLinks()}</section>
 <section class="featured">${heading('Premi in evidenza','Vedi tutti','go:gift')}<div class="grid">${prizes.slice(0,2).map(prize).join('')}</div></section>
 <section class="recent">${heading('Ultimi movimenti','Storico','go:points')}${history(account.movimenti.slice(0,3))}</section>
 <section class="arcade">${heading('Giochi VIP','Tutti i giochi','go:play')}${account.gamesEnabled?game('memory')+'<p class="daily-mini">Oggi hai ottenuto '+num(account.today)+' punti gioco su 50.</p>':gameLinks()}</section></div>`;break;
 case 'gift':view.innerHTML=heading('Premi VIP','I miei riscatti','go:ticket')+(hide?'':'<p class="balance">'+num(account.cliente.punti)+' punti disponibili</p>')+pendingNote()+choose([['all','Tutti'],['vouchers','Buoni'],['gadget','Gadget']])+shop;break;
 case 'ticket':view.innerHTML=wallet();break;
 case 'points':view.innerHTML='<div class="compact">'+heading('Storico punti','Aggiorna','refresh')+choose([['all','Tutti'],['in','Accrediti'],['out','Utilizzati']])+history(account.movimenti.filter(m=>filter==='all'||(filter==='in'?m.punti>0:m.punti<0)))+'</div>';break;
 case 'play':view.innerHTML='<div class="compact">'+heading('Giochi VIP','Aggiorna','refresh')+(account.gamesEnabled?total()+game('memory')+game('stars'):paused())+gameLinks()+'</div>';break;
 case 'orders':case 'archive':view.innerHTML=listPage();break;
 case 'user':view.innerHTML='<div class="compact">'+heading('Profilo')+'<div class="identity">'+logo+'<div><h2>'+safe(name)+'</h2><p>LaLinea VIP Club</p></div></div>'+qrButton(false)+action('go:orders',icon('bag')+'I miei ordini','ghost full')+action('go:ticket',icon('ticket')+'I miei riscatti','ghost full')+action('go:points',icon('points')+'Storico punti','ghost full')+anchor(support,'Assistenza')+'<p class="footnote">La sessione dura 15 minuti. Esci quando hai finito.</p>'+action('logout','Esci dal profilo','ghost full')+'</div>';break;
 }
}
function navigate(p){
 closeSheet();clearList();tab=p;filter=p==='ticket'?'active':'all';
 if(tab==='orders'||tab==='archive')return void loadList();
 paint();window.scrollTo(0,0);
 if(p==='ticket'||p==='points'||Date.now()-lastSync>45000)void refresh();
}
async function refresh(report=false){
 if(!alive()||sending||refreshing)return;
 const generation=epoch,mark=revision;
 refreshing=true;
 const trigger=view.querySelector('[data-go="refresh"]');
 if(trigger){trigger.disabled=true;trigger.setAttribute('aria-busy','true')}
 try{
  const fresh=await api('profile');
  if(generation!==epoch||mark!==revision||sending)return;
  update(fresh);paint();
  if(report)notify('Profilo aggiornato');
 }catch(error){if(generation===epoch&&report)notify(error.message)}
 finally{
  if(generation===epoch)refreshing=false;
  if(trigger){trigger.disabled=false;trigger.removeAttribute('aria-busy')}
 }
}
function openPrize(sku){
 const p=bySku(sku);if(!p)return;
 if(pending)return void checkPending();
 const [,name,price]=p,balance=account.cliente.punti,delta=balance-price;
 const message=!enabled(sku)?'Questo premio non è al momento disponibile.':delta<0?
   'Ti mancano '+num(-delta)+' punti.':isPick(sku)?
   'Confermando, riceverai un codice di ritiro nei tuoi riscatti. Mostralo allo staff per ritirare il gadget.':
   'Confermando, riceverai un codice personale nei tuoi riscatti. Potrai usarlo sul sito LaLinea.';
 const allowed=enabled(sku)&&delta>=0;
 show(name,'<div class="bigart">'+art(sku)+'</div><div class="split"><span>Saldo attuale</span><b>'+num(balance)+' pt</b></div>'+
  '<div class="split"><span>Costo premio</span><b>−'+num(price)+' pt</b></div>'+
  (allowed?'<div class="split total"><span>Saldo dopo il riscatto</span><b>'+num(delta)+' pt</b></div>':'')+
  '<p>'+message+'</p>'+(allowed?action('confirm','Conferma e spendi '+num(price)+' pt','yellow full')+action('close','Annulla','ghost full'):
  action('close','Chiudi','ghost full')));
 if(allowed)quote={sku,expectedBalance:balance};
}
function pickupQR(token){
 if(typeof qrcode!=='function'||!/^RIT-[A-F0-9]{32}$/.test(token)||location.protocol!=='https:')return '';
 try{
  const qr=qrcode(0,'M');
  const url=new URL('ritiro.html',location.href);
  url.hash=token;qr.addData(url.href);qr.make();
  const data=btoa(qr.createSvgTag({cellSize:4,margin:16,scalable:true}));
  return '<img class="pickup-qr" alt="QR monouso per il ritiro del gadget" src="data:image/svg+xml;base64,'+data+'">';
 }catch{return ''}
}
function openCode(item,created=false){
 if(!item)return;
 const pickup=isPick(item.sku),title=bySku(item.sku)?.[1]||'Premio VIP';
 const status=created?'<div class="split total"><span>Nuovo saldo</span><b>'+num(account.cliente.punti)+' pt</b></div>':'';
 const details=item.used?'<p>'+(pickup?'Questo gadget è già stato ritirato.':'Questo buono non è più utilizzabile.')+'</p>':
  '<p>'+(pickup?'Mostra il codice di ritiro solo allo staff LaLinea.':'Usa il codice sul sito LaLinea e tienilo privato.')+'</p>'+
  (pickup?pickupQR(item.code):'')+'<div class="code" id="private-code" dir="ltr">'+safe(item.code)+'</div>'+
  action('copy',icon('copy',18)+'Copia codice','yellow full')+'<small id="copied" role="status"></small>';
 show(created?'Premio riscattato':title,'<div class="center">'+(created?'<h3>'+title+'</h3>':'')+details+'</div>'+status+action(created?'go:ticket':'close',created?'Apri i miei riscatti':'Chiudi','ghost full'),'private-code');
}
async function copyCode(){
 const source=el('private-code'),msg=el('copied');if(!source||!msg)return;
 try{await navigator.clipboard.writeText(source.textContent);msg.textContent='Codice copiato.'}
 catch{msg.textContent='Tieni premuto il codice e scegli Copia.'}
}
function busySheet(text){
 show('Riscatto VIP','<p role="status">'+text+'</p>');
 drawer.querySelector('.exit').disabled=true;
}
function unknown(){
 show('Verifica il riscatto','<p>Non abbiamo ancora ricevuto conferma. Apri i tuoi riscatti per verificare il saldo e i codici disponibili.</p>'+action('checkPending','Verifica esito','yellow full')+action('go:ticket','Apri i miei riscatti','ghost full'));
}
async function reconcile(record){
 const data=await api('profile');
 if(pending!==record)return;
 update(data);paint();
 const item=account.redemptions.find(r=>r.sku===record.sku&&!record.previous.includes(r.id));
 if(item){pending=null;paint();openCode(item,true);return}
 if(account.cliente.punti!==record.expectedBalance||!enabled(record.sku)){
  pending=null;paint();
  show('Profilo aggiornato','<p>Non risulta un nuovo codice per questo premio. Verifica le operazioni recenti prima di scegliere un altro premio.</p>'+action('go:ticket','Apri i miei riscatti','yellow full'));
  return;
 }
 // Only offer the *same* idempotent request after verifying the latest profile.
 show('Verifica completata','<p>Il saldo è invariato. Il premio non è ancora nel portafoglio.</p>'+
   '<div class="split total"><b>'+bySku(record.sku)[1]+'</b><b>'+num(bySku(record.sku)[2])+' pt</b></div>'+
   '<p>Se riprovi, useremo lo stesso identificativo per evitare un doppio addebito.</p>'+
   action('retry','Conferma di nuovo il riscatto','yellow full')+action('go:ticket','Apri i miei riscatti','ghost full'));
}
async function checkPending(){
 if(!pending||sending)return;
 const generation=epoch;
 sending=true;revision++;busySheet('Controllo dei riscatti in corso…');
 try{await reconcile(pending)}
 catch{if(generation===epoch)unknown()}
 finally{if(generation===epoch)sending=false}
}
async function redeem(again=false){
 if(sending||!alive())return;
 if(!again){
  if(!quote||pending)return;
  if(quote.expectedBalance!==account.cliente.punti||!enabled(quote.sku))return openPrize(quote.sku);
  pending={...quote,requestId:crypto.randomUUID(),previous:account.redemptions.map(r=>r.id)};
 }
 if(!pending)return;
 const record=pending,generation=epoch;
 const {sku,requestId,expectedBalance}=record;
 if(!enabled(sku)||expectedBalance!==account.cliente.punti)return checkPending();
 sending=true;revision++;busySheet('Conferma in corso…');
 try{
  const data=await api('redeem',{sku,requestId,expectedBalance});
  if(generation!==epoch||pending!==record)return;
  if(!data.redeemed||data.redeemed.sku!==sku||!data.redeemed.code)throw fail('Riscatto da verificare.','INVALID_RESPONSE');
  update(data);pending=null;paint();openCode(data.redeemed,true);
 }catch(error){
  if(generation!==epoch)return;
  if(error.code==='REWARD_PAUSED'||(error.status>=400&&error.status<500&&error.status!==408)){
   pending=null;
   try{const data=await api('profile');if(generation===epoch)update(data)}catch{}
   if(generation!==epoch)return;
   paint();show('Riscatto non completato','<p>'+safe(error.message)+'</p>'+action('go:ticket','Vedi i miei riscatti','primary full')+action('close','Chiudi','ghost full'));
  }else{
   try{await reconcile(record)}
   catch{if(generation===epoch)unknown()}
  }
 }finally{if(generation===epoch)sending=false}
}
function gameStart(k){
 if(!Object.hasOwn(genres,k)||!account.gamesEnabled)return;
 const generation=epoch;
 show(genres[k],'<p class="game-today">Oggi hai ottenuto '+num(account.today)+' punti gioco su 50.</p><div id="game"></div>','game-sheet');
 stop=window.realClubGame(el('game'),k,api,result=>{
  if(generation!==epoch||!account)return;
  stop=null;revision++;
  if(Number.isSafeInteger(result.balance))account.cliente.punti=result.balance;
  if(Number.isSafeInteger(result.today))account.today=result.today;
  paint();
  const score=result.game.score,award=result.award,confirmed=Number.isSafeInteger(award);
  const summary=confirmed?'<h3>+'+num(award)+' punti VIP</h3>':'<h3>Risultato registrato</h3>';
  const text=confirmed&&award<score&&account.today>=50?'Hai raggiunto il limite giornaliero di 50 punti gioco.':'';
  show('Partita conclusa','<div class="center"><div class="success">'+icon('star',36)+'</div>'+summary+'<p>Punteggio della partita · '+num(score)+'</p></div>'+
   '<div class="split"><span>Punti gioco di oggi</span><b>'+num(account.today)+' / 50</b></div>'+
   '<div class="split total"><span>Saldo disponibile</span><b>'+num(account.cliente.punti)+' pt</b></div>'+(text?'<p>'+text+'</p>':'')+
   action('go:home','Torna alla tessera','yellow full')+action('go:play','Tutti i giochi','ghost full'));
  void refresh();
 });
}
function dismiss(){
 if(sending)return;
 const gameActive=!!stop;closeSheet();if(gameActive)void refresh();
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-go]');
 if(!button||button.disabled||!button.isConnected)return;
 const [a,v]=button.dataset.go.split(':');
 if(!account){
  if(a==='reveal'){
   const field=el('pin');field.type=field.type==='password'?'text':'password';
   button.innerHTML=icon(field.type==='password'?'eye':'hidden',21);button.setAttribute('aria-label',field.type==='password'?'Mostra il PIN':'Nascondi il PIN')
  }
  return
 }
 if(!alive())return reset(expired().message);
 if(sending)return;
 switch(a){
  case 'go':navigate(v);break;
  case 'logout':logout();break;
  case 'order':if(tab==='orders')orderDetail(list.items?.[Number(v)]);break;
  case 'showGameCode':if(tab==='archive')showGameCode(list.items?.[Number(v)]);break;
  case 'source':if(tab==='archive')void loadList(0,v);break;
  case 'page':void loadList(Number(v),list.source);break;
  case 'reloadList':void loadList(list.page,list.source);break;
  case 'refresh':void refresh(true);break;
  case 'hide':hide=!hide;paint();break;
  case 'filter':filter=v;paint();break;
  case 'close':dismiss();break;
  case 'qr':if(account.tessera)show('Tessera VIP','<div class="center"><div class="qr"><img alt="QR personale LaLinea" src="'+safe(account.tessera.svg)+'"></div><h3>'+safe(account.cliente.nome)+'</h3><p>Mostra il codice solo allo staff LaLinea.</p></div>','private-code');break;
  case 'prize':openPrize(v);break;
  case 'confirm':void redeem();break;
  case 'checkPending':void checkPending();break;
  case 'retry':void redeem(true);break;
  case 'coupon':openCode(account.redemptions[Number(v)]);break;
  case 'copy':void copyCode();break;
  case 'game':gameStart(v);break;
 }
});
drawer.addEventListener('click',e=>{if(e.target===drawer)dismiss()});
drawer.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
window.addEventListener('pagehide',()=>{if(session)logout();else reset()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&drawer.open&&drawer.classList.contains('private-code'))closeSheet();
 if(!account)return;
 if(!alive())reset(expired().message);
 else if(!document.hidden&&!drawer.open){
  if(tab==='orders'||tab==='archive')void loadList(list.page,list.source);
  else void refresh();
 }
});
setInterval(()=>{
 if(!account)return;
 if(!alive())reset(expired().message);
 else if(!document.hidden&&!drawer.open&&(Date.now()-lastSync>=60000||day()!==lastDay))void refresh();
},5000);
reset();
})();
