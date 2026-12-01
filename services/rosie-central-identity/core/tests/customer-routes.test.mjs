import test from 'node:test';
import assert from 'node:assert/strict';
import {customerRoute, hasWarRoomSeat, isCustomerRoute} from '../customer-routes.mjs';

const access = {tenant_id:'qa-native-core-staging', workspace_id:'warroom-qa-staging', seat_id:'s',
  tenant_name:'Example', workspace_name:'War Room QA'};
const actor = {grant:'tester', subject:'synthetic', active:true, environment:'staging'};
function open(path, seat = access, pool) {
  return customerRoute({request:new Request('https://example.test' + path), access:seat, actor, pool});
}

test('workspace and product readback comes from the authorized seat despite requested tenant or product', async () => {
  const path = '/native/customer/account.json?tenant_id=other&role=administrator&product=directd';
  const current = await (await open(path)).json();
  assert.equal(current.organization.id, access.tenant_id);
  assert.equal(current.seat.role, 'tester');
  assert.deepEqual(current.products, [{key:'warroom', enabled:true}]);
  for (const seat of [{...access, tenant_id:'other'}, {...access, workspace_id:'other'}]) {
    assert.equal(hasWarRoomSeat(seat),false);
    assert.deepEqual((await (await open(path,seat)).json()).products,[]);
  }
});

test('only known Core routes dispatch; tester cannot enter administration', async () => {
  assert.equal(isCustomerRoute('/native/admin/../tools'),false);
  assert.equal((await open('/native/admin')).status,403);
  assert.equal((await open('/native/customer/guide/no-such-page')).status,404);
  for (const path of ['/native/customer/guide','/native/customer/guide.css','/native/customer/home','/native/customer/portal.css']) {
    assert.equal(isCustomerRoute(path),true);
    const response = await open(path);
    assert.equal(response.status,200);
    assert.equal(response.headers.get('cache-control'),'no-store');
  }
});
