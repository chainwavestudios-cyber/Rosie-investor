import {readFile} from 'node:fs/promises';

export async function serveBrandArtwork(request, resolveAccess) {
  const path = new URL(request.url).pathname;
  const match = /^\/core-brand-assets\/([a-f0-9]{64}\.png)$/.exec(path);
  const headers = {'cache-control':'private, no-store','x-content-type-options':'nosniff'};
  const deny = status => new Response(null,{status,headers});
  if (!match) return deny(404);
  if (!['GET','HEAD'].includes(request.method)) return deny(405);
  const current = await resolveAccess(request);
  if (!current?.actor) return deny(401);
  const {actor,access} = current;
  if (!access?.seat_id || !access.tenant_id || !actor.subject || actor.active !== true ||
      actor.environment !== 'staging' || actor.mfaReady !== true || actor.grant !== 'administrator' ||
      actor.organization !== 'rosie-core-internal') return deny(403);
  try {
    const bytes = await readFile(new URL('./assets/'+match[1],import.meta.url));
    return new Response(request.method==='HEAD'?null:bytes,{headers:{...headers,'content-type':'image/png','content-length':String(bytes.length)}});
  } catch(error) {
    return deny(error.code==='ENOENT'?404:503);
  }
}
