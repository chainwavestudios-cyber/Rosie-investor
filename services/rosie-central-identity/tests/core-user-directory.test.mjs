import assert from 'node:assert/strict';
import {test} from 'node:test';
import {listCoreUsers} from '../core/user-directory.mjs';

const origin = 'https://native-core.example.test';
const current = {actor:{subject:'admin',organization:'rosie-core-internal',grant:'administrator',mfaReady:true},access:{seat_id:'seat'}};
const request = (query='', init) => new Request(origin+'/native/exact-api/admin/users'+query,init);

test('the central user directory checks MFA and a current seat without returning internal IDs',async()=>{
  let queries = 0;
  const identity = {
    auth: {api:{getSession:async ({query})=>{
      assert.equal(query.disableCookieCache,true);
      return {session:{id:'live-session'},user:{id:'admin'}};
    }}},
    pool: {query:async (sql,params)=>{
      queries++;
      assert.match(sql,/m\.session_id = s\.id/);
      assert.match(sql,/g\.revoked_at IS NULL/);
      assert.match(sql,/a\.revoked_at IS NULL/);
      assert.match(sql,/other\.subject = u\.id AND other\.seat_id <> a\.seat_id/);
      assert.deepEqual(params,['live-session','admin','seat','prior']);
      return {rows:[{allowed:true,users:[{id:'private-id',email:'sample@example.test',name:'Sample',role:'customer',status:'active'}]}]};
    }},
  };
  assert.equal((await listCoreUsers(request(),{identity,origin})).status,401);
  assert.equal((await listCoreUsers(request(),{identity,origin,current:{...current,access:null}})).status,403);
  assert.equal((await listCoreUsers(request('',{headers:{'sec-fetch-site':'cross-site'}}),{identity,origin,current})).status,403);
  assert.equal((await listCoreUsers(request('?after=a&after=b'),{identity,origin,current})).status,400);
  assert.equal(queries,0);
  const response = await listCoreUsers(request('?after=prior'),{identity,origin,current});
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  assert.deepEqual(await response.json(),{
    users:[{email:'sample@example.test',name:'Sample',role:'customer',status:'active'}],nextCursor:null,
  });
});
