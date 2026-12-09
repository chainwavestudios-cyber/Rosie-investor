import {useEffect,useState} from 'react';
import {LockKeyhole,ShieldCheck,KeyRound,ExternalLink,AlertTriangle} from 'lucide-react';
import {callFn} from '@/lib/api';
import {checkAbracadabraPublicIntro} from '@/lib/abracadabraPublicContractCheck';
import {checkUntrustedInsureDeveloperExtension} from '@/lib/abracadabraUntrustedExtensionHint';

/** First screen of every new InsureIQ workspace or invited-seat onboarding.
 * Intentionally no password, raw key, local pairing flag or token is captured.
 */
export default function AbracadabraFirst({choice,onChoice,userEmail}){
 const [core,setCore]=useState('checking');
 const [extensionHint,setExtensionHint]=useState('not_checked');
 const [extensionBusy,setExtensionBusy]=useState(false);
 const checkPreviewPresence=async()=>{
  setExtensionBusy(true);
  const result=await checkUntrustedInsureDeveloperExtension();
  setExtensionHint(result.hint);
  setExtensionBusy(false);
 };
 useEffect(()=>{
  let live=true;
  checkAbracadabraPublicIntro({
   backendRequest:()=>callFn('insureCoreAbracadabraIntro',{action:'intro'})
  }).then(x=>{if(live)setCore(x.verified?'contract_verified':'unavailable')})
    .catch(()=>{if(live)setCore('unavailable')});
  return ()=>{live=false};
 },[]);
 return <div aria-label="Abracadabra first onboarding step" className="space-y-4">
  <div className="iq-kicker">STEP 00 — ROSIE CORE SECURITY FIRST</div>
  <div className="flex items-center gap-3"><LockKeyhole size={26} color="#cda86c"/><h2>Abracadabra comes first</h2></div>
  <p className="text-sm">Before you create a workspace, decide how you want to protect confidential customer content. <strong>Abracadabra is a shared Rosie Core service</strong>—the same foundation can serve InsureIQ, Direct D and other Rosie products with separate organization permissions.</p>
  <div className="iq-message" role="status">
   Core security service: <strong>{core==='contract_verified'?'Core public introductory contract verified · signed customer pairing not live':core==='checking'?'Checking live Core contract…':'Versioned Core service standard shown · live product-to-Core contract check unavailable'}</strong>
   <p className="mt-2">This is a version-pinned public Core service description, not a signed customer authorization. The native server checks Core availability. A failed check never enables encrypted synchronization, customer grants or key pairing.</p>
   <p className="mt-2">Signed-in InsureIQ account: <strong>{userEmail||'Not verified'}</strong>. Choosing Google for integrations later does not change this identity.</p>
  </div>
  <div className="iq-cards two">
   <button type="button" className={'iq-select '+(choice==='request_encrypted'?'selected':'')} aria-pressed={choice==='request_encrypted'} onClick={()=>onChoice('request_encrypted')}>
    <ShieldCheck size={24}/><strong>Prepare Abracadabra</strong>
    <small>I want browser-controlled encryption for supported customer data. Installation, password, organization-bound key proof and recovery will require further verification.</small><span className="iq-dot"/>
   </button>
   <button type="button" className={'iq-select '+(choice==='defer'?'selected':'')} aria-pressed={choice==='defer'} onClick={()=>onChoice('defer')}>
    <KeyRound size={24}/><strong>Continue without encrypted sync</strong>
    <small>I will configure Abracadabra later. Confidential content synchronization remains disabled. Ordinary workspace access protections still apply.</small><span className="iq-dot"/>
   </button>
  </div>
  <div className="iq-picker space-y-2">
   <h3>Your key stays yours</h3>
   <p className="text-xs">1. Install the approved browser extension after user confirmation. 2. Verify your account and organization. 3. Generate a key in your extension and protect it with a password. 4. Verify signed seat pairing and recovery before enabling protected data.</p>
   <div className="space-y-2 border border-amber-400/25 rounded-lg p-3" aria-label="Optional developer extension hint — not an installation confirmation">
    <button type="button" onClick={checkPreviewPresence} disabled={extensionBusy} className="rounded-md border border-white/25 px-3 py-2 text-xs">
     {extensionBusy?'Checking developer preview hint…':'Check developer extension signal (optional)'}
    </button>
    <p className="text-xs" role="status" data-testid="abracadabra-developer-hint">
     {extensionHint==='developer_preview_signal'?'Untrusted developer-preview browser signal observed — NOT proof of installation, pairing or customer authorization':extensionHint==='unavailable'?'No compatible developer-preview signal observed — customer pairing remains unavailable':'No extension installation claim has been made.'}
    </p>
    <p className="text-xs">This public browser message can be imitated by the website. It does not verify the extension, install an integration, unlock a key or change your privacy choice.</p>
   </div>
   <p className="text-xs"><AlertTriangle size={14} className="inline mr-1"/> <strong>Current release limit:</strong> only developer-preview extensions exist; customer pairing, independent recovery and live protected-data sync are NOT enabled. Selecting “Prepare” only records a preference. No plaintext root key is uploaded or created here.</p>
   <a className="underline text-xs inline-flex items-center gap-2" href="https://core.rosieai.tech/services/abracadabra" target="_blank" rel="noreferrer"><ExternalLink size={13}/> Open Rosie Core Abracadabra — installation preview and roadmap</a>
  </div>
  <p className="text-xs" role="status">{choice==='request_encrypted'?'Preference saved for this setup: prepare encryption; pairing not verified':choice==='defer'?'Preference saved: defer; protected synchronization will stay disabled':'Choose a protection option to continue. You may defer without blocking the workspace.'}</p>
 </div>
}