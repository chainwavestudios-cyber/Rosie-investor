import { useEffect, useState } from 'react';
import { callFn } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {usePlatformOperator} from '@/lib/usePlatformOperator';
const options=[['dnc_litigator','DNC + litigator'],['phone_lookup','Twilio line-type'],['email_verify','BounceVerify email']];
function usd(micros){return micros===null||micros===undefined?'—':'$'+((Number(micros)||0)/1000000).toFixed(4)}
export default function ServiceCredits(){
 const {isPlatformOperator}=usePlatformOperator();
 const [finance,setFinance]=useState(null),[financeBusy,setFinanceBusy]=useState(false);
 const [data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [service,setService]=useState('dnc_litigator'),[count,setCount]=useState(1000),[quote,setQuote]=useState(null);
 const [stripe,setStripe]=useState(null),[stripeBusy,setStripeBusy]=useState(false);
 const [readiness,setReadiness]=useState(null);
 const [neon,setNeon]=useState(null);
 const [ledgerTest,setLedgerTest]=useState(null);
 const [webhook,setWebhook]=useState(null);
 const [stripeReceipts,setStripeReceipts]=useState(null);
 const [plans,setPlans]=useState([]);
 const [chosenPlan,setChosenPlan]=useState('individual'),[billingPreview,setBillingPreview]=useState(null);
 const [catalogAudit,setCatalogAudit]=useState(null),[catalogBusy,setCatalogBusy]=useState(false);
 // Never carry a privileged Stripe account selection across browser logins.
 const [acctId,setAcctId]=useState('');
 const [month,setMonth]=useState(new Date().toISOString().slice(0,7)),[statement,setStatement]=useState(null);
 const request=async(payload)=>{
  setBusy(true);setError('');
  try{const r=await callFn('serviceCredits',payload);setData(r);setQuote(r.quote||null); if(payload.action==='statement')setStatement(r.statement||null)}
  catch(e){setError(e?.response?.data?.error||e.message||'Credit service unavailable')}
  finally{setBusy(false)}
 };
 useEffect(()=>{request({action:'status'});},[]);
 useEffect(()=>{
  if(!isPlatformOperator){setStripe(null);setReadiness(null);setNeon(null);setWebhook(null);return;}
  callFn('stripeConnection',{action:'status'}).then(setStripe).catch(()=>{});
  callFn('billingReadiness',{action:'readiness'}).then(setReadiness).catch(()=>{});
  callFn('stripeWebhookStatus',{}).then(setWebhook).catch(()=>setWebhook(null));
  callFn('subscriptionPlans',{action:'catalog'}).then(r=>setPlans(r.plans||[])).catch(()=>{});
 },[isPlatformOperator]);
 const refreshWebhook=()=>callFn('stripeWebhookStatus',{}).then(setWebhook).catch(()=>setWebhook(null));

 const financeCheck=async(action)=>{
  setFinanceBusy(true);setError('');
  try{const r=await callFn('insureFinanceAudit',{action,confirm:action==='inspect_stripe'});setFinance(r)}
  catch(e){setError(e?.response?.data?.error||e.message||'Finance reconciliation unavailable')}
  finally{setFinanceBusy(false)}
 };
 const testStripe=async()=>{
  setStripeBusy(true);
  try{
   const next=await callFn('stripeConnection',{action:'test_connection',account_id:acctId.trim()||undefined});
   setStripe(next);
   if(next?.connected&&next?.account_id)setAcctId(next.account_id);
  }
  catch(e){setError(e?.response?.data?.error||'Stripe connection test failed');}
  finally{setStripeBusy(false)}
 };
 return <div className="rise mx-auto max-w-5xl space-y-6 pb-12">
  <header><p className="eyebrow">UnderWriterIQ · Financial controls</p><h1 className="display mt-2 text-4xl">Service Credits</h1><p className="mt-2 text-sm text-muted-foreground">Screening and vendor usage accounting. Payments and automatic debit are disabled while financial reconciliation is under development.</p></header>
  {data?.available===false&&<p role="status" className="border border-amber-400/30 p-3 text-sm">{data.message}</p>}
  {error&&<p className="border border-red-400 p-3 text-sm" role="alert">{error}</p>}
  {isPlatformOperator&&<section className="border border-border bg-card p-5 space-y-3">
    <h2 className="text-lg font-semibold">Stripe × Neon receipt reconciliation (read-only)</h2>
    <p className="text-xs text-muted-foreground">Compare the latest durable Neon Stripe event receipts with the Stripe provider event API, without changing subscription entitlements, customer charges, or credits.</p>
    <div className="flex gap-2 flex-wrap"><Button disabled={financeBusy} variant="outline" onClick={()=>financeCheck('readiness')}>Inspect Neon receipts</Button><Button disabled={financeBusy} variant="outline" onClick={()=>financeCheck('inspect_stripe')}>Compare latest 8 events with Stripe</Button></div>
    {finance&&<div className="space-y-3"><div className="grid gap-2 sm:grid-cols-3 text-xs">{[['Stored events',finance.receipts||0],['Pending',finance.pending_receipts||0],['Financial events',finance.financial_receipts||0]].map(([k,v])=><div key={k} className="border border-border p-3"><small className="text-muted-foreground">{k}</small><strong className="block text-lg">{v}</strong></div>)}</div>
      {finance.stripe_comparisons?.length>0&&<div className="max-h-40 overflow-y-auto text-xs">{finance.stripe_comparisons.map(x=><p key={x.event_id} className="border-b border-border py-2">{x.event_id} · {x.verified?'Event matches':'NOT VERIFIED'} · {x.reason}</p>)}</div>}
      <p className="text-xs font-semibold text-amber-600">Customer settlement, credit charging and checkout remain disabled until live reconciliation passes.</p></div>}
   </section>}
  {isPlatformOperator&&<>
  <section className="border border-border bg-card p-5 space-y-3">
   <h2 className="text-lg font-semibold">Stripe connection</h2>
   <p className="text-xs text-muted-foreground">Your Stripe merchant account requires a verified native billing connection. The read-only test never initiates a charge.</p>
   <div className="flex flex-wrap gap-2 text-xs">
    <span className="border border-border p-2">Secret: {stripe?.secret_configured ? 'Configured' : 'Not detected'}</span>
    <span className="border border-border p-2">Mode: {stripe?.key_mode || stripe?.mode || 'Unknown'}</span>
    <span className="border border-border p-2">Webhook: {stripe?.webhook_secret_configured ? 'Configured (not yet validated)' : 'Not configured'}</span>
    <span className="border border-border p-2">Connection: {stripe?.connected===true?'Verified with Stripe':stripe?.connected===false?'Connection failed':'Not tested'}</span>
   </div>
   {(stripe?.requires_account_id||acctId)&&<label className="block text-xs space-y-1">Stripe account ID<input className="block w-72 border border-border bg-card p-2" placeholder="acct_…" value={acctId} onChange={e=>setAcctId(e.target.value)}/></label>}
   <Button variant="outline" onClick={testStripe} disabled={stripeBusy||!stripe?.secret_configured}>{stripeBusy?'Testing…':'Test Stripe connection'}</Button>
   {stripe?.secret_configured&&stripe?.key_mode==='unknown'&&<p className="text-xs text-amber-600">The saved key does not look like a Stripe secret key. Re-enter the full key from Stripe → Developers → API keys.</p>}
   {stripe?.connected===false&&<p className="text-xs text-red-600" role="alert">{stripe.error}{stripe.diagnostic? ` · Stripe: ${stripe.diagnostic}`:''}{stripe.http_status?` (HTTP ${stripe.http_status}${stripe.stripe_error_code?` · ${stripe.stripe_error_code}`:''})`:''}</p>}
   {stripe?.connected===true&&<p className="text-xs text-muted-foreground">{stripe.mode==='live'?'Live mode':'Test mode'} · {stripe.country||'—'} · card charges {stripe.charges_enabled?'enabled at Stripe':'not enabled at Stripe'}</p>}
   <p className="text-xs text-muted-foreground">Checkout, credit funding and recurring charges remain disabled until Stripe webhook signing, durable idempotency and balance reconciliation pass testing.</p>
  </section>
  <section className="border border-border bg-card p-5 space-y-3">
   <h2 className="text-lg font-semibold">Neon financial ledger</h2>
   <p className="text-xs text-muted-foreground">The PostgreSQL ledger is the source of truth for balances; Base44 wallet records remain display-only projections. No spendable credits are enabled yet.</p>
   <Button variant="outline" onClick={async()=>{try{setNeon(await callFn('neonLedger',{action:'status'}))}catch{setNeon({connected:false})}}}>Check Neon connection</Button>
   <Button variant="outline" disabled={busy||!neon?.connected||neon?.schema_ready} onClick={async()=>{
    if(!window.confirm('Apply the InsureIQ Ledger V1 schema to the verified Neon endpoint? This creates PostgreSQL tables and a ledger function but enables NO payments or debits.'))return;
    setBusy(true);setError('');
    try{
      const result=await callFn('neonLedgerMigrate',{action:'apply',confirm:'APPLY_INSUREIQ_LEDGER_V1'});
      setNeon(await callFn('neonLedger',{action:'status'}));
      if(result?.error)setError(result.error);
    }catch(e){setError(e?.response?.data?.error||'Ledger migration failed')}
    finally{setBusy(false)}
   }}>Apply Neon ledger schema V1</Button>

   {neon&&<div className="flex flex-wrap gap-2 text-xs">
    <span className="border border-border p-2">Secret: {neon.configured?'Configured':'Missing'}</span>
    <span className="border border-border p-2">Connection: {neon.connected?'Connected':'Not connected'}</span>
    <span className="border border-border p-2">Schema: {neon.schema_ready?'Present':'Not verified'}</span>
    <span className="border border-border p-2">Financial mutations: Locked</span>
   </div>}
   {neon?.endpoint_hostname&&<p className="text-xs text-muted-foreground">Connected endpoint: {neon.endpoint_hostname} · Database: {neon.database_name||'unknown'}. Verify it matches Neon project curly-wave-11067239, production branch.</p>}
   <Button variant="outline" disabled={busy||!neon?.schema_ready} onClick={async()=>{
     if(!window.confirm('Run isolated synthetic ledger tests on Neon? They create TEST-ONLY financial records under a new synthetic agency, but do not touch customers or enable payment collection.'))return;
     setBusy(true);setError('');setLedgerTest(null);
     try{setLedgerTest(await callFn('neonLedgerSelfTest',{action:'run',confirm:'RUN_ISOLATED_LEDGER_TEST'}))}
     catch(e){setError(e?.response?.data?.error||'Ledger tests could not complete')}
     finally{setBusy(false)}
   }}>Run isolated atomic ledger tests</Button>
   {ledgerTest&&<div className="text-xs space-y-2"><strong>{ledgerTest.passed?'All synthetic checks passed':'Ledger tests failed or incomplete'}</strong>{(ledgerTest.checks||[]).map(t=><p key={t.test}>{t.passed?'✓':'✕'} {t.test}</p>)}<p className="text-muted-foreground">These are synthetic checks only. Financial operations remain disabled pending full Stripe settlement integration.</p></div>}

   {neon?.action_required&&<p className="text-xs text-muted-foreground">{neon.action_required}</p>}
  </section>
  <section className="border border-border bg-card p-5 space-y-2">
   <h2 className="text-lg font-semibold">Billing activation checklist</h2>
   <p className="text-sm text-muted-foreground">Status is informational. Stripe Checkout and money movement remain locked until signed webhooks and atomic accounting pass testing.</p>
   {readiness?<div className="grid gap-2 md:grid-cols-2 text-xs">
    {[
     ['Merchant key',readiness.merchant_key_present],
     ['Webhook signing secret',readiness.webhook_signing_secret_present],
     ['Signed webhook implementation',readiness.webhook_signature_implementation==='verified'],
     ['Atomic financial settlement',readiness.payment_event_durability==='verified'],
     ['Customer Checkout enabled',readiness.stripe_checkout==='enabled'],
     ['Credit funding enabled',readiness.credit_funding==='enabled']
    ].map(([name,ok])=><div key={name} className="flex items-center gap-2 border-b border-border p-2"><span>{ok?'✓':'○'}</span><span>{name}</span></div>)}
   </div>:<p className="text-xs text-muted-foreground">Billing readiness not yet loaded.</p>}
   <div className="flex flex-wrap items-end gap-2 pt-2">
     <label className="text-xs">Plan to preview<select className="mt-1 block border border-border bg-card p-2" value={chosenPlan} onChange={e=>setChosenPlan(e.target.value)}>{plans.map(p=><option value={p.code} key={p.code}>{p.name}</option>)}</select></label>
     <Button variant="outline" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{setBillingPreview(await callFn('stripeBillingPreview',{action:'preview',plan:chosenPlan,account_id:acctId.trim()||undefined}));}catch(e){setError(e?.response?.data?.error||'Cannot preview subscription');}finally{setBusy(false)}}}>Preview $1 subscription</Button>
   </div>
   {billingPreview&&<p className="text-xs text-muted-foreground">Selected plan: <strong>{billingPreview.plan}</strong> · <strong>$1.00/month</strong> · No Stripe Checkout Session created · Customer charging disabled.</p>}
  </section>
  <section className="border border-border bg-card p-5 space-y-3">
   <h2 className="text-lg font-semibold">Stripe $1 price catalog audit</h2>
   <p className="text-xs text-muted-foreground">Read-only comparison of the six planned subscriptions against existing active Stripe Prices. This does not create products or start billing.</p>
   <Button variant="outline" disabled={catalogBusy} onClick={async()=>{setCatalogBusy(true);setError('');try{setCatalogAudit(await callFn('stripeCatalogAudit',{action:'audit',account_id:acctId.trim()||undefined}));}catch(e){setError(e?.response?.data?.error||'Stripe catalog audit failed');}finally{setCatalogBusy(false)}}}>{catalogBusy?'Checking…':'Audit Stripe prices'}</Button>
   <Button variant="outline" disabled={catalogBusy} onClick={async()=>{
     if(!window.confirm('Create or reuse the six $1/month recurring Stripe Products and Prices? This will change your Stripe catalog but will NOT charge a customer or create a subscription.'))return;
     setCatalogBusy(true);setError('');
     try{
       const result=await callFn('stripeCatalogAudit',{action:'provision',account_id:acctId.trim()||undefined,confirm_create_prices:true});
       const next=await callFn('stripeCatalogAudit',{action:'audit',account_id:acctId.trim()||undefined});
       setCatalogAudit(next);
       alert((result.changes||[]).length+' plans processed in Stripe. No charges or subscriptions created.');
     }catch(e){setError(e?.response?.data?.error||'Stripe catalog provisioning failed');}
     finally{setCatalogBusy(false)}
   }}>Provision $1 Stripe products and prices</Button>

   {catalogAudit&&<div className="space-y-1 text-xs">{catalogAudit.has_more&&<p className="text-amber-600">Stripe returned more than 100 prices: this audit is incomplete.</p>}{catalogAudit.plans.map(plan=><div className="flex justify-between border-b border-border py-2 gap-3" key={plan.code}><span>{plan.name} · $1/month</span><span>{plan.status==='verified_existing'?'Existing price verified':plan.status==='duplicate_review'?'Duplicate pricing needs review':'Not yet created in Stripe'}</span></div>)}</div>}
  </section>
  <section className="border border-border bg-card p-5 space-y-3">
   <h2 className="text-lg font-semibold">Webhook verification</h2>
   <p className="text-xs text-muted-foreground">Send a Stripe test event to the configured webhook endpoint, then refresh here to confirm it was received with a valid signature. Do not send a payment while financial processing is paused.</p>
   <div className="flex flex-wrap gap-2 text-xs">
    <span className="border border-border p-2">Signing secret: {webhook?.signing_secret_configured?'Configured':'Unavailable'}</span>
    <span className="border border-border p-2">Signed event received: {webhook?.signed_event_received?'Yes':'Not yet verified'}</span>
    <span className="border border-border p-2">Financial events: Paused</span>
   </div>
   {webhook?.last_event&&<p className="text-xs">Most recent signed event: <strong>{webhook.last_event.type}</strong> · {webhook.last_event.received_at}</p>}
   <Button variant="outline" onClick={refreshWebhook}>Refresh webhook status</Button>
   <Button variant="outline" onClick={async()=>{try{setStripeReceipts(await callFn('stripeNeonReceipts',{}))}catch(e){setError(e?.response?.data?.error||'Stripe inbox unavailable')}}}>View durable Neon receipts</Button>
   {stripeReceipts&&<div className="space-y-1 text-xs"><p>Stored signed webhook events: {stripeReceipts.count} (latest 40) · Payment settlement disabled</p>{stripeReceipts.receipts.map(e=><p key={e.stripe_account+':'+e.event_id} className="border-b border-border py-1">{e.type} · {e.status} · {e.created_at}</p>)}</div>}

  </section>
  <section className="border border-border bg-card p-5 space-y-3">
   <h2 className="text-lg font-semibold">Development subscription catalog · $1/month</h2>
   <p className="text-xs text-muted-foreground">Pricing is configured for each subscription and add-on below. These are not active Stripe prices and no Checkout is enabled yet.</p>
   <div className="grid gap-2 md:grid-cols-2">{plans.map(plan=><div key={plan.code} className="border border-border p-3"><div className="flex items-center justify-between gap-2"><strong className="text-sm">{plan.name}</strong><strong className="text-sm">$1.00/mo</strong></div><p className="mt-1 text-xs text-muted-foreground">{plan.seats}</p></div>)}</div>
  </section>
  </>}
  <section className="grid gap-3 md:grid-cols-3">
   {[['Balance',data?.wallet?.balance_micros],['Reserved',data?.wallet?.reserved_micros],['Available',data?.wallet?.available_micros]].map(([k,v])=><div key={k} className="border border-border bg-card p-5"><p className="eyebrow">{k}</p><p className="display mt-3 text-3xl">{usd(v)}</p></div>)}
  </section>
  <section className="border border-border bg-card p-5 space-y-4">
   <div><h2 className="text-lg font-semibold">Screening quote</h2><p className="mt-1 text-xs text-muted-foreground">Quotes are estimates only. You cannot buy credits or initiate requests from this screen.</p></div>
   <div className="flex flex-wrap gap-2 items-end">
    <label className="text-xs space-y-1">Service<select className="block border border-border bg-card p-2" value={service} onChange={e=>setService(e.target.value)}>{options.map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label>
    <label className="text-xs space-y-1">Lookups<input className="block w-36 border border-border bg-card p-2" type="number" min="1" max="10000" value={count} onChange={e=>setCount(e.target.value)}/></label>
    <Button disabled={busy} onClick={()=>request({action:'quote',service,count})}>Calculate quote</Button>
   </div>
   {quote?<p className="text-sm">Estimated cost for {quote.count} checks: <strong>{usd(quote.total_micros)}</strong> · {usd(quote.unit_retail_cents*10000)} per lookup</p>:null}
   {isPlatformOperator&&data?.wallet?.status==='not_initialized'?<Button variant="outline" disabled={busy} onClick={()=>request({action:'initialize'})}>Initialize zero-balance development wallet</Button>:null}
  </section>
  <section className="border border-border bg-card p-5 space-y-3">
   <h2 className="text-lg font-semibold">Recorded usage statement</h2>
   <p className="text-xs text-muted-foreground">Development accounting: provider costs may be estimates and no customer charges have been collected.</p>
   <div className="flex items-end gap-2"><label className="text-xs">Statement month<input type="month" className="mt-1 block border border-border bg-card p-2" value={month} onChange={e=>setMonth(e.target.value)}/></label><Button variant="outline" disabled={busy} onClick={()=>request({action:'statement',month})}>Review usage</Button></div>
   {statement?.truncated?<p className="text-xs text-amber-600">More than 1,000 events: report is incomplete. Do not use for billing.</p>:null}
   {statement?<div className="overflow-x-auto"><table className="w-full min-w-[520px] text-xs text-left"><thead><tr>{['Service','Requests','Units','Provider estimate','Recorded retail'].map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{statement.grouped.map(row=><tr key={row.service} className="border-t border-border"><td className="p-2">{row.service}</td><td className="p-2">{row.requests}</td><td className="p-2">{row.billable_units}</td><td className="p-2">{usd(row.provider_cost_cents_estimated*10000)}</td><td className="p-2">{usd(row.customer_charges_cents_recorded*10000)}</td></tr>)}</tbody></table></div>:null}
  </section>
  <section className="border border-border bg-card p-5 space-y-3"><h2 className="text-lg font-semibold">Credit ledger</h2>
   {(data?.transactions||[]).length ? <div className="space-y-2">{data.transactions.map(t=><div key={t.id} className="grid grid-cols-3 gap-2 border-b border-border pb-2 text-xs"><span>{t.service||t.entry_type}</span><span>{t.status}</span><span className="text-right">{usd(t.amount_micros)}</span></div>)}</div>:<p className="text-sm text-muted-foreground">{data?.ledger_available===false||!data?'The native ledger is unavailable. Historical balances and transactions are not inferred.':'No settled transactions recorded in this workspace.'}</p>}
  </section>
  <p className="text-xs text-muted-foreground">Production gate: Stripe payment confirmation, atomic credit reservation, exact-once settlement, refund workflows, statements and reconciliation must be verified before activation.</p>
 </div>;

}