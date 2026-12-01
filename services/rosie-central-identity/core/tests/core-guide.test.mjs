import assert from 'node:assert/strict';
import test from 'node:test';
import { renderCoreGuide } from '../core-guide.mjs';

const root = '/native/customer/guide';
const home = '/native/customer/home';
const login = '/native/login';
const topics = ['overview', 'privacy', 'account-use'].map((slug) => `${root}/${slug}`);
const hrefs = (page) => [...page.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]);

test('the index links each topic and every topic has a path home, to sign-in, and back', () => {
  const index = renderCoreGuide(root);
  assert.deepEqual(hrefs(index), [home, login, ...topics]);
  for (const path of [root, ...topics]) {
    const page = renderCoreGuide(path);
    assert.equal(renderCoreGuide(path + '/'), page);
    assert.match(page, /<html lang="en">/);
    assert.equal((page.match(/<h1>/g) ?? []).length, 1);
    assert.ok(Buffer.byteLength(page) <= 16 * 1024);
    assert.doesNotMatch(page, /<script|<form|<iframe|<img|\son[a-z]+\s*=|https?:\/\/|\/\/[^/]|\bsrc=|url\(/i);
    if (path !== root) assert.deepEqual(hrefs(page), [home, login, root]);
  }
});

test('unknown, oversized and malformed pathnames do not render or reflect input', () => {
  for (const path of [undefined, {}, 42, '', '/', root + '-admin', root + '//', root + '/../admin',
    root + '/%2e%2e', root + '/overview?email=person', root + '/<script>', root + '/#outline',
    '//example.org' + root, root + '/' + 'x'.repeat(200)]) {
    assert.equal(renderCoreGuide(path), null);
  }
});

test('privacy and role guidance remains distinct from formal policies and account operations', () => {
  assert.match(renderCoreGuide(root + '/privacy'), /Ask your workspace administrator/);
  assert.match(renderCoreGuide(root + '/account-use'), /Your administrator assigns workspace roles/);
  assert.match(renderCoreGuide(root + '/overview'), /its connection is still being tested/);
});
