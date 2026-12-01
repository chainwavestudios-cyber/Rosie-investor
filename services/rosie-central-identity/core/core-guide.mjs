// Customer-facing summaries of chainwavestudios-cyber/rosie-core-platform
// at d81d7f207612943cf15a8807515986cff758ccae. The router enforces access
// before calling this renderer. It accepts a pathname and reads no account data.
const guidePath = '/native/customer/guide';
const homePath = '/native/customer/home';
const loginPath = '/native/login';
const maximumDocumentBytes = 16 * 1024;

const articles = [
  {
    slug: 'overview',
    // src/pages/WhatsRosieCore.jsx, blob 62e6fb32b893bd83899d9ec51c76beea2dd72e8d.
    title: 'What is Rosie Core?',
    description: 'How Core works with the Rosie products your organization uses.',
    sections: [
      ['What Core brings together', 'Rosie Core provides shared standards for identifying products and organizations, reporting service health, and recording usage. A participating product can send Core a signed event describing an action, when it occurred and which organization it belongs to.'],
      ['Where to find your records', 'Use the product where the work happened to find its customer records. For example, BOB Training Intelligence manages training sessions and private training materials. Settlement IQ manages its contacts, calls and transcripts.'],
      ['Reading a connection status', 'A product can appear in the portfolio while its connection is still being tested. Check the reported connection status before relying on a product’s usage or health information.'],
    ],
  },
  {
    slug: 'privacy',
    // src/pages/CorePrivacyPolicy.jsx, blob a5ddb6d1eb041a00fafc9c14f0418aa912e173fb.
    title: 'Your workspace and privacy',
    description: 'Who to ask about workspace records and connected accounts.',
    sections: [
      ['Workspace records', 'When your organization provides a workspace, it decides how to use the information in it. Ask your workspace administrator about access to your organization’s records or requests to correct, export or delete them.'],
      ['Connected accounts', 'Review the permissions a connected service requests before you approve access. You can review or revoke a grant in the provider’s own security settings. The provider’s privacy policy applies to information it holds.'],
      ['AI and speech features', 'A feature that drafts text or transcribes speech may send input to a provider chosen for your workspace. Check with your administrator before submitting customer information.'],
    ],
  },
  {
    slug: 'account-use',
    // src/pages/CoreTermsOfService.jsx, blob 1663f3bf674d383af2416789c8831996615fd8c1.
    title: 'Using your account',
    description: 'How to work within your assigned role and review AI output.',
    sections: [
      ['Your sign-in', 'Use your own account and keep your sign-in credentials and verification methods private. Tell your administrator promptly if you suspect someone else used your account.'],
      ['Workspace permissions', 'Your administrator assigns workspace roles. Ask them if you need different access. Connect a third-party account only when your organization has authorized you to grant the requested permissions.'],
      ['Reviewing drafts and transcripts', 'Read AI-generated material before sending it to anyone. Check details that could affect a customer, payment or decision, and confirm you have the permissions and consent required for any messages, calls or recordings.'],
    ],
  },
];

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => htmlEntities[character]);

function link(path, title) {
  return `<a href="${escapeHtml(path)}">${escapeHtml(title)}</a>`;
}

export const guideStyles = `html{color-scheme:light}body{margin:0;background:#f9faf7;color:#192c2a;font:1.05rem/1.6 system-ui,sans-serif}
header,main{max-width:43rem;margin:auto;padding:1.4rem clamp(1rem,4vw,2rem)}header{border-bottom:1px solid #ccd6d0}
nav{display:flex;gap:.8rem 1.5rem;flex-wrap:wrap}a{color:#075c50;text-underline-offset:.18em}a:focus-visible{outline:3px solid #9a5612;outline-offset:3px}
h1,h2{line-height:1.2;text-wrap:balance}h1{font-size:clamp(2rem,5vw,2.75rem);margin:.5em 0}h2{font-size:1.2rem;margin:1.65em 0 .4em}
p{margin:.4em 0 1em}ul{padding-left:1.25rem}li{margin:1.1em 0}li p{margin:.2em 0}.back{margin-top:2rem}`;

export function renderCoreGuide(path) {
  if (typeof path !== 'string' || path.length > 96) return null;
  const pathname = path.endsWith('/') ? path.slice(0, -1) : path;
  const article = articles.find(({ slug }) => pathname === `${guidePath}/${slug}`);
  if (pathname !== guidePath && !article) return null;

  const title = article?.title ?? 'Rosie Core guide';
  const body = article
    ? article.sections.map(([heading, paragraph]) =>
        `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(paragraph)}</p></section>`).join('\n') +
      `<p class="back">${link(guidePath, 'All guide topics')}</p>`
    : `<ul>${articles.map(({ slug, title, description }) =>
        `<li>${link(`${guidePath}/${slug}`, title)}<p>${escapeHtml(description)}</p></li>`).join('\n')}</ul>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title><link rel="stylesheet" href="/native/customer/guide.css"></head>
<body><header><nav aria-label="Customer navigation">${link(homePath, 'Customer Home')}${link(loginPath, 'Sign in')}</nav></header>
<main><h1>${escapeHtml(title)}</h1>${body}</main></body></html>`;
  if (Buffer.byteLength(html, 'utf8') > maximumDocumentBytes) throw new RangeError('Guide page exceeds the document size limit');
  return html;
}
