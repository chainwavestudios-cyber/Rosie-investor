import {createHash, hkdfSync, randomBytes} from 'node:crypto';
import {decryptVault, encryptVault} from '../connector-security.mjs';
import {gmailScope, googleJson, senderPattern, tokenUrl, verifyGmailSender} from './gmail.mjs';

export const gmailConnectPath = '/connect-gmail';
export const gmailCallbackPath = '/connect-gmail/callback';
const cookieName = '__Host-rosie-gmail-oauth';
const validitySeconds = 600;
const headers = {
  'cache-control': 'no-store',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self' https://accounts.google.com",
};
const cookie = (value, age) =>
  cookieName + '=' + value + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + age;

function page(title, body, status = 200) {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | Rosie Core</title><main><h1>${title}</h1>${body}</main></html>`,
    {status, headers: {...headers, 'content-type': 'text/html; charset=utf-8'}});
}

function redirect(location, value = '', age = 0) {
  return new Response(null, {status:303, headers:{...headers, location, 'set-cookie':cookie(value, age)}});
}

export function createGmailConnection({env, pool, origin, requestGoogle = globalThis.fetch}) {
  const sender = env.ROSIE_SIGNUP_GMAIL_FROM;
  const clientId = env.ROSIE_SIGNUP_GOOGLE_CLIENT_ID;
  const clientSecret = env.ROSIE_SIGNUP_GOOGLE_CLIENT_SECRET;
  const identitySecret = env.ROSIE_NATIVE_IDENTITY_SECRET;
  if (!senderPattern.test(sender ?? '') || !clientId || !clientSecret || typeof identitySecret !== 'string' ||
      identitySecret.length < 48) return null;

  const callback = origin + gmailCallbackPath;
  const key = Buffer.from(hkdfSync('sha256', identitySecret, 'rosie-core-gmail', origin, 32));
  const associated = purpose => JSON.stringify([purpose, sender, clientId]);
  function seal(value, purpose) {
    const {iv, ciphertext} = encryptVault(value, key, associated(purpose));
    return Buffer.concat([iv, ciphertext]).toString('base64url');
  }
  function open(value, purpose) {
    if (typeof value !== 'string' || !/^[a-zA-Z0-9_-]{40,8192}$/.test(value)) return null;
    try {
      const data = Buffer.from(value, 'base64url');
      return decryptVault({iv:data.subarray(0, 12), ciphertext:data.subarray(12)}, key, associated(purpose));
    } catch {
      return null;
    }
  }

  async function refreshToken() {
    const {rows: [row]} = await pool.query('SELECT refresh_token_encrypted FROM rosie_customer_signup.gmail_connection WHERE singleton');
    return open(row?.refresh_token_encrypted, 'refresh-token');
  }

  function start() {
    const state = randomBytes(32).toString('base64url');
    const verifier = randomBytes(32).toString('base64url');
    const challenge = createHash('sha256').update(verifier).digest('base64url');
    const authorize = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authorize.search = new URLSearchParams({
      client_id: clientId, redirect_uri: callback, response_type: 'code',
      scope: `openid email ${gmailScope}`, access_type: 'offline', prompt: 'consent',
      login_hint: sender, state, code_challenge: challenge, code_challenge_method: 'S256',
    });
    const pending = seal(JSON.stringify({state, verifier, expires: Date.now() + validitySeconds * 1000}), 'state');
    return redirect(authorize.href, pending, validitySeconds);
  }

  async function finish(request, url) {
    const value = (request.headers.get('cookie') ?? '').split(';').map(part => part.trim())
      .find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
    const pending = JSON.parse(open(value, 'state') ?? 'null');
    const code = url.searchParams.get('code');
    if (!pending || pending.expires < Date.now() || url.searchParams.getAll('state').length !== 1 ||
        url.searchParams.get('state') !== pending.state || url.searchParams.getAll('code').length !== 1 ||
        !code || code.length > 2048 || url.searchParams.has('error')) return redirect(gmailConnectPath + '?result=retry');
    try {
      const token = await googleJson(await requestGoogle(tokenUrl, {
        method:'POST', redirect:'error', signal:AbortSignal.timeout(6000),
        body:new URLSearchParams({code, client_id:clientId, client_secret:clientSecret,
          redirect_uri:callback, grant_type:'authorization_code', code_verifier:pending.verifier}),
      }), 'gmail_oauth_unavailable');
      if (typeof token.access_token !== 'string' || !token.access_token || token.token_type?.toLowerCase() !== 'bearer' ||
          typeof token.scope !== 'string' || !token.scope.split(/\s+/).includes(gmailScope) ||
          typeof token.refresh_token !== 'string' || !token.refresh_token || token.refresh_token.length > 4096) {
        return redirect(gmailConnectPath + '?result=retry');
      }
      await verifyGmailSender('Bearer ' + token.access_token, sender, requestGoogle);
      await pool.query(`INSERT INTO rosie_customer_signup.gmail_connection (refresh_token_encrypted) VALUES ($1)
        ON CONFLICT (singleton) DO UPDATE SET refresh_token_encrypted = EXCLUDED.refresh_token_encrypted`,
        [seal(token.refresh_token, 'refresh-token')]);
      return redirect(gmailConnectPath);
    } catch (error) {
      return redirect(gmailConnectPath + (error.message === 'gmail_sender_mismatch' ? '?result=mailbox' : '?result=retry'));
    }
  }

  async function handle(request, url) {
    if (url.pathname === gmailCallbackPath && request.method === 'GET') return finish(request, url);
    if (url.pathname === gmailConnectPath && request.method === 'POST') {
      if (url.search || request.headers.get('origin') !== origin ||
          (request.headers.has('sec-fetch-site') && request.headers.get('sec-fetch-site') !== 'same-origin')) {
        return page('Request blocked', '<p>Open Connect Gmail in Rosie Core and try again.</p>', 403);
      }
      return start();
    }
    if (url.pathname !== gmailConnectPath || request.method !== 'GET') {
      return page('Request blocked', '<p>Open the Connect Gmail page to begin.</p>', 405);
    }
    const result = url.searchParams.get('result');
    const connected = Boolean(env.ROSIE_SIGNUP_GOOGLE_REFRESH_TOKEN || await refreshToken());
    const error = result === 'mailbox' ? '<p>Google returned a different mailbox. Select ' + sender + ' and try again.</p>' :
      result === 'retry' ? '<p>Google authorization did not finish. Start again from this page.</p>' : '';
    return page('Connect Gmail', error + (connected
      ? '<p>Core has a saved Gmail connection for ' + sender + '.</p>'
      : '<p>Connect ' + sender + ' so Rosie Core can send verification emails.</p>') +
      '<form method="post" action="' + gmailConnectPath + '"><button>' +
      (connected ? 'Reconnect with Google' : 'Continue with Google') + '</button></form>');
  }

  return {handle, refreshToken};
}

export function gmailConnectionUnavailable() {
  return page('Gmail setup pending', '<p>Rosie Core is waiting for its Google OAuth client configuration.</p>', 503);
}
