/** Core-side single delivery attempt. Caller must own durable outbox, retry and dead-letter.
 * A verified ACK proves bridge inbox persistence only, NOT Probo GRC ingestion.
 */
import { randomUUID } from 'node:crypto';
import { makeSignedEnvelope } from './core-evidence-gateway.mjs';
import { verifyBridgeAck, bridgeRequestDigest } from './core-evidence-ack.mjs';
import { validateRosieEvidenceV1 } from './rosie-evidence-v1.mjs';
const MAX_ACK_BYTES=8192;
async function readBoundedAck(response) {
 const reader=response.body?.getReader();
 if(!reader) throw Error('malformed_ack');
 const chunks=[]; let size=0;
 try {
   for (;;) {
     const {done,value}=await reader.read();
     if(done) break;
     size+=value.byteLength;
     if(size>MAX_ACK_BYTES) throw Error('ack_too_large');
     chunks.push(Buffer.from(value));
   }
   return Buffer.concat(chunks,size).toString('utf8');
 } catch(error) {
   void reader.cancel().catch(()=>{});
   throw error;
 } finally { reader.releaseLock(); }
}
export async function deliverEvidenceOnce({
  event,endpoint,source,key,ackKey,send=fetch,now=Date.now(),timeoutMs=8000
}) {
 if(typeof endpoint!=='string')throw Error('invalid_endpoint');
 let u;try {u=new URL(endpoint);}catch {throw Error('invalid_endpoint');}
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/v1/evidence')
   throw Error('insecure_or_unapproved_endpoint');
 if(typeof send!=='function'||!Number.isInteger(timeoutMs)||timeoutMs<100||timeoutMs>30000)throw Error('invalid_delivery_options');
 // Enforce the sanitized contract before any network I/O, not only at the receiver.
 const validated=validateRosieEvidenceV1(event);
 const envelope=makeSignedEnvelope({event:validated,source,key,timestamp:now,nonce:randomUUID()});
 const abort=new AbortController();
 const timer=setTimeout(()=>abort.abort(),timeoutMs);
 try {
   const response=await send(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(envelope),redirect:'error',signal:abort.signal});
   if(!response||response.status!==202)throw Error('bridge_delivery_not_accepted');
   const text=await readBoundedAck(response);
   let ack;try {ack=JSON.parse(text);}catch {throw Error('malformed_ack');}
   return verifyBridgeAck(ack,{key:ackKey,expectedDigest:bridgeRequestDigest(envelope),
       expectedEventId:validated.source_event_id,now:Date.now()});
 }finally {clearTimeout(timer);}
}
