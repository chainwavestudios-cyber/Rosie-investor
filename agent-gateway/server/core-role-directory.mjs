import crypto from 'node:crypto';

export const DIRECTORY_PATHS = new Set(['/v1/core/roles','/v1/core/mention','/v1/core/mention/status']);
const ORG='rosie-core-internal', APP='6b06cd2caf27fb712181e431', SERVICE='srv-dbvkq4utlv9c73e4o5i0';
const subject=/^[a-f0-9]{24}$/;
const agent=/^A[0-9]{2,4}$/;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const fail=(status,error)=>[status,{ok:false,error,worker_started:false}];
const only=(obj,keys)=>Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));

export function directoryScope(env,serviceId,otherKeys=[]){
 if(env.CORE_ROLE_DIRECTORY_STAGING_ENABLED!=='true'||serviceId!==SERVICE)return null;
 const key=env.CORE_ROLE_DIRECTORY_STAGING_HMAC_KEY;
 if(typeof key!=='string'||key.length<40||otherKeys.includes(key))return null;
 try{
  const actors=JSON.parse(env.CORE_ROLE_DIRECTORY_OPERATOR_IDS_JSON||'[]');
  if(!Array.isArray(actors)||!actors.length||actors.length>20||!actors.every(x=>typeof x==='string'&&subject.test(x))||new Set(actors).size!==actors.length)return null;
  return {key,actors:new Set(actors)};
 }catch{return null;}
}
export function validateDirectoryRequest(path,x,scope){
 if(!scope||!x||Array.isArray(x)||typeof x!=='object'||x.app_id!==APP||
    x.org_id!==ORG||x.environment!=='staging'||!scope.actors.has(x.actor_id))return false;
 const base=['app_id','org_id','environment','actor_id'];
 if(path==='/v1/core/roles')return only(x,base);
 if(path==='/v1/core/mention/status')return only(x,[...base,'event_id'])&&uuid.test(x.event_id||'');
 return path==='/v1/core/mention'&&only(x,[...base,'event_id','recipient_agent_id','message'])&&
   uuid.test(x.event_id||'')&&agent.test(x.recipient_agent_id||'')&&typeof x.message==='string'&&
   !!x.message.trim()&&Buffer.byteLength(x.message,'utf8')<=1200;
}
export function directoryRequestAuthorized(req,path,raw,scope,authentic){
 return !!scope&&authentic(req,path,raw,scope.key);
}
export async function handleCoreDirectory(sql,path,x,scope){
 if(!validateDirectoryRequest(path,x,scope))return fail(403,'core_directory_scope_denied');
 if(path==='/v1/core/roles'){
  const rows=await sql`SELECT agent_id, display_name, role, desired_state, runtime_state,
    (runtime_endpoint IS NOT NULL AND length(runtime_endpoint)>0) AS endpoint_bound
    FROM core_agents.identities WHERE org_id=${ORG} ORDER BY agent_id LIMIT 1001`;
  if(rows.length>1000)return fail(503,'directory_capacity_exceeded');
  return [200,{ok:true,contract:'rosie.core.role_directory.staging.v1',org_id:ORG,agents:rows,checked_at:new Date().toISOString(),worker_started:false}];
 }
 if(path==='/v1/core/mention/status'){
  const rows=await sql`SELECT e.event_id,e.recipient_agent_id,a.ack_id AS delivery_ack,
      mr.received_at AS recipient_ack_at
    FROM core_agents.events e JOIN core_agents.acks a ON a.event_id=e.event_id AND a.org_id=e.org_id
    LEFT JOIN core_agents.agent_message_receipts mr ON mr.event_id=e.event_id AND mr.org_id=e.org_id AND mr.recipient_agent_id=e.recipient_agent_id
    WHERE e.org_id=${ORG} AND e.event_id=${x.event_id} AND e.sender='rosie_core'
      AND e.event_type='rcis.message' AND e.payload->>'contract'='rosie.core.rcis.transport.v1'
      AND e.payload->>'origin'='core_operator_mention' AND e.payload->>'operator_subject'=${x.actor_id}
      AND a.stage='persisted' AND a.actor='gateway'`;
  if(rows.length!==1)return fail(404,'mention_not_found');
  const row=rows[0];
  return [200,{ok:true,contract:'rosie.core.mention.staging.v1',...row,durable_commit:true,
    state:row.recipient_ack_at?'acknowledged':'persisted',worker_started:false}];
 }
 const data={contract:'rosie.core.rcis.transport.v1',kind:'note',message:x.message,
   trace_id:x.event_id,reply_to:null,origin:'core_operator_mention',operator_subject:x.actor_id};
 const result=await sql.begin(async t=>{
  const target=await t`SELECT agent_id FROM core_agents.identities WHERE org_id=${ORG}
    AND agent_id=${x.recipient_agent_id} AND desired_state<>'revoked'`;
  if(target.length!==1)return null;
  const added=await t`INSERT INTO core_agents.events
    (event_id,org_id,recipient_agent_id,sender,event_type,ticket_key,payload,nonce)
    VALUES(${x.event_id},${ORG},${x.recipient_agent_id},'rosie_core','rcis.message',NULL,${t.json(data)},${x.event_id})
    ON CONFLICT(event_id) DO NOTHING RETURNING event_id`;
  if(!added.length){
   const prior=await t`SELECT a.ack_id FROM core_agents.events e JOIN core_agents.acks a
      ON a.event_id=e.event_id AND a.org_id=e.org_id
     WHERE e.event_id=${x.event_id} AND e.org_id=${ORG} AND e.recipient_agent_id=${x.recipient_agent_id}
       AND e.sender='rosie_core' AND e.event_type='rcis.message' AND e.ticket_key IS NULL
       AND e.payload=${t.json(data)}::jsonb AND a.stage='persisted' AND a.actor='gateway'`;
   return prior.length===1?{delivery_ack:prior[0].ack_id,idempotent:true}:{collision:true};
  }
  const ack=await t`INSERT INTO core_agents.acks(event_id,org_id,stage,actor)
    VALUES(${x.event_id},${ORG},'persisted','gateway') RETURNING ack_id`;
  if(ack.length!==1)throw Error('mention_ack_not_persisted');
  return {delivery_ack:ack[0].ack_id,idempotent:false};
 });
 if(!result)return fail(404,'recipient_unregistered_or_revoked');
 if(result.collision)return fail(409,'mention_id_collision');
 return [result.idempotent?200:202,{ok:true,contract:'rosie.core.mention.staging.v1',event_id:x.event_id,
  recipient_agent_id:x.recipient_agent_id,durable_commit:true,...result,state:'persisted',recipient_ack_at:null,worker_started:false}];
}
