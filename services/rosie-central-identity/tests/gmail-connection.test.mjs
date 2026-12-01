import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {createGmailConnection, gmailCallbackPath, gmailConnectPath} from '../customer-enrollment/gmail-connection.mjs';
import {gmailRegistrationMailer, gmailScope} from '../customer-enrollment/gmail.mjs';

const origin = 'https://core.fixture.example';
const env = {
  ROSIE_SIGNUP_GMAIL_FROM: 'fixture.sender@gmail.com',
  ROSIE_SIGNUP_GOOGLE_CLIENT_ID: 'fixture-google-client',
  ROSIE_SIGNUP_GOOGLE_CLIENT_SECRET: 'fixture-google-secret',
  ROSIE_NATIVE_IDENTITY_SECRET: 'fixture identity secret with at least forty-eight characters',
};

test('Gmail setup binds Google consent to the initiating browser and saves only the verified sender token', async () => {
  let saved, verifiedEmail = 'another.mailbox@gmail.com';
  const outbound = [];
  const pool = {async query(sql, values) {
    if (sql.startsWith('SELECT')) return {rows:saved ? [{refresh_token_encrypted:saved}] : []};
    assert.match(sql, /^INSERT INTO rosie_customer_signup\.gmail_connection/);
    [saved] = values;
    return {rows:[]};
  }};
  const google = async (url, options) => {
    outbound.push({url, options});
    if (url === 'https://oauth2.googleapis.com/token') return Response.json({
      access_token:'fixture-access', token_type:'Bearer', expires_in:3600,
      scope:`openid ${gmailScope}`, refresh_token:'fixture-refresh-token',
    });
    if (url === 'https://openidconnect.googleapis.com/v1/userinfo') return Response.json({
      email:verifiedEmail, email_verified:true,
    });
    assert.equal(url, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
    return Response.json({id:'fixture-message'});
  };
  const app = createGmailConnection({env, pool, origin, requestGoogle:google});
  const call = (path, init) => app.handle(new Request(origin + path, init), new URL(origin + path));
  assert.match(await (await call(gmailConnectPath)).text(), /Continue with Google/);
  assert.equal((await call(gmailConnectPath, {method:'POST', headers:{origin:'https://other.fixture.example'}})).status, 403);
  const begin = async () => {
    const response = await call(gmailConnectPath, {method:'POST', headers:{origin,'sec-fetch-site':'same-origin'}});
    assert.equal(response.status, 303);
    const consent = new URL(response.headers.get('location'));
    assert.equal(consent.origin, 'https://accounts.google.com');
    assert.equal(consent.searchParams.get('redirect_uri'), origin + gmailCallbackPath);
    assert.equal(consent.searchParams.get('access_type'), 'offline');
    assert.equal(consent.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(consent.searchParams.get('scope'), `openid email ${gmailScope}`);
    assert.equal(consent.searchParams.has('client_secret'), false);
    assert.match(response.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax; Max-Age=600/);
    return {
      consent,
      callback:gmailCallbackPath + '?state=' + consent.searchParams.get('state') + '&code=fixture-code',
      headers:{cookie:response.headers.get('set-cookie').split(';')[0]},
    };
  };
  const attempt = await begin();
  assert.equal((await call(attempt.callback)).headers.get('location'), gmailConnectPath + '?result=retry');
  assert.equal(outbound.length, 0);
  assert.equal((await call(attempt.callback, {headers:attempt.headers})).headers.get('location'), gmailConnectPath + '?result=mailbox');
  assert.equal(saved, undefined);
  verifiedEmail = env.ROSIE_SIGNUP_GMAIL_FROM;
  const approved = await begin();
  const result = await call(approved.callback, {headers:approved.headers});
  assert.equal(result.headers.get('location'), gmailConnectPath);
  assert.match(result.headers.get('set-cookie'), /Max-Age=0/);
  const exchange = outbound.at(-2).options.body;
  assert.equal(createHash('sha256').update(exchange.get('code_verifier')).digest('base64url'),
    approved.consent.searchParams.get('code_challenge'));
  assert.equal(exchange.get('grant_type'), 'authorization_code');
  assert.ok(saved);
  assert.doesNotMatch(saved, /fixture-refresh-token/);
  assert.equal(await app.refreshToken(), 'fixture-refresh-token');
  const otherClient = createGmailConnection({env:{...env,ROSIE_SIGNUP_GOOGLE_CLIENT_ID:'different'},pool,origin});
  assert.equal(await otherClient.refreshToken(), null);
  const status = await (await call(gmailConnectPath)).text();
  assert.match(status, /saved Gmail connection/);
  assert.doesNotMatch(status, /fixture-refresh-token|fixture-google-secret/);
  const send = gmailRegistrationMailer(env, google, app.refreshToken);
  await send({email:'customer@fixture.example', subject:'Verify your email', text:'Fixture only'});
  assert.equal(outbound.at(-3).options.body.get('refresh_token'), 'fixture-refresh-token');
});
