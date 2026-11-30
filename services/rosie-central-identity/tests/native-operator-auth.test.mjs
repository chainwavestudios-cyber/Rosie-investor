import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import http from 'node:http';
import { once } from 'node:events';
import test from 'node:test';
import pg from 'pg';
import { createNativeIdentityWithPool, nativeIdentityConfig } from '../native-operator-auth.mjs';
import { migrateNativeOperator } from '../native-operator-migrate.mjs';
import { createNativeOperatorHandler } from '../native-operator-service.mjs';

const connection = process.env.NATIVE_IDENTITY_FIXTURE_URL;
const origin = 'https://native-identity-fixture.example';

test('native data configuration rejects other databases and unverified TLS', () => {
  const key = 'fixture'.repeat(12);
  const host = 'ep-fixture.example.neon.tech';
  const env = { ROSIE_NATIVE_IDENTITY_SECRET: key, ROSIE_NATIVE_IDENTITY_NEON_HOST: host,
    ROSIE_NATIVE_IDENTITY_DATABASE_URL: `postgresql://fixture:fixture@${host}/rosie_cloud_identity?sslmode=verify-full` };
  assert.equal(nativeIdentityConfig(env).secret, key);
  for (const url of [env.ROSIE_NATIVE_IDENTITY_DATABASE_URL.replace('verify-full', 'require'),
    env.ROSIE_NATIVE_IDENTITY_DATABASE_URL.replace('rosie_cloud_identity', 'neondb')]) {
    assert.throws(() => nativeIdentityConfig({ ...env, ROSIE_NATIVE_IDENTITY_DATABASE_URL: url }));
  }
});

test('native password and TOTP authorize only the verified, currently granted session', { skip: !connection }, async t => {
  const url = new URL(connection);
  assert.equal(url.hostname, '127.0.0.1');
  assert.equal(url.pathname, '/native_identity_test');
  const pool = new pg.Pool({ connectionString: url.href });
  t.after(() => pool.end());
  const identity = createNativeIdentityWithPool(pool, 'fixture'.repeat(12), origin);
  await migrateNativeOperator(identity);
  const email = 'operator@example.test';
  const password = 'fixture-only long activated password';
  const { user } = await identity.auth.api.createUser({ body: { email, name: 'Fixture operator', password: 'fixture-only placeholder password',
    role: 'user', data: { emailVerified: true } } });
  assert.equal(user.emailVerified, true);
  await pool.query(`INSERT INTO native_core_operator_grants (subject,organization,role,expires_at)
    VALUES ($1,'rosie-core-internal','administrator',now()+interval '1 day')`, [user.id]);

  const rcisKey = 'fixture-rcis-signing-key'.repeat(3);
  let gatewayRequests = 0;
  const rcisTransport = (url, options) => {
    gatewayRequests++;
    const path = new URL(url).pathname;
    assert.equal(path, '/v1/core/roles');
    const payload = JSON.parse(options.body);
    assert.deepEqual(payload, { app_id: 'rosie-core-native-staging', org_id: 'rosie-core-internal',
      environment: 'staging', actor_id: 'native:' + user.id });
    const signature = createHmac('sha256', rcisKey).update(['POST', path,
      options.headers['x-rosie-timestamp'], options.body].join('\n')).digest('hex');
    assert.equal(options.headers['x-rosie-signature'], 'sha256=' + signature);
    return Response.json({ ok: true, contract: 'rosie.core.role_directory.staging.v1', org_id: 'rosie-core-internal',
      agents: [{ agent_id: 'A01', display_name: 'Fixture queued agent', note_recipient_enrolled: true, note_transport_configured: false },
        { agent_id: 'A02', display_name: 'Fixture agent', note_recipient_enrolled: true, note_transport_configured: true }], worker_started: false });
  };
  const server = http.createServer(createNativeOperatorHandler({ identity, origin, rcisKey, rcisTransport })).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const endpoint = 'http://127.0.0.1:' + server.address().port;
  function browserSession() {
    const jar = new Map();
    return async (path, input, from = origin) => {
      const head = { cookie: Array.from(jar, pair => pair.join('=')).join('; ') };
      const options = { headers: head };
      if (input !== undefined) Object.assign(options, { method: 'POST', body: JSON.stringify(input),
        headers: { ...head, origin: from, 'content-type': 'application/json' } });
      const response = await fetch(endpoint + path, options);
      for (const cookie of response.headers.getSetCookie()) {
        const pair = cookie.split(';', 1)[0];
        const n = pair.indexOf('=');
        jar.set(pair.slice(0, n), pair.slice(n + 1));
      }
      return { status: response.status, body: await response.json() };
    };
  }
  const browser = browserSession(), passwordOnly = browserSession();
  const signin = '/native/auth/sign-in/email';
  const check = '/native/session';
  const roles = '/native/roles';
  const roster = { action: 'roles' };
  assert.equal((await browser(check)).status, 401);
  assert.equal((await browser(roles, roster)).status, 401);
  const token = randomBytes(32).toString('base64url');
  const tokenDigest = createHash('sha256').update('reset-password:' + token).digest('base64url');
  await pool.query('INSERT INTO public.verification (id,identifier,value,"expiresAt") VALUES ($1,$2,$3,now()+interval \'10 minutes\')',
    [randomBytes(16).toString('hex'), tokenDigest, user.id]);
  const activate = '/native/auth/reset-password';
  const activation = { token, newPassword: password };
  const activationPage = await fetch(endpoint + '/native/enroll');
  assert.equal(activationPage.status, 200);
  assert.match(await activationPage.text(), /Set password/);
  assert.equal((await browser(activate, activation, 'https://foreign.example')).status, 403);
  assert.equal((await browser(activate + '?token=' + token, activation)).status, 400);
  assert.equal((await browser(activate, { ...activation, newPassword: 'short' })).status, 400);
  assert.equal((await browser(activate, activation)).status, 200);
  assert.equal((await browser(activate, activation)).status, 400);
  assert.equal((await browser(signin, { email, password }, 'https://foreign.example')).status, 403);
  assert.equal((await browser('/native/auth/sign-up/email', { email, password })).status, 404);
  assert.equal((await browser('/native/auth/admin/create-user', { email, password })).status, 404);
  assert.equal((await browser(signin, { email, password })).status, 200);
  assert.equal((await passwordOnly(signin, { email, password })).status, 200);
  assert.equal((await browser(check)).status, 403);
  const enrollment = await browser('/native/auth/two-factor/enable', { password });
  assert.equal(enrollment.status, 200);
  const secret = new URL(enrollment.body.totpURI).searchParams.get('secret');
  const verify = '/native/auth/two-factor/verify-totp';
  assert.equal((await browser(verify, { code: totp(secret), trustDevice: true })).status, 400);
  assert.equal((await browser(verify, { code: totp(secret) })).status, 200);
  assert.deepEqual((await browser(check)).body, { ok: true, subject: user.id,
    organization: 'rosie-core-internal', environment: 'staging', grant: 'administrator', active: true });
  assert.equal((await browser(roles, roster, 'https://foreign.example')).status, 403);
  assert.deepEqual((await browser(roles, roster)).body.agents, [
    { agent_id: 'A01', display_name: 'Fixture queued agent', note_transport_configured: false },
    { agent_id: 'A02', display_name: 'Fixture agent', note_transport_configured: true },
  ]);
  assert.equal((await passwordOnly(check)).status, 403);
  assert.equal((await passwordOnly('/native/auth/two-factor/enable', { password })).status, 403);
  await pool.query('UPDATE native_core_operator_grants SET revoked_at=now() WHERE subject=$1', [user.id]);
  assert.equal((await browser(check)).status, 401);
  assert.equal((await browser(roles, roster)).status, 401);
  assert.equal(gatewayRequests, 1);
});

function totp(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const data = [];
  let bits = 0, value = 0;
  for (const char of secret.toUpperCase().replace(/=+$/, '')) {
    assert.ok(alphabet.includes(char));
    value = value << 5 | alphabet.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      data.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', Buffer.from(data)).update(counter).digest();
  return String((digest.readUInt32BE(digest.at(-1) & 15) & 0x7fffffff) % 1000000).padStart(6, '0');
}
