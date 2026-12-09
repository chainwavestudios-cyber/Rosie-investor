import { useState } from 'react';
import { callFn } from '@/lib/api';
import { Button } from '@/components/ui/button';
export default function AdminSubscriptions(){
 const [account,setAccount]=useState(()=>localStorage.getItem('uw_stripe_account_id')||'');
 const [rows,setRows]=useState([]),[error,setError]=useState(''),[message,setMessage]=useState('');
 const [amounts,setAmounts]=useState({}),[busy,setBusy]=useState(false);
 const load=async()=>{
  setBusy(true);setError('');setMessage('');
  try{const r=await callFn('adminSubscriptions',{action:'list',account_id:account.trim()});setRows(r.plans||[]);}
  catch(e){setError(e?.response?.data?.error||'Unable to list Stripe subscriptions');}
  finally{setBusy(false)}
 };
 const change=async(plan,action,value)=>{
  const desc=action==='set_price'?'create a $'+(value/100).toFixed(2)+'/month replacement Stripe Price':'change this product availability';
  if(!window.confirm('Confirm: '+desc+' for '+plan.name+'? Existing subscriptions will not be changed.'))return;
  setBusy(true);setError('');setMessage('');
  try{
   await callFn('adminSubscriptions',{action,plan:plan.code,account_id:account.trim(),confirm:true,
    ...(action==='set_price'?{amount_cents:value}:{enabled:value})});
   setMessage('Stripe updated: '+plan.name+'. Existing customer subscriptions were not modified.');
   const r=await callFn('adminSubscriptions',{action:'list',account_id:account.trim()});setRows(r.plans||[]);
  }catch(e){setError(e?.response?.data?.error||'Stripe update failed');}
  finally{setBusy(false)}
 };
 return <div className="rise mx-auto max-w-5xl space-y-5 pb-12">
  <header><p className="eyebrow">Platform operator · Stripe</p><h1 className="display mt-1 text-4xl">Subscription Administration</h1>
   <p className="mt-2 text-sm text-muted-foreground">Manage Stripe product availability and monthly prices. Creating or changing a price does not charge customers. Existing subscriptions keep their current price until migrated separately.</p></header>
  {error&&<p className="border border-red-400 p-3 text-sm" role="alert">{error}</p>}
  {message&&<p className="border border-border p-3 text-sm">{message}</p>}
  <section className="border border-border bg-card p-4 space-y-3">
   <label className="block text-sm">Stripe merchant account ID (for organization keys)<input className="mt-1 block w-full max-w-md border border-border bg-card p-2" value={account} onChange={e=>{setAccount(e.target.value);localStorage.setItem('uw_stripe_account_id',e.target.value)}} placeholder="acct_…"/></label>
   <Button disabled={busy} onClick={load}>{busy?'Checking Stripe…':'Load current Stripe products and prices'}</Button>
   <p className="text-xs text-muted-foreground">First-time setup: use the explicit $1 Stripe Product/Price provisioning action on Service Credits. This page manages products after they exist.</p>
  </section>
  {rows.map(plan=>{
    const active=plan.prices.filter(p=>p.active&&p.product_active).sort((a,b)=>b.created-a.created);
    const latest=active[0],value=amounts[plan.code]??(latest?(latest.amount_cents/100).toFixed(2):'1.00');
    const hasProduct=plan.prices.length>0;
    return <section key={plan.code} className="border border-border bg-card p-4 space-y-3">
     <div className="flex flex-wrap justify-between gap-2"><h2 className="text-lg font-semibold">{plan.name}</h2><span className="text-sm">{latest?'Latest active: $'+(latest.amount_cents/100).toFixed(2)+'/month':'Not yet provisioned'}</span></div>
     <div className="flex flex-wrap gap-2 items-end">
      <label className="text-xs">New monthly price (USD)<input type="number" min="0.50" max="10000" step="0.01" className="block border border-border bg-card p-2 w-36 mt-1" value={value} onChange={e=>setAmounts(v=>({...v,[plan.code]:e.target.value}))}/></label>
      <Button disabled={busy||!hasProduct||!Number.isInteger(Math.round(Number(value)*100))||Number(value)<0.5} onClick={()=>change(plan,'set_price',Math.round(Number(value)*100))}>Create replacement price</Button>
      <Button variant="outline" disabled={busy||!hasProduct} onClick={()=>change(plan,'set_enabled',!latest)}>{latest?'Disable product':'Enable product'}</Button>
     </div>
     <p className="text-xs text-muted-foreground">Existing Stripe prices: {plan.prices.length}. Price changes affect only new subscriptions after checkout is enabled. No automatic migration or charge.</p>
    </section>
  })}
 </div>
}
