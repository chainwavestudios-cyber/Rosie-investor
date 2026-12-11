import {createHash, hkdfSync, randomBytes} from 'node:crypto';
import {createRemoteJWKSet, customFetch, EncryptJWT, jwtDecrypt, jwtVerify} from 'jose';
import {isExactSitePath} from './exact-site.mjs';

const staging = 'https://rosie-central-identity-staging.onrender.com';
const issuer = 'https://core.rosieai.tech/native/auth';
const clientId = 'rosie-core-staging';
const callback = staging + '/native/sso/callback';
const discovery = issuer + '/.well-known/openid-configuration';
const sessionCookie = '__Host-rosie-staging-session';
const loginPaths = new Set(['/login','/admin/login','/native/login','/customer/login','/native/sso/login',
  '/register','/native/enroll','/mfa','/auth/mfa']);
const headers = {'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'};
const random = () => randomBytes(32).toString('base64url');
const sha256 = value => createHash('sha256').update(value).digest('base64url');
const cookie = (name, value, age) => name + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + age;
const denial = (status, error) => Response.json({ok:false,error}, {status,headers});
const redirect = destination => new Response(null,{status:303,headers:{...headers,location:destination}});

function accessMessage(request, error) {
  if (!request.headers.get('accept')?.includes('text/html')) return denial(403,error);
  const message=error==='staging_access_required'
    ? 'Your Rosie ID is signed in. A Core administrator needs to confirm its link to a current staging role and seat.'
    : 'Complete multi-factor verification with your Rosie ID to open staging.';
  return new Response('<!doctype html><html lang="en"><title>Rosie Core Staging access</title><main><h1>Staging access</h1><p>'+
    message+'</p><a href="https://core.rosieai.tech/">Return to Rosie Core</a></main></html>',{status:403,
    headers:{...headers,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"}});
}

function cookieValue(request, name) {
  const pairs = (request.headers.get('cookie') ?? '').split(';').map(pair=>pair.trim()).filter(pair=>pair.startsWith(name+'='));
  return pairs.length === 1 ? pairs[0].slice(name.length+1) : null;
}

function destination(value) {
  if (!value || value.length > 800 || !value.startsWith('/') || /[\\\r\n]/.test(value)) return '/dashboard';
  const url = new URL(value,staging);
  if (url.origin !== staging || url.pathname.startsWith('//') || loginPaths.has(url.pathname)) return '/dashboard';
  return isExactSitePath(url.pathname) || ['/native/operations','/native/customer/home','/native/roles'].includes(url.pathname)
    ? url.pathname + url.search : '/dashboard';
}

// Current local user, binding, operator role and seat are required on both
// admission and every subsequent request. The issuer supplies identity and MFA.
const eligible = [
  'FROM public.native_core_rosie_id_binding b JOIN public."user" u ON u.id=b.local_subject',
  'JOIN public.native_core_operator_grants g ON g.subject=u.id',
  "WHERE u.\"emailVerified\" AND u.banned IS NOT TRUE AND g.organization='rosie-core-internal'",
  "AND g.role IN ('administrator','tester') AND g.revoked_at IS NULL AND g.expires_at>now()",
  'AND (SELECT count(*) FROM public.native_core_customer_staging_access a WHERE a.subject=u.id AND a.revoked_at IS NULL AND a.expires_at>now())=1',
].join(' ');

export function createStagingSso({pool,secret,fetcher=fetch}) {
  const encryptionKey = new Uint8Array(hkdfSync('sha256',secret,staging,'rosie-staging-oidc-flow-v1',32));
  let cached;
  const fetchJson = async (url, options) => {
    const response = await fetcher(url,{...options,redirect:'error',signal:AbortSignal.timeout(7000)});
    if (!response.ok) throw Error('issuer_request_failed');
    return response.json();
  };
  async function provider() {
    if (cached && cached.until>Date.now()) return cached;
    const doc = await fetchJson(discovery);
    const endpoints = [doc.authorization_endpoint,doc.token_endpoint,doc.jwks_uri];
    if (doc.issuer!==issuer || !endpoints.every(value=>{
      if(typeof value!=='string')return false;
      const url=new URL(value);
      return url.origin===new URL(issuer).origin && !url.username && !url.password && !url.hash;
    })) throw Error('unexpected_issuer');
    const keys = createRemoteJWKSet(new URL(doc.jwks_uri),{[customFetch]:fetcher});
    cached={doc,keys,until:Date.now()+300000};
    return cached;
  }
  async function begin(target) {
    const {doc} = await provider();
    const state=random(), nonce=random(), verifier=random();
    const flow = await new EncryptJWT({state,nonce,verifier,destination:destination(target)}).setProtectedHeader({alg:'dir',enc:'A256GCM'})
      .setIssuedAt().setAudience(callback).setExpirationTime('5m').encrypt(encryptionKey);
    const url = new URL(doc.authorization_endpoint);
    url.search = new URLSearchParams({client_id:clientId,redirect_uri:callback,response_type:'code',scope:'openid email profile',
      state,nonce,code_challenge:sha256(verifier),code_challenge_method:'S256'}).toString();
    const response = redirect(url.href);
    response.headers.append('set-cookie',cookie('__Host-rosie-flow-'+state,flow,300));
    return response;
  }
  async function finish(request,url) {
    const params=url.searchParams, state=params.get('state');
    if (params.getAll('state').length!==1 || !/^[A-Za-z0-9_-]{43}$/.test(state??'')) return denial(400,'invalid_sign_in_response');
    const flowName='__Host-rosie-flow-'+state;
    const sealed=cookieValue(request,flowName);
    if (!sealed || sealed.length>3800) return denial(400,'staging_sign_in_expired');
    let flow;
    try {
      ({payload:flow}=await jwtDecrypt(sealed,encryptionKey,{audience:callback,keyManagementAlgorithms:['dir'],contentEncryptionAlgorithms:['A256GCM']}));
    } catch { return denial(400,'staging_sign_in_expired'); }
    if (flow.state!==state) return denial(400,'invalid_sign_in_response');
    let result;
    if (params.has('error')) result=denial(403,'rosie_id_authorization_declined');
    else if (params.getAll('code').length!==1 || !params.get('code') || params.get('code').length>2048 ||
      (params.has('iss') && (params.getAll('iss').length!==1 || params.get('iss')!==issuer))) result=denial(400,'invalid_sign_in_response');
    else {
      const {doc,keys}=await provider();
      let claims;
      try {
        const tokens=await fetchJson(doc.token_endpoint,{method:'POST',body:new URLSearchParams({grant_type:'authorization_code',
          client_id:clientId,redirect_uri:callback,code:params.get('code'),code_verifier:flow.verifier})});
        ({payload:claims}=await jwtVerify(tokens.id_token,keys,{issuer,audience:clientId,algorithms:['EdDSA','Ed25519','RS256','ES256'],
          requiredClaims:['iat','exp','sub','nonce'],maxTokenAge:'5m'}));
      } catch { result=denial(401,'rosie_id_response_invalid'); }
      if (!result) {
        if (claims.nonce!==flow.nonce || typeof claims.sub!=='string' || !claims.sub || claims.sub.length>256 ||
          (Array.isArray(claims.aud) && claims.aud.length!==1 && claims.azp!==clientId) ||
          (claims.azp!==undefined && claims.azp!==clientId)) result=denial(401,'rosie_id_response_invalid');
        else if (claims.rosie_session_mfa!==true) result=accessMessage(request,'rosie_id_session_mfa_required');
        else {
          const token=random();
          const seconds=Math.min(3600,claims.exp-Math.floor(Date.now()/1000));
          await pool.query('DELETE FROM public.native_core_rosie_id_session WHERE expires_at<=now()');
          const admitted=await pool.query('INSERT INTO public.native_core_rosie_id_session (token_hash,binding_id,issuer_subject,local_subject,expires_at) '+
            "SELECT $1,b.binding_id,b.issuer_subject,b.local_subject,now()+$2 * interval '1 second' "+eligible+' AND b.issuer_subject=$3',
            [sha256(token),seconds,claims.sub]);
          if (admitted.rowCount!==1) result=accessMessage(request,'staging_access_required');
          else {
            result=redirect(flow.destination);
            result.headers.append('set-cookie',cookie(sessionCookie,token,seconds));
          }
        }
      }
    }
    result.headers.append('set-cookie',cookie(flowName,'',0));
    return result;
  }
  async function getOperator(request) {
    const token=cookieValue(request,sessionCookie);
    if (!/^[A-Za-z0-9_-]{43}$/.test(token??'')) return null;
    const {rows}=await pool.query('SELECT u.id AS subject,g.role AS grant '+eligible+
      ' AND EXISTS (SELECT FROM public.native_core_rosie_id_session s WHERE s.token_hash=$1 AND s.binding_id=b.binding_id'+
      ' AND s.issuer_subject=b.issuer_subject AND s.local_subject=b.local_subject AND s.expires_at>now())',[sha256(token)]);
    return rows.length===1 ? {...rows[0],organization:'rosie-core-internal',environment:'staging',active:true,mfaReady:true,enrollmentRequired:false} : null;
  }
  async function handle(request) {
    const url=new URL(request.url);
    if (url.origin!==staging) return denial(403,'native_origin_required');
    if (request.method==='GET' && loginPaths.has(url.pathname)) {
      const target=destination(url.searchParams.get('returnTo'));
      if (await getOperator(request)) return redirect(target);
      return begin(target);
    }
    if (url.pathname==='/native/sso/callback') return request.method==='GET'?finish(request,url):denial(405,'method_not_allowed');
    if (request.method==='GET' && ['/forgot-password','/reset-password'].includes(url.pathname)) return redirect(new URL('/forgot-password',issuer).href);
    if (url.pathname==='/native/auth/sign-out') {
      if(request.method!=='POST' || request.headers.get('origin')!==staging) return denial(403,'native_origin_required');
      const token=cookieValue(request,sessionCookie);
      if(token) await pool.query('DELETE FROM public.native_core_rosie_id_session WHERE token_hash=$1',[sha256(token)]);
      return Response.json({ok:true},{headers:{...headers,'set-cookie':cookie(sessionCookie,'',0)}});
    }
    if(url.pathname.startsWith('/native/auth/')) return denial(403,'sign_in_with_rosie_id');
    return null;
  }
  return {getOperator,handle};
}
