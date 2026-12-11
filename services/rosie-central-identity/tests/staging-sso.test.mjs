import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {exportJWK,generateKeyPair,SignJWT} from 'jose';
import pg from 'pg';
import {createStagingSso} from '../staging-sso.mjs';

const origin='https://rosie-central-identity-staging.onrender.com';
const issuer='https://core.rosieai.tech/native/auth';
const clientId='rosie-core-staging';
const callback=origin+'/native/sso/callback';

async function fixture({overrides={},binding=true,databasePool}={}) {
  const {privateKey,publicKey}=await generateKeyPair('ES256');
  const jwk={...await exportJWK(publicKey),kid:'test-key',alg:'ES256'};
  let params, used=false, stored=null;
  const fetcher=async (input,init={})=>{
    const url=String(input);
    if(url===issuer+'/.well-known/openid-configuration') return Response.json({issuer,authorization_endpoint:issuer+'/authorize',
      token_endpoint:issuer+'/token',jwks_uri:issuer+'/jwks'});
    if(url===issuer+'/jwks') return Response.json({keys:[jwk]});
    assert.equal(url,issuer+'/token');
    assert.equal(init.body.get('redirect_uri'),callback);
    assert.equal(init.body.get('client_id'),clientId);
    assert.equal(init.body.get('code'),'known-code');
    assert.equal(init.body.get('grant_type'),'authorization_code');
    assert.equal(createHash('sha256').update(init.body.get('code_verifier')).digest('base64url'),params.get('code_challenge'));
    if(used)return new Response(null,{status:400});
    used=true;
    const claims={iss:issuer,aud:clientId,sub:'central-subject',nonce:params.get('nonce'),rosie_session_mfa:true,...overrides};
    const id=await new SignJWT(claims).setProtectedHeader({alg:'ES256',kid:jwk.kid}).setIssuedAt().setExpirationTime('5m').sign(privateKey);
    return Response.json({id_token:id});
  };
  const pool={async query(sql,args) {
    if(sql.startsWith('INSERT')) {
      assert.equal(args[2],'central-subject');
      stored=binding?args[0]:null;
      return {rowCount:binding?1:0};
    }
    if(sql.startsWith('SELECT'))return {rows:stored===args[0]?[{subject:'different-local-subject',grant:'tester'}]:[]};
    if(sql.includes('WHERE token_hash=$1')&&args[0]===stored) stored=null;
    return {rowCount:0};
  }};
  const sso=createStagingSso({pool:databasePool??pool,secret:'test-only-local-secret'.repeat(3),fetcher});
  const start=async (target='/engineering/testeriq?tab=queue')=>{
    const response=await sso.handle(new Request(origin+'/admin/login?returnTo='+encodeURIComponent(target)));
    assert.equal(response.status,303);
    const url=new URL(response.headers.get('location'));
    assert.equal(url.origin+url.pathname,issuer+'/authorize');
    params=url.searchParams;
    assert.equal(params.get('code_challenge_method'),'S256');
    assert.equal(params.get('scope'),'openid email profile');
    assert.equal(params.get('redirect_uri'),callback);
    const state=params.get('state');
    const flowCookie=response.headers.getSetCookie()[0].split(';',1)[0];
    return {url:callback+'?state='+state+'&code=known-code', flowCookie};
  };
  return {sso,start};
}

test('staging keeps its requested page and resolves an MFA-verified Rosie ID to its locally authorized subject',async()=>{
  const {sso,start}=await fixture();
  const {url,flowCookie}=await start();
  const finish=req=>sso.handle(new Request(url,{headers:{cookie:req}}));
  assert.equal((await finish('')).status,400);
  const result=await finish(flowCookie);
  assert.equal(result.status,303);
  assert.equal(result.headers.get('location'),'/engineering/testeriq?tab=queue');
  const session=result.headers.getSetCookie().find(c=>c.startsWith('__Host-rosie-staging-session='));
  assert.match(session,/; Secure; HttpOnly; SameSite=Lax/);
  assert.doesNotMatch(session,/Domain=/i);
  const cookie=session.split(';',1)[0];
  const request=new Request(origin+'/native/session',{headers:{cookie}});
  assert.deepEqual(await sso.getOperator(request),{subject:'different-local-subject',grant:'tester',organization:'rosie-core-internal',
    environment:'staging',active:true,mfaReady:true,enrollmentRequired:false});
  assert.equal((await finish(flowCookie)).status,401);
  assert.equal((await sso.handle(new Request(origin+'/native/auth/sign-out',{method:'POST',headers:{cookie,origin:'https://other.invalid'}}))).status,403);
  assert.equal((await sso.handle(new Request(origin+'/native/auth/sign-out',{method:'POST',headers:{cookie,origin}}))).status,200);
  assert.equal(await sso.getOperator(request),null);
});

test('staging checks signed issuer, audience, nonce, session MFA and the pre-existing identity binding',async()=>{
  for(const [options,status] of [
    [{overrides:{iss:'https://other.invalid'}},401], [{overrides:{aud:'other-app'}},401],
    [{overrides:{nonce:'wrong'}},401], [{overrides:{azp:'other-app'}},401],
    [{overrides:{rosie_session_mfa:false,amr:['mfa']}},403], [{binding:false},403],
  ]){
    const {sso,start}=await fixture(options);
    const {url,flowCookie}=await start();
    const result=await sso.handle(new Request(url,{headers:{cookie:flowCookie}}));
    assert.equal(result.status,status);
    assert.equal(result.headers.getSetCookie().some(c=>c.startsWith('__Host-rosie-staging-session=')),false);
  }
});

test('an external return URL cannot leave staging',async()=>{
  const {sso,start}=await fixture();
  const {url,flowCookie}=await start('//other.invalid/dashboard');
  const response=await sso.handle(new Request(url,{headers:{cookie:flowCookie}}));
  assert.equal(response.headers.get('location'),'/dashboard');
});

const fixtureUrl=process.env.NATIVE_STAGING_SSO_FIXTURE_URL;
test('PostgreSQL enforces the approved mapping and rechecks seat and grant revocation', {skip:!fixtureUrl}, async t=>{
  const url=new URL(fixtureUrl);
  assert.equal(url.hostname,'127.0.0.1');
  assert.equal(url.pathname,'/rosie_cloud_identity');
  assert.equal(url.username,'rosie_identity_owner');
  const owner=new pg.Client({connectionString:fixtureUrl});await owner.connect();t.after(()=>owner.end());
  const tables=await owner.query("SELECT count(*) FROM information_schema.tables WHERE table_schema='public'");
  assert.equal(tables.rows[0].count,'0','requires an empty local fixture');
  await owner.query(`CREATE TABLE public."user"(id text PRIMARY KEY,"emailVerified" boolean,banned boolean);
    CREATE TABLE public.native_core_operator_grants(subject text,role text,organization text,revoked_at timestamptz,expires_at timestamptz);
    CREATE TABLE public.native_core_customer_staging_access(subject text,seat_id text,revoked_at timestamptz,expires_at timestamptz);
    GRANT SELECT ON public."user",public.native_core_operator_grants,public.native_core_customer_staging_access TO rosie_iam_runtime;`);
  const migration=await readFile(new URL('../staging-sso.sql',import.meta.url),'utf8');
  await assert.rejects(owner.query(migration),/native_staging_identity_required/);
  await owner.query('ROLLBACK');
  await owner.query("SET neon.branch_id='br-round-sunset-begmhgc7'");
  await owner.query(migration);
  const runtime=new pg.Client({connectionString:fixtureUrl.replace('rosie_identity_owner@','rosie_iam_runtime@')});
  await runtime.connect();t.after(()=>runtime.end());
  assert.equal((await runtime.query('SELECT current_user')).rows[0].current_user,'rosie_iam_runtime');
  await assert.rejects(runtime.query("INSERT INTO public.native_core_rosie_id_binding(issuer_subject,local_subject) VALUES ('central-subject','existing-staging')"),/permission denied/);
  await owner.query(`INSERT INTO public."user" VALUES ('existing-staging',true,false);
    INSERT INTO public.native_core_operator_grants VALUES ('existing-staging','administrator','rosie-core-internal',null,now()+interval '1 hour');
    INSERT INTO public.native_core_rosie_id_binding(issuer_subject,local_subject) VALUES ('central-subject','existing-staging')`);
  async function signIn() {
    const {sso,start}=await fixture({databasePool:runtime});
    const flow=await start();
    const response=await sso.handle(new Request(flow.url,{headers:{cookie:flow.flowCookie}}));
    return {sso,response};
  }
  assert.equal((await signIn()).response.status,403);
  await owner.query("INSERT INTO public.native_core_customer_staging_access VALUES ('existing-staging','seat-one',null,now()+interval '1 hour')");
  const {sso,response}=await signIn();assert.equal(response.status,303);
  const cookie=response.headers.getSetCookie().find(c=>c.startsWith('__Host-rosie-staging-session=')).split(';',1)[0];
  const request=new Request(origin+'/native/session',{headers:{cookie}});
  assert.equal((await sso.getOperator(request)).subject,'existing-staging');
  await owner.query("UPDATE public.native_core_operator_grants SET revoked_at=now()");
  assert.equal(await sso.getOperator(request),null);
  await owner.query("UPDATE public.native_core_operator_grants SET revoked_at=NULL");
  await owner.query("INSERT INTO public.native_core_customer_staging_access VALUES ('existing-staging','seat-two',null,now()+interval '1 hour')");
  assert.equal(await sso.getOperator(request),null);
  await owner.query("UPDATE public.native_core_customer_staging_access SET revoked_at=now() WHERE seat_id='seat-two'");
  assert.equal((await sso.getOperator(request)).grant,'administrator');
  await owner.query("DELETE FROM public.native_core_rosie_id_binding WHERE issuer_subject='central-subject'");
  assert.equal(await sso.getOperator(request),null);
});
