import {createHash} from 'node:crypto';

export const directiveSourcePrefix = 'admin/documentation/source/';
const headers = {'cache-control':'private, no-store','x-content-type-options':'nosniff',
  'referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; sandbox; frame-ancestors 'none'"};
const deny = (status,error) => Response.json({error},{status,headers});

export async function downloadDirectiveSource(request,{current,origin,pool,key}) {
  if (request.method !== 'GET') return deny(405,'method_not_allowed');
  if (!current?.actor) return deny(401,'native_core_session_required');
  const {actor,access} = current;
  const url = new URL(request.url);
  const site = request.headers.get('sec-fetch-site');
  if (url.origin !== origin || !actor.subject || actor.active !== true || actor.mfaReady !== true ||
      actor.grant !== 'administrator' || actor.environment !== 'staging' || actor.organization !== 'rosie-core-internal' ||
      !access?.seat_id || !access.tenant_id || access.subject !== actor.subject ||
      (request.headers.has('origin') && request.headers.get('origin') !== origin) ||
      (site && !['same-origin','none'].includes(site))) return deny(403,'core_administrator_required');
  if (url.search || !/^core-native-directive-[a-z0-9-]{1,45}$/.test(key)) return deny(404,'source_not_found');
  if (!pool?.query) return deny(503,'source_unavailable');
  try {
    const {rows} = await pool.query(`SELECT original_filename,source_sha256,pdf
      FROM rosie_core_catalog.directive_original_pdf
      WHERE current_database()='rosie_core_native_staging' AND current_user='rosie_core_exact_reader' AND doc_key=$1`,[key]);
    if (rows.length !== 1) return deny(404,'source_not_found');
    const {original_filename,source_sha256,pdf} = rows[0];
    if (!/^[A-Za-z0-9 ._-]{1,120}\.pdf$/.test(original_filename) || !Buffer.isBuffer(pdf) ||
        pdf.length > 1048576 || pdf.subarray(0,5).toString() !== '%PDF-' ||
        createHash('sha256').update(pdf).digest('hex') !== source_sha256) return deny(503,'source_integrity_unavailable');
    return new Response(new Uint8Array(pdf),{headers:{...headers,'content-type':'application/pdf',
      'content-disposition':`attachment; filename="${original_filename}"`,'content-length':String(pdf.length)}});
  } catch {
    return deny(503,'source_unavailable');
  }
}
