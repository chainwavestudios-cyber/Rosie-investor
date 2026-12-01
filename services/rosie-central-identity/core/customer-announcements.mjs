// Recovered from chainwavestudios-cyber/rosie-core-platform at
// d81d7f207612943cf15a8807515986cff758ccae, CoreCustomerAnnouncement.jsonc
// (55aff759b1976f45de71de83c29536e5dcab9f66) and coreCustomerHome/entry.ts
// (28da6bfdab814cd07de13f9a59f2d18d7d861ee2).
import { canonicalCustomerProductKey, customerPortalPaths } from './customer-portal.mjs';

const feedQuery = `
  SELECT item.id, item.title, item.message, item.publish_at
  FROM unnest($2::text[]) AS allowed(audience_key)
  CROSS JOIN LATERAL (
    SELECT a.id, a.title, a.message, a.publish_at
    FROM public.native_core_customer_announcement AS a
    WHERE a.tenant_id = $1
      AND a.audience_key = allowed.audience_key
      AND a.status = 'published'
      AND a.publish_at <= CURRENT_TIMESTAMP
    ORDER BY a.publish_at DESC, a.id DESC
    LIMIT 10
  ) AS item
  ORDER BY item.publish_at DESC, item.id DESC
  LIMIT 12`;

// Pass the tenant from the current seat and only keys with a verified enabled
// grant. Neither argument is a request parameter. An absent product list gives
// access only to announcements for the tenant-wide audience.
export async function loadCustomerAnnouncements(pool, tenantId, enabledProductKeys) {
  if (typeof tenantId !== 'string' || !tenantId.trim()) throw new TypeError('An authorized tenant is required');
  const audiences = new Set(['all']);
  if (Array.isArray(enabledProductKeys) || enabledProductKeys instanceof Set) {
    for (const value of enabledProductKeys) {
      const key = canonicalCustomerProductKey(value);
      if (key) audiences.add(key);
    }
  }
  const result = await pool.query(feedQuery, [tenantId, [...audiences]]);
  return result.rows;
}

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function escapeText(text, maximumCharacters) {
  if (typeof text !== 'string') throw new TypeError('Invalid announcement text');
  // PostgreSQL char_length counts Unicode code points.
  const bounded = [...text.slice(0, maximumCharacters * 2)].slice(0, maximumCharacters).join('');
  return bounded.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC',
});

function renderAnnouncement(row) {
  const date = new Date(row.publish_at);
  const title = escapeText(row.title, 150);
  const paragraphs = escapeText(row.message, 3500).split(/\r\n|[\r\n]/).filter(Boolean);
  return `<article class="panel"><h2>${title}</h2>
    <p><time datetime="${date.toISOString()}">${dateFormat.format(date)} UTC</time></p>
    ${paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join('\n')}</article>`;
}

export function renderCustomerAnnouncements(rows) {
  if (!Array.isArray(rows)) throw new TypeError('Announcement rows are required');
  const content = rows.length
    ? rows.slice(0, 12).map(renderAnnouncement).join('\n')
    : '<p class="panel">There are no published updates for your workspace yet.</p>';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Workspace updates · Rosie Core</title><link rel="stylesheet" href="${customerPortalPaths.styles}"></head>
    <body><a class="skip" href="#main">Skip to content</a><header><div class="bar"><a class="brand" href="${customerPortalPaths.home}">Rosie Core</a>
    <nav aria-label="Workspace"><a href="${customerPortalPaths.home}">Customer Home</a><a href="/native/customer/updates" aria-current="page">Updates</a>
    <a href="/native/customer/guide">Guide</a></nav><a class="session" href="/native/login">Session and sign-out</a></div></header>
    <main id="main"><h1>Workspace updates</h1>${content}</main></body></html>`;
}
