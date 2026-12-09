/** Client-only, expiring draft for an OAuth redirect during InsureIQ signup.
 * No passwords, account secrets, tokens, Google codes, insurance records or keys.
 * In-memory "verified" flags are never persisted as actual connection proofs.
 */
export const OAUTH_DRAFT_KEY='insureiq_onboarding_native_oauth_draft_v1';
const MAX_AGE_MS=20*60*1000;
const allowedForm=['name','city','state','account_kind','org_type','retention_days','backup_provider','backup_time'];
const allowedFields=['meetingTool','integrations','aiProviders','oauthSkipped','installQueue','installAll','privacyChoice','phoneSetup','phoneType','areaCode','phoneProvider','subdomain','mode'];
const str=v=>typeof v==='string'?v.slice(0,160):'';
export function makeOAuthDraft({userId,providerKey,form={},...state},now=Date.now()){
 if(!/^[a-zA-Z0-9_-]{5,120}$/.test(String(userId||''))||
    !/^[a-z][a-z0-9_]{2,39}$/.test(String(providerKey||''))||
    !Number.isFinite(now))throw Error('invalid_oauth_draft_scope');
 const safeForm=Object.fromEntries(allowedForm.map(k=>[k,str(form[k])]));
 const safeState={};
 for(const k of allowedFields){
  if(['integrations','aiProviders','oauthSkipped','installQueue'].includes(k))safeState[k]=Array.isArray(state[k])?
   state[k].filter(v=>typeof v==='string'&&/^[a-z0-9_]{2,39}$/.test(v)).slice(0,40):[];
  else if(k==='phoneSetup'||k==='installAll')safeState[k]=state[k]===true;
  else safeState[k]=str(state[k]);
 }
 return {version:1,user_id:userId,provider_key:providerKey,created_at:now,form:safeForm,state:safeState,step:3};
}
export function readOAuthDraft(storage,userId,now=Date.now()){
 let raw;try{raw=storage?.getItem(OAUTH_DRAFT_KEY)}catch{return null}
 if(!raw)return null;
 try{
  const obj=JSON.parse(raw);
  if(obj.version!==1||obj.user_id!==userId||
    !Number.isFinite(obj.created_at)||now-obj.created_at>MAX_AGE_MS||
    now<obj.created_at||obj.step!==3||
    !/^[a-z][a-z0-9_]{2,39}$/.test(obj.provider_key)||
    !obj.form||!obj.state) return null;
  return obj;
 }catch{return null}
}
export function clearOAuthDraft(storage){
 try{storage?.removeItem(OAUTH_DRAFT_KEY)}catch{/* storage restrictions do not authorize OAuth */}
}
