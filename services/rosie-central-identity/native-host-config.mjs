export const recoveryHost = Object.freeze({
  serviceId: 'srv-dbqd98gae00c7382il90',
  origin: 'https://rosie-central-identity-staging.onrender.com',
});
export const acceptanceHost = Object.freeze({
  serviceId: 'srv-dc792fetlv9c73do339g',
  origin: 'https://rosie-core-native-acceptance.onrender.com',
  neonHost: 'ep-cool-glade-bepsqxnf-pooler.c-9.us-east-2.aws.neon.tech',
});
export const brandedCoreOrigin='https://core.rosieai.tech';
export function brandedCoreEnabled(env) {
  return env.RENDER_SERVICE_ID===acceptanceHost.serviceId && env.ROSIE_NATIVE_CORE_BRANDED_HOST_ENABLED==='true';
}

// Hosting/service attestation remains tied to Render. Browser origins come from
// these exact literals, never from an arbitrary Host or reverse-proxy header.
export function acceptedBrowserHost(env,host) {
  if(host===new URL(brandedCoreOrigin).hostname)return brandedCoreEnabled(env)?brandedCoreOrigin:null;
  if(brandedCoreEnabled(env))return host===new URL(acceptanceHost.origin).hostname?acceptanceHost.origin:null;
  return undefined; // Preserve the previous single-origin service behavior.
}
export function nativeHostProfile(env) {
  const acceptanceName = new URL(acceptanceHost.origin).hostname;
  if (env.RENDER_SERVICE_ID === acceptanceHost.serviceId) {
    if ((env.RENDER_EXTERNAL_HOSTNAME && env.RENDER_EXTERNAL_HOSTNAME !== acceptanceName) ||
        (env.RENDER_EXTERNAL_URL && env.RENDER_EXTERNAL_URL !== acceptanceHost.origin)) {
      throw new Error('acceptance_render_origin_mismatch');
    }
    return acceptanceHost;
  }
  if (env.RENDER_EXTERNAL_HOSTNAME === acceptanceName || env.RENDER_EXTERNAL_URL === acceptanceHost.origin ||
      env.ROSIE_NATIVE_IDENTITY_NEON_HOST === acceptanceHost.neonHost || env.ROSIE_NATIVE_EXACT_NEON_HOST === acceptanceHost.neonHost) {
    throw new Error('acceptance_render_service_mismatch');
  }
  return env.RENDER_SERVICE_ID === recoveryHost.serviceId ? recoveryHost : null;
}

export function assertAcceptanceRuntime(env) {
  if (env.ROSIE_NATIVE_CORE_IDENTITY_ENABLED !== 'true' || env.ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED !== 'true') {
    throw new Error('acceptance_native_service_required');
  }
  for (const [field, role, db] of [
    ['IDENTITY', 'rosie_iam_runtime', 'rosie_cloud_identity'],
    ['EXACT', 'rosie_core_exact_reader', 'rosie_core_native_staging'],
  ]) {
    const url = new URL(env['ROSIE_NATIVE_' + field + '_DATABASE_URL'] || 'about:blank');
    if (env['ROSIE_NATIVE_' + field + '_NEON_HOST'] !== acceptanceHost.neonHost || url.hostname !== acceptanceHost.neonHost ||
        url.protocol !== 'postgresql:' || url.username !== role || !url.password || url.pathname !== '/' + db ||
        url.search !== '?sslmode=verify-full' || url.port || url.hash) {
      throw new Error('acceptance_runtime_database_mismatch');
    }
  }
  for (const key of Object.keys(env)) {
    if (/^ROSIE_NATIVE_[A-Z_]+_DATABASE_URL$/.test(key) && env[key] && new URL(env[key]).hostname !== acceptanceHost.neonHost) {
      throw new Error('acceptance_database_host_mismatch');
    }
  }
}

export const acceptanceReadinessSql=`SELECT current_database()='rosie_cloud_identity' AND current_user='rosie_iam_runtime'
  AND to_regnamespace('rosie_clean_acceptance_iam') IS NOT NULL
  AND has_table_privilege(current_user,'public.native_core_operator_grants','SELECT')
  AND has_table_privilege(current_user,'public.native_core_customer_staging_access','SELECT')
  AND has_column_privilege(current_user,'public.native_core_login_alias','alias','SELECT')
  AND has_column_privilege(current_user,'public.native_core_login_alias','subject','SELECT')
  AND NOT has_table_privilege(current_user,'public.native_core_operator_grants','INSERT,UPDATE,DELETE')
  AND NOT has_table_privilege(current_user,'public.native_core_customer_staging_access','INSERT,UPDATE,DELETE')
  AND NOT has_table_privilege(current_user,'public."user"','INSERT')
  AND NOT has_schema_privilege(current_user,'public','CREATE') AS ready`;
