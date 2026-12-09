import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {callFn} from '@/lib/api';
import {ShieldCheck,RefreshCw,CheckCircle2,AlertCircle,ExternalLink,Phone,Mail,Database,BrainCircuit,HardDrive,GraduationCap} from 'lucide-react';
const iconMap={phone:Phone,intelligence:BrainCircuit,email:Mail,billing:Database,security:HardDrive,differentiation:GraduationCap};
const routes={phone:'/settings',intelligence:'/live-assist',email:'/email-center?tab=campaigns',billing:'/service-credits',security:'/settings',differentiation:'/bob'};
export default function InsureLaunchReadiness(){
 const [data,setData]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const [diagnostics,setDiagnostics]=useState({}),[testing,setTesting]=useState('');
 const inspect=async(key)=>{
  setTesting(key);
  setDiagnostics(previous=>({...previous,[key]:null}));
  try{
   const result=key==='phone'?await callFn('insureDialer',{action:'diagnostics'}):
    key==='billing'?await callFn('insureFinanceAudit',{action:'readiness'}):
    key==='stripe_compare'?await callFn('insureFinanceAudit',{action:'inspect_stripe',confirm:true}):
    await callFn('insuranceEmailOps',{action:'diagnostics',provider:key});
   setDiagnostics(previous=>({...previous,[key]:result}));
  }catch(e){setDiagnostics(previous=>({...previous,[key]:{checks:[],error:e?.response?.data?.error||e.message||'Diagnostics unavailable'}}))}
  finally{setTesting('')}
 };
 const load=async()=>{setLoading(true);setError('');try{setData(await callFn('insureLaunchReadiness',{action:'readiness'}))}catch(e){setError(e?.response?.data?.error||e.message||'Cannot load launch readiness')}finally{setLoading(false)}};
 useEffect(()=>{load()},[]);
 return <div className="rise max-w-6xl mx-auto space-y-6 pb-20">
  <div className="flex flex-wrap justify-between gap-3 items-start">
   <div><p className="eyebrow">INSUREIQ · PLATFORM ACCEPTANCE CENTER</p><h1 className="display text-4xl mt-2">Commercial launch readiness</h1>
    <p className="text-sm text-muted-foreground mt-3 max-w-3xl leading-relaxed">Evidence-based rollout checklist for phone calls, automatic AI intelligence, email delivery, financial settlement, security and differentiated insurance features. Each result is tied to this organization's current configuration and recorded evidence, not a developer's assertion.</p>
   </div>
   <button className="border border-border rounded-lg px-4 py-2.5 text-xs flex items-center gap-2" onClick={load} disabled={loading}><RefreshCw size={14} className={loading?'animate-spin':''}/> {loading?'Checking…':'Refresh evidence'}</button>
  </div>
  {error&&<div role="alert" className="border border-rose-500/40 text-rose-500 p-4 rounded-lg text-sm">{error}</div>}
  {data&&<>
   <section className="border border-border rounded-xl p-5 bg-card">
     <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs text-muted-foreground uppercase tracking-wider">Verified configuration / acceptance checks</p>
       <div className="flex flex-wrap items-end gap-2 mt-2"><strong className="text-4xl font-semibold">{data.checks_passed}<span className="text-lg text-muted-foreground"> / {data.checks_total}</span></strong><span className="text-xs text-muted-foreground mb-1">checks currently passing</span></div>
      </div><span className="rounded-md px-3 py-2 bg-amber-500/10 text-amber-700 font-semibold text-xs">Production certification pending</span>
     </div>
     <div className="h-2 bg-muted rounded-full overflow-hidden mt-4"><div className="h-full bg-emerald-600 rounded-full" style={{width:100*(data.checks_passed||0)/(data.checks_total||1)+'%'}}/></div>
     <p className="text-[11px] text-muted-foreground mt-3">These are discrete evidence checks, not a percentage estimate of product completion or an independent compliance certification. Financial mutations and untested call transcription remain disabled.</p>
   </section>
   <div className="grid gap-4 md:grid-cols-2">
    {data.sections.map(s=>{const Icon=iconMap[s.id]||ShieldCheck;const passed=s.checks.filter(x=>x.pass).length;
      return <article key={s.id} className="border border-border bg-card rounded-xl p-5 space-y-4">
       <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-2"><Icon size={19}/><h2 className="font-semibold text-sm">{s.title}</h2></div>
        <span className="text-xs text-muted-foreground font-mono">{passed} / {s.checks.length}</span></div>
       <div className="space-y-2">{s.checks.map(c=><div key={c.label} className="flex gap-2 items-start text-xs">
         {c.pass?<CheckCircle2 size={15} className="shrink-0 text-emerald-600"/>:<AlertCircle size={15} className="shrink-0 text-amber-600"/>}
         <div><span>{c.label}</span><span className="block text-[10px] mt-0.5 text-muted-foreground">{c.evidence==='live'?'Requires actual provider/workflow evidence':c.evidence==='external_audit'?'Independent review required':c.evidence==='not_implemented'?'Not commercially implemented':'Configuration or recorded-data check'}</span></div></div>)}</div>
       <p className="text-xs text-muted-foreground leading-relaxed border-t border-border pt-3">{s.next}</p>
       {['phone','email','billing'].includes(s.id)&&<div className="space-y-2 border border-border rounded-lg p-3">
         <p className="text-xs font-semibold">Provider preflight · read only</p>
         <p className="text-[11px] text-muted-foreground">Verifies configured provider access without calling, sending, purchasing or changing account settings.</p>
         <div className="flex gap-2 flex-wrap">
          {(s.id==='phone'?['phone']:s.id==='billing'?['billing','stripe_compare']:['gmail','outlook_email']).map(k=><button key={k} disabled={!!testing} onClick={()=>inspect(k)} className="border border-border rounded px-2 py-1.5 text-xs disabled:opacity-50">{testing===k?'Checking…':k==='phone'?'Verify Twilio':k==='billing'?'Inspect Stripe / Neon receipts':k==='stripe_compare'?'Compare Stripe provider events':k==='gmail'?'Verify Gmail':'Verify Outlook'}</button>)}
         </div>
         {(s.id==='phone'?['phone']:s.id==='billing'?['billing','stripe_compare']:['gmail','outlook_email']).map(k=>diagnostics[k]&&<div key={k} className="border-t border-border pt-2 space-y-1 text-xs">
          <strong>{k==='phone'?'Twilio':k==='billing'?'Stripe / Neon':k==='stripe_compare'?'Stripe reconciliation':k==='gmail'?'Gmail':'Outlook'} · {['billing','stripe_compare'].includes(k)?'Financial settlement still disabled':diagnostics[k].ready?'Provider configuration passed':'Not yet ready'}</strong>
          {k==='billing'&&!diagnostics[k].error&&<p className="text-[11px]">Durable receipts: {diagnostics[k].receipts||0} · Pending: {diagnostics[k].pending_receipts||0} · Settlement enabled: No</p>}
          {diagnostics[k].error&&<p className="text-rose-500">{diagnostics[k].error}</p>}
          {(diagnostics[k].stripe_comparisons||[]).map((v,i)=><p key={'compare-'+i} className="text-[11px]">{v.verified?'✓':'○'} {v.type||'Stripe event'}: {v.reason||'needs review'} · Tenant mapping {v.tenant_matched?'verified':'pending'}</p>)}
          {(diagnostics[k].blockers||[]).map((item,i)=><p key={'block-'+i} className="text-[11px] text-muted-foreground">○ {item}</p>)}
          {(diagnostics[k].checks||[]).map((c,i)=><p key={i} className="text-[11px]">{c.passed?'✓':'○'} {c.label}{c.note?' — '+c.note:''}</p>)}
          <p className="text-[11px] text-muted-foreground">{diagnostics[k].note||''}</p>
         </div>)}
        </div>}
       <Link to={routes[s.id]} className="inline-flex items-center gap-2 border border-border rounded-md px-3 py-2 text-xs">Open {s.id==='security'?'backup controls':s.id==='billing'?'financial diagnostics':s.id==='phone'?'phone setup':s.id==='email'?'campaigns':s.id==='differentiation'?'BOB training':'live AI'} <ExternalLink size={13}/></Link>
      </article>})}
   </div>
   <div className="border border-border rounded-xl p-5">
    <h2 className="font-semibold text-sm flex items-center gap-2"><ShieldCheck size={17}/> Evidence and limitations</h2>
    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{data.warning}</p>
    <p className="text-xs text-muted-foreground mt-2">Checked at {new Date(data.observed_at).toLocaleString()}. Results are private to your organization. No real calls, emails, payments, restorations or tenant-probe mutations were initiated by this page.</p>
   </div>
  </>}
 </div>;
}
