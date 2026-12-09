/** Initial signup gate: authorization is voluntary, activation is not.
 * A failed or pending third-party OAuth flow must never block workspace creation.
 * Until independently verified, selected providers remain preferences only.
 */
export function continueFromIntegrationStep({selectedNativeKeys=[],oauthStates={},privacyChoice='unselected'}={}){
 const selected=Array.isArray(selectedNativeKeys)?selectedNativeKeys.filter(k=>typeof k==='string'):[];
 const pending=selected.filter(k=>oauthStates?.[k]!=='verified');
 const safePrivacy=privacyChoice==='request_encrypted'?'request_encrypted':'defer';
 return Object.freeze({
  nextStep:4,
  pending,
  verified:selected.length-pending.length,
  privacyChoice:safePrivacy,
  connectionsActivated:false,
  customerDataSynchronizationAuthorized:false,
  abracadabraPairingVerified:false,
  canAdvance:true
 });
}
