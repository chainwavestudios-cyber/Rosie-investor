import { catalogs } from './source-contracts.mjs';
import { plainModules, STANDARD_VERSION, EXTENSION_POLICY, validatePrivacyOptions, ENCRYPTION_CATEGORIES,
  ENCRYPTION_CATALOG_VERSION, readCategoryDraft, summarizeDocSyncHealth } from './workflow-policies.mjs';

// These two statements can only read the four bounded workflow views. Source
// URLs, job payloads, raw error strings and documents do not leave PostgreSQL.
const correctDatabase = "current_database()='rosie_core_native_staging' AND current_user='rosie_core_exact_reader'";
const profilesSql = `SELECT CASE WHEN ${correctDatabase} THEN (
  SELECT COALESCE(jsonb_agg(to_jsonb(p) ORDER BY p.created_date DESC,p.id),'[]'::jsonb)
  FROM rosie_core_exact.privacy_profiles p) END AS data`;
const docsSql = `SELECT CASE WHEN ${correctDatabase} THEN jsonb_build_object(
  'jobs',(SELECT COALESCE(jsonb_agg(to_jsonb(j) ORDER BY j.created_date DESC,j.id),'[]'::jsonb) FROM rosie_core_exact.doc_sync_jobs j),
  'sources',(SELECT COALESCE(jsonb_agg(to_jsonb(s) ORDER BY s.created_date DESC,s.id),'[]'::jsonb) FROM rosie_core_exact.doc_sync_sources s),
  'observations',(SELECT COALESCE(jsonb_agg(to_jsonb(o) ORDER BY o.source_row_id),'[]'::jsonb) FROM rosie_core_exact.doc_sync_observations o)
  ) END AS data`;

async function read(pool, sql, reject) {
  if (!pool || typeof pool.query !== 'function') reject('unavailable');
  const result = await pool.query(sql);
  const data = result?.rows?.[0]?.data;
  if (result?.rows?.length !== 1 || data == null || Buffer.byteLength(JSON.stringify(data)) > 1024 * 1024) reject('unavailable');
  return data;
}
function seatOptions(p) {
  return validatePrivacyOptions({
    extension_mode:p.extension_mode,extension_required:p.extension_required,
    recommendation_presentation:p.recommendation_presentation || 'show_high_visibility_advice',
    unlock_preference:p.unlock_preference || 'extension_first_when_available',
    recovery_preference:p.recovery_preference || 'passphrase_recovery',recovery_mode:p.recovery_mode || 'user_controlled_local',
    allow_brokerage_admin_implicit_agent_access:p.allow_brokerage_admin_implicit_agent_access,
    server_can_decrypt_user_root_key:p.server_can_decrypt_user_root_key,
  });
}
function privacyReadback(name, rows) {
  if (name === 'coreSeatPrivacyAdmin') {
    const profiles = rows.filter(p => p.standard_version===STANDARD_VERSION && p.status==='draft' && Object.hasOwn(plainModules,p.app_key));
    return { standard_version:STANDARD_VERSION,extension:EXTENSION_POLICY,enforcement_status:'design_draft_not_active',
      profiles:profiles.map(p => ({id:p.id,app_key:p.app_key,display_name:p.display_name,privacy_mode:p.privacy_mode,
        status:p.status,version:p.version||1,modules:plainModules[p.app_key],options:seatOptions(p)})) };
  }
  const profiles = rows.filter(p => p.status==='draft' && Object.hasOwn(ENCRYPTION_CATEGORIES,p.app_key));
  return { catalog_version:ENCRYPTION_CATALOG_VERSION,enforcement_status:'draft_only_not_active',extension_status:'source_not_published',
    neon_vault_status:'check_scoped_staging_diagnostics',profiles:profiles.map(p => ({
      app_key:p.app_key,display_name:p.display_name,privacy_mode:p.privacy_mode,version:p.version||1,status:p.status,
      categories:ENCRYPTION_CATEGORIES[p.app_key],configuration:readCategoryDraft(p.app_key,p.encryption_categories_json),
      policy_persisted:Boolean(p.encryption_categories_json),
    })) };
}
function docStatus(data, reject) {
  if (!Array.isArray(data.jobs) || data.jobs.length>100 || !Array.isArray(data.sources) || data.sources.length>100 ||
      !Array.isArray(data.observations) || data.observations.length>25) reject('unavailable');
  // Scope the original correlation using the source row ID, even when the
  // configured source identifier is withheld by the database projection.
  const sourcesById = new Map(data.sources.map(s => [s.id,s]));
  const scopedSources = data.sources.map(s => ({...s,source_id:s.id}));
  const observations = data.observations.map(row => {
    const src = sourcesById.get(row.source_row_id);
    if (!src) reject('unavailable');
    return {app_key:src.app_key,source_type:src.source_type,source_id:src.id,last_received_at:row.last_received_at,
      event_type:row.event_type,status:row.status,job_id:row.job_id};
  });
  const health = summarizeDocSyncHealth(data.jobs, scopedSources, Date.now(), observations);
  for (const source of health.source_states) source.source_id = sourcesById.get(source.source_id)?.source_id ?? null;
  return { jobs:data.jobs,sources:data.sources,health,mode:'draft_first',financial_mutations:false,metadata_only:true };
}

export async function handleWorkflow(name, request, context, { reply, reject, jsonBody, requireAdministrator }) {
  if (name === 'coreGoogleGatewayExchange') return reply({error:'retired_legacy_google_exchange_gateway',
    note:'Use the Core-owned OAuth integration. No authorization code was processed.'},410);
  if (name === 'coreProviderDirectory') {
    if (request.method!=='POST') reject('method_not_allowed');
    const body = await jsonBody(request,256);
    if (Object.keys(body).length!==1 || body.action!=='catalog') reject('invalid_request');
    return reply(catalogs.providerDirectory);
  }
  if (!['coreExternalIntegrations','coreDocSyncOps','coreSeatPrivacyAdmin','coreEncryptedDataAdmin'].includes(name)) return null;
  if (request.method!=='POST') reject('method_not_allowed');
  requireAdministrator(context.actor,context.access);
  if (request.headers.get('sec-fetch-site')==='cross-site') reject('forbidden');
  const body = await jsonBody(request, name==='coreExternalIntegrations' ? 256 : 12000);
  if (name==='coreExternalIntegrations') {
    if (Object.keys(body).length!==1 || body.action!=='inventory') reject('invalid_request');
    return reply({ contract:'rosie.core.external_integrations.v2',scope:'admin_inventory',
      viewer:{id:context.actor.subject,email:typeof context.actor.email==='string' ? context.actor.email : '',role:'admin'},
      identity_context:'native_core_session_not_google_provider_account',connection_store:'core',
      inventory_complete:false,tenant_inventory_visibility_authorized:false,
      tenant_inventory_visibility_reason:'signed_core_tenant_read_authority_not_implemented',
      independent_provider_verification_enabled:false,installation_enabled:false,customer_oauth_enabled:false,
      cross_product_access_enabled:false,connections:[],
      caution:'Unverified global records are never exposed or promoted to customer provider authorization.' });
  }
  const action = name==='coreDocSyncOps' ? 'status' : 'list';
  if (body.action!==action) reject('not_implemented');
  if (Object.keys(body).length!==1) reject('invalid_request');
  if (name==='coreDocSyncOps') return reply(docStatus(await read(context.pool,docsSql,reject),reject));
  const rows = await read(context.pool,profilesSql,reject);
  if (!Array.isArray(rows) || rows.length>=30) reject('unavailable');
  return reply(privacyReadback(name,rows));
}
