import test from 'node:test';
import assert from 'node:assert/strict';
import { deliverEvidenceOnce } from './core-evidence-sender.mjs';
import { signBridgeAck, bridgeRequestDigest } from './core-evidence-ack.mjs';
const key='source-test-key-of-32bytes-111111111111111';
const ackKey='ack-test-key-of-32bytes-222222222222222';
const event={contract:'rosie.grc.evidence.v1',app_key:'core',environment:'staging',
 control_id:'CORE-SEC-001',evidence_kind:'automated-security-test',source_event_id:'source-event-00001',
 occurred_at:new Date().toISOString(),source_sha256:'b'.repeat(64),outcome:'review'};
const args={event,endpoint:'https://staging-bridge.example.test/v1/evidence',source:'rosie-core-staging',key,ackKey};
test('sender accepts verified signed bridge persistence receipt',async()=>{
 const result=await deliverEvidenceOnce({...args,send:async(url,opts)=>{
  assert.equal(url,args.endpoint);assert.equal(opts.method,'POST');
  const req=JSON.parse(opts.body);assert.equal(req.source,args.source);
  assert.deepEqual(JSON.parse(req.payload),event);
  const ack=signBridgeAck({status:'accepted',receipt_id:'receipt-test00001',event_id:event.source_event_id},
    {key:ackKey,requestDigest:bridgeRequestDigest(req),timestamp:Date.now()});
  return new Response(JSON.stringify(ack),{status:202});
 }});
 assert.equal(result.stage,'bridge_persisted');assert.equal(result.status,'accepted');
});
test('sender rejects forged ACK',async()=>{
 await assert.rejects(deliverEvidenceOnce({...args,send:async(url,opts)=>{
  const req=JSON.parse(opts.body);
  const ack=signBridgeAck({status:'accepted',receipt_id:'receipt-test00001',event_id:event.source_event_id},
    {key:ackKey,requestDigest:bridgeRequestDigest(req),timestamp:Date.now()});
  ack.signature='0'.repeat(64);return new Response(JSON.stringify(ack),{status:202});
 }}),/invalid_ack_signature/);
});
test('sender rejects non-HTTPS endpoint',async()=>{
 await assert.rejects(deliverEvidenceOnce({...args,endpoint:'http://example.test/v1/evidence'}),/insecure_or_unapproved_endpoint/);
});
test('sender rejects unsuccessful response and redirect',async()=>{
 await assert.rejects(deliverEvidenceOnce({...args,send:async()=>({status:302,text:async()=>''})}),/bridge_delivery_not_accepted/);
});

test('sender rejects oversized streamed ACK and cancels remaining data',async()=>{
 let cancelled=false,reads=0;
 const body=new ReadableStream({
  pull(controller){reads++;controller.enqueue(new Uint8Array(4097));},
  cancel(){cancelled=true;}
 });
 await assert.rejects(deliverEvidenceOnce({...args,send:async()=>new Response(body,{status:202})}),/ack_too_large/);
 assert.equal(cancelled,true);assert.ok(reads<=3);
});
test('sender measures ACK size in bytes, not decoded characters',async()=>{
 const raw='é'.repeat(4097);
 await assert.rejects(deliverEvidenceOnce({...args,send:async()=>new Response(raw,{status:202})}),/ack_too_large/);
});
test('sender rejects a missing ACK stream',async()=>{
 await assert.rejects(deliverEvidenceOnce({...args,send:async()=>new Response(null,{status:202})}),/malformed_ack/);
});
test('sender keeps request deadline active while reading ACK body',async()=>{
 await assert.rejects(deliverEvidenceOnce({...args,timeoutMs:100,send:async(url,opts)=>{
  const body=new ReadableStream({
   start(controller){
    opts.signal.addEventListener('abort',()=>controller.error(opts.signal.reason),{once:true});
   }
  });
  return new Response(body,{status:202});
 }}),{name:'AbortError'});
});


test('sender rejects unapproved payload fields before any network request',async()=>{
 let calls=0;
 await assert.rejects(deliverEvidenceOnce({...args,event:{...event,private_note:'synthetic-unapproved-marker'},send:async()=>{calls++;throw Error('unexpected_network_call');}}),/unapproved fields/);
 assert.equal(calls,0);
});
test('sender rejects mismatched catalog evidence kinds before any network request',async()=>{
 let calls=0;
 await assert.rejects(deliverEvidenceOnce({...args,event:{...event,evidence_kind:'backup-restore-test'},send:async()=>{calls++;throw Error('unexpected_network_call');}}),/invalid evidence kind for source control/);
 assert.equal(calls,0);
});

test('sender rejects a valid earlier receipt for the same event but a different delivery attempt',async()=>{
 let previousAck,previousRequest;
 const send=async(url,opts)=>{
   const req=JSON.parse(opts.body);
   if(!previousAck){
     previousRequest=req;
     previousAck=signBridgeAck({status:'accepted',receipt_id:'receipt-test00001',event_id:event.source_event_id},
       {key:ackKey,requestDigest:bridgeRequestDigest(req),timestamp:Date.now()});
   }else{
     assert.equal(req.digest,previousRequest.digest);
     assert.notEqual(req.nonce,previousRequest.nonce);
   }
   return new Response(JSON.stringify(previousAck),{status:202});
 };
 await deliverEvidenceOnce({...args,send});
 await assert.rejects(deliverEvidenceOnce({...args,send}),/ack_context_mismatch/);
});
