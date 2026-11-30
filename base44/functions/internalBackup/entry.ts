/**
 * internalBackup — the gateway the backup tool pages records through.
 *
 * POST only. Body: { entity, cursor?, limit?, session? } for records, or
 * { action: 'platform' } for the app facts and the configured secret names.
 *
 * Authorization is the session this app already issues (the coach portal's
 * userId + token) or the signed-in platform user, whose own access rules then
 * scope the read. No new roles and no admin requirement. Secret values are
 * never read or returned; password and token fields are blanked on export.
 */
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { BACKUP_ENTITY_ALLOWLIST } from '../../shared/backupEntityAllowlist.ts';

const PAGE_DEFAULT = 500;
const PAGE_MAX = 1000;
const NO_STORE = { 'Cache-Control': 'no-store' };

const json = (body: any, status = 200) => Response.json(body, { status, headers: NO_STORE });

const SENSITIVE_FIELD = /(password|sessiontoken|setuptoken|voiceprint|apikey|apisecret|privatekey|clientsecret|accesstoken|refreshtoken)/i;

function redact(records: any[]) {
  const blanked = new Set<string>();
  const clean = records.map((record: any) => {
    const copy: any = {};
    for (const [key, value] of Object.entries(record || {})) {
      if (SENSITIVE_FIELD.test(key)) {
        blanked.add(key);
        copy[key] = '[redacted on export]';
      } else {
        copy[key] = value;
      }
    }
    return copy;
  });
  return { clean, blanked: [...blanked].sort() };
}

async function internalSessionUser(base44: any, session: any) {
  const userId = String(session?.userId || session?.id || '').trim();
  const token = String(session?.token || session?.sessionToken || '').trim();
  if (!userId || !token) return null;
  try {
    const user = await base44.asServiceRole.entities.DebtCoachUser.get(userId);
    if (!user || user.isActive === false) return null;
    if (String(user.sessionToken || '') !== token) return null;
    return user;
  } catch {
    return null;
  }
}

export default async function (req: Request): Promise<Response> {
  if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405);

  const base44 = createClientFromRequest(req);
  const body = await req.json().catch(() => ({}));

  if (body?.action === 'platform') {
    let secretNames: string[] = [];
    try {
      secretNames = Object.keys(Deno.env.toObject()).sort();
    } catch {
      secretNames = [];
    }
    return json({
      ok: true,
      app: {
        id: Deno.env.get('BASE44_APP_ID') || '',
        name: '',
        url: req.headers.get('X-Base44-App-Url') || '',
      },
      secret_names: secretNames,
      note: 'Names only. Values are never read by this endpoint.',
    });
  }

  let scope = '';
  let reader: any = null;

  const internalUser = await internalSessionUser(base44, body?.session);
  if (internalUser) {
    scope = 'internal';
    reader = base44.asServiceRole;
  } else {
    try {
      const me = await base44.auth.me();
      if (me?.id) {
        scope = 'user';
        reader = base44;
      }
    } catch {
      /* not signed in */
    }
  }

  if (!reader) {
    return json({ ok: false, error: 'Not authorized. Sign in to export records.' }, 401);
  }

  const entity = String(body?.entity || '').trim();
  if (!BACKUP_ENTITY_ALLOWLIST.includes(entity)) {
    return json({ ok: false, error: `Unknown entity: ${entity || '(none)'}` }, 400);
  }

  const limit = Math.min(Math.max(Number(body?.limit) || PAGE_DEFAULT, 1), PAGE_MAX);
  const cursor = body?.cursor ? String(body.cursor) : undefined;

  const api = reader.entities[entity];
  let page: any = null;
  try {
    page = await api.list({ limit, ...(cursor ? { cursor } : {}) });
  } catch (error: any) {
    const status = Number(error?.response?.status || error?.status || 0);
    if (status === 401 || status === 403) {
      return json({ ok: false, error: `Not authorized to read ${entity}` }, status);
    }
    return json({ ok: false, error: String(error?.message || error) }, 502);
  }

  const raw = Array.isArray(page) ? page : (page?.items || []);
  const { clean, blanked } = redact(raw);
  const nextCursor = page?.next_cursor || null;
  const hasMore = Array.isArray(page) ? raw.length >= limit : !!page?.has_more;

  let total: number | null = null;
  try {
    const counted = await api.count({});
    if (typeof counted === 'number') total = counted;
  } catch {
    total = null;
  }

  return json({
    ok: true,
    entity,
    scope,
    total: total === null ? undefined : total,
    exported: clean.length,
    truncated: false,
    has_more: hasMore,
    next_cursor: nextCursor,
    redacted_fields: blanked,
    records: clean,
  });
}