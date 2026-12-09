/**
 * InsureIQ's same-origin native transport.
 *
 * Identity, workspace, role and provider grants are resolved by the server from
 * the Core session. The browser holds only a CSRF token in this module's memory.
 */
const API_ROOT = '/api/insureiq';
const SESSION_EVENT = 'insureiq:session-expired';
let csrfToken = '';
let pendingSession = null;
let sessionEpoch = 0;

export class InsureApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'InsureApiError';
    this.status = status;
    this.data = data;
    this.response = { status, data };
  }
}

export function forgetNativeSession() {
  sessionEpoch += 1;
  csrfToken = '';
  pendingSession = null;
}

function expireSession() {
  forgetNativeSession();
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SESSION_EVENT));
}

async function readResponse(response) {
  const type = response.headers.get('content-type') || '';
  const data = type.includes('application/json')
    ? await response.json().catch(() => ({}))
    : {};
  if (!response.ok) {
    if (response.status === 401) expireSession();
    const message = typeof data.error === 'string' ? data.error
      : data.error?.message || data.message || 'InsureIQ could not complete this request.';
    throw new InsureApiError(message, response.status, data);
  }
  return data;
}

export async function readNativeSession() {
  if (!pendingSession) {
    const epoch = sessionEpoch;
    const request = fetch(API_ROOT + '/auth/me', {
      method: 'GET', credentials: 'same-origin', cache: 'no-store',
      headers: { Accept: 'application/json' },
    }).then(readResponse).then(session => {
      if (epoch !== sessionEpoch) throw new InsureApiError('Your sign-in session changed. Please retry.', 401, { error: 'core_session_changed' });
      if (session?.contract !== 'rosie.core.workspace.v1' ||
          !session.user?.id || !session.workspace?.id ||
          session.user.agency_id !== session.workspace.id ||
          typeof session.csrfToken !== 'string' || !session.csrfToken) {
        expireSession();
        throw new InsureApiError('Your Core workspace could not be verified.', 401, { error: 'core_identity_unverified' });
      }
      csrfToken = session.csrfToken;
      return session;
    });
    pendingSession = request;
    request.finally(() => {
      if (pendingSession === request) pendingSession = null;
    }).catch(() => {});
  }
  return pendingSession;
}

/** @param {string} path
 * @param {{method?: string, body?: unknown, formData?: FormData}} [options]
 */
export async function nativeRequest(path, { method = 'POST', body, formData } = {}) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    throw new TypeError('A native API path is required.');
  }
  if (method !== 'GET' && !csrfToken) await readNativeSession();
  const headers = { Accept: 'application/json' };
  if (method !== 'GET') headers['X-CSRF-Token'] = csrfToken;
  if (!formData && body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(API_ROOT + path, {
    method, credentials: 'same-origin', cache: 'no-store', headers,
    body: formData || (body === undefined ? undefined : JSON.stringify(body)),
  });
  return readResponse(response);
}

function pagination(sortOrOptions, limit, skip) {
  if (sortOrOptions && typeof sortOrOptions === 'object') {
    const { sort, limit: pageLimit, skip: pageSkip } = sortOrOptions;
    return { sort, limit: pageLimit, skip: pageSkip };
  }
  return { sort: sortOrOptions, limit, skip };
}

function entityClient(entity) {
  if (!/^[A-Z][A-Za-z0-9]*$/.test(entity)) throw new TypeError('Unknown entity name.');
  const execute = (operation, options = {}) =>
    nativeRequest('/entities/' + encodeURIComponent(entity), { body: { operation, ...options } });
  return Object.freeze({
    list: (sort, limit, skip) => execute('list', pagination(sort, limit, skip)),
    filter: (filter = {}, sort, limit, skip) => execute('filter', { filter, ...pagination(sort, limit, skip) }),
    get: id => execute('get', { id }),
    count: (filter = {}) => execute('count', { filter }),
    /** @param {{query?: object, groupBy?: string}} [options] */
    aggregate: ({ query = {}, groupBy, ...options } = {}) =>
      execute('aggregate', { filter: query, groupBy, ...options }),
    create: data => execute('create', { data }),
    bulkCreate: data => execute('bulkCreate', { data }),
    update: (id, data) => execute('update', { id, data }),
    bulkUpdate: data => execute('bulkUpdate', { data }),
    delete: id => execute('delete', { id }),
  });
}

const entityCache = new Map();
const entities = new Proxy(Object.create(null), {
  get(_target, entity) {
    if (typeof entity !== 'string' || entity === 'then') return undefined;
    if (!entityCache.has(entity)) entityCache.set(entity, entityClient(entity));
    return entityCache.get(entity);
  },
});

async function upload({ file }, visibility = 'private') {
  if (!(file instanceof Blob)) throw new TypeError('Choose a file to upload.');
  const formData = new FormData();
  formData.append('file', file);
  formData.append('visibility', visibility);
  return nativeRequest('/files', { formData });
}

export function startCoreSignIn(returnTo = '/') {
  const path = typeof returnTo === 'string' && returnTo.startsWith('/') &&
    !returnTo.startsWith('//') && !returnTo.includes('\\') ? returnTo : '/';
  const url = new URL('/auth/core/start', window.location.origin);
  url.searchParams.set('returnTo', path);
  // A workspace selector is only a requested destination. Core validates access.
  const requestedWorkspace = new URLSearchParams(window.location.search).get('core_workspace');
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedWorkspace || '')) {
    url.searchParams.set('core_workspace', requestedWorkspace);
  }
  window.location.assign(url.href);
}

export const nativeClient = Object.freeze({
  entities,
  functions: {
    async invoke(name, body = {}) {
      if (!/^[A-Za-z][A-Za-z0-9]*$/.test(name)) throw new TypeError('Unknown InsureIQ operation.');
      return { data: await nativeRequest('/functions/' + encodeURIComponent(name), { body }) };
    },
  },
  auth: {
    me: async () => (await readNativeSession()).user,
    async logout(redirectTo) {
      await nativeRequest('/auth/logout', { body: {} });
      forgetNativeSession();
      if (redirectTo) {
        const url = new URL(redirectTo, window.location.origin);
        window.location.assign(url.origin === window.location.origin ? url.pathname + url.search : '/login');
      }
    },
    loginWithProvider: (_provider, returnTo) => startCoreSignIn(returnTo),
  },
  integrations: { Core: {
    UploadPrivateFile: args => upload(args, 'private'),
    UploadPublicFile: args => upload(args, 'public'),
    UploadFile: args => upload(args, 'private'),
  } },
});

export { SESSION_EVENT };
