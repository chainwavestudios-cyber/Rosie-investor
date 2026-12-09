import test from 'node:test';
import assert from 'node:assert/strict';
import {checkProboIdentity} from './probo-api-preflight.mjs';
const token='test-bearer-token-0123456789012345';
const origin='https://probo-staging.example.test/';
const expectedOrgId='org-00000001';
const response=(data,status=200)=>new Response(JSON.stringify({data}),{status});
const cfg={origin,bearerToken:token,expectedOrgId};
test('read-only identity and organization matching succeeds',async()=>{
 const result=await checkProboIdentity({...cfg,send:async(url,opts)=>{
  assert.equal(url,'https://probo-staging.example.test/api/console/v1/graphql');
  assert.equal(opts.headers.Authorization,'Bearer '+token);
  const q=JSON.parse(opts.body).query;
  return q.includes('Viewer')?response({viewer:{id:'user-000001'}}):
    response({organizations:{nodes:[{id:expectedOrgId,name:'Rosie Test'}]}});
 }});
 assert.equal(result.authenticated,true);assert.equal(result.expectedOrgId,expectedOrgId);
});
test('organization missing denies',async()=>{
 await assert.rejects(checkProboIdentity({...cfg,send:async(url,opts)=>{
  const q=JSON.parse(opts.body).query;
  return q.includes('Viewer')?response({viewer:{id:'user-000001'}}):response({organizations:{nodes:[]}});
 }}),/probo_expected_org_not_granted/);
});
test('GraphQL errors and insecure origin denied',async()=>{
 await assert.rejects(checkProboIdentity({...cfg,origin:'http://probo-staging.example.test/'}),/invalid_probo_origin/);
 await assert.rejects(checkProboIdentity({...cfg,send:async()=>new Response(JSON.stringify({data:{},errors:[{message:'Forbidden'}]}),{status:200})}),/probo_graphql_rejected/);
});

test('oversized streamed response is cancelled before buffering remaining chunks',async()=>{
 let cancelled=false,reads=0;
 const body=new ReadableStream({
  pull(controller){reads++;controller.enqueue(new Uint8Array(65537));},
  cancel(){cancelled=true;}
 });
 await assert.rejects(checkProboIdentity({...cfg,send:async()=>new Response(body)}),/probo_api_response_too_large/);
 assert.equal(cancelled,true);assert.ok(reads<=3);
});
test('preflight supplies bounded abort signal to the fetch implementation',async()=>{
 await assert.rejects(checkProboIdentity({...cfg,timeoutMs:100,send:async(url,opts)=>{
  assert.ok(opts.signal instanceof AbortSignal);
  await new Promise((resolve,reject)=>{
   const keepAlive=setTimeout(()=>reject(Error('missing_abort')),1000);
   opts.signal.addEventListener('abort',()=>{clearTimeout(keepAlive);reject(opts.signal.reason);},{once:true});
  });
 }}),{name:'TimeoutError'});
 await assert.rejects(checkProboIdentity({...cfg,timeoutMs:0}),/invalid_probo_preflight_options/);
});

test('coercible expected organization is rejected before token transmission',async()=>{
 let calls=0;
 await assert.rejects(checkProboIdentity({...cfg,expectedOrgId:{toString:()=>expectedOrgId},send:async()=>{calls++;return response({});}}),/missing_probo_auth_configuration/);
 assert.equal(calls,0);
});
test('blank viewer and malformed GraphQL errors cannot prove authentication',async()=>{
 await assert.rejects(checkProboIdentity({...cfg,send:async()=>response({viewer:{id:' '}})}),/probo_viewer_unverified/);
 await assert.rejects(checkProboIdentity({...cfg,send:async()=>new Response(JSON.stringify({data:{viewer:{id:'user-000001'}},errors:{message:'Forbidden'}}))}),/probo_graphql_rejected/);
});
test('malformed organization nodes and duplicate exact IDs cannot prove access',async()=>{
 for(const nodes of [[null,{id:expectedOrgId}],[{id:expectedOrgId},{id:expectedOrgId}]]) {
  await assert.rejects(checkProboIdentity({...cfg,send:async(url,opts)=>JSON.parse(opts.body).query.includes('Viewer')?
   response({viewer:{id:'user-000001'}}):response({organizations:{nodes}})}),/probo_(org_list_unverified|expected_org_not_granted)/);
 }
});
