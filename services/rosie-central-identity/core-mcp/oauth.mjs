import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {createRemoteJWKSet,jwtVerify} from 'jose';
import {scope} from './tools.mjs';

export const chatgptClient='https://chatgpt.com/oauth/client.json';
export const chatgptRedirect='https://chatgpt.com/connector_platform_oauth_redirect';
const jwks=createRemoteJWKSet(new URL('https://chatgpt.com/oauth/jwks.json'),{timeoutDuration:4000});
const assertionType='urn:ietf:params:oauth:client-assertion-type:jwt-bearer';
const accessLifetime=900;
const grantLifetime=30*86400;
const fresh=()=>randomBytes(32).toString('base64url');
const digest=value=>createHash('sha256').update(value).digest('hex');
const tokenPattern=/^[A-Za-z0-9_-]{43}$/;
const pkceVerifier=/^[A-Za-z0-9._~-]{43,128}$/;
const selected=['client_id','redirect_uri','response_type','state','resource','scope','code_challenge','code_challenge_method'];
const noStore={'cache-control':'no-store','pragma':'no-cache','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
export const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const json=(body,status=200,headers={})=>Response.json(body,{status,headers:{...noStore,...headers}});
export function page(title,body,status=200) {
  const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title>
    <style>body{font:16px/1.55 system-ui,sans-serif;background:#10131b;color:#eff0f6;margin:0}main{max-width:48rem;margin:9vh auto;padding:1.5rem}h1{line-height:1.15}a{color:#b9c9ff}button{font:inherit;margin:1rem .65rem 0 0;padding:.65rem 1rem;background:#ccd7ff;color:#171a2c;border:0;border-radius:.4rem;cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}</style>
    <main><a href="/documentation">Rosie Core</a><h1>${escapeHtml(title)}</h1>${body}</main></html>`;
  return new Response(html,{status,headers:{...noStore,'content-type':'text/html; charset=utf-8',
    'content-security-policy':`default-src 'none'; style-src 'unsafe-inline'; form-action 'self' ${chatgptRedirect}; frame-ancestors 'none'; base-uri 'none'`}});
}

function activeSeat(alias) {
  return `EXISTS (SELECT 1 FROM public."user" u JOIN public.native_core_operator_grants g ON g.subject=u.id
      JOIN public.native_core_customer_staging_access a ON a.subject=u.id
      WHERE u.id=${alias}.subject AND u."emailVerified" AND u."twoFactorEnabled" AND u.banned IS NOT TRUE
        AND g.organization='rosie-core-internal' AND g.role='administrator' AND g.revoked_at IS NULL AND g.expires_at>now()
        AND a.seat_id=${alias}.seat_id AND a.revoked_at IS NULL AND a.expires_at>now()
        AND NOT EXISTS(SELECT FROM public.native_core_customer_staging_access other
          WHERE other.subject=u.id AND other.seat_id<>a.seat_id AND other.revoked_at IS NULL AND other.expires_at>now()))`;
}

export async function verifyChatGPTAssertion(assertion,audience,keys=jwks) {
  const {payload}=await jwtVerify(assertion,keys,{algorithms:['RS256'],issuer:chatgptClient,subject:chatgptClient,
    audience,clockTolerance:10,requiredClaims:['exp','jti']});
  const now=Math.floor(Date.now()/1000);
  if(typeof payload.jti!=='string'||payload.jti.length<1||payload.jti.length>256||payload.exp>now+300||
    (payload.iat!==undefined && (typeof payload.iat!=='number'||payload.iat>now+10||payload.iat<now-300))) throw Error('invalid_client_assertion');
  return {id:digest(payload.jti),expiresAt:new Date((payload.exp+10)*1000)};
}

function cleanAuthorize(params,resource) {
  if([...params.keys()].some(key=>(!selected.includes(key)&&key!=='ui_locales')||params.getAll(key).length!==1)) return null;
  const locales=params.get('ui_locales');
  if(locales!==null&&(locales.length>100||!/^[A-Za-z0-9-]+(?: [A-Za-z0-9-]+)*$/.test(locales)))return null;
  if(params.get('client_id')!==chatgptClient || params.get('redirect_uri')!==chatgptRedirect) return null;
  const requested=(params.get('scope')??scope).trim().split(/ +/);
  if(!requested.includes(scope)||new Set(requested).size!==requested.length||requested.some(s=>s!==scope&&s!=='offline_access')) return null;
  const state=params.get('state'),challenge=params.get('code_challenge');
  if(params.get('response_type')!=='code'||params.get('resource')!==resource||params.get('code_challenge_method')!=='S256'||
    !tokenPattern.test(challenge??'')||!state||!/^[\x21-\x7E]{1,512}$/.test(state)) return null;
  const normalizedScope=requested.includes('offline_access')?scope+' offline_access':scope;
  return new URLSearchParams(selected.map(key=>[key,key==='scope'?normalizedScope:params.get(key)]));
}

export function createCoreMcpOAuth({origin,identity,secret,verifyAssertion=verifyChatGPTAssertion}) {
  const pool=identity.pool;
  const resource=origin+'/mcp';
  const authorizePath='/mcp/oauth/authorize',tokenPath='/mcp/oauth/token',managePath='/mcp/manage';
  const metadataPath='/.well-known/oauth-protected-resource/mcp';
  const challenge=`Bearer resource_metadata="${origin+metadataPath}", scope="${scope} offline_access"`;
  const oauthRedirect=(params,values)=>{
    const target=new URL(chatgptRedirect);
    for(const [key,value] of Object.entries({...values,state:params.get('state'),iss:origin}))target.searchParams.set(key,value);
    return new Response(null,{status:303,headers:{...noStore,location:target.href}});
  };

  async function browserIdentity(request) {
    const actor=await identity.getOperator(request);
    if(!actor?.active||!actor.mfaReady||actor.environment!=='staging'||actor.organization!=='rosie-core-internal'||actor.grant!=='administrator') return null;
    const authenticated=await identity.auth.api.getSession({headers:request.headers,query:{disableCookieCache:true}});
    if(authenticated?.user?.id!==actor.subject||authenticated?.session?.userId!==actor.subject) return null;
    const {rows}=await pool.query(`SELECT a.seat_id,s.id AS session_id FROM public."session" s
      JOIN public.native_core_mfa_sessions m ON m.session_id=s.id AND m.subject=s."userId"
      JOIN public.native_core_customer_staging_access a ON a.subject=m.subject
      WHERE s.id=$1 AND s."userId"=$2 AND s."expiresAt">now() AND a.revoked_at IS NULL AND a.expires_at>now()
        AND ${activeSeat('a')} LIMIT 2`,[authenticated.session.id,actor.subject]);
    return rows.length===1?{subject:actor.subject,seat:rows[0].seat_id,session:rows[0].session_id}:null;
  }

  function signature(actor,action,expires,nonce) {
    return createHmac('sha256',secret).update(JSON.stringify(['rosie-core-mcp-consent-v1',origin,actor.session,actor.seat,action,expires,nonce])).digest();
  }
  function ticket(actor,action) {
    const expires=Math.floor(Date.now()/1000)+300,nonce=fresh();
    return `${expires}.${nonce}.${signature(actor,action,expires,nonce).toString('base64url')}`;
  }
  function validTicket(value,actor,action) {
    const match=/^(\d{10})\.([A-Za-z0-9_-]{43})\.([A-Za-z0-9_-]{43})$/.exec(value??'');
    const now=Math.floor(Date.now()/1000);
    return match && Number(match[1])>=now && Number(match[1])<=now+300 &&
      timingSafeEqual(signature(actor,action,Number(match[1]),match[2]),Buffer.from(match[3],'base64url'));
  }
  const sameOriginForm=request=>request.headers.get('origin')===origin &&
    ['same-origin',null].includes(request.headers.get('sec-fetch-site')) &&
    request.headers.get('content-type')?.split(';',1)[0].toLowerCase()==='application/x-www-form-urlencoded';
  const hidden=(key,value)=>`<input type="hidden" name="${key}" value="${escapeHtml(value)}">`;
  const signIn=path=>page('Sign in to Rosie Core',`<p>Use your Core administrator account and authenticator to continue.</p>
    <p><a href="${escapeHtml('/admin/login?returnTo='+encodeURIComponent(path))}">Continue to Core sign-in</a></p>`);

  async function authorize(request,url) {
    const params=cleanAuthorize(url.searchParams,resource);
    if(!params) return page('ChatGPT connection unavailable','<p>This connection request is invalid. Open Rosie Core in ChatGPT and start the connection again.</p>',400);
    const current=await browserIdentity(request);
    if(request.method==='GET') {
      if(!current) return signIn(authorizePath+'?'+params);
      const duration=params.get('scope').includes('offline_access')?'30 days':'15 minutes';
      return page('Connect ChatGPT to Rosie Core',`<p>Allow ChatGPT to search and read Core documentation and Connected Future build plans. The connection uses your administrator access for up to ${duration}. You can revoke it from Core.</p>
        <form action="${escapeHtml(authorizePath+'?'+params)}" method="post">${hidden('ticket',ticket(current,params.toString()))}
        <button name="choice" value="allow">Allow read-only access</button><button name="choice" value="deny">Decline</button></form>`);
    }
    if(request.method!=='POST') return json({error:'method_not_allowed'},405);
    if(!sameOriginForm(request)||!current) return json({error:'access_denied'},403);
    const form=new URLSearchParams(await request.text());
    if(!validTicket(form.get('ticket'),current,params.toString())||form.getAll('ticket').length!==1||form.getAll('choice').length!==1)
      return json({error:'invalid_request'},400);
    if(form.get('choice')==='deny')return oauthRedirect(params,{error:'access_denied'});
    if(form.get('choice')!=='allow')return json({error:'invalid_request'},400);
    const code=fresh();
    const saved=await pool.query(`WITH expired AS (DELETE FROM rosie_core_mcp.authorization_code WHERE expires_at<now()),
      old_grants AS (DELETE FROM rosie_core_mcp.grant_token WHERE grant_expires<now())
      INSERT INTO rosie_core_mcp.authorization_code(code_hash,consent_hash,subject,seat_id,challenge,scope,expires_at)
      VALUES($1,$2,$3,$4,$5,$6,now()+interval '5 minutes') ON CONFLICT(consent_hash) DO NOTHING`,
    [digest(code),digest(form.get('ticket')),current.subject,current.seat,params.get('code_challenge'),params.get('scope')]);
    return saved.rowCount===1?oauthRedirect(params,{code}):oauthRedirect(params,{error:'invalid_request'});
  }

  async function token(request,url) {
    if(request.method!=='POST')return json({error:'method_not_allowed'},405);
    if(url.search||request.headers.has('origin')||request.headers.has('authorization')||
      request.headers.get('content-type')?.split(';',1)[0].toLowerCase()!=='application/x-www-form-urlencoded') return json({error:'invalid_request'},400);
    const form=new URLSearchParams(await request.text());
    if([...form.keys()].some(key=>form.getAll(key).length!==1))return json({error:'invalid_request'},400);
    if((form.has('client_id')&&form.get('client_id')!==chatgptClient)||form.get('client_assertion_type')!==assertionType||!form.get('client_assertion')||
       form.get('client_assertion').length>9000) return json({error:'invalid_client'},401);
    let proof;
    try {proof=await verifyAssertion(form.get('client_assertion'),origin+tokenPath);} catch {return json({error:'invalid_client'},401);}
    const claim=await pool.query(`WITH expired AS (DELETE FROM rosie_core_mcp.client_assertion WHERE expires_at<now())
      INSERT INTO rosie_core_mcp.client_assertion(assertion_hash,expires_at) VALUES($1,$2) ON CONFLICT DO NOTHING`,[proof.id,proof.expiresAt]);
    if(claim.rowCount!==1)return json({error:'invalid_client'},401);
    const access=fresh(),refresh=fresh(),accessHash=digest(access),refreshHash=digest(refresh);
    const type=form.get('grant_type');
    let issued;
    if(type==='authorization_code') {
      if(form.get('resource')!==resource||form.get('redirect_uri')!==chatgptRedirect||!tokenPattern.test(form.get('code')??'')||
         !pkceVerifier.test(form.get('code_verifier')??''))return json({error:'invalid_grant'},400);
      const pkce=createHash('sha256').update(form.get('code_verifier')).digest('base64url');
      issued=await pool.query(`WITH code AS (UPDATE rosie_core_mcp.authorization_code c SET consumed=true
        WHERE code_hash=$1 AND challenge=$2 AND NOT consumed AND expires_at>now() AND ${activeSeat('c')}
        RETURNING subject,seat_id,scope)
        INSERT INTO rosie_core_mcp.grant_token(grant_id,subject,seat_id,scope,access_hash,refresh_hash,access_expires,grant_expires)
        SELECT $1,subject,seat_id,scope,$3,CASE WHEN scope='core.read offline_access' THEN $4 END,
          now()+$5*interval '1 second',now()+(CASE WHEN scope='core.read offline_access' THEN $6 ELSE $5 END)*interval '1 second'
        FROM code RETURNING scope,$5::int AS expires_in`,[digest(form.get('code')),pkce,accessHash,refreshHash,accessLifetime,grantLifetime]);
    } else if(type==='refresh_token') {
      if(!tokenPattern.test(form.get('refresh_token')??'')||(form.has('resource')&&form.get('resource')!==resource)||
        (form.has('scope')&&form.get('scope')!==scope+' offline_access'))return json({error:'invalid_grant'},400);
      issued=await pool.query(`UPDATE rosie_core_mcp.grant_token t SET access_hash=$2,refresh_hash=$3,
        access_expires=least(grant_expires,now()+$4*interval '1 second')
        WHERE refresh_hash=$1 AND grant_expires>now()+interval '1 second' AND ${activeSeat('t')}
        RETURNING scope,floor(extract(epoch FROM access_expires-now()))::int AS expires_in`,
      [digest(form.get('refresh_token')),accessHash,refreshHash,accessLifetime]);
    } else return json({error:'unsupported_grant_type'},400);
    if(issued.rows.length!==1)return json({error:'invalid_grant'},400);
    const granted=issued.rows[0];
    return json({access_token:access,token_type:'Bearer',scope:granted.scope,expires_in:granted.expires_in,
      ...(granted.scope.includes('offline_access')?{refresh_token:refresh}:{})});
  }

  async function manage(request,url) {
    if(url.search)return json({error:'invalid_request'},400);
    const current=await browserIdentity(request);
    if(request.method==='GET') {
      if(!current)return signIn(managePath);
      const {rows:[row]}=await pool.query('SELECT count(*)::int AS count FROM rosie_core_mcp.grant_token WHERE subject=$1 AND grant_expires>now()',[current.subject]);
      return page('ChatGPT connections',`<p>Active Rosie Core permissions for your account: ${row.count}.</p>
        <form action="${managePath}" method="post">${hidden('ticket',ticket(current,'revoke'))}<button>Disconnect ChatGPT</button></form>`);
    }
    if(request.method!=='POST')return json({error:'method_not_allowed'},405);
    if(!current||!sameOriginForm(request))return json({error:'access_denied'},403);
    const form=new URLSearchParams(await request.text());
    if(!validTicket(form.get('ticket'),current,'revoke'))return json({error:'invalid_request'},400);
    await pool.query(`WITH codes AS (DELETE FROM rosie_core_mcp.authorization_code WHERE subject=$1)
      DELETE FROM rosie_core_mcp.grant_token WHERE subject=$1`,[current.subject]);
    return new Response(null,{status:303,headers:{...noStore,location:managePath}});
  }

  async function getToken(request) {
    const auth=request.headers.get('authorization');
    if(!auth)return undefined;
    const found=/^Bearer ([A-Za-z0-9_-]{43})$/i.exec(auth);
    if(!found)return null;
    const {rows}=await pool.query(`SELECT scope,extract(epoch FROM access_expires)::int AS expiry FROM rosie_core_mcp.grant_token t
      WHERE access_hash=$1 AND access_expires>now() AND grant_expires>now() AND ${activeSeat('t')}`,[digest(found[1])]);
    if(rows.length!==1)return null;
    return {token:found[1],clientId:chatgptClient,scopes:rows[0].scope.split(' '),expiresAt:rows[0].expiry,resource:new URL(resource)};
  }

  async function handle(request,url) {
    if(url.pathname===authorizePath)return authorize(request,url);
    if(url.pathname===tokenPath)return token(request,url);
    if(url.pathname===managePath)return manage(request,url);
    if(request.method!=='GET'||url.search)return json({error:'invalid_request'},400);
    if(url.pathname===metadataPath||url.pathname==='/.well-known/oauth-protected-resource')return json({resource,resource_name:'Rosie Core',
      authorization_servers:[origin],bearer_methods_supported:['header'],scopes_supported:[scope,'offline_access']});
    if(url.pathname==='/.well-known/oauth-authorization-server')return json({issuer:origin,
      authorization_endpoint:origin+authorizePath,token_endpoint:origin+tokenPath,authorization_response_iss_parameter_supported:true,
      client_id_metadata_document_supported:true,token_endpoint_auth_methods_supported:['private_key_jwt'],
      token_endpoint_auth_signing_alg_values_supported:['RS256'],code_challenge_methods_supported:['S256'],
      response_types_supported:['code'],grant_types_supported:['authorization_code','refresh_token'],scopes_supported:[scope,'offline_access']});
    return json({error:'not_found'},404);
  }
  return {handle,getToken,browserIdentity,signIn,challenge};
}
