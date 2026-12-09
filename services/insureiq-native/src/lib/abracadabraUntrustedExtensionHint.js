/** Agent4: optional, UNTRUSTED InsureIQ developer extension presence hint.
 * window.postMessage is spoofable by the webpage. NEVER use this for customer
 * login, device pairing, native grants, sync, audit attestation or paid actions.
 */
// No native product origin is enrolled for the legacy developer-preview protocol.
export const INSURE_ABRA_HINT_ORIGIN='';
export const INSURE_ABRA_HINT_CONTRACT='rosie.abracadabra.insureiq-install-discovery.v1';
const IN='ROSIE_ABRA_INSUREIQ_DISCOVERY_V1';
const OUT='ROSIE_ABRA_EXTENSION_INSUREIQ_V1';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const flags=Object.freeze({customer_identity_verified:false,pairing_authorized:false,
 customer_grant_authorized:false,encrypted_sync_authorized:false,
 production_authorized:false});
const unavailable=()=>Object.freeze({hint:'unavailable',untrusted:true,...flags});
const reported=()=>Object.freeze({hint:'developer_preview_signal',untrusted:true,...flags});
const allowedKeys=['channel','type','request_id','installed','extension_version',
 'contract','developer_preview_only','customer_identity_verified',
 'pairing_authorized','customer_grant_authorized','encrypted_sync_authorized'];
function isUntrustedPublicPong(data,id){
 if(!data||typeof data!=='object'||Array.isArray(data))return false;
 if(Object.keys(data).sort().join(',')!==[...allowedKeys].sort().join(','))return false;
 return data.channel===OUT&&data.type==='PONG'&&data.request_id===id&&
  data.installed===true&&data.extension_version==='0.6.0'&&
  data.contract===INSURE_ABRA_HINT_CONTRACT&&data.developer_preview_only===true&&
  data.customer_identity_verified===false&&data.pairing_authorized===false&&
  data.customer_grant_authorized===false&&data.encrypted_sync_authorized===false;
}
export async function checkUntrustedInsureDeveloperExtension({
 targetWindow=typeof window==='undefined'?null:window,timeoutMs=1200
}={}){
 const w=targetWindow;
 if(!w||w.location?.origin!==INSURE_ABRA_HINT_ORIGIN||
   typeof w.addEventListener!=='function'||
   typeof w.removeEventListener!=='function'||
   typeof w.postMessage!=='function'||
   typeof w.crypto?.randomUUID!=='function')return unavailable();
 const id=w.crypto.randomUUID();
 if(!UUID.test(id))return unavailable();
 const ms=Math.max(20,Math.min(2500,Number.isFinite(timeoutMs)?timeoutMs:1200));
 return new Promise(resolve=>{
  let done=false,timer;
  const finish=(result)=>{
   if(done)return;
   done=true;w.removeEventListener('message',onMessage);
   try{w.clearTimeout(timer)}catch{}
   resolve(result);
  };
  const onMessage=e=>{
   if(e.source!==w||e.origin!==INSURE_ABRA_HINT_ORIGIN)return;
   if(isUntrustedPublicPong(e.data,id))finish(reported());
  };
  try{
   w.addEventListener('message',onMessage);
   timer=w.setTimeout(()=>finish(unavailable()),ms);
   w.postMessage({channel:IN,type:'PING',request_id:id},INSURE_ABRA_HINT_ORIGIN);
  }catch{finish(unavailable())}
 });
}
