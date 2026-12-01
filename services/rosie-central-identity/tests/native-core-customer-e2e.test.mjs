import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import {createRequire} from 'node:module';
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
    let handler;
    const server = http.createServer((incoming,outgoing) => handler(incoming,outgoing));
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => new Promise(resolve => server.close(resolve)));
    const endpoint = 'http://127.0.0.1:' + server.address().port;
    const secret = randomBytes(48).toString('hex');
    const enrollment = createNativeIdentityWithPool(pool, secret, origin);
    await migrateNativeOperator(enrollment);
    await pool.query(await readFile(new URL('../customer-foundation.sql', import.meta.url), 'utf8'));
    await pool.query(await readFile(new URL('../core/customer-announcements.sql', import.meta.url), 'utf8'));
    await pool.query(await readFile(new URL('../native-login-alias.sql', import.meta.url), 'utf8'));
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

    let exactPool;
    if (process.env.NATIVE_CORE_DATA_FIXTURE) {
      const db = new URL(process.env.NATIVE_CORE_DATA_FIXTURE);
      assert.equal(db.host,database.host);
      assert.equal(db.pathname,'/rosie_core_native_staging');
      exactPool = new pg.Pool({connectionString:db.href,options:'-c role=rosie_core_exact_reader -c default_transaction_read_only=on'});
      t.after(()=>exactPool.end());
    }
    const application = createNativeCoreApplication({identity, exactPool, origin});
    handler = createNativeOperatorHandler({identity, origin, coreApplication: application});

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
      return {request, subject: user.id, email, password, totpSeed:secret};
    }

    const first = 'qa-native-core-staging';
    const second = 'local-other-tenant';
    await pool.query("insert into native_core_customer_announcement(tenant_id,audience_key,title,message,status,publish_at) values ($1,'all','Tester announcement','First tenant only','published',now()),($2,'all','Administrator announcement','Second tenant only','published',now())", [first,second]);
    const tester = await enrollAndSignIn('tester', first, 'warroom-qa-staging');
    const admin = await enrollAndSignIn('administrator', second, 'other-workspace');
    await pool.query("INSERT INTO native_core_login_alias(alias,subject) VALUES ('admin',$1)",[admin.subject]);
    const viaAlias = await browser(endpoint)('/native/auth/sign-in/email',{email:'Admin',password:admin.password});
    assert.equal(viaAlias.status,200);
    assert.equal((await viaAlias.json()).twoFactorRedirect,true);
    if (process.env.NATIVE_CORE_BROWSER_PACKAGE) {
      assert.ok(exactPool);
      let browserHandler;
      const browserServer = http.createServer((req,res)=>browserHandler(req,res));
      browserServer.listen(0,'127.0.0.1');
      await once(browserServer,'listening');
      t.after(()=>new Promise(resolve=>browserServer.close(resolve)));
      const browserOrigin = 'http://127.0.0.1:'+browserServer.address().port;
      const browserIdentity = createNativeIdentityWithPool(runtime,secret,browserOrigin);
      browserHandler = createNativeOperatorHandler({identity:browserIdentity,origin:browserOrigin,
        coreApplication:createNativeCoreApplication({identity:browserIdentity,origin:browserOrigin,exactPool})});
      const {chromium} = createRequire(process.env.NATIVE_CORE_BROWSER_PACKAGE)('playwright');
      const browser = await chromium.launch({headless:true,executablePath:process.env.CORE_UI_BROWSER});
      try {
        const page = await browser.newPage({viewport:{width:1440,height:900}});
        page.setDefaultTimeout(15000);
        const successfulQueries = new Set();
        page.on('response',response=>{
          const match = new URL(response.url()).pathname.match(/^\/native\/exact-api\/entities\/(\w+)\/query$/);
          if (match && response.ok()) successfulQueries.add(match[1]);
        });
        await page.goto(browserOrigin+'/admin/login');
        await page.locator('#email').fill('admin');
        await page.locator('#password').fill(admin.password);
        await page.locator('form button[type=submit]').click();
        await page.waitForURL('**/auth/mfa?**');
        await page.locator('input[autocomplete="one-time-code"]').first().fill(totp(admin.totpSeed));
        await page.waitForURL('**/dashboard');
        await page.getByRole('heading',{name:/Rosie Core Command Center/i}).waitFor();
        await page.waitForLoadState('networkidle');
        assert.equal(successfulQueries.size,23,'all dashboard and progress ribbon reads must succeed against fresh PostgreSQL');
        if (process.env.NATIVE_CORE_SCREENSHOT) await page.screenshot({path:process.env.NATIVE_CORE_SCREENSHOT,animations:'disabled'});
        const recoveryEmail='reset@fixture.example';
        const {user:recoveryUser}=await enrollment.auth.api.createUser({body:{email:recoveryEmail,name:'Reset fixture',
          password:randomBytes(30).toString('base64url'),role:'user',data:{emailVerified:true}}});
        const token=randomBytes(32).toString('base64url');
        const digest=createHash('sha256').update('reset-password:'+token).digest('base64url');
        await pool.query('INSERT INTO verification(id,identifier,value,"expiresAt") VALUES($1,$2,$3,now()+interval \'15 min\')',
          [randomBytes(18).toString('hex'),digest,recoveryUser.id]);
        const resetPage=await browser.newPage();
        await resetPage.goto(browserOrigin+'/reset-password?token='+token);
        const newPassword=randomBytes(24).toString('base64url');
        await resetPage.locator('#password').fill('short');
        assert.equal(await resetPage.locator('#password').evaluate(field=>field.validity.tooShort),true);
        await resetPage.locator('#password').fill(newPassword);
        await resetPage.locator('#confirm').fill(newPassword);
        const resetResponse=resetPage.waitForResponse(response=>new URL(response.url()).pathname==='/native/auth/reset-password');
        await resetPage.locator('form button[type=submit]').click();
        assert.equal((await resetResponse).status(),200,'the original email link must complete the native password reset');
        await resetPage.waitForURL('**/login');
        const secondUse=await browserIdentity.auth.api.resetPassword({body:{token,newPassword},asResponse:true});
        assert.equal(secondUse.status,400,'a consumed email reset token must be rejected');
      } finally { await browser.close(); }
    }
    for (const [user, role, name, page, mode] of [[tester,'user','tester','/customer/home','customer'],[admin,'admin','administrator','/dashboard','application']]) {
      const who = await user.request('/native/exact-api/auth/me');
      assert.equal(who.status,200);
      assert.deepEqual(await who.json(),{id:user.subject,email:name+'@fixture.example',full_name:name,email_verified:true,role});
      const html = await (await user.request(page)).text();
      const script = html.match(/<script[^>]+src="(\/exact-assets\/[^"]+)"/)?.[1];
      assert.ok(script?.startsWith('/exact-assets/'+mode+'/'));
      assert.equal((await user.request(script)).status,200);
      if (mode === 'application') assert.equal((await tester.request(script)).status,403);
      const account = await user.request('/native/exact-api/functions/coreCustomerHome',{});
      assert.equal(account.status,200);
      const data = await account.json();
      assert.equal(data.news.length,1);
      assert.equal(data.news[0].title, name === 'tester' ? 'Tester announcement':'Administrator announcement');
      assert.equal((await user.request('/native/exact-api/functions/coreUiCompositionCatalog',{})).status,200);
    }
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
    assert.equal((await tester.request('/native/exact-api/auth/me')).status,403);
    assert.equal((await tester.request('/customer/home')).status,403);
    assert.equal((await tester.request(account)).status, 403);
    assert.equal((await tester.request('/native/operations/preview')).status, 403);
    assert.equal((await tester.request('/native/auth/sign-out', {})).status, 200);
    assert.equal((await tester.request('/native/session')).status, 401);
    assert.equal((await tester.request(home)).status, 401);
    await pool.query('update native_core_operator_grants set revoked_at=now() where subject=$1', [admin.subject]);
    assert.equal((await admin.request('/native/admin')).status, 401);
    assert.equal((await admin.request('/native/operations/data')).status, 401);
  });
