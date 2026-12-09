import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { WorkspaceProvider, useWorkspace } from '@/lib/workspace';
import { useAuth } from '@/lib/AuthContext';
import { LogOut, Sparkles, ShieldCheck, BookOpen, Phone, Shield, Bell, ChevronRight, Layers3 } from 'lucide-react';
import UnderwriterNav from '@/components/shell/UnderwriterNav';
import {usePlatformOperator} from '@/lib/usePlatformOperator';
import { InsureDialerProvider } from '@/lib/InsureDialerContext';
import { IncomingCallOverlay, PhoneStatusButton } from '@/components/agent/InsureDialer';
import { Image } from '@/components/ui/image';
import './shell/UnderwriterShell.css';
import './shell/WorkspacePolish.css';

const BRAND_LOGO = '/assets/insureiq-logo.png';

function Shell(){
 const {agency,agencyId,loading,user,seatRole,orgType}=useWorkspace();
 const {logout}=useAuth();
 const {isPlatformOperator}=usePlatformOperator();
 const location=useLocation();
 if(loading)return <div className="uwi-loading">Verifying the signed-in InsureIQ workspace…</div>;
 if(!agencyId)return <Navigate to="/onboarding" replace/>;
 if(!agency||agency.id!==agencyId)return <section role="alert" className="p-8 max-w-2xl mx-auto space-y-4"><h1 className="text-xl font-semibold">Workspace access not verified</h1><p>This account cannot open the previous account’s agency or administrator tools. Sign out and verify your workspace access.</p><button type="button" onClick={()=>logout()} className="border border-current px-4 py-2">Sign out</button></section>;
 const activeSection=location.pathname.includes('email-center')?'Communication Studio':location.pathname.startsWith('/prospects')?'Prospect Intelligence':
  location.pathname.startsWith('/clients')?'Client Portfolio':location.pathname==='/vault'?'Lead Vault':location.pathname==='/bob'?'BOB Training':
  location.pathname==='/knowledge'?'Intelligence Library':location.pathname==='/live-assist'?'Live Conversation Intelligence':location.pathname==='/audit'?'Provenance & Audit':
  location.pathname==='/team'?'Team Administration':location.pathname==='/settings'?'Workspace Settings':location.pathname==='/integrations'?'Integration Center':location.pathname==='/masterplan'?'Master Plan':location.pathname==='/service-credits'?'Service Credits':location.pathname==='/admin/subscriptions'?'Subscription Administration':location.pathname==='/launch-readiness'?'Launch Acceptance Center':'Agency Command Center';
 return <div className="dcc-shell uwi-shell">
  <header className="dcc-header uwi-header">
   <div className="dcc-header-brand">
    <Link to="/" className="uwi-logo-plaque" aria-label="InsureIQ home">
     <Image src={BRAND_LOGO} alt="InsureIQ — Insurance Intelligence Platform" fittingType="fill" focalPointX={0.5} focalPointY={0.5} className="uwi-logo-image" />
     </Link>
     <div className="dcc-header-copy">
     <div className="dcc-header-name">{agency?.name||'My Agency'}</div>
     <div className="dcc-header-eyebrow">{orgType==='team'?'TEAM INTELLIGENCE':'AGENT INTELLIGENCE'} · INSUREIQ</div>
     <div className="dcc-header-description">Certified product intelligence · Private agency workspace</div>
     </div>
   </div>
   <div className="dcc-header-actions">
    <span className="dcc-header-status" title="Organization account context, not an indication of live AI connectivity"><ShieldCheck size={13}/> PRIVATE WORKSPACE</span>
    <PhoneStatusButton />
    <Link to="/prospects" className="dcc-header-action"><Phone size={14}/> Prospects</Link>
    <Link to="/live-assist" className="dcc-header-action"><Sparkles size={14}/> Live AI Coach</Link>
    <Link to="/knowledge" className="dcc-header-action is-quiet"><BookOpen size={14}/> The Brain</Link>
    <div className="dcc-header-user" title={user?.email||''}>
     <div className="uwi-initials">{String(user?.full_name||user?.email||'?').split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase()}</div>
     <div className="uwi-user-copy"><span className="dcc-header-username">{user?.email||'Unverified session'}</span><span className="dcc-header-role">{isPlatformOperator?'Rosie platform operator':seatRole==='admin'?'Agency administrator':seatRole||'agent'}</span></div>
    </div>
    <button type="button" onClick={()=>logout()} className="dcc-header-action is-quiet" title="Sign out" aria-label="Sign out"><LogOut size={14}/></button>
   </div>
  </header>
  <div className="dcc-portal-nav uwi-portal-ribbon">
   <div className="dcc-portal-nav-label"><Layers3 size={13}/> AGENT OPERATIONS</div>
   <div className="dcc-portal-nav-scroll">
    <Link className="dcc-portal-link" to="/"><Shield size={13}/> Command Center</Link>
    <Link className="dcc-portal-link" to="/email-center?tab=campaigns"><Bell size={13}/> Campaigns</Link>
    <Link className="dcc-portal-link" to="/audit"><ShieldCheck size={13}/> Provenance</Link>
   </div>
   <div className="uwi-ribbon-context">{agency?.account_kind==='brokerage'?'BROKERAGE NETWORK':orgType==='team'?'TEAM LICENSE':'INDIVIDUAL DESK'} <ChevronRight size={12}/> {seatRole||'agent'}</div>
  </div>
  <UnderwriterNav agencyId={agencyId} userId={user?.id||'current'}/>
  <div className="dcc-current-section"><strong>{activeSection}</strong><span className="dcc-path">/ {agency?.name||'Private Account'}</span></div>
  <main className="dcc-workspace-body uwi-main" id="main-content"><Outlet/></main>
  <IncomingCallOverlay />
  <footer className="uwi-footer"><span><ShieldCheck size={12}/> Organization data isolated · All recorded activity attributed to its source</span><span>InsureIQ · Insurance Intelligence Platform</span></footer>
 </div>;
}
export default function Layout(){return <WorkspaceProvider><InsureDialerProvider><Shell/></InsureDialerProvider></WorkspaceProvider>}