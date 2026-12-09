import test from 'node:test';
import assert from 'node:assert/strict';
import {readCapabilityStatus} from '../server/capability-status.mjs';

const scope={userId:'test-user',workspaceId:'test-workspace',agencyId:'test-workspace',role:'owner'};
const failStore={executeEntity(){throw new Error('Unexpected record lookup')}};

test('capability metadata cannot issue provider credentials, mutate data or masquerade as billing history',async()=>{
 const metadata=await readCapabilityStatus({name:'aiControl',body:{action:'status'},scope,store:failStore});
 assert.equal(metadata.available,false);
 assert.equal(metadata.native_provider_execution_enabled,false);
 assert.equal(metadata.provider_calls_made,false);
 assert.equal(metadata.usage,null);
 assert.equal(metadata.recent,null);
 assert.equal(metadata.services,null);
 assert.ok(metadata.providers.every(row=>row.enabled===false&&row.credential_ready===false));
 const ledger=await readCapabilityStatus({name:'serviceCredits',body:{action:'status'},scope,store:failStore});
 assert.equal(ledger.wallet,null);
 assert.equal(ledger.transactions,null);
 assert.equal(ledger.customer_charge_enabled,false);
});

test('status dispatch declines execution actions instead of returning simulated success',async()=>{
 const actions=[['insureDialer','token'],['twilioComms','provision_subaccount'],['existingTwilio','connect'],['aiControl','ensure'],['insuranceEmailOps','send'],['insureBobVoiceGateway','grant'],['insureBobSimulator','start'],['insureRecovery','export'],['productCatalog','create'],['serviceCredits','initialize']];
 for(const [name,action] of actions){
  assert.equal(await readCapabilityStatus({name,body:{action},scope,store:failStore}),null,name+':'+action);
 }
});

test('stored phone metadata is scoped to the caller and never establishes live provider readiness',async()=>{
 let call;
 const store={async executeEntity(input){call=input;return {items:[{id:'stored-number',e164:'+12025550123',status:'active',api_secret:'never-return'}]}}};
 const result=await readCapabilityStatus({name:'twilioComms',body:{action:'list',agency_id:'untrusted-workspace'},scope,store});
 assert.equal(call.scope,scope);
 assert.equal(call.filter.agency_id,scope.agencyId);
 assert.equal(result.twilio_subaccount.configured,false);
 assert.equal(result.available,false);
 assert.equal(result.numbers[0].api_secret,undefined);
 assert.equal(result.quota.used,1);
});

test('record-store failures propagate and are not converted to empty successful lists',async()=>{
 const failure=new Error('Synthetic store failure');
 const store={executeEntity:async()=>{throw failure}};
 await assert.rejects(readCapabilityStatus({name:'twilioComms',body:{action:'list'},scope,store}),error=>error===failure);
});

test('administrative metadata requires a current administrative scope',async()=>{
 await assert.rejects(readCapabilityStatus({name:'aiControl',body:{action:'status'},scope:{...scope,role:'agent'},store:failStore}),error=>error.status===403);
 await assert.rejects(readCapabilityStatus({name:'insuranceEmailOps',body:{action:'senders'},scope:{...scope,agencyId:'different'},store:failStore}),error=>error.status===401);
});

test('Abracadabra information never claims a Core response or customer authorization',async()=>{
 const result=await readCapabilityStatus({name:'insureCoreAbracadabraIntro',body:{action:'intro'},scope,store:failStore});
 assert.equal(result.issuer,'insureiq-native');
 assert.equal(result.contract_verified,false);
 assert.equal(result.pairing_authorized,false);
 assert.equal(result.encrypted_sync_authorized,false);
 assert.equal(result.signed_service_authorized,false);
 assert.equal(result.information_url,'https://core.rosieai.tech/services/abracadabra');
});
