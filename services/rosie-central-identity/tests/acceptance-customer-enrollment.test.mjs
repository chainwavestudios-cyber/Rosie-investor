import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import test from 'node:test';
import pg from 'pg';
import {readFile} from 'node:fs/promises';
import http from 'node:http';
import {once} from 'node:events';
import {acceptanceHost,recoveryHost,acceptanceReadinessSql} from '../native-host-config.mjs';
import {acceptanceIamStatements} from '../acceptance-iam-bootstrap.mjs';
import {createNativeIdentityWithPool} from '../native-operator-auth.mjs';
import {createNativeCoreApplication} from '../native-core-application.mjs';
import {createNativeOperatorHandler} from '../native-operator-service.mjs';
import {createCustomerEnrollment,registrationMailer} from '../customer-enrollment/enrollment.mjs';
import {customerEnrollmentStatements} from '../customer-enrollment/migration.mjs';
import {renderClientAddress} from '../customer-enrollment/peer.mjs';

const {origin,neonHost,serviceId}=acceptanceHost;
const fixture=process.env.CUSTOMER_ENROLLMENT_FIXTURE_URL;
const password='Fixture-only-long-credential';
const prefix='/native/exact-api/auth/';
function environment() {
  const url=(role,db)=>'postgresql://'+role+':fixture-only@'+neonHost+'/'+db+'?sslmode=verify-full';
  return {RENDER_SERVICE_ID:serviceId,RENDER_EXTERNAL_URL:origin,ROSIE_NATIVE_CORE_IDENTITY_ENABLED:'true',
    ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED:'true',ROSIE_NATIVE_IDENTITY_SECRET:randomBytes(48).toString('hex'),
    ROSIE_NATIVE_IDENTITY_NEON_HOST:neonHost,ROSIE_NATIVE_EXACT_NEON_HOST:neonHost,
    ROSIE_NATIVE_IDENTITY_DATABASE_URL:url('rosie_iam_runtime','rosie_cloud_identity'),
    ROSIE_NATIVE_EXACT_DATABASE_URL:url('rosie_core_exact_reader','rosie_core_native_staging')};
}
function browser(app,peer='192.0.2.1') {
  const jar=new Map();
  return async(path,data,extra={})=>{
    const headers={origin,'content-type':'application/json','x-rosie-enrollment-peer':peer,'x-forwarded-for':peer,
      cookie:[...jar].map(pair=>pair.join('=')).join('; '),...extra};
    const req=new Request(origin+path,{method:data===undefined?'GET':'POST',headers,
      body:data===undefined?undefined:JSON.stringify(data)});
    const resp=await app(req);
    for (const c of resp.headers.getSetCookie()) {
      const [key,val]=c.split(';')[0].split('=');
      if(val)jar.set(key,val);else jar.delete(key);
    }
    return resp;
  };
}
test('fresh customer enrollment excludes other hosts and fails closed without delivery',async()=>{
  assert.equal(createCustomerEnrollment({env:{RENDER_SERVICE_ID:recoveryHost.serviceId}}),null);
  assert.throws(()=>createCustomerEnrollment({env:{...environment(),ROSIE_NATIVE_IDENTITY_NEON_HOST:'other.invalid'}}));
  assert.equal(registrationMailer({}),null);
  assert.equal(renderClientAddress('203.0.113.1, 203.0.113.2'),null);
  assert.equal(renderClientAddress('fe80::1%eth0'),null);
  assert.equal(renderClientAddress('2001:0DB8:0000::1'),'2001:db8::1');
  const entry=createCustomerEnrollment({env:environment(),identity:{},deliver:null});
  const r=await browser(entry.handle)(prefix+'register',{email:'example@example.test',password});
  assert.equal(r.status,503);
});

test('fresh verified registration uses existing native sessions and keeps every seat and staff permission separate',
  {skip:!fixture},async t=>{
    const target=new URL(fixture);
    assert.equal(target.hostname,'127.0.0.1');assert.equal(target.username,'core_fixture_owner');
    assert.equal(target.pathname,'/rosie_cloud_identity');assert.ok(target.port);
    const env=environment();
    const pool=role=>new pg.Pool({connectionString:fixture,options:'-c role='+role,max:4});
    const owner=pool('rosie_native_owner'),runtime=pool('rosie_iam_runtime');
    t.after(async()=>{await owner.end();await runtime.end();});
    const setup=await owner.connect();
    try {
      const initial=await acceptanceIamStatements(owner);
      await setup.query('BEGIN');
      for(const stmt of [...initial,...customerEnrollmentStatements])await setup.query(stmt);
      await setup.query('COMMIT');
    }catch(error){await setup.query('ROLLBACK');throw error;}finally{setup.release();}
    assert.equal((await runtime.query(acceptanceReadinessSql)).rows[0].ready,true);
    await assert.rejects(runtime.query('SELECT * FROM rosie_customer_signup.challenge'),/permission denied/);
    await assert.rejects(runtime.query('INSERT INTO public."user" DEFAULT VALUES'),/permission denied/);
    await assert.rejects(runtime.query('INSERT INTO public.native_core_operator_grants DEFAULT VALUES'),/permission denied/);
    const identity=createNativeIdentityWithPool(runtime,env.ROSIE_NATIVE_IDENTITY_SECRET,origin);
    const messages=[];
    const app=createNativeCoreApplication({identity,origin,env,deliverRegistrationCode:msg=>messages.push(msg)});
    const handle=req=>new URL(req.url).pathname.startsWith('/native/auth/')?identity.auth.handler(req):app(req);
    const A=browser(handle),B=browser(handle,'192.0.2.2');
    const email='fresh@example.test';
    assert.equal((await A(prefix+'register',{email,password},{origin:'https://other.example.test'})).status,403);
    assert.equal((await A(prefix+'register',{email,password},{'sec-fetch-site':'cross-site'})).status,403);
    const first=await A(prefix+'register',{email,password});
    assert.equal(first.status,202);
    assert.match(first.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Strict/);
    const code=messages.at(-1).code;
    assert.deepEqual(await first.json(),{ok:true});
    assert.equal((await A(prefix+'me')).status,401);
    assert.equal((await A('/native/auth/sign-in/email',{email,password})).status,401);
    assert.equal((await owner.query('SELECT count(*)::int AS n FROM public."user"')).rows[0].n,0);
    assert.equal((await B(prefix+'verify-otp',{email,password,otpCode:code})).status,400);
    assert.equal((await A(prefix+'verify-otp',{email:'other@example.test',password,otpCode:code})).status,400);
    assert.equal((await A(prefix+'resend-otp',{email})).status,202);
    const renewed=messages.at(-1).code;
    if(renewed!==code)assert.equal((await A(prefix+'verify-otp',{email,password,otpCode:code})).status,400);
    const verified=await A(prefix+'verify-otp',{email,password,otpCode:renewed});
    assert.equal(verified.status,200,await verified.clone().text());
    assert.deepEqual(await verified.json(),{ok:true});
    const me=await (await A(prefix+'me')).json();
    assert.equal(me.email,email);assert.equal(me.role,'user');assert.ok(me.id);assert.equal(me.email_verified,true);
    const home=await A('/customer/home');
    assert.equal(home.status,200);assert.match(await home.text(),/\/exact-assets\/account\//);
    const files=JSON.parse(await readFile(new URL('../exact-web/asset-index.json',import.meta.url),'utf8')).files;
    const asset=mode=>files.find(file=>file.startsWith(mode+'/exact-assets/')&&file.endsWith('.js')).slice(mode.length);
    assert.equal((await A(asset('account'))).status,200);
    for(const path of [asset('customer'),asset('application'),'/hit-plan','/admin','/war-room/keys','/rosie-mode'])assert.equal((await A(path)).status,403,path);
    const dto=await (await A('/native/exact-api/functions/coreCustomerHome',{})).json();
    assert.deepEqual(dto.products,[]);assert.equal(dto.availableCredits,null);
    assert.equal((await A('/native/exact-api/backup',{})).status,401);
    assert.equal((await A('/native/exact-api/entities/CoreDocument/library',{operation:'list'})).ok,false);
    assert.equal((await identity.getOperator(new Request(origin+'/'))),null);
    assert.equal((await owner.query('SELECT count(*)::int AS n FROM public.native_core_operator_grants')).rows[0].n,0);
    assert.equal((await owner.query('SELECT count(*)::int AS n FROM public.native_core_customer_staging_access')).rows[0].n,0);
    assert.equal((await A('/native/auth/sign-out',{})).status,200);
    assert.equal((await A(prefix+'me')).status,401);
    assert.equal((await A(prefix+'verify-otp',{email,password,otpCode:renewed})).status,400);
    assert.equal((await B('/native/auth/sign-in/email',{email,password})).status,200);
    assert.equal((await (await B(prefix+'me')).json()).id,me.id);
    assert.equal((await B('/native/auth/sign-out',{})).status,200);
    const server=http.createServer(createNativeOperatorHandler({identity,origin,coreApplication:app}));
    server.listen(0,'127.0.0.1');await once(server,'listening');
    try {
      const base='http://127.0.0.1:'+server.address().port;
      const edgePost=peer=>new Promise((resolve,reject)=>{
        const req=http.request(base+prefix+'register',{method:'POST',
          headers:{origin,host:new URL(origin).hostname,'content-type':'application/json','x-forwarded-proto':'https',
            'x-rosie-enrollment-peer':'192.0.2.123','x-forwarded-for':'192.0.2.124',...(peer?{'cf-connecting-ip':peer}:{})}},
          res=>{res.resume();resolve(res.statusCode);});
        req.on('error',reject);req.end(JSON.stringify({email:'edge@example.test',password}));
      });
      assert.equal(await edgePost(),503);
      assert.equal(await edgePost('192.0.2.2, 192.0.2.3'),503);
      assert.equal(await edgePost('192.0.2.10'),202);
      const real=(path,body,session='')=>fetch(base+path,{method:body?'POST':'GET',
        headers:{origin,'content-type':'application/json',cookie:session},body:body?JSON.stringify(body):undefined});
      const normal=await real('/native/auth/sign-in/email',{email,password});
      assert.equal(normal.status,200);assert.deepEqual(await normal.json(),{ok:true,twoFactorRedirect:false});
      const cookie=normal.headers.getSetCookie().map(value=>value.split(';')[0]).join('; ');
      assert.equal((await (await real(prefix+'me',null,cookie)).json()).id,me.id);
      assert.equal((await real('/native/session',null,cookie)).status,401);
      assert.equal((await real('/native/auth/sign-up/email',{email,password,name:'fixture'})).status,404);
      assert.equal((await real('/native/auth/admin/create-user',{email,password,name:'fixture'})).status,404);
    }finally{await new Promise(resolve=>server.close(resolve));}
    const C=browser(handle,'192.0.2.3');
    const changed='Another-fixture-credential!';
    assert.equal((await C(prefix+'register',{email,password:changed})).status,202);
    assert.equal((await C(prefix+'verify-otp',{email,password:changed,otpCode:messages.at(-1).code})).status,400);
    assert.equal((await C('/native/auth/sign-in/email',{email,password:changed})).status,401);
    const staff=await createNativeIdentityWithPool(owner,env.ROSIE_NATIVE_IDENTITY_SECRET,origin).auth.api.createUser({
      body:{email:'staff@example.test',name:'Test operator',role:'user',password,data:{emailVerified:true}}});
    await owner.query("INSERT INTO public.native_core_operator_grants(subject,organization,role,expires_at) VALUES($1,'rosie-core-internal','administrator',now()+interval '1 day')",[staff.user.id]);
    const staffAttempt=browser(handle,'192.0.2.5');
    assert.equal((await staffAttempt(prefix+'register',{email:staff.user.email,password:changed})).status,202);
    assert.equal((await staffAttempt(prefix+'verify-otp',{email:staff.user.email,password:changed,otpCode:messages.at(-1).code})).status,400);
    assert.equal((await staffAttempt('/native/auth/sign-in/email',{email:staff.user.email,password:changed})).status,401);
    assert.equal((await owner.query('SELECT rosie_customer_signup.is_customer($1) AS allowed',[staff.user.id])).rows[0].allowed,false);
    const counter=browser(handle,'192.0.2.4'),limited='limit@example.test';
    assert.equal((await counter(prefix+'register',{email:limited,password})).status,202);
    const valid=messages.at(-1).code,wrong=valid==='000000'?'000001':'000000';
    for(let i=0;i<5;i++)assert.equal((await counter(prefix+'verify-otp',{email:limited,password,otpCode:wrong})).status,400);
    assert.equal((await counter(prefix+'verify-otp',{email:limited,password,otpCode:valid})).status,400);
    const sent=messages.length;
    for(let i=0;i<5;i++)await counter(prefix+'resend-otp',{email:limited});
    assert.equal(messages.length,sent+3);
    await owner.query("UPDATE rosie_customer_signup.challenge SET expires_at=now()-interval '1 minute' WHERE email=$1",[limited]);
    assert.equal((await counter(prefix+'verify-otp',{email:limited,password,otpCode:messages.at(-1).code})).status,400);
    let response;
    for(let i=0;i<25;i++)response=await counter(prefix+'register',{email:'limit'+i+'@example.test',password});
    assert.equal(response.status,429);
    await owner.query('UPDATE public."user" SET banned=true WHERE id=$1',[me.id]);
    assert.equal((await B('/native/auth/sign-in/email',{email,password})).ok,false);
});
