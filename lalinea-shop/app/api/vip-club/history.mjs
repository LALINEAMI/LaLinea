// Accessed only from handleClub after validating the member's current session.
// No client-selected customer or order IDs, no connection to the staff site.
const pageSize = 20;
function money(n) {
  if (typeof n === 'string' && !/^\d+(?:\.\d+)?$/.test(n)) return null;
  if (typeof n !== 'number' && typeof n !== 'string') return null;
  const cents = Math.round(Number(n)*100);
  return Number.isSafeInteger(cents) && cents >= 0 ? cents : null;
}
function date(value) {
  const ms = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
}
const states = new Map([
  ['confirmed','Confermato'],['confermato','Confermato'],['pending','In attesa'],
  ['cancelled','Annullato'],['canceled','Annullato'],['annullato','Annullato'],
  ['delivered','Consegnato'],['consegnato','Consegnato'],['preparing','In preparazione'],
  ['out_for_delivery','In consegna'],['received','Ricevuto']
]);
async function rows(db, table, columns, customer, page, orderKey) {
  if (!customer || !Number.isInteger(page) || page<0 || page>10000) throw Error('Invalid scope');
  const start = page * pageSize;
  const result = await db.from(table).select('customer_id,' + columns)
    .eq('customer_id',customer).order('created_at',{ascending:false})
    .order(orderKey,{ascending:false}).range(start,start+pageSize);
  if (result?.error || !Array.isArray(result?.data) || result.data.some(r=>r.customer_id!==customer)) {
    throw Error('History unavailable');
  }
  return { entries:result.data.slice(0,pageSize), page, more:result.data.length>pageSize };
}

export async function orderHistory(db,customer,page) {
  const {entries,more} = await rows(db,'vip_orders',
    'id,created_at,totale_prodotti,costo_consegna,stato,punti_accreditati',customer,page,'id');
  const items = entries.map(row=>({
    ref:typeof row.id==='string' && /^[a-f0-9-]{36}$/i.test(row.id) ? row.id.slice(0,8).toUpperCase() : null,
    date:date(row.created_at), products:money(row.totale_prodotti), delivery:money(row.costo_consegna),
    status:states.get(String(row.stato??'').trim().toLowerCase()) || 'Registrato',
    points:Number.isSafeInteger(row.punti_accreditati) ? row.punti_accreditati : null
  }));
  return {items,page,more};
}

const archives={
  game:{table:'llg_vouchers',extra:'cancelled_at',format:/^LLG-[A-F0-9]{24}$/},
  milanese:{table:'llm_vouchers',extra:'expires_at',format:/^LLM-[A-F0-9]{24}$/}
};
export async function voucherHistory(db,customer,source,page,now) {
  if(!Object.hasOwn(archives,source)) throw Error('Unknown source');
  const {table,extra,format}=archives[source];
  const {entries,more}=await rows(db,table,'code,amount_cents,created_at,used_at,'+extra,customer,page,'code');
  const items=entries.map(row=>{
    const value=Number.isSafeInteger(row.amount_cents) && row.amount_cents>0 ? row.amount_cents : null;
    const valid=typeof row.code==='string' && format.test(row.code) && value!==null;
    const expiry=date(row.expires_at);
    let status='Disponibile';
    if(row.used_at)status='Utilizzato';
    else if(row.cancelled_at)status='Annullato';
    else if(expiry && Date.parse(expiry)<=now)status='Scaduto';
    else if(!valid || !Object.hasOwn(row,'used_at') || !Object.hasOwn(row,extra) ||
      (row.expires_at!=null && !expiry)) status='Da verificare';
    return {date:date(row.created_at),amount:value,expiry,status,...(status==='Disponibile'?{code:row.code}:{})};
  });
  return {items,page,more,source};
}
