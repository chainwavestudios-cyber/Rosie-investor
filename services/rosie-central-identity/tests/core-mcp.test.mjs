import assert from 'node:assert/strict';
import {generateKeyPair,SignJWT} from 'jose';
import test from 'node:test';
import {createCoreMcp} from '../core-mcp/index.mjs';
import {chatgptClient,verifyChatGPTAssertion} from '../core-mcp/oauth.mjs';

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
