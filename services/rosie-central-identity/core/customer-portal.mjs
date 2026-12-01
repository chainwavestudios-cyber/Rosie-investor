// Product names, aliases and descriptions come from Rosie Core's customerProducts.js.
// Only an implemented, same-origin native route may be added to this list.
const productsByKey = {
  directd: ['Direct D', 'Your next raise starts here.'],
  testeriq: ['TesterIQ', 'Verify your product releases.'],
  bob: ['BOB Training Intelligence', 'Practice the conversations that matter.'],
  chairside: ['ChairSide', 'Make more room for your clients.'],
  insureiq: ['InsureIQ', 'Serve your clients with confidence.'],
  settlementiq: ['Settlement IQ', 'Make every conversation count.'],
  voiceiq: ['Voice IQ', 'Give your business a voice.'],
  emailiq: ['Email IQ', 'Make every follow-up count.'],
  crmzoho: ['Rosie for Zoho', 'Bring Rosie intelligence into Zoho.'],
  crmsalesforce: ['Rosie for Salesforce', 'Bring Rosie intelligence into Salesforce.'],
  interviewiq: ['Interview IQ', 'Walk into your next interview prepared.'],
  droneintelligence: ['Drone Intelligence', 'Put aerial insights to work.'],
  crmplugins: ['Rosie CRM Intelligence Plugins', 'Bring Rosie intelligence into your CRM.'],
  commandxr: ['Rosie Command XR', 'Coordinate your operations.'],
  probo: ['Probo', 'Turn compliance requirements into evidence.'],
  meetingiq: ['Meeting IQ', 'Make more of every meeting.'],
  fundraisingiq: ['Fundraising IQ', 'Build on every act of generosity.'],
  telethoniq: ['Telethon IQ', 'Bring your campaign to life.'],
  warroom: ['War Room', 'Give your team a place to think together.'],
};

export const customerPortalPaths = Object.freeze({
  home: '/native/customer/home',
  styles: '/native/customer/portal.css',
});
const home = customerPortalPaths.home;
const productDirectory = home + '?view=products';
const productDetail = key => home + '?view=product&amp;product=' + key;
const launchRoutes = new Map([['warroom', '/native/war-room']]);
export const escapeCustomerText = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export function canonicalCustomerProductKey(value) {
  if (typeof value !== 'string') return '';
  const key = value.toLowerCase().replaceAll('-', '');
  if (key === 'drone') return 'droneintelligence';
  return Object.hasOwn(productsByKey, key) ? key : '';
}

function productCatalog(products) {
  const known = Array.isArray(products);
  const enabledByKey = new Map();
  if (known) {
    for (const row of products) {
      const key = canonicalCustomerProductKey(row?.key);
      if (!key) continue;
      const enabled = row.enabled === true;
      enabledByKey.set(key, enabled && enabledByKey.get(key) !== false);
    }
  }
  return Object.entries(productsByKey).map(([key, [name, description]]) => {
    const enabled = enabledByKey.get(key) === true;
    const route = enabled && launchRoutes.get(key);
    let status = known ? 'No seat grant' : 'Access unavailable';
    if (enabled) status = route ? 'Ready to open' : 'Seat granted · launch pending';
    return { key, name, description, enabled, route, status };
  });
}

function productList(products) {
  return '<ul class="product-list">' + products.map(item =>
    `<li><div><a class="product-name" href="${productDetail(item.key)}">${item.name}</a>
      <p>${item.description}</p></div><span class="status${item.route ? ' ready' : ''}">${item.status}</span></li>`
  ).join('') + '</ul>';
}

function overview(catalog, available) {
  const enabled = catalog.filter(item => item.enabled);
  let content = available ? '<p>This seat has no product grants.</p>' : '<p>Product access could not be loaded. Refresh this page to try again.</p>';
  if (enabled.length) {
    content = '<ul class="workspace-products">' + enabled.map(item =>
      `<li><div><h3>${item.name}</h3><p>${item.description}</p></div>
      ${item.route ? `<a class="button" href="${item.route}">Open ${item.name}</a>` : `<span class="status">${item.status}</span>`}</li>`
    ).join('') + '</ul>';
  }
  return `<section class="panel"><h2>My products</h2>${content}
    <a class="text-link" href="${productDirectory}">View product directory</a></section>`;
}

function details(item) {
  if (!item) return '<p>This product is outside the Core directory.</p>';
  return `<section class="panel"><p class="description">${item.description}</p><dl>
    <div><dt>Workspace access</dt><dd>${item.status}</dd></div></dl>
    ${item.route ? `<a class="button" href="${item.route}">Open ${item.name}</a>` : ''}</section>`;
}

function seatDetails(access, role) {
  return `<section class="panel"><h2>Seat details</h2><dl>
    <div><dt>Organization</dt><dd>${escapeCustomerText(access.tenant_name)}</dd></div>
    <div><dt>Workspace</dt><dd>${escapeCustomerText(access.workspace_name)}</dd></div>
    <div><dt>Role</dt><dd>${role}</dd></div>
    <div><dt>Seat ID</dt><dd>${escapeCustomerText(access.seat_id)}</dd></div></dl>
    <a class="text-link" href="/native/login">Session and sign-out</a></section>`;
}

// The calling server must authenticate the request and authorize the current tenant
// and seat before invoking this renderer. Product rows must belong to that seat.
export function renderCustomerPortal({ access, actor, products, view = 'home', product = '' }) {
  const catalog = productCatalog(products);
  const activeView = ['products', 'product', 'account'].includes(view) ? view : 'home';
  const selected = catalog.find(entry => entry.key === canonicalCustomerProductKey(product));
  const role = new Map([['administrator', 'Administrator'], ['tester', 'Tester']]).get(actor?.grant) ?? 'Unassigned';
  let title = 'Customer Home';
  let content;
  switch (activeView) {
    case 'products':
      title = 'Product directory';
      content = `<section class="panel" aria-label="Products">${productList(catalog)}</section>`;
      break;
    case 'product':
      title = selected?.name || 'Product unavailable';
      content = details(selected) + `<p><a class="text-link" href="${productDirectory}">Back to product directory</a></p>`;
      break;
    case 'account':
      title = 'My account';
      content = seatDetails(access, role);
      break;
    default:
      content = overview(catalog, Array.isArray(products));
  }
  const activeNav = activeView === 'product' ? 'products' : activeView;
  const navigation = [['home', home, 'Home'], ['products', productDirectory, 'Products'], ['account', home + '?view=account', 'My account'],
    ['updates', '/native/customer/updates', 'Updates'], ['guide', '/native/customer/guide', 'Guide']];
  if (actor?.grant === 'administrator') {
    navigation.push(['operations', '/native/operations', 'Core dashboard'], ['admin', '/native/admin', 'Seat administration']);
  } else {
    navigation.push(['preview', '/native/operations/preview', 'Core architecture']);
  }
  const navigationHtml = navigation
    .map(([id, href, label]) => `<a href="${href}"${id === activeNav ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title} · Rosie Core</title><link rel="stylesheet" href="${customerPortalPaths.styles}"></head>
    <body><a class="skip" href="#main">Skip to content</a><header><div class="bar"><a class="brand" href="${home}">Rosie Core</a>
    <nav aria-label="Workspace">${navigationHtml}</nav><a class="session" href="/native/login">Session and sign-out</a></div></header>
    <main id="main"><p class="workspace">${escapeCustomerText(access.tenant_name)} <span aria-hidden="true">/</span> ${escapeCustomerText(access.workspace_name)}</p>
    <h1>${title}</h1><p class="seat">${role} seat · Staging</p>${content}</main></body></html>`;
}

export const customerPortalStyles = `
:root { color-scheme: dark; font: 100%/1.5 Inter, "Segoe UI", system-ui, sans-serif; color: #f4f4f4; background: #0a0a0b; }
* { box-sizing: border-box; }
body, h1, h2, h3, p, ul, dl, dd { margin: 0; }
body { min-height: 100vh; }
a { color: #ffe2a9; text-underline-offset: .2em; }
a:focus-visible { outline: 3px solid #ffe2a9; outline-offset: 4px; }
.skip { position: absolute; left: .5rem; top: -4rem; color: #16130e; background: #ffe2a9; padding: .45rem .75rem; }
.skip:focus { top: .5rem; }
header { border-bottom: 1px solid #343437; }
.bar, main { width: min(68rem, 100%); margin: 0 auto; padding-inline: clamp(1rem, 4vw, 3rem); }
.bar { display: flex; align-items: center; flex-wrap: wrap; gap: 1rem 2.5rem; min-height: 4.5rem; padding-block: .8rem; }
.brand { font-size: 1.25rem; font-weight: 750; letter-spacing: -.035em; }
.brand, nav a, .session { text-decoration: none; }
nav { display: flex; flex-wrap: wrap; gap: 1rem; }
nav a, .session { color: #c4c4c9; }
nav a[aria-current], .brand { color: #fff; }
nav a[aria-current] { text-decoration: underline; text-decoration-color: #dfbb76; text-underline-offset: .48em; }
.session { margin-left: auto; font-size: .875rem; }
main { padding-block: clamp(2rem, 6vw, 5rem); }
.workspace, .seat, .product-list p, .workspace-products p, dt { color: #bcbcc2; }
.workspace { overflow-wrap: anywhere; font-size: .9rem; }
.workspace span { margin-inline: .25rem; color: #96969c; }
h1 { font-size: clamp(2.1rem, 5vw, 3.8rem); letter-spacing: -.045em; line-height: 1.12; margin-block: .75rem .5rem; }
h2 { font-size: 1.25rem; } h3 { font-size: 1.12rem; }
.panel { padding: clamp(1rem, 3vw, 2rem); margin-block: 2rem 1.5rem; border: 1px solid #353538; background: #151516; border-radius: .8rem; }
.panel > h2 + p, .panel > h2 + dl { margin-top: 1rem; }
.product-list, .workspace-products { list-style: none; padding: 0; }
.product-list li, .workspace-products li, dl div { display: flex; align-items: center; justify-content: space-between; gap: .75rem 1.5rem; padding-block: 1rem; border-bottom: 1px solid #343438; }
.product-list li:first-child { padding-top: 0; }
.product-list li:last-child { border: 0; padding-bottom: 0; }
.product-name { font-weight: 650; color: #f5f3ef; }
.product-list p, .workspace-products p { font-size: .9rem; margin-top: .2rem; }
.button { display: inline-block; padding: .55rem .9rem; border-radius: .4rem; background: #ffe2a9; color: #302512; text-decoration: none; font-weight: 650; }
.text-link, dl + .button { display: inline-block; margin-top: 1.1rem; }
.status { color: #c4c4c9; font-size: .85rem; } .ready { color: #9fe1bf; }
dd { text-align: right; overflow-wrap: anywhere; }
@media (max-width: 40rem) {
 .bar { gap: .75rem 1rem; } nav { order: 3; width: 100%; }
 .product-list li, .workspace-products li { align-items: flex-start; flex-direction: column; }
 dl div { align-items: flex-start; } .session { margin-left: auto; }
}
`;
