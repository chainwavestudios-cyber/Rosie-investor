const endpoints = new Set(['/functions/corePublicBrand','/native/exact-api/functions/corePublicBrand']);
const apps = new Set(['core','rosieai']);
const corporate = new Set(['https://rosieai.tech','https://www.rosieai.tech']);
const publicFiles = new Set(['/exact-brand/directd-logo.png','/exact-brand/directd-art.png',
  '/exact-brand/Rosie_Core_Command_Center__2_.png','/exact-brand/global-master_app-icon.png']);
const sourceFiles = 'https://base44.app/api/apps/6aeabe88ef37542746e10df3/files/mp/public/6aeabe88ef37542746e10df3/';
const localized = new Map([
  [sourceFiles+'1851592979f33bf9b8fce443864d41eb_ChatGPTImageNov23202604_55_24PM-1.png','/exact-brand/directd-logo.png'],
  [sourceFiles+'4ff55b7567e1bec031e2ee60306807c7_LuxuryGoldandEmeraldFinanceLogo.png','/exact-brand/directd-art.png'],
  ['https://media.base44.com/images/public/6aeabe88ef37542746e10df3/49bfab203_Rosie_Core_Command_Center__2_.png','/exact-brand/Rosie_Core_Command_Center__2_.png'],
]);
const invalid = () => {throw Error('invalid_public_release');};
function cleanText(value,max) {
  if(typeof value!=='string' || value.length>max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/.test(value)
    || /(?:https?:\/\/|-----BEGIN |\b(?:Bearer\s+|sk_(?:live|test)_|ghp_|github_pat_|AKIA[A-Z0-9])|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i.test(value)) invalid();
  return value;
}
function pickTokens(source) {
  const tokens = {colors:{},typography:{},shape:{}};
  for(const key of ['background','surface','surfaceRaised','text','muted','primary','accent','border']){
    if(!Object.hasOwn(source.colors,key)) continue;
    const value=source.colors[key];
    if(typeof value!=='string'||!/^#[\da-f]{6}$/i.test(value)) invalid();
    tokens.colors[key]=value;
  }
  for(const key of ['body','heading']){
    if(!Object.hasOwn(source.typography,key)) continue;
    const value=source.typography[key];
    if(typeof value!=='string'||!/^[a-z\d, ._-]{1,120}$/i.test(value)) invalid();
    tokens.typography[key]=value;
  }
  for(const key of ['cardRadius','controlRadius']){
    if(!Object.hasOwn(source.shape,key)) continue;
    const value=source.shape[key];
    if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>40) invalid();
    tokens.shape[key]=value;
  }
  return tokens;
}
function manifestFor(row,app,origin){
  const m=row.manifest;
  if(m?.contract!=='rosie.core.brand.v1' || m.app_key!==app || m.release_id!==row.stored_release_id
     || typeof m.release_id!=='string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(m.release_id)
     || !Number.isSafeInteger(m.version)||m.version<1||m.version!==Number(row.stored_version)) invalid();
  const identity={name:cleanText(m.identity.name,140),tagline:cleanText(m.identity.tagline,250),
    description:cleanText(m.identity.description,1000)};
  const assets={};
  for(const slot of ['logo','icon','hero']){
    if(!Object.hasOwn(m.assets,slot)) continue;
    const asset=m.assets[slot], source=asset.url;
    const mapped=localized.get(source) ?? (typeof source==='string'&&source.startsWith(origin+'/')?source.slice(origin.length):source);
    if(!publicFiles.has(mapped)||typeof asset.asset_id!=='string'||!/^[a-z0-9_-]{1,96}$/i.test(asset.asset_id)) invalid();
    assets[slot]={url:new URL(mapped,origin).href,alt:cleanText(asset.alt,240),asset_id:asset.asset_id};
  }
  const d=m.distribution;
  if(d.mode!=='controlled'||d.automatic_application!==true||d.requires_consumer_ack!==true||!apps.has(d.delivery_host)) invalid();
  return {contract:m.contract,app_key:app,version:m.version,release_id:m.release_id,identity,
    tokens:pickTokens(m.tokens),assets,distribution:{mode:d.mode,automatic_application:true,requires_consumer_ack:true,delivery_host:d.delivery_host}};
}
export function isPublicBrandPath(pathname){return endpoints.has(pathname);}
export async function handlePublicBrand(request,{pool,origin}){
  const url=new URL(request.url);
  if(!isPublicBrandPath(url.pathname)) return null;
  const headers={'cache-control':'public, max-age=90','x-content-type-options':'nosniff',vary:'Origin'};
  const sender=request.headers.get('origin');
  if(sender===origin || corporate.has(sender)) headers['access-control-allow-origin']=sender;
  const send=(body,status=200)=>Response.json(body,{status,headers:status>=500?{...headers,'cache-control':'no-store'}:headers});
  if(url.origin!==origin) return send({error:'Invalid brand origin'},403);
  if(request.method==='OPTIONS') return new Response(null,{status:204,headers:{...headers,'access-control-allow-methods':'GET, OPTIONS'}});
  if(request.method!=='GET') return send({error:'GET only'},405);
  const app=url.searchParams.get('app_key');
  if(!apps.has(app)) return send({error:'Not a public brand'},404);
  let rows;
  try {({rows}=await pool.query('SELECT stored_version,stored_release_id,manifest FROM rosie_core_public_brand.latest($1)',[app]));}
  catch {return send({error:'Public brand unavailable'},503);}
  if(rows.length===0) return send({available:false,app_key:app});
  try {
    if(rows.length!==1) invalid();
    return send({available:true,contract:'rosie.core.public_brand.v1',app_key:app,manifest:manifestFor(rows[0],app,origin)});
  } catch {return send({error:'Invalid brand release'},503);}
}
