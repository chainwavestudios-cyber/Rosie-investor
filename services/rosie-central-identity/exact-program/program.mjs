// Source contracts in CoreConnectedFuture.jsx, CoreRosieMode.jsx, CoreRosiePriorityDesk.jsx
// and coreWorkTicket/entry.ts at d81d7f207612943cf15a8807515986cff758ccae.
const entities = new Map([
  ['CoreRosieBuildPlan','plans'], ['CoreConnectedFutureStatus','statuses'],
  ['CoreRosieEyezFinding','findings'], ['CoreRosieProgressReceipt','receipts'],
  ['CoreRosieReviewDecision','decisions'], ['CoreRosieHourlyReport','reports'],
  ['CoreRosieStoragePolicy','storage'], ['CoreDocument','docs'], ['CoreDocSyncJob','doc_jobs'],
]);
const byUpdated = new Set(['CoreConnectedFutureStatus','CoreDocument']);
const presentationKeys=new Set(['connected-future-source-pages-1-6-2026-11','connected-future-source-pages-7-12-2026-11',
  'connected-future-source-pages-13-18-2026-11','connected-future-source-pages-19-23-2026-11']);
const roleGuard = "current_user='rosie_core_exact_reader' AND current_database()='rosie_core_native_staging'";

async function list(pool, view, date, limit, reject, docKey) {
  // View names and sort columns are private constants. Neither accepts a client-supplied SQL identifier.
  if (typeof pool?.query !== 'function') reject('unavailable');
  const sql = `SELECT CASE WHEN ${roleGuard} THEN (
    WITH limited AS MATERIALIZED (
      SELECT to_jsonb(v) AS item,v.${date} AS stamp,v.id AS source_id
      FROM rosie_core_exact.program_${view} v ${docKey?'WHERE v.doc_key=$2':''} ORDER BY v.${date} DESC,v.id ASC LIMIT $1
    ) SELECT CASE WHEN COALESCE(sum(octet_length(item::text)),0)<=8388608
       THEN COALESCE(jsonb_agg(item ORDER BY stamp DESC,source_id ASC),'[]'::jsonb) END FROM limited
  ) END AS records`;
  const {rows} = await pool.query(sql,docKey?[limit,docKey]:[limit]);
  const records = rows[0]?.records;
  if (rows.length!==1 || !Array.isArray(records) || records.length>limit) reject('unavailable');
  return records;
}

export async function handleProgramRead(kind,name,action,request,{actor,access,pool},{requireAdministrator,jsonBody,reject,reply}) {
  const ticket = kind==='functions' && name==='coreWorkTicket';
  const entity = kind==='entities' && entities.has(name);
  if (!ticket && !entity) return null;
  requireAdministrator(actor,access);
  if (request.method!=='POST') reject('method_not_allowed');
  if (request.headers.get('sec-fetch-site')==='cross-site') reject('forbidden');
  if (entity && action!=='query') reject('not_implemented');
  const body=await jsonBody(request,1024);
  if (ticket) {
    if (Object.keys(body).length!==1 || body.action!=='list') reject('not_implemented');
    const rows=await list(pool,'tickets','created_date',200,reject);
    // Source snapshot exposes only the domain ticket key. SQL id/date are for deterministic ordering.
    const tickets=rows.map(({id,created_date,...ticket})=>ticket);
    return reply({ok:true,contract:'rosie.core.ticket.v1',tickets,proof:'verified_steps_and_active_leases_require_independent_receipts',
      agent_execution_enabled:false,atomic_claim_gateway_enabled:false});
  }
  if (name==='CoreDocument' && body.operation==='filter') {
    const filter=body.filter;
    if (Object.keys(body).some(key=>!['operation','sort','limit','skip','filter'].includes(key)) ||
      body.sort!=='-updated_date' || body.limit!==1 || (body.skip??0)!==0 || !filter || typeof filter!=='object' ||
      Object.keys(filter).length!==1 || !presentationKeys.has(filter.doc_key)) reject('not_implemented');
    const data=await list(pool,'presentation','updated_date',1,reject,filter.doc_key);
    return reply({data});
  }
  const fullPlanList=name==='CoreRosieBuildPlan' && body.limit===500;
  if (Object.keys(body).some(key=>!['operation','sort','limit','skip'].includes(key)) || body.operation!=='list' ||
      !(body.sort==='-created_date' || (body.sort==='-updated_date' && byUpdated.has(name))) ||
      !Number.isSafeInteger(body.limit) || body.limit<0 || (body.limit>200 && !fullPlanList) || (body.skip??0)!==0) reject('not_implemented');
  const records=await list(pool,entities.get(name),body.sort==='-updated_date'?'updated_date':'created_date',body.limit,reject);
  return reply({data:records});
}
