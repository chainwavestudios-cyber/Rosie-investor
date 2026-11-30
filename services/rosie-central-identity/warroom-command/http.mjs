import { readFileSync } from 'node:fs';
import { validId } from './identifiers.mjs';
import { key, reject, uuid } from './mission.mjs';

const headers = {
  'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
};
const actions = new Set(['preview', 'scramble', 'sync', 'suspend', 'resume', 'cancel', 'replan']);
const assets = new Map([
  ['', ['console.html', 'text/html; charset=utf-8']],
  ['/console.js', ['console.js', 'text/javascript; charset=utf-8']],
  ['/console.css', ['console.css', 'text/css; charset=utf-8']],
].map(([path, [file, type]]) => [path, { type, body: readFileSync(new URL(file, import.meta.url), 'utf8') }]));

async function commandBody(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) reject(415, 'json_required');
  const chunks = [];
  let bytes = 0;
  for await (const part of request.body ?? []) {
    bytes += part.length;
    if (bytes > 16000) reject(413, 'command_too_large');
    chunks.push(part);
  }
  let input;
  try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { reject(400, 'invalid_command'); }
  const { action, id, requestId, revision, mission } = input ?? {};
  const newPlan = action === 'scramble' || action === 'preview';
  const permitted = newPlan ? ['action', 'requestId', 'mission'] :
    ['action', 'id', 'revision', 'requestId', ...(action === 'replan' ? ['mission'] : [])];
  if (!actions.has(action) || !uuid(requestId) || Object.keys(input).some(field => !permitted.includes(field)) ||
      (!newPlan && (!uuid(id) || !Number.isSafeInteger(revision) || revision < 1)) ||
      ((newPlan || action === 'replan') && (!mission || typeof mission !== 'object' || Array.isArray(mission) ||
       Object.keys(mission).some(field => !['objective', 'agentCount', 'targets', 'priority', 'scope', 'criteria', 'template'].includes(field))))) {
    reject(400, 'invalid_command');
  }
  return input;
}

export function createWarRoomCommandHandler({ origin, prefix = '/war-room', resolveOperator, service }) {
  if (new URL(origin).protocol !== 'https:' || new URL(origin).origin !== origin ||
      !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(prefix) || typeof resolveOperator !== 'function' || !service) {
    throw new Error('invalid_warroom_host_configuration');
  }
  const json = (body, status = 200) => Response.json(body, { status, headers });
  return async function warRoomCommand(request) {
    try {
      const url = new URL(request.url);
      const path = url.pathname.slice(prefix.length);
      const read = request.method === 'GET';
      if (!(url.pathname === prefix || url.pathname.startsWith(`${prefix}/`)) ||
          (read && path !== '/state' && !assets.has(path)) || (!read && path !== '/command')) reject(404, 'route_not_found');
      if (!read && request.method !== 'POST') reject(405, 'method_not_allowed');
      if (url.origin !== origin || (!read && request.headers.get('origin') !== origin)) reject(403, 'origin_denied');
      const operator = await resolveOperator(request);
      if (!operator) reject(401, 'native_core_session_required');
      if (operator.active !== true || operator.environment !== 'staging' || !validId(operator.subject) || !validId(operator.organization) ||
          !['administrator', 'tester'].includes(operator.grant) || !Array.isArray(operator.targets) || !operator.targets.every(key) ||
          !Array.isArray(operator.templates) || !operator.templates.every(key)) reject(403, 'warroom_grant_required');
      if (!read) return json(await service.command(operator, await commandBody(request)));
      if (path === '/state') {
        const id = url.searchParams.get('id');
        if (id !== null && !uuid(id)) reject(400, 'invalid_mission_id');
        return json({ ...await service.dashboard(operator, id), canCommand: operator.canCommand === true });
      }
      const asset = assets.get(path);
      const body = path === '' ? asset.body.replaceAll('/war-room/', `${prefix}/`) : asset.body;
      return new Response(body, { headers: { ...headers, 'content-type': asset.type } });
    } catch (error) {
      return error.status >= 400 && error.status < 500
        ? json({ error: error.code }, error.status)
        : json({ error: 'warroom_dependency_unavailable' }, 503);
    }
  };
}
