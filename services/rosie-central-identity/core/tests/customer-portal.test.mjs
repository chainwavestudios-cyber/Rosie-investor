import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalCustomerProductKey, customerPortalPaths, customerPortalStyles, renderCustomerPortal } from '../customer-portal.mjs';

const scope = {
  access: { tenant_name: 'Quality Assurance', workspace_name: 'Acceptance Workspace', seat_id: 'seat-01' },
  actor: { grant: 'tester' },
};
const render = (options = {}) => renderCustomerPortal({ ...scope, products: [], ...options });

test('home opens only an explicitly granted product with a mounted native route', () => {
  const page = render({ products: [
    { key: 'war-room', enabled: true, url: 'https://invalid.example/unsafe' },
    { key: 'directd', enabled: true },
    { key: 'testeriq', enabled: false },
  ] });
  assert.match(page, /<a class="button" href="\/native\/war-room">Open War Room<\/a>/);
  assert.match(page, /Seat granted · launch pending/);
  assert.doesNotMatch(page, /Open Direct D|Open TesterIQ|invalid\.example/);
  assert.match(page, /Tester seat/);
  for (const path of ['/native/login', '/native/customer/guide', '/native/customer/updates', customerPortalPaths.styles]) {
    assert.ok(page.includes(`href="${path}"`));
  }
});

test('missing, malformed, disabled and ambiguous grants cannot create launch links', () => {
  for (const products of [null, undefined, {}, [], [null], [{ key: 'warroom', enabled: 'true' }],
    [{ key: 'warroom', enabled: true }, { key: 'war-room', enabled: false }],
    [{ key: 'warroom', enabled: false }, { key: 'war-room', enabled: true }]]) {
    const opts = { products };
    for (const view of ['home', 'products', 'product']) {
      assert.doesNotMatch(render({ ...opts, view, product: 'warroom' }), /href="\/native\/war-room"/);
    }
  }
  assert.match(render({ products: null }), /could not be loaded/);
  assert.match(render(), /no product grants/);
});

test('the directory retains 19 distinct recovered products and canonical links', () => {
  const page = render({ view: 'products' });
  assert.equal((page.match(/class="product-name"/g) || []).length, 19);
  assert.equal((page.match(/>Drone Intelligence<\/a>/g) || []).length, 1);
  assert.match(page, /href="\/native\/customer\/home\?view=product&amp;product=emailiq"/);
  assert.match(page, /My account/);
  assert.doesNotMatch(page, /href="(?:https?:|\/\/)|<script|role="button"|base44/i);
});

test('detail pages resolve canonical aliases, suppress unavailable launches and link back', () => {
  assert.equal(canonicalCustomerProductKey('Drone'), 'droneintelligence');
  assert.equal(canonicalCustomerProductKey('War-Room'), 'warroom');
  const detail = render({ view: 'product', product: 'Drone', products: [{ key: 'drone', enabled: true }] });
  assert.match(detail, /<h1>Drone Intelligence<\/h1>/);
  assert.match(detail, /Seat granted · launch pending/);
  assert.doesNotMatch(detail, /class="button"/);
  assert.match(detail, /Back to product directory/);
  assert.match(render({ view: 'product', product: 'unknown' }), /<h1>Product unavailable<\/h1>/);
});

test('escapes all seat data and restricts roles and query values to known labels', () => {
  const page = render({
    access: { tenant_name: '<img src=x>', workspace_name: 'Sam & Pat', seat_id: '"><script>' },
    actor: { grant: 'administrator' }, view: 'account',
  });
  assert.doesNotMatch(page, /<img|<script/);
  assert.match(page, /&lt;img src=x&gt;|Sam &amp; Pat/);
  assert.match(page, /&quot;&gt;&lt;script&gt;/);
  assert.match(page, /Administrator seat/);
  assert.match(page, /href="\/native\/admin"/);
  assert.doesNotMatch(render(), /href="\/native\/admin"/);
  for (const key of ['__proto__', 'constructor', 'toString', '<script>']) {
    assert.equal(canonicalCustomerProductKey(key), '');
    assert.match(render({ actor: { grant: key }, view: key }), /Unassigned seat/);
    assert.doesNotMatch(render({ view: 'product', product: key }), /<script>|\[object Object\]/);
  }
});

test('the stylesheet and HTML can be served under a self-only style policy', () => {
  assert.doesNotMatch(customerPortalStyles, /@import|url\(/i);
  assert.doesNotMatch(render(), /<style| style=|<script| on\w+=/i);
  assert.match(render({ view: 'account' }), /href="\/native\/customer\/home\?view=account" aria-current="page"/);
});
