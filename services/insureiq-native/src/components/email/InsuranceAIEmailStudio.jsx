import {useEffect,useState} from 'react';
import {base44} from '@/api/base44Client';
import {callFn} from '@/lib/api';
import {useWorkspace} from '@/lib/workspace';
import {Sparkles,ImagePlus,Send,Save,Eye,Code2,Monitor,Smartphone,Copy,Plus,FileCode} from 'lucide-react';
const call=(action,payload={})=>callFn('insureEmailStudio',{action,...payload});
const suggest=[
 'Create a beautiful, editorial insurance brokerage introduction with an elegant dark hero, trustworthy messaging, and a consultation CTA.',
 'Design a premium annuity education email. Emphasize education and suitability review; no unsupported performance guarantees.',
 'Make this more sophisticated and high-end, improve spacing and typography, and make it mobile friendly.',
];
const input='w-full rounded-lg border border-border bg-background p-3 text-sm';
export default function InsuranceAIEmailStudio({onApproved}){
 const {agency}=useWorkspace();
 const [sessions,setSessions]=useState([]),[sessionId,setSessionId]=useState(''),[messages,setMessages]=useState([]);
 const [design,setDesign]=useState(null),[images,setImages]=useState([]),[prompt,setPrompt]=useState(suggest[0]);
 const [busy,setBusy]=useState(false),[uploading,setUploading]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [version,setVersion]=useState(0),[view,setView]=useState('preview'),[size,setSize]=useState('desktop');
 const [product,setProduct]=useState('Life insurance, annuities and retirement planning');
 const reload=async()=>{try{setSessions((await call('history')).sessions||[])}catch(e){setError(e?.response?.data?.error||e.message)}};
 useEffect(()=>{reload()},[]);
 const reset=()=>{setSessionId('');setMessages([]);setDesign(null);setImages([]);setPrompt('');setVersion(0);setError('');setNotice('')};
 const restore=s=>{try{setSessionId(s.id);setMessages(JSON.parse(s.conversation_json||'[]'));setDesign(JSON.parse(s.design_json||'null'));
   setImages(JSON.parse(s.images_json||'[]'));setVersion(s.revision||0);setPrompt('');setNotice('Conversation restored. Continue refining.') }
   catch(e){setError('Could not restore conversation: '+e.message)}};
 const upload=async(files)=>{
  setUploading(true);setError('');
  try{const selected=[...files].filter(f=>f.type.startsWith('image/')&&f.size<=8*1024*1024).slice(0,Math.max(0,6-images.length));
   const next=[];for(const file of selected){
    // Only non-sensitive marketing imagery is allowed on recipient-accessible public hosting.
    const result=await base44.integrations.Core.UploadFile({file});const url=result?.file_url||result?.data?.file_url;
    if(!/^https:\/\//.test(url||''))throw Error('Image upload did not return a secure URL');
    next.push({url,name:file.name,purpose:'embed'});
   }
   setImages(x=>[...x,...next]);setNotice(next.length+' image(s) added as creative references.');
  }catch(e){setError(e.message)}finally{setUploading(false)}
 };
 const generate=async()=>{
  if(!prompt.trim()||busy)return;
  setBusy(true);setError('');setNotice('');
  try{const result=await call('chat',{session_id:sessionId,message:prompt,history:messages,images,previous:design,agency_name:agency?.name,product_focus:product});
   setSessionId(result.session_id);setVersion(result.revision);setDesign(result.design);setMessages(result.conversation);
   setPrompt('');setView('preview');reload();
  }catch(e){setError(e?.response?.data?.error||e?.message||'AI designer unavailable')}finally{setBusy(false)}
 };
 const approve=async()=>{
  if(!sessionId||!design?.html_body)return;
  setBusy(true);setError('');
  try{const res=await call('approve',{session_id:sessionId});setNotice(res.message+' · '+res.template.name);await onApproved?.();reload();}
  catch(e){setError(e?.response?.data?.error||e.message)}finally{setBusy(false)}
 };
 const update=(field,value)=>{setDesign(x=>({...x,[field]:value}));setNotice('Edits shown in preview; ask AI to apply them to a new version before approval.')};
 return <section className="iq-ai-email-studio">
  <div className="flex flex-wrap items-start justify-between gap-3">
   <div><p className="eyebrow flex gap-2 items-center"><Sparkles size={16}/> INSUREIQ · CREATIVE STUDIO</p><h2 className="display text-3xl mt-2">AI Email Design Studio</h2>
    <p className="mt-2 max-w-2xl text-xs text-muted-foreground leading-relaxed">Your private AI creative director. Collaborate in chat, upload image references, build complete responsive HTML emails, preview safely and approve into your organization’s reusable templates.</p></div>
   <button className="rounded-md border border-border px-3 py-2 text-xs flex gap-2 items-center" onClick={reset}><Plus size={14}/> New design conversation</button>
  </div>
  {!!error&&<p role="alert" className="border border-rose-500/30 p-3 text-rose-400 text-xs">{error}</p>}
  {!!notice&&<p role="status" className="border border-border p-3 text-xs">{notice}</p>}
  <div className="flex gap-2 overflow-x-auto py-2">
    {sessions.map(s=><button key={s.id} onClick={()=>restore(s)} className={'min-w-44 rounded-md border px-3 py-2 text-left text-xs '+(sessionId===s.id?'border-emerald-500 bg-emerald-500/10':'border-border')}>
      <strong className="block truncate">{s.title||'Email design'}</strong><small className="text-muted-foreground">Revision {s.revision||0} · {s.status||'draft'}</small>
    </button>)}
    {!sessions.length&&<span className="text-xs text-muted-foreground">No saved conversations in this agency yet.</span>}
  </div>
  <div className="grid gap-4 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
    <div className="space-y-4 min-w-0">
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex justify-between gap-2 items-center"><h3 className="font-semibold text-sm flex items-center gap-2"><Sparkles size={16}/> Talk to your creative director</h3><small>Revision {version}</small></div>
        <label className="mt-3 block text-xs text-muted-foreground">Insurance product focus<input className={input+' mt-1'} value={product} onChange={e=>setProduct(e.target.value)}/></label>
        <div className="mt-4 max-h-[380px] min-h-36 overflow-y-auto space-y-3" aria-live="polite">
          {messages.length?messages.map((m,i)=><div key={i} className={'rounded-lg border px-3 py-3 text-xs leading-relaxed whitespace-pre-wrap '+(m.role==='assistant'?'border-emerald-500/20 bg-emerald-500/10':'border-border bg-background')}>
            <strong className="block text-[10px] uppercase tracking-wider mb-2">{m.role==='assistant'?'AI creative director':'You'}</strong>{m.content}</div>):
            <p className="text-xs text-muted-foreground p-3 leading-relaxed">Tell the studio what kind of insurance outreach to design, ask for refinements and keep iterating. History and versions stay inside this organization.</p>}
        </div>
        <textarea rows={5} className={input+' mt-3'} placeholder="Create a luxury annuity introduction campaign…" value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();generate()}}}/>
        <div className="mt-2 flex gap-2 flex-wrap">{suggest.map((x,i)=><button key={i} className="border border-border px-2 py-1.5 rounded-md text-[10px]" onClick={()=>setPrompt(x)}>Idea {i+1}</button>)}</div>
        <button className="mt-4 w-full rounded-md bg-emerald-700 text-white px-4 py-3 font-semibold text-xs flex gap-2 items-center justify-center" disabled={busy||uploading||!prompt.trim()} onClick={generate}><Send size={14}/>{busy?'Designing…':'Send to AI Designer'}</button>
      </div>
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-semibold flex gap-2 items-center"><ImagePlus size={16}/> Image & visual references</h3>
        <p className="mt-2 text-xs text-muted-foreground">Upload logos or non-confidential imagery. Images marked Include become recipient-accessible public assets; reference images guide the design only.</p>
        <label className="mt-3 flex justify-center border border-dashed border-border px-4 py-4 text-xs cursor-pointer rounded-lg">{uploading?'Uploading…':'Upload visual references (max 6, 8 MB each)'}<input hidden multiple type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e=>{upload(e.target.files||[]);e.target.value=''}}/></label>
        <div className="space-y-2 mt-2">{images.map((im,i)=><div key={im.url} className="flex gap-3 items-center border border-border rounded-lg p-2">
         <img src={im.url} alt={im.name} className="w-14 h-14 rounded object-cover"/><div className="min-w-0 flex-1"><span className="block text-xs truncate">{im.name}</span><select className={input+' mt-1'} value={im.purpose} onChange={e=>setImages(x=>x.map((v,j)=>i===j?{...v,purpose:e.target.value}:v))}><option value="embed">Include in email</option><option value="reference">Visual reference only</option></select></div>
         <button className="text-xs" onClick={()=>setImages(x=>x.filter((_,j)=>i!==j))}>Remove</button></div>)}</div>
      </div>
    </div>
    <div className="rounded-xl border border-border bg-card p-4 min-w-0">
       <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold text-sm">Live design preview</h3><p className="text-[11px] text-muted-foreground mt-1">Sandboxed preview · final client/device inbox tests recommended</p></div>
       <div className="flex gap-1"><button onClick={()=>setView('preview')} className="p-2 border border-border rounded" title="Preview"><Eye size={15}/></button><button onClick={()=>setView('html')} className="p-2 border border-border rounded" title="HTML source"><Code2 size={15}/></button><button onClick={()=>setView('text')} className="p-2 border border-border rounded" title="Text alternative"><FileCode size={15}/></button></div></div>
       {design?<div className="space-y-3 mt-4">
        <label className="text-xs block">Name<input className={input+' mt-1'} value={design.name||''} onChange={e=>update('name',e.target.value)}/></label>
        <label className="text-xs block">Subject<input className={input+' mt-1'} value={design.subject||''} onChange={e=>update('subject',e.target.value)}/></label>
        <label className="text-xs block">Preview text<input className={input+' mt-1'} value={design.preview_text||''} onChange={e=>update('preview_text',e.target.value)}/></label>
        {view==='preview'?<><div className="flex justify-center gap-3 py-2 text-xs"><button className="flex items-center gap-1" onClick={()=>setSize('desktop')}><Monitor size={14}/> Desktop</button><button className="flex items-center gap-1" onClick={()=>setSize('mobile')}><Smartphone size={14}/> Mobile</button></div>
         <div className="bg-slate-100 p-3 rounded-lg overflow-x-auto flex justify-center"><iframe title="Sandboxed HTML email preview" sandbox="" referrerPolicy="no-referrer" srcDoc={design.html_body||''} className="bg-white border border-slate-300 rounded-md shadow-lg" style={{width:size==='mobile'?360:'100%',maxWidth:size==='mobile'?360:760,height:720}}/></div></>:
         <textarea className={input+' min-h-[520px] font-mono text-xs'} value={view==='html'?design.html_body:design.text_body} onChange={e=>update(view==='html'?'html_body':'text_body',e.target.value)}/>}
        <div className="flex flex-wrap gap-2 justify-between"><button className="flex gap-2 items-center rounded border border-border px-3 py-2 text-xs" onClick={()=>navigator.clipboard?.writeText(design.html_body||'')}><Copy size={14}/> Copy HTML</button>
          <button className="rounded bg-emerald-700 text-white px-4 py-3 text-xs font-bold flex gap-2 items-center" onClick={approve} disabled={busy||!sessionId||!design.html_body||!design.subject}><Save size={15}/> Approve & add to templates</button></div>
        <p className="text-[11px] text-muted-foreground">Approval saves an agency-private reusable HTML template. It does not automatically send a campaign.</p>
       </div>:<div className="grid place-content-center min-h-[420px] text-center border border-dashed border-border mt-4"><Sparkles size={26} className="mx-auto mb-3"/><strong className="text-sm">Start designing together</strong><p className="text-xs text-muted-foreground mt-2">The generated email will appear here.</p></div>}
    </div>
  </div>
 </section>;
}
