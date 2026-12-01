import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {serveExactSite} from '../exact-site.mjs';
import {acceptanceHost} from '../native-host-config.mjs';

test('the workspace document and script recheck its native TesterIQ seat on every request',async()=>{
  let signedIn=false,seat=false;
  const index=JSON.parse(await readFile(new URL('../exact-web/asset-index.json',import.meta.url),'utf8'));
  const asset=mode=>index.files.find(file=>file.startsWith(mode+'/exact-assets/'+mode+'/')&&file.endsWith('.js')).slice(mode.length);
  const get=(path)=>serveExactSite(new Request(acceptanceHost.origin+path,{headers:signedIn?{cookie:'fixture=only'}:{}}),
    async()=>null,async()=>signedIn?{id:'fixture'}:null,async()=>seat);
  assert.equal((await get('/apps/testeriq')).status,302);
  assert.equal((await get(asset('testeriq'))).status,401);
  signedIn=true;
  assert.match(await (await get('/apps/testeriq')).text(),/\/exact-assets\/tester-gate\//);
  assert.equal((await get(asset('tester-gate'))).status,200);
  assert.equal((await get(asset('testeriq'))).status,403);
  seat=true;
  assert.match(await (await get('/apps/testeriq')).text(),/\/exact-assets\/testeriq\//);
  assert.equal((await get(asset('testeriq'))).status,200);
  assert.equal((await get(asset('application'))).status,403);
  assert.equal((await get(asset('customer'))).status,403);
  seat=false;
  assert.equal((await get(asset('testeriq'))).status,403);
});
