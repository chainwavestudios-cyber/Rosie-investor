const protectedDirectory = `
  WITH authorized AS (
    SELECT 1
    FROM public.session s
    JOIN public."user" u ON u.id = s."userId"
    JOIN public.native_core_operator_grants g ON g.subject = u.id
    JOIN public.native_core_mfa_sessions m ON m.session_id = s.id AND m.subject = u.id
    JOIN public.native_core_customer_staging_access a ON a.subject = u.id
    WHERE s.id = $1 AND u.id = $2 AND s."expiresAt" > now() AND u."emailVerified"
      AND u.banned IS NOT TRUE AND u."twoFactorEnabled"
      AND g.organization = 'rosie-core-internal' AND g.role = 'administrator'
      AND g.revoked_at IS NULL AND g.expires_at > now()
      AND a.seat_id = $3 AND a.revoked_at IS NULL AND a.expires_at > now()
      AND NOT EXISTS (
        SELECT FROM public.native_core_customer_staging_access other
        WHERE other.subject = u.id AND other.seat_id <> a.seat_id
          AND other.revoked_at IS NULL AND other.expires_at > now()
      )
  )
  SELECT EXISTS (SELECT FROM authorized) AS allowed, ARRAY (
    SELECT jsonb_build_object(
      'id', u.id, 'email', u.email, 'name', u.name, 'createdAt', u."createdAt",
      'role', COALESCE((
        SELECT g.role FROM public.native_core_operator_grants g
        WHERE g.subject = u.id AND g.organization = 'rosie-core-internal'
          AND g.revoked_at IS NULL AND g.expires_at > now()
      ), 'customer'),
      'status', CASE WHEN u.banned IS TRUE THEN 'suspended'
                     WHEN NOT u."emailVerified" THEN 'pending verification' ELSE 'active' END
    ) FROM public."user" u
    WHERE u.id > $4 AND EXISTS (SELECT FROM authorized)
    ORDER BY u.id LIMIT 51
  ) AS users`;

const headers = {'cache-control':'private, no-store', 'x-content-type-options':'nosniff'};
const reply = (status,data) => Response.json(data,{status,headers});

export async function listCoreUsers(request, {identity, current, origin}) {
  if (request.method !== 'GET') return reply(405,{error:'method_not_allowed'});
  if (!current?.actor) return reply(401,{error:'native_core_session_required'});
  const {actor,access} = current;
  if (actor.grant !== 'administrator' || !actor.mfaReady || actor.organization !== 'rosie-core-internal' || !access?.seat_id ||
      (request.headers.has('origin') && request.headers.get('origin') !== origin) ||
      request.headers.get('sec-fetch-site') === 'cross-site') return reply(403,{error:'core_administrator_required'});
  const url = new URL(request.url);
  const after = url.searchParams.get('after') ?? '';
  if (Array.from(url.searchParams).length > Number(url.searchParams.has('after')) ||
      (after && !/^[A-Za-z0-9_-]{1,128}$/.test(after))) return reply(400,{error:'invalid_directory_cursor'});
  const session = await identity.auth.api.getSession({headers:request.headers,query:{disableCookieCache:true}});
  if (!session?.session?.id || session.user?.id !== actor.subject) return reply(403,{error:'core_administrator_required'});
  const {rows:[page]} = await identity.pool.query(protectedDirectory,[session.session.id, actor.subject, access.seat_id, after]);
  if (!page?.allowed) return reply(403,{error:'core_administrator_required'});
  const users = page.users.slice(0,50);
  return reply(200,{users:users.map(({id,...user})=>user), nextCursor:page.users.length>50 ? users.at(-1).id : null});
}
