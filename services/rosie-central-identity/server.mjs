import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { nativeOperatorService } from './native-operator-service.mjs';
import {isExactSitePath} from './exact-site.mjs';
import {isPublicBrandPath} from './exact-rebuild-brand/public-brand.mjs';
import {gmailCallbackPath,gmailConnectPath} from './customer-enrollment/gmail-connection.mjs';
import {acceptedBrowserHost} from './native-host-config.mjs';
import {isPersonalGooglePath} from './exact-google-personal/google.mjs';
import {isCoreMcpPath} from './core-mcp/index.mjs';
import {isCctasPath} from './cctas/http.mjs';

const browserPaths = new Set([
  '/', '/dashboard', '/admin', '/login', '/signup', '/account', '/setup-mfa', '/two-factor',
  '/verify-email', '/forgot-password', '/reset-password', '/consent',
  '/link/approve', '/connect/directd/google',
]);
const rebuiltBrowserPages = new Map([
  ['/native/operations','/dashboard'], ['/native/operations/preview','/'],
  ['/native/customer/home','/customer/home'], ['/native/customer/updates','/customer/home?view=updates'],
  ['/native/customer/guide','/customer/home?view=help'], ['/native/admin','/admin'],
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
  const origin=acceptedBrowserHost(env,request.headers.host);
  const health=readOnly && ['/health','/native/health'].includes(request.url);
  if((origin===null && !health) || !request.url?.startsWith('/') || request.url.startsWith('//') || request.url.includes('\\')) {
    response.writeHead(421);
    response.end();
    return;
  }

  if (env.ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED === 'true' && readOnly &&
      rebuiltBrowserPages.has(path) && (request.headers.accept || '').split(',').some(type=>type.trim().split(';')[0] === 'text/html')) {
    response.writeHead(302,{Location:rebuiltBrowserPages.get(path)});
    response.end();
    return;
  }
  const serveRecoveredCore = env.ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED === 'true' &&
    (isExactSitePath(path) || isPublicBrandPath(path) || path.startsWith('/core-brand-assets/'));
  if (serveRecoveredCore && readOnly && (request.url || '/').split('?')[0] !== path && !path.startsWith('//')) {
    response.writeHead(308,{Location:path + new URL(request.url,'http://localhost').search});
    response.end();
    return;
  }
  if (path === '/native' || path.startsWith('/native/') || path === gmailConnectPath || path === gmailCallbackPath || isPersonalGooglePath(path) ||
      isCoreMcpPath(path) || isCctasPath(path) || serveRecoveredCore) {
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
