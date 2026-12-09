import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

function datesInNewYork(values) {
  const moduleUrl = new URL('../src/lib/display.js', import.meta.url).href;
  const script = `import {shortDate} from ${JSON.stringify(moduleUrl)};
    console.log(JSON.stringify(JSON.parse(process.argv[1]).map(shortDate)));`;
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script, JSON.stringify(values)], {
    env: {...process.env, TZ: 'America/New_York'}, encoding: 'utf8',
  }));
}

test('CRM calendar dates keep their saved day in America/New_York, including DST dates', () => {
  assert.deepEqual(datesInNewYork(['2026-12-09', '2027-12-09', '2026-03-08', '2026-11-01', '2028-02-29']),
    ['Dec 9', 'Dec 9', 'Mar 8', 'Nov 1', 'Feb 29']);
});

test('actual timestamps still display their local day in America/New_York', () => {
  assert.deepEqual(datesInNewYork(['2026-12-09T00:00:00Z', '2026-12-09T05:00:00Z', '2026-12-09T00:00:00-05:00']),
    ['Dec 8', 'Dec 9', 'Dec 9']);
});

test('empty, malformed and impossible calendar dates do not display a different day', () => {
  assert.deepEqual(datesInNewYork(['', null, 'invalid', '2026-02-29', '2026-13-09', '2026-12-00']),
    ['—', '—', '—', '—', '—', '—']);
});
