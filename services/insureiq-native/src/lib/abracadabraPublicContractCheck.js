/**
 * Core's native server reports public discovery only. This never establishes
 * customer pairing, grants, encrypted sync or authority to process data.
 */
const INTRO_CONTRACT='rosie.core.abracadabra-onboarding.v1';
const restricted=Object.freeze({
 customer_identity_verified:false,pairing_authorized:false,encrypted_sync_authorized:false,
 signed_service_authorized:false,production_authorized:false,customer_grant_authorized:false,
});
export async function checkAbracadabraPublicIntro({backendRequest}={}){
 if(typeof backendRequest!=='function')return {verified:false,source:'unavailable',reason:'missing_public_contract_reader',...restricted};
 try{
  const status=await backendRequest();
  if(status?.ok===true&&status?.contract_verified===true&&status?.issuer==='rosie-core'&&
   status?.service_key==='abracadabra'&&status?.contract===INTRO_CONTRACT&&
   status?.encrypted_sync_authorized===false&&status?.pairing_authorized===false&&
   status?.signed_service_authorized===false)
   return {verified:true,source:'native_core_public_manifest',reason:'public_contract_read_only',...restricted};
 }catch{/* No credentials, customer data or raw exceptions enter public discovery. */}
 return {verified:false,source:'unavailable',reason:'public_contract_unavailable',...restricted};
}
