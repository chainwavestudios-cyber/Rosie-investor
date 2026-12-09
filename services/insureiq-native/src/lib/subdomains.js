export const DOMAIN_ROOT = 'underwriteriq.tech';

export const ACCOUNT_KINDS = [
  {
    key: 'brokerage',
    label: 'Brokerage firm',
    blurb: 'Runs the platform for its own agencies: its own knowledge base, its own address, and a per-seat plan for the teams it onboards.',
    address: true,
  },
  {
    key: 'agency',
    label: 'Agency or team',
    blurb: 'Your own branded address with admin, manager and agent seats, each arriving with its own assistant seat.',
    address: true,
  },
  {
    key: 'individual',
    label: 'Individual producer',
    blurb: 'One desk on the main platform — no separate address to manage.',
    address: false,
  },
];

export const ACCOUNT_KIND_LABEL = Object.fromEntries(ACCOUNT_KINDS.map((kind) => [kind.key, kind.label]));

const RESERVED = new Set([
  'www', 'app', 'api', 'admin', 'dashboard', 'mail', 'email', 'smtp', 'pop', 'imap', 'support',
  'help', 'billing', 'payments', 'docs', 'status', 'staging', 'dev', 'test', 'demo', 'cdn',
  'assets', 'static', 'login', 'auth', 'portal', 'partners', 'brokerage', 'underwriteriq',
]);

export function normalizeSubdomain(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export function subdomainError(value) {
  if (!value) return 'An address is required for this workspace';
  if (value.length < 3) return 'Use at least three characters';
  if (RESERVED.has(value)) return 'That address is held back for the platform';
  return '';
}

export function workspaceUrl(subdomain) {
  return subdomain ? `https://${subdomain}.${DOMAIN_ROOT}` : '';
}

export function currentSubdomain() {
  const host = typeof window === 'undefined' ? '' : window.location.hostname;
  if (!host || !host.endsWith(`.${DOMAIN_ROOT}`)) return null;
  const first = host.slice(0, -(DOMAIN_ROOT.length + 1));
  return first && !first.includes('.') ? first : null;
}