import { betterAuth } from 'better-auth';
import { admin, twoFactor } from 'better-auth/plugins';
import pg from 'pg';
import {acceptanceHost,brandedCoreOrigin,nativeHostProfile,recoveryHost} from './native-host-config.mjs';

export const nativeOrigin = recoveryHost.origin;
export const nativeServiceId = recoveryHost.serviceId;
const nativeOrg = 'rosie-core-internal';

export function nativeIdentityConfig(env) {
  const url = new URL(env.ROSIE_NATIVE_IDENTITY_DATABASE_URL ?? '');
  const secret = env.ROSIE_NATIVE_IDENTITY_SECRET;
  if (nativeHostProfile(env)===acceptanceHost &&
      (url.hostname!==acceptanceHost.neonHost || url.username!=='rosie_iam_runtime')) throw Error('acceptance_identity_scope_invalid');
  if (url.protocol !== 'postgresql:' || url.pathname !== '/rosie_cloud_identity' ||
      !url.hostname.endsWith('.neon.tech') || url.hostname !== env.ROSIE_NATIVE_IDENTITY_NEON_HOST ||
      !url.username || !url.password || url.port || url.hash ||
      url.search !== '?sslmode=verify-full' || typeof secret !== 'string' || secret.length < 48) {
    throw new Error('native_identity_config_invalid');
  }
  return { secret, databaseUrl: url.href };
}

export function createNativeIdentity(env = process.env) {
  const { databaseUrl, secret } = nativeIdentityConfig(env);
  const pool = new pg.Pool({ connectionString: databaseUrl, max: 4, connectionTimeoutMillis: 5000 });
  return createNativeIdentityWithPool(pool,secret,nativeHostProfile(env)?.origin??nativeOrigin);
}

export function createNativeIdentityWithPool(pool, secret, origin) {
  const branded=origin===brandedCoreOrigin;
  const acceptance=branded||origin===acceptanceHost.origin;
  const issuer=acceptance?'Rosie Core Acceptance':'Rosie Core Staging';
  const auth = betterAuth({
    appName: issuer,
    baseURL: origin,
    basePath: '/native/auth',
    trustedOrigins: [origin],
    secret,
    database: pool,
    // Better Auth automatically prepends __Secure- when useSecureCookies is
    // true. The branded host instead provides the stronger __Host- prefix
    // itself, with Secure, Path=/ and no Domain on all cookies.
    advanced: { cookiePrefix: branded?'__Host-rosie-core':acceptance?'rosie-native-acceptance':'rosie-native-staging',
      useSecureCookies: !branded,
      defaultCookieAttributes: { secure: true, httpOnly: true, sameSite: 'strict',path:'/' } },
    emailAndPassword: { enabled: true, disableSignUp: true, requireEmailVerification: true,
      minPasswordLength: 14, revokeSessionsOnPasswordReset: true },
    verification: { storeIdentifier: { default: 'plain', overrides: { 'reset-password:': 'hashed' } } },
    account: { accountLinking: { enabled: false } },
    session: { expiresIn: 3600, updateAge: 900, cookieCache: { enabled: false } },
    rateLimit: { enabled: true, storage: 'database', window: 60, max: 12,
      customRules: { '/sign-in/email': { window: 60, max: 5 }, '/two-factor/verify-totp': { window: 60, max: 5 } } },
    plugins: [admin(), twoFactor({ issuer, skipVerificationOnEnable: false })],
  });

  async function getOperator(request, { allowMfaSetup = false } = {}) {
    const session = await auth.api.getSession({ headers: request.headers });
    const user = session?.user;
    if (!user || user.emailVerified !== true || user.banned === true) return null;
    const { rows } = await pool.query(`SELECT role, EXISTS (
        SELECT 1 FROM native_core_mfa_sessions m WHERE m.session_id = $3 AND m.subject = $1
      ) AS mfa_verified FROM native_core_operator_grants
      WHERE subject = $1 AND organization = $2 AND revoked_at IS NULL AND expires_at > now()`,
    [user.id, nativeOrg, session.session.id]);
    const grant = rows[0]?.role;
    if (rows.length !== 1 || !['administrator', 'tester'].includes(grant)) return null;
    const mfaReady = user.twoFactorEnabled === true && rows[0].mfa_verified === true;
    if (!allowMfaSetup && !mfaReady) return null;
    return { subject: user.id, organization: nativeOrg, environment: 'staging', grant,
      active: true, mfaReady, enrollmentRequired: user.twoFactorEnabled !== true };
  }

  async function recordMfa(requestHeaders) {
    const session = await auth.api.getSession({ headers: requestHeaders });
    if (!session?.user?.twoFactorEnabled || session.user.banned === true || session.user.emailVerified !== true) return false;
    const operator = await getOperator(new Request(origin + '/native/session', { headers: requestHeaders }), { allowMfaSetup: true });
    if (!operator) return false;
    await pool.query(`INSERT INTO native_core_mfa_sessions (session_id, subject)
      VALUES ($1, $2) ON CONFLICT (session_id) DO NOTHING`, [session.session.id, operator.subject]);
    return true;
  }

  return { auth, pool, getOperator, recordMfa };
}
