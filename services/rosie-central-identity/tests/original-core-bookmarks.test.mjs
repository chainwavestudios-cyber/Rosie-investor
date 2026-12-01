import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createIdentityServer} from '../server.mjs';

test('existing staging bookmarks open their original Core browser routes',async t=>{
  const server=createIdentityServer({ROSIE_NATIVE_CORE_CUSTOMER_FOUNDATION_ENABLED:'true'}).listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  for (const [path,destination] of [['/native/operations','/dashboard'],['/native/operations/preview','/'],['/native/customer/home','/customer/home']]) {
    const res=await fetch(base+path,{redirect:'manual',headers:{accept:'text/html,application/xhtml+xml'}});
    assert.equal(res.status,302);
    assert.equal(res.headers.get('location'),destination);
  }
  const api=await fetch(base+'/native/customer/home',{redirect:'manual',headers:{accept:'application/json'}});
  assert.equal(api.status,503,'the native API retains its own disabled-identity response');
});
