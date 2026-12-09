/** One Rosie Core Abracadabra choice during first contact.
 * This file describes intent, NOT validated user-owned encryption.
 */
export const ABRACADABRA_SERVICE_KEY='abracadabra';
export const ABRACADABRA_CORE_CONTRACT='rosie.core.abracadabra-onboarding.v1';
export const ABRACADABRA_CHOICES=Object.freeze(['request_encrypted','defer']);
export function normalizeAbracadabraChoice(value){
 return value==='request_encrypted'?'request_encrypted':'defer';
}
export function abracadabraState(choice){
 return Object.freeze({service_key:ABRACADABRA_SERVICE_KEY,
  contract:ABRACADABRA_CORE_CONTRACT,
  onboarding_choice:normalizeAbracadabraChoice(choice),
  customer_pairing_status:'not_verified',
  customer_encryption_active:false,
  protected_data_sync_allowed:false,
  root_key_uploaded:false,
  backup_recovery_verified:false
 });
}
