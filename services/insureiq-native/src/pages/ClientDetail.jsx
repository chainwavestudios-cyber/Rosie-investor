import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import AgentContactWorkspace from '@/components/agent/AgentContactWorkspace';
import { money, shortDate } from '@/lib/display';

export default function ClientDetail() {
 const {id}=useParams();
 const {agencyId}=useWorkspace();
 const [client,setClient]=useState(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const load=useCallback(async()=>{
  if(!agencyId)return;
  setLoading(true);setError('');
  try{
   // Do not trust a route ID alone. Fetch the record through the tenant-scoped query.
   const rows=await base44.entities.Client.filter({agency_id:agencyId,id},{limit:1});
   const record=(rows.items||[]).find(x=>x.id===id);
   if(!record)throw new Error('This client is not accessible in your organization');
   setClient(record);
  }catch(e){setError(e.message);setClient(null)}
  finally{setLoading(false)}
 },[id,agencyId]);
 useEffect(()=>{load()},[load]);
 if(loading)return <div className="h-64 animate-pulse border border-border bg-card/40"/>;
 if(error||!client)return <section><p>{error||'Client not found'}</p><Link to="/clients" className="text-sm underline">Back to client pipeline</Link></section>;
 return <div className="rise space-y-5">
  <Link to="/clients" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><ArrowLeft size={14}/>Client pipeline</Link>
  <AgentContactWorkspace kind="Client" record={client} onRecordChange={setClient}/>
  <div className="grid gap-4 md:grid-cols-3">
   <section className="border border-border bg-card p-4"><p className="eyebrow">Annual premium</p><p className="display mt-2 text-2xl">{money(client.annual_premium)}</p></section>
   <section className="border border-border bg-card p-4"><p className="eyebrow">Policies</p><p className="display mt-2 text-2xl">{(client.policies||[]).length}</p></section>
   <section className="border border-border bg-card p-4"><p className="eyebrow">Next review</p><p className="display mt-2 text-2xl">{shortDate(client.next_review_date)}</p></section>
  </div>
 </div>;
}