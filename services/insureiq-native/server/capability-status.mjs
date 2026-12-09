import {authError} from './core-auth.mjs';

const ADMIN_READS=new Set(['aiControl','insureCoreCredentialMigrationStatus','insureCoreProviderPreflight','insureRecovery','insureEvacuation','underwriteriqBackup','vaultServices']);
const CORE_PROVIDERS=new Set(['gmail','googlecalendar','googledrive','dropbox']);
const AI_PROVIDERS=['claude','openai','gemini','deepgram'];
const PRODUCT_CATEGORIES=['Life Insurance','Annuities','Single Premium Life','Senior Health Care'];
const SCENARIOS=[
 {id:'life_discovery',label:'Life insurance · discovery',product:'Term and permanent life'},
 {id:'annuity_review',label:'Annuities · retirement review',product:'Annuities'},
 {id:'final_expense',label:'Senior life · final expense',product:'Final expense life'},
 {id:'objection_close',label:'Price objection',product:'Life insurance'},
 {id:'referral_handoff',label:'Fronter to licensed producer',product:'Insurance needs qualification'},
];
const isAdmin=scope=>['owner','admin'].includes(scope.role);
const select=(row,fields)=>Object.fromEntries(fields.filter(key=>row[key]!==undefined).map(key=>[key,row[key]]));
const unavailable=(message,extra={})=>({
 ok:true,read_only:true,available:false,ready:false,connected:false,
 status:'native_not_connected',native_provider_execution_enabled:false,
 provider_calls_made:false,financial_mutations_enabled:false,message,note:message,...extra,
});

/**
 * Informational native capability states, not a provider gateway.
 * Returns null for every execution/mutation and for unknown operations.
 * Real record lists go through the tenant store and storage failures propagate.
 * No recovered credentials or legacy provider receipts confer native readiness.
 */
export async function readCapabilityStatus({name,body={},scope,store}) {
 const action=body.action;
 const selected=(name==='rosieBrandSync'&&action==='fetch')||
  (name==='integrationCenter'&&action==='status')||
  (name==='coreInsureConnector'&&action==='status')||
  (name==='insureCoreProviderDirectory'&&action==='catalog')||
  (name==='aiControl'&&action==='status')||
  (name==='insureCoreCredentialMigrationStatus'&&action==='status')||
  (name==='insureCoreProviderPreflight'&&action==='check')||
  (name==='insureDialer'&&action==='status')||
  (name==='twilioComms'&&action==='list')||
  (name==='existingTwilio'&&action==='status')||
  (name==='insuranceEmailOps'&&action==='senders')||
  (name==='liveIntelligence'&&action==='preflight')||
  (name==='insureBobVoiceGateway'&&action==='diagnostics')||
  (name==='insureBobSimulator'&&action==='list')||
  (name==='productCatalog'&&action==='list')||
  (name==='insureRecovery'&&action==='status')||
  (name==='underwriteriqBackup'&&action==='list')||
  (name==='insureCoreAbracadabraIntro'&&action==='intro')||
  (name==='serviceCredits'&&action==='status');
 if(!selected)return null;
 if(!scope?.userId||!scope?.workspaceId||scope.agencyId!==scope.workspaceId)throw authError(401,'verified_workspace_required');
 if(ADMIN_READS.has(name)&&!isAdmin(scope))throw authError(403,'agency_administrator_required');
 const agency=()=>store.executeEntity({scope,entity:'Agency',operation:'get',id:scope.agencyId});
 const records=async(entity,filter={},limit=100)=>{
  const page=await store.executeEntity({scope,entity,operation:'filter',filter:{...filter,agency_id:scope.agencyId},sort:'-created_date',limit});
  if(!page||!Array.isArray(page.items))throw authError(500,'invalid_native_store_result');
  return page.items;
 };
 switch(name){
  case 'rosieBrandSync':return unavailable('Native brand distribution is not enrolled. The restored product design remains active.',{reason:'native_brand_distribution_not_enrolled'});
  case 'integrationCenter':{
   const record=await agency();
   const selected=Array.isArray(record.integrations)?record.integrations.filter(x=>typeof x==='string'):[];
   return unavailable('Core sign-in verifies your workspace. Provider consent and native adapters require separate enrollment.',{
    selected,meeting_tool:record.meeting_tool||'google_meet',can_manage:isAdmin(scope),live_connect_actions_available:[],
    connections:Object.fromEntries(selected.map(key=>[key,{status:'selected_not_connected',verified_at:null,last_sync_at:null,last_error:'Native provider enrollment required'}])),
   });
  }
  case 'coreInsureConnector':{
   if(!CORE_PROVIDERS.has(body.provider_key))throw authError(400,'unsupported_core_provider');
   return unavailable('This provider has no verified native workspace grant.',{
    provider_key:body.provider_key,verified_at:null,read_authorized:false,write_authorized:false,
    grant_state:'native_enrollment_required',provider_access_authorized:false,
   });
  }
  case 'insureCoreProviderDirectory':return unavailable('The native Core provider directory has not been enrolled for this product.',{
   ok:false,contract:'rosie.core.provider_directory.v1',providers:null,catalog_verified:false,
  });
  case 'aiControl':return unavailable('AI provider execution and metering require native Core enrollment. Historical usage is not loaded in this view.',{
   providers:AI_PROVIDERS.map(provider=>({provider,enabled:false,credential_ready:false,connection_status:'native_not_connected',model:''})),
   services:null,usage:null,recent:null,reporting_partial:true,usage_available:false,identities_available:false,
  });
  case 'insureCoreCredentialMigrationStatus':return unavailable('Recovered provider credentials are not active in the native deployment. Core provider execution requires separate enrollment.',{
   contract:'rosie.insureiq.credential_migration.v1',scoped_to_authenticated_agency:true,agency_mode:'not_selected',
   providers:AI_PROVIDERS.map(provider=>({provider,legacy_local_key_installed:null,owner:'rosie_core_target',live_core_provider_execution_verified:false,retirement_authorized:false})),
   system:[],gate:{ready:false,reasons:['native_provider_enrollment_required','live_execution_unverified','metering_unverified','settlement_unverified']},
   customer_accounts_remain_customer_owned:true,customer_secrets_returned:false,direct_billing_switches_modified:false,
  });
  case 'insureCoreProviderPreflight':return unavailable('Native provider service signing and entitlement have not been commissioned.',{
   reason:'native_provider_gateway_not_enrolled',core_service_signature_accepted:false,tenant_verified:false,
   entitlement_verified:false,paid_execution_enabled:false,provider_execution_performed:false,credit_mutations:false,probe_performed:false,
  });
  case 'insureDialer':{
   const numbers=await records('PhoneNumber',{status:'active'});
   return unavailable('Phone service is awaiting a verified native provider connection for this agency.',{
    enabled:false,subaccount:false,credential_saved:false,vault_configured:false,media_relay_configured:false,
    connection_mode:'not_connected',account_sid:'',outgoing_voice_url:null,
    numbers:numbers.map(row=>select(row,['e164','number_type','capabilities'])),record_scope:'native_workspace_only',
   });
  }
  case 'twilioComms':{
   const rows=await records('PhoneNumber');
   return unavailable('Number records are shown from this workspace. Live Twilio ownership and routing have not been verified in the native deployment.',{
    twilio_subaccount:{configured:false,status:'native_not_connected'},connection_mode:'not_connected',
    account_label:'Native provider enrollment required',account_sid:'',credentials_configured:false,
    numbers:rows.map(row=>select(row,['id','e164','friendly_name','number_type','status','messaging_status','messaging_note','monthly_retail_cents','capabilities','number_origin','voice_routing','provisioned_at','released_at'])),
    quota:{used:rows.filter(row=>row.status==='active').length,max:10},record_scope:'native_workspace_only',
   });
  }
  case 'existingTwilio':return unavailable('No customer-owned Twilio account is enrolled in this native workspace.',{
   mode:'not_connected',account_sid:'',verified_at:null,vault_configured:false,can_link:false,
  });
  case 'insuranceEmailOps':{
   const record=await agency();
   return unavailable('Email drafts are available. Sending requires a verified native provider grant.',{
    senders:[{provider:'gmail',label:'Gmail — native enrollment required',connected:false,verified_at:null,send_supported:false},
     {provider:'outlook_email',label:'Outlook — native enrollment required',connected:false,verified_at:null,send_supported:false}],
    mailing_address:record.mailing_address||'',supported:[],unsupported_note:'Native provider authorization and sending are not connected.',
   });
  }
  case 'liveIntelligence':return unavailable('Live audio and AI analysis require enrolled native transcription and AI providers.',{
   deepgram_configured:false,deepgram_enabled:false,ai_access:false,services:[],
  });
  case 'insureBobVoiceGateway':return unavailable('The native training voice bridge is not enrolled. No microphone, provider token or voice grant has been activated.',{
   checks:{voiceEnabled:false,verifiedBridgeUrl:false,sessionTicket:false,runtimeAuthentication:false},
   bridge:{status:'native_not_connected',ready:false,probe_performed:false},transport:'native_not_connected',
   origin:{allowed:null,browser:null,match:false},financialMutations:false,
  });
  case 'insureBobSimulator':{
   const sessions=await records('InsureTrainingSession',{owner_id:scope.userId},40);
   const custom=await records('InsureBobScenario',{status:'published'},55);
   return unavailable('Scenario definitions and stored sessions are available; AI conversation execution requires native provider enrollment.',{
    scenarios:[...SCENARIOS,...custom.map(row=>({id:'custom:'+row.id,label:row.title,product:row.product_category,custom:true,version:row.current_version}))],
    sessions:sessions.map(row=>select(row,['id','scenario_id','difficulty','status','turn_count','created_at'])),record_scope:'native_workspace_only',
   });
  }
  case 'productCatalog':{
   const products=await records('Product',{},500);
   const categories=await records('ProductCategory',{},200);
   return unavailable('This view shows native workspace product records. Certified shared distribution, document upload and extraction require separate enrollment.',{
    products:products.filter(row=>row.status==='published'||isAdmin(scope)),
    categories:[...new Set([...PRODUCT_CATEGORIES,...categories.map(row=>row.name).filter(Boolean)])],
    platform_admin:false,can_manage_org:false,catalog_available:true,record_scope:'native_workspace_only',
   });
  }
  case 'insureRecovery':{
   const record=await agency();
   const rows=await records('BackupRun',{},15);
   return unavailable('Native backup export and restore verification are not commissioned. Legacy encrypted recovery requires its original key and an authorized migration.',{
    backup_destination:record.backup_provider||'none',backup_enabled:false,scheduled_export_verified:false,actual_restore_verified:false,
    latest:rows.map(row=>select(row,['status','started_at','record_count','verified_restore_at'])),record_scope:'native_workspace_only',
   });
  }
  case 'underwriteriqBackup':return unavailable('Application recovery metadata is not connected to this native deployment. The preserved source archive is held separately; no legacy download authorization is implied.',{
   packages:null,metadata_available:false,record_scope:'unavailable',
  });
  case 'insureCoreAbracadabraIntro':return unavailable('Abracadabra information is available in Core. Native customer pairing and encrypted synchronization are not enrolled.',{
   ok:false,contract:'rosie.core.abracadabra-onboarding.v1',contract_verified:false,
   issuer:'insureiq-native',service_key:'abracadabra',information_url:'https://core.rosieai.tech/services/abracadabra',
   encrypted_sync_authorized:false,pairing_authorized:false,signed_service_authorized:false,
  });
  case 'serviceCredits':return unavailable('The financial ledger is not connected to this native deployment. Balances and historical transactions are unavailable; customer charging remains disabled.',{
   wallet:null,transactions:null,accounting_status:'unavailable',ledger_available:false,customer_charge_enabled:false,
  });
  default:return null;
 }
}
