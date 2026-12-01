import {createHash,randomBytes} from 'node:crypto';
import {decryptVault,encryptVault,loadVaultKey} from '../connector-security.mjs';
import {brandedCoreOrigin} from '../native-host-config.mjs';

const historicPrefix='/api/apps/6aeabe88ef37542746e10df3/functions/';
export const personalGoogleCallbackPath=historicPrefix+'coreGoogleOAuthCallback';
export const originalGoogleStartPath=historicPrefix+'coreGoogleOAuthStart';
const startPath='/native/exact-api/functions/coreGoogleOAuthStart';
export const isPersonalGooglePath=path=>[startPath,originalGoogleStartPath,personalGoogleCallbackPath].includes(path);
const callback=brandedCoreOrigin+personalGoogleCallbackPath;
const contract='rosie.core.google_oauth.personal.v1';
const gmail='https://www.googleapis.com/auth/gmail.send',calendar='https://www.googleapis.com/auth/calendar.events';
const cookieName='__Host-rosie-personal-google-flow';
const headers={'cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff',
  'content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"};
const json=(body,status=200,extra={})=>Response.json(body,{status,headers:{...headers,...extra}});
const error=(label,status)=>json({ok:false,error:label},status);
const cookie=(value,age)=>cookieName+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age;
// The proof expires in five minutes. A delayed callback must not clear a newer consent's cookie.
const back=outcome=>new Response(null,{status:303,headers:{...headers,location:brandedCoreOrigin+'/dashboard?core_google_oauth='+outcome}});
const random=()=>randomBytes(32).toString('base64url');
const hash=value=>createHash('sha256').update(value).digest('hex');
const emailMask=email=>email.slice(0,Math.min(email.indexOf('@'),2))+'***'+email.slice(email.indexOf('@'));
const nativeScopes=booking=>['openid','email',gmail,...(booking?[calendar]:[])];
const validToken=value=>typeof value==='string' && value.length>=20 && value.length<=4096 && !/[\x00-\x20\x7f]/.test(value);
const scopesFrom=value=>[...new Set(String(value||'').split(/\s+/).filter(Boolean))];
function scopeMatches(actual,expected){
  const canonical=s=>s==='https://www.googleapis.com/auth/userinfo.email'?'email':s;
  const a=new Set(actual.map(canonical)),b=new Set(expected.map(canonical));
  return a.size===b.size && [...a].every(s=>b.has(s));
}

export function createPersonalGoogle({env,pool,resolveAdministrator,requestGoogle=globalThis.fetch}) {
  const clientId=env.ROSIE_CORE_GOOGLE_OAUTH_CLIENT_ID,secret=env.ROSIE_CORE_GOOGLE_OAUTH_CLIENT_SECRET;
  const key=loadVaultKey(env.ROSIE_NATIVE_PERSONAL_GOOGLE_VAULT_KEY_B64||'');
  const configured=env.ROSIE_CORE_GOOGLE_OAUTH_REDIRECT_URI===callback && key &&
    /^\d{6,30}-[a-z0-9]{12,128}\.apps\.googleusercontent\.com$/.test(clientId||'') &&
    typeof secret==='string' && /^GOCSPX-[\w-]{10,200}$/.test(secret);
  function seal(data,uid,purpose) {
    const aad=JSON.stringify([contract,callback,clientId,uid,purpose]);
    const {iv,ciphertext}=encryptVault(JSON.stringify(data),key,aad);
    return Buffer.concat([iv,ciphertext]).toString('base64url');
  }
  function open(value,uid,purpose) {
    const data=Buffer.from(value,'base64url'),aad=JSON.stringify([contract,callback,clientId,uid,purpose]);
    return JSON.parse(decryptVault({iv:data.subarray(0,12),ciphertext:data.subarray(12)},key,aad));
  }
  async function provider(url,options) {
    const result=await requestGoogle(url,{...options,redirect:'error',signal:AbortSignal.timeout(8000)});
    if(!result.ok)throw Error('provider_request_failed');
    return result.json();
  }
  async function finish(request,url) {
    if(request.method!=='GET')return error('method_not_allowed',405);
    const q=url.searchParams,state=q.get('state'),code=q.get('code');
    if(q.getAll('state').length!==1 || !/^[\w-]{43}$/.test(state||'') ||
        (!q.has('error') && (q.getAll('code').length!==1 || !code || code.length>4096 || /[\x00-\x20\x7f]/.test(code))))return back('invalid');
    const proofs=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(cookieName+'='));
    if(proofs.length!==1 || !/^[\w-]{43}$/.test(proofs[0].slice(cookieName.length+1)))return back('expired');
    if(!configured)return error('core_google_oauth_configuration_incomplete',503);
    const h=hash(state),b=hash(proofs[0].slice(cookieName.length+1));
    const tx=(await pool.query('SELECT * FROM rosie_personal_google.take_flow($1,$2)',[h,b])).rows[0];
    if(!tx)return back('expired');
    if(q.has('error'))return back('declined');
    try{
      const {verifier,booking}=open(tx.box,tx.uid,'verifier:'+h);
      if(!/^[\w-]{43}$/.test(verifier) || typeof booking!=='boolean')return back('invalid');
      const token=await provider('https://oauth2.googleapis.com/token',{method:'POST',
        body:new URLSearchParams({code,client_id:clientId,client_secret:secret,redirect_uri:callback,code_verifier:verifier,grant_type:'authorization_code'})});
      if(token.token_type?.toLowerCase()!=='bearer'||!validToken(token.access_token)||!validToken(token.refresh_token)||
        !Number.isSafeInteger(token.expires_in)||token.expires_in<=0)return back('offline_access_required');
      const scopes=scopesFrom(token.scope);
      if(!scopeMatches(scopes,nativeScopes(booking)))return back('scopes_mismatch');
      let profile;
      try{profile=await provider('https://openidconnect.googleapis.com/v1/userinfo',{headers:{authorization:'Bearer '+token.access_token}});}
      catch{return back('provider_identity_failed');}
      if(profile.email_verified!==true || typeof profile.email!=='string'||profile.email.length>254||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)||typeof profile.sub!=='string'||profile.sub.length<8||profile.sub.length>255)
        return back('provider_identity_failed');
      const data=seal({email:profile.email,subjectHash:hash(profile.sub),access:token.access_token,refresh:token.refresh_token,scopes,
        expiresAt:Date.now()+Math.min(token.expires_in,86400)*1000},tx.uid,'connection');
      const result=await pool.query('SELECT rosie_personal_google.finish_flow($1,$2,$3) AS saved',[h,b,data]);
      return back(result.rows[0]?.saved?'connected':'expired');
    }catch{return back('provider_failed');}
  }
  async function verify(scope,uid,forceRefresh){
    const lease=hash(random());
    const {rows}=await pool.query('SELECT * FROM rosie_personal_google.claim_proof($1,$2,$3,$4,$5,$6)',[...scope,lease]);
    if(!rows.length)return error('core_google_not_connected',404);
    const complete=async box=>(await pool.query('SELECT rosie_personal_google.finish_proof($1,$2,$3,$4,$5,$6,$7) AS saved',
      [...scope,lease,box])).rows[0]?.saved;
    let released=false;
    try{
      const data=open(rows[0].box,uid,'connection');
      const refreshed=forceRefresh||data.expiresAt<Date.now()+90000;
      if(refreshed){
        let token;
        try{token=await provider('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({
          grant_type:'refresh_token',client_id:clientId,client_secret:secret,refresh_token:data.refresh})});}
        catch{return error('core_google_refresh_reauthorization_required',409);}
        if(token.token_type?.toLowerCase()!=='bearer'||!validToken(token.access_token)||
           !Number.isSafeInteger(token.expires_in)||token.expires_in<=0||
           (token.refresh_token!==undefined&&!validToken(token.refresh_token))||
           (token.scope!==undefined&&!scopeMatches(scopesFrom(token.scope),data.scopes)))return error('core_google_refreshed_scope_unverified',409);
        data.access=token.access_token;
        if(token.refresh_token)data.refresh=token.refresh_token;
        if(token.scope)data.scopes=scopesFrom(token.scope);
        data.expiresAt=Date.now()+Math.min(token.expires_in,86400)*1000;
      }
      let profile;
      try{profile=await provider('https://openidconnect.googleapis.com/v1/userinfo',{headers:{authorization:'Bearer '+data.access}});}
      catch{return error('core_google_identity_verification_failed',409);}
      if(typeof profile.sub!=='string'||profile.email_verified!==true||hash(profile.sub)!==data.subjectHash)
        return error('core_google_identity_mismatch',403);
      released=await complete(seal(data,uid,'connection'));
      if(!released)return error('google_connection_changed_during_refresh',409);
      return json({ok:true,contract,connected:true,verified:true,scopes:data.scopes,refreshed,googleAccount:emailMask(data.email),
        productGrantsEnabled:false,sharingEnabled:false});
    }finally{if(!released)await complete(null);}
  }
  return async function handle(request) {
    const url=new URL(request.url);
    if(url.origin!==brandedCoreOrigin || !isPersonalGooglePath(url.pathname))return error('original_core_origin_required',404);
    try{
      if(url.pathname===personalGoogleCallbackPath)return await finish(request,url);
      if(request.method!=='POST')return error('post_required',405);
      if(url.search||request.headers.get('origin')!==brandedCoreOrigin ||
        (request.headers.has('sec-fetch-site') && request.headers.get('sec-fetch-site')!=='same-origin'))return error('untrusted_core_origin',403);
      if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return error('invalid_json',415);
      const identity=await resolveAdministrator(request);
      if(!identity)return error('core_login_required',401);
      if(!identity.allowed)return error('verified_core_administrator_required',403);
      if(!configured)return error('core_google_oauth_configuration_incomplete',503);
      const raw=await request.text();
      if(Buffer.byteLength(raw)>600)return error('invalid_request_size',413);
      let input;try{input=JSON.parse(raw);}catch{return error('invalid_json',400);}
      if(!input||typeof input!=='object'||Array.isArray(input)||typeof input.action!=='string')return error('invalid_action',400);
      if(['send_self_test','create_test_event'].includes(input.action))return error('native_google_action_unavailable',501);
      if(Object.keys(input).length!==1||!['start','start_booking','status','disconnect','verify','refresh'].includes(input.action))return error('invalid_action',400);
      const {sid,uid,tenant,workspace,seat}=identity,scope=[sid,uid,tenant,workspace,seat];
      if(input.action==='verify'||input.action==='refresh')return await verify(scope,uid,input.action==='refresh');
      if(input.action==='status'||input.action==='disconnect'){
        const disconnect=input.action==='disconnect';
        const {rows}=await pool.query('SELECT * FROM rosie_personal_google.own_connection($1,$2,$3,$4,$5,$6)',[...scope,disconnect]);
        if(disconnect){
          let providerRevocationConfirmed=false;
          if(rows[0])try{const data=open(rows[0].box,uid,'connection');
            providerRevocationConfirmed=(await requestGoogle('https://oauth2.googleapis.com/revoke',{method:'POST',redirect:'error',
            signal:AbortSignal.timeout(8000),body:new URLSearchParams({token:data.refresh})})).ok;}catch{}
          return json({ok:true,connected:false,providerRevocationConfirmed,note:'Core personal connection removed. Product grants were never issued.'});
        }
        const data=rows[0]&&open(rows[0].box,uid,'connection');
        return json({ok:true,contract,connected:!!data,productGrantsEnabled:false,sharingEnabled:false,
          ...(data?{googleAccount:emailMask(data.email),scopes:data.scopes,lastVerifiedAt:rows[0].changed_at}:{})});
      }
      const booking=input.action==='start_booking',state=random(),proof=random(),verifier=random(),h=hash(state);
      const {rows}=await pool.query('SELECT rosie_personal_google.begin_flow($1,$2,$3,$4,$5,$6,$7,$8) AS outcome',
        [...scope,h,hash(proof),seal({verifier,booking},uid,'verifier:'+h)]);
      if(rows[0]?.outcome==='limited')return error('oauth_start_rate_limited',429);
      if(rows[0]?.outcome!=='ok')return error('verified_core_administrator_required',403);
      const authorize=new URL('https://accounts.google.com/o/oauth2/v2/auth');
      authorize.search=new URLSearchParams({client_id:clientId,redirect_uri:callback,response_type:'code',scope:nativeScopes(booking).join(' '),
        access_type:'offline',prompt:'consent',include_granted_scopes:'false',state,
        code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'});
      return json({ok:true,contract,authorizationUrl:authorize.href,expiresInSeconds:300,
        note:'Provider consent belongs only to the current Core user; no product/organization grants.'},200,{'set-cookie':cookie(proof,300)});
    }catch(e){
      if(e.code==='55P03')return error('google_connection_check_in_progress',409);
      return e.code==='42501'?error('verified_core_administrator_required',403):error('core_google_oauth_backend_unavailable',503);
    }
  };
}
