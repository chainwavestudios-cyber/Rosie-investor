import assert from 'node:assert/strict';
import {createHmac,randomBytes} from 'node:crypto';
import {once} from 'node:events';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import pg from 'pg';
import {acceptanceHost,acceptedBrowserHost,brandedCoreOrigin,recoveryHost} from '../native-host-config.mjs';
import {acceptanceIamStatements} from '../acceptance-iam-bootstrap.mjs';
import {customerEnrollmentStatements} from '../customer-enrollment/migration.mjs';
import {createNativeIdentityWithPool} from '../native-operator-auth.mjs';
import {createIdentityServer} from '../server.mjs';
import {personalGoogleFixture} from './personal-google-scenario.mjs';
import {createPersonalGoogle,originalGoogleStartPath} from '../exact-google-personal/google.mjs';

const provider=acceptanceHost.origin,brand=brandedCoreOrigin,host=o=>new URL(o).hostname;
const enabled={RENDER_SERVICE_ID:acceptanceHost.serviceId,ROSIE_NATIVE_CORE_BRANDED_HOST_ENABLED:'true'};
test('personal Google consent requires its own complete branded configuration before provider or database access',async()=>{
  const configured=personalGoogleFixture().env;
  for(const missing of Object.keys(configured)){
    const env={...configured};delete env[missing];
    const handle=createPersonalGoogle({env,pool:{query:assert.fail},resolveAdministrator:async()=>({allowed:true}),requestGoogle:assert.fail});
    const response=await handle(new Request(brand+originalGoogleStartPath,{method:'POST',headers:{origin:brand,'content-type':'application/json'},body:'{"action":"start"}'}));
    assert.equal(response.status,503,missing);
    assert.equal((await response.json()).error,'core_google_oauth_configuration_incomplete');
  }
});
test('brand is exact and opt-in on the attested acceptance service',()=>{
  assert.equal(acceptedBrowserHost(enabled,host(brand)),brand);
  assert.equal(acceptedBrowserHost(enabled,host(provider)),provider);
  for(const name of ['','other.example',host(brand)+'.other','user@'+host(brand),host(brand)+':8000'])
    assert.equal(acceptedBrowserHost(enabled,name),null);
  assert.equal(acceptedBrowserHost({...enabled,RENDER_SERVICE_ID:recoveryHost.serviceId},host(brand)),null);
  assert.equal(acceptedBrowserHost({...enabled,ROSIE_NATIVE_CORE_BRANDED_HOST_ENABLED:'false'},host(brand)),null);
  assert.equal(acceptedBrowserHost({},host(provider)),undefined);
});
const fixture=process.env.CUSTOMER_ENROLLMENT_FIXTURE_URL;
test('outer branded host and provider each issue isolated, same-origin native sessions on the same fresh IAM',
  {skip:!fixture},async t=>{
  const db=new URL(fixture);assert.equal(db.hostname,'127.0.0.1');assert.equal(db.pathname,'/rosie_cloud_identity');
  assert.equal(db.username,'core_fixture_owner');assert.ok(db.port);
  const owner=new pg.Pool({connectionString:db.href,options:'-c role=rosie_native_owner',max:1});
  t.after(()=>owner.end());
  const initial=await acceptanceIamStatements(owner);
  const conn=await owner.connect();
  try{
    await conn.query('BEGIN');
    for(const sql of [...initial,...customerEnrollmentStatements])await conn.query(sql);
    await conn.query('COMMIT');
    await conn.query(await readFile(new URL('../customer-enrollment/gmail-connection.sql',import.meta.url),'utf8'));
    await conn.query(await readFile(new URL('../exact-google-personal/personal.sql',import.meta.url),'utf8'));
  }catch(error){await conn.query('ROLLBACK');throw error;}finally{conn.release();}
  const personal=personalGoogleFixture();
  const environment={
    ...enabled,...personal.env,RENDER_EXTERNAL_HOSTNAME:host(provider),RENDER_EXTERNAL_URL:provider,
    ROSIE_NATIVE_CORE_IDENTITY_ENABLED:'true',ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED:'true',
    ROSIE_NATIVE_IDENTITY_SECRET:randomBytes(48).toString('hex'),
    ROSIE_NATIVE_IDENTITY_NEON_HOST:acceptanceHost.neonHost,ROSIE_NATIVE_EXACT_NEON_HOST:acceptanceHost.neonHost,
    ROSIE_NATIVE_IDENTITY_DATABASE_URL:'postgresql://rosie_iam_runtime:fixture@'+acceptanceHost.neonHost+'/rosie_cloud_identity?sslmode=verify-full',
    ROSIE_NATIVE_EXACT_DATABASE_URL:'postgresql://rosie_core_exact_reader:fixture@'+acceptanceHost.neonHost+'/rosie_core_native_staging?sslmode=verify-full',
    ROSIE_SIGNUP_GMAIL_FROM:'nativefixture@gmail.com',ROSIE_SIGNUP_GOOGLE_CLIENT_ID:'fixture-no-provider',
    ROSIE_SIGNUP_GOOGLE_CLIENT_SECRET:'fixture-no-provider-secret'};
  const native=createNativeIdentityWithPool(owner,environment.ROSIE_NATIVE_IDENTITY_SECRET,provider);
  const email='native@example.test',password='Local dual-host fixture password';
  const {user}=await native.auth.api.createUser({body:{email,password,name:'Local Account',role:'user',data:{emailVerified:true}}});
  await owner.query('INSERT INTO rosie_customer_signup.customer(subject) VALUES($1)',[user.id]);
  const OriginalPool=pg.Pool,pools=[];
  pg.Pool=class LocalPool extends OriginalPool {
    constructor(config) {
      const url=new URL(config.connectionString);assert.equal(url.hostname,acceptanceHost.neonHost);
      assert.ok(['rosie_iam_runtime','rosie_core_exact_reader'].includes(url.username));
      const local=new URL(fixture);local.pathname=url.pathname;
      super({...config,connectionString:local.href,options:'-c role='+url.username+' '+(config.options||'')});
      pools.push(this);
    }
  };
  let server,disabled,mailCode;
  const realFetch=globalThis.fetch;
  globalThis.fetch=async(url,req)=>{
    const personalResult=await personal.google(url,req);if(personalResult)return personalResult;
    if(url==='https://oauth2.googleapis.com/token') {
      const grant=req.body.get('grant_type');
      if(grant==='authorization_code')assert.equal(req.body.get('redirect_uri'),provider+'/connect-gmail/callback');
      else{assert.equal(grant,'refresh_token');assert.equal(req.body.get('refresh_token'),'local-fixture-refresh');}
      return Response.json({access_token:'local-access',refresh_token:'local-fixture-refresh',token_type:'Bearer',
        expires_in:3600,scope:'https://www.googleapis.com/auth/gmail.send'});
    }
    if(url==='https://openidconnect.googleapis.com/v1/userinfo')return Response.json({email:environment.ROSIE_SIGNUP_GMAIL_FROM,email_verified:true});
    if(url==='https://gmail.googleapis.com/gmail/v1/users/me/messages/send'){
      const mime=Buffer.from(JSON.parse(req.body).raw,'base64url').toString();
      assert.match(mime,/To: signup@example\.test/);
      mailCode=Buffer.from(mime.split('\r\n\r\n')[1],'base64').toString().match(/code is (\d{6})/)[1];
      return Response.json({id:'local-fixture-message'});
    }
    throw Error('Network disabled in dual-host fixture');
  };
  try {
    server=createIdentityServer(environment);
    disabled=createIdentityServer({...environment,ROSIE_NATIVE_CORE_BRANDED_HOST_ENABLED:'false'});
  }finally{pg.Pool=OriginalPool;globalThis.fetch=realFetch;}
  for(const s of [server,disabled]){s.listen(0,'127.0.0.1');await once(s,'listening');}
  t.after(async()=>{await Promise.all([server,disabled].map(s=>new Promise(r=>s.close(r))));await Promise.all(pools.map(p=>p.end()));});
  function httpCall(origin,path,{payload,headers={},service=server}={}) {
    return new Promise((resolve,reject)=>{
      const req=http.request({host:'127.0.0.1',port:service.address().port,path,method:payload?'POST':'GET',
        headers:{host:host(origin),'x-forwarded-proto':'https','cf-connecting-ip':'192.0.2.10',
          ...(payload?{origin,'content-type':'application/json'}:{}),...headers}},response=>{
        const chunks=[];response.on('data',b=>chunks.push(b));response.once('end',()=>resolve({
          status:response.statusCode,headers:response.headers,body:Buffer.concat(chunks).toString()}));});
      req.once('error',reject);req.end(payload?JSON.stringify(payload):undefined);
    });
  }
  assert.equal((await httpCall(brand,'/',{service:disabled})).status,421);
  assert.equal((await httpCall(provider,'/',{service:disabled})).status,200);
  assert.equal((await httpCall('https://random.example','/',{headers:{'x-forwarded-host':host(brand)}})).status,421);
  for(const path of ['/','/privacy','/terms','/login','/register'])assert.equal((await httpCall(brand,path)).status,200,path);
  const auth='/native/auth/sign-in/email',me='/native/exact-api/auth/me';
  for (const [current,other] of [[provider,brand],[brand,provider]]) {
    assert.equal((await httpCall(current,auth,{payload:{email,password},headers:{origin:other,'x-forwarded-host':host(other)}})).status,403);
    assert.equal((await httpCall(current,'/native/exact-api/auth/register',{payload:{email,password},headers:{origin:other}})).status,403);
  }
  const cookies={};
  for(const current of [provider,brand]) {
    const login=await httpCall(current,auth,{payload:{email,password}});
    assert.equal(login.status,200,login.body);
    for(const value of login.headers['set-cookie']){
      assert.match(value,current===brand?/^__Host-rosie-core\./:/^__Secure-rosie-native-acceptance\./);
      assert.match(value,/; Secure/i);assert.match(value,/; Path=\//i);assert.match(value,/; HttpOnly/i);assert.match(value,/; SameSite=Strict/i);
      assert.doesNotMatch(value,/; Domain=/i);
    }
    cookies[current]=login.headers['set-cookie'].map(value=>value.split(';')[0]).join('; ');
    const profile=await httpCall(current,me,{headers:{cookie:cookies[current]}});assert.equal(JSON.parse(profile.body).id,user.id);
  }
  assert.equal((await httpCall(brand,me,{headers:{cookie:cookies[provider]}})).status,401);
  assert.equal((await httpCall(provider,me,{headers:{cookie:cookies[brand]}})).status,401);
  assert.equal((await httpCall(brand,'/native/auth/sign-out',{payload:{},headers:{cookie:cookies[brand]}})).status,200);
  assert.equal((await httpCall(brand,me,{headers:{cookie:cookies[brand]}})).status,401);
  assert.equal((await httpCall(provider,me,{headers:{cookie:cookies[provider]}})).status,200);
  const connect=await httpCall(brand,'/connect-gmail');
  assert.equal(connect.status,303);assert.equal(connect.headers.location,provider+'/connect-gmail');
  const bad=await httpCall(brand,'/connect-gmail/callback?code=fixture&state=fixture');assert.equal(bad.status,404);assert.equal(bad.headers.location,undefined);
  const authorize=await httpCall(provider,'/connect-gmail',{payload:{}});
  assert.equal(authorize.status,303);assert.equal(new URL(authorize.headers.location).searchParams.get('redirect_uri'),provider+'/connect-gmail/callback');
  assert.match(authorize.headers['set-cookie'][0],/^__Host-rosie-gmail-oauth=/);
  const cb=await httpCall(provider,'/connect-gmail/callback?error=access_denied');assert.equal(cb.status,303);
  assert.equal(cb.headers.location,'/connect-gmail?result=retry');
  const state=new URL(authorize.headers.location).searchParams.get('state');
  const connected=await httpCall(provider,'/connect-gmail/callback?code=local-test&state='+state,
    {headers:{cookie:authorize.headers['set-cookie'][0].split(';')[0]}});
  assert.equal(connected.headers.location,'/connect-gmail');
  const signup={email:'signup@example.test',password:'Fixture mailbox enrollment'};
  const begin=await httpCall(brand,'/native/exact-api/auth/register',{payload:signup});
  assert.equal(begin.status,202,begin.body);assert.match(mailCode,/^\d{6}$/);
  const proofCookie=begin.headers['set-cookie'][0].split(';')[0],verifyPath='/native/exact-api/auth/verify-otp';
  const verify={payload:{...signup,otpCode:mailCode},headers:{cookie:proofCookie}};
  assert.equal((await httpCall(provider,verifyPath,verify)).status,400);
  const completed=await httpCall(brand,verifyPath,verify);
  assert.equal(completed.status,200,completed.body);
  const newSession=completed.headers['set-cookie'].map(v=>v.split(';')[0]).join('; ');
  assert.equal(JSON.parse((await httpCall(brand,me,{headers:{cookie:newSession}})).body).email,signup.email);
  const staffEmail='admin@fixture.example.test';
  const staff=await native.auth.api.createUser({body:{email:staffEmail,password,name:'QA',role:'user',data:{emailVerified:true}}});
  await owner.query("INSERT INTO public.native_core_operator_grants(subject,organization,role,expires_at) VALUES($1,'rosie-core-internal','administrator',now()+interval '1 day')",[staff.user.id]);
  await owner.query("INSERT INTO public.native_core_customer_staging_access(subject,tenant_id,tenant_name,workspace_id,workspace_name,seat_id,expires_at) VALUES($1,'qa','QA','qa','QA','qa-seat',now()+interval '1 day')",[staff.user.id]);
  const jar=new Map();
  async function staffCall(path,payload){
    const r=await httpCall(brand,path,{payload,headers:{cookie:[...jar].map(p=>p.join('=')).join('; ')}});
    for(const c of r.headers['set-cookie']||[]){
      const pair=c.split(';')[0];assert.match(pair,/^__Host-rosie-core\./);
      const i=pair.indexOf('=');jar.set(pair.slice(0,i),pair.slice(i+1));
    }return r;
  }
  assert.equal((await staffCall(auth,{email:staffEmail,password})).status,200);
  assert.notEqual((await staffCall('/native/session')).status,200);
  const enroll=await staffCall('/native/auth/two-factor/enable',{password});
  assert.equal(enroll.status,200);
  const uri=new URL(JSON.parse(enroll.body).totpURI);assert.equal(uri.searchParams.get('issuer'),'Rosie Core Acceptance');
  const bits=[...uri.searchParams.get('secret')].map(c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')).join('');
  const key=Buffer.from(bits.match(/.{8}/g).map(part=>parseInt(part,2)));
  const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
  const digest=createHmac('sha1',key).update(counter).digest();
  const code=String((digest.readUInt32BE(digest.at(-1)&15)&0x7fffffff)%1000000).padStart(6,'0');
  const mfa=await staffCall('/native/auth/two-factor/verify-totp',{code});assert.equal(mfa.status,200,mfa.body);
  assert.equal((await staffCall('/native/session')).status,200);
  assert.equal((await staffCall('/dashboard')).status,200);
  await personal.exercise({owner,subject:staff.user.id,httpCall,provider,jar,customerCookie:newSession});
});
