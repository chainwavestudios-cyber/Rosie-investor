const route='/native/exact-api/functions/coreTesterIQSeatAdmin';
const fields={self:['action'],accept:['action'],invite:['action','email','role'],revoke:['action','seat_id'],
  list:['action'],set_role:['action','role','seat_id']};
const query=`SELECT CASE WHEN current_database()='rosie_cloud_identity' AND current_user='rosie_iam_runtime'
  THEN rosie_tester_seats.operate($1,$2,$3,$4,$5,$6) END AS result`;
const managerQuery=`SELECT CASE WHEN current_database()='rosie_cloud_identity' AND current_user='rosie_iam_runtime'
  THEN rosie_tester_seats.manage($1,$2,$3,$4,$5) END AS result`;
const problem=(error,status)=>Response.json({ok:false,error},{status,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}});
class SeatError extends Error {constructor(code,status){super(code);this.status=status;}}

async function ownSeat(request,context,operation,body={}) {
  if (!request.headers.get('cookie')) throw new SeatError('verified_core_account_required',403);
  const live=await context.resolveSession(request);
  if (!live?.user?.id || !live.session?.id || live.session.userId!==live.user.id) throw new SeatError('verified_core_account_required',403);
  const managerAction=operation==='list'||operation==='set_role';
  const values=[live.session.id,live.user.id,operation];
  if(!managerAction)values.push(body.email??null);
  values.push(body.role??null,body.seat_id??null);
  try {
    const {rows}=await context.pool.query(managerAction?managerQuery:query,values);
    if (rows.length!==1 || rows[0].result===null) throw Error('unexpected_database');
    return rows[0].result;
  } catch(e) {
    if (['TS400','TS403','TS409'].includes(e.code)) throw new SeatError(e.message,Number(e.code.slice(2)));
    throw e;
  }
}

// The enclosing verified-customer Home handler decides how to display partial data on failure.
export async function customerProducts(request,context) {
  return ownSeat(request,context,'customer_products');
}

export async function handleTesterSeat(request,context) {
  const url=new URL(request.url);
  if(url.pathname!==route)return null;
  if(request.method!=='POST')return problem('post_required',405);
  if(url.origin!==context.origin || request.headers.get('origin')!==context.origin || request.headers.get('sec-fetch-site')==='cross-site')return problem('invalid_origin',403);
  if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return problem('invalid_json',400);
  if(Number(request.headers.get('content-length'))>1000)return problem('oversized',413);
  let body;
  try {
    const reader=request.body?.getReader();
    if(!reader)return problem('invalid_json',400);
    const chunks=[];let size=0;
    try {
      for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;
        if(size>1000){await reader.cancel();return problem('oversized',413);}chunks.push(value);}
    } finally {reader.releaseLock();}
    body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)));
  } catch{return problem('invalid_json',400);}
  if(!body||typeof body!=='object'||Array.isArray(body)||typeof body.action!=='string')return problem('invalid_action',400);
  if(!Object.hasOwn(fields,body.action) || Object.keys(body).length!==fields[body.action].length || fields[body.action].some(k=>typeof body[k]!=='string'))return problem('unexpected_fields',400);
  try {
    const result=await ownSeat(request,context,body.action,body);
    if(body.action==='invite')Object.assign(result,{invite_url:new URL('/apps/testeriq',context.origin).href,register_url:new URL('/register',context.origin).href});
    return Response.json(result,{status:body.action==='invite'?201:200,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}});
  } catch(e){return e instanceof SeatError?problem(e.message,e.status):problem('testeriq_seat_store_unavailable_or_audit_failed',503);}
}
