import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';

const recovered=JSON.parse(readFileSync(new URL('./recovered-schemas.json',import.meta.url),'utf8'));
const schemas=new Map(recovered.schemas.map(item=>[item.entity_name,item.entity_schema]));
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const recordId=/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const digestPattern=/^[a-f0-9]{64}$/;
const mutations=new Set(['create','update','delete','bulkCreate','bulkUpdate']);
const editable=new Set(['Agency','Lead','Prospect','Client','CrmTask','InsuranceScript','InsuranceEmailTemplate','InsuranceEmailCampaign','InsuranceEmailStudioSession','KnowledgeSource','Product','AuditEvent']);
const blocked=new Set(['User','Seat','AiKey','IntegrationCredential','IntegrationOAuthAttempt','AgencyInvitation','SecureRecord','AiServiceIdentity','VaultServiceAccess','StripeEventInbox','StripePaymentRecord','CoreShadowOutbox','ServiceCreditWallet','ServiceCreditTransaction','AiCreditPolicy','AiDevAllowance','AiUsageLedger','AiUsage','BillingAccount','ServicePricing','ProviderTestReceipt','EvacuationRun','UnderwriteriqBackupPackage','InsureAdminImportBatch']);
const agencyHidden=new Set(['join_code','data_key','data_key_salt','data_key_wrapped','data_key_fingerprint','data_key_algorithm','data_key_created_at','backup_endpoint']);
const agencyWritable=new Set(['name','tagline','city','state','account_kind','org_type','retention_days','assignment_mode','meeting_tool','notes','email_contact_address','mailing_address','abracadabra_onboarding_choice']);
const protectedFields={
  Lead:new Set(['validated_at','validation_notes','assigned_to_id','assigned_to_name','assigned_at','prospect_id','claim_id','claim_at','duplicate_of']),
  Prospect:new Set(['converted_client_id','lead_id','intent_score','profile_depth','profile_updated_at','profile_last_verified_at','engagement_score','engagement_tier','last_outbound_call_at','last_inbound_call_at','last_email_sent_at']),
  Client:new Set(['prospect_id','annual_premium','intent_score','engagement_score','engagement_tier','last_outbound_call_at','last_inbound_call_at','last_email_sent_at']),
  Product:new Set(['approved_by','published_at','source_hash','source_version','fact_count','extraction_status','internal_review_status','source_reviewed_at','reviewer_notes','carrier_certification_verified','reviewed_facts_count']),
  KnowledgeSource:new Set(['certified_at','origin_org','source_authority','review_status','approved_by','source_version','used_count']),
  InsuranceEmailCampaign:new Set(['approved_at','last_error','sender_account','send_count','last_sent_at']),
};
const immutableMetadata=new Set(['id','created_date','updated_date','revision','native_provenance']);
const unsafeKeys=/^(?:__proto__|prototype|constructor|password|password_hash|access_token|refresh_token|api_key|private_key|client_secret|secret|credentials?|key_value|pkce_verifier|token_digest|data_key(?:_.*)?)$/i;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));

export class InsureStoreError extends Error {
  constructor(code,status=400,message=code){super(message);this.name='InsureStoreError';this.code=code;this.status=status;}
}
const fail=(code,status=400,message)=>{throw new InsureStoreError(code,status,message);};

export function normalizeScope(input){
  if(!plain(input)||input.appId!=='insureiq')fail('CORE_SCOPE_REQUIRED',403);
  for(const key of ['tenantId','workspaceId','userId','seatId'])if(!uuid.test(input[key]||''))fail('CORE_SCOPE_INVALID',403);
  if(!['staging','production'].includes(input.environment))fail('CORE_ENVIRONMENT_REQUIRED',403);
  const role=({owner:'admin',admin:'admin',manager:'manager',member:'agent',agent:'agent',assistant:'assistant',super_assistant:'super_assistant',compliance:'compliance'})[input.role];
  if(!role)fail('CORE_ROLE_UNSUPPORTED',403);
  const agencyId=input.agencyId||input.workspaceId;
  if(!recordId.test(agencyId))fail('CORE_AGENCY_MAPPING_INVALID',403);
  return {...input,role,coreRole:input.coreRole||input.role,agencyId};
}

export function publicProfile(input){
  const scope=normalizeScope(input);
  const name=String(scope.fullName||scope.name||scope.user?.name||'Core member').slice(0,200);
  const email=typeof scope.email==='string'?scope.email:typeof scope.user?.email==='string'?scope.user.email:'';
  return {id:scope.userId,full_name:name,name,email,role:scope.role==='admin'?'admin':'user',
    agency_id:scope.agencyId,seat_id:scope.seatId,seat_role:scope.role,
    seat_type:['assistant','super_assistant'].includes(scope.role)?'assistant':'user',
    core_subject_id:String(scope.coreSubjectId||scope.subject||scope.userId),core_org_id:scope.tenantId,
    core_membership_status:'active',core_membership_checked_at:new Date().toISOString(),
    license_verified:false,licensed_states:[],product_specializations:[],routing_disabled:false};
}

function checkJson(value,depth=0){
  if(depth>12)fail('RECORD_TOO_DEEP');
  if(typeof value==='number'&&!Number.isFinite(value))fail('INVALID_NUMBER');
  if(typeof value==='string'&&value.includes('\0'))fail('INVALID_TEXT');
  if(Array.isArray(value)){
    if(value.length>1000)fail('ARRAY_TOO_LARGE');
    for(const v of value)checkJson(v,depth+1);
  }else if(value!==null&&typeof value==='object'){
    if(!plain(value)||Object.keys(value).length>200)fail('INVALID_OBJECT');
    for(const [key,v] of Object.entries(value)){
      if(unsafeKeys.test(key))fail('PROTECTED_FIELD',403,`The ${key} field is not accepted by the business-data API.`);
      checkJson(v,depth+1);
    }
  }else if(value!==null&&!['string','number','boolean'].includes(typeof value))fail('INVALID_VALUE');
}

function validateValue(value,definition,field){
  if(value===null)return;
  const type=definition.type;
  if(type==='string'&&typeof value!=='string'||type==='number'&&(typeof value!=='number'||!Number.isFinite(value))||
    type==='integer'&&!Number.isSafeInteger(value)||type==='boolean'&&typeof value!=='boolean'||
    type==='object'&&!plain(value)||type==='array'&&!Array.isArray(value))fail('FIELD_TYPE_INVALID',400,`Invalid type for ${field}.`);
  if(definition.enum&&!definition.enum.includes(value))fail('FIELD_VALUE_INVALID',400,`Invalid value for ${field}.`);
  if(typeof value==='string'){
    if(value.length>131072)fail('FIELD_TOO_LARGE');
    if(value&&definition.format==='date'&&(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value+'T00:00:00Z'))))fail('INVALID_DATE');
    if(value&&definition.format==='date-time'&&(!/^\d{4}-\d{2}-\d{2}T/.test(value)||!Number.isFinite(Date.parse(value))))fail('INVALID_TIMESTAMP');
  }
  if(Array.isArray(value)&&definition.items)for(const v of value)validateValue(v,definition.items,field);
}

function userCondition(condition,scope){
  return Object.entries(condition).every(([key,value])=>{
    if(key==='data.core_membership_status')return value==='active';
    if(key==='role')return value==='admin'&&scope.role==='admin';
    if(key==='data.seat_role')return value===scope.role;
    return false;
  });
}
function resolveExpected(value,scope){
  if(value==='{{user.data.agency_id}}')return scope.agencyId;
  if(value==='{{user.id}}')return scope.userId;
  if(typeof value==='string'&&value.includes('{{'))return Symbol('unsupported');
  return value;
}
function allows(rule,scope,row){
  if(rule===true)return true;
  if(!plain(rule))return false;
  return Object.entries(rule).every(([key,value])=>{
    if(key==='$and')return Array.isArray(value)&&value.every(r=>allows(r,scope,row));
    if(key==='$or')return Array.isArray(value)&&value.some(r=>allows(r,scope,row));
    if(key==='user_condition')return userCondition(value,scope);
    if(key==='id')return row.id===resolveExpected(value,scope);
    if(key.startsWith('data.'))return row[key.slice(5)]===resolveExpected(value,scope);
    return false;
  });
}

function assertEntity(entity){
  if(!schemas.has(entity))fail('ENTITY_NOT_FOUND',404);
  if(blocked.has(entity)&&!['User','Seat'].includes(entity))fail('CORE_MANAGED_CAPABILITY_REQUIRED',403,'This capability is managed through Core and is not exposed through generic records.');
  return schemas.get(entity);
}

function sanitizeData(entity,input,scope,{existing={},create=false,internal=false}={}){
  const schema=assertEntity(entity);
  if(!plain(input))fail('RECORD_OBJECT_REQUIRED');
  checkJson(input);
  if(Buffer.byteLength(JSON.stringify(input))>262144)fail('RECORD_TOO_LARGE',413);
  const next={...existing};
  for(const [key,value] of Object.entries(input)){
    if(value===undefined)continue;
    if(key==='agency_id'){
      if(value!==scope.agencyId)fail('CROSS_AGENCY_WRITE',403);
      continue;
    }
    if(immutableMetadata.has(key))fail('IMMUTABLE_FIELD',403);
    if(!Object.hasOwn(schema.properties||{},key))fail('UNKNOWN_FIELD',400,`Unknown ${entity} field: ${key}.`);
    if(!internal){
      if(entity==='Agency'&&!agencyWritable.has(key))fail('CORE_MANAGED_FIELD',403);
      if(protectedFields[entity]?.has(key)){
        // Old forms submit harmless initial counters and empty link values.
        if(create&&(value===''||value===0||value===false||value===null))continue;
        fail('VERIFIED_SERVICE_FIELD',403,`${key} must be set by its verified service.`);
      }
      if(entity==='Lead'){
        const initial={status:'vault',email_status:'unchecked',phone_status:'unchecked',dnc_status:'not_checked',litigation_status:'not_checked'};
        if(Object.hasOwn(initial,key)&&value!==initial[key]&&!(key==='status'&&value==='rejected')&&value!==existing[key])fail('SCREENING_RECEIPT_REQUIRED',403);
      }
      if(entity==='KnowledgeSource'&&key==='scope'&&value!=='org')fail('CERTIFICATION_REQUIRED',403);
      if(entity==='Product'&&key==='status'&&!['pending_review','archived'].includes(value))fail('CERTIFICATION_REQUIRED',403);
      if(entity==='InsuranceEmailCampaign'&&key==='status'&&!['draft','pending_approval','paused','cancelled'].includes(value))fail('EMAIL_SERVICE_REQUIRED',403);
      if(entity==='Client'&&key==='portal_enabled'&&value!==false)fail('CLIENT_PORTAL_NOT_CONNECTED',409);
      if(['owner_id','owner_user_id','created_by','created_by_id','updated_by','actor_id','assigned_to_id'].includes(key)){
        if(value&&value!==scope.userId)fail('CORE_MEMBER_PROOF_REQUIRED',403);
      }
      if(schema.properties[key].rls?.update&&!allows(schema.properties[key].rls.update,scope,{...next,agency_id:scope.agencyId}))fail('PROTECTED_FIELD',403);
    }
    validateValue(value,schema.properties[key],key);
    if(value===null)delete next[key];else next[key]=value;
  }
  if(create){
    for(const [key,definition] of Object.entries(schema.properties||{})){
      if(key==='agency_id'||agencyHidden.has(key))continue;
      if(!Object.hasOwn(next,key)&&Object.hasOwn(definition,'default'))next[key]=structuredClone(definition.default);
    }
    if(Object.hasOwn(schema.properties||{},'owner_id')&&!next.owner_id)next.owner_id=scope.userId;
    if(Object.hasOwn(schema.properties||{},'owner_user_id')&&!next.owner_user_id)next.owner_user_id=scope.userId;
    if(Object.hasOwn(schema.properties||{},'created_by'))next.created_by=scope.userId;
    if(Object.hasOwn(schema.properties||{},'created_by_id'))next.created_by_id=scope.userId;
  }
  if(entity==='KnowledgeSource'&&!internal){next.scope='org';next.review_status='pending_review';}
  if(entity==='AuditEvent'&&!internal){
    next.actor_id=scope.userId;
    next.actor_name=publicProfile(scope).full_name;
    if(!['agent_input','csv_import'].includes(next.source_type))next.source_type='agent_input';
  }
  for(const key of schema.required||[])if(key!=='agency_id'&&(next[key]===undefined||next[key]===null||next[key]===''))fail('REQUIRED_FIELD',400,`${key} is required.`);
  for(const [key,value] of Object.entries(next))if(schema.properties?.[key])validateValue(value,schema.properties[key],key);
  return next;
}

function outputRow(row,scope){
  const data={...row.data};
  if(row.entity==='Agency')for(const key of agencyHidden)delete data[key];
  return {...data,id:row.id,agency_id:scope.agencyId,created_date:new Date(row.created_at).toISOString(),
    updated_date:new Date(row.updated_at).toISOString(),revision:Number(row.revision),native_provenance:row.source_kind};
}

function queryBuilder(entity,scope){
  const schema=assertEntity(entity),values=[];
  const bind=value=>{values.push(value);return '$'+values.length;};
  const fieldExpr=(field)=>{
    if(field==='agency_id')return bind(scope.agencyId)+'::text';
    if(field==='id')return 'r.id';
    if(field==='created_date')return 'r.created_at';
    if(field==='updated_date')return 'r.updated_at';
    if(!Object.hasOwn(schema.properties||{},field)||agencyHidden.has(field)||unsafeKeys.test(field))fail('FILTER_FIELD_INVALID');
    const expr='(r.data->>'+bind(field)+')';
    if(['number','integer'].includes(schema.properties[field].type))return '('+expr+')::numeric';
    if(schema.properties[field].type==='boolean')return '('+expr+')::boolean';
    return expr;
  };
  function compare(field,value){
    const expr=fieldExpr(field);
    if(value===null)return expr+' IS NULL';
    if(!plain(value)){
      if(!['string','number','boolean'].includes(typeof value))fail('FILTER_VALUE_INVALID');
      return expr+'='+bind(value);
    }
    const clauses=[];
    for(const [op,v] of Object.entries(value)){
      if(['$in','$nin'].includes(op)){
        if(!Array.isArray(v)||v.length>100||v.some(x=>x===null||!['string','number','boolean'].includes(typeof x)))fail('FILTER_VALUE_INVALID');
        clauses.push(v.length?expr+(op==='$in'?' IN (':' NOT IN (')+v.map(bind).join(',')+')':op==='$in'?'FALSE':'TRUE');
      }else if(op==='$exists'){
        if(typeof v!=='boolean')fail('FILTER_VALUE_INVALID');
        clauses.push(expr+(v?' IS NOT NULL':' IS NULL'));
      }else if(op==='$contains'){
        if(typeof v!=='string'||v.length>500)fail('FILTER_VALUE_INVALID');
        clauses.push('strpos('+expr+'::text,'+bind(v)+')>0');
      }else{
        const sqlOp=({'$eq':'=','$ne':'<>','$gt':'>','$gte':'>=','$lt':'<','$lte':'<='})[op];
        if(!sqlOp||v===null||!['string','number','boolean'].includes(typeof v))fail('FILTER_OPERATION_UNSUPPORTED');
        clauses.push(expr+sqlOp+bind(v));
      }
    }
    return '('+(clauses.join(' AND ')||'TRUE')+')';
  }
  function filterExpr(filter,depth=0){
    if(!plain(filter)||depth>4||Object.keys(filter).length>30)fail('FILTER_INVALID');
    return '('+(Object.entries(filter).map(([key,value])=>{
      if(['$and','$or'].includes(key)){
        if(!Array.isArray(value)||value.length<1||value.length>20)fail('FILTER_INVALID');
        return '('+value.map(v=>filterExpr(v,depth+1)).join(key==='$and'?' AND ':' OR ')+')';
      }
      return compare(key,value);
    }).join(' AND ')||'TRUE')+')';
  }
  function policyExpr(rule){
    if(rule===true)return 'TRUE';
    if(!plain(rule))return 'FALSE';
    return '('+(Object.entries(rule).map(([key,value])=>{
      if(key==='$and'||key==='$or')return '('+value.map(policyExpr).join(key==='$and'?' AND ':' OR ')+')';
      if(key==='user_condition')return userCondition(value,scope)?'TRUE':'FALSE';
      if(key==='id'||key.startsWith('data.')){
        const expected=resolveExpected(value,scope);
        if(typeof expected==='symbol')return 'FALSE';
        return compare(key==='id'?'id':key.slice(5),expected);
      }
      return 'FALSE';
    }).join(' AND ')||'FALSE')+')';
  }
  return {values,bind,fieldExpr,filterExpr,policyExpr};
}

export function createInsureStore(pool,{resolveAssignee,expectedProjectId,expectedBranchId,expectedEndpointId}={}){
  if(!pool||typeof pool.connect!=='function'||typeof pool.query!=='function')throw new TypeError('A PostgreSQL pool is required');

  async function transaction(input,work){
    const scope=normalizeScope(input),client=await pool.connect();
    try{
      await client.query('BEGIN');
      await client.query("SELECT set_config('insureiq.tenant_id',$1,true),set_config('insureiq.workspace_id',$2,true),set_config('insureiq.user_id',$3,true)",[scope.tenantId,scope.workspaceId,scope.userId]);
      const result=await work(client,scope);
      await client.query('COMMIT');return result;
    }catch(error){
      await client.query('ROLLBACK').catch(()=>{});
      if(error instanceof InsureStoreError)throw error;
      if(error.code==='23505')fail('RECORD_ALREADY_LINKED',409);
      if(error.code==='42501')fail('WORKSPACE_ACCESS_DENIED',403);
      throw error;
    }finally{client.release();}
  }
  async function audit(client,scope,entity,id,action,fields=[]){
    await client.query('INSERT INTO insureiq_native.mutation_audit(id,tenant_id,workspace_id,actor_id,seat_id,entity,entity_id,action,changed_fields) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [randomUUID(),scope.tenantId,scope.workspaceId,scope.userId,scope.seatId,entity,id,action,fields]);
  }
  async function bootstrap(client,scope){
    await client.query('INSERT INTO insureiq_native.agency_binding(tenant_id,workspace_id,agency_id,environment) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',
      [scope.tenantId,scope.workspaceId,scope.agencyId,scope.environment]);
    const {rows:[binding]}=await client.query('SELECT agency_id,environment FROM insureiq_native.agency_binding WHERE tenant_id=$1 AND workspace_id=$2',[scope.tenantId,scope.workspaceId]);
    if(!binding||binding.agency_id!==scope.agencyId||binding.environment!==scope.environment)fail('CORE_AGENCY_MAPPING_CONFLICT',409);
    const data={name:String(scope.workspaceName||scope.workspace?.name||'InsureIQ agency').slice(0,160),account_kind:'agency',org_type:'team',
      assignment_mode:'manual',meeting_tool:'google_meet',abracadabra_onboarding_choice:'defer',abracadabra_encryption_status:'not_activated',
      retention_days:2555,backup_enabled:false,backup_provider:'none',backup_status:'not_configured',compliance_enabled:false,
      twilio_voice_enabled:false,twilio_subaccount_status:'unconfigured',twilio_connection_status:'unconfigured',
      ...(scope.coreRole==='owner'?{owner_user_id:scope.userId}:{})};
    await client.query("INSERT INTO insureiq_native.entity_record(tenant_id,workspace_id,entity,id,data,source_kind,created_by,updated_by) VALUES($1,$2,'Agency',$3,$4::jsonb,'core_binding',$5,$5) ON CONFLICT DO NOTHING",
      [scope.tenantId,scope.workspaceId,scope.agencyId,JSON.stringify(data),scope.userId]);
  }
  async function locked(client,scope,entity,id){
    if(!recordId.test(id||''))fail('RECORD_ID_INVALID');
    const {rows:[row]}=await client.query('SELECT * FROM insureiq_native.entity_record WHERE tenant_id=$1 AND workspace_id=$2 AND entity=$3 AND id=$4 FOR UPDATE',[scope.tenantId,scope.workspaceId,entity,id]);
    if(!row)fail('RECORD_NOT_FOUND',404);return row;
  }
  async function insert(client,scope,entity,id,data,sourceKind='native_user'){
    const {rows:[row]}=await client.query('INSERT INTO insureiq_native.entity_record(tenant_id,workspace_id,entity,id,data,source_kind,created_by,updated_by) VALUES($1,$2,$3,$4,$5::jsonb,$6,$7,$7) RETURNING *',
      [scope.tenantId,scope.workspaceId,entity,id,JSON.stringify(data),sourceKind,scope.userId]);
    await audit(client,scope,entity,id,'created',Object.keys(data));return row;
  }
  async function update(client,scope,entity,id,data,fields,sourceKind=null){
    const {rows:[row]}=await client.query('UPDATE insureiq_native.entity_record SET data=$5::jsonb,updated_by=$6,updated_at=statement_timestamp(),revision=revision+1,source_kind=COALESCE($7::text,source_kind) WHERE tenant_id=$1 AND workspace_id=$2 AND entity=$3 AND id=$4 RETURNING *',
      [scope.tenantId,scope.workspaceId,entity,id,JSON.stringify(data),scope.userId,sourceKind]);
    if(!row)fail('RECORD_NOT_FOUND',404);
    await audit(client,scope,entity,id,'updated',fields);return row;
  }

  async function mutate(client,scope,entity,operation,id,input){
    const schema=assertEntity(entity);
    if(!editable.has(entity)||['User','Seat'].includes(entity))fail('VERIFIED_SERVICE_REQUIRED',403);
    if(operation==='create'){
      if(entity==='Agency')fail('CORE_PROVISIONING_REQUIRED',403);
      const data=sanitizeData(entity,input,scope,{create:true});
      const newId=randomUUID();
      if(!allows(schema.rls?.create,scope,{...data,id:newId,agency_id:scope.agencyId}))fail('ENTITY_ACTION_DENIED',403);
      if(entity==='AuditEvent'&&data.entity_id){
        if(!schemas.has(data.entity_type))fail('AUDIT_TARGET_INVALID');
        await locked(client,scope,data.entity_type,data.entity_id);
      }
      return outputRow(await insert(client,scope,entity,newId,data,entity==='AuditEvent'?'client_annotation':'native_user'),scope);
    }
    const row=await locked(client,scope,entity,id),before=outputRow(row,scope);
    if(!allows(schema.rls?.[operation],scope,before))fail('ENTITY_ACTION_DENIED',403);
    if(operation==='delete'){
      if(entity==='Agency'||entity==='AuditEvent')fail('ENTITY_ACTION_DENIED',403);
      await client.query('DELETE FROM insureiq_native.entity_record WHERE tenant_id=$1 AND workspace_id=$2 AND entity=$3 AND id=$4',[scope.tenantId,scope.workspaceId,entity,id]);
      await audit(client,scope,entity,id,'deleted');return {id,deleted:true};
    }
    const data=sanitizeData(entity,input,scope,{existing:row.data});
    if(!allows(schema.rls?.update,scope,{...data,id,agency_id:scope.agencyId}))fail('ENTITY_ACTION_DENIED',403);
    return outputRow(await update(client,scope,entity,id,data,Object.keys(input)),scope);
  }

  function projectedIdentity(scope,entity){
    const user=publicProfile(scope);
    if(entity==='User')return [user];
    return [{id:scope.seatId,agency_id:scope.agencyId,key:scope.seatId,label:scope.role==='admin'?'Agency administrator':'Agent seat',
      seat_role:scope.role,seat_type:['assistant','super_assistant'].includes(scope.role)?'assistant':'primary',included:'base',status:'filled',
      holder_user_id:scope.userId,holder_name:user.full_name,holder_email:user.email,order:0}];
  }

  async function executeEntity({scope:input,entity,operation='list',id,data,filter={},sort='-created_date',limit=100,skip=0,groupBy}={}){
    const scope=normalizeScope(input),schema=assertEntity(entity);
    if(!['list','filter','get','count','aggregate',...mutations].includes(operation))fail('OPERATION_UNSUPPORTED');
    if(!Number.isInteger(limit)||limit<1||limit>500||!Number.isInteger(skip)||skip<0||skip>10000)fail('PAGINATION_INVALID');
    if(!plain(filter))fail('FILTER_INVALID');
    if(entity==='User'||entity==='Seat'){
      if(mutations.has(operation))fail('CORE_PROVISIONING_REQUIRED',403);
      const items=projectedIdentity(scope,entity).filter(row=>Object.entries(filter).every(([k,v])=>!plain(v)&&row[k]===v));
      if(operation==='get'){const item=items.find(r=>r.id===id);if(!item)fail('RECORD_NOT_FOUND',404);return item;}
      if(operation==='count')return items.length;
      if(operation==='aggregate')fail('AGGREGATION_UNSUPPORTED');
      return {items:items.slice(skip,skip+limit),has_more:false};
    }
    return transaction(scope,async(client,s)=>{
      await bootstrap(client,s);
      if(operation==='bulkCreate'||operation==='bulkUpdate'){
        if(!Array.isArray(data)||data.length>400||Buffer.byteLength(JSON.stringify(data))>2097152)fail('BATCH_INVALID',413);
        const result=[];
        for(const item of data){
          if(!plain(item))fail('BATCH_ITEM_INVALID');
          let patch=item;
          if(operation==='bulkUpdate'){
            const {id:recordKey,...flat}=item;
            if(Object.hasOwn(flat,'data')){
              if(Object.keys(flat).length!==1||!plain(flat.data))fail('BATCH_ITEM_INVALID');
              patch=flat.data;
            }else patch=flat;
            result.push(await mutate(client,s,entity,'update',recordKey,patch));
          }else result.push(await mutate(client,s,entity,'create',undefined,patch));
        }
        return result;
      }
      if(mutations.has(operation))return mutate(client,s,entity,operation,id,data);
      const q=queryBuilder(entity,s);
      const where=['r.tenant_id='+q.bind(s.tenantId)+'::uuid','r.workspace_id='+q.bind(s.workspaceId)+'::uuid','r.entity='+q.bind(entity),q.policyExpr(schema.rls?.read),q.filterExpr(filter)];
      if(operation==='get'){
        if(!recordId.test(id||''))fail('RECORD_ID_INVALID');
        where.push('r.id='+q.bind(id));
      }
      const source=' FROM insureiq_native.entity_record r WHERE '+where.join(' AND ');
      if(operation==='count'){
        const {rows:[row]}=await client.query('SELECT COUNT(*)::integer AS count'+source,q.values);return row.count;
      }
      if(operation==='aggregate'){
        if(typeof groupBy!=='string')fail('AGGREGATE_GROUP_REQUIRED');
        const expr=q.fieldExpr(groupBy);
        const {rows}=await client.query('SELECT '+expr+' AS value,COUNT(*)::integer AS count'+source+' GROUP BY 1 ORDER BY 1 LIMIT 100',q.values);
        return {rows:rows.map(row=>({[groupBy]:row.value,count:row.count}))};
      }
      if(typeof sort!=='string'||!/^-?[A-Za-z_][A-Za-z0-9_]*$/.test(sort))fail('SORT_INVALID');
      const field=sort.startsWith('-')?sort.slice(1):sort;
      const ordering=q.fieldExpr(field)+(sort.startsWith('-')?' DESC':' ASC')+' NULLS LAST,r.id ASC';
      const {rows}=await client.query('SELECT r.*'+source+' ORDER BY '+ordering+' LIMIT '+q.bind(operation==='get'?1:limit+1)+' OFFSET '+q.bind(skip),q.values);
      if(operation==='get'){if(!rows.length)fail('RECORD_NOT_FOUND',404);return outputRow(rows[0],s);}
      return {items:rows.slice(0,limit).map(row=>outputRow(row,s)),has_more:rows.length>limit};
    });
  }

  async function convertProspect(input,{prospect_id,policies=[],next_review_date=''}={}){
    if(!recordId.test(prospect_id||'')||!Array.isArray(policies)||policies.length>30)fail('CONVERSION_INVALID');
    checkJson(policies);
    return transaction(input,async(client,scope)=>{
      await bootstrap(client,scope);
      const prospect=await locked(client,scope,'Prospect',prospect_id);
      if(!['admin','manager'].includes(scope.role)&&prospect.data.owner_id!==scope.userId)fail('PROSPECT_OWNER_REQUIRED',403);
      const {rows:[found]}=await client.query("SELECT id FROM insureiq_native.entity_record WHERE tenant_id=$1 AND workspace_id=$2 AND entity='Client' AND data->>'prospect_id'=$3 LIMIT 1",[scope.tenantId,scope.workspaceId,prospect_id]);
      if(found)return {client_id:found.id,already_converted:true};
      const premiums=policies.map(p=>{if(!plain(p))fail('POLICY_INVALID');const n=Number(p.annual_premium||0);if(!Number.isFinite(n)||n<0)fail('POLICY_PREMIUM_INVALID');return n;});
      const fields={};for(const key of ['full_name','email','phone','city','state','source','owner_id','owner_name'])if(prospect.data[key]!==undefined)fields[key]=prospect.data[key];
      const data=sanitizeData('Client',{...fields,prospect_id,owner_id:prospect.data.owner_id||scope.userId,stage:'onboarding',heat:'hot',
        policies,annual_premium:premiums.reduce((a,b)=>a+b,0),portal_enabled:false,next_review_date,notes:prospect.data.headline||''},scope,{create:true,internal:true});
      const id=randomUUID();await insert(client,scope,'Client',id,data,'native_system');
      await update(client,scope,'Prospect',prospect_id,{...prospect.data,stage:'decision',converted_client_id:id,next_action:'Hand off to client onboarding'},['stage','converted_client_id','next_action']);
      await audit(client,scope,'Client',id,'converted',['prospect_id']);
      return {client_id:id,already_converted:false};
    });
  }

  async function validateLeads(input,{lead_ids}={}){
    if(lead_ids!==undefined&&(!Array.isArray(lead_ids)||lead_ids.length>200||lead_ids.some(id=>!recordId.test(id))))fail('LEAD_SELECTION_INVALID');
    const disposable=new Set(['mailinator.com','guerrillamail.com','10minutemail.com','tempmail.com','trashmail.com','yopmail.com','sharklasers.com','getnada.com','dispostable.com','fakeinbox.com']);
    const roleMailboxes=new Set(['info','admin','sales','support','office','contact','noreply','no-reply','help']);
    const emailCheck=value=>{
      const email=String(value||'').trim().toLowerCase();
      if(!email)return {status:'invalid',note:'no email on file'};
      if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email))return {status:'invalid',note:'malformed address'};
      const [local,domain]=email.split('@');
      if(disposable.has(domain))return {status:'risky',note:'disposable domain'};
      if(roleMailboxes.has(local))return {status:'risky',note:'role-based mailbox'};
      return {status:'valid',note:''};
    };
    const phoneCheck=value=>{
      const digits=String(value||'').replace(/\D/g,''),ten=digits.length===11&&digits[0]==='1'?digits.slice(1):digits;
      if(ten.length!==10)return {status:'invalid',type:'',note:'not a 10-digit US number'};
      if(['0','1'].includes(ten[0]))return {status:'invalid',type:'',note:'invalid area code'};
      if(['0','1'].includes(ten[3]))return {status:'invalid',type:'',note:'invalid exchange'};
      const toll=['800','833','844','855','866','877','888'].includes(ten.slice(0,3));
      return {status:'valid',type:toll?'toll-free':'us-line',note:toll?'toll-free line, not a personal number':''};
    };
    return transaction(input,async(client,scope)=>{
      await bootstrap(client,scope);
      const {rows:all}=await client.query("SELECT * FROM insureiq_native.entity_record WHERE tenant_id=$1 AND workspace_id=$2 AND entity='Lead' ORDER BY created_at,id LIMIT 500 FOR UPDATE",[scope.tenantId,scope.workspaceId]);
      const selected=lead_ids?new Set(lead_ids):null;
      const targets=all.filter(row=>!['assigned','claiming'].includes(row.data.status)&&(selected?selected.has(row.id):row.data.status==='vault'||!row.data.validated_at)).slice(0,200);
      if(selected&&[...selected].some(id=>!all.some(row=>row.id===id)))fail('LEAD_NOT_FOUND',404);
      const counts={checked:0,valid:0,risky:0,rejected:0};
      const byEmail=new Map(),byPhone=new Map();
      for(const row of all){
        const e=String(row.data.email||'').trim().toLowerCase(),p=String(row.data.phone||'').replace(/\D/g,'').slice(-10);
        // Keep the first record as the canonical duplicate target; never reject both copies.
        if(e&&!byEmail.has(e))byEmail.set(e,row.id);
        if(p.length===10&&!byPhone.has(p))byPhone.set(p,row.id);
      }
      for(const row of targets){
        const value=row.data,email=emailCheck(value.email),phone=phoneCheck(value.phone);
        const e=String(value.email||'').trim().toLowerCase(),p=String(value.phone||'').replace(/\D/g,'').slice(-10);
        const duplicate=[byEmail.get(e),byPhone.get(p)].find(id=>id&&id!==row.id)||'';
        const status=duplicate||email.status==='invalid'||phone.status==='invalid'?'rejected':'validated';
        const next={...value,status,email_status:email.status,phone_status:phone.status,phone_type:phone.type,
          duplicate_of:duplicate,validation_notes:[email.note,phone.note,duplicate?'duplicate record':''].filter(Boolean).join(' · '),
          validated_at:new Date().toISOString(),dnc_status:'not_checked',litigation_status:'not_checked'};
        await update(client,scope,'Lead',row.id,next,['status','email_status','phone_status','phone_type','duplicate_of','validation_notes','validated_at','dnc_status','litigation_status'],'native_system');
        await audit(client,scope,'Lead',row.id,'local_format_validated',['email','phone']);
        counts.checked++;
        if(status==='rejected')counts.rejected++;else if(email.status==='risky')counts.risky++;else counts.valid++;
      }
      return {...counts,message:counts.checked?'Email format, US phone format, and duplicate checks completed. DNC and litigation status remain not checked until a verified screening service supplies a receipt.':'Nothing left to validate in the vault.'};
    });
  }

  async function assignLead(input,{lead_id,member_id}={}){
    const scope=normalizeScope(input);
    if(!['admin','manager'].includes(scope.role))fail('MANAGER_REQUIRED',403);
    if(!recordId.test(lead_id||'')||!uuid.test(member_id||''))fail('ASSIGNMENT_INVALID');
    if(typeof resolveAssignee!=='function')fail('PRODUCER_VERIFICATION_UNAVAILABLE',503,'Core producer licence verification must be connected before assigning leads.');
    const member=await resolveAssignee(scope,member_id);
    if(!member||member.userId!==member_id||member.tenantId!==scope.tenantId||member.workspaceId!==scope.workspaceId||member.active!==true||!['admin','manager','agent'].includes(member.role))fail('ASSIGNEE_NOT_AUTHORIZED',403);
    return transaction(scope,async(client,s)=>{
      await bootstrap(client,s);
      const lead=await locked(client,s,'Lead',lead_id),value=lead.data;
      if(value.status==='assigned'&&value.prospect_id)return {prospect_id:value.prospect_id,already_assigned:true};
      if(value.status!=='validated'||value.dnc_status!=='clear'||value.litigation_status!=='clear')fail('VERIFIED_SCREENING_REQUIRED',409);
      const {rows:[receipt]}=await client.query("SELECT id FROM insureiq_native.entity_record WHERE tenant_id=$1 AND workspace_id=$2 AND entity='VaultScreeningEvent' AND source_kind='verified_provider' AND data->>'lead_id'=$3 AND data->>'service'='dnc_litigator' AND data->>'provider'='landlineremover' AND data->>'status'='settled' AND data->>'result'='clear' AND data#>>'{findings,federal_dnc}'='clear' AND data#>>'{findings,state_dnc}'='clear' AND data#>>'{findings,tcpa_litigator}'='clear' ORDER BY created_at DESC LIMIT 1",[s.tenantId,s.workspaceId,lead_id]);
      if(!receipt)fail('VENDOR_SCREENING_RECEIPT_REQUIRED',409);
      if(value.state&&(!member.licenseVerified||!Array.isArray(member.licensedStates)||!member.licensedStates.map(v=>String(v).toUpperCase()).includes(value.state.toUpperCase())))fail('STATE_LICENCE_REQUIRED',409);
      const {rows:[existing]}=await client.query("SELECT id FROM insureiq_native.entity_record WHERE tenant_id=$1 AND workspace_id=$2 AND entity='Prospect' AND data->>'lead_id'=$3 LIMIT 1",[s.tenantId,s.workspaceId,lead_id]);
      let id=existing?.id;
      if(!id){
        id=randomUUID();const fields={};for(const key of ['full_name','email','phone','city','state','source'])if(value[key]!==undefined)fields[key]=value[key];
        const data=sanitizeData('Prospect',{...fields,lead_id,owner_id:member_id,owner_name:member.name||'',stage:'new',heat:'warm',intent_score:0,next_action:'First outreach call',next_action_date:new Date().toISOString().slice(0,10),profile_depth:0},s,{create:true,internal:true});
        await insert(client,s,'Prospect',id,data,'native_system');
      }
      await update(client,s,'Lead',lead_id,{...value,status:'assigned',assigned_to_id:member_id,assigned_to_name:member.name||'',assigned_at:new Date().toISOString(),prospect_id:id},['status','assigned_to_id','assigned_at','prospect_id']);
      await audit(client,s,'Lead',lead_id,'assigned',['assigned_to_id','prospect_id']);
      return {prospect_id:id,already_assigned:Boolean(existing)};
    });
  }

  async function putSession({digest,ciphertext,expiresAt}={}){
    const expiry=new Date(expiresAt),time=expiry.getTime();
    if(!digestPattern.test(digest||'')||typeof ciphertext!=='string'||ciphertext.length<20||ciphertext.length>32768||!Number.isFinite(time)||time<=Date.now()||time>Date.now()+86400000)fail('SESSION_INVALID');
    await pool.query('INSERT INTO insureiq_native.product_session(digest,ciphertext,expires_at) VALUES($1,$2,$3) ON CONFLICT(digest) DO UPDATE SET ciphertext=EXCLUDED.ciphertext,expires_at=EXCLUDED.expires_at',[digest,ciphertext,expiry]);
  }
  async function getSession(digest){
    if(!digestPattern.test(digest||''))return null;
    const {rows:[row]}=await pool.query('SELECT ciphertext,expires_at FROM insureiq_native.product_session WHERE digest=$1 AND expires_at>statement_timestamp()',[digest]);
    return row?{ciphertext:row.ciphertext,expiresAt:new Date(row.expires_at).toISOString()}:null;
  }
  async function deleteSession(digest){
    if(!digestPattern.test(digest||''))return;
    await pool.query('DELETE FROM insureiq_native.product_session WHERE digest=$1',[digest]);
  }
  async function health(){
    const {rows:[r]}=await pool.query("SELECT current_database() AS database,current_user AS role,current_setting('neon.project_id',true) AS project_id,current_setting('neon.branch_id',true) AS branch_id,current_setting('neon.endpoint_id',true) AS endpoint_id,(SELECT COALESCE(max(version),0) FROM insureiq_native.schema_version) AS schema_version,(SELECT NOT rolsuper AND NOT rolbypassrls AND NOT rolcreaterole AND NOT rolcreatedb FROM pg_roles WHERE rolname=current_user) AS restricted_role");
    const targetVerified=Boolean(expectedProjectId&&expectedBranchId&&expectedEndpointId&&r.project_id===expectedProjectId&&r.branch_id===expectedBranchId&&r.endpoint_id===expectedEndpointId);
    return {ok:targetVerified&&['insureiq_native_staging','insureiq_native_production'].includes(r.database)&&r.schema_version===1&&r.role==='insureiq_native_runtime'&&r.restricted_role===true,schemaVersion:r.schema_version,restrictedRuntime:r.restricted_role===true,targetVerified};
  }
  const profile=input=>transaction(input,async(client,scope)=>{await bootstrap(client,scope);return publicProfile(scope);});
  return {executeEntity,profile,convertProspect,validateLeads,assignLead,health,putSession,getSession,deleteSession};
}
