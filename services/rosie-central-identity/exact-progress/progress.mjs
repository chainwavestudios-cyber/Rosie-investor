// Static provider labels come from the pinned Core master meter policy. This
// adapter reports stored evidence only and never reads credentials or calls providers.
const providers = [
  ['deepgram','Deepgram','Speech-to-text','ROSIE_CORE_DEEPGRAM_API_KEY'],
  ['cartesia','Cartesia','Text-to-speech','ROSIE_CORE_CARTESIA_API_KEY'],
  ['openai','OpenAI','GPT models','ROSIE_CORE_OPENAI_API_KEY'],
  ['anthropic','Anthropic','Claude models','ROSIE_CORE_ANTHROPIC_API_KEY'],
  ['neon','Neon','Postgres infrastructure usage','ROSIE_CORE_NEON_API_KEY'],
  ['stripe','Stripe','Central billing','STRIPE_SECRET_KEY'],
  ['google','Gemini','Google AI','ROSIE_CORE_GOOGLE_AI_API_KEY'],
  ['xai','Grok','xAI','ROSIE_CORE_XAI_API_KEY'],
  ['cerebras','Cerebras','Inference','ROSIE_CORE_CEREBRAS_API_KEY'],
  ['openrouter','OpenRouter','Model routing','ROSIE_CORE_OPENROUTER_API_KEY'],
  ['twilio','Twilio','Voice/SMS messaging','ROSIE_CORE_TWILIO_AUTH_TOKEN'],
];

const entityViews = new Map([
  ['CoreRosieBuildPlan','build_plans'],
  ['CoreConnectedFutureStatus','capability_statuses'],
  ['CoreRosieProgressReceipt','progress_receipts'],
  ['CoreRosieEyezFinding','open_findings'],
  ['CoreRosieReviewDecision','review_decisions'],
  ['CoreDocument','document_gates'],
  ['CoreDocSyncJob','draft_jobs'],
]);

// Only internal, fixed view names reach this builder. The shared SQL guard
// rejects miswired databases, elevated roles and missing data sources.
const target = "current_database()='rosie_core_native_staging' AND current_user='rosie_core_exact_reader'";
function viewRows(view, limit) {
  return `(SELECT coalesce(jsonb_agg(to_jsonb(e) - 'position' ORDER BY position),'[]'::jsonb)
    FROM (SELECT * FROM rosie_core_exact.progress_${view} ORDER BY position LIMIT ${limit}) AS e)`;
}
const entityQueries = new Map([...entityViews].map(([name, view]) =>
  [name,`SELECT CASE WHEN ${target} THEN ${viewRows(view, '$1')} END AS records`]));
const meterQuery = `SELECT CASE WHEN ${target} THEN jsonb_build_object(
  'balances',${viewRows('provider_balance', 60)}, 'snapshots',${viewRows('neon_usage', 1)}) END AS records`;

const validDate = value => typeof value==='string' && Number.isFinite(Date.parse(value)) ? value : null;
const measured = value => typeof value === 'number' && value >= 0 && Number.isFinite(value) ? value : null;
function providerWatch(records, reject) {
  if (!Array.isArray(records.balances) || records.balances.length>60 ||
      !Array.isArray(records.snapshots) || records.snapshots.length>1) reject('unavailable');
  const snapshot = records.snapshots[0];
  if (snapshot && (!validDate(snapshot.recorded_at) || !validDate(snapshot.period_start) || !validDate(snapshot.period_end) ||
      !['neon_management_api_verified','neon_connector_read_only_verified_2026_11_14'].includes(snapshot.source))) reject('unavailable');
  if (snapshot && [snapshot.compute_unit_seconds,snapshot.project_count,snapshot.root_branch_bytes_month,
      snapshot.child_branch_bytes_month,snapshot.public_network_transfer_bytes].some(value=>measured(value)===null)) reject('unavailable');
  const checked = new Date();
  return {
    ok:true, contract:'rosie.core.master_telemetry.v1', checked_at:checked.toISOString(),
    user_visible_amounts_are_not_provider_verified:true,
    providers:providers.map(([id,name,purpose,secret_name])=>{
      const candidates=records.balances.filter(row=>row.provider===id);
      const row=candidates.length===1?candidates[0]:null;
      const due=validDate(row?.rotation_due_at);
      return {id,name,purpose,secret_name,installed:null,rotation_due_at:due,
        days_left:due?Math.max(0,Math.ceil((Date.parse(due)-checked.getTime())/86400000)):null,
        rotation_source:due?'owner_reported_or_admin_entry':null,
        reported_amount_usd:measured(row?.reported_amount_usd),amount_kind:row?.amount_kind??'not_reported',
        amount_source:row?.source??null,amount_as_of:validDate(row?.as_of),verified_vendor_balance:false};
    }),
    neon:{
      connection_status:'unverified', management_key_installed:null, management_api_probe:{state:'not_checked',error_code:null},
      refresh_error_code:null, previous_connector_snapshot_used:false,source:snapshot?.source??'unavailable',
      feed:snapshot?'last_verified_snapshot':'no_verified_snapshot',recorded_at:snapshot?.recorded_at??null,
      period_start:snapshot?.period_start??null,period_end:snapshot?.period_end??null,
      projects_with_usage:snapshot?.project_count??null,compute_unit_seconds:snapshot?.compute_unit_seconds??null,
      compute_unit_hours:snapshot?Number((snapshot.compute_unit_seconds/3600).toFixed(4)):null,
      storage_gb_month:snapshot?Number(((snapshot.root_branch_bytes_month+snapshot.child_branch_bytes_month)/1e9).toFixed(6)):null,
      public_network_gb:snapshot?Number((snapshot.public_network_transfer_bytes/1e9).toFixed(6)):null,
      month_to_date_billed_usd:null,exact_cost_verified:false,explanation:'Usage metrics, not an actual Neon invoice or dollar charge.',
    },
    credentials_returned:false,financial_mutations:false,
  };
}

export async function handleProgressRead(kind,name,action,request,context,{reply,reject,jsonBody,requireAdministrator}) {
  const entity = kind==='entities' && entityViews.has(name);
  const meter = kind==='functions' && name==='coreMasterTelemetry';
  if (!entity && !meter) return null;
  requireAdministrator(context.actor,context.access);
  if (request.method!=='POST') reject('method_not_allowed');
  if (request.headers.get('sec-fetch-site')==='cross-site') reject('forbidden');
  if (entity && action!=='query') reject('not_implemented');
  const body=await jsonBody(request,1024);
  if (meter && (Object.keys(body).length!==1 || body.action!=='status')) reject('not_implemented');
  if (entity && (Object.keys(body).some(k=>!['operation','sort','limit','skip'].includes(k)) ||
      body.operation!=='list' || body.sort!=='-created_date' || !Number.isSafeInteger(body.limit) ||
      body.limit<0 || body.limit>200 || (body.skip??0)!==0)) reject('not_implemented');
  if (typeof context.pool?.query!=='function') reject('unavailable');
  const query=entity?entityQueries.get(name):meterQuery;
  const {rows}=await context.pool.query(query,entity?[body.limit]:[]);
  if(rows.length!==1 || !rows[0].records) reject('unavailable');
  if(meter) return reply(providerWatch(rows[0].records,reject));
  if(!Array.isArray(rows[0].records) || rows[0].records.length>body.limit) reject('unavailable');
  return reply({data:rows[0].records});
}

