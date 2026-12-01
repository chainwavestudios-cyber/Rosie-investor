import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { loadCustomerAnnouncements, renderCustomerAnnouncements } from '../customer-announcements.mjs';

test('the loader binds the authorized tenant and deduplicates recognized server-granted products', async () => {
  const calls = [];
  const pool = { query: async (sql, params) => { calls.push({ sql, params }); return { rows: [] }; } };
  await loadCustomerAnnouncements(pool, 'tenant-A', new Set(['war-room', 'warroom', 'unknown', 'all', { key: 'bob' }]));
  await loadCustomerAnnouncements(pool, 'tenant-B', undefined);
  await loadCustomerAnnouncements(pool, 'tenant-B', 'directd');
  await assert.rejects(loadCustomerAnnouncements(pool, '', ['directd']), /authorized tenant/);
  assert.deepEqual(calls.map(call => call.params), [
    ['tenant-A', ['all', 'warroom']], ['tenant-B', ['all']], ['tenant-B', ['all']],
  ]);
  assert.match(calls[0].sql, /a\.tenant_id = \$1/);
  assert.match(calls[0].sql, /a\.audience_key = allowed\.audience_key/);
  assert.match(calls[0].sql, /a\.status = 'published'/);
  assert.match(calls[0].sql, /a\.publish_at <= CURRENT_TIMESTAMP/);
  assert.match(calls[0].sql, /ORDER BY item\.publish_at DESC, item\.id DESC\s+LIMIT 12/);
});

test('published text is escaped, multiline content is preserved and rendering is bounded', () => {
  const row = { id: 'id-never-shown', title: `<b>"A&B"</b>`, message: "First line\n<script>doSomething()</script>",
    publish_at: new Date('2025-01-05T16:00:00Z'), subject: 'private-subject' };
  const page = renderCustomerAnnouncements(Array(15).fill(row));
  assert.match(page, /&lt;b&gt;&quot;A&amp;B&quot;&lt;\/b&gt;/);
  assert.match(page, /<p>First line<\/p>\s+<p>&lt;script&gt;/);
  assert.match(page, /<time datetime="2025-01-05T16:00:00.000Z">/);
  assert.equal((page.match(/<article /g) ?? []).length, 12);
  assert.doesNotMatch(page, /private-subject|id-never-shown|<script>/i);
  assert.match(renderCustomerAnnouncements([]), /no published updates for your workspace/);
  assert.throws(() => renderCustomerAnnouncements(null), /rows are required/);
});

// Optional PostgreSQL integration run. Set PGLITE_TEST_MODULE to a local
// @electric-sql/pglite module entry. This uses an in-memory database only.
test('PostgreSQL enforces the migration, filtering, ordering and read-only runtime role',
  { skip: !process.env.PGLITE_TEST_MODULE }, async () => {
    const { PGlite } = await import(pathToFileURL(process.env.PGLITE_TEST_MODULE));
    const migration = await readFile(new URL('../customer-announcements.sql', import.meta.url), 'utf8');
    const seed = await PGlite.create();
    let db;
    try {
      await assert.rejects(seed.exec(migration), /staging_database_required/);
      await seed.exec('ROLLBACK');
      await seed.exec('CREATE DATABASE rosie_cloud_identity');
      const image = await seed.dumpDataDir();
      db = await PGlite.create({ database: 'rosie_cloud_identity', loadDataDir: image });
      await db.exec('CREATE ROLE rosie_iam_runtime');
      await db.exec(migration);
      await db.exec(migration);
      assert.deepEqual(await loadCustomerAnnouncements(db, 'A', []), []);

      const table = 'public.native_core_customer_announcement';
      async function insert(n, tenant, audience, status = 'published', at = '2025-01-10') {
        const id = '00000000-0000-0000-0000-' + String(n).padStart(12, '0');
        await db.query(`INSERT INTO ${table} (id, tenant_id, audience_key, title, message, status, publish_at)
          VALUES ($1,$2,$3,$4,'A sample workspace update',$5,$6)`, [id, tenant, audience, 'Update ' + n, status, at]);
      }
      for (let n = 1; n <= 13; n++) await insert(n, 'A', 'all');
      await insert(14, 'A', 'directd');
      await insert(15, 'A', 'directd');
      await insert(16, 'B', 'all');
      await insert(17, 'A', 'all', 'archived');
      await insert(18, 'A', 'directd', 'draft');
      await insert(19, 'A', 'all', 'published', '2200-01-10');
      await insert(20, 'A', 'bob');
      await insert(21, 'B', 'directd');
      await db.exec('SET ROLE rosie_iam_runtime');

      const rows = await loadCustomerAnnouncements(db, 'A', ['directd']);
      assert.deepEqual(rows.map(row => row.title), Array.from({ length: 12 }, (_, i) => 'Update ' + (15 - i)));
      assert.deepEqual(Object.keys(rows[0]).sort(), ['id', 'message', 'publish_at', 'title']);
      assert.equal((await loadCustomerAnnouncements(db, 'A', []))[0].title, 'Update 13');
      assert.deepEqual((await loadCustomerAnnouncements(db, 'B', [])).map(row => row.title), ['Update 16']);
      assert.deepEqual(await loadCustomerAnnouncements(db, 'C', ['directd']), []);
      await assert.rejects(insert(22, 'A', 'all'), /permission denied/);
      await assert.rejects(db.exec(`UPDATE ${table} SET status = 'draft'`), /permission denied/);
      await assert.rejects(db.exec(`DELETE FROM ${table}`), /permission denied/);
    } finally {
      if (db) await db.close();
      await seed.close();
    }
  });
