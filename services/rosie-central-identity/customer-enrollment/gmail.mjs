export const tokenUrl = 'https://oauth2.googleapis.com/token';
const identityUrl = 'https://openidconnect.googleapis.com/v1/userinfo';
const sendUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';
export const gmailScope = 'https://www.googleapis.com/auth/gmail.send';
export const senderPattern = /^[a-z0-9.]+@gmail\.com$/;

export async function googleJson(response, error) {
  if (!response.ok) throw new Error(error);
  try {
    return await response.json();
  } catch {
    throw new Error(error);
  }
}

export async function verifyGmailSender(authorization, sender, request) {
  const identity = await googleJson(await request(identityUrl, {
    headers: { authorization }, redirect: 'error', signal: AbortSignal.timeout(6000),
  }), 'gmail_sender_unverified');
  if (identity.email !== sender || identity.email_verified !== true) throw new Error('gmail_sender_mismatch');
}

export function gmailRegistrationMailer(env, request = globalThis.fetch, getRefreshToken) {
  const sender = env.ROSIE_SIGNUP_GMAIL_FROM;
  const clientId = env.ROSIE_SIGNUP_GOOGLE_CLIENT_ID;
  const clientSecret = env.ROSIE_SIGNUP_GOOGLE_CLIENT_SECRET;
  if (!senderPattern.test(sender ?? '') || !clientId || !clientSecret ||
      (!env.ROSIE_SIGNUP_GOOGLE_REFRESH_TOKEN && !getRefreshToken)) return null;

  let cached, refreshing;
  async function refresh() {
    const refreshToken = env.ROSIE_SIGNUP_GOOGLE_REFRESH_TOKEN || await getRefreshToken?.();
    if (!refreshToken) throw new Error('gmail_connection_required');
    const token = await googleJson(await request(tokenUrl, {
      method: 'POST',
      redirect: 'error',
      body: new URLSearchParams({
        client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: 'refresh_token',
      }),
      signal: AbortSignal.timeout(6000),
    }), 'gmail_token_unavailable');
    if (typeof token?.access_token !== 'string' || !token.access_token ||
        token.token_type?.toLowerCase() !== 'bearer' || !Number.isFinite(token.expires_in) || token.expires_in <= 60 ||
        (typeof token.scope === 'string' && !token.scope.split(' ').includes(gmailScope))) {
      throw new Error('gmail_token_invalid');
    }
    const authorization = 'Bearer ' + token.access_token;
    await verifyGmailSender(authorization, sender, request);
    cached = { authorization, expires: Date.now() + (Math.min(token.expires_in, 3600) - 60) * 1000 };
    return cached;
  }

  async function authorization() {
    if (cached?.expires > Date.now()) return cached.authorization;
    refreshing ??= refresh().finally(() => { refreshing = undefined; });
    return (await refreshing).authorization;
  }

  return async ({ email, subject, text }) => {
    if (typeof email !== 'string' || /[\r\n]/.test(email) ||
        typeof subject !== 'string' || /[\r\n]/.test(subject)) throw new Error('gmail_message_invalid');
    const raw = Buffer.from([
      'From: Rosie Core <' + sender + '>',
      'To: ' + email,
      'Subject: ' + subject,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(text, 'utf8').toString('base64').match(/.{1,76}/g)?.join('\r\n') ?? '',
    ].join('\r\n')).toString('base64url');
    const bearer = await authorization();
    const response = await request(sendUrl, {
      method: 'POST',
      headers: { authorization: bearer, 'content-type': 'application/json' },
      body: JSON.stringify({raw}),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 401 && cached?.authorization === bearer) cached = undefined;
    const receipt = await googleJson(response, 'gmail_delivery_unavailable');
    if (typeof receipt.id !== 'string' || !receipt.id) throw new Error('gmail_delivery_unconfirmed');
  };
}
