/** Provider consent is separate from Core identity and remains server controlled. */
export const INSURE_NATIVE_USER_CONNECTOR_REGISTRY_VERSION='insureiq.core-oauth-directory.v1';
export function nativeUserConnectorFor(provider){return Object.freeze({
 connector_id:null,provider,registration:'core_native_provider_enrollment_required',
 auth_method:'core_organization_oauth',owner_scope:'verified_core_workspace',
})}
export function readyForNativeOAuth(){return false}
