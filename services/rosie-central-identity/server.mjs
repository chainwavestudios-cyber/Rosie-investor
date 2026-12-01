import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { nativeOperatorService } from './native-operator-service.mjs';
import {isExactSitePath} from './exact-site.mjs';

const browserPaths = new Set([
  '/', '/dashboard', '/admin', '/login', '/signup', '/account', '/setup-mfa', '/two-factor',
  '/verify-email', '/forgot-password', '/reset-password', '/consent',
  '/link/approve', '/connect/directd/google',
]);

export function createIdentityServer(env = process.env) {
  let nativeOperator;
  try {
    nativeOperator = nativeOperatorService(env);
  } catch {
    console.error('native_operator_startup_unavailable');
  }
  return http.createServer(async (request, response) => {
  const path = (request.url || '/').split('?')[0].replace(/\/+$/, '') || '/';
  const readOnly = request.method === 'GET' || request.method === 'HEAD';

  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('X-Content-Type-Options', 'nosniff');

  const serveRecoveredCore = env.ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED === 'true' && isExactSitePath(path);
  if (serveRecoveredCore && readOnly && (request.url || '/').split('?')[0] !== path && !path.startsWith('//')) {
    response.writeHead(308,{Location:path + new URL(request.url,'http://localhost').search});
    response.end();
    return;
  }
  if (path === '/native' || path.startsWith('/native/') || serveRecoveredCore) {
    if (nativeOperator) {
      await nativeOperator(request, response);
      return;
    }
    response.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ ok: false, error: 'native_operator_identity_unavailable' }));
    return;
  }

  if (readOnly && browserPaths.has(path)) {
    const destination = path === '/dashboard' || path === '/admin' ? '/native/operations' : '/native/login';
    response.writeHead(302, { Location: destination });
    response.end();
    return;
  }

  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (readOnly && path === '/health') {
    response.writeHead(200);
    response.end(JSON.stringify({ ok: true, mode: 'native-staging' }));
    return;
  }

  response.writeHead(410);
  response.end(JSON.stringify({
    error: 'retired_identity_service',
    signIn: '/native/login',
  }));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 10000);
  createIdentityServer().listen(port, '0.0.0.0', () => {
    console.log('[identity] staging listener ready');
  });
}
