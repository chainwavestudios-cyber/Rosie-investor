import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import pg from 'pg';
import {handleExactCustomerHome} from './customer-home.mjs';

const origin = 'https://native-customer.example';
const endpoint = origin + '/native/fixture/customer-home';
const actor = {subject: 'subject-a', organization: 'rosie-core-internal', active: true,
  mfaReady: true, environment: 'staging', grant: 'tester'};
const seat = {tenant_id: 'qa-native-core-staging', workspace_id: 'warroom-qa-staging', seat_id: 's-a'};
const makeRequest = () => new Request(endpoint, {method: 'POST', headers: {origin}});
const run = (pool, extra = {}) => handleExactCustomerHome({request: makeRequest(), origin, actor, access: seat, pool, ...extra});

test('rejects invalid method, origin, actor, role, and seat before accessing the database', async () => {
  const pool = {query: assert.fail};
  assert.equal((await run(pool, {request: new Request(endpoint)})).status, 405);
  assert.equal((await run(pool, {request: new Request(endpoint, {method: 'POST', headers: {origin: 'https://unrelated.example'}})})).status, 403);
  for (const change of [{active: false}, {mfaReady: false}, {environment: 'production'}, {grant: 'user'}, {organization: 'other'}]) {
    assert.equal((await run(pool, {actor: {...actor, ...change}})).status, 403);
  }
  assert.equal((await run(pool, {access: null})).status, 403);
});

test('publishes the recovered response keys without guessing missing entitlements or balances', async () => {
  const news = [{id: 'news', title: 'Update', message: 'Information'}];
  const pool = {async query(_sql, values) {
    assert.deepEqual(values, [actor.subject, actor.organization, actor.grant, seat.tenant_id, seat.workspace_id, seat.seat_id]);
    return {rows: [{...seat, news}]};
  }};
  const res = await run(pool);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control'), /no-store/);
  assert.deepEqual(await res.json(), {
    products: [{key: 'warroom', name: 'War Room', state: 'registered'}], productsPartial: true,
    directDConnected: false, billing: [], availableCredits: null, news,
  });
  assert.equal((await run({query: async () => ({rows: []})})).status, 403);
  assert.equal((await run({query: async () => {throw new Error('unavailable');}})).status, 503);
});

const connection = process.env.NATIVE_CUSTOMER_FIXTURE_URL;
test('Postgres enforces the live subject grant, single seat, tenant, audience and publication window',
  {skip: !connection}, async t => {
    const url = new URL(connection);
    assert.equal(url.hostname, '127.0.0.1');
    assert.equal(url.protocol, 'postgresql:');
    assert.equal(url.pathname, '/rosie_cloud_identity');
    assert.equal(url.username, 'core_fixture_owner');
    const owner = new pg.Pool({connectionString: url.href});
    const runtime = new pg.Pool({connectionString: url.href, options: '-c role=rosie_iam_runtime'});
    t.after(() => Promise.all([owner.end(), runtime.end()]));
    assert.equal((await owner.query("SELECT count(*) AS n FROM information_schema.tables WHERE table_schema='public'")).rows[0].n, '0');
    await owner.query('CREATE TABLE public."user"(id text PRIMARY KEY); CREATE TABLE public.native_core_operator_grants (subject text PRIMARY KEY, organization text, role text, expires_at timestamptz, revoked_at timestamptz); GRANT SELECT ON public.native_core_operator_grants TO rosie_iam_runtime');
    await owner.query(await readFile(new URL('../customer-foundation.sql', import.meta.url), 'utf8'));
    await owner.query(await readFile(new URL('../core/customer-announcements.sql', import.meta.url), 'utf8'));
    await owner.query("INSERT INTO public.\"user\" VALUES ('subject-a'), ('subject-b')");
    await owner.query("INSERT INTO public.native_core_operator_grants VALUES ($1,$2,$3,now()+interval '1 day',NULL),('subject-b',$2,'administrator',now()+interval '1 day',NULL)", [actor.subject, actor.organization, actor.grant]);
    const addSeat = (subject, tenant, workspace, id) => owner.query("INSERT INTO public.native_core_customer_staging_access VALUES ($1,$2,$2,$3,$3,$4,now()+interval '1 day',NULL)", [subject,tenant,workspace,id]);
    await addSeat(actor.subject,seat.tenant_id,seat.workspace_id,seat.seat_id);
    const other = {tenant_id: 'tenant-b', workspace_id: 'unrelated', seat_id: 's-b'};
    await addSeat('subject-b',other.tenant_id,other.workspace_id,other.seat_id);
    await owner.query(`INSERT INTO public.native_core_customer_announcement (tenant_id,audience_key,title,message,status,publish_at)
      VALUES ($1,'all','visible','a','published',now()),($2,'all','private-b','b','published',now()),
      ($1,'directd','product-only','c','published',now()),($1,'all','scheduled','d','published',now()+interval '1 day'),
      ($1,'all','unreleased','e','draft',now())`, [seat.tenant_id, other.tenant_id]);
    const tester = await run(runtime);
    assert.equal(tester.status, 200);
    assert.deepEqual((await tester.json()).news.map(row => row.title), ['visible']);
    assert.equal((await run(runtime, {access:other})).status, 403);
    const admin = await run(runtime, {access:other, actor:{...actor, subject:'subject-b',grant:'administrator'}});
    assert.equal(admin.status, 200);
    const adminData = await admin.json();
    assert.deepEqual(adminData.products, []);
    assert.deepEqual(adminData.news.map(row => row.title), ['private-b']);
    await addSeat(actor.subject, 'extra-tenant','extra-workspace','extra-seat');
    assert.equal((await run(runtime)).status, 403);
    await owner.query("UPDATE native_core_customer_staging_access SET revoked_at=now() WHERE seat_id='extra-seat'");
    assert.equal((await run(runtime)).status, 200);
    await owner.query("UPDATE native_core_operator_grants SET revoked_at=now() WHERE subject=$1", [actor.subject]);
    assert.equal((await run(runtime)).status, 403);
  });
