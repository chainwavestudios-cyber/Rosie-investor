/**
 * Rosie Core Product Bible G0-G7 cryptographic evidence preflight v1.
 * Read-only verifier. NO authority to deploy, enable SSO, charge, send, or run agents.
 * Only an independently trusted CI/security service may issue attestations.
 */
export const BIBLE_GATE_CONTRACT='rosie.core.product-bible.gate.v1';
export const BIBLE_GATES=Object.freeze(['G0','G1','G2','G3','G4','G5','G6','G7']);
export const BIBLE_KEY='rosie-core-product-bible-v1';
const FIELDS=Object.freeze(['contract','app_key','gate_key','environment','source_commit','policy_doc_key',
 'policy_version','evidence_sha256','issuer','implementer_id','reviewer_id','security_verdict',
 'owner_approval_ref','issued_at','expires_at','nonce']);
const enc=new TextEncoder();
const fail=(reason,gates=[])=>Object.freeze({
 mode:'read_only',contract:BIBLE_GATE_CONTRACT,status:'blocked',
 reason,gates,verified_gate_count:gates.filter(x=>x.status==='signed_verified').length,
 production_release_authorized:false,customer_activation_authorized:false,
 paid_ai_authorized:false,provider_calls_authorized:false
});
const goodObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const match=(v,p)=>typeof v==='string'&&p.test(v);
const hex40=/^[0-9a-f]{40}$/;
const hex64=/^[0-9a-f]{64}$/;
const validId=/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{2,127}$/;
const expectedKeys=(x,fields)=>goodObj(x)&&Object.keys(x).length===fields.length&&
 Object.keys(x).every(k=>fields.includes(k));
const fromB64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'=='),c=>c.charCodeAt(0));
const bytes=(p,kid)=>enc.encode(BIBLE_GATE_CONTRACT+'\n'+kid+'\n'+JSON.stringify(Object.fromEntries(FIELDS.map(k=>[k,p[k]]))));
export async function verifyBibleGateEvidence(envelope,{
 publicKey,expectedKeyId,appKey,sourceCommit,gateKey,nowSec=Math.floor(Date.now()/1000)
}={}){
 const deny=reason=>({ok:false,reason});
 if(!expectedKeys(envelope,['protected','payload','signature'])||
  !expectedKeys(envelope.protected,['alg','kid'])||
  envelope.protected.alg!=='Ed25519'||!match(expectedKeyId,validId)||
  envelope.protected.kid!==expectedKeyId)return deny('trusted_signer_not_pinned');
 const p=envelope.payload;
 if(!expectedKeys(p,FIELDS)||p.contract!==BIBLE_GATE_CONTRACT||
  !BIBLE_GATES.includes(p.gate_key)||p.gate_key!==gateKey||
  !match(appKey,/^[a-z][a-z0-9_]{2,39}$/)||p.app_key!==appKey||
  !match(sourceCommit,hex40)||p.source_commit!==sourceCommit||
  p.environment!=='production'||p.policy_doc_key!==BIBLE_KEY||
  !Number.isSafeInteger(p.policy_version)||p.policy_version<1||
  !match(p.evidence_sha256,hex64)||!match(p.issuer,validId)||
  !match(p.implementer_id,validId)||!match(p.reviewer_id,validId)||
  p.implementer_id===p.reviewer_id||p.security_verdict!=='pass'||
  !match(p.nonce,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)||
  !Number.isSafeInteger(p.issued_at)||!Number.isSafeInteger(p.expires_at)||
  !Number.isSafeInteger(nowSec)||p.expires_at<=nowSec||
  p.issued_at>nowSec+30||p.expires_at<=p.issued_at||
  p.expires_at-p.issued_at>604800||
  (gateKey==='G7'?!match(p.owner_approval_ref,/^sha256:[a-f0-9]{64}$/):p.owner_approval_ref!=='none'))
   return deny('evidence_scope_or_policy_invalid');
 if(publicKey?.type!=='public'||publicKey?.algorithm?.name!=='Ed25519'||!publicKey.usages?.includes('verify')||
  !match(envelope.signature,/^ed25519:[A-Za-z0-9_-]{86}$/))
  return deny('verifier_key_or_signature_invalid');
 let valid=false;try{valid=await crypto.subtle.verify('Ed25519',publicKey,fromB64(envelope.signature.slice(8)),bytes(p,expectedKeyId))}
 catch{return deny('signature_invalid')}
 return valid?{ok:true,gate_key:gateKey,policy_version:p.policy_version,
  evidence_sha256:p.evidence_sha256,nonce:p.nonce,issuer:p.issuer}:{ok:false,reason:'signature_invalid'};
}
/** For build tools, consumers MUST separately enforce this output at the actual deployment controls.
 * Even eight perfect synthetic signed attestations never authorize production by themselves.
 */
export async function evaluateBibleReleaseCandidate({
 appKey,sourceCommit,bibleDoc,contracts=[],registry=[],gateEvidence=[],publicKey,
 expectedKeyId,nowSec=Math.floor(Date.now()/1000)
}={}){
 const empty=BIBLE_GATES.map(gate_key=>({gate_key,status:'blocked',reason:'verified_signed_evidence_missing'}));
 if(!match(appKey,/^[a-z][a-z0-9_]{2,39}$/)||!match(sourceCommit,hex40))
  return fail('invalid_product_or_source_commit',empty);
 if(!goodObj(bibleDoc)||bibleDoc.doc_key!==BIBLE_KEY||bibleDoc.status!=='approved'||
  !Number.isSafeInteger(Number(bibleDoc.version))||Number(bibleDoc.version)<2)
  return fail('owner_approved_bible_version_missing',empty);
 if(!Array.isArray(contracts)||contracts.length!==1||!Array.isArray(registry)||registry.length!==1||
  contracts[0]?.app_key!==appKey||contracts[0].review_state!=='approved'||
  contracts[0].bible_doc_key!==BIBLE_KEY||
  Number(contracts[0].bible_version)!==Number(bibleDoc.version)||
  contracts[0].stage!=='ready_for_review'||
  registry[0].app_key!==appKey||registry[0].environment!=='staging')
  return fail('canonical_product_contract_or_registry_not_approved',empty);
 if(!Array.isArray(gateEvidence)||gateEvidence.length>128||!publicKey||!expectedKeyId)
  return fail('trusted_signed_evidence_source_unavailable',empty);
 const gates=[];
 for(const gate_key of BIBLE_GATES){
  const related=gateEvidence.filter(e=>e?.app_key===appKey&&e?.gate_key===gate_key);
  if(related.length!==1){gates.push({gate_key,status:'blocked',reason:'evidence_absent_or_ambiguous'});continue}
  const row=related[0];
  if(row.attestation_state!=='signed_verified'||row.revoked_at||row.environment!=='production'||
    row.source_commit!==sourceCommit||row.policy_doc_key!==BIBLE_KEY||
    Number(row.policy_version)!==Number(bibleDoc.version)){
   gates.push({gate_key,status:'blocked',reason:'unverified_or_stale_attestation'});continue;
  }
  let envelope;try{envelope=JSON.parse(row.signed_envelope_json)}catch{envelope=null}
  const proof=await verifyBibleGateEvidence(envelope,{
   publicKey,expectedKeyId,appKey,sourceCommit,gateKey:gate_key,nowSec});
  if(!proof.ok||proof.policy_version!==Number(bibleDoc.version)||
    proof.evidence_sha256!==row.evidence_sha256){
    gates.push({gate_key,status:'blocked',reason:proof.reason||'policy_or_digest_mismatch'});continue;
  }
  gates.push({gate_key,status:'signed_verified',reason:'signed_attestation_cryptographically_verified'});
 }
 const complete=gates.every(g=>g.status==='signed_verified');
 return Object.freeze({mode:'read_only',contract:BIBLE_GATE_CONTRACT,
  status:complete?'verified_evidence_candidate_only':'blocked',
  reason:complete?'requires_external_release_enforcement_and_independent_authorization':'one_or_more_gates_blocked',
  verified_gate_count:gates.filter(g=>g.status==='signed_verified').length,gates,
  production_release_authorized:false,customer_activation_authorized:false,
  paid_ai_authorized:false,provider_calls_authorized:false});
}
