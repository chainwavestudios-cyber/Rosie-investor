import {createHash, createCipheriv, createDecipheriv, randomBytes, randomUUID, timingSafeEqual, hkdfSync} from 'node:crypto';

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const tokenPattern = /^[A-Za-z0-9_-]{43,128}$/;
const hash = value => createHash('sha256').update(value).digest('hex');
const random = () => randomBytes(32).toString('base64url');
export const authError = (status, code) => Object.assign(new Error(code), {status, code});
const safeEqual = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left=Buffer.from(a), right=Buffer.from(b);
  return left.length===right.length && timingSafeEqual(left,right);
};

export function validateCoreContext(context, environment) {
  const actualEnvironment=context?.environment==='prod'?'production':context?.environment;
  if (!context || context.contract !== 'rosie.core.workspace.v1' || context.appId !== 'insureiq' ||
      actualEnvironment !== environment || !['owner','admin','member','viewer','guest'].includes(context.role) ||
      ['userId','tenantId','workspaceId','seatId'].some(key => !uuid.test(context[key] || '')) ||
      !Number.isFinite(Date.parse(context.expiresAt)) || Date.parse(context.expiresAt) <= Date.now()) {
    throw authError(403, 'core_workspace_unverified');
  }
  // Only Core's server-to-server reply is allowed to establish this scope.
  return Object.freeze({...context,environment:actualEnvironment,agencyId:context.workspaceId});
}

export function createCoreAuth({coreOrigin, publicOrigin, secret, environment = 'staging', sessions, fetcher = fetch, now = Date.now}) {
  const core = new URL(coreOrigin), product = new URL(publicOrigin);
  const local = product.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(product.hostname);
  if (core.origin !== coreOrigin || product.origin !== publicOrigin ||
      (core.protocol !== 'https:' && !(local && core.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(core.hostname))) ||
      (product.protocol !== 'https:' && !local) || typeof secret !== 'string' || secret.length < 43 ||
      !['staging','production'].includes(environment) || !sessions) throw Error('insure_core_configuration_required');
  const key = Buffer.from(hkdfSync('sha256', secret, 'rosie-insureiq-v1', 'encrypted-product-session', 32));
  const cookieName = local ? 'insureiq_session' : '__Host-insureiq_session';
  const pendingName = local ? 'insureiq_pending' : '__Host-insureiq_pending';
  const pending = new Map(),starts = new Map();
  const authHeader = 'Basic ' + Buffer.from('insureiq:' + secret).toString('base64');

  function cookie(name, value, seconds) {
    return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${local ? '' : '; Secure'}`;
  }
  function readCookie(request, name) {
    const found = (request.headers.get('cookie') || '').split(';').map(s => s.trim()).filter(s => s.startsWith(name + '='));
    if (found.length !== 1) return null;
    const value = found[0].slice(name.length + 1);
    return tokenPattern.test(value) ? value : null;
  }
  function encrypt(data, digest) {
    const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(Buffer.from(digest));
    const encrypted = Buffer.concat([cipher.update(JSON.stringify(data), 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
  }
  function decrypt(value, digest) {
    const data = Buffer.from(value, 'base64url');
    if (data.length < 29 || data.length > 32768) throw authError(401, 'product_session_invalid');
    const cipher = createDecipheriv('aes-256-gcm', key, data.subarray(0,12));
    cipher.setAAD(Buffer.from(digest)); cipher.setAuthTag(data.subarray(12,28));
    try { return JSON.parse(Buffer.concat([cipher.update(data.subarray(28)), cipher.final()]).toString('utf8')); }
    catch { throw authError(401, 'product_session_invalid'); }
  }
  async function coreRequest(action, body) {
    let response;
    try { response = await fetcher(coreOrigin + '/api/core/v1/' + action, {method:'POST', redirect:'error',
      headers:{'content-type':'application/json', authorization:authHeader}, body:JSON.stringify(body), signal:AbortSignal.timeout(8000)}); }
    catch { throw authError(503, 'core_authority_unavailable'); }
    if (!response.ok) throw authError(response.status === 401 || response.status === 403 ? response.status : 503,
      response.status === 401 || response.status === 403 ? 'core_access_revoked' : 'core_authority_unavailable');
    if (!response.headers.get('content-type')?.includes('application/json')) throw authError(503, 'core_response_invalid');
    const reader = response.body?.getReader();
    if (!reader) throw authError(503, 'core_response_invalid');
    const chunks=[]; let size=0;
    try { for (;;) { const {done,value}=await reader.read(); if(done)break; size+=value.length;
      if(size>32768)throw authError(503,'core_response_invalid'); chunks.push(value); } }
    finally { await reader.cancel().catch(()=>{}); }
    try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { throw authError(503, 'core_response_invalid'); }
  }
  function redirect(location, cookies=[]) {
    const headers = new Headers({location,'cache-control':'no-store','referrer-policy':'no-referrer'});
    for (const value of cookies) headers.append('set-cookie', value);
    return new Response(null,{status:303,headers});
  }
  function assertOrigin(request) {
    if (request.headers.get('origin') !== publicOrigin || request.headers.get('sec-fetch-site') === 'cross-site') throw authError(403,'request_origin_denied');
  }
  function begin(request) {
    const url = new URL(request.url), workspaceId = url.searchParams.get('core_workspace');
    if (!workspaceId) return redirect(coreOrigin + '/portal?product=insureiq');
    if (url.searchParams.getAll('core_workspace').length !== 1 || !uuid.test(workspaceId)) throw authError(400,'core_workspace_required');
    for (const [id, row] of pending) if (row.expiresAt <= now()) pending.delete(id);
    for (const [id, row] of starts) if (row.expiresAt <= now()) starts.delete(id);
    // Render appends the connecting address; ignore any user-supplied prefix.
    // This limits public sign-in allocation, never grants access or identifies a user.
    const client=hash((request.headers.get('x-forwarded-for')||'unforwarded').split(',').at(-1).trim().slice(0,128));
    const rate=starts.get(client)||{count:0,expiresAt:now()+60000};
    if(rate.count>=12||(!starts.has(client)&&starts.size>=1000))throw authError(429,'sign_in_rate_limited');
    rate.count++;starts.set(client,rate);
    const previous=readCookie(request,pendingName);
    if(previous)pending.delete(hash(previous));
    if (pending.size >= 1000) throw authError(503,'sign_in_capacity_reached');
    const desired=url.searchParams.get('returnTo')||'/';
    const returnTo=desired.startsWith('/')&&!desired.startsWith('//')&&!desired.includes('\\')&&desired.length<=1000&&
      !/^\/(?:api|auth)\//.test(desired)&&!/[\u0000-\u001f\u007f]/.test(desired)?desired:'/';
    const pendingToken=random(), state=random(), verifier=random();
    pending.set(hash(pendingToken), {state,verifier,workspaceId,returnTo,expiresAt:now()+600000});
    const params = new URLSearchParams({app_id:'insureiq',workspace_id:workspaceId,state,code_challenge:createHash('sha256').update(verifier).digest('base64url')});
    return redirect(coreOrigin+'/core/authorize?'+params, [cookie(pendingName,pendingToken,600)]);
  }
  async function callback(request) {
    const url=new URL(request.url), pendingToken=readCookie(request,pendingName);
    const row=pendingToken ? pending.get(hash(pendingToken)) : null;
    if (!row || row.expiresAt <= now() || url.searchParams.getAll('state').length !== 1 ||
        url.searchParams.getAll('core_code').length !== 1 || !safeEqual(row.state,url.searchParams.get('state')) ||
        !tokenPattern.test(url.searchParams.get('core_code')||'')) throw authError(401,'sign_in_request_expired');
    pending.delete(hash(pendingToken));
    const result=await coreRequest('exchange',{code:url.searchParams.get('core_code'),verifier:row.verifier});
    const context=validateCoreContext(result.context,environment);
    if(context.workspaceId!==row.workspaceId || !tokenPattern.test(result.token||'')) throw authError(403,'core_workspace_mismatch');
    const raw=random(), digest=hash(raw), expiresAt=context.expiresAt;
    const data={token:result.token,csrfToken:random(),supportSession:randomUUID(),workspaceId:context.workspaceId,
      tenantId:context.tenantId,userId:context.userId,seatId:context.seatId};
    await sessions.putSession({digest,ciphertext:encrypt(data,digest),expiresAt});
    const prior=readCookie(request,cookieName);
    if(prior)await sessions.deleteSession(hash(prior));
    return redirect(row.returnTo,[cookie(cookieName,raw,Math.min(3600,Math.max(0,Math.floor((Date.parse(expiresAt)-now())/1000)))),cookie(pendingName,'',0)]);
  }
  async function localSession(request) {
    const raw=readCookie(request,cookieName);
    if(!raw)throw authError(401,'core_sign_in_required');
    const digest=hash(raw), row=await sessions.getSession(digest);
    if(!row || Date.parse(row.expiresAt)<=now()) {if(row)await sessions.deleteSession(digest);throw authError(401,'core_sign_in_required');}
    const session=decrypt(row.ciphertext,digest);
    return {session,digest};
  }
  async function authenticate(request) {
    const {session,digest}=await localSession(request);
    let context;
    try { context=validateCoreContext(await coreRequest('context',{token:session.token}),environment); }
    catch(error) {if(error.status===401||error.status===403)await sessions.deleteSession(digest);throw error;}
    if(['workspaceId','tenantId','userId','seatId'].some(k=>context[k]!==session[k])) {
      await sessions.deleteSession(digest);throw authError(403,'core_session_binding_changed');
    }
    return {scope:context,session,digest};
  }
  function assertCsrf(request, auth) {
    assertOrigin(request);
    if(!safeEqual(request.headers.get('x-csrf-token'),auth.session.csrfToken))throw authError(403,'csrf_required');
  }
  async function logout(request) {
    assertOrigin(request);
    let actor;
    try{actor=await localSession(request);}catch(error){if(error.status!==401)throw error;}
    if(actor){
      assertCsrf(request,actor);
      await sessions.deleteSession(actor.digest);
      await coreRequest('revoke',{token:actor.session.token}).catch(()=>{});
    }
    return new Response(JSON.stringify({ok:true}),{headers:{'content-type':'application/json','cache-control':'no-store','set-cookie':cookie(cookieName,'',0)}});
  }
  return {begin,callback,authenticate,assertCsrf,logout,assertOrigin,coreRequest,clearCookie:()=>cookie(cookieName,'',0)};
}
