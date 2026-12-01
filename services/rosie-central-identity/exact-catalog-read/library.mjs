// These exact keys are referenced by CoreProductBible, CoreAgentAssignments and
// SystemArchitecture (including src/lib/coreArchitectureReadModel.js) at the pinned revision.
const keys=new Set([
  'rosie-core-product-bible-native-v5-review',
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
    const normalized={...body,limit:body.limit??3,sort:body.sort??'-updated_date'};
    if(body.filter.doc_key==='rosie-core-product-bible-native-v5-review'){
      normalized.filter={...body.filter,version:5,classification:'internal_restricted',audience:{$in:['engineering','platform_admin']},
        status:{$in:['draft','in_review']}};
      normalized.fields=['id','doc_key','title','version','status','source_verification','classification','audience','content_markdown'];
    }
    return normalized;
  }
  reject('invalid_request');
}
export async function readHistoricalBible(pool,body,request,origin,reject) {
  if(Object.keys(body).length!==1)reject('invalid_request');
  if(request.headers.get('origin')!==origin || (request.headers.has('sec-fetch-site') &&
    request.headers.get('sec-fetch-site')!=='same-origin'))reject('forbidden');
  if(!pool?.query)reject('unavailable');
  const {rows}=await pool.query(`SELECT CASE WHEN current_user='rosie_core_exact_reader' AND current_database()='rosie_core_native_staging'
    THEN (SELECT coalesce(jsonb_agg(to_jsonb(v)),'[]'::jsonb) FROM rosie_core_exact.historical_product_bible_v4 v) END AS records`);
  const data=rows[0]?.records;
  if(!Array.isArray(data)||data.length>1||data.some(d=>d.doc_key!=='rosie-core-product-bible-v1'||d.version!==4||
    d.status!=='approved'||d.source_verification!=='unverified'||d.current_policy_authority!==false||!d.content_markdown))reject('unavailable');
  return {data};
}
export function requireRevisionKey(body,reject) {
  if (body.operation!=='filter' || !body.filter || Object.keys(body.filter).length!==1 ||
      typeof body.filter.doc_key!=='string' || !body.filter.doc_key.trim() || body.filter.doc_key.length>256 ||
      (body.limit??50)>200) reject('invalid_request');
}
