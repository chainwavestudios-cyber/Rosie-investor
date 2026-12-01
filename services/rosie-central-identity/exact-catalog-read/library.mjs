// These exact keys are referenced by CoreProductBible, CoreAgentAssignments and
// SystemArchitecture (including src/lib/coreArchitectureReadModel.js) at the pinned revision.
const keys=new Set([
  'rosie-core-product-bible-v1','rosie-core-product-bible-architecture-audit-20261116',
  'connected-future-four-agent-p0-assignment-board-20261117','rosie-core-support-by-design-product-bible-standard-v1',
  'rosie-core-captain-private-subticket-guardian-memory-protocol-20261118','rosie-guardian-support-kit-16-app-retrofit-standard-20261117',
  'rosie-core-vip-support-bolt-patch-radio-network-20261118','rosie-core-15-app-ten-agent-connectivity-offensive-20261117',
  'fundraising-iq-five-agent-master-build-20261117','rosie-core-shared-abracadabra-first-onboarding-and-integration-installer-v1-20261118',
]);
export function documentRead(body, types, reject) {
  const hasOnly=allowed=>Object.keys(body).every(k=>allowed.includes(k));
  if (body.operation==='get' && hasOnly(['operation','id'])) return body;
  if (body.operation==='list' && hasOnly(['operation','sort','limit','skip']) && body.sort==='-updated_date' &&
    Number.isSafeInteger(body.limit) && body.limit>=1 && body.limit<=200) {
    return {...body,fields:Object.keys(types).filter(k=>k!=='content_markdown')};
  }
  if (body.operation==='filter' && hasOnly(['operation','filter','sort','limit','skip']) &&
    body.filter && Object.keys(body.filter).length===1 && keys.has(body.filter.doc_key) &&
    (body.sort===undefined||body.sort==='-updated_date') && (body.skip??0)===0 &&
    Number.isSafeInteger(body.limit??3) && (body.limit??3)>0 && (body.limit??3)<=3) {
    return {...body,limit:body.limit??3,sort:body.sort??'-updated_date'};
  }
  reject('invalid_request');
}
export function requireRevisionKey(body,reject) {
  if (body.operation!=='filter' || !body.filter || Object.keys(body.filter).length!==1 ||
      typeof body.filter.doc_key!=='string' || !body.filter.doc_key.trim() || body.filter.doc_key.length>256 ||
      (body.limit??50)>200) reject('invalid_request');
}
