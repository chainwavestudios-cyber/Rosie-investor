import { customerPortalPaths, escapeCustomerText } from './customer-portal.mjs';

const headers = {
  'cache-control': 'private, no-store',
  'content-security-policy': "default-src 'none'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};
const deny = (status, error) => Response.json({ ok: false, error }, { status, headers });

// Bound tenant and seat are supplied by the native IAM handler. Recheck the
// caller's live seat in the same database snapshot as the aggregates.
const seatCounts = `
  SELECT count(*) FILTER (WHERE s.revoked_at IS NULL AND s.expires_at > now()) AS active,
         count(*) FILTER (WHERE s.revoked_at IS NOT NULL) AS revoked,
         count(*) FILTER (WHERE s.revoked_at IS NULL AND s.expires_at <= now()) AS expired
    FROM public.native_core_customer_staging_access AS s
   WHERE s.tenant_id = $1
   HAVING EXISTS (
     SELECT 1 FROM public.native_core_customer_staging_access AS caller
      WHERE caller.tenant_id = $1 AND caller.seat_id = $2 AND caller.subject = $3
        AND caller.revoked_at IS NULL AND caller.expires_at > now()
   )`;

function readCount(value) {
  const string = String(value);
  if (!/^\d{1,19}$/.test(string)) throw new Error('invalid_seat_count');
  return BigInt(string).toLocaleString('en-US');
}

export async function renderAdminDashboard({ pool, access, actor }) {
  if (actor?.grant !== 'administrator' || actor.active !== true || actor.environment !== 'staging' ||
      !actor.subject || !access?.tenant_id || !access.seat_id) {
    return deny(403, 'native_core_administrator_required');
  }
  try {
    const { rows } = await pool.query(seatCounts, [access.tenant_id, access.seat_id, actor.subject]);
    if (rows.length === 0) return deny(403, 'native_core_customer_grant_required');
    if (rows.length !== 1) throw new Error('invalid_seat_readback');
    const counts = rows[0];
    const metrics = ['active', 'revoked', 'expired'].map(key => {
      const label = key[0].toUpperCase() + key.slice(1);
      return `<div><dt>${label}</dt><dd>${readCount(counts[key])}</dd></div>`;
    }).join('');
    const home = customerPortalPaths.home;
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Administration · Rosie Core</title><link rel="stylesheet" href="${customerPortalPaths.styles}"></head>
      <body><a class="skip" href="#main">Skip to content</a><header><div class="bar">
      <a class="brand" href="${home}">Rosie Core</a><nav aria-label="Workspace"><a href="${home}">Home</a>
      <a href="/native/customer/updates">Updates</a><a href="/native/admin" aria-current="page">Administration</a></nav>
      <a class="session" href="/native/login">Session and sign-out</a></div></header><main id="main">
      <p class="workspace">${escapeCustomerText(access.tenant_name)} <span aria-hidden="true">/</span> ${escapeCustomerText(access.workspace_name)}</p>
      <h1>Administration</h1><p class="seat">Administrator seat · Staging</p>
      <section class="panel"><h2>Organization seats</h2>
      <p>Current seat grants across workspaces in ${escapeCustomerText(access.tenant_name)}.</p>
      <dl>${metrics}</dl></section></main></body></html>`;
    return new Response(html, { headers: { ...headers, 'content-type': 'text/html; charset=utf-8' } });
  } catch {
    return deny(503, 'native_core_seat_readback_unavailable');
  }
}
