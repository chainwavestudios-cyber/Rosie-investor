import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {createCoreAuth} from '../core-auth.mjs';

const origin='https://insure.example.test',core='https://core.example.test';
const token=()=>randomBytes(32).toString('base64url');
function setup(options={}) {
  const rows=new Map(),calls=[];
  let context={contract:'rosie.core.workspace.v1',appId:'insureiq',userId:randomUUID(),tenantId:randomUUID(),workspaceId:randomUUID(),
    seatId:randomUUID(),role:'owner',environment:'staging',expiresAt:new Date(Date.now()+3600000).toISOString()};
  let denied=false;
  const sessions={async putSession(row){rows.set(row.digest,row)},async getSession(id){return rows.get(id)},async deleteSession(id){rows.delete(id)}};
  const secret=token(),authorityToken=token();
  const fetcher=async(url,init)=>{
    calls.push({url,init});assert.equal(init.redirect,'error');
    assert.equal(init.headers.authorization,'Basic '+Buffer.from('insureiq:'+secret).toString('base64'));
    if(denied)return Response.json({error:'revoked'},{status:401});
    if(url.endsWith('/exchange'))return Response.json({token:authorityToken,context});
    if(url.endsWith('/context'))return Response.json(context);
    if(url.endsWith('/revoke'))return Response.json({ok:true});
    throw Error('Unexpected Core action');
  };
  const auth=createCoreAuth({coreOrigin:core,publicOrigin:origin,secret,sessions,fetcher,...options});
  async function signIn() {
    const begin=auth.begin(new Request(origin+'/auth/core/start?core_workspace='+context.workspaceId));
    const query=new URL(begin.headers.get('location')).searchParams;
    const cookie=begin.headers.getSetCookie()[0].split(';')[0];
    const callback=new Request(origin+'/auth/core/callback?core_code='+token()+'&state='+query.get('state'),{headers:{cookie}});
    const result=await auth.callback(callback);
    const sessionCookie=result.headers.getSetCookie()[0].split(';')[0];
    return {begin,query,cookie,callback,result,sessionCookie};
  }
  return {auth,rows,calls,secret,authorityToken,signIn,get context(){return context},set context(value){context=value},deny(){denied=true}};
}

test('PKCE binds one callback to the requested Core workspace; tokens remain encrypted server-side',async()=>{
  const s=setup(),login=await s.signIn();
  assert.equal(login.result.status,303);assert.equal(login.query.get('app_id'),'insureiq');
  const sent=JSON.parse(s.calls[0].init.body);
  assert.equal(createHash('sha256').update(sent.verifier).digest('base64url'),login.query.get('code_challenge'));
  assert.equal(s.rows.size,1);
  const row=[...s.rows.values()][0];
  assert.ok(!row.ciphertext.includes(s.authorityToken));assert.ok(!row.ciphertext.includes(s.context.userId));
  assert.match(login.result.headers.getSetCookie()[0],/HttpOnly; SameSite=Lax.*; Secure/);
  assert.ok(!login.result.headers.getSetCookie().join().includes(s.authorityToken));
  await assert.rejects(()=>s.auth.callback(login.callback),e=>e.code==='sign_in_request_expired');
  const first=await s.auth.authenticate(new Request(origin+'/',{headers:{cookie:login.sessionCookie}}));
  assert.equal(first.scope.workspaceId,s.context.workspaceId);
  assert.equal(first.scope.agencyId,s.context.workspaceId);
  const count=s.calls.length;
  await s.auth.authenticate(new Request(origin+'/',{headers:{cookie:login.sessionCookie}}));
  assert.equal(s.calls.length,count+1,'every request refreshes Core authority');
});

test('tampered state, duplicate callbacks and wrong-workspace exchanges cannot create a session',async()=>{
  const s=setup(),workspace=s.context.workspaceId;
  const begin=s.auth.begin(new Request(origin+'/auth/core/start?core_workspace='+workspace));
  const query=new URL(begin.headers.get('location')).searchParams,cookie=begin.headers.getSetCookie()[0].split(';')[0];
  const request=state=>new Request(origin+'/auth/core/callback?core_code='+token()+'&state='+state,{headers:{cookie}});
  await assert.rejects(()=>s.auth.callback(request(token())),e=>e.status===401);
  s.context={...s.context,workspaceId:randomUUID()};
  await assert.rejects(()=>s.auth.callback(request(query.get('state'))),e=>e.code==='core_workspace_mismatch');
  assert.equal(s.rows.size,0);
  await assert.rejects(()=>s.auth.callback(request(query.get('state'))),e=>e.status===401);
});

test('Core revocation or workspace rebinding immediately terminates product access',async()=>{
  for(const mode of ['revoke','rebind']) {
    const s=setup(),login=await s.signIn();
    if(mode==='revoke')s.deny();else s.context={...s.context,tenantId:randomUUID()};
    await assert.rejects(()=>s.auth.authenticate(new Request(origin+'/',{headers:{cookie:login.sessionCookie}})),e=>[401,403].includes(e.status));
    assert.equal(s.rows.size,0);
  }
});

test('mutations require matching origin and CSRF; Unicode cannot bypass constant-time comparison',async()=>{
  const s=setup(),login=await s.signIn(),actor=await s.auth.authenticate(new Request(origin+'/',{headers:{cookie:login.sessionCookie}}));
  const mutation=(from,csrf,site='same-origin')=>new Request(origin+'/api/insureiq/entities/Lead',{method:'POST',headers:{cookie:login.sessionCookie,origin:from,'x-csrf-token':csrf,'sec-fetch-site':site}});
  assert.throws(()=>s.auth.assertCsrf(mutation('https://evil.test',actor.session.csrfToken),actor),e=>e.status===403);
  assert.throws(()=>s.auth.assertCsrf(mutation(origin,'é'.repeat(43)),actor),e=>e.code==='csrf_required');
  assert.throws(()=>s.auth.assertCsrf(mutation(origin,actor.session.csrfToken,'cross-site'),actor),e=>e.status===403);
  assert.doesNotThrow(()=>s.auth.assertCsrf(mutation(origin,actor.session.csrfToken),actor));
  const logout=await s.auth.logout(mutation(origin,actor.session.csrfToken),actor);
  assert.equal(logout.status,200);assert.equal(s.rows.size,0);
  assert.match(logout.headers.get('set-cookie'),/Max-Age=0/);
  await assert.rejects(()=>s.auth.authenticate(new Request(origin+'/',{headers:{cookie:login.sessionCookie}})),e=>e.status===401);
});

test('encrypted session tampering, wrong environment and duplicate cookie fail closed',async()=>{
  const s=setup(),login=await s.signIn();
  await assert.rejects(()=>s.auth.authenticate(new Request(origin+'/',{headers:{cookie:login.sessionCookie+'; '+login.sessionCookie}})),e=>e.status===401);
  const row=[...s.rows.values()][0];row.ciphertext=token()+token();
  await assert.rejects(()=>s.auth.authenticate(new Request(origin+'/',{headers:{cookie:login.sessionCookie}})),e=>e.code==='product_session_invalid');
  const other=setup();other.context={...other.context,environment:'production'};
  await assert.rejects(()=>other.signIn(),e=>e.code==='core_workspace_unverified');
});

test('local logout succeeds even when Core revocation is unavailable',async()=>{
  const s=setup(),login=await s.signIn();
  const actor=await s.auth.authenticate(new Request(origin+'/',{headers:{cookie:login.sessionCookie}}));
  s.deny();
  const response=await s.auth.logout(new Request(origin+'/api/insureiq/auth/logout',{method:'POST',headers:{
    cookie:login.sessionCookie,origin,'x-csrf-token':actor.session.csrfToken}}));
  assert.equal(response.status,200);assert.equal(s.rows.size,0);
  assert.match(response.headers.get('set-cookie'),/Max-Age=0/);
});

test('public sign-in allocation is bounded per connecting address',()=>{
  const s=setup(),request=new Request(origin+'/auth/core/start?core_workspace='+s.context.workspaceId,{headers:{'x-forwarded-for':'192.0.2.1'}});
  for(let i=0;i<12;i++)assert.equal(s.auth.begin(request).status,303);
  assert.throws(()=>s.auth.begin(request),e=>e.status===429);
});
