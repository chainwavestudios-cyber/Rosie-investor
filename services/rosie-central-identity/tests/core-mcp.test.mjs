import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';
import {generateKeyPair,SignJWT} from 'jose';
import test from 'node:test';
import {createCoreMcp} from '../core-mcp/index.mjs';
import {chatgptClient,chatgptRedirect,verifyChatGPTAssertion} from '../core-mcp/oauth.mjs';
import {createNativeOperatorHandler} from '../native-operator-service.mjs';

const origin='https://core.rosieai.tech';
const resource=origin+'/mcp';
const token='t'.repeat(43);

async function wireJson(response) {
  const body=await response.text();
  return JSON.parse(body.split('\n').find(line=>line.startsWith('data: '))?.slice(6)??body);
}

test('MCP discovery is public but search and fetch require a scoped Core OAuth token',async()=>{
  let reads=0;
  const exactPool={async query(){reads++;return {rows:[{id:'doc:rosie-core-product-bible-native-v5-review',title:'Product Bible'}]};}};
  const identity={pool:{async query(){return {rows:[{scope:'core.read',expiry:Math.floor(Date.now()/1000)+600}]};}}};
  const mcp=createCoreMcp({origin,secret:'local-fixture-only',identity,exactPool});
  const rpc=(method,params,headers={})=>mcp(new Request(resource,{method:'POST',headers:{'content-type':'application/json',
    accept:'application/json, text/event-stream',...headers},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}));
  const metadata=await (await mcp(new Request(origin+'/.well-known/oauth-protected-resource/mcp'))).json();
  assert.equal(metadata.resource,resource);
  const request=new URLSearchParams({response_type:'code',client_id:chatgptClient,redirect_uri:chatgptRedirect,scope:'offline_access core.read',
    code_challenge:'x'.repeat(43),code_challenge_method:'S256',resource,state:'chatgpt-fixture',ui_locales:'en-US'});
  const browserMcp=createCoreMcp({origin,secret:'local-fixture-only',identity:{...identity,getOperator:async()=>null},exactPool});
  const consent=await browserMcp(new Request(resource+'/oauth/authorize?'+request));
  assert.equal(consent.status,200);
  assert.match(await consent.text(),/Continue to Core sign-in/);
  const initialize=await wireJson(await rpc('initialize',{protocolVersion:'2025-11-25',clientInfo:{name:'Rosie test',version:'1'},capabilities:{}}));
  assert.equal(initialize.result.serverInfo.name,'rosie-core');
  const list=await wireJson(await rpc('tools/list',{}));
  assert.deepEqual(list.result.tools.map(t=>t.name),['search','fetch']);
  assert.ok(list.result.tools.every(t=>t.annotations.readOnlyHint&&t._meta.securitySchemes[0].scopes[0]==='core.read'));
  const params={name:'search',arguments:{query:'product bible'}};
  const denied=await wireJson(await rpc('tools/call',params));
  assert.equal(denied.result.isError,true);
  assert.match(denied.result._meta['mcp/www_authenticate'][0],/oauth-protected-resource\/mcp/);
  assert.equal((await rpc('tools/call',params,{authorization:'Bearer invalid'})).status,401);
  assert.equal((await rpc('tools/call',params,{origin:'https://foreign.invalid',authorization:'Bearer '+token})).status,403);
  assert.equal(reads,0);
  const authorized=await wireJson(await rpc('tools/call',params,{authorization:'Bearer '+token}));
  assert.equal(authorized.result.structuredContent.results[0].url,origin+'/mcp/source/doc%3Arosie-core-product-bible-native-v5-review');
  assert.equal(reads,1);
});

test('client assertion verifies ChatGPT identity, audience, expiry, signature and tracking ID',async()=>{
  const {privateKey,publicKey}=await generateKeyPair('RS256');
  const audience=origin+'/mcp/oauth/token';
  const assertion=(subject=chatgptClient,expires='2m',id='fixture-unique')=>new SignJWT({})
    .setProtectedHeader({alg:'RS256'}).setIssuer(chatgptClient).setSubject(subject).setAudience(audience)
    .setIssuedAt().setJti(id).setExpirationTime(expires).sign(privateKey);
  assert.match((await verifyChatGPTAssertion(await assertion(),audience,publicKey)).id,/^[a-f0-9]{64}$/);
  await assert.rejects(verifyChatGPTAssertion(await assertion(),origin+'/other',publicKey));
  await assert.rejects(verifyChatGPTAssertion(await assertion('https://foreign.invalid'),audience,publicKey));
  await assert.rejects(verifyChatGPTAssertion(await assertion(chatgptClient,'10m'),audience,publicKey));
  await assert.rejects(verifyChatGPTAssertion(await assertion(chatgptClient,'2m',''),audience,publicKey));
});

test('native HTTP adapter preserves MCP negotiation and bearer headers',async t=>{
  const exactPool={async query(){return {rows:[{id:'doc:fixture',title:'Local fixture'}]};}};
  const identity={pool:{async query(){return {rows:[{scope:'core.read',expiry:Math.floor(Date.now()/1000)+600}]};}}};
  const mcp=createCoreMcp({origin,secret:'local-fixture-only',identity,exactPool});
  const server=http.createServer(createNativeOperatorHandler({identity,origin,coreMcp:mcp}));
  server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/mcp',{method:'POST',
    headers:{accept:'application/json, text/event-stream','content-type':'application/json','mcp-protocol-version':'2025-11-25',authorization:'Bearer '+token},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'search',arguments:{query:'fixture'}}})});
  assert.equal(response.status,200);
  assert.equal((await wireJson(response)).result.structuredContent.results[0].id,'doc:fixture');
});
