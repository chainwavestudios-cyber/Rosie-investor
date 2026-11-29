import test from 'node:test';
import assert from 'node:assert/strict';
import {directoryScope,validateDirectoryRequest,handleCoreDirectory} from '../core-role-directory.mjs';
const actor='a'.repeat(24), app='6b06cd2caf27fb712181e431',service='srv-dbvkq4utlv9c73e4o5i0';
const event='11111111-1111-4111-8111-111111111111';
const env={CORE_ROLE_DIRECTORY_STAGING_ENABLED:'true',CORE_ROLE_DIRECTORY_STAGING_HMAC_KEY:'d'.repeat(64),CORE_ROLE_DIRECTORY_OPERATOR_IDS_JSON:JSON.stringify([actor])};
const base={app_id:app,org_id:'rosie-core-internal',environment:'staging',actor_id:actor};
const message={...base,event_id:event,recipient_agent_id:'A17',message:'synthetic note'};
const scope=directoryScope(env,service);
test('separate key, exact service, explicit opt-in and actor enrollment required',()=>{
 assert.ok(scope);assert.equal(directoryScope({},service),null);
 assert.equal(directoryScope(env,'other-service'),null);
 assert.equal(directoryScope(env,service,[env.CORE_ROLE_DIRECTORY_STAGING_HMAC_KEY]),null);
 assert.equal(directoryScope({...env,CORE_ROLE_DIRECTORY_OPERATOR_IDS_JSON:'[]'},service),null);
});
test('only exact staged read, note and status requests are admitted',()=>{
 assert.equal(validateDirectoryRequest('/v1/core/roles',base,scope),true);
 assert.equal(validateDirectoryRequest('/v1/core/mention',message,scope),true);
 assert.equal(validateDirectoryRequest('/v1/core/mention/status',{...base,event_id:event},scope),true);
 for(const x of [{...message,environment:'production'},{...message,actor_id:'b'.repeat(24)},{...message,org_id:'foreign'},{...message,app_id:'b'.repeat(24)},{...message,recipient_agent_id:'@chris'},{...message,job_id:event},{...message,message:'é'.repeat(700)}])assert.equal(validateDirectoryRequest('/v1/core/mention',x,scope),false);
});
test('denied request never reaches SQL',async()=>{
 const sql=()=>{throw Error('unexpected SQL')};
 assert.equal((await handleCoreDirectory(sql,'/v1/core/mention',{...message,environment:'production'},scope))[0],403);
});
test('directory read projects registered identities without exposing runtime URLs',async()=>{
 const sql=async(strings)=>{assert.match(strings.join(' '),/endpoint_bound/);return [{agent_id:'A17',endpoint_bound:true}]};
 const [status,result]=await handleCoreDirectory(sql,'/v1/core/roles',base,scope);
 assert.equal(status,200);assert.equal(result.agents[0].agent_id,'A17');assert.equal(result.worker_started,false);
});
test('note persists event and ACK but never creates a job; retry collision and ACK readback',async()=>{
 const queries=[];let inserted=true;let same=true;
 const sql=async(strings)=>{const q=strings.join(' ');queries.push(q);if(q.includes('agent_message_receipts'))return [{event_id:event,recipient_agent_id:'A17',delivery_ack:event,recipient_ack_at:'2026-11-28T00:00:00Z'}];if(q.includes('SELECT agent_id'))return [{agent_id:'A17'}];if(q.includes('INSERT INTO core_agents.events')){const a=inserted;inserted=false;return a?[{event_id:event}]:[];}if(q.includes('INSERT INTO core_agents.acks'))return [{ack_id:event}];if(q.includes('SELECT a.ack_id'))return same?[{ack_id:event}]:[];throw Error(q)};
 sql.begin=async f=>f(sql);sql.json=x=>x;
 const [first,result]=await handleCoreDirectory(sql,'/v1/core/mention',message,scope);
 assert.equal(first,202);assert.equal(result.state,'persisted');assert.equal(result.recipient_ack_at,null);assert.equal(result.worker_started,false);
 assert.equal((await handleCoreDirectory(sql,'/v1/core/mention',message,scope))[0],200);
 same=false;assert.equal((await handleCoreDirectory(sql,'/v1/core/mention',{...message,message:'changed'},scope))[0],409);
 assert.equal((await handleCoreDirectory(sql,'/v1/core/mention/status',{...base,event_id:event},scope))[1].state,'acknowledged');
 assert.ok(queries.every(q=>!q.includes('core_agents.jobs')));
});
