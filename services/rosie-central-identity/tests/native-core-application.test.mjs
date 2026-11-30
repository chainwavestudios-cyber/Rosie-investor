import assert from 'node:assert/strict';
import test from 'node:test';
import { createNativeCoreApplication } from '../native-core-application.mjs';

const origin = 'https://example.test';
let calls = [];
let granted = true;
const fixture = createNativeCoreApplication({ origin, identity: {
  async getOperator(req) { return req.headers.get('cookie') === 'session=verified-fixture'
    ? { subject: 'fixture-subject', environment: 'staging', organization: 'internal-staging', grant: 'tester', active: true } : null; },
  pool: { async query(_, parameters) {
    calls.push(parameters);
    return { rows: granted ? [{ tenant_id: 'fixture-org', tenant_name: 'Fixture <Tenant>', workspace_id: 'fixture-workspace',
      workspace_name: 'War Room QA', seat_id: 'fixture-seat' }] : [] };
  } },
}, commandPool: { async query(_, parameters) { calls.push(parameters); return { rowCount: 0 }; } } });
const request = (path, cookie = 'session=verified-fixture', method = 'GET') => fixture(new Request(origin + '/native/' + path, { method, headers: { cookie } }));

test('native QA can open Customer Home and the exact War Room workspace, while sign-out and revoked grants deny access', async () => {
  const home = await request('customer/home');
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Fixture &lt;Tenant&gt;[\s\S]*War Room QA[\s\S]*\/native\/war-room/);
  const room = await request('war-room');
  assert.equal(room.status, 200);
  assert.match(await room.text(), /SCRAMBLE[\s\S]*signed CCTAS release/);
  const state = await request('war-room/state');
  const body = await state.json();
  assert.equal(body.workspace, 'War Room QA');
  assert.equal(body.seatId, 'fixture-seat');
  assert.equal(body.canCommand, false);
  assert.deepEqual(calls.at(-1), ['fixture-org', null]);
  assert.equal((await request('war-room/command', undefined, 'POST')).status, 405);
  assert.equal((await request('customer/home', '')).status, 401);
  granted = false;
  assert.equal((await request('war-room/state')).status, 403);
});
