import test from 'node:test';
import assert from 'node:assert/strict';
import { signBridgeAck,verifyBridgeAck,bridgeRequestDigest } from './core-evidence-ack.mjs';
const key='ack-unit-test-key-32-bytes-do-not-use-in-production',now=Date.parse('2026-11-18T14:00:00Z');
const eventId='source-event-00001',digest='a'.repeat(64);
const result={status:'accepted',receipt_id:'receipt-00000001',event_id:eventId};
const make=()=>signBridgeAck(result,{key,requestDigest:digest,timestamp:now});
test('signed bridge acknowledgement verifies',()=>{
 assert.deepEqual(verifyBridgeAck(make(),{key,expectedDigest:digest,expectedEventId:eventId,now}),{stage:'bridge_persisted',status:'accepted',receipt_id:'receipt-00000001',event_id:eventId});
});
test('ack tamper and wrong source rejected',()=>{
 const a=make();
 assert.throws(()=>verifyBridgeAck({...a,status:'duplicate'},{key,expectedDigest:digest,expectedEventId:eventId,now}),/invalid_ack_signature/);
 assert.throws(()=>verifyBridgeAck(a,{key,expectedDigest:'b'.repeat(64),expectedEventId:eventId,now}),/ack_context_mismatch/);
 assert.throws(()=>verifyBridgeAck(a,{key,expectedDigest:digest,expectedEventId:'different-event-00001',now}),/ack_context_mismatch/);
});
test('ack expiry and spoofed stage rejected',()=>{
 assert.throws(()=>verifyBridgeAck(make(),{key,expectedDigest:digest,expectedEventId:eventId,now:now+600000}),/stale_ack/);
 assert.throws(()=>verifyBridgeAck({...make(),stage:'probo_ingested'},{key,expectedDigest:digest,expectedEventId:eventId,now}),/invalid_ack_claims/);
});

test('reject typed ACK tampering even when canonical string and MAC are unchanged',()=>{
 const ack=make(), options={key,expectedDigest:digest,expectedEventId:eventId,now};
 for(const field of ['receipt_id','event_id','request_digest','signature']) {
   assert.throws(()=>verifyBridgeAck({...ack,[field]:[ack[field]]},options),/invalid_ack_claims/);
 }
});
test('signer refuses non-string identifiers and digest',()=>{
 for(const field of ['receipt_id','event_id']) {
   assert.throws(()=>signBridgeAck({...result,[field]:[result[field]]},{key,requestDigest:digest,timestamp:now}),/invalid_ack_input/);
 }
 assert.throws(()=>signBridgeAck(result,{key,requestDigest:[digest],timestamp:now}),/invalid_ack_input/);
});

test('request digest binds source, nonce, time, payload digest and request signature',()=>{
 const envelope={source:'source-00000001',nonce:'nonce-000000001',timestamp:now,digest,signature:'c'.repeat(64)};
 const expected=bridgeRequestDigest(envelope);
 for(const change of [{source:'source-00000002'},{nonce:'nonce-000000002'},{timestamp:now+1},{digest:'d'.repeat(64)},{signature:'e'.repeat(64)}]){
   assert.notEqual(bridgeRequestDigest({...envelope,...change}),expected);
 }
 assert.throws(()=>bridgeRequestDigest({...envelope,nonce:[envelope.nonce]}),/invalid_ack_request_context/);
});
test('legacy ACK contract cannot pass the exact-attempt verifier',()=>{
 assert.throws(()=>verifyBridgeAck({...make(),contract:'rosie.grc.ack.v1'},{key,expectedDigest:digest,expectedEventId:eventId,now}),/invalid_ack_claims/);
});
