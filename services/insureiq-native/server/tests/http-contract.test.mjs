import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,randomUUID} from 'node:crypto';
import {createApp} from '../app.mjs';

test('HTTP routes retain server scope, hide credentials, enforce CSRF and protect source files',async()=>{
  const directory=await mkdtemp(join(tmpdir(),'insure-http-'));
  await writeFile(join(directory,'index.html'),'<!doctype html><title>InsureIQ</title>');
  const origin='https://insure.example.test',secret=randomBytes(32).toString('base64url'),token=randomBytes(32).toString('base64url');
  const context={contract:'rosie.core.workspace.v1',appId:'insureiq',tenantId:randomUUID(),workspaceId:randomUUID(),userId:randomUUID(),seatId:randomUUID(),role:'owner',environment:'staging',expiresAt:new Date(Date.now()+3600000).toISOString()};
  const sessions=new Map(),witness=[];
  const store={async putSession(row){sessions.set(row.digest,row)},async getSession(id){return sessions.get(id)},async deleteSession(id){sessions.delete(id)},
    async health(){return {ok:true}},async profile(s){return {id:s.userId,agency_id:s.workspaceId}},
    async executeEntity(input){witness.push(input);return {items:[]}}};
  const app=createApp({store,coreOrigin:'https://core.example.test',publicOrigin:origin,secret,dist:directory,
    fetcher:async url=>Response.json(url.endsWith('/exchange')?{token,context}:context)});
  try{
    assert.equal((await app(new Request(origin+'/api/insureiq/auth/me'))).status,401);
    const start=await app(new Request(origin+'/auth/core/start?core_workspace='+context.workspaceId));
    assert.equal(start.headers.get('referrer-policy'),'no-referrer');
    const state=new URL(start.headers.get('location')).searchParams.get('state');
    const callback=await app(new Request(origin+'/auth/core/callback?core_code='+randomBytes(32).toString('base64url')+'&state='+state,
      {headers:{cookie:start.headers.getSetCookie()[0].split(';')[0]}}));
    assert.equal(callback.status,303);assert.equal(callback.headers.get('referrer-policy'),'no-referrer');
    const cookie=callback.headers.getSetCookie()[0].split(';')[0];
    const me=await app(new Request(origin+'/api/insureiq/auth/me',{headers:{cookie}}));
    const user=await me.json();assert.equal(user.workspace.id,context.workspaceId);
    assert.ok(!JSON.stringify(user).includes(token));assert.ok(!JSON.stringify(user).includes(secret));
    const request=(body,csrf=user.csrfToken,from=origin)=>new Request(origin+'/api/insureiq/entities/Lead',{method:'POST',headers:{cookie,origin:from,'content-type':'application/json','x-csrf-token':csrf},body:JSON.stringify(body)});
    assert.equal((await app(request({operation:'list',scope:{workspaceId:randomUUID()}}))).status,400);
    assert.equal((await app(request({operation:'list'},'invalid'))).status,403);
    assert.equal((await app(request({operation:'list'},user.csrfToken,'https://evil.test'))).status,403);
    assert.equal((await app(request({operation:'list'}))).status,200);
    assert.equal(witness.length,1);assert.equal(witness[0].scope.workspaceId,context.workspaceId);assert.equal(witness[0].entity,'Lead');
    for(const path of ['/server/index.mjs','/.env','/recovery/source.zip','/assets/index.js.map'])assert.equal((await app(new Request(origin+path))).status,404);
    assert.equal((await app(new Request(origin+'/prospects/'+randomUUID()))).status,200);
    assert.equal((await app(new Request('https://evil.test/'))).status,403);
  }finally{await rm(directory,{recursive:true,force:true});}
});
