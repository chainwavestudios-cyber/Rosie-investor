import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const HOP_HEADERS = new Set(['connection','keep-alive','proxy-authenticate','proxy-authorization','te','trailer','transfer-encoding','upgrade']);
function cleanHeaders(input) {
  const connection = String(input.connection || '').split(',').map(x => x.trim().toLowerCase());
  return Object.fromEntries(Object.entries(input).filter(([key]) => !HOP_HEADERS.has(key.toLowerCase()) && !connection.includes(key.toLowerCase())));
}
function fail(res, status = 503, error = 'native_app_unavailable') {
  if (res.destroyed) return;
  if (res.headersSent) { res.destroy(); return; }
  res.writeHead(status, {'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'});
  res.end(JSON.stringify({error}));
}

// Only HTTP is proxied. The relay retains sole ownership of every upgrade event.
// The upstream native server still checks Host, Core, CSRF, tenancy and body size.
export function createNativeHttpProxy({port, healthPath = '/insureiq-health', requestTimeoutMs = 30000}) {
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid private native port');
  if (!/^\/[a-z][a-z0-9-]*$/.test(healthPath) || ['/health','/media','/api','/auth'].includes(healthPath)) throw Error('Invalid native health path');
  return function proxyNativeHttp(req, res) {
    let pathname;
    try { pathname = new URL(req.url, 'http://local.invalid').pathname; }
    catch { fail(res, 400, 'invalid_request_target'); return; }
    // Preserve the old relay HTTP denial for media and health aliases/queries.
    if (['/health','/media'].includes(pathname)) { res.writeHead(404); res.end('Not found'); return; }
    if (!req.url.startsWith('/') || req.url.startsWith('//') || req.url.includes('\\')) { fail(res, 400, 'invalid_request_target'); return; }
    const requestPath = pathname === healthPath ? '/health' : req.url;
    const headers = cleanHeaders(req.headers);
    // Loopback forwarding never manufactures authority or an external target.
    const upstream = http.request({hostname:'127.0.0.1', port, method:req.method, path:requestPath, headers}, response => {
      res.writeHead(response.statusCode || 502, cleanHeaders(response.headers));
      response.on('error', () => fail(res));
      response.pipe(res);
    });
    const timeout = setTimeout(() => upstream.destroy(Error('native_timeout')), requestTimeoutMs);
    timeout.unref();
    const cleanup = () => clearTimeout(timeout);
    upstream.once('error', () => { cleanup(); fail(res); });
    res.once('finish', cleanup);
    req.once('aborted', () => upstream.destroy());
    req.once('error', () => upstream.destroy());
    res.once('close', () => { cleanup(); if (!res.writableEnded) upstream.destroy(); });
    req.pipe(upstream);
  };
}

// Feature-off behavior matches the original relay, including unknown-path 404s.
export function startNativeHost({env = process.env, spawnChild = spawn, log = console} = {}) {
  const notFound = (_req, res) => { res.writeHead(404); res.end('Not found'); };
  if (env.INSUREIQ_NATIVE_ENABLED !== 'true') return {handle:notFound, close(){}, enabled:false};
  let port, handler;
  try {
    port = Number(env.INSUREIQ_NATIVE_PORT || 3101);
    if (port === Number(env.PORT || 10000)) throw Error('Native port conflicts with relay');
    handler = createNativeHttpProxy({port, healthPath:env.INSUREIQ_NATIVE_HEALTH_PATH || '/insureiq-health'});
  } catch {
    log.error(JSON.stringify({event:'insure_native_host_configuration_invalid'}));
    return {handle:(req,res)=>['/health','/media'].includes(String(req.url).split('?')[0])?notFound(req,res):fail(res), close(){}, enabled:true};
  }
  const appRoot = new URL('../insureiq-native/', import.meta.url);
  // The product process does not receive relay/Twilio/Deepgram credentials.
  const keys = ['PATH','NODE_ENV','TMPDIR','TZ','DATABASE_URL','CORE_APP_SECRET','PUBLIC_ORIGIN','CORE_ORIGIN',
    'INSUREIQ_DB_HOST','INSUREIQ_NEON_PROJECT','INSUREIQ_NEON_BRANCH','INSUREIQ_NEON_ENDPOINT','INSUREIQ_ENVIRONMENT','RENDER_GIT_COMMIT'];
  const childEnv = Object.fromEntries(keys.filter(key => env[key] !== undefined).map(key => [key, env[key]]));
  childEnv.PORT = String(port);
  childEnv.INSUREIQ_BIND_HOST = '127.0.0.1';
  let child = null, stopped = false, timer = null, failures = 0;
  function launch() {
    if (stopped) return;
    try {
      child = spawnChild(process.execPath, ['server/index.mjs'], {cwd:fileURLToPath(appRoot),env:childEnv,stdio:['ignore','inherit','inherit']});
    } catch { retry(); return; }
    let settled = false;
    const stoppedChild = () => { if (settled) return; settled = true; child = null; retry(); };
    child.once('error', stoppedChild);
    child.once('exit', stoppedChild);
  }
  function retry() {
    if (stopped) return;
    failures++;
    log.error(JSON.stringify({event:'insure_native_child_unavailable',retry:failures}));
    if (failures > 3) return;
    timer = setTimeout(launch, 1000 * 2 ** failures);
    timer.unref();
  }
  const signalHandlers = new Map();
  function close() {
    stopped = true; clearTimeout(timer); child?.kill('SIGTERM');
    process.removeListener('exit', close);
    for (const [signal, handler] of signalHandlers) process.removeListener(signal, handler);
  }
  process.once('exit', close);
  // Preserve the relay's normal termination semantics while forwarding signals.
  for (const signal of ['SIGTERM','SIGINT']) {
    const handler = () => { close(); process.kill(process.pid, signal); };
    signalHandlers.set(signal, handler); process.once(signal, handler);
  }
  launch();
  return {handle:handler, close, enabled:true};
}
