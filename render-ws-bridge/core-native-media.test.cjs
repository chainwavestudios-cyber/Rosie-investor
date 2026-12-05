'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const {EventEmitter} = require('node:events');
const {createNativeCoreMedia} = require('./core-native-media.cjs');

const env = {CORE_ROSIE_RELAY_AUTH:'fixture-core-bearer'.repeat(2), CORE_ROSIE_STREAM_HMAC:'fixture-core-hmac'.repeat(2),
  ROSIE_CORE_DEEPGRAM_API_KEY:'fixture-core-deepgram', ROSIE_CORE_ANTHROPIC_API_KEY:'fixture-core-anthropic',
  ROSIE_CORE_CARTESIA_API_KEY:'fixture-core-cartesia', DEEPGRAM_API_KEY:'fixture-shared-deepgram',
  PLAY_AUTH_TOKEN:'fixture-fronter-readonly', APP_WEBHOOK_URL:'https://fronter.fixture.invalid/media',
  APP_AUTH_TOKEN:'fixture-fronter-bearer', BOB_BRIDGE_ENABLED:'true', BOB_ALLOWED_ORIGINS:'https://bob.fixture.invalid',
  BOB_APP_WEBHOOK_URL:'https://bob.fixture.invalid/functions/bobMediaRelay', BOB_PLAY_AUTH_TOKEN:'fixture-bob-play'.repeat(2),
  BOB_APP_AUTH_TOKEN:'fixture-bob-auth'.repeat(2), BOB_BRIDGE_SESSION_SECRET:'fixture-bob-signing'.repeat(2), LOG_LEVEL:'silent'};
const callSid='CA'+'a'.repeat(32), streamSid='MZ'+'b'.repeat(32), caseKey='patch-'+'c'.repeat(32);
const ids={callSid,streamSid};
function receipt(body) {
  const result={ok:true,contract:'rosie.core.vip.media_receipt.v1',event:body.event,callSid:body.callSid,streamSid:body.streamSid};
  if(body.event!=='stop')result.support_role='captain_patch';
  if(body.event==='patch_handoff')Object.assign(result,{accepted:true,case_key:caseKey});
  return result;
}

test('pins branded callback and exposes the original greeting and pipeline from local constants',async()=>{
  const fetchImpl=async (url,opts)=>{
    assert.equal(url,'https://core.rosieai.tech/native/exact-api/functions/coreRosieVoiceMediaRelay');
    assert.equal(opts.redirect,'error');assert.equal(opts.method,'POST');assert.equal(opts.credentials,'omit');
    assert.ok(opts.signal instanceof AbortSignal);
    assert.equal(opts.headers.authorization,'Bearer '+env.CORE_ROSIE_RELAY_AUTH);
    const body=JSON.parse(opts.body);
    assert.deepEqual(body,{event:'init',...ids,firstName:'Pat'});
    return Response.json(receipt(body));
  };
  const relay=createNativeCoreMedia({env,fetchImpl});
  const bootstrap=await relay.callback({event:'init',...ids,firstName:'Pat',transcript:'unused',endpoint:'https://other.invalid'});
  assert.equal(bootstrap.greeting,'Core Help Desk, Captain Patch here! What seems to be the problem, Pat?');
  assert.equal(bootstrap.support_role,'captain_patch');assert.equal(bootstrap.pipeline.sttModel,'nova-2');
  assert.equal(bootstrap.pipeline.ttsEngine,'cartesia');assert.equal(bootstrap.pipeline.llmModel,'claude-haiku-4-5-20251001');
  assert.doesNotMatch(JSON.stringify(bootstrap),/fixture-|[Ll]ease|[Kk]ey/);
  for(const name of ['deepgram','anthropic','cartesia'])assert.equal(relay.provider(name),env['ROSIE_CORE_'+name.toUpperCase()+'_API_KEY']);
  assert.equal(relay.provider('unrelated'),'');
});

test('handoff binds receipts to the exact call and stop sends no audio or transcript',async()=>{
  const relay=createNativeCoreMedia({env,fetchImpl:async (_url,opts)=>{
    const body=JSON.parse(opts.body);
    assert.deepEqual(body,body.event==='stop'?{event:'stop',...ids}:{event:'patch_handoff',...ids,issueCode:'general_technical'});
    return Response.json(receipt(body));
  }});
  const ack=await relay.callback({event:'patch_handoff',...ids,issueCode:'general_technical'});
  assert.deepEqual(ack,{ok:true,accepted:true,case_key:caseKey,support_role:'captain_patch'});
  assert.deepEqual(await relay.callback({event:'stop',...ids,conversation:['omitted'],recordingBase64:'omitted'}),{ok:true});
  for(const edit of [{streamSid:'MZ'+'0'.repeat(32)},{event:'init'},{case_key:'invalid'},{accepted:false},
    {role:'extra'},{support_role:'other'}]){
    const other=createNativeCoreMedia({env,fetchImpl:async()=>Response.json({...receipt({event:'patch_handoff',...ids}),...edit})});
    await assert.rejects(other.callback({event:'patch_handoff',...ids,issueCode:'general_technical'}),/receipt unavailable/);
  }
});

test('blocks missing credentials, misplaced caller input, unsupported actions and all legacy leases',async()=>{
  const init={event:'init',...ids,firstName:'Pat'};
  for(const invalid of [{...init,firstName:'bad\nname'},{...init,callSid:''},{...init,event:'patch_repair_request'},
    {...init,event:'patch_handoff',issueCode:'unknown'}]){
    await assert.rejects(createNativeCoreMedia({env,fetchImpl:()=>{throw new Error('unexpected i/o')}}).callback(invalid),
      /^(Error: )?(Invalid Core |Unsupported native Core event)/);
  }
  for(const missing of ['ROSIE_CORE_DEEPGRAM_API_KEY','ROSIE_CORE_ANTHROPIC_API_KEY','ROSIE_CORE_CARTESIA_API_KEY','CORE_ROSIE_RELAY_AUTH']){
    const relay=createNativeCoreMedia({env:{...env,[missing]:''},fetchImpl:assert.fail});
    await assert.rejects(relay.callback(init),/providers unavailable|bearer unavailable/);
  }
  for(const response of [Response.json({...receipt(init),providerLease:{system:'unexpected'}}),
    Response.json({...receipt(init),contract:'other'}),new Response('{'),new Response('secret',{status:302}),
    new Response('a'.repeat(2049),{headers:{'content-type':'application/json'}})]){
    const relay=createNativeCoreMedia({env,fetchImpl:async()=>response});
    await assert.rejects(relay.callback(init),{message:'Native Core media receipt unavailable'});
  }
});

// Evaluate the real patched entry point with inert framework adapters. No sockets, provider traffic,
// process environment, worker timers or external secrets are involved.
function boot(fakeEnv=env,denyHandoff=false) {
  const routes=new Map(), calls=[];
  let verifiedCoreStart;
  const express=()=>({use(){},get(path,fn){routes.set('GET '+path,fn);},post(path,fn){routes.set('POST '+path,fn);}});
  express.json=()=>()=>{};
  class Wss extends EventEmitter {constructor(options){super();this.path=options.path;this.clients=new Set();}}
  const inertServer=Object.assign(new EventEmitter(),{listen(){},close(){}});
  const fetchImpl=async(url,options)=>{
    const body=JSON.parse(options.body);calls.push({url,headers:options.headers,body});
    if(url.startsWith('https://core.rosieai.tech/')){
      if(denyHandoff && body.event==='patch_handoff')return new Response('',{status:403});
      return Response.json(receipt(body));
    }
    return Response.json({ok:true});
  };
  const locals={
    express, http:{createServer:()=>inertServer}, ws:{WebSocket:class {},WebSocketServer:Wss}, crypto:require('node:crypto'),
    './core-native-media.cjs':{createNativeCoreMedia:({env})=>createNativeCoreMedia({env,fetchImpl}),SYSTEM:'local system'},
    './managed-voice-agent.cjs':{}, './core-support-routing.cjs':{},
    './insureiq-bob-adapter.cjs':{installInsureIqBobTransport:()=>({path:'/insureiq/bob/ws',wss:new Wss({path:'/insureiq/bob/ws'})})},
  };
  const scope={process:{env:fakeEnv,on(){}},require:name=>{if(!locals[name])throw Error('unexpected module '+name);return locals[name];},
    module:{exports:{}},console,Buffer,URL,URLSearchParams,AbortSignal,fetch:fetchImpl,setInterval:()=>({unref(){}})};
  runInNewContext(readFileSync(join(__dirname,'core-voice-adapter.cjs'),'utf8'),scope);
  const {installRosieCoreVoice}=scope.module.exports;
  locals['./core-voice-adapter.cjs']={installRosieCoreVoice(options){
    verifiedCoreStart=options.onStart;return installRosieCoreVoice(options);
  }};
  const server=readFileSync(join(__dirname,'server.js'),'utf8');
  const exposed=runInNewContext(server+'\n;({callRelay,streams,coreVoice,handleStreamStart})',scope);
  return {routes,calls,verifiedCoreStart,...exposed};
}
async function route(fn,headers={},body={}) {
  const reply={code:200,data:null,status(value){this.code=value;return this;},set(){return this;},json(value){this.data=value;return this;}};
  await fn({headers,body},reply);return reply;
}

test('real bridge distinguishes native Core, legacy Fronter and BOB callback dispatch',async()=>{
  const {calls,callRelay}=boot();
  await callRelay({event:'stop',...ids,_coreTransport:true,conversation:['private'],recordingBase64:'private'});
  await callRelay({event:'stop',...ids,_bobTransport:true});
  await callRelay({event:'stop',...ids});
  assert.deepEqual(calls.map(c=>c.url),['https://core.rosieai.tech/native/exact-api/functions/coreRosieVoiceMediaRelay',
    env.BOB_APP_WEBHOOK_URL,env.APP_WEBHOOK_URL]);
  assert.deepEqual(calls.map(c=>c.headers.authorization||c.headers.Authorization),
    [env.CORE_ROSIE_RELAY_AUTH,env.BOB_APP_AUTH_TOKEN,env.APP_AUTH_TOKEN].map(k=>'Bearer '+k));
  assert.deepEqual(calls[0].body,{event:'stop',...ids});
});

test('real Core runtime exposes key-presence only and keeps existing modes available if Core keys are absent',async()=>{
  for(const configured of [true,false]){
    const {routes,streams,callRelay}=boot(configured?env:{...env,ROSIE_CORE_CARTESIA_API_KEY:''});
    const runtime=routes.get('GET /core/runtime');
    assert.equal((await route(runtime)).code,401);
    const status=await route(runtime,{authorization:'Bearer '+env.CORE_ROSIE_RELAY_AUTH});
    assert.equal(status.code,configured?200:503);
    assert.equal(status.data.ready,configured);assert.equal(status.data.version,'rosie-core-voice-v2');
    assert.equal(status.data.callback_policy,'branded_native_core_only');assert.equal(status.data.providers.cartesia,configured);
    assert.doesNotMatch(JSON.stringify(status.data),/fixture-|https?:/);
    streams.set(streamSid,{core:true,startedAt:1,callSid,state:'fixture'});
    const auth={authorization:'Bearer '+env.PLAY_AUTH_TOKEN};
    assert.equal((await route(routes.get('GET /runtime'),auth)).data.calls.length,0);
    assert.equal((await route(routes.get('POST /play'),auth,{streamSid})).code,403);
    if(!configured)await assert.rejects(callRelay({event:'stop',...ids}),/bridge disabled/);
    assert.equal((await route(routes.get('GET /bob/runtime'),{authorization:'Bearer '+env.BOB_PLAY_AUTH_TOKEN})).code,200);
  }
});

test('Core stream initialization requires the dedicated transport and a durable call receipt before audio',async()=>{
  const {calls,verifiedCoreStart,handleStreamStart,streams}=boot(env,true);
  const closes=[];
  const ws={close:(code,message)=>closes.push([code,message])};
  await verifiedCoreStart(ws,streamSid,{streamSid,callSid,customParameters:{leadId:'rosie_core_vip',firstName:'Pat'}});
  assert.deepEqual(calls.map(c=>c.body.event),['init','patch_handoff']);
  assert.equal(streams.get(streamSid).core,true);
  assert.equal(streams.get(streamSid).state,'error');
  assert.equal(streams.get(streamSid).dgWs,null);
  assert.deepEqual(closes,[[1011,'Core session initialization failed']]);
  const other='MZ'+'d'.repeat(32);
  await handleStreamStart(ws,other,{streamSid:other,callSid,customParameters:{leadId:'other'}});
  assert.equal(calls.at(-1).url,env.APP_WEBHOOK_URL);
  assert.equal(streams.get(other).core,false);
  assert.equal(streams.get(other).browser,false);
});

test('context-enabled Patch receives the ticket and only bounded diagnostic events from Core',async()=>{
  const context={ticket_id:'5f41fa8a-7894-4056-bc4b-c9fb6d0b2b33',product:'core',
    activity:[{event_type:'api_failure',page_path:'/projects/:id',element:'save',message:'HTTP_503'}]};
  const init={event:'init',...ids,firstName:'Pat'};
  const make=patch=>createNativeCoreMedia({env:{...env,CORE_VIP_TICKET_CONTEXT:'true'},fetchImpl:async(url,opts)=>{
    assert.equal(opts.headers['x-rosie-support-context'],'1');
    return Response.json({...receipt(init),...context,...patch});
  }});
  assert.deepEqual((await make({}).callback(init)).support_context,context);
  for(const patch of [{ticket_id:''},{activity:[{...context.activity[0],page_path:'/untrusted/123'}]},
    {activity:[{...context.activity[0],message:'arbitrary caller text'}]}])
    await assert.rejects(make(patch).callback(init),/receipt unavailable/);
});
