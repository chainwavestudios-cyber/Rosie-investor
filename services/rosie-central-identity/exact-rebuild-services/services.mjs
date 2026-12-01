const correctReader="current_database()='rosie_core_native_staging' AND current_user='rosie_core_exact_reader'";
const grantSql=`SELECT CASE WHEN ${correctReader} THEN (SELECT to_jsonb(s) FROM rosie_core_exact.tester_grant_status s) END AS data`;
const vendorSql=`WITH recent AS (
 SELECT id,created_date,name,file_url,status,usage_notes,quality_notes,component_key,source_kind
 FROM rosie_core_catalog."CoreBrandAsset" WHERE app_key='core' ORDER BY created_date DESC,id LIMIT 500
) SELECT CASE WHEN ${correctReader} THEN coalesce(jsonb_agg(to_jsonb(recent) - 'created_date' ORDER BY created_date DESC,id),'[]'::jsonb) END AS data
 FROM recent WHERE starts_with(component_key,'ui_engine_')
 AND source_kind IN ('pagepixels_original_html_render','ui_engine_spline_scene','ui_engine_rive_runtime')`;

const kinds={pagepixels_original_html_render:'pagepixels',ui_engine_spline_scene:'spline',ui_engine_rive_runtime:'rive'};
const pagepixelsSources=new Set([
  'https://cdn.pagepixels.com/null/d239c5313cebff-1795301413308.png',
  '/core-brand-assets/44b9283e6e80ab0d5c38e6b8781462cc70479c5927e439e05eb7aa3683974172.png',
]);
function approvedSource(asset,origin) {
  if(asset.kind==='pagepixels')return pagepixelsSources.has(asset.url);
  if(asset.kind==='spline')return /^https:\/\/prod\.spline\.design\/[A-Za-z0-9-]+\/scene\.splinecode$/.test(asset.url);
  if(asset.kind!=='rive'||!asset.url.startsWith(origin+'/ui-engine/'))return false;
  return /^\/ui-engine\/[A-Za-z0-9._-]+\.riv$/.test(asset.url.slice(origin.length));
}
function vendorCatalog(rows,origin) {
  const assets=rows.map(r=>({id:r.id,kind:kinds[r.source_kind],name:String(r.name||'').slice(0,100),
    url:String(r.file_url||''),status:r.status,license_note:String(r.usage_notes||'').slice(0,340),
    review_notes:String(r.quality_notes||'').slice(0,340),component_key:String(r.component_key||'')}));
  const published=assets.filter(a=>a.status==='approved'&&approvedSource(a,origin));
  return {ok:true,contract:'rosie.ui.vendor.assets.v1',assets,
    approved:Object.fromEntries(['spline','rive','pagepixels'].map(k=>[k,published.find(a=>a.kind===k)||null])),
    origin,static_model_url:origin+'/ui-engine/rosie-orbit-spline-import.glb',source_rml_url:origin+'/ui-engine/rosie-orbit.rml',
    livekit_session_requires_separate_credentials:true};
}
function grantStatus(data) {
  const {registry_verified,tenant_link_records,product_user_link_records,ticket_records,
    core_grant_records_consistent,integration_checks}=data;
  const authorized=registry_verified&&core_grant_records_consistent&&integration_checks[0].verified;
  return {ok:true,read_only:true,environment:'staging',registry_verified,tenant_link_records,product_user_link_records,ticket_records,
    record_limits_exceeded:tenant_link_records>=10||product_user_link_records>=10||ticket_records>=10,
    core_grant_records_consistent,grant_records_verified:authorized&&tenant_link_records<10&&product_user_link_records<10,
    authorization_verified:false,integration_checks,command_ticket_receipt_verified:false,independent_review_verified:false,
    production_certified:false,financial_authority:false,reason:authorized?'request_bound_core_session_and_independent_release_still_required':
      'core_signed_tenant_and_product_user_grants_missing_or_unverified',checked_at:new Date().toISOString()};
}

export async function handleRebuildService(name,request,{actor,access,pool},{reply,reject,requireAdministrator,jsonBody}) {
  const vendor=name==='coreUiVendorAssets';
  if(!vendor && name!=='coreTesterIQGrantReadiness')return null;
  if(request.method!=='POST')reject('method_not_allowed');
  requireAdministrator(actor,access);
  if(actor.organization!=='rosie-core-internal'||request.headers.get('sec-fetch-site')==='cross-site')reject('forbidden');
  const body=await jsonBody(request,vendor?2200:128);
  if(vendor && ['register','approve'].includes(body.action))reject('not_implemented');
  if((vendor && body.action!=='list')||(!vendor && (Object.keys(body).length!==1||body.action!=='status')))
    return reply({ok:false,error:vendor?'unsupported_action':'read_only_action_required'},400);
  if(!pool||typeof pool.query!=='function')reject('unavailable');
  const {rows}=await pool.query(vendor?vendorSql:grantSql);
  const data=rows.length===1?rows[0].data:null;
  if(vendor){
    if(!Array.isArray(data)||data.length>500)reject('unavailable');
    return reply(vendorCatalog(data,new URL(request.url).origin));
  }
  if(!data || typeof data.registry_verified!=='boolean' || typeof data.core_grant_records_consistent!=='boolean' ||
    ![data.tenant_link_records,data.product_user_link_records,data.ticket_records].every(n=>Number.isInteger(n)&&n>=0&&n<=10) ||
    !Array.isArray(data.integration_checks)||data.integration_checks.length!==3||
    !data.integration_checks.every(c=>typeof c?.present==='boolean'&&typeof c?.verified==='boolean'))reject('unavailable');
  return reply(grantStatus(data));
}
