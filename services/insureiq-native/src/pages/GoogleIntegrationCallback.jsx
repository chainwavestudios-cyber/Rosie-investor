import {useEffect} from 'react';
import {Link} from 'react-router-dom';

export default function GoogleIntegrationCallback(){
 useEffect(()=>{
  // Discard the obsolete product OAuth state; never replay its provider code.
  try{sessionStorage.removeItem('insureiq_google_oauth_tool')}catch{/* storage may be unavailable */}
  window.history.replaceState(null,'','/integrations/google/callback');
 },[]);
 return <div className="mx-auto max-w-2xl space-y-5 border border-border bg-card p-8">
  <p className="eyebrow">InsureIQ integrations</p>
  <h1 className="display text-3xl">Connect your organization's Google account</h1>
  <p role="status" className="text-sm text-muted-foreground">Start a new provider connection from your organization's Rosie Core integrations page. After approving provider access, return to InsureIQ to check the connection.</p>
  <div className="flex flex-wrap gap-3">
   <a className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" href="https://core.rosieai.tech/insureiq/integrations">Open organization connections</a>
   <Link className="rounded-md border border-border px-4 py-2 text-sm" to="/integrations">Return to InsureIQ integrations</Link>
  </div>
 </div>;
}
