import {readFile,stat} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {createCoreAuth,authError} from './core-auth.mjs';
import {createFunctions} from './functions.mjs';

const json=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'private, no-store'}});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const security={
  'x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin',
  'permissions-policy':'camera=(), microphone=(self "https://core.rosieai.tech"), geolocation=()',
  'content-security-policy':"default-src 'self'; script-src 'self' https://core.rosieai.tech; style-src 'self' 'unsafe-inline' https://core.rosieai.tech; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://core.rosieai.tech; frame-src https://core.rosieai.tech; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
};
async function input(request) {
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw authError(415,'json_body_required');
  const value=await request.json().catch(()=>{throw authError(400,'invalid_json');});
  if(!value||typeof value!=='object'||Array.isArray(value))throw authError(400,'request_object_required');
  return value;
}
export function createApp({store,coreOrigin,publicOrigin,secret,environment='staging',dist,fetcher,release='unversioned'}) {
  const auth=createCoreAuth({coreOrigin,publicOrigin,secret,environment,sessions:store,fetcher});
  const invoke=createFunctions({store});
  const root=resolve(dist);
  async function handle(request) {
    const url=new URL(request.url);
    if(url.origin!==publicOrigin)throw authError(403,'product_origin_required');
    if(request.method==='GET' && url.pathname==='/health') {
      let database;try{database=await store.health();}catch{database={ok:false};}
      return json({ok:database.ok===true,service:'insureiq-native',environment,release,
        core_contract:'rosie.core.workspace.v1',database_ready:database.ok===true,
        commercial_activation:false},database.ok?200:503);
    }
    if(request.method==='GET'&&url.pathname==='/auth/core/start')return auth.begin(request);
    if(request.method==='GET'&&url.pathname==='/auth/core/callback')return auth.callback(request);
    if(url.pathname.startsWith('/api/insureiq/')) {
      if(request.method==='POST'&&url.pathname==='/api/insureiq/auth/logout')return auth.logout(request);
      const actor=await auth.authenticate(request);
      if(request.method==='GET'&&url.pathname==='/api/insureiq/auth/me') {
        const user=await store.profile(actor.scope);
        return json({contract:'rosie.core.workspace.v1',user,
          workspace:{id:actor.scope.workspaceId,tenant_id:actor.scope.tenantId,environment:actor.scope.environment},
          csrfToken:actor.session.csrfToken,supportSession:actor.session.supportSession});
      }
      if(request.method!=='POST')throw authError(405,'method_not_allowed');
      auth.assertCsrf(request,actor);
      if(url.pathname==='/api/insureiq/files')throw Object.assign(authError(503,'file_storage_not_connected'),
        {publicMessage:'Private document storage must be connected to the native agency before files can be uploaded.'});
      const body=await input(request);
      const entity=/^\/api\/insureiq\/entities\/([A-Z][A-Za-z0-9]{0,63})$/.exec(url.pathname);
      if(entity) {
        const allowed=new Set(['operation','id','data','filter','sort','limit','skip','groupBy']);
        if(Object.keys(body).some(k=>!allowed.has(k)))throw authError(400,'unsupported_request_field');
        return json(await store.executeEntity({...body,scope:actor.scope,entity:entity[1]}));
      }
      const operation=/^\/api\/insureiq\/functions\/([A-Za-z][A-Za-z0-9]{0,79})$/.exec(url.pathname);
      if(operation)return json(await invoke(operation[1],body,actor.scope));
      throw authError(404,'operation_not_found');
    }
    if(!['GET','HEAD'].includes(request.method))throw authError(405,'method_not_allowed');
    if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/auth/'))throw authError(404,'route_not_found');
    let pathname;try{pathname=decodeURIComponent(url.pathname);}catch{throw authError(400,'invalid_path');}
    if(pathname.includes('\0')||pathname.includes('\\')||pathname.split('/').some(p=>p.startsWith('.')))throw authError(404,'route_not_found');
    let path=resolve(root,'.'+pathname);
    if(!path.startsWith(root+sep)&&path!==root)throw authError(404,'route_not_found');
    const extension=/\.[a-z0-9]+$/i.exec(pathname)?.[0]?.toLowerCase();
    if(extension&&!Object.hasOwn(mime,extension))throw authError(404,'route_not_found');
    if(!extension)path=resolve(root,'index.html');
    let content;try{if(!(await stat(path)).isFile())throw Error();content=await readFile(path);}catch{throw authError(404,'route_not_found');}
    return new Response(request.method==='HEAD'?null:content,{headers:{
      'content-type':mime[extension||'.html'],
      'cache-control':extension&&pathname.startsWith('/assets/')?'public, max-age=3600':'no-store',
    }});
  }
  return async request=>{
    let response;
    try{response=await handle(request);}
    catch(error){
      const status=Number.isInteger(error.status)&&error.status>=400&&error.status<=599?error.status:500;
      const code=status===500?'operation_failed':String(error.code||'request_failed').slice(0,100);
      const message=error.publicMessage||(error.name==='InsureStoreError'?error.message:code);
      response=json({error:message,code},status);
      // No bodies, tokens, query strings, record IDs, PII or raw database errors.
      if(status>=500)console.error(JSON.stringify({event:'insure_request_failed',status,code}));
    }
    const headers=new Headers(response.headers);
    for(const [name,value] of Object.entries(security))if(!headers.has(name))headers.set(name,value);
    if(publicOrigin.startsWith('https:'))headers.set('strict-transport-security','max-age=31536000; includeSubDomains');
    return new Response(response.body,{status:response.status,headers});
  };
}
