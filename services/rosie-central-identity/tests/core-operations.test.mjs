import assert from 'node:assert/strict';
import test from 'node:test';
import {createNativeCoreApplication} from '../native-core-application.mjs';

const origin = 'https://core-fixture.example';
const path = '/native/operations';
const tester = {subject:'fixture', organization:'rosie-core-internal', grant:'tester', active:true,
  environment:'staging', mfaReady:true};
const seat = {tenant_id:'qa-native-core-staging', workspace_id:'warroom-qa-staging', seat_id:'fixture-seat'};

function appFor(actor, seats, operationsPool) {
  const identity = {getOperator:async () => actor, pool:{query:async () => ({rows:seats})}};
  const application = createNativeCoreApplication({identity, origin, operationsPool});
  return (suffix = '', method = 'GET') => application(new Request(origin + path + suffix, {method}));
}

test('logged-out requests, expired seats and ambiguous seats cannot open operations', async () => {
  for (const suffix of ['', '/preview', '/data', '/preview-data', '/dashboard.js', '/preview.js', '/dashboard.css']) {
    assert.equal((await appFor(null,[])(suffix)).status,401);
    assert.equal((await appFor(tester,[])(suffix)).status,403);
    assert.equal((await appFor(tester,[seat,seat])(suffix)).status,403);
  }
  assert.equal((await appFor({...tester,mfaReady:false},[seat])('/preview-data')).status,401);
});

test('a tester can open the source preview without reading administrator data', async () => {
  const pool = {query: () => { throw Error('unexpected admin query'); }};
  const open = appFor(tester,[seat],pool);
  for (const suffix of ['', '/data','/dashboard.js']) assert.equal((await open(suffix)).status,403);
  const response = await open('/preview');
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.match(await response.text(),/preview\.js/);
  assert.deepEqual(await (await open('/preview-data')).json(),{accessMode:'preview'});
  assert.equal((await open('/preview-data','POST')).status,405);
});

test('only the authenticated admin receives the operations shell and source availability', async () => {
  const open = appFor({...tester,grant:'administrator'},[seat],null);
  const response = await open();
  assert.equal(response.status,200);
  assert.match(await response.text(),/dashboard\.js/);
  const data = await (await open('/data')).json();
  for (const key of ['applications','health','events','usage','billing']) {
    assert.deepEqual(data[key],[]);
    assert.equal(data.availability[key],false);
  }
});
