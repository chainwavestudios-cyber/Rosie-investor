import { renderAdminDashboard } from './admin-dashboard.mjs';
import { guideStyles, renderCoreGuide } from './core-guide.mjs';
import { loadCustomerAnnouncements, renderCustomerAnnouncements } from './customer-announcements.mjs';
import { customerPortalPaths, customerPortalStyles, renderCustomerPortal } from './customer-portal.mjs';

export const coreSourceRevision = 'd81d7f207612943cf15a8807515986cff758ccae';
const guide = '/native/customer/guide';
const updates = '/native/customer/updates';
const account = '/native/customer/account.json';
const admin = '/native/admin';

export function isCustomerRoute(pathname) {
  return [customerPortalPaths.home, customerPortalPaths.styles, updates, account, admin, guide, guide + '.css'].includes(pathname)
    || pathname.startsWith(guide + '/');
}

export function hasWarRoomSeat(access) {
  return access.tenant_id === 'qa-native-core-staging' && access.workspace_id === 'warroom-qa-staging';
}

const headers = {
  'cache-control': 'no-store',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'none'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};
const html = content => new Response(content, {headers: {...headers, 'content-type': 'text/html; charset=utf-8'}});

// Caller authenticates MFA and reads the current, single unrevoked tenant seat before dispatch.
export async function customerRoute({request, actor, access, pool}) {
  const url = new URL(request.url);
  if (url.pathname === admin) {
    if (actor.grant !== 'administrator') return Response.json({error:'administrator_required'}, {status:403, headers});
    return renderAdminDashboard({pool, access, actor});
  }
  if (url.pathname === customerPortalPaths.styles || url.pathname === guide + '.css') {
    const css = url.pathname === customerPortalPaths.styles ? customerPortalStyles : guideStyles;
    return new Response(css, {headers: {...headers, 'content-type':'text/css; charset=utf-8'}});
  }
  if (url.pathname === guide || url.pathname.startsWith(guide + '/')) {
    const content = renderCoreGuide(url.pathname);
    if (content !== null) return html(content);
    return Response.json({error:'guide_not_found'}, {status:404, headers});
  }
  // This staging seat was issued for the War Room workspace. Other product grants
  // use separate authorities and cannot be inferred from a Core seat.
  const products = hasWarRoomSeat(access) ? [{key: 'warroom', enabled: true}] : [];
  if (url.pathname === account) {
    return Response.json({
      organization: {id: access.tenant_id, name: access.tenant_name},
      workspace: {id: access.workspace_id, name: access.workspace_name},
      seat: {id: access.seat_id, role: actor.grant}, products,
    }, {headers});
  }
  if (url.pathname === updates) {
    const rows = await loadCustomerAnnouncements(pool, access.tenant_id, products.map(item => item.key));
    return html(renderCustomerAnnouncements(rows));
  }
  return html(renderCustomerPortal({
    actor, access, products,
    view: url.searchParams.get('view') ?? 'home',
    product: url.searchParams.get('product') ?? '',
  }));
}
