const productKey = /^[a-z0-9][a-z0-9_-]{1,63}$/;
const keysFor = {
  published_manifest: ['action', 'app_key'],
  publish: ['action', 'app_key', 'release_note'],
  rollback: ['action', 'app_key', 'release_note', 'target_release_id'],
};

const operate = `SELECT CASE WHEN current_database()='rosie_core_native_staging'
  AND current_user='rosie_core_brand_publisher'
  THEN rosie_core_brand_studio.operate($1,$2,$3,$4,$5) END AS result`;

export async function handleBrandStudio(name, request, context, {reply, reject, jsonBody, requireAdministrator}) {
  if (name !== 'coreBrandStudio') return null;
  if (request.method !== 'POST') return reply({error:'POST required'}, 405);
  requireAdministrator(context.actor, context.access);
  if (context.actor.organization !== 'rosie-core-internal' || request.headers.get('sec-fetch-site') === 'cross-site') reject('forbidden');
  const body = await jsonBody(request, 4096);
  const action = body.action;
  if (!Object.hasOwn(keysFor, action)) return reply({error:'Unsupported brand action'}, 400);
  if (Object.keys(body).some(key => !keysFor[action].includes(key))) return reply({error:'Unexpected brand action fields'}, 400);
  if (typeof body.app_key !== 'string' || !productKey.test(body.app_key)) return reply({error:'Valid product key required'}, 400);
  if (action !== 'published_manifest' && request.headers.get('origin') !== new URL(request.url).origin) reject('forbidden');
  const note = typeof body.release_note === 'string' ? body.release_note.trim().slice(0,400) : '';
  if (action !== 'published_manifest' && note.length < 5) return reply({error:'Enter a release note of at least five characters'}, 400);
  const target = typeof body.target_release_id === 'string' ? body.target_release_id.trim().slice(0,100) : '';
  try {
    const {rows} = await context.brandPool.query(operate,[action,body.app_key,note,target,context.actor.subject]);
    if (rows.length !== 1 || !rows[0].result) return reply({error:'Brand operation unavailable'},503);
    return reply(rows[0].result);
  } catch (error) {
    // These custom SQLSTATEs are emitted only by the fixed native contract.
    if (['BR400','BR404','BR409'].includes(error.code)) return reply({error:error.message}, Number(error.code.slice(2)));
    return reply({error:'Brand operation unavailable'},503);
  }
}
