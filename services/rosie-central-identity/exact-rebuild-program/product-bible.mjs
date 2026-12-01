import {BIBLE_GATES, evaluateBibleReleaseCandidate} from './release-gate-policy.mjs';

const inputsQuery=`SELECT CASE WHEN current_database()='rosie_core_native_staging'
  AND current_user='rosie_core_exact_reader' THEN rosie_core_bible.inspection_inputs($1,$2,$3) END AS inputs`;
const replyNote='Cryptographic evidence inspection does not publish or unlock anything. Deployment, customer identity and spending must be blocked independently by their owner-side enforcement adapters.';

async function readPublicVerifier(configuration) {
  if (typeof configuration!=='string' || configuration.length>8192) return null;
  try {
    const record=JSON.parse(configuration), key=record?.public_jwk, keyId=record?.approved_kid;
    if (key?.kty!=='OKP' || key.crv!=='Ed25519' || typeof key.x!=='string' || !/^[A-Za-z0-9_-]{43}$/.test(key.x) ||
        typeof keyId!=='string' || !/^[A-Za-z0-9][A-Za-z0-9_.:-]{2,127}$/.test(keyId) || (key.kid && key.kid!==keyId)) return null;
    const publicKey=await crypto.subtle.importKey('jwk',{kty:'OKP',crv:'Ed25519',x:key.x,key_ops:['verify'],ext:true},'Ed25519',false,['verify']);
    return {publicKey,keyId};
  } catch {return null;}
}

export async function handleProductBible(name,request,context,{reply,reject,jsonBody,requireAdministrator}) {
  if(name!=='coreProductBibleGateStatus')return null;
  if(request.method!=='POST')return reply({ok:false,error:'method_not_allowed'},405);
  requireAdministrator(context.actor,context.access);
  if(context.actor.organization!=='rosie-core-internal' || request.headers.get('sec-fetch-site')==='cross-site')reject('forbidden');
  const body=await jsonBody(request,512);
  if(Object.keys(body).length!==3 || body.action!=='inspect' || typeof body.app_key!=='string' ||
    !/^[a-z][a-z0-9_]{2,39}$/.test(body.app_key) || typeof body.source_commit!=='string' || !/^[0-9a-f]{40}$/.test(body.source_commit))
    return reply({ok:false,error:'invalid_read_only_scope'},400);
  try {
    const key=await readPublicVerifier(process.env.CORE_BIBLE_GATE_ED25519_PUBLIC_JWK_JSON);
    const {rows}=await context.pool.query(inputsQuery,[body.app_key,body.source_commit,key?.keyId??'']);
    const inputs=rows.length===1?rows[0].inputs:null;
    if(!inputs || ![inputs.docs,inputs.contracts,inputs.registry,inputs.evidence].every(Array.isArray))throw Error('unavailable');
    if(inputs.docs.length!==1 || inputs.contracts.length>=5 || inputs.registry.length>=5 || inputs.evidence.length>=100) {
      return reply({ok:true,status:'blocked',reason:'authoritative_gate_sources_unavailable_or_ambiguous',
        gates:BIBLE_GATES.map(gate_key=>({gate_key,status:'blocked'})),production_release_authorized:false,read_only:true});
    }
    // The optional verifier is an operator-approved public key. Request data can never supply a key.
    const decision=await evaluateBibleReleaseCandidate({appKey:body.app_key,sourceCommit:body.source_commit,bibleDoc:inputs.docs[0],
      contracts:inputs.contracts,registry:inputs.registry,gateEvidence:inputs.evidence.map(({signature_fields,...record})=>
        ({...record,signed_envelope_json:signature_fields?JSON.stringify(signature_fields):null})),publicKey:key?.publicKey,expectedKeyId:key?.keyId});
    return reply({ok:true,read_only:true,environment:'staging',app_key:body.app_key,source_commit:body.source_commit,
      approved_public_verifier_configured:!!key,...decision,note:replyNote});
  } catch {return reply({ok:false,error:'trusted_bible_evidence_unavailable',read_only:true,production_release_authorized:false},503);}
}
