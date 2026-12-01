import { createWarRoomCommandHandler } from './warroom-command/http.mjs';
import { normalizeMission, previewMission, reject } from './warroom-command/mission.mjs';
import { missionTemplates } from './warroom-command/templates.mjs';
import { customerRoute, hasWarRoomSeat, isCustomerRoute } from './core/customer-routes.mjs';
import {isOperationsPath, operationsAccessError, operationsRoute} from './core-operations.mjs';
import {isExactSitePath, serveExactSite} from './exact-site.mjs';
import {handleExactApi} from './exact-server/router.mjs';
import {providerVaultStatus} from './exact-server/provider-vault.mjs';
import {handlePublicBrand,isPublicBrandPath} from './exact-rebuild-brand/public-brand.mjs';
import {serveBrandArtwork} from './exact-rebuild-media/media.mjs';
import {handleExactCustomerHome} from './exact-customer/customer-home.mjs';
import {createCustomerEnrollment} from './customer-enrollment/enrollment.mjs';
import {createGmailConnection,gmailCallbackPath,gmailConnectPath,gmailConnectionUnavailable} from './customer-enrollment/gmail-connection.mjs';
import {acceptanceHost,brandedCoreEnabled,brandedCoreOrigin} from './native-host-config.mjs';
import {createPersonalGoogle,isPersonalGooglePath} from './exact-google-personal/google.mjs';
import {listCoreUsers} from './core/user-directory.mjs';
import {directiveSourcePrefix,downloadDirectiveSource} from './exact-document-sources/download.mjs';
import {customerProducts, handleTesterSeat} from './acceptance-tester-seat/seat.mjs';

const warRoom = '/native/war-room';
const isGmailPath = path => path === gmailConnectPath || path === gmailCallbackPath;
export const isNativeCoreApplicationPath = path => path.startsWith('/native/exact-api/') || isPublicBrandPath(path) ||
  path.startsWith('/core-brand-assets/') || isExactSitePath(path) ||
  isGmailPath(path) || isPersonalGooglePath(path) || isOperationsPath(path) || isCustomerRoute(path) || path === warRoom || path.startsWith(`${warRoom}/`);
const headers = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'" };
const deny = (status, error) => Response.json({ ok: false, error }, { status, headers });

// The issuer, verified MFA and current tester grant stay in native Core IAM.
// Tenant and seat scope is re-read from Core on every application request.
export function createNativeCoreApplication({ identity, commandPool, operationsPool, exactPool, brandPool, origin, env, deliverRegistrationCode }) {
  const gmail = [acceptanceHost.origin,brandedCoreOrigin].includes(origin) && env &&
    createGmailConnection({env,pool:identity.pool,origin:acceptanceHost.origin});
  const enrollment=createCustomerEnrollment({env,identity,origin,deliver:deliverRegistrationCode,getGmailRefreshToken:gmail?.refreshToken});
  const providerVault = enrollment ? providerVaultStatus(env, env.RENDER_SERVICE_ID) : null;
  const personalGoogle=env && brandedCoreEnabled(env) && origin===brandedCoreOrigin && createPersonalGoogle({
    env,pool:identity.pool,resolveAdministrator:async request=>{
      if(!request.headers.get('cookie'))return null;
      const session=await identity.auth.api.getSession({headers:request.headers,query:{disableCookieCache:true}});
      if(!session?.user?.id || session.session?.userId!==session.user.id)return null;
      const current=await resolveAccess(request);
      if(current?.actor?.subject!==session.user.id || current.actor.grant!=='administrator' || !current.actor.mfaReady || !current.access)
        return {allowed:false};
      return {allowed:true,sid:session.session.id,uid:session.user.id,tenant:current.access.tenant_id,
        workspace:current.access.workspace_id,seat:current.access.seat_id};
    }});
  const testerContext = enrollment && {
    origin,
    pool: identity.pool,
    resolveSession: request => identity.auth.api.getSession({
      headers: request.headers, query: {disableCookieCache: true},
    }),
  };
  async function hasTesterSeat(request) {
    if (!testerContext) return false;
    const products = await customerProducts(request, testerContext);
    return products.some(product => product.key === 'testeriq' && product.state === 'registered');
  }
  async function resolveAccess(request) {
    const actor = await identity.getOperator(request);
    if (!actor?.active || actor.environment !== 'staging') return null;
    const { rows } = await identity.pool.query(`
      SELECT subject, tenant_id, tenant_name, workspace_id, workspace_name, seat_id
      FROM native_core_customer_staging_access
      WHERE subject = $1 AND revoked_at IS NULL AND expires_at > now()
      ORDER BY tenant_name, workspace_name LIMIT 2`, [actor.subject]);
    return { actor, access: rows.length === 1 ? rows[0] : null };
  }

  return async function nativeCoreApplication(request) {
    const url = new URL(request.url);
    if (url.origin !== origin) return deny(403, 'native_origin_required');
    try {
      if(isPersonalGooglePath(url.pathname))return personalGoogle?await personalGoogle(request):deny(404,'original_core_origin_required');
      if (isGmailPath(url.pathname)) {
        if (!enrollment) return deny(404, 'not_found');
        if(origin===brandedCoreOrigin) {
          if(url.pathname===gmailConnectPath && request.method==='GET' && !url.search)
            return new Response(null,{status:303,headers:{...headers,location:acceptanceHost.origin+gmailConnectPath}});
          return deny(404,'gmail_setup_uses_registered_callback');
        }
        return gmail ? await gmail.handle(request,url) : gmailConnectionUnavailable();
      }
      if (isPublicBrandPath(url.pathname)) return await handlePublicBrand(request,{pool:exactPool,origin});
      if (url.pathname.startsWith('/core-brand-assets/')) return await serveBrandArtwork(request,resolveAccess);
      if (isExactSitePath(url.pathname)) return await serveExactSite(request,resolveAccess,enrollment?.customer,hasTesterSeat);
      if (url.pathname.startsWith('/native/exact-api/')) {
        if (request.method === 'POST' && request.headers.get('origin') !== origin) return deny(403,'native_origin_required');
        const apiPath = url.pathname.slice('/native/exact-api/'.length);
        if (testerContext && apiPath === 'functions/coreTesterIQSeatAdmin')
          return await handleTesterSeat(request, testerContext);
        if (enrollment && ['auth/register','auth/resend-otp','auth/verify-otp'].includes(apiPath))
          return await enrollment.handle(request);
        if (apiPath === 'auth/settings' || apiPath === 'app/public-settings') {
          if (request.method !== 'GET') return deny(405,'method_not_allowed');
          const settings = {enable_google_login:false,enable_username_password:true,enable_sso_login:false};
          return Response.json(apiPath === 'auth/settings' ? {auth_config:settings} :
            {id:'6aeabe88ef37542746e10df3',public_settings:{name:'Rosie Core',auth_config:settings}}, {headers});
        }
        const current = await resolveAccess(request);
        if (enrollment && apiPath === 'admin/users') return await listCoreUsers(request,{identity,current,origin});
        if (enrollment && apiPath.startsWith(directiveSourcePrefix))
          return await downloadDirectiveSource(request,{current,origin,pool:exactPool,key:apiPath.slice(directiveSourcePrefix.length)});
        if (!current && enrollment && ['auth/me','functions/coreCustomerHome'].includes(apiPath)) {
          const profile=await enrollment.customer(request);
          if (profile) {
            if(apiPath==='auth/me' && request.method==='GET')return Response.json(profile,{headers});
            if(apiPath==='functions/coreCustomerHome' && request.method==='POST') {
              const home = {products:[],productsPartial:false,directDConnected:false,billing:[],availableCredits:null,news:[]};
              try {
                home.products = await customerProducts(request, testerContext);
              } catch (error) {
                if (error.status === 403) return deny(403, 'verified_core_account_required');
                home.productsPartial = true;
              }
              return Response.json(home,{headers});
            }
            return deny(405,'method_not_allowed');
          }
        }
        if (apiPath === 'backup') {
          if (request.method !== 'POST') return deny(405,'method_not_allowed');
          if (!current) return deny(401,'native_core_session_required');
          if (!current.access || current.actor.grant !== 'administrator') return deny(403,'core_administrator_required');
          return deny(501,'native_backup_export_unavailable');
        }
        if (apiPath === 'auth/me') {
          if (request.method !== 'GET') return deny(405,'method_not_allowed');
          if (!current) return deny(401,'native_core_session_required');
          if (!current.access) return deny(403,'native_core_customer_grant_required');
          const {rows} = await identity.pool.query('SELECT id,email,name FROM public."user" WHERE id=$1 AND "emailVerified" AND banned IS NOT TRUE',[current.actor.subject]);
          if (rows.length !== 1) return deny(403,'native_core_verified_identity_required');
          const {id,email,name} = rows[0];
          return Response.json({id,email,full_name:name,email_verified:true,role:current.actor.grant === 'administrator' ? 'admin' : 'user'},{headers});
        }
        const context = {origin,actor:current?.actor,access:current?.access};
        if (apiPath === 'functions/coreCustomerHome') return await handleExactCustomerHome({request,...context,pool:identity.pool});
        const result = await handleExactApi(request,{...context,pool:exactPool,brandPool,providerVault});
        if (result) return result;
        if (apiPath === 'auth/register' || apiPath === 'auth/resend-otp' || apiPath === 'auth/verify-otp') return deny(403,'staging_enrollment_is_invitation_only');
        return deny(501,'operation_unavailable_in_native_staging');
      }
      if (request.method !== 'GET' && !(request.method === 'POST' && url.pathname === `${warRoom}/command`)) return deny(405,'core_staging_read_only');
      const current = await resolveAccess(request);
      if (isOperationsPath(url.pathname)) {
        if (!current) return operationsAccessError(url.pathname, 401);
        if (!current.access) return operationsAccessError(url.pathname, 403);
        return await operationsRoute(url.pathname, current.actor, operationsPool);
      }
      if (!current) return deny(401, 'native_core_session_required');
      if (!current.access) return deny(403, 'native_core_customer_grant_required');
      const { actor, access } = current;
      if (isCustomerRoute(url.pathname)) return await customerRoute({request, actor, access, pool: identity.pool});
      if (!hasWarRoomSeat(access)) return deny(403, 'war_room_workspace_grant_required');
      const operator = { ...actor, organization: access.tenant_id, targets: ['war-room'], templates: ['scoped-engineering'], canCommand: false };
      const console = createWarRoomCommandHandler({ origin, prefix: warRoom, resolveOperator: async () => operator,
        service: {
          async command(grant, command) {
            if (command.action !== 'preview') reject(403, 'scramble_release_and_runner_grants_required');
            const plan = normalizeMission(command.mission, grant);
            return { outcome: 'plan_preview', ...previewMission({ request: plan, catalog: missionTemplates }) };
          },
          async dashboard(_operator, id) {
            const result = await commandPool?.query(`SELECT id FROM warroom_command.mission
              WHERE organization = $1 AND ($2::uuid IS NULL OR id = $2) LIMIT 1`, [access.tenant_id, id ?? null]);
            // Current mission details need canonical ticket readback. A local row alone is not execution evidence.
            return { missions: [], roster: null, templates: operator.templates, targets: operator.targets, canPreview: true, operatingMode: 'unverified',
              workspace: access.workspace_name, seatId: access.seat_id, missionReadbackPending: !result || result.rowCount > 0 };
          },
        },
      });
      return console(request);
    } catch {
      return deny(503, 'native_core_readback_unavailable');
    }
  };
}
