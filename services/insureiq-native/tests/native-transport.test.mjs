import test, {beforeEach, after} from 'node:test';
import assert from 'node:assert/strict';
import {nativeClient, nativeRequest, readNativeSession, forgetNativeSession, startCoreSignIn} from '../src/api/nativeClient.js';

const originalFetch=globalThis.fetch;
const originalWindow=globalThis.window;
const workspaceId='90000000-0000-4000-8000-000000000001';
const session={contract:'rosie.core.workspace.v1',user:{id:'test-user',agency_id:workspaceId,seat_role:'agent'},workspace:{id:workspaceId},csrfToken:'synthetic-csrf-for-unit-test',supportSession:'90000000-0000-4000-8000-000000000002'};
const json=(body,status=200)=>Response.json(body,{status});
let calls,assigned;

beforeEach(()=>{
 forgetNativeSession();calls=[];assigned=[];
 globalThis.window=new EventTarget();
 window.location={origin:'https://insure.example',search:'',assign:value=>assigned.push(value)};
});
after(()=>{globalThis.fetch=originalFetch;globalThis.window=originalWindow});
function installFetch(handler){globalThis.fetch=async(url,options)=>{calls.push({url,options});return handler(url,options)}}

test('parallel entity calls share session bootstrap and send CSRF with same-origin cookies',async()=>{
 installFetch((url)=>url.endsWith('/auth/me')?json(session):json({items:[]}));
 const result=await Promise.all([
  nativeClient.entities.Prospect.filter({agency_id:workspaceId},{sort:'-created_date',limit:20}),
  nativeClient.entities.Client.filter({agency_id:workspaceId},'-updated_date',10,0),
 ]);
 assert.equal(calls.filter(c=>c.url.endsWith('/auth/me')).length,1);
 assert.deepEqual(result,[{items:[]},{items:[]}]);
 for(const call of calls){
  assert.ok(call.url.startsWith('/api/insureiq/'));
  assert.equal(call.options.credentials,'same-origin');
  assert.equal(call.options.headers.Authorization,undefined);
 }
 const entityCalls=calls.filter(c=>c.url.includes('/entities/'));
 assert.equal(entityCalls[0].options.headers['X-CSRF-Token'],session.csrfToken);
 assert.deepEqual(JSON.parse(entityCalls[0].options.body),{operation:'filter',filter:{agency_id:workspaceId},sort:'-created_date',limit:20});
 assert.deepEqual(JSON.parse(entityCalls[1].options.body),{operation:'filter',filter:{agency_id:workspaceId},sort:'-updated_date',limit:10,skip:0});
});

test('a workspace mismatch prevents mutations instead of accepting browser scope',async()=>{
 installFetch(()=>json({...session,workspace:{id:'different-workspace'}}));
 await assert.rejects(nativeClient.entities.Prospect.create({agency_id:workspaceId,full_name:'Unit test fixture'}),error=>error.status===401);
 assert.equal(calls.length,1);
 assert.equal(calls[0].url,'/api/insureiq/auth/me');
});

test('a stale session response cannot restore authorization after session replacement',async()=>{
 let finish;
 globalThis.fetch=()=>new Promise(resolve=>{finish=resolve});
 const pending=readNativeSession();
 forgetNativeSession();
 finish(json(session));
 await assert.rejects(pending,error=>error.status===401&&error.data.error==='core_session_changed');
});

test('functions wrap genuine server results and never convert provider failures into success',async()=>{
 installFetch((url)=>{
  if(url.endsWith('/auth/me'))return json(session);
  if(url.endsWith('/convertProspect'))return json({client_id:'synthetic-client',already_converted:false});
  return json({error:'Native voice provider is not enrolled.',code:'native_capability_unavailable'},501);
 });
 assert.deepEqual(await nativeClient.functions.invoke('convertProspect',{prospect_id:'synthetic-prospect',policies:[]}),{data:{client_id:'synthetic-client',already_converted:false}});
 await assert.rejects(nativeClient.functions.invoke('insureDialer',{action:'token'}),error=>error.status===501&&error.response.data.code==='native_capability_unavailable');
 assert.equal(calls.filter(c=>c.url.endsWith('/insureDialer')).length,1);
});

test('401 clears the session and does not replay a mutation',async()=>{
 let expired=0;
 window.addEventListener('insureiq:session-expired',()=>expired++);
 installFetch((url)=>url.endsWith('/auth/me')?json(session):json({error:'Sign in again'},401));
 await assert.rejects(nativeClient.entities.Prospect.update('test-record',{stage:'contacted'}),error=>error.status===401);
 assert.equal(expired,1);
 assert.equal(calls.filter(c=>c.url.includes('/entities/')).length,1);
 await readNativeSession();
 assert.equal(calls.filter(c=>c.url.endsWith('/auth/me')).length,2);
});

test('native API paths cannot target another origin',async()=>{
 installFetch(()=>{throw new Error('Unexpected network request')});
 await assert.rejects(nativeRequest('//untrusted.example/api',{body:{}}),TypeError);
 await assert.rejects(nativeRequest('https://untrusted.example/api',{body:{}}),TypeError);
 await assert.rejects(nativeRequest('/\\untrusted.example',{body:{}}),TypeError);
 assert.equal(calls.length,0);
});

test('Core sign-in starts at the product server with only the validated workspace selector',()=>{
 window.location.search='?core_workspace='+workspaceId+'&access_token=never-forward-me';
 startCoreSignIn('/prospects');
 let url=new URL(assigned[0]);
 assert.equal(url.origin,window.location.origin);
 assert.equal(url.pathname,'/auth/core/start');
 assert.equal(url.searchParams.get('core_workspace'),workspaceId);
 assert.equal(url.searchParams.get('returnTo'),'/prospects');
 assert.equal(url.searchParams.get('access_token'),null);
 startCoreSignIn('//untrusted.example');
 url=new URL(assigned[1]);
 assert.equal(url.searchParams.get('returnTo'),'/');
});
