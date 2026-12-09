import assert from 'node:assert/strict';
import {randomUUID,createHash,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import pg from 'pg';
import {createInsureStore} from './store.mjs';

if(process.env.INSURE_DB_INTEGRATION!=='1'){
 process.stdout.write('Database integration verification is disabled; set INSURE_DB_INTEGRATION=1 to run.\n');
 process.exit(0);
}
assert(process.env.DATABASE_URL,'DATABASE_URL is required when database verification is enabled');
assert.equal(new URL(process.env.DATABASE_URL).pathname,'/insureiq_native_staging','Verification may only target the isolated native staging database');
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:5,connectionTimeoutMillis:15000});
const expectedTarget={expectedProjectId:'curly-wave-11067239',expectedBranchId:'br-sparkling-art-be84hcqp',expectedEndpointId:'ep-fancy-fire-bepxgcdk'};
const store=createInsureStore(pool,expectedTarget);
const passed=[];
const runId=randomUUID();
const alpha={appId:'insureiq',tenantId:randomUUID(),workspaceId:randomUUID(),userId:randomUUID(),seatId:randomUUID(),role:'owner',environment:'staging',workspaceName:'InsureIQ synthetic database verification '+runId,fullName:'Synthetic QA owner'};
const bravo={...alpha,tenantId:randomUUID(),workspaceId:randomUUID(),seatId:randomUUID(),workspaceName:'InsureIQ synthetic second tenant '+runId};
const alphaOther={...alpha,workspaceId:randomUUID(),seatId:randomUUID(),workspaceName:'InsureIQ synthetic same tenant other workspace '+runId};
const member={...alpha,userId:randomUUID(),seatId:randomUUID(),role:'member',fullName:'Synthetic QA member'};
const entity=(scope,entity,operation,rest={})=>store.executeEntity({scope,entity,operation,...rest});
const reject=async(fn,code)=>assert.rejects(fn,error=>error.code===code);
const test=async(name,fn)=>{await fn();passed.push(name);process.stdout.write('PASS '+name+'\n');};

try{
 await test('restricted runtime and exact Neon target health',async()=>{
  assert.deepEqual(await store.health(),{ok:true,schemaVersion:1,restrictedRuntime:true,targetVerified:true});
  const mismatched=createInsureStore(pool,{...expectedTarget,expectedBranchId:'br-forbidden-mismatched-target'});
  assert.equal((await mismatched.health()).ok,false);assert.equal((await mismatched.health()).targetVerified,false);
 });
 await test('Core workspace projection and real agency binding',async()=>{
  const user=await store.profile(alpha);assert.equal(user.id,alpha.userId);assert.equal(user.role,'admin');assert.equal(user.seat_role,'admin');assert.equal(user.agency_id,alpha.workspaceId);
  const agency=await entity(alpha,'Agency','get',{id:alpha.workspaceId});assert.equal(agency.owner_user_id,alpha.userId);assert.equal(agency.native_provenance,'core_binding');assert.equal(agency.backup_enabled,false);assert.equal(agency.data_key,undefined);
  const seats=await entity(alpha,'Seat','filter',{filter:{agency_id:alpha.workspaceId}});assert.equal(seats.items.length,1);assert.equal(seats.items[0].holder_user_id,alpha.userId);
  assert.equal((await entity(member,'User','list')).items.length,1);
 });
 let lead,prospect;
 await test('business record creation and schema validation',async()=>{
  lead=await entity(alpha,'Lead','create',{data:{full_name:'Synthetic lead '+runId,email:'synthetic-'+runId+'@example.com',phone:'2025550192',state:'VA',agency_id:alpha.workspaceId}});
  assert.equal(lead.status,'vault');assert.equal(lead.dnc_status,'not_checked');
  prospect=await entity(member,'Prospect','create',{data:{full_name:'Synthetic prospect '+runId,email:'synthetic-prospect@example.com',phone:'2025550193'}});
  assert.equal(prospect.owner_id,member.userId);
  await reject(()=>entity(alpha,'Lead','create',{data:{phone:'2025550199'}}),'REQUIRED_FIELD');
  await reject(()=>entity(alpha,'Lead','create',{data:{full_name:'invalid',unknown_field:1}}),'UNKNOWN_FIELD');
 });
 await test('cross-tenant and cross-workspace denial',async()=>{
  for(const foreign of [bravo,alphaOther]){
   assert.equal(await entity(foreign,'Lead','count'),0);
   await reject(()=>entity(foreign,'Lead','get',{id:lead.id}),'RECORD_NOT_FOUND');
   await reject(()=>entity(foreign,'Lead','update',{id:lead.id,data:{full_name:'forbidden'}}),'RECORD_NOT_FOUND');
  }
  await reject(()=>entity(alpha,'Lead','create',{data:{full_name:'cross agency',agency_id:bravo.workspaceId}}),'CROSS_AGENCY_WRITE');
 });
 await test('public verified-service and credential write protection',async()=>{
  await reject(()=>entity(alpha,'Lead','update',{id:lead.id,data:{dnc_status:'clear'}}),'SCREENING_RECEIPT_REQUIRED');
  await reject(()=>entity(alpha,'Lead','update',{id:lead.id,data:{status:'validated'}}),'SCREENING_RECEIPT_REQUIRED');
  await reject(()=>entity(alpha,'Lead','update',{id:lead.id,data:{assigned_to_id:alpha.userId}}),'VERIFIED_SERVICE_FIELD');
  await reject(()=>entity(alpha,'Agency','update',{id:alpha.workspaceId,data:{data_key:'forged'}}),'PROTECTED_FIELD');
  await reject(()=>entity(alpha,'Agency','update',{id:alpha.workspaceId,data:{compliance_enabled:true}}),'CORE_MANAGED_FIELD');
  await reject(()=>entity(alpha,'User','update',{id:alpha.userId,data:{license_verified:true}}),'CORE_PROVISIONING_REQUIRED');
  await reject(()=>entity(alpha,'ServiceCreditWallet','list'),'CORE_MANAGED_CAPABILITY_REQUIRED');
  await reject(()=>entity(alpha,'SecureRecord','list'),'CORE_MANAGED_CAPABILITY_REQUIRED');
 });
 await test('local validation never represents provider screening',async()=>{
  const duplicate=await entity(alpha,'Lead','create',{data:{full_name:'Synthetic duplicate '+runId,email:lead.email,phone:lead.phone,state:'VA'}});
  const result=await store.validateLeads(alpha,{lead_ids:[lead.id,duplicate.id]});assert.equal(result.checked,2);assert.equal(result.valid,1);assert.equal(result.rejected,1);
  const validated=await entity(alpha,'Lead','get',{id:lead.id});assert.equal(validated.status,'validated');assert.equal(validated.dnc_status,'not_checked');assert.equal(validated.litigation_status,'not_checked');
  const second=await entity(alpha,'Lead','get',{id:duplicate.id});assert.equal(second.status,'rejected');assert.equal(second.duplicate_of,lead.id);
  await reject(()=>store.assignLead(alpha,{lead_id:lead.id,member_id:member.userId}),'PRODUCER_VERIFICATION_UNAVAILABLE');
  const withVerifiedMember=createInsureStore(pool,{...expectedTarget,resolveAssignee:async()=>({userId:member.userId,tenantId:alpha.tenantId,workspaceId:alpha.workspaceId,active:true,role:'agent',licenseVerified:true,licensedStates:['VA']})});
  await reject(()=>withVerifiedMember.assignLead(alpha,{lead_id:lead.id,member_id:member.userId}),'VERIFIED_SCREENING_REQUIRED');
 });
 await test('member deletion policy and owner conversion policy',async()=>{
  await reject(()=>entity(member,'Lead','delete',{id:lead.id}),'ENTITY_ACTION_DENIED');
  const stranger={...member,userId:randomUUID(),seatId:randomUUID()};
  await reject(()=>store.convertProspect(stranger,{prospect_id:prospect.id}),'PROSPECT_OWNER_REQUIRED');
 });
 await test('concurrent conversion is atomic and idempotent',async()=>{
  const conversions=await Promise.all(Array.from({length:5},()=>store.convertProspect(member,{prospect_id:prospect.id,policies:[{policy_number:'SYNTHETIC',annual_premium:1200}]})));
  assert.equal(new Set(conversions.map(x=>x.client_id)).size,1);assert.equal(conversions.filter(x=>!x.already_converted).length,1);
  assert.equal(await entity(alpha,'Client','count',{filter:{prospect_id:prospect.id}}),1);
  const updated=await entity(alpha,'Prospect','get',{id:prospect.id});assert.equal(updated.converted_client_id,conversions[0].client_id);
  const client=await entity(alpha,'Client','get',{id:conversions[0].client_id});assert.equal(client.annual_premium,1200);assert.equal(client.portal_enabled,false);
 });
 await test('bulk update accepts actual recovered flat and nested forms',async()=>{
  const flat=await entity(alpha,'Lead','bulkUpdate',{data:[{id:lead.id,city:'Richmond'}]});assert.equal(flat[0].city,'Richmond');
  const nested=await entity(alpha,'Lead','bulkUpdate',{data:[{id:lead.id,data:{city:'Alexandria'}}]});assert.equal(nested[0].city,'Alexandria');
  await reject(()=>entity(alpha,'Lead','bulkUpdate',{data:[{id:lead.id,data:{city:'x'},state:'VA'}]}),'BATCH_ITEM_INVALID');
 });
 await test('bulk mutations roll back completely on invalid member',async()=>{
  const before=await entity(alpha,'Lead','count');
  await reject(()=>entity(alpha,'Lead','bulkCreate',{data:[{full_name:'Rolled back synthetic lead '+runId},{full_name:'forged',dnc_status:'clear'}]}),'SCREENING_RECEIPT_REQUIRED');
  assert.equal(await entity(alpha,'Lead','count'),before);
 });
 await test('aggregate and scoped filtering match recovered frontend',async()=>{
  const result=await entity(alpha,'Prospect','aggregate',{filter:{agency_id:alpha.workspaceId},groupBy:'stage'});assert.deepEqual(result,{rows:[{stage:'decision',count:1}]});
  const rows=await entity(alpha,'Lead','filter',{filter:{$or:[{city:'Alexandria'},{state:'VA'}]},sort:'-updated_date',limit:1});assert.equal(rows.items.length,1);assert.equal(rows.has_more,true);
  await reject(()=>entity(alpha,'Lead','filter',{filter:{'id; DROP TABLE':1}}),'FILTER_FIELD_INVALID');
 });
 await test('runtime RLS denies unscoped access and protects audit',async()=>{
  assert.equal(Number((await pool.query('SELECT COUNT(*) AS n FROM insureiq_native.entity_record')).rows[0].n),0);
  assert.equal(Number((await pool.query('SELECT COUNT(*) AS n FROM insureiq_native.agency_binding')).rows[0].n),0);
  assert.equal(Number((await pool.query('SELECT COUNT(*) AS n FROM insureiq_native.mutation_audit')).rows[0].n),0);
  await reject(()=>pool.query("INSERT INTO insureiq_native.agency_binding(tenant_id,workspace_id,agency_id,environment) VALUES($1::uuid,$2::uuid,$2::text,'staging')",[randomUUID(),randomUUID()]),'42501');
  await reject(()=>pool.query('UPDATE insureiq_native.mutation_audit SET action=action WHERE false'),'42501');
  await reject(()=>pool.query('DELETE FROM insureiq_native.mutation_audit WHERE false'),'42501');
  const {rows}=await pool.query("SELECT c.relname,c.relrowsecurity,c.relforcerowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='insureiq_native' AND c.relname=ANY($1::text[]) ORDER BY c.relname",[['agency_binding','entity_record','mutation_audit']]);
  assert.equal(rows.length,3);assert(rows.every(r=>r.relrowsecurity&&r.relforcerowsecurity));
 });
 await test('encrypted-session storage isolated from generic records',async()=>{
  const digest=createHash('sha256').update('synthetic-test-session:'+runId).digest('hex');
  const key=randomBytes(32),iv=randomBytes(12),payload=JSON.stringify({coreToken:'synthetic-token-'+runId,workspaceId:alpha.workspaceId});
  const cipher=createCipheriv('aes-256-gcm',key,iv),encrypted=Buffer.concat([cipher.update(payload,'utf8'),cipher.final()]);
  const ciphertext=Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64url');
  await store.putSession({digest,ciphertext,expiresAt:new Date(Date.now()+60000)});
  const restored=(await store.getSession(digest)).ciphertext;assert.equal(restored,ciphertext);assert(!restored.includes('synthetic-token'));
  const bytes=Buffer.from(restored,'base64url'),decipher=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12));decipher.setAuthTag(bytes.subarray(12,28));
  assert.equal(Buffer.concat([decipher.update(bytes.subarray(28)),decipher.final()]).toString('utf8'),payload);
  await store.deleteSession(digest);assert.equal(await store.getSession(digest),null);
  await reject(()=>entity(alpha,'product_session','list'),'ENTITY_NOT_FOUND');
 });
 await test('unsupported Core roles fail closed',async()=>{
  for(const role of ['guest','viewer'])await reject(()=>store.profile({...alpha,role}),'CORE_ROLE_UNSUPPORTED');
 });
 const report={runId,database:'insureiq_native_staging',executedAt:new Date().toISOString(),tests:passed,passed:passed.length,syntheticScopes:[alpha,bravo,alphaOther].map(s=>({tenantId:s.tenantId,workspaceId:s.workspaceId})),customerRecordsRead:0};
 process.stdout.write(JSON.stringify(report)+'\n');
}catch(error){
 process.stderr.write(JSON.stringify({name:error.name,code:error.code,message:error.message,stack:error.stack?.split('\n').slice(0,5)})+'\n');
 process.exitCode=1;
}finally{await pool.end();}
