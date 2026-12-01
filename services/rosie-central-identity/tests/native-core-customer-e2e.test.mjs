import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import test from 'node:test';
import pg from 'pg';
import { createNativeCoreApplication } from '../native-core-application.mjs';
import { createNativeIdentityWithPool } from '../native-operator-auth.mjs';
import { migrateNativeOperator } from '../native-operator-migrate.mjs';
import { createNativeOperatorHandler } from '../native-operator-service.mjs';

const connection = process.env.NATIVE_CUSTOMER_FIXTURE_URL;
const origin = 'https://local-core-fixture.example';
const home = '/native/customer/home';
const account = '/native/customer/account.json';
const updates = '/native/customer/updates';

function totp(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const stream = [...secret].map(char => {
    const digit = alphabet.indexOf(char);
    assert(digit >= 0);
    return digit.toString(2).padStart(5, '0');
  }).join('');
  const key = Buffer.from(stream.match(/.{8}/g).map(byte => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', key).update(counter).digest();
  const value = digest.readUInt32BE(digest.at(-1) & 15) & 0x7fffffff;
  return String(value % 1_000_000).padStart(6, '0');
}

function browser(endpoint) {
  const cookies = new Map();
  return async (path, payload) => {
    const headers = {cookie: [...cookies].map(pair => pair.join('=')).join('; ')};
    const options = {headers};
    if (payload !== undefined) {
      headers.origin = origin;
      headers['content-type'] = 'application/json';
      options.method = 'POST';
      options.body = JSON.stringify(payload);
    }
    const response = await fetch(endpoint + path, options);
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(';', 1)[0];
      const index = pair.indexOf('=');
      cookies.set(pair.slice(0, index), pair.slice(index + 1));
    }
    return response;
  };
}

test('native Core serves only the MFA-authenticated subject’s live seat and role',
  {skip: !connection}, async t => {
    const database = new URL(connection);
    assert.equal(database.protocol, 'postgresql:');
    assert.equal(database.hostname, '127.0.0.1');
    assert.equal(database.pathname, '/rosie_cloud_identity');
    assert.equal(database.username, 'core_fixture_owner');
    assert(database.port);
    const pool = new pg.Pool({connectionString: database.href});
    t.after(() => pool.end());
    const empty = await pool.query("select count(*) as n from information_schema.tables where table_schema='public'");
    assert.equal(empty.rows[0].n, '0', 'requires a fresh, dedicated local database');
    const secret = randomBytes(48).toString('hex');
    const enrollment = createNativeIdentityWithPool(pool, secret, origin);
    await migrateNativeOperator(enrollment);
    await pool.query(await readFile(new URL('../customer-foundation.sql', import.meta.url), 'utf8'));
    await pool.query(await readFile(new URL('../core/customer-announcements.sql', import.meta.url), 'utf8'));
    await pool.query(`
      GRANT USAGE ON SCHEMA public TO rosie_iam_runtime;
      GRANT SELECT ON public."user", public.account, public.native_core_operator_grants TO rosie_iam_runtime;
      GRANT UPDATE ("twoFactorEnabled", "updatedAt") ON public."user" TO rosie_iam_runtime;
      GRANT UPDATE (password, "updatedAt") ON public.account TO rosie_iam_runtime;
      GRANT SELECT, INSERT ON public.native_core_mfa_sessions TO rosie_iam_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON public."session", public."twoFactor", public."rateLimit", public.verification TO rosie_iam_runtime;
    `);
    const runtime = new pg.Pool({connectionString: database.href, options: '-c role=rosie_iam_runtime'});
    t.after(() => runtime.end());
    const sessionRole = await runtime.query("select current_user, has_table_privilege(current_user,'native_core_customer_staging_access','INSERT') as can_grant_seat");
    assert.deepEqual(sessionRole.rows[0], {current_user: 'rosie_iam_runtime', can_grant_seat: false});
    const identity = createNativeIdentityWithPool(runtime, secret, origin);

    const application = createNativeCoreApplication({identity, origin});
    const server = http.createServer(createNativeOperatorHandler({identity, origin, coreApplication: application}));
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => new Promise(resolve => server.close(resolve)));
    const endpoint = 'http://127.0.0.1:' + server.address().port;

    async function enrollAndSignIn(role, tenant, workspace) {
      const email = role + '@fixture.example';
      const password = randomBytes(30).toString('base64url');
      const {user} = await enrollment.auth.api.createUser({body: {email, name: role, password, role: 'user', data: {emailVerified: true}}});
      await pool.query("insert into native_core_operator_grants(subject,organization,role,expires_at) values ($1,'rosie-core-internal',$2,now()+interval '1 day')", [user.id, role]);
      await pool.query("insert into native_core_customer_staging_access(subject,tenant_id,tenant_name,workspace_id,workspace_name,seat_id,expires_at) values ($1,$2,$2,$3,$3,$4,now()+interval '1 day')", [user.id,tenant,workspace,'seat-' + role]);

      const request = browser(endpoint);
      assert.equal((await request(home)).status, 401);
      assert.equal((await request('/native/auth/sign-in/email', {email,password})).status, 200);
      assert.equal((await request(home)).status, 401);
      const setup = await request('/native/auth/two-factor/enable', {password});
      assert.equal(setup.status, 200);
      const secret = new URL((await setup.json()).totpURI).searchParams.get('secret');
      assert.equal((await request('/native/auth/two-factor/verify-totp', {code:totp(secret)})).status, 200);
      const session = await request('/native/session');
      assert.equal(session.status, 200);
      assert.equal((await session.json()).grant, role);
      return {request, subject: user.id};
    }

    const first = 'qa-native-core-staging';
    const second = 'local-other-tenant';
    await pool.query("insert into native_core_customer_announcement(tenant_id,audience_key,title,message,status,publish_at) values ($1,'all','Tester announcement','First tenant only','published',now()),($2,'all','Administrator announcement','Second tenant only','published',now())", [first,second]);
    const tester = await enrollAndSignIn('tester', first, 'warroom-qa-staging');
    const admin = await enrollAndSignIn('administrator', second, 'other-workspace');
    for (const [actor,tenant,other,title,foreignTitle] of [
      [tester,first,second,'Tester announcement','Administrator announcement'],
      [admin,second,first,'Administrator announcement','Tester announcement'],
    ]) {
      assert.equal((await actor.request(home)).status, 200);
      const ownAccount = await actor.request(account + '?tenant_id=' + other);
      assert.equal(ownAccount.status, 200);
      assert.equal((await ownAccount.json()).organization.id, tenant);
      const response = await actor.request(updates + '?tenant_id=' + other);
      assert.equal(response.status, 200);
      const html = await response.text();
      assert(html.includes(title));
      assert(!html.includes(foreignTitle));
    }
    assert.equal((await tester.request('/native/admin')).status, 403);
    assert.equal((await tester.request('/native/operations')).status, 403);
    assert.equal((await tester.request('/native/operations/data')).status, 403);
    assert.equal((await tester.request('/native/operations/dashboard.js')).status, 403);
    const preview = await tester.request('/native/operations/preview');
    assert.equal(preview.status, 200);
    assert.match(await preview.text(), /preview\.js/);
    assert.deepEqual(await (await tester.request('/native/operations/preview-data')).json(), {accessMode:'preview'});
    const operations = await admin.request('/native/operations');
    assert.equal(operations.status, 200);
    assert.match(await operations.text(), /dashboard\.js/);
    const readback = await (await admin.request('/native/operations/data')).json();
    assert.equal(readback.availability.billing, false);
    assert.equal((await tester.request('/native/war-room')).status, 200);
    assert.equal((await admin.request('/native/war-room')).status, 403);
    const dashboard = await admin.request('/native/admin');
    assert.equal(dashboard.status, 200);
    const body = await dashboard.text();
    assert(body.includes('<dt>Active</dt><dd>1</dd>'));
    assert(!body.includes(first));
    await pool.query('update native_core_customer_staging_access set revoked_at=now() where subject=$1', [tester.subject]);
    assert.equal((await tester.request(account)).status, 403);
    assert.equal((await tester.request('/native/operations/preview')).status, 403);
    assert.equal((await tester.request('/native/auth/sign-out', {})).status, 200);
    assert.equal((await tester.request('/native/session')).status, 401);
    assert.equal((await tester.request(home)).status, 401);
    await pool.query('update native_core_operator_grants set revoked_at=now() where subject=$1', [admin.subject]);
    assert.equal((await admin.request('/native/admin')).status, 401);
    assert.equal((await admin.request('/native/operations/data')).status, 401);
  });
