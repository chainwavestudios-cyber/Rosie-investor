import assert from 'node:assert/strict';
import test from 'node:test';
import { renderAdminDashboard } from '../admin-dashboard.mjs';

const actor = { grant: 'administrator', environment: 'staging', active: true, subject: 'private-subject' };
const access = { tenant_id: 'tenant-1', tenant_name: 'QA <Team>', workspace_name: 'Design & Engineering', seat_id: 'private-seat' };
const okPool = { async query() { return { rows: [{ active: '3', revoked: '1', expired: '2' }] }; } };

test('refuses failed role, freshness context and tenant or seat without querying data', async () => {
  let queries = 0;
  const pool = { async query() { queries++; return { rows: [] }; } };
  for (const candidate of [null, {}, { ...actor, grant: 'tester' }, { ...actor, active: false },
    { ...actor, environment: 'production' }, { ...actor, subject: '' }]) {
    assert.equal((await renderAdminDashboard({ pool, access, actor: candidate })).status, 403);
  }
  for (const seat of [null, {}, { ...access, tenant_id: '' }, { ...access, seat_id: '' }]) {
    assert.equal((await renderAdminDashboard({ pool, access: seat, actor })).status, 403);
  }
  assert.equal(queries, 0);
});

test('counts mutually exclusive seat states for exactly the caller’s tenant and current seat', async () => {
  let query;
  let parameters;
  const pool = { async query(sql, values) {
    query = sql;
    parameters = values;
    return { rows: [{ active: '1100', revoked: '1', expired: '2' }] };
  } };
  const response = await renderAdminDashboard({ pool, access, actor });
  assert.equal(response.status, 200);
  assert.deepEqual(parameters, [access.tenant_id, access.seat_id, actor.subject]);
  assert.match(query, /WHERE s\.tenant_id = \$1/);
  assert.match(query, /caller\.tenant_id = \$1 AND caller\.seat_id = \$2 AND caller\.subject = \$3/);
  assert.match(query, /caller\.revoked_at IS NULL AND caller\.expires_at > now\(\)/);
  assert.match(query, /WHERE s\.revoked_at IS NULL AND s\.expires_at > now\(\)\) AS active/);
  assert.match(query, /WHERE s\.revoked_at IS NOT NULL\) AS revoked/);
  assert.match(query, /WHERE s\.revoked_at IS NULL AND s\.expires_at <= now\(\)\) AS expired/);
  assert.doesNotMatch(query, /\b(insert|update|delete|merge)\b/i);
  const page = await response.text();
  assert.match(page, /QA &lt;Team&gt;/);
  assert.match(page, /Design &amp; Engineering/);
  assert.match(page, /Active<\/dt><dd>1,100/);
  assert.match(page, /Revoked<\/dt><dd>1<\/dd>/);
  assert.match(page, /Expired<\/dt><dd>2<\/dd>/);
  assert.doesNotMatch(page, /private-subject|private-seat|tenant-1|<Team>/);
});

test('empty authorization results deny access and failed reads never display invented zero counts', async () => {
  const missing = await renderAdminDashboard({ access, actor, pool: { query: async () => ({ rows: [] }) } });
  assert.equal(missing.status, 403);
  const failures = [
    { query: async () => { throw new Error('secret diagnostic'); } },
    { query: async () => ({ rows: [{ active: null, revoked: 0, expired: 0 }] }) },
    { query: async () => ({ rows: [{ active: '<img src=x>', revoked: 0, expired: 0 }] }) },
  ];
  for (const pool of failures) {
    const response = await renderAdminDashboard({ access, actor, pool });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false, error: 'native_core_seat_readback_unavailable' });
  }
});

test('dashboard uses private headers and local navigation', async () => {
  const response = await renderAdminDashboard({ pool: okPool, access, actor });
  assert.match(response.headers.get('content-security-policy'), /default-src 'none'/);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const html = await response.text();
  for (const path of ['/native/customer/home', '/native/customer/updates', '/native/login']) {
    assert.ok(html.includes(`href="${path}"`));
  }
  assert.doesNotMatch(html, /href="(?:https?:|\/\/)|<script|<form/i);
});
