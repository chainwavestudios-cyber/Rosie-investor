// Generated from the pinned Core privacy and documentation policies. No external I/O.

const fail = reason => { throw new Error(reason); };

export const plainModules = {"insureiq":["leads","prospects","clients","lead_vault","emails","campaigns","knowledge_base","scripts","notes","attachments","calls","transcripts","secure_records","agent_private_integrations"],"directd":["investors","prospects","leads","crm","investor_portal","offering_documents","compliance","filing_tracker","email","campaigns","dialer_records","knowledge_base","scripts","notes","communications"],"settlementiq":["prospects","leads","email_addresses","campaign_templates","lead_vault","knowledge_base","objection_engine","bob_knowledge_base","fronter_scripts","debt_call_coach_scripts","notes","contacts","transcripts","calls","email_campaigns"],"bob":["organization_knowledge_base","scripts","scenarios","practice_recordings","scores"],"emailiq":["email_addresses","templates","campaigns","contacts","mailboxes","engagements"]};

export const STANDARD_VERSION = "rosie-seat-privacy-v1";

export const EXTENSION_POLICY = {"mode":"optional_recommended","required":false,"recommendation":"strong","first_party_browser_fallback":true,"user_can_skip":true,"skip_warning_required":true,"skip_acknowledgment_optional":true,"skip_does_not_change_access_permissions":true};

export const ENCRYPTION_CATEGORIES = {"directd":[{"id":"leads_vault","label":"Leads Vault","detail":"Lead imports, source data, assigned leads and historical lead details.","default_selected":true,"derived":false},{"id":"contact_cards","label":"Contact cards & investor CRM","detail":"Investor identities, contact fields, notes, communications, qualification and associated contact data.","default_selected":true,"derived":false},{"id":"campaign_imported_csv","label":"Campaign Manager CSV imports","detail":"Original CSV files, parsed rows, mapped fields and recipient lists.","default_selected":true,"derived":false},{"id":"knowledge_bases","label":"Knowledge bases","detail":"Company-approved private knowledge, uploaded documents and associated search indexes.","default_selected":true,"derived":false},{"id":"investor_site_invitees","label":"Investor website invitees","detail":"Invited identities, access metadata, invite lists and organization-scoped permissions.","default_selected":true,"derived":false},{"id":"investor_portal_records","label":"Investor portal client data","detail":"Uses the authorized encrypted contact card as its canonical source; never creates a plaintext shadow copy.","default_selected":true,"derived":true},{"id":"investor_portal_documents","label":"Investor portal documents","detail":"Private offering materials, investor-uploaded documents and data-room content.","default_selected":true,"derived":false},{"id":"scripts_and_notes","label":"Scripts, notes & internal records","detail":"Scripts, private CRM notes, comments and investor communications.","default_selected":true,"derived":false},{"id":"compliance_records","label":"Compliance & accreditation records","detail":"Issuer compliance evidence and sensitive accreditation documents.","default_selected":true,"derived":false}],"insureiq":[{"id":"lead_vault","label":"Leads Vault & imports","detail":"Agent-owned leads and import originals.","default_selected":true,"derived":false},{"id":"contact_cards","label":"Prospects, clients & contact cards","detail":"Agent-owned records and contact history.","default_selected":true,"derived":false},{"id":"knowledge_bases","label":"Knowledge bases & scripts","detail":"Agent-private materials, not brokerage-wide without explicit grant.","default_selected":true,"derived":false},{"id":"campaign_csv","label":"Campaign CSV & recipients","detail":"Email campaign imports and addresses.","default_selected":true,"derived":false},{"id":"transcripts","label":"Calls, transcripts & recordings","detail":"Authorized, consented call materials.","default_selected":true,"derived":false},{"id":"secure_records","label":"Secure customer records","detail":"Sensitive attachments and client documents.","default_selected":true,"derived":false}],"settlementiq":[{"id":"leads_vault","label":"Leads Vault","detail":"Owned or explicitly assigned lead data.","default_selected":true,"derived":false},{"id":"contact_cards","label":"Contacts & prospects","detail":"CRM and owned contact records.","default_selected":true,"derived":false},{"id":"campaign_csv","label":"Campaign CSV & recipient lists","detail":"Imports, templates, email addresses and campaigns.","default_selected":true,"derived":false},{"id":"knowledge_bases","label":"Knowledge and objections","detail":"Standard KB, Objection Engine and BOB KB.","default_selected":true,"derived":false},{"id":"scripts","label":"Fronter and Coach scripts","detail":"Both standalone scripting tools.","default_selected":true,"derived":false},{"id":"call_records","label":"Calls, transcripts & notes","detail":"Call reports and authorized conversation records.","default_selected":true,"derived":false}],"bob":[{"id":"knowledge_bases","label":"Training knowledge bases","detail":"Organization-owned and authorized knowledge sources.","default_selected":true,"derived":false},{"id":"scripts_and_scenarios","label":"Scripts and scenarios","detail":"Training scripts and simulation configuration.","default_selected":true,"derived":false},{"id":"recordings_and_transcripts","label":"Training recordings & transcripts","detail":"Private session contents and score records.","default_selected":true,"derived":false}],"emailiq":[{"id":"contacts","label":"Contacts & lead imports","detail":"Imported contacts and recipients.","default_selected":true,"derived":false},{"id":"campaign_csv","label":"CSV source files","detail":"Imported audience files and mappings.","default_selected":true,"derived":false},{"id":"mailboxes","label":"Mailbox connection metadata","detail":"Protect approved private integration material, never expose OAuth credentials to the extension.","default_selected":true,"derived":false},{"id":"templates","label":"Templates and campaigns","detail":"Private outreach content and drafts.","default_selected":true,"derived":false},{"id":"engagements","label":"Engagement records","detail":"Events tied to identified people.","default_selected":true,"derived":false}]};

export const ENCRYPTION_CATALOG_VERSION = "abracadabra-categories-v1";

export function validatePrivacyOptions(input){
 if(!input||typeof input!=='object'||Array.isArray(input))
  fail('privacy_options_required');
 if(input.extension_mode!=='optional_recommended'||input.extension_required!==false)
  fail('abracadabra_must_remain_optional_but_strongly_recommended');
 if(input.recovery_mode!=='user_controlled_local')
  fail('recovery_must_be_user_controlled');
 if(input.allow_brokerage_admin_implicit_agent_access!==false)
  fail('implicit_brokerage_agent_access_forbidden');
 if(input.server_can_decrypt_user_root_key!==false)
  fail('server_root_key_decryption_forbidden');
 if(!['show_high_visibility_advice','show_standard_advice'].includes(input.recommendation_presentation))
  fail('invalid_recommendation_presentation');
 if(!['extension_first_when_available','native_browser_first'].includes(input.unlock_preference))
  fail('invalid_unlock_preference');
 if(!['passphrase_recovery','passkey_plus_recovery_phrase'].includes(input.recovery_preference))
  fail('invalid_recovery_preference');
 return {
  extension_mode:'optional_recommended',extension_required:false,
  recommendation_presentation:input.recommendation_presentation,
  unlock_preference:input.unlock_preference,
  recovery_preference:input.recovery_preference,
  recovery_mode:'user_controlled_local',
  allow_brokerage_admin_implicit_agent_access:false,
  server_can_decrypt_user_root_key:false,
 };
}

export function categoryDefaults(appKey){
 const defs=ENCRYPTION_CATEGORIES[appKey];
 if(!defs)throw new Error('unknown_app');
 return defs.map(c=>({id:c.id,available:true,default_selected:c.default_selected}));
}

export function validateCategoryDraft(appKey,raw){
 const defs=ENCRYPTION_CATEGORIES[appKey];
 if(!defs)throw new Error('unknown_app');
 if(!Array.isArray(raw)||raw.length!==defs.length)throw new Error('complete_category_selection_required');
 const seen=new Set(),lookup=new Map(defs.map(d=>[d.id,d]));
 for(const c of raw){
  if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).some(k=>!['id','available','default_selected'].includes(k)))
   throw new Error('invalid_category_entry');
  if(typeof c.id!=='string'||!lookup.has(c.id)||seen.has(c.id)
     ||typeof c.available!=='boolean'||typeof c.default_selected!=='boolean'
     ||(!c.available&&c.default_selected))throw new Error('invalid_category_choice');
  seen.add(c.id);
 }
 if(seen.size!==defs.length)throw new Error('missing_category');
 return defs.map(d=>{const c=raw.find(e=>e.id===d.id);return {id:d.id,available:c.available,default_selected:c.default_selected};});
}

export function readCategoryDraft(appKey,json){
 if(!json)return categoryDefaults(appKey);
 try{return validateCategoryDraft(appKey,JSON.parse(json));}
 catch{return categoryDefaults(appKey);}
}

/** Administrative documentation collection telemetry. No collection or approval side effects. */
const time = value => {
 const ms=Date.parse(String(value||''));
 return Number.isFinite(ms)?ms:null;
};
/** Match a registered source to an observed intake job, not to independent acceptance. */
export function sourceNotificationObservation(source,candidates=[]){
 const types={base44:'base44_checkpoint',github:'github_commit',render:'render_deploy'};
 if(!source?.app_key||!source?.source_id||!types[source.source_type])return null;
 const found=candidates.find(j=>j?.app_key===source.app_key&&
  j?.source_type===types[source.source_type]&&typeof j.source_ref==='string'&&
  j.source_ref.includes(source.source_id));
 if(!found)return null;
 return {app_key:source.app_key,source_type:source.source_type,source_id:source.source_id,
  last_received_at:found.created_at||found.created_date||null,
  event_type:found.event_type||null,status:found.status||null,job_id:found.id||null};
}
export function summarizeDocSyncHealth(jobs=[],sources=[],now=Date.now(),observed=[]){
 const queue={queued:0,processing:0,draft_ready:0,failed:0,other:0};
 for(const j of jobs){
  const key=Object.hasOwn(queue,j?.status)?j.status:'other';
  queue[key]++;
 }
 const sourceStates=sources.map(s=>{
  const checked=time(s?.last_checked_at),success=time(s?.last_success_at);
  const enabled=s?.enabled===true;
  const error=String(s?.last_error||'').trim();
  const elapsed=success===null?null:Math.max(0,now-success);
  const state=!enabled?'disabled':error?'error':success===null?'never_successful':
    elapsed>30*60*1000?'stale':'recent_success';
  const observation=observed.find(x=>x.app_key===s.app_key&&x.source_type===s.source_type&&x.source_id===s.source_id);
  const received=time(observation?.last_received_at);
  return {app_key:s?.app_key||'',source_type:s?.source_type||'',source_id:s?.source_id||'',
   enabled,state,last_checked_at:s?.last_checked_at||null,
   last_success_at:s?.last_success_at||null,minutes_since_success:elapsed===null?null:Math.floor(elapsed/60000),
   last_received_at:received===null?null:new Date(received).toISOString(),
   received_event_type:observation?.event_type||null,
   received_status:observation?.status||null,
   received_job_id:observation?.job_id||null,
   note:received!==null?'Received change notification; not independent collector freshness or feature acceptance.':null};
 });
 const enabled=sourceStates.filter(s=>s.enabled);
 return {as_of:new Date(now).toISOString(),jobs:queue,total_jobs:jobs.length,
  sources:{total:sources.length,enabled:enabled.length,disabled:sources.length-enabled.length,
   error:enabled.filter(s=>s.state==='error').length,
   stale:enabled.filter(s=>s.state==='stale').length,
   never_successful:enabled.filter(s=>s.state==='never_successful').length,
   recent_success:enabled.filter(s=>s.state==='recent_success').length,
   observed_change_notifications:enabled.filter(s=>s.last_received_at!==null).length},
  source_states:sourceStates,
  source_poll_health:enabled.length>0&&enabled.every(s=>s.state==='recent_success')?'recent':'unverified_or_degraded',
  // A successful poll is not a verified independent scheduler receipt.
  auto_collection_verified:false,
  note:'Snapshot only. Recent source success does not independently prove 15-minute scheduling or end-to-end document freshness.'};
}

