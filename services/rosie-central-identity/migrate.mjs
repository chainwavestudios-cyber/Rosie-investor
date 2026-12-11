import { createNativeIdentity } from './native-operator-auth.mjs';
import {acceptanceHost,acceptanceReadinessSql,assertAcceptanceRuntime,nativeHostProfile,recoveryHost} from './native-host-config.mjs';

// On the native host, migrations are applied under a separate database owner.
// The startup command checks readiness using only the restricted runtime role.
const profile=nativeHostProfile(process.env);
if (profile) {
  if(profile===acceptanceHost)assertAcceptanceRuntime(process.env);
  if (process.env.ROSIE_NATIVE_CORE_IDENTITY_ENABLED !== 'true') {
    throw new Error('native_identity_required_on_staging');
  }
  const identity = createNativeIdentity();
  try {
    const result = await identity.pool.query('SELECT current_database() AS db, current_user AS role');
    if (result.rows[0]?.db !== 'rosie_cloud_identity' || result.rows[0]?.role !== 'rosie_iam_runtime') {
      throw new Error('native_runtime_database_or_role_mismatch');
    }
    await identity.pool.query('SELECT subject FROM public.native_core_operator_grants LIMIT 0');
    if (profile===recoveryHost && process.env.ROSIE_NATIVE_STAGING_ROSIE_ID_ENABLED==='true') {
      const {rows}=await identity.pool.query("SELECT current_setting('neon.branch_id',true) AS target");
      if (rows[0]?.target!=='br-round-sunset-begmhgc7') throw Error('unexpected_staging_identity_branch');
      await identity.pool.query('SELECT local_subject FROM public.native_core_rosie_id_binding LIMIT 0');
      await identity.pool.query('SELECT expires_at FROM public.native_core_rosie_id_session LIMIT 0');
    }
    if(profile===acceptanceHost && !(await identity.pool.query(acceptanceReadinessSql)).rows[0]?.ready)
      throw Error('acceptance_iam_readiness_failed');
    if (process.env.ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED === 'true') {
      await identity.pool.query('SELECT tenant_id FROM public.native_core_customer_staging_access LIMIT 0');
      await identity.pool.query('SELECT id FROM public.native_core_customer_announcement LIMIT 0');
    }
    console.log('[identity] native database and runtime grants checked');
  } finally {
    await identity.pool.end();
  }
} else {
  await import('./legacy-migrate.mjs');
}
