import {hasWarRoomSeat} from '../core/customer-routes.mjs';

const headers = {
  'cache-control': 'private, no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};

// Core's published coreCustomerHome contract, 08d9653363dbdc4320eceafb3a3d4736b72a9892.
// The cookie-bound actor and seat come only from the host. Recheck both in the
// same PostgreSQL snapshot as the announcements returned to this subject.
const customerRead = `
  WITH active_seats AS (
    SELECT s.tenant_id, s.workspace_id, s.seat_id, count(*) OVER () AS seat_count
    FROM public.native_core_customer_staging_access s
    JOIN public.native_core_operator_grants g ON g.subject = s.subject
    WHERE s.subject = $1 AND g.organization = $2 AND g.role = $3
      AND g.revoked_at IS NULL AND g.expires_at > now()
      AND s.revoked_at IS NULL AND s.expires_at > now()
  )
  SELECT s.tenant_id, s.workspace_id, s.seat_id,
         COALESCE((
           SELECT jsonb_agg(jsonb_build_object('id', n.id, 'title', n.title, 'message', n.message)
                           ORDER BY n.publish_at DESC, n.id DESC)
           FROM (
             SELECT a.id, a.title, a.message, a.publish_at
             FROM public.native_core_customer_announcement a
             WHERE a.tenant_id = s.tenant_id AND a.audience_key = 'all'
               AND a.status = 'published' AND a.publish_at <= now()
             ORDER BY a.publish_at DESC, a.id DESC LIMIT 10
           ) AS n
         ), '[]'::jsonb) AS news
  FROM active_seats s
  WHERE s.seat_count = 1 AND s.tenant_id = $4 AND s.workspace_id = $5 AND s.seat_id = $6`;

export async function handleExactCustomerHome({request, origin, actor, access, pool}) {
  const json = (body, status) => Response.json(body, {status, headers});
  if (request.method !== 'POST') return json({error: 'method_not_allowed'}, 405);
  const sentOrigin = request.headers.get('origin');
  if (new URL(request.url).origin !== origin || (sentOrigin && sentOrigin !== origin)) {
    return json({error: 'invalid_origin'}, 403);
  }
  if (!actor?.active || !actor.mfaReady || actor.environment !== 'staging' ||
      actor.organization !== 'rosie-core-internal' || !['tester', 'administrator'].includes(actor.grant) ||
      !actor.subject || !access?.tenant_id || !access.workspace_id || !access.seat_id) {
    return json({error: 'verified_core_identity_required'}, 403);
  }

  try {
    const {rows} = await pool.query(customerRead, [actor.subject, actor.organization, actor.grant,
      access.tenant_id, access.workspace_id, access.seat_id]);
    if (rows.length !== 1) return json({error: 'verified_core_identity_required'}, 403);
    const current = rows[0];
    const products = hasWarRoomSeat(current) ? [{key: 'warroom', name: 'War Room', state: 'registered'}] : [];
    // The native QA seat verifies War Room only. The legacy product membership
    // and per-customer Direct D/billing/wallet authorities have no native binding.
    return json({products, productsPartial: true, directDConnected: false,
      billing: [], availableCredits: null, news: current.news}, 200);
  } catch {
    return json({error: 'customer_home_unavailable'}, 503);
  }
}
