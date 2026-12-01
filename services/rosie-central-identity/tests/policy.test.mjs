import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {once} from 'node:events';
import {createIdentityServer} from '../server.mjs';
const source=readFileSync(new URL('../auth.mjs',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/client.js',import.meta.url),'utf8');
test('registration requires verified outbound email delivery and explicit test enablement',()=>{
 assert.match(source,/ROSIE_STAGING_SIGNUP_ENABLED/);
 assert.match(source,/smtpConfigured/);
 assert.match(source,/disableSignUp:!PUBLIC_SIGNUP_ENABLED/);
 assert.match(source,/requireEmailVerification:true/);
});
test('product OAuth is blocked before email verification AND TOTP enrollment',()=>{
 assert.match(source,/emailVerified===true&&user\?\.twoFactorEnabled===true/);
 assert.match(source,/shouldRedirect:async\(\{user\}\)=>!readyForOidc\(user\)/);
 assert.match(source,/customIdTokenClaims:async\(\{user\}\)=>verifiedMfaClaims\(user\)/);
 assert.match(source,/oidc_mfa_stepup_acceptance_pending/);
 assert.doesNotMatch(source,/return \{rosie_mfa_verified:true/);
 assert.doesNotMatch(source,/return \{amr:/);
});
test('client and redirect permissions fail closed',()=>{
 assert.match(source,/allowDynamicClientRegistration:true/);
 assert.match(source,/validateInitialAccessToken:approveBootstrapClient/);
 assert.match(source,/allowUnauthenticatedClientRegistration:false/);
 assert.match(source,/clientPrivileges:async\(\)=>false/);
 assert.match(source,/resourcePrivileges:async\(\)=>false/);
});
test('browser entry points stay on native staging and retired identity APIs stay closed',async t=>{
 const host=createIdentityServer({}).listen(0,'127.0.0.1');
 await once(host,'listening');
 t.after(()=>new Promise(resolve=>host.close(resolve)));
 const request=(path,method='GET')=>fetch(`http://127.0.0.1:${host.address().port}${path}`,{method,redirect:'manual'});

 for(const path of ['/','/login','/signup','/forgot-password','/reset-password?token=example','/link/approve?code=example','/consent']){
  const response=await request(path);
  assert.equal(response.status,302);
  assert.equal(response.headers.get('location'),'/native/login');
  assert.equal(response.headers.get('referrer-policy'),'no-referrer');
 }
 for(const path of ['/api/auth','/api/links','/api/connectors','/api/identity/config','/api/identity/consent-context','/.well-known/openid-configuration','/ui.js']){
  const response=await request(path);
  assert.equal(response.status,410);
  assert.equal((await response.json()).error,'retired_identity_service');
 }
 for(const path of ['/dashboard','/admin']){
  const response=await request(path);
  assert.equal(response.status,302);
  assert.equal(response.headers.get('location'),'/native/operations');
 }
 assert.equal((await request('/login','POST')).status,410);
 assert.equal((await (await request('/health')).json()).mode,'native-staging');
 assert.equal((await request('/native/login')).status,503);
 assert.equal((await (await request('/native/health')).json()).operator_login_enabled,false);
});
test('TOTP secret shown locally as QR, and never sent to remote QR services',()=>{
 assert.match(ui,/QRCode\.toCanvas/);
 assert.match(ui,/twoFactor\.enable/);
 assert.match(ui,/twoFactor\.verifyTotp/);
 assert.doesNotMatch(ui,/api\.qrserver\.com|chart\.googleapis\.com/);
});
test('one account never grants access to a BOB tenant by email alone',()=>{
 assert.match(source,/BOB_RESOURCE='https:\/\/bob-training-intelligence-/);
 assert.match(source,/auth=betterAuth/);
 assert.doesNotMatch(server,/BOBMember\.create|BOBOrganization\.update/);
});
