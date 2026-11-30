import { createWarRoomCommandHandler } from './warroom-command/http.mjs';
import { normalizeMission, previewMission, reject } from './warroom-command/mission.mjs';
import { missionTemplates } from './warroom-command/templates.mjs';

const customerHome = '/native/customer/home';
const warRoom = '/native/war-room';
export const isNativeCoreApplicationPath = path => path === customerHome || path === warRoom || path.startsWith(`${warRoom}/`);
const headers = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'" };
const deny = (status, error) => Response.json({ ok: false, error }, { status, headers });
const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// The issuer, verified MFA and current tester grant stay in native Core IAM.
// Tenant and seat scope is re-read from Core on every application request.
export function createNativeCoreApplication({ identity, commandPool, origin }) {
  async function resolveAccess(request) {
    const actor = await identity.getOperator(request);
    if (!actor?.active || actor.environment !== 'staging') return null;
    const { rows } = await identity.pool.query(`
      SELECT tenant_id, tenant_name, workspace_id, workspace_name, seat_id
      FROM native_core_customer_staging_access
      WHERE subject = $1 AND revoked_at IS NULL AND expires_at > now()
      ORDER BY tenant_name, workspace_name LIMIT 2`, [actor.subject]);
    return { actor, access: rows.length === 1 ? rows[0] : null };
  }

  return async function nativeCoreApplication(request) {
    const url = new URL(request.url);
    if (url.origin !== origin) return deny(403, 'native_origin_required');
    if (request.method !== 'GET' && !(request.method === 'POST' && url.pathname === `${warRoom}/command`)) {
      return deny(405, 'core_staging_read_only');
    }
    try {
      const current = await resolveAccess(request);
      if (!current) return deny(401, 'native_core_session_required');
      if (!current.access) return deny(403, 'native_core_customer_grant_required');
      const { actor, access } = current;
      if (url.pathname === customerHome) {
        const content = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rosie Core · Customer Home</title><main><h1>Customer Home</h1><p>Staging QA workspace</p><h2>${escapeHtml(access.tenant_name)}</h2><h3>War Room</h3><p>${escapeHtml(access.workspace_name)} · Tester seat</p><a href="${warRoom}">Open War Room</a><p><a href="/native/login">Core session and sign-out</a></p></main></html>`;
        return new Response(content, { headers: { ...headers, 'content-type': 'text/html; charset=utf-8' } });
      }
      const operator = { ...actor, organization: access.tenant_id, targets: ['war-room'], templates: ['scoped-engineering'], canCommand: false };
      const console = createWarRoomCommandHandler({ origin, prefix: warRoom, resolveOperator: async () => operator,
        service: {
          async command(grant, command) {
            if (command.action !== 'preview') reject(403, 'scramble_release_and_runner_grants_required');
            const plan = normalizeMission(command.mission, grant);
            return { outcome: 'plan_preview', ...previewMission({ request: plan, catalog: missionTemplates }) };
          },
          async dashboard(_operator, id) {
            const result = await commandPool?.query(`SELECT id FROM warroom_command.mission
              WHERE organization = $1 AND ($2::uuid IS NULL OR id = $2) LIMIT 1`, [access.tenant_id, id ?? null]);
            // Current mission details need canonical ticket readback. A local row alone is not execution evidence.
            return { missions: [], roster: null, templates: operator.templates, targets: operator.targets, canPreview: true, operatingMode: 'unverified',
              workspace: access.workspace_name, seatId: access.seat_id, missionReadbackPending: !result || result.rowCount > 0 };
          },
        },
      });
      return console(request);
    } catch {
      return deny(503, 'native_core_readback_unavailable');
    }
  };
}
