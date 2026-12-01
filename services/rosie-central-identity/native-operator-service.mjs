import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { createNativeCoreApplication, isNativeCoreApplicationPath } from './native-core-application.mjs';
import { coreSourceRevision } from './core/customer-routes.mjs';
import { Readable } from 'node:stream';
import { createNativeIdentity,createNativeIdentityWithPool, nativeOrigin } from './native-operator-auth.mjs';
import {acceptanceHost,acceptanceReadinessSql,acceptedBrowserHost,assertAcceptanceRuntime,brandedCoreEnabled,brandedCoreOrigin,nativeHostProfile} from './native-host-config.mjs';
import { createNativeRcisConsole } from './native-rcis-console.mjs';
import {renderClientAddress} from './customer-enrollment/peer.mjs';
import {originalGoogleStartPath} from './exact-google-personal/google.mjs';
import {createCoreMcp,isCoreMcpPath} from './core-mcp/index.mjs';
import {cctasHeaders,createCctasHandler,isCctasPath} from './cctas/http.mjs';
import {createCctasStore} from './cctas/store.mjs';

const rolesPath = '/native/roles';
const enrollmentPath = '/native/auth/reset-password';
const authRoutes = new Set(['/native/auth/sign-in/email', '/native/auth/sign-out',
  '/native/auth/two-factor/enable', '/native/auth/two-factor/verify-totp', enrollmentPath]);
const noStore = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
const json = (body, status = 200) => Response.json(body, { status, headers: noStore });
const denied = (status, error) => json({ ok: false, error }, status);

export function nativeOperatorService(env = process.env) {
  const profile=nativeHostProfile(env);
  if(profile===acceptanceHost)assertAcceptanceRuntime(env);
  const origin=profile?.origin??nativeOrigin;
  const enabled = env.ROSIE_NATIVE_CORE_IDENTITY_ENABLED === 'true' && !!profile;
  const identity = enabled ? createNativeIdentity(env) : null;
  const coreEnabled = identity && env.ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED === 'true';
  let commandPool;
  if (coreEnabled && env.ROSIE_NATIVE_COMMAND_DATABASE_URL) {
    try {
      const url = new URL(env.ROSIE_NATIVE_COMMAND_DATABASE_URL);
      if (url.protocol !== 'postgresql:' || url.pathname !== '/rosie_cloud_command' ||
          url.hostname !== env.ROSIE_NATIVE_COMMAND_NEON_HOST || !url.hostname.endsWith('.neon.tech') ||
          !url.username || !url.password || url.search !== '?sslmode=verify-full' || url.hash || url.port) {
        throw new Error('native_command_database_scope_invalid');
      }
      commandPool = new pg.Pool({ connectionString: url.href, max: 3, connectionTimeoutMillis: 5000,
        statement_timeout: 2500, options: '-c default_transaction_read_only=on' });
    } catch {
      console.error('native_core_command_readback_unavailable');
    }
  }
  let operationsPool;
  if (coreEnabled && env.ROSIE_NATIVE_OPERATIONS_DATABASE_URL) {
    try {
      const url = new URL(env.ROSIE_NATIVE_OPERATIONS_DATABASE_URL);
      if (url.protocol !== 'postgresql:' || url.pathname !== '/rosie_core_native_staging' ||
          url.hostname !== env.ROSIE_NATIVE_OPERATIONS_NEON_HOST || !url.hostname.endsWith('.neon.tech') ||
          url.username !== 'rosie_core_ops_reader' || !url.password || url.search !== '?sslmode=verify-full' || url.hash || url.port) {
        throw new Error('native_operations_database_scope_invalid');
      }
      operationsPool = new pg.Pool({connectionString:url.href, max:2, connectionTimeoutMillis:3500,
        statement_timeout:3000, options:'-c default_transaction_read_only=on'});
    } catch {
      console.error('native_core_operations_readback_unavailable');
    }
  }
  let exactPool;
  if (coreEnabled && env.ROSIE_NATIVE_EXACT_DATABASE_URL) {
    try {
      const url = new URL(env.ROSIE_NATIVE_EXACT_DATABASE_URL);
      if (url.protocol !== 'postgresql:' || url.pathname !== '/rosie_core_native_staging' ||
          url.hostname !== env.ROSIE_NATIVE_EXACT_NEON_HOST || !url.hostname.endsWith('.neon.tech') ||
          url.username !== 'rosie_core_exact_reader' || !url.password || url.search !== '?sslmode=verify-full' || url.hash || url.port) {
        throw new Error('invalid_exact_database');
      }
      exactPool = new pg.Pool({connectionString:url.href,max:3,connectionTimeoutMillis:4000,statement_timeout:3000,options:'-c default_transaction_read_only=on'});
    } catch {
      console.error('native_core_exact_database_unavailable');
    }
  }
  let brandPool;
  if (coreEnabled && env.ROSIE_NATIVE_BRAND_DATABASE_URL) {
    const url = new URL(env.ROSIE_NATIVE_BRAND_DATABASE_URL);
    if(url.protocol!=='postgresql:' || url.pathname!=='/rosie_core_native_staging' ||
       url.hostname!==env.ROSIE_NATIVE_EXACT_NEON_HOST || !url.hostname.endsWith('.neon.tech') ||
       url.username!=='rosie_core_brand_publisher' || !url.password || url.search!=='?sslmode=verify-full' || url.hash || url.port)
      throw Error('invalid_brand_publisher_scope');
    brandPool=new pg.Pool({connectionString:url.href,max:2,connectionTimeoutMillis:4000,statement_timeout:6000});
  }
  async function checkApplicationDatabase() {
    if (!exactPool) return false;
    const {rows} = await exactPool.query(`SELECT current_database()='rosie_core_native_staging' AND current_user='rosie_core_exact_reader'
      AND has_table_privilege(current_user,'rosie_core_exact."CoreApplication"','SELECT')
      AND NOT has_schema_privilege(current_user,'rosie_core_entities','USAGE') AS ready`);
    return rows[0]?.ready === true;
  }
  const checkIdentityDatabase = profile===acceptanceHost
    ? async ()=>(await identity.pool.query(acceptanceReadinessSql)).rows[0]?.ready===true : null;
  const rcisKey = profile === acceptanceHost ? undefined : env.ROSIE_NATIVE_RCIS_STAGING_HMAC_KEY;
  let cctas;
  if (profile === acceptanceHost && coreEnabled && brandedCoreEnabled(env) && env.ROSIE_NATIVE_CCTAS_PILOT_ENABLED === 'true') {
    try {
      const url = new URL(env.ROSIE_NATIVE_SWITCHBOARD_DATABASE_URL);
      const keys = {intake:env.ROSIE_CCTAS_INTAKE_KEY,worker:env.ROSIE_CCTAS_WORKER_KEY,guardian:env.ROSIE_CCTAS_GUARDIAN_KEY};
      const worker = env.ROSIE_CCTAS_TRIAGE_AGENT_ID;
      if (url.protocol !== 'postgresql:' || url.hostname !== acceptanceHost.neonHost ||
          url.pathname !== '/rosie_core_native_staging' || url.username !== 'rosie_cctas_runtime' ||
          !url.password || url.search !== '?sslmode=verify-full' || url.hash || url.port ||
          !/^A[0-9]{2,4}$/.test(worker ?? '') || Object.values(keys).some(key => typeof key !== 'string' || key.length < 40) ||
          new Set(Object.values(keys)).size !== 3) throw Error('invalid_cctas_pilot_configuration');
      const pool = new pg.Pool({connectionString:url.href,max:3,connectionTimeoutMillis:4000,statement_timeout:5000});
      cctas = {store:createCctasStore(pool),keys,worker};
    } catch {
      console.error('native_cctas_pilot_configuration_unavailable');
    }
  }
  function forOrigin(origin,identity) {
    const coreApplication=coreEnabled?createNativeCoreApplication({identity,commandPool,operationsPool,exactPool,brandPool,origin,env}):null;
    const coreMcp=origin===brandedCoreOrigin&&exactPool
      ?createCoreMcp({origin,identity,exactPool,secret:env.ROSIE_NATIVE_IDENTITY_SECRET}):null;
    const switchboard = cctas && origin === brandedCoreOrigin
      ? createCctasHandler({origin,resolveOperator:identity.getOperator,...cctas}) : null;
    return createNativeOperatorHandler({identity,origin,rcisKey,coreApplication,coreMcp,switchboard,checkApplicationDatabase,checkIdentityDatabase});
  }
  const provider=forOrigin(origin,identity);
  if(!brandedCoreEnabled(env))return provider;
  const branded=forOrigin(brandedCoreOrigin,createNativeIdentityWithPool(identity.pool,env.ROSIE_NATIVE_IDENTITY_SECRET,brandedCoreOrigin));
  return (incoming,outgoing)=>{
    const selected=acceptedBrowserHost(env,incoming.headers.host);
    if(selected===brandedCoreOrigin)return branded(incoming,outgoing);
    if(selected===acceptanceHost.origin || (incoming.method==='GET' && incoming.url==='/native/health'))return provider(incoming,outgoing);
    outgoing.writeHead(421,noStore);outgoing.end();
  };
}

export function createNativeOperatorHandler({ identity, origin, rcisKey, rcisTransport, coreApplication,coreMcp,switchboard,checkApplicationDatabase,checkIdentityDatabase }) {
  const rcis = identity && typeof rcisKey === 'string' && rcisKey.length >= 40
    ? createNativeRcisConsole({ consoleOrigin: origin, resolveOperator: identity.getOperator,
      key: rcisKey, transport: rcisTransport }) : null;
  async function handle(request) {
    const url = new URL(request.url);
    if (url.origin !== origin) return denied(403, 'native_origin_required');
    if (isCctasPath(url.pathname)) return switchboard ? switchboard(request) : denied(404,'native_route_not_found');
    if (isCoreMcpPath(url.pathname)) return coreMcp ? coreMcp(request) : denied(404, 'native_route_not_found');
    if (url.pathname === '/native/health' && request.method === 'GET') {
      if (!identity) return json({ ok: true, environment: 'staging', operator_login_enabled: false });
      if (checkIdentityDatabase) {
        const iamReady=await checkIdentityDatabase().catch(()=>false);
        const coreReady=await checkApplicationDatabase().catch(()=>false);
        return json({ok:iamReady&&coreReady,environment:'acceptance',operator_login_enabled:iamReady,
          core_source_revision:coreSourceRevision,core_application_database_ready:coreReady}, iamReady&&coreReady?200:503);
      }
      await identity.pool.query('SELECT subject FROM native_core_operator_grants LIMIT 0');
      return json({ ok: true, environment: 'staging', operator_login_enabled: true,
        ...(coreApplication ? {core_source_revision: coreSourceRevision,
          core_application_database_ready:await checkApplicationDatabase?.().catch(()=>false) ?? false} : {}) });
    }
    if (!identity) return denied(503, 'native_operator_login_disabled');
    if (isNativeCoreApplicationPath(url.pathname)) return coreApplication ? coreApplication(request) : denied(503, 'native_core_application_disabled');
    if (url.pathname === rolesPath) return rcis ? rcis(request) : denied(503, 'native_rcis_console_unavailable');
    if (request.method === 'GET' && url.pathname === '/native/login') return loginPage(Boolean(coreApplication));
    if (request.method === 'GET' && url.pathname === '/native/enroll') return enrollmentPage();
    if (request.method === 'GET' && url.pathname === '/native/session') {
      const session = await identity.getOperator(request, { allowMfaSetup: true });
      if (!session) return denied(401, 'native_operator_session_required');
      if (!session.mfaReady) return denied(403, session.enrollmentRequired ? 'native_operator_mfa_setup_required' : 'native_operator_mfa_required');
      const { subject, organization, environment, grant, active } = session;
      return json({ ok: true, subject, organization, environment, grant, active });
    }
    if (request.method !== 'POST' || !authRoutes.has(url.pathname)) return denied(404, 'native_route_not_found');
    if (request.headers.get('origin') !== origin) return denied(403, 'native_origin_required');
    if (url.pathname === enrollmentPath && url.search) return denied(400, 'invalid_native_auth_request');
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
      return denied(415, 'json_required');
    }
    if (url.pathname.endsWith('/two-factor/enable')) {
      const operator = await identity.getOperator(request, { allowMfaSetup: true });
      if (!operator?.enrollmentRequired) return denied(403, 'native_operator_mfa_setup_denied');
    }
    if (url.pathname === '/native/auth/sign-in/email') {
      const body = await request.clone().json();
      if (typeof body.email === 'string' && body.email.trim().toLowerCase() === 'admin') {
        const {rows} = await identity.pool.query(`SELECT u.email FROM public.native_core_login_alias a
          JOIN public."user" u ON u.id=a.subject JOIN public.native_core_operator_grants g ON g.subject=u.id
          WHERE a.alias='admin' AND u."emailVerified" AND u.banned IS NOT TRUE AND u."twoFactorEnabled"
            AND g.organization='rosie-core-internal' AND g.role='administrator' AND g.revoked_at IS NULL AND g.expires_at>now()
            AND (SELECT count(*) FROM public.native_core_customer_staging_access s WHERE s.subject=u.id AND s.revoked_at IS NULL AND s.expires_at>now())=1`);
        if (rows.length !== 1) return denied(401,'native_operator_authentication_failed');
        request = new Request(request,{body:JSON.stringify({...body,email:rows[0].email})});
      }
    }
    const upstream = await identity.auth.handler(request);
    if (!upstream.ok) {
      if (url.pathname === enrollmentPath && upstream.status === 400) return denied(400,'This reset link is invalid or expired. Open your latest reset email.');
      return denied(upstream.status, 'native_operator_authentication_failed');
    }
    const data = await upstream.json();
    const cookies = upstream.headers.getSetCookie();
    const responseHeaders = new Headers(noStore);
    for (const cookie of cookies) responseHeaders.append('set-cookie', cookie);
    if (url.pathname.endsWith('/verify-totp')) {
      const cookieJar = new Map();
      for (const pair of (request.headers.get('cookie') ?? '').split(';')) {
        const n = pair.indexOf('=');
        if (n > 0) cookieJar.set(pair.slice(0, n).trim(), pair.slice(n + 1).trim());
      }
      for (const cookie of cookies) {
        const pair = cookie.split(';', 1)[0];
        const n = pair.indexOf('=');
        if (n > 0) cookieJar.set(pair.slice(0, n), pair.slice(n + 1));
      }
      const verifiedHeaders = new Headers({ cookie: Array.from(cookieJar, pair => pair.join('=')).join('; ') });
      if (!await identity.recordMfa(verifiedHeaders)) return denied(403, 'native_operator_mfa_unavailable');
    }
    if (url.pathname.endsWith('/two-factor/enable')) {
      return Response.json({ ok: true, totpURI: data.totpURI }, { headers: responseHeaders });
    }
    return Response.json({ ok: true, twoFactorRedirect: data.twoFactorRedirect === true }, { headers: responseHeaders });
  }

  return async function nativeOperatorRequest(incoming, outgoing) {
    let response;
    try {
      const requestHeaders = new Headers();
      const method = incoming.method;
      const url = new URL(incoming.url, origin);
      const mcpRequest=coreMcp&&isCoreMcpPath(url.pathname);
      const switchboardRequest=switchboard&&isCctasPath(url.pathname);
      const fields=['cookie','content-type','origin','sec-fetch-site'];
      if(mcpRequest)fields.push('accept','authorization','mcp-protocol-version','mcp-method','mcp-name');
      if(switchboardRequest)fields.push(...cctasHeaders);
      for (const name of fields) {
        if (typeof incoming.headers[name] === 'string') requestHeaders.set(name, incoming.headers[name]);
      }
      // Only the public acceptance ingress can supply this single client address.
      // Ignore the caller's X-Forwarded-For chain and any supplied internal key.
      const edgePeer=[acceptanceHost.origin,brandedCoreOrigin].includes(origin) && incoming.headers.host===new URL(origin).hostname
        && incoming.headers['x-forwarded-proto']==='https' ? renderClientAddress(incoming.headers['cf-connecting-ip']) : null;
      if(edgePeer)requestHeaders.set('x-rosie-enrollment-peer',edgePeer);
      const clientIp = edgePeer||incoming.socket.remoteAddress;
      if (typeof clientIp === 'string' && clientIp.length <= 64) requestHeaders.set('x-forwarded-for', clientIp);
      let body;
      const rcisPost = method === 'POST' && url.pathname === rolesPath && requestHeaders.get('origin') === origin;
      const warRoomPost = method === 'POST' && url.pathname === '/native/war-room/command' && requestHeaders.get('origin') === origin;
      const mcpPost=method==='POST'&&mcpRequest;
      if (mcpPost || (method === 'POST' && (url.pathname.startsWith('/native/exact-api/') || url.pathname===originalGoogleStartPath) && requestHeaders.get('origin') === origin)) {
        const chunks = [];
        let length = 0;
        for await (const part of incoming.iterator({destroyOnReturn:false})) {
          length += part.length;
          if (length > (mcpPost ? 32768 : 65536)) { response = denied(413,'payload_too_large'); incoming.resume(); break; }
          chunks.push(part);
        }
        if (!response) body = Buffer.concat(chunks);
      }
      const streamPost = rcisPost || warRoomPost || (method === 'POST' && switchboardRequest);
      if (streamPost) body = Readable.toWeb(incoming);
      if (method === 'POST' && authRoutes.has(url.pathname) && requestHeaders.get('origin') === origin) {
        try {
          body = await readAuthBody(incoming, url.pathname);
        } catch (error) {
          const help = {invalid_native_reset_link:'Open the complete reset link from your latest email.',
            invalid_native_password_length:'Use a new password between 14 and 128 characters.'};
          response = denied(400,help[error.message] ?? 'invalid_native_auth_request');
        }
      }
      response ??= await handle(new Request(url, { method, headers: requestHeaders, body,
        ...(streamPost ? { duplex: 'half' } : {}) }));
    } catch {
      response = denied(503, 'native_operator_identity_unavailable');
    }
    for (const [name, value] of response.headers) if (name !== 'set-cookie') outgoing.setHeader(name, value);
    const cookies = response.headers.getSetCookie();
    if (cookies.length) outgoing.setHeader('Set-Cookie', cookies);
    if (!['/functions/corePublicBrand','/native/exact-api/functions/corePublicBrand'].includes((incoming.url || '').split('?')[0]) ||
        !response.headers.has('cache-control')) outgoing.setHeader('Cache-Control', 'no-store');
    outgoing.writeHead(response.status);
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  };
}

async function readAuthBody(request, path) {
  const parts = [];
  let size = 0;
  for await (const part of request) {
    size += part.length;
    if (size > 4096) throw new Error('native_auth_body_limit');
    parts.push(part);
  }
  const body = JSON.parse(Buffer.concat(parts).toString('utf8'));
  if (!body || typeof body !== 'object' || Array.isArray(body) || body.trustDevice === true ||
      body.trustDevice === 'true' || Object.hasOwn(body, 'callbackURL')) throw new Error('invalid_native_auth_body');
  if (path === enrollmentPath) {
    if (Object.keys(body).length !== 2 || typeof body.token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(body.token)) {
      throw new Error('invalid_native_reset_link');
    }
    if (typeof body.newPassword !== 'string' || body.newPassword.length < 14 || body.newPassword.length > 128) {
      throw new Error('invalid_native_password_length');
    }
  }
  return JSON.stringify(body);
}

function enrollmentPage() {
  const nonce = randomBytes(18).toString('base64');
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Activate Rosie Core staging</title>
<style nonce="${nonce}">body{max-width:32rem;margin:3rem auto;padding:0 1rem;font:1rem system-ui}label{display:block;margin:.75rem 0}input,button{font:inherit;padding:.55rem;margin-top:.25rem}input{box-sizing:border-box;width:100%}output{display:block;margin-top:1rem}</style>
<main><h1>Activate Rosie Core staging</h1>
<p>Choose a password of at least 14 characters.</p>
<form id="enroll"><label for="activation-code">Activation code</label><input id="activation-code" type="password" required autocomplete="off" minlength="43" maxlength="43">
<label for="new-password">New password</label><input id="new-password" type="password" required autocomplete="new-password" minlength="14" maxlength="128">
<label for="repeat-password">Confirm new password</label><input id="repeat-password" type="password" required autocomplete="new-password" minlength="14" maxlength="128">
<button>Set password</button></form><output id="notice" role="status"></output><p><a id="continue" href="/native/login" hidden>Continue to staging sign-in</a></p></main>
<script nonce="${nonce}">(${enrollmentClient.toString()})();</script></html>`, { headers: { ...noStore,
    'content-type': 'text/html; charset=utf-8', 'content-security-policy':
      `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'` } });
}

function enrollmentClient() {
  const get = id => document.getElementById(id);
  const form = get('enroll'), notice = get('notice'), button = form.querySelector('button');
  form.onsubmit = async event => {
    event.preventDefault();
    if (button.disabled) return;
    const token = get('activation-code').value, newPassword = get('new-password').value;
    if (newPassword !== get('repeat-password').value) {
      notice.textContent = 'Enter the same password in both fields.';
      return;
    }
    button.disabled = true;
    try {
      const result = await fetch('/native/auth/reset-password', { method: 'POST',
        headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, newPassword }) });
      if (!result.ok) throw Error();
      form.reset();
      form.hidden = true;
      notice.textContent = 'Password set. Sign in and set up your authenticator.';
      get('continue').hidden = false;
      get('continue').focus();
    } catch {
      notice.textContent = 'Activation failed. Check the code or request a new one.';
    } finally {
      button.disabled = false;
    }
  };
}

function loginPage(showCustomerHome = false) {
  const nonce = randomBytes(18).toString('base64');
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Rosie Core staging sign-in</title>
<style nonce="${nonce}">body{max-width:32rem;margin:3rem auto;padding:0 1rem;font:1rem system-ui}label{display:block;margin:.75rem 0}input,button{font:inherit;padding:.55rem;margin-top:.25rem}input{box-sizing:border-box;width:100%}output,p{overflow-wrap:anywhere}output{display:block;margin-top:1rem}</style>
<main><h1>Rosie Core staging</h1>
<form id="login"><label>Email or username<input id="email" type="text" required autocomplete="username" autocapitalize="none" spellcheck="false"></label>
<label>Password<input id="password" type="password" required autocomplete="current-password"></label><button>Sign in</button></form>
<form id="setup" hidden><label>Confirm password<input id="setup-password" type="password" required autocomplete="current-password"></label><button>Set up authenticator</button></form>
<form id="totp" hidden><p id="setup-key" hidden></p><label>Authenticator code<input id="code" required inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}"></label><button>Verify code</button></form>
${showCustomerHome ? '<p><a id="operations" href="/dashboard" hidden>Core operations dashboard</a></p><p><a id="customer-home" href="/customer/home" hidden>Customer Home</a></p>' : ''}
<p><a id="agent-messages" href="/native/roles" hidden>Agent messages</a></p>
<button id="sign-out" type="button" hidden>Sign out</button><output id="notice" role="status"></output></main>
<script nonce="${nonce}">(${loginClient.toString()})();</script></html>`, { headers: { ...noStore,
    'content-type': 'text/html; charset=utf-8', 'content-security-policy':
      `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'` } });
}

function loginClient() {
  const get = id => document.getElementById(id);
  const login = get('login'), setup = get('setup'), totp = get('totp'), signOut = get('sign-out');
  const key = get('setup-key'), notice = get('notice');
  async function api(path, data) {
    const response = await fetch(path, data === undefined ? {} : {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data),
    });
    return { status: response.status, data: await response.json() };
  }
  async function session() {
    const current = await api('/native/session');
    const home = get('customer-home');
    if (home) home.hidden = current.status !== 200;
    const operations = get('operations'), preview = get('preview');
    if (operations) operations.hidden = current.status !== 200 || current.data.grant !== 'administrator';
    if (preview) preview.hidden = current.status !== 200;
    login.hidden = current.status !== 401;
    signOut.hidden = current.status !== 200 && current.status !== 403;
    get('agent-messages').hidden = current.status !== 200;
    setup.hidden = current.data.error !== 'native_operator_mfa_setup_required';
    totp.hidden = true;
    notice.textContent = current.status === 200 ? 'Signed in as staging ' + current.data.grant + '.' :
      current.data.error === 'native_operator_mfa_required' ? 'Sign out and sign in again to verify your authenticator.' : '';
  }
  const submit = fn => async event => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button');
    if (button?.disabled) return;
    if (button) button.disabled = true;
    try { await fn(); }
    catch { notice.textContent = 'Sign-in or verification failed.'; }
    finally { if (button) button.disabled = false; }
  };
  login.onsubmit = submit(async () => {
    const result = await api('/native/auth/sign-in/email', { email: get('email').value,
      password: get('password').value, rememberMe: false });
    get('password').value = '';
    if (result.status !== 200) throw Error();
    if (result.data.twoFactorRedirect) { login.hidden = true; totp.hidden = false; return; }
    await session();
  });
  setup.onsubmit = submit(async () => {
    const result = await api('/native/auth/two-factor/enable', { password: get('setup-password').value });
    get('setup-password').value = '';
    if (result.status !== 200 || typeof result.data.totpURI !== 'string') throw Error();
    key.textContent = 'Enter this setup key in your authenticator: ' + new URL(result.data.totpURI).searchParams.get('secret');
    key.hidden = false;
    setup.hidden = true;
    totp.hidden = false;
  });
  totp.onsubmit = submit(async () => {
    const result = await api('/native/auth/two-factor/verify-totp', { code: get('code').value, trustDevice: false });
    if (result.status !== 200) throw Error();
    key.textContent = '';
    key.hidden = true;
    get('code').value = '';
    await session();
  });
  signOut.onclick = async () => { await api('/native/auth/sign-out', {}); await session(); };
  session().catch(() => { notice.textContent = 'Staging sign-in is temporarily unavailable.'; });
}
