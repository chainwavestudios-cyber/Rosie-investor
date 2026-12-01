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
    return { rows: granted ? [{ tenant_id: 'qa-native-core-staging', tenant_name: 'Fixture <Tenant>', workspace_id: 'warroom-qa-staging',
      workspace_name: 'War Room QA', seat_id: 'fixture-seat' }] : [] };
  } },
}, commandPool: { async query(_, parameters) { calls.push(parameters); return { rowCount: 0 }; } } });
const request = (path, cookie = 'session=verified-fixture', body, site = origin) => fixture(new Request(origin + '/native/' + path, {
  method: body ? 'POST' : 'GET', headers: { cookie, origin: site, 'content-type': 'application/json' },
  body: body ? JSON.stringify(body) : undefined,
}));
const mission = { objective: 'Verify recovery status', scope: 'QA staging', criteria: ['Evidence read by a reviewer'],
  targets: ['war-room'], agentCount: 2, priority: 'P1', template: 'scoped-engineering' };
const command = { action: 'preview', requestId: '68d4deef-77fd-436a-a898-50f07bb906af', mission };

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
  assert.deepEqual(calls.at(-1), ['qa-native-core-staging', null]);
  assert.equal(body.canPreview, true);
  const preview = await request('war-room/command', undefined, command);
  assert.equal(preview.status, 200);
  const plan = await preview.json();
  assert.equal(plan.outcome, 'plan_preview');
  assert.equal(plan.teamCount, 1);
  assert.deepEqual(plan.packages.map(item => item.dependsOn), [[], ['scope']]);
  assert.deepEqual(plan.packages.map(item => item.assignee), [undefined, undefined]);
  assert.equal((await request('war-room/command', undefined, { ...command, action: 'scramble' })).status, 403);
  assert.equal((await request('war-room/command', undefined, command, 'https://other.example')).status, 403);
  assert.equal((await request('war-room/command', undefined, { ...command, mission: { ...mission, targets: ['directd'] } })).status, 403);
  assert.equal((await request('war-room/command', undefined, { ...command, mission: { ...mission, agentCount: 1 } })).status, 409);
  assert.equal((await request('war-room/command', '', command)).status, 401);
  assert.equal((await request('customer/home', '')).status, 401);
  granted = false;
  assert.equal((await request('war-room/state')).status, 403);
  assert.equal((await request('war-room/command', undefined, command)).status, 403);
});
