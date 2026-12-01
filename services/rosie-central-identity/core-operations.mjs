import {readFile} from 'node:fs/promises';
import {loadOperationsData} from './operations-data/read-model.mjs';

const root = '/native/operations';
const adminPaths = new Set([root, root + '/dashboard.js', root + '/data']);
const previewPaths = new Set([root + '/preview', root + '/preview.js', root + '/preview-data']);
const assets = new Map([
  [root, ['index.html', 'text/html']],
  [root + '/preview', ['preview.html', 'text/html']],
  [root + '/dashboard.js', ['dashboard.js', 'text/javascript']],
  [root + '/preview.js', ['preview.js', 'text/javascript']],
  [root + '/dashboard.css', ['dashboard.css', 'text/css']],
]);
const headers = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};

export function isOperationsPath(path) {
  return adminPaths.has(path) || previewPaths.has(path) || path === root + '/dashboard.css';
}

export function operationsAccessError(path, status) {
  if (path !== root && path !== root + '/preview') {
    return Response.json({error: status === 401 ? 'native_core_session_required' : 'operations_access_required'}, {status, headers});
  }
  const message = status === 401 ? 'Sign in with your enrolled Rosie Core account.' :
    'This workspace does not have access to this page.';
  const preview = path === root && status === 403 ?
    '<p><a href="/native/operations/preview">Open the Core architecture preview</a></p>' : '';
  const html = '<!doctype html><html lang="en"><meta charset="utf-8"><title>Rosie Core access</title><main><h1>Rosie Core</h1><p>' +
    message + '</p>' + preview + '<a href="/native/login">Staging sign-in</a></main></html>';
  return new Response(html, {status, headers: {...headers, 'content-type': 'text/html; charset=utf-8'}});
}

// Called only after native IAM checks the current MFA session and tenant seat.
// The preview and its bundle never reuse the administrator readback.
export async function operationsRoute(path, actor, pool) {
  if (!actor?.active || actor.environment !== 'staging' || actor.mfaReady !== true ||
      !['administrator','tester'].includes(actor.grant)) return operationsAccessError(path, 401);
  if (adminPaths.has(path) && actor.grant !== 'administrator') return operationsAccessError(path, 403);
  if (path === root + '/preview-data') return Response.json({accessMode:'preview'}, {headers});
  if (path === root + '/data') return Response.json(await loadOperationsData(pool, actor), {headers});
  const asset = assets.get(path);
  if (!asset) return Response.json({error:'route_not_found'}, {status:404, headers});
  const [name,type] = asset;
  const content = await readFile(new URL('./operations-assets/' + name, import.meta.url));
  return new Response(content, {headers: {...headers, 'content-type':type + '; charset=utf-8'}});
}
