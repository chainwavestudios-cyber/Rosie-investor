import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {readFileSync} from 'node:fs';

const publicPages = new Set(['/', '/privacy', '/terms', '/marketplace', '/api-store', '/services/abracadabra', '/customer/login', '/customer/consent','/oauth/consent']);
const signInPages = new Set(['/login', '/admin/login', '/register', '/forgot-password', '/reset-password', '/auth/mfa', '/mfa']);
const customerPages = new Set(['/customer/home', '/hit-plan', '/apps/testeriq', '/customer/start',
  '/war-room/keys', '/war-room/authorize', '/directd/authorize', '/insureiq/authorize', '/insureiq/integrations',
  '/testeriq/authorize', '/emailiq/authorize', '/voiceiq/authorize', '/api-store/developer', '/oauth/consent']);
const adminPages = new Set(['/admin', '/dashboard', '/ui-kit', '/brand-studio', '/connected-future', '/rosie-mode', '/architecture',
  '/hardware', '/documentation', '/product-bible', '/shared-services', '/security/seat-privacy', '/security/encrypted-data',
  '/engineering/settlement-qa', '/engineering/fundraising-core-activation', '/engineering/testeriq', '/integrations',
  '/integration-hub', '/ai-credits', '/credit-economics', '/master-subscriptions', '/treasury']);
const media = new Set(['/customer-home/rosie-mark.webp', '/ui-engine/rosie-orbit-spline-import.glb', '/ui-engine/rosie-orbit.rml', '/bob-pilot-sample.webm']);
const publicMedia = new Set(['/exact-brand/global-master_app-icon.png', '/exact-brand/Rosie_Core_Command_Center__2_.png', '/exact-brand/manifest.json',
  '/exact-brand/directd-logo.png','/exact-brand/directd-art.png']);
const chunk = /^\/exact-assets\/(auth|public|application|customer|account|tester-gate|testeriq)\/[a-zA-Z0-9_-]+\.(js|css|woff2?|png|webp|svg|wasm)$/;
const contentTypes = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.json':'application/json','.webp':'image/webp','.png':'image/png','.webm':'video/webm','.glb':'model/gltf-binary',
  '.rml':'application/octet-stream','.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml','.wasm':'application/wasm'};
const headers = {'cache-control':'private, no-store', 'referrer-policy':'no-referrer','x-content-type-options':'nosniff',
  'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; worker-src 'self' blob:; manifest-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"};
const directory = new URL('./exact-web/', import.meta.url);
const approved = new Set(JSON.parse(readFileSync(new URL('asset-index.json',directory),'utf8')).files);
export function isExactSitePath(path) {
  return publicPages.has(path) || signInPages.has(path) || customerPages.has(path) || adminPages.has(path) ||
    path.startsWith('/exact-assets/') || path.startsWith('/exact-brand/') || media.has(path);
}
async function serve(request, relative) {
  // Relative paths are chosen by server-side route tables or a one-segment chunk allowlist.
  if (!approved.has(relative)) return Response.json({error:'core_asset_missing'},{status:404,headers});
  try {
    const bytes = await readFile(new URL(relative, directory));
    return new Response(request.method === 'HEAD' ? null : bytes, {headers:{...headers,
      'content-type':contentTypes[extname(relative)], 'content-length':String(bytes.length)}});
  } catch (error) {
    const missing = error.code === 'ENOENT';
    return Response.json({error:missing ? 'core_asset_missing':'core_asset_unavailable'}, {status:missing ? 404:503, headers});
  }
}
const redirect = path => new Response(null,{status:302,headers:{...headers,location:path}});
const deny = (status,error) => Response.json({error},{status,headers});

export async function serveExactSite(request, resolveAccess, resolveCustomer, hasTesterSeat) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (!['GET','HEAD'].includes(request.method)) return deny(405,'method_not_allowed');
  if (path === '/customer/start') {
    const key = (url.searchParams.get('product') ?? '').replaceAll('-','').toLowerCase();
    const known = ['directd','testeriq','bob','chairside','insureiq','settlementiq','voiceiq','emailiq','crmzoho','crmsalesforce',
      'interviewiq','droneintelligence','crmplugins','drone','commandxr','probo','meetingiq','fundraisingiq','telethoniq','warroom'];
    return redirect('/register?returnTo='+encodeURIComponent('/customer/home'+(known.includes(key) ? '?product='+key : '')));
  }
  if (publicMedia.has(path)) return serve(request,'application'+path);
  const asset = chunk.exec(path);
  if (asset && ['auth','public'].includes(asset[1])) return serve(request,asset[1]+path);
  if (!asset && (path.startsWith('/exact-assets/') || path.startsWith('/exact-brand/'))) return deny(404,'asset_not_found');
  const hasCookies = Boolean(request.headers.get('cookie'));
  if (signInPages.has(path)) return serve(request,'auth/index.html');
  if (publicPages.has(path)) {
    if (path === '/' && hasCookies) {
      const current = await resolveAccess(request);
      if (current?.access) return redirect(current.actor.grant === 'administrator' ? '/dashboard' : '/customer/home');
      if (!current && await resolveCustomer?.(request)) return redirect('/customer/home');
    }
    return serve(request,'public/index.html');
  }
  const current = hasCookies ? await resolveAccess(request) : null;
  if (!current && hasCookies && resolveCustomer && await resolveCustomer(request)) {
    if (asset?.[1]==='tester-gate')return serve(request,'tester-gate'+path);
    if (path==='/apps/testeriq' || asset?.[1]==='testeriq') {
      const active=hasTesterSeat && await hasTesterSeat(request);
      if (asset)return active?serve(request,'testeriq'+path):deny(403,'active_testeriq_seat_required');
      return serve(request,(active?'testeriq':'tester-gate')+'/index.html');
    }
    if (path==='/customer/home') return serve(request,'account/index.html');
    if (path==='/dashboard') return redirect('/customer/home');
    if (asset?.[1]==='account') return serve(request,'account'+path);
    if (path==='/customer-home/rosie-mark.webp') return serve(request,'application'+path);
    return deny(403,'active_core_seat_required');
  }
  if (!current || !current.access) {
    if (asset || media.has(path) || current) return deny(current ? 403 : 401,'active_core_seat_required');
    const login = adminPages.has(path) ? '/admin/login' : '/login';
    return redirect(login+'?returnTo='+encodeURIComponent(path+url.search));
  }
  const isAdmin = current.actor.grant === 'administrator';
  if (asset) {
    if (asset[1]==='testeriq' || asset[1]==='tester-gate') return deny(403,'verified_product_account_required');
    if (asset[1] === 'application' && !isAdmin) return deny(403,'core_administrator_required');
    return serve(request,asset[1]+path);
  }
  if (media.has(path)) return serve(request,'application'+path);
  if (path === '/dashboard' && !isAdmin) return redirect('/customer/home');
  if (adminPages.has(path) && !isAdmin) return deny(403,'core_administrator_required');
  return serve(request,(isAdmin ? 'application':'customer')+'/index.html');
}
