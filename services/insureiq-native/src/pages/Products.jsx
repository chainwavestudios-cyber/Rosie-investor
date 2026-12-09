import {useEffect,useMemo,useState} from 'react';
import {base44} from '@/api/base44Client';
import {callFn} from '@/lib/api';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {useWorkspace} from '@/lib/workspace';
import {BookOpen,Plus,Search,FileText} from 'lucide-react';

export default function Products(){
 const {canManageLeads}=useWorkspace();
 const [items,setItems]=useState([]),[categories,setCategories]=useState([]),[platform,setPlatform]=useState(false),[orgManager,setOrgManager]=useState(false);
 const [selected,setSelected]=useState(null),[detail,setDetail]=useState(null);
 const [reviewNotes,setReviewNotes]=useState(''),[reviewConfirm,setReviewConfirm]=useState(false);
 const [manual,setManual]=useState({label:'',value:'',page:'',evidence:'',section:'Other'});
 const [filter,setFilter]=useState('All'),[search,setSearch]=useState(''),[file,setFile]=useState(null),[name,setName]=useState(''),[carrier,setCarrier]=useState(''),[category,setCategory]=useState('Annuities'),[newCategory,setNewCategory]=useState(''),[scope,setScope]=useState('org'),[message,setMessage]=useState(''),[working,setWorking]=useState(false);
 const refresh=async()=>{try{const r=await callFn('productCatalog',{action:'list'});setItems(r.products||[]);setCategories(r.categories||[]);setPlatform(!!r.platform_admin);setOrgManager(!!r.can_manage_org);}catch(e){setMessage(e?.response?.data?.error||'Catalog temporarily unavailable');}};
 useEffect(()=>{refresh()},[]);
 const filtered=useMemo(()=>items.filter(p=>(filter==='All'||p.category===filter)&&[p.name,p.carrier,p.summary].join(' ').toLowerCase().includes(search.toLowerCase())),[items,filter,search]);
 const openProduct=async p=>{setSelected(p);setDetail(null);try{setDetail(await callFn('productCatalog',{action:'detail',product_id:p.id}));}catch(e){setMessage(e?.response?.data?.error||'Product details unavailable');}};
 const addCategory=async()=>{if(!newCategory.trim())return;setWorking(true);try{await callFn('productCatalog',{action:'category',name:newCategory,scope});setCategory(newCategory);setNewCategory('');await refresh();}catch(e){setMessage(e?.response?.data?.error||'Unable to add category')}finally{setWorking(false)}};
 const reviewFact=async(f,status)=>{
  setWorking(true);setMessage('');
  try{await callFn('productCatalog',{action:'reviewFact',product_id:selected.id,fact_id:f.id,scope:selected.scope,review_status:status,
    review_note:'Reviewer checked the cited source PDF and page'});await openProduct(selected);setMessage('Fact '+status+' following manual source review.')}
  catch(e){setMessage(e?.response?.data?.error||'Fact review failed')}finally{setWorking(false)}
 };
 const addManualFact=async()=>{
  setWorking(true);setMessage('');
  try{await callFn('productCatalog',{action:'manualFact',product_id:selected.id,scope:selected.scope,...manual});
   setManual({label:'',value:'',page:'',evidence:'',section:'Other'});await openProduct(selected);setMessage('Manual source fact added with cited PDF evidence.')}
  catch(e){setMessage(e?.response?.data?.error||'Fact addition failed')}finally{setWorking(false)}
 };
 const publish=async p=>{setWorking(true);setMessage('');
  try{const result=await callFn('productCatalog',{action:'publish',product_id:p.id,scope:p.scope,
    reviewer_attestation:reviewConfirm,reviewer_notes:reviewNotes});
   setMessage(result.message||'Human-reviewed product published.');setReviewConfirm(false);setReviewNotes('');await refresh();setSelected(null);setDetail(null)}
  catch(e){setMessage(e?.response?.data?.error||'Approval blocked; review the cited facts.')}finally{setWorking(false)}
 };
 const submit=async()=>{if(!file||!name.trim())return setMessage('Choose a PDF and give the product a name.');if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf'))return setMessage('PDF files only.');setWorking(true);setMessage('Uploading and extracting the product PDF…');try{const uploaded=await base44.integrations.Core.UploadPrivateFile({file});const r=await callFn('productCatalog',{action:'create',scope,name,carrier,category,file_uri:uploaded.file_uri,file_name:file.name,mime_type:'application/pdf'});setMessage('Product PDF saved as pending review. Every extracted fact must be checked before publication.');setFile(null);setName('');await refresh()}catch(e){setMessage(e?.response?.data?.error||e.message||'Upload failed')}finally{setWorking(false)}};
 return <div className="rise space-y-7">
  <header><p className="eyebrow">Certified intelligence and private agency libraries</p><h1 className="display mt-2 text-4xl">Products</h1><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Browse carrier product sheets by insurance type. Platform-reviewed product sources can be shared across agencies. Organization-specific content remains private. Internal review does not imply carrier certification.</p></header>
  <div className="flex flex-wrap gap-2">{['All',...categories].map(v=><button key={v} onClick={()=>setFilter(v)} className={filter===v?'rounded-sm bg-foreground px-3 py-2 text-xs text-background':'rounded-sm border border-border px-3 py-2 text-xs'}>{v}</button>)}</div>
  <label className="flex items-center gap-2 border border-border bg-card px-3 py-2"><Search size={16}/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search product or carrier" className="border-0 shadow-none"/></label>
  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{filtered.map(p=><article key={p.id} className="space-y-3 border border-border bg-card p-5"><div className="flex justify-between gap-2"><span className="text-xs text-muted-foreground">{p.category}</span><span className="text-[10px]">{p.scope==='certified'?'PLATFORM-REVIEWED LIBRARY':'AGENCY PRODUCT'}</span></div><button className="text-left text-lg font-semibold underline-offset-4 hover:underline" onClick={()=>openProduct(p)}>{p.name}</button><p className="text-sm">{p.carrier||'Carrier not specified'}</p><p className="text-xs text-muted-foreground">{p.summary||'Product source available in the knowledge library.'}</p><p className="text-[11px] text-muted-foreground">Source version {p.source_version||1} · {p.status==='published'?'Published':'Pending organization review'}</p>{p.status==='pending_review'&&(orgManager||platform)&&<Button size="sm" disabled={working} onClick={()=>{setReviewNotes('');setReviewConfirm(false);openProduct(p)}}>Review source facts</Button>}</article>)}</div>
  {selected&&<section className="space-y-4 border border-border bg-card p-5" aria-label="Product facts">
   <div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Product intelligence</p><h2 className="display mt-2 text-2xl">{selected.name}</h2><p className="text-xs text-muted-foreground">{selected.carrier} · {selected.category}</p></div><Button variant="outline" onClick={()=>{setSelected(null);setDetail(null)}}>Close</Button></div>
   {!detail?<p className="text-sm text-muted-foreground">Loading product facts…</p>:<>
   <p className="text-xs text-muted-foreground">Version {detail.source_version}. Facts were extracted from the product PDF and should be checked against the cited source before advising clients. Rates and product availability may have changed.</p>
   {detail.pdf_url&&<a href={detail.pdf_url} target="_blank" rel="noopener noreferrer" className="text-xs underline">View source PDF (temporary private link)</a>}
   {detail.facts?.length?<div className="space-y-4">{[...new Set(detail.facts.map(f=>f.section||'Other'))].map(section=><div key={section}><h3 className="mb-2 text-sm font-semibold">{section}</h3><div className="divide-y divide-border border-y border-border">{detail.facts.filter(f=>(f.section||'Other')===section).map(f=><div key={f.id} className="grid gap-1 py-3 md:grid-cols-[180px_1fr]"><span className="text-xs text-muted-foreground">{f.label||f.field_key}</span><div><p className="text-sm">{f.value}</p><p className="mt-1 text-[11px] text-muted-foreground">PDF page {f.page} · {f.review_status==='verified'?'Human verified':f.review_status==='rejected'?'Rejected':'Machine extracted · needs source verification'}</p><p className="mt-1 text-xs italic">{f.evidence}</p>
   {selected.status==='pending_review'&&(orgManager||platform)&&<div className="flex gap-2 mt-2">
    <button disabled={working} className="border border-border text-xs rounded px-2 py-1" onClick={()=>reviewFact(f,'verified')}>Verify against PDF</button>
    <button disabled={working} className="border border-border text-xs rounded px-2 py-1" onClick={()=>reviewFact(f,'rejected')}>Reject unsupported</button></div>}</div></div>)}</div></div>)}</div>:<p className="text-sm text-muted-foreground">No structured facts are indexed for this product yet. Review its original source document.</p>}
   {selected.status==='pending_review'&&(orgManager||platform)&&<section className="border-t border-border pt-4 space-y-3">
     <h3 className="font-semibold text-sm">Human source approval</h3>
     <p className="text-xs text-muted-foreground">All extracted facts must be verified or rejected against the cited PDF. At least one fact must be verified. This internal review is not a carrier endorsement.</p>
     <h4 className="text-xs font-semibold">Add missing fact with direct source evidence</h4>
     <div className="grid gap-2 md:grid-cols-2">
      <Input value={manual.label} placeholder="Fact label" onChange={e=>setManual(x=>({...x,label:e.target.value}))}/>
      <Input value={manual.value} placeholder="Value with units and conditions" onChange={e=>setManual(x=>({...x,value:e.target.value}))}/>
      <Input value={manual.page} type="number" min="1" placeholder="PDF page" onChange={e=>setManual(x=>({...x,page:e.target.value}))}/>
      <Input value={manual.evidence} placeholder="Exact supporting source excerpt" onChange={e=>setManual(x=>({...x,evidence:e.target.value}))}/>
     </div>
     <Button size="sm" variant="outline" disabled={working||!manual.label||!manual.value||!manual.page||manual.evidence.length<10} onClick={addManualFact}>Add reviewed fact</Button>
     <label className="text-xs block">Reviewer notes<textarea className="block w-full mt-1 p-2 bg-background border border-border rounded" rows={3} value={reviewNotes} onChange={e=>setReviewNotes(e.target.value)} placeholder="Record which PDF pages, dates, and conditions were reviewed and any limitations"/></label>
     <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={reviewConfirm} onChange={e=>setReviewConfirm(e.target.checked)}/> I personally checked source accuracy, coverage, dates, and state restrictions to the extent available; this is internal publication, not carrier certification.</label>
     <Button disabled={working||!reviewConfirm||reviewNotes.length<15} onClick={()=>publish(selected)}>Approve human-reviewed facts and publish</Button>
    </section>}
   </>}
  </section>}
  {!filtered.length&&<div className="border border-dashed border-border p-8 text-sm text-muted-foreground"><BookOpen size={20} className="mb-2"/>No published products match your search.</div>}
  {(orgManager||platform||canManageLeads)&&<section className="space-y-4 border-t border-border pt-6"><h2 className="display text-2xl">Add a product PDF</h2><p className="text-xs text-muted-foreground">One PDF creates one product and its corresponding knowledge source. Product extraction is checked before the record is stored.</p>
  <div className="grid gap-3 md:grid-cols-2"><Input value={name} onChange={e=>setName(e.target.value)} placeholder="Product name, e.g. Allianz 222+" /><Input value={carrier} onChange={e=>setCarrier(e.target.value)} placeholder="Carrier e.g. Allianz Life"/><select className="border border-border bg-card p-2 text-sm" value={category} onChange={e=>setCategory(e.target.value)}>{[...new Set([...categories,category])].map(c=><option key={c}>{c}</option>)}</select><input type="file" accept=".pdf,application/pdf" onChange={e=>setFile(e.target.files?.[0]||null)} className="p-2 text-xs" /></div>
  <div className="flex flex-wrap gap-2"><Input value={newCategory} onChange={e=>setNewCategory(e.target.value)} placeholder="Add another product type" className="max-w-xs"/><Button variant="outline" disabled={working} onClick={addCategory}><Plus size={14} className="mr-1"/>Add type</Button></div>
  {platform&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={scope==='certified'} onChange={e=>setScope(e.target.checked?'certified':'org')}/> Publish to platform-wide certified library (Super Admin only)</label>}
  <Button disabled={working} onClick={submit}><FileText size={15} className="mr-2"/>{working?'Processing…':scope==='certified'?'Upload for platform review':'Upload product for agency review'}</Button>
  </section>}
  {message&&<p className="border-l-2 border-foreground bg-card p-3 text-xs" role="status">{message}</p>}
 </div>
}
