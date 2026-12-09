import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {once, EventEmitter} from 'node:events';
import {setTimeout as pause} from 'node:timers/promises';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {WebSocket} from 'ws';
import {createNativeHttpProxy, startNativeHost} from './native-host.mjs';

async function listen(server) { server.listen(0, '127.0.0.1'); await once(server,'listening'); return server.address().port; }
async function close(server) { server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); }
const quiet = {error(){},log(){}};

test('disabled native host preserves the original HTTP fallback and starts no child', async () => {
  let spawned = false;
  const host = startNativeHost({env:{INSUREIQ_NATIVE_ENABLED:'false'},spawnChild(){spawned=true;throw Error('unexpected spawn');},log:quiet});
  const server = http.createServer(host.handle), port = await listen(server);
  try { const res=await fetch(`http://127.0.0.1:${port}/`); assert.equal(res.status,404);assert.equal(await res.text(),'Not found');assert.equal(spawned,false); }
  finally { await close(server);host.close(); }
});

test('HTTP bridge preserves Host, Origin, XFF, CSRF, cookies and multiple response cookies', async () => {
  let received;
  const upstream=http.createServer(async(req,res)=>{
    const chunks=[];for await(const chunk of req)chunks.push(chunk);
    received={url:req.url,headers:req.headers,body:Buffer.concat(chunks).toString()};
    res.writeHead(200,{'content-type':'application/json','set-cookie':['session=one; HttpOnly; Secure; Path=/','flow=; Max-Age=0; Secure; Path=/auth/core']});res.end('{"observed":true}');
  });
  const upstreamPort=await listen(upstream), proxy=http.createServer(createNativeHttpProxy({port:upstreamPort})),port=await listen(proxy);
  try {
    const res=await fetch(`http://127.0.0.1:${port}/api/insureiq/entities/Lead?query=one`,{method:'POST',headers:{origin:'https://product.example','x-forwarded-for':'192.0.2.1, 198.51.100.4','x-csrf-token':'synthetic','content-type':'application/json',cookie:'session=synthetic'},body:'{"operation":"count"}'});
    assert.equal(res.status,200);assert.equal(res.headers.getSetCookie().length,2);
    assert.equal(received.headers.host,`127.0.0.1:${port}`);assert.equal(received.headers.origin,'https://product.example');
    assert.equal(received.headers['x-forwarded-for'],'192.0.2.1, 198.51.100.4');assert.equal(received.headers['x-csrf-token'],'synthetic');assert.equal(received.headers.cookie,'session=synthetic');
    assert.equal(received.url,'/api/insureiq/entities/Lead?query=one');assert.equal(received.body,'{"operation":"count"}');
    const health=await fetch(`http://127.0.0.1:${port}/insureiq-health`);await health.text();assert.equal(received.url,'/health');
    for(const path of ['/media','/media?x=1','/health','/health?x=1'])assert.equal((await fetch(`http://127.0.0.1:${port}${path}`)).status,404);
  } finally { await close(proxy);await close(upstream); }
});

test('unavailable or stalled app produces bounded503 without crashing the public server', async () => {
  const upstream=http.createServer(()=>{}),upstreamPort=await listen(upstream);
  const proxy=http.createServer(createNativeHttpProxy({port:upstreamPort,requestTimeoutMs:40})),port=await listen(proxy);
  try { const res=await fetch(`http://127.0.0.1:${port}/`);assert.equal(res.status,503);assert.deepEqual(await res.json(),{error:'native_app_unavailable'}); }
  finally { await close(upstream); }
  try { assert.equal((await fetch(`http://127.0.0.1:${port}/again`)).status,503); }
  finally { await close(proxy); }
});

test('child receives loopback binding and native configuration without relay credentials; retries are bounded', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const children=[],configs=[];
  const host=startNativeHost({env:{INSUREIQ_NATIVE_ENABLED:'true',PORT:'10000',DATABASE_URL:'synthetic-db',PUBLIC_ORIGIN:'https://product.example',CORE_APP_SECRET:'synthetic-core',INSUREIQ_RELAY_SHARED_SECRET:'must-not-forward',DEEPGRAM_API_KEY:'must-not-forward',INSURE_DOCSYNC_SIGNING_SECRET:'must-not-forward'},log:quiet,
    spawnChild(_executable,args,options){assert.deepEqual(args,['server/index.mjs']);configs.push(options);const child=new EventEmitter();child.kill=()=>{};children.push(child);return child;}});
  try {
    assert.equal(configs[0].env.INSUREIQ_BIND_HOST,'127.0.0.1');assert.equal(configs[0].env.PORT,'3101');assert.equal(configs[0].env.CORE_APP_SECRET,'synthetic-core');
    for(const key of ['INSUREIQ_RELAY_SHARED_SECRET','DEEPGRAM_API_KEY','INSURE_DOCSYNC_SIGNING_SECRET'])assert.equal(configs[0].env[key],undefined);
    for(const delay of [2000,4000,8000]){children.at(-1).emit('exit',1);t.mock.timers.tick(delay);}
    children.at(-1).emit('exit',1);t.mock.timers.tick(120000);assert.equal(children.length,4);
  } finally {host.close();t.mock.timers.reset();}
});

test('relay health and WebSocket rejection remain exact with unavailable native app', async () => {
  const reservation=http.createServer(),port=await listen(reservation);await close(reservation);
  const nativeReservation=http.createServer(),nativePort=await listen(nativeReservation);await close(nativeReservation);
  const env={...process.env,PORT:String(port),INSUREIQ_NATIVE_ENABLED:'true',INSUREIQ_NATIVE_PORT:String(nativePort),DATABASE_URL:'',CORE_APP_SECRET:'',PUBLIC_ORIGIN:'',INSUREIQ_RELAY_WSS:'wss://relay.example/media',INSUREIQ_RELAY_SHARED_SECRET:'x'.repeat(40),DEEPGRAM_API_KEY:'y'.repeat(20),INSURE_DOCSYNC_SIGNING_SECRET:'',INSURE_DOCSYNC_CORE_URL:''};
  const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env,stdio:['ignore','pipe','pipe']});
  child.stdout.resume();child.stderr.resume();
  try {
    let response;for(let i=0;i<50;i++){try{response=await fetch(`http://127.0.0.1:${port}/health`);break;}catch{await pause(30);}}
    assert(response,'Relay must start independently of native startup failure');assert.equal(response.status,200);
    assert.deepEqual(await response.json(),{ok:true,relay:'insureiq-call-media',configured:true,active_streams:0});
    assert.equal((await fetch(`http://127.0.0.1:${port}/`)).status,503);
    assert.equal((await fetch(`http://127.0.0.1:${port}/media`)).status,404);
    for(const [path,headers] of [['/media',{}],['/other',{'x-twilio-signature':'synthetic'}],['/media?x=1',{'x-twilio-signature':'synthetic'}]]) {
      const status=await new Promise((resolve,reject)=>{
        const socket=new WebSocket(`ws://127.0.0.1:${port}${path}`,{headers});
        const timeout=setTimeout(()=>reject(Error('No upgrade rejection')),1200);
        socket.once('unexpected-response',(_,res)=>{clearTimeout(timeout);res.resume();socket.terminate();resolve(res.statusCode);});
        socket.once('error',()=>{});
      });assert.equal(status,403);
    }
    assert.equal((await fetch(`http://127.0.0.1:${port}/health`)).status,200);
  } finally {child.kill('SIGTERM');await Promise.race([once(child,'exit'),pause(1000)]);}
});

test('additive source patch leaves the full stream authorization/processing implementation intact', async () => {
  const current=await readFile(new URL('./server.mjs',import.meta.url),'utf8');
  const digest=value=>createHash('sha256').update(value).digest('hex');
  // Pinned to relay c8e34bf7342591b4a747bfc30dd00707b0af18ad.
  const marker="const wss=new WebSocketServer";
  assert.equal(digest(current.slice(current.indexOf(marker))),'ab4620507573e6d93c96640eb906862023300fa85e0731978161ac42117c7d74');
  const healthStart=" if(req.url==='/health'){",healthEnd=" }else{";
  const block=s=>s.slice(s.indexOf(healthStart),s.indexOf(healthEnd));
  assert.equal(digest(block(current)),'76769b8b13015d7624b4b59cd162fd22cf0280ba489d5ead0de0d722938c3870');
});
