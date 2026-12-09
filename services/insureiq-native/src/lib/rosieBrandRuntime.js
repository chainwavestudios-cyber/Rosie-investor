/**
 * Rosie Design System runtime — governed brand tokens only.
 * No customer data, billing data, secret material, or global theme overwrites.
 * The product backend checks current app-user identity and signs the Core request.
 */
import {base44} from '@/api/base44Client';
const fields=['background','surface','surfaceRaised','text','muted','primary','accent','border'];
const hex=v=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v);
const fonts=v=>typeof v==='string'&&v.length<=120&&/^[a-zA-Z0-9, ._-]+$/.test(v);
const authPages=/^\/(login|register|signup|forgot-password|reset-password|mfa|oauth|bob\/login|bob\/signup)(?:\/|$)/;
let activeRelease='',lastAttempt=0,pending=false;
function apply(manifest){
 if(!manifest||manifest.contract!=='rosie.core.brand.v1'||manifest.distribution?.automatic_application!==true)return false;
 const t=manifest.tokens;
 if(!t?.colors||!fields.every(k=>hex(t.colors[k])))return false;
 const root=document.documentElement;
 for(const k of fields){root.style.setProperty('--rosie-brand-'+k.replace(/[A-Z]/g,x=>'-'+x.toLowerCase()),t.colors[k]);}
 if(fonts(t.typography?.body))root.style.setProperty('--rosie-brand-font-body',t.typography.body);
 if(fonts(t.typography?.heading))root.style.setProperty('--rosie-brand-font-heading',t.typography.heading);
 for(const key of ['cardRadius','controlRadius']){
  const n=Number(t.shape?.[key]);if(Number.isFinite(n)&&n>=0&&n<=40)root.style.setProperty('--rosie-brand-'+key.replace(/[A-Z]/g,x=>'-'+x.toLowerCase()),n+'px');
 }
 root.setAttribute('data-rosie-brand-version',String(manifest.version));
 root.setAttribute('data-rosie-brand-app',manifest.app_key);
 const icon=manifest.assets?.icon?.url;
 if(typeof icon==='string'&&/^https:\/\//.test(icon)&&icon.length<2048){
  let link=document.querySelector('link[data-rosie-managed-icon="true"]');
  if(!link){link=document.createElement('link');link.setAttribute('rel','icon');link.setAttribute('data-rosie-managed-icon','true');document.head.appendChild(link);}
  link.setAttribute('href',icon);
 }
 // Existing application layouts remain unaltered. Future components can use
 // --rosie-brand-* and explicitly opt into approved logo/hero slots.
 window.dispatchEvent(new CustomEvent('rosie:brand-applied',{detail:{app_key:manifest.app_key,version:manifest.version,release_id:manifest.release_id}}));
 return true;
}
async function sync(){
 if(pending||Date.now()-lastAttempt<60000||authPages.test(location.pathname))return;
 lastAttempt=Date.now();pending=true;
 try{
  const r=await base44.functions.invoke('rosieBrandSync',{action:'fetch'});
  const data=r?.data||r;
  if(!data?.available||!data?.manifest||!data?.release_id)return;
  if(data.release_id===activeRelease)return;
  if(!apply(data.manifest))return;
  activeRelease=data.release_id;
  // Backend acknowledges receipt, NOT independently verified visual parity.
  await base44.functions.invoke('rosieBrandSync',{action:'ack',version:data.version,release_id:data.release_id}).catch(()=>{});
 }catch{ /* No identity or brand credential: keep the existing safe product design. */ }
 finally{pending=false;}
}
export function installRosieBrandRuntime(){
 if(typeof window==='undefined')return;
 window.addEventListener('pageshow',sync);
 window.addEventListener('focus',sync);
 window.addEventListener('popstate',sync);
 // Do not block first paint or the product's own auth loading.
 Promise.resolve().then(sync);
}
export {apply as applyRosieBrandManifest};
