import {authError} from './core-auth.mjs';
import {readCapabilityStatus} from './capability-status.mjs';

const isAdmin=scope=>['owner','admin'].includes(scope.role);
const admin=scope=>{if(!isAdmin(scope))throw authError(403,'agency_administrator_required');};
const unavailable=message=>{throw Object.assign(authError(503,'native_capability_not_connected'),{publicMessage:message});};

/** Explicit native operations. No dynamic execution of recovered service-role code. */
export function createFunctions({store}) {
  const agency=scope=>store.executeEntity({scope,entity:'Agency',operation:'get',id:scope.agencyId});
  return async function invoke(name,body,scope) {
    const status=await readCapabilityStatus({name,body,scope,store});
    if(status!==null)return status;
    switch(name) {
      case 'insureCoreSession':
        if(body.action!=='status')throw authError(400,'invalid_action');
        return {ok:true,contract:'rosie.insureiq.core-session.v1',core_identity_verified:true,
          workspace_verified:true,enrollment_required:false,existing_workspace_pending:false,
          user:await store.profile(scope),paid_entitlement_authorized:false,provider_access_authorized:false};
      case 'provisionAgency': {
        if(body.mode!=='resume')unavailable('Organization and seat access are managed in Rosie Core. Open your Core workspace to continue.');
        return {agency:await agency(scope),joined:false,core_membership_verified:true,
          paid_entitlement_authorized:false,provider_access_authorized:false};
      }
      case 'convertProspect':return store.convertProspect(scope,body);
      case 'assignLead':return store.assignLead(scope,body);
      case 'leadValidate':return store.validateLeads(scope,body);
      case 'insurePlatformOperatorStatus':
        return {ok:true,verified:false,platform_operator_verified:false,reason:'Platform operations are managed in Rosie Core.'};
      case 'insureDialer':
        if(body.action==='status')return {ready:false,enabled:false,connected:false,
          message:'Phone service is awaiting a verified Core provider connection for this agency.'};
        unavailable('Phone service is awaiting a verified Core provider connection for this agency.');break;
      case 'vaultServices':
        if(body.action==='list')return {services:[],configured:false,
          message:'Provider screening is not connected. Imported records remain unchecked until a verified screening service is available.'};
        unavailable('A verified agency screening provider is required for this operation.');break;
      case 'onboardingStatus': {
        const record=await agency(scope);
        return {agency_name:record.name,account_kind:record.account_kind,steps:[
          {key:'workspace',title:'Workspace and identity',done:true,detail:'Verified current Core workspace and seat'},
          {key:'seats',title:'Agent and assistant seats',done:true,detail:'Your current authorized Core seat is connected; manage the roster in Core'},
          {key:'services',title:'AI services provisioned',done:false,detail:'Awaiting Core provider enrollment'},
          {key:'providers',title:'AI providers configured',done:false,detail:'Awaiting live agency provider authorization'},
          {key:'billing',title:'Verified subscription',done:false,detail:'Native CRM does not activate customer charges'},
          {key:'telephony',title:'Twilio phone service',done:false,detail:'Awaiting verified agency phone connection'},
          {key:'knowledge',title:'Approved insurance knowledge',done:false,detail:'Carrier verification has not been established'},
          {key:'backups',title:'Verified backup and restore',done:false,detail:'A recovered archive is not evidence of an exercised native restore'},
          {key:'launch',title:'Production launch readiness',done:false,detail:'Hosted acceptance and outstanding provider connections must be completed'}
        ],complete:false,billing_enabled:false,customer_charge_enabled:false};
      }
      case 'integrationReadiness':
        admin(scope);
        return {google:{secrets_configured:false,callback_format_valid:false,live_authorization_verified:false},
          microsoft:{secrets_configured:false,callback_format_valid:false,live_authorization_verified:false},
          encryption_secret_present:false,automatic_sync_enabled:false,operator_overview:null,
          note:'External provider authorization must be enrolled and verified through Core.'};
      case 'insureLaunchReadiness': {
        admin(scope);
        const db=await store.health();
        const sections=[{id:'native-crm',title:'Native workspace and CRM',checks:[
          {label:'Current Core sign-in and workspace',pass:true,evidence:'live'},
          {label:'Native database and restricted runtime',pass:db.ok,evidence:'live'}],
          ready:db.ok,verified:db.ok,next:'Complete the hosted CRM workflow and second-workspace rejection checks.'},
        {id:'providers',title:'External providers and commercial activation',checks:[
          {label:'Agency phone and email consent verified',pass:false,evidence:'not_connected'},
          {label:'Screening and producer verification connected',pass:false,evidence:'not_connected'},
          {label:'Financial settlement and customer charges activated',pass:false,evidence:'not_activated'},
          {label:'Historical encrypted records restored and verified',pass:false,evidence:'not_verified'}],
          ready:false,verified:false,next:'Connect each provider through Core and retain its live acceptance evidence.'}];
        return {observed_at:new Date().toISOString(),agency_id:scope.agencyId,sections,
          checks_passed:db.ok?2:1,checks_total:6,ready_for_unrestricted_commercial_launch:false,
          provider_calls_made:false,live_provider_calls_attempted:0,financial_mutations_enabled:false,
          test_scope:'Current Core authority and native database readiness',
          warning:'Hosted CRM availability does not activate telephony, provider screening, customer charges or historical encrypted data.'};
      }
      default:unavailable('This operation requires a native Core service connection that has not yet been activated for this agency.');
    }
  };
}
