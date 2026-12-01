import {createHash} from 'node:crypto';

// Original admin list contract: base44/functions/coreMasterSubscriptions/entry.ts at d81d7f2.
const reader = "current_database()='rosie_core_native_staging' AND current_user='rosie_core_exact_reader'";
const registry = `SELECT CASE WHEN ${reader} THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('key',app_key,'name',name)),'[]')
  FROM (SELECT DISTINCT ON (app_key) app_key,coalesce(nullif(display_name,''),app_key) AS name
    FROM rosie_core_exact."CoreApplication" WHERE app_key ~ '^[A-Za-z0-9_-]{1,100}$'
    ORDER BY app_key,CASE WHEN environment='production' THEN 0 ELSE 1 END,
      CASE WHEN environment='production' THEN id END COLLATE "C" DESC,id COLLATE "C" ASC) a) END AS apps`;
const appKey = /^[A-Za-z0-9_-]{1,100}$/;
const ownerMappings = `SELECT CASE WHEN ${reader} THEN coalesce(jsonb_agg(jsonb_build_object(
  'price_digest',price_digest,'app_key',app_key)),'[]') END AS policies
  FROM rosie_core_exact.subscription_price_owners WHERE price_digest=ANY($1::text[])`;
class CatalogError extends Error {}
const incomplete = () => new CatalogError('Stripe returned an incomplete catalog.');
const hash = value => createHash('sha256').update(value).digest('hex');

async function getStripe(path, parameters, key, transport) {
  const url = new URL(path, 'https://api.stripe.com/v1/');
  url.search = new URLSearchParams(parameters).toString();
  let response;
  try {
    response = await transport(url,{method:'GET',redirect:'error',headers:{authorization:'Bearer '+key},
      signal:AbortSignal.timeout(8500)});
  } catch { throw new CatalogError('Stripe did not respond. Retry the same action.'); }
  if ([401,403].includes(response.status)) throw new CatalogError('The configured Stripe key lacks permission for this catalog operation.');
  if (response.status===404) throw new CatalogError('Stripe could not find this record in the current mode.');
  if (!response.ok) throw new CatalogError('Stripe is temporarily unavailable. Retry the same action.');
  try {return await response.json();} catch {throw incomplete();}
}

async function stripeList(path, filters, key, transport) {
  const records=[], seen=new Set();
  let cursor;
  do {
    const page=await getStripe(path,{...filters,limit:'100',...(cursor?{starting_after:cursor}:{})},key,transport);
    if (!Array.isArray(page?.data) || typeof page.has_more!=='boolean' || (page.has_more && !page.data.length)) throw incomplete();
    for (const record of page.data) {
      if (typeof record?.id!=='string' || !record.id || seen.has(record.id) || record.livemode!==false ||
          typeof record.active!=='boolean') throw incomplete();
      if (path==='products' && typeof record.name!=='string') throw incomplete();
      if (path==='prices' && (typeof record.product!=='string' || !record.product ||
          typeof record.currency!=='string' || !/^[a-z]{3}$/.test(record.currency) ||
          (record.recurring && (!['day','week','month','year'].includes(record.recurring.interval) ||
            !Number.isSafeInteger(record.recurring.interval_count) || record.recurring.interval_count<1)))) throw incomplete();
      seen.add(record.id);
      records.push(record);
    }
    cursor=page.has_more?page.data.at(-1).id:null;
  } while (cursor);
  return records;
}

function priceView(p) {
  return {id:p.id,active:p.active,nickname:p.nickname,currency:p.currency,amount:p.unit_amount_decimal??p.unit_amount,
    interval:p.recurring.interval,intervalCount:p.recurring.interval_count,usageType:p.recurring.usage_type,
    billingScheme:p.billing_scheme,customAmount:Boolean(p.custom_unit_amount),quantityTransform:Boolean(p.transform_quantity)};
}

export async function readSubscriptionCatalog(pool,{env=process.env,transport=fetch}={}) {
  const {rows}=await pool.query(registry);
  if (rows.length!==1 || !Array.isArray(rows[0].apps)) throw new Error('subscription_registry_unavailable');
  const apps=rows[0].apps.sort((a,b)=>a.name.localeCompare(b.name));
  const key=env.ROSIE_NATIVE_STRIPE_CATALOG_TEST_READ_KEY;
  const expected=env.ROSIE_NATIVE_STRIPE_CATALOG_TEST_ACCOUNT_ID;
  const mode=typeof key==='string' && /^rk_test_[A-Za-z0-9]+$/.test(key)?'test':null;
  try {
    if (!mode || typeof expected!=='string' || !/^acct_[A-Za-z0-9]+$/.test(expected))
      throw new CatalogError('Core needs a restricted Stripe test catalog key and its existing Stripe account ID.');
    const account=await getStripe('account',{},key,transport);
    if (account?.id!==expected) throw new CatalogError('The Stripe key does not belong to the configured Rosie account.');
    const [products,active,archived]=await Promise.all([stripeList('products',{},key,transport),
      stripeList('prices',{active:'true'},key,transport),stripeList('prices',{active:'false'},key,transport)]);
    const prices=[...active,...archived];
    const byPrice=new Map(prices.map(p=>[hash(p.id),p.product]));
    if (byPrice.size!==prices.length) throw incomplete();
    const owners=new Map();
    const add=(id,app)=>{
      if (typeof app!=='string'||!appKey.test(app)) return;
      if (!owners.has(id)) owners.set(id,new Set());
      owners.get(id).add(app);
    };
    for (const p of products) add(p.id,p.metadata?.rosie_core_app_key);
    const digests=[...byPrice.keys()];
    for (let i=0;i<digests.length;i+=1000) {
      let policies;
      try {
        const result=await pool.query(ownerMappings,[digests.slice(i,i+1000)]);
        policies=result.rows[0]?.policies;
        if (result.rows.length!==1 || !Array.isArray(policies)) throw new Error('missing_policy_response');
      } catch {throw new CatalogError('Core seat price policy mappings could not be loaded.');}
      for (const policy of policies) add(byPrice.get(policy.price_digest),policy.app_key);
    }
    const byProduct=new Map();
    for (const p of prices) if(p.recurring) {
      if(!byProduct.has(p.product))byProduct.set(p.product,[]);
      byProduct.get(p.product).push(priceView(p));
    }
    return {mode,readOnly:true,apps:apps.map(app=>({...app,
      mappingConflict:products.some(p=>owners.get(p.id)?.has(app.key)&&owners.get(p.id).size>1),
      products:products.filter(p=>owners.get(p.id)?.has(app.key)&&owners.get(p.id).size===1).map(p=>({
        id:p.id,name:p.name,active:p.active,prices:byProduct.get(p.id)??[],
      })),
    }))};
  } catch(error) {
    if (!(error instanceof CatalogError)) throw error;
    return {mode,readOnly:true,apps:apps.map(app=>({...app,products:[]})),error:error.message};
  }
}

export async function handleSubscriptions(name,request,{actor,access,pool},{reply,reject,requireAdministrator,jsonBody}) {
  if(name!=='coreMasterSubscriptions')return null;
  if(request.method!=='POST')reject('method_not_allowed');
  requireAdministrator(actor,access);
  if(actor.organization!=='rosie-core-internal'||request.headers.get('sec-fetch-site')==='cross-site')reject('forbidden');
  const body=await jsonBody(request,8000);
  if(!['list','link','createProduct','createPrice','renamePrice'].includes(body.action))return reply({error:'Unknown catalog action.'},400);
  if(body.action!=='list')return reply({error:'Native Core supports catalog reads only.'},501);
  if(Object.keys(body).length!==1)reject('invalid_request');
  try { return reply(await readSubscriptionCatalog(pool)); }
  catch { return reply({error:'Core product records could not be loaded.'},502); }
}
