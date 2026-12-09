/** Unambiguous bridge storage keys. Ordinary colon-free tuples retain v1 keys.
 * Colon-bearing tuples use a domain-separated hash of an ordered JSON tuple.
 * The v2 key has no colon and cannot overlap a legacy delimiter-joined key.
 * Do not switch a populated legacy store without a reviewed migration.
 */
import { createHash } from 'node:crypto';
export function bridgeStorageKey(domain, parts) {
  if (!parts.some(part => part.includes(':'))) return parts.join(':');
  return domain + '-v2-' + createHash('sha256').update(JSON.stringify(parts)).digest('hex');
}
