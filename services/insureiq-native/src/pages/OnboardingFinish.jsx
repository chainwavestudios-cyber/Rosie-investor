import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {callFn} from '@/lib/api';
import {Button} from '@/components/ui/button';
import {CheckCircle2, Circle, AlertTriangle} from 'lucide-react';
export default function OnboardingFinish(){
 const [data,setData]=useState(null),[error,setError]=useState('');
 const load=async()=>{try{setData(await callFn('onboardingStatus',{}));setError('')}catch(e){setError(e?.response?.data?.error||'Workspace readiness unavailable')}};
 useEffect(()=>{load()},[]);
 return <div className="mx-auto max-w-3xl space-y-6 p-6">
  <header><p className="eyebrow">InsureIQ · Getting started</p><h1 className="display text-4xl">Your workspace readiness</h1><p className="text-sm text-muted-foreground">A workspace may be created before customer billing is activated. Incomplete items remain clearly marked; no phone numbers or subscriptions are purchased automatically.</p></header>
  {error&&<p className="text-sm text-destructive">{error}</p>}
  {data&&<><p className="text-lg font-semibold">{data.agency_name}</p><div className="space-y-2">{data.steps.map(step=><div className="flex gap-3 border border-border bg-card p-4" key={step.key}>{step.done?<CheckCircle2 className="h-5 w-5 text-green-600"/>:<Circle className="h-5 w-5 text-muted-foreground"/>}<div><p className="font-medium">{step.title}</p><p className="text-xs text-muted-foreground">{step.detail}</p></div></div>)}</div>
  <p className="flex items-center gap-2 text-xs text-muted-foreground"><AlertTriangle className="h-4 w-4"/>Live billing, purchases and automatic credit spending remain disabled until verified.</p></>}
  <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={load}>Refresh readiness</Button><Button asChild><Link to="/">Go to dashboard</Link></Button><Button variant="outline" asChild><Link to="/team">Manage team</Link></Button><Button variant="outline" asChild><Link to="/integrations">Review integrations</Link></Button></div>
 </div>
}
