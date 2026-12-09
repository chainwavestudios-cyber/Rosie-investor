import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, ShieldCheck, Database } from 'lucide-react';

const principles = [
 'InsureIQ is the customer-facing name; Rosie AI is the parent technology company. No “Rosie Insurance” branding.',
 'Base44 is the primary application, authentication, entity database, and backend-function environment. Do not introduce Supabase or Render as parallel primary systems. External storage is considered only for encrypted backups.',
 'The existing UnderWriterIQ application is the implementation target. Rosie Investors/Fronter and RosieAI.tech are separate apps; reference their features but do not modify them.',
 'Prelaunch: publishing development builds does not authorize public registrations, commercial launch, real customer data, or untested charges.',
 'Platform master keys stay server-side; each agency gets separate internal service identities. No tenant receives raw provider credentials.',
 'Separate verified, deployed, connected, and tested status. An architectural requirement or source file is not proof of a functioning production system.'
];
const stages = [
 {n:'01',title:'SaaS foundation, security and onboarding',state:'Partial',items:[
  'Rosie AI Super Admin, brokerage, independent team, and individual agent hierarchy; private agency workspaces with tenant isolation and role-based access.',
  'One agent seat includes a dedicated assistant; team manager/agent/admin seats each include an assistant; four or more primary seats unlock a team Super Assistant; three or more primary seats may purchase a Compliance seat.',
  'Agency account creation, invitations, seat enforcement, branded workspace, custom domains/subdomains under underwriteriq.tech where supported; optional Base44 App Factory for separate brokerage/team applications remains a design goal, not current behavior.',
  'Automated organization service provisioning for UnderWriterIQ, BOB, Live Q&A, Live Coach, objection/intent tools, communications and screening.',
  'Stripe subscriptions, bundled allowances, approved usage-based charges, independent cost tracking, verified webhooks and financial reconciliation.',
  'Audit logging, tenant isolation tests, provider key management, encryption/security verification, external encrypted nightly backups, retention and a demonstrated restore.'
 ]},
 {n:'02',title:'Lead Vault and agency CRM',state:'In development',items:[
  'Import leads from CSV; normalize fields; detect duplicate email/phone; label local syntax checks distinctly from verified vendor screening.',
  'LandlineRemover checks federal/state DNC and TCPA litigator in ONE vendor call; one provider charge, two findings; unknown/failed results never mean clear.',
  'Twilio Lookup for number normalization and paid line-type intelligence; optional Omkar; direct BounceVerify email verification (server secret BOUNCEVERIFY_API_KEY), including SMTP/catch-all/disposable signals when returned.',
  'Independent organization service entitlements, internal keys, per-check metering and receipts; configurable screening credit cost and customer retail price; do not bill twice.',
  'Manual, round-robin, least-loaded and owner routing; planned territory, product specialization, verified license, workload/caps, retry-safe idempotent distribution and concurrency guarantees.',
  'Lead→prospect→client lifecycle; owner and manager assignments, pipelines, follow-up tasks, call/activity history, next actions, hot-lead scoring, dashboards and reporting.'
 ]},
 {n:'03',title:'Certified product intelligence and private agency brains',state:'Partial',items:[
  'One centrally managed approved knowledge base; carrier/products/application data, policy answers, state-specific rules, source authority and versioning.',
  'Ingestion from approved PDF, document, website and audio inputs only after validation, security checks and proper permissions.',
  'Every agency owns a distinct private organizational knowledge and learning environment; no customer conversations or confidential knowledge shared across tenants.',
  'Approval workflow, historical/uncertain answer labeling, source citations, fact-level provenance, audit history and re-review when carrier rules change.',
  'Super Admin controls the platform-wide certified source library; brokerages may distribute approved organization-specific content to their subordinate teams.'
 ]},
 {n:'04',title:'Live sales tools and BOB university',state:'Partial',items:[
  'BOB (Bot Operated Buyer): realistic AI customer simulation, inbound/cold/queue, objections, qualification, handoffs to closers, credit-check scenarios and continuity across simulated calls.',
  '24-hour private training university, per-organization scripts, training scores, browser audio checks, dedicated AI training identities and role-scoped access.',
  'Live Q&A Copilot: low-latency transcript, intelligent multi-line joining, approved knowledge retrieval, source/answer controls, and live on-screen assistance.',
  'Live Coach and objection detection: timely suggestions, approved rebuttals, agent-whisper guidance, intent engine, cumulative client profiles and post-call summaries.',
  'Emergency Script hotkey, persistent movable/resizable tool panels, agent/manager coaching, compliance alerts and review workflows.',
  'Master OpenAI, Claude and Gemini provider credentials in Base44 server secrets, internal per-agency tokens, approved fallback, usage meters and restricted internal dev access.'
 ]},
 {n:'05',title:'Communications and scheduling',state:'Planned / partial',items:[
  'Twilio voice, incoming AI receptionist, human transfer, direct line, agent calls, recording/transcription controls and authenticated webhooks.',
  'Twilio phone marketplace: search actual available local/toll-free numbers, quote real pricing, obtain explicit purchase approval, assign inventory/subaccounts to the agency, monthly rental, release and reconciliation.',
  'SMS (Twilio or approved Android device integration), compliant opt-in/out, A2P 10DLC/toll-free requirements and message history.',
  'Gmail email campaigns and individually sent messages, tracked links/opens where lawful, verified engagement events, reminders, suppression and analytics.',
  'Google Calendar scheduling, appointments, reschedules, reminders and availability. Other integrations such as RingCentral remain optional.',
  'Inbound AI agent may qualify, take messages, set appointments and route/transfer; outbound automated AI should focus on permitted appointment verification, not unsolicited cold calls.'
 ]},
 {n:'06',title:'Customer-facing portals and insurance workflows',state:'Planned',items:[
  'Agency and customer portals; branded pages/subdomains; user roles, agency-owned resources and self-service controls.',
  'Carrier/product application workflows and policy/account information; client document collection, e-signatures, secure records and renewal/review dates.',
  'Brokerage-level oversight of subordinate organizations where explicitly authorized, without cross-tenant data leakage.',
  'Secure document rooms, access logs, permissions and user-visible activity history.'
 ]},
 {n:'07',title:'Automations, reporting and commercialization',state:'Planned / partial',items:[
  'Task automations, intelligent follow-up recommendations, hot prospect/client scoring, owner/team reports and compliance dashboard.',
  'Operational assistant tools, approved integrations, workflow templates and manager oversight.',
  'Google Meet/Zoom seminars and appointment workflows; avoid reviving previously rejected Jitsi approach.',
  'Super Admin provider dashboard, pricing controls, service quotas, cost/profitability and billing reconciliation.',
  'Formal reliability, security, provider and tenant-isolation testing before commercial rollout. No unsupported certifications or performance claims.'
 ]}
];
const original20 = [
 'Platform shell and UI','Authentication and tenant isolation','Base44 App Factory and domains','Brokerage, team and individual onboarding',
 'Master knowledge governance','Seat plans and bundled assistants','Agency-private knowledge brains','Audit and fact provenance',
 'Lead Vault and vendor screening','Prospect/client CRM','Fronter-style agent workflow parity','BOB training simulator',
 'Live Q&A / Coach / Objection / Intent','Phone and calendar integration','Gmail/email and engagement',
 'Master AI gateway and provider keys','Stripe, screening credits and number rentals','Customer portal and carrier applications',
 'Automations / seminars / integrations','Testing, backups, compliance and commercial readiness'
];
const commercial = [
 ['LandlineRemover','Federal/state DNC + known TCPA litigator in one request','$0.002 / lookup','$0.010 / lookup','No double charging; validate actual vendor responses'],
 ['Twilio Lookup','Phone formatting; optional paid line type','Paid line type: estimate $0.008','$0.015 paid lookup','Basic formatting separate from paid intelligence'],
 ['BounceVerify direct','SMTP/mailbox, disposable and catch-all email verification','$50 / 100,000 = $0.0005','$0.005 / lookup','Existing key reportedly added; connection test needed'],
 ['Twilio phone rental','Agency purchases local or toll-free numbers','Variable wholesale','Proposed $4.95 local / $9.95 toll-free monthly','No purchase until authenticated consent and verified checkout']
];
function groupMatch(g,q){return !q||[g.title,...g.items].join(' ').toLowerCase().includes(q);}
export default function MasterPlan(){
 const [query,setQuery]=useState('');
 const [expanded,setExpanded]=useState(true);
 const filtered=useMemo(()=>stages.filter(g=>groupMatch(g,query.toLowerCase().trim())),[query]);
 return <div className="rise mx-auto max-w-6xl space-y-6 pb-16">
   <header className="space-y-3 border-b border-border pb-6">
     <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground"><BookOpen size={15}/> Internal living blueprint · November 2026</div>
     <h1 className="display text-4xl md:text-5xl">InsureIQ Master Plan</h1>
     <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">Single reference for the UnderWriterIQ / InsureIQ plans discussed from the beginning, emphasizing the November 1 “Greeting Exchange” planning discussion and the subsequent Phase 1–2 work. This is a requirements and progress map, not a production certification.</p>
     <div className="flex flex-wrap gap-2 text-xs"><span className="border border-border rounded px-3 py-1.5">Base44 primary database</span><span className="border border-border rounded px-3 py-1.5">Rosie AI parent brand</span><span className="border border-border rounded px-3 py-1.5">Prelaunch</span><span className="border border-border rounded px-3 py-1.5">Internal working plan</span></div>
   </header>
   <section className="border border-border bg-card p-5 space-y-3">
     <h2 className="text-xl font-semibold flex items-center gap-2"><Database size={18}/> Fixed architectural decisions</h2>
     <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed">{principles.map(x=><li key={x}>{x}</li>)}</ul>
   </section>
   <section className="border border-border p-5 space-y-3">
     <h2 className="text-xl font-semibold">Service, seat and tenant model</h2>
     <p className="text-sm text-muted-foreground">Rosie AI Super Admin → brokerage network → independent teams → individual agents. Current Base44 app uses organization-scoped workspaces; optional separate-app provisioning is a future design, not implemented by this page.</p>
     <div className="grid gap-3 md:grid-cols-3">{[
       ['Individual','One agent seat + dedicated assistant'],
       ['Team','Primary agent/manager/admin seats include assistants; 4+ primary seats: Super Assistant'],
       ['Compliance','Organizations with 3+ primary seats may purchase a separate compliance seat']
     ].map(([name,detail])=><div className="border border-border p-3" key={name}><strong className="text-sm">{name}</strong><p className="mt-1 text-xs text-muted-foreground">{detail}</p></div>)}</div>
   </section>
   <section className="space-y-3">
     <div className="flex flex-wrap justify-between items-center gap-3"><h2 className="text-2xl font-semibold">Seven development phases</h2><button className="text-xs underline" onClick={()=>setExpanded(v=>!v)}>{expanded?'Collapse details':'Expand details'}</button></div>
     <div className="relative"><Search className="absolute left-3 top-2.5 text-muted-foreground" size={16}/><input className="w-full border border-border bg-card py-2 pl-10 pr-3 text-sm" placeholder="Search all phases and requirements" value={query} onChange={e=>setQuery(e.target.value)}/></div>
     {filtered.map(g=><details key={g.n} open={expanded||Boolean(query)} className="border border-border bg-card p-4" >
       <summary className="cursor-pointer text-sm font-semibold"><span className="mr-3 font-mono text-muted-foreground">{g.n}</span>{g.title}<span className="ml-3 font-normal text-xs text-muted-foreground">· {g.state}</span></summary>
       {(expanded||query)&&<ul className="mt-4 space-y-2 list-disc pl-6 text-sm text-muted-foreground">{g.items.map(s=><li key={s}>{s}</li>)}</ul>}
     </details>)}
     {!filtered.length&&<p className="text-sm text-muted-foreground">No matching requirements.</p>}
   </section>
   <section className="border border-border bg-card p-5 space-y-3">
     <h2 className="text-xl font-semibold">Provider and commercial model</h2>
     <p className="text-sm text-muted-foreground">Master provider credentials live only in Base44 backend secrets. The following costs and retail prices are planning estimates supplied or discussed, not verified active billing configurations.</p>
     <div className="overflow-x-auto"><table className="min-w-[750px] w-full text-sm text-left"><thead><tr className="border-b border-border text-xs text-muted-foreground">{['Provider','Capability','Reference cost','Proposed customer rate','Guardrail'].map(x=><th className="p-2" key={x}>{x}</th>)}</tr></thead><tbody>{commercial.map(row=><tr key={row[0]} className="border-b border-border">{row.map((cell,i)=><td key={i} className="p-2 align-top">{cell}</td>)}</tr>)}</tbody></table></div>
     <p className="text-sm text-muted-foreground">Also planned: OpenAI, Anthropic Claude, Gemini, Deepgram, Cartesia, ElevenLabs, Gmail, Google Calendar and optional RingCentral. Access is always entitlement-scoped and usage-metered.</p>
   </section>
   <section className="border border-border bg-card p-5 space-y-3">
    <h2 className="text-xl font-semibold">Integration phase — Microsoft, calendars and CRM import</h2>
    <p className="text-sm">Microsoft 365 Outlook and Teams calendar plus Outlook Mail OAuth/PKCE backend and callback built, with encrypted credentials, token refresh, tests and read-only previews. Added manually approved upcoming-event snapshots scoped by agency, external provider and provider event ID, without calendar writes. Added HubSpot selected-contact import into InsureIQ Prospects with remote refetch and conservative matching on normalized email/phone, and external-record references.</p>
    <p className="text-sm text-muted-foreground">Added separate Neon integration schema with unique agency/provider/external-ID claims and sync run tracking; HubSpot import now fails closed until this schema is installed and claims every provider ID before creating a prospect. Interrupted cross-database operations require review. Live OAuth tests, provider delta/webhook sync, automated retries, production Entra registration and end-to-end tenant isolation checks are NOT yet verified or enabled. No automatic third-party writes.</p>
   </section>
   <section className="border border-border bg-card p-5 space-y-3">
     <h2 className="text-xl font-semibold">Integration Center — implementation status</h2>
     <p className="text-sm">Original onboarding integration catalog retained. Added /integrations to browse providers by category, save tenant-scoped preferences through a permission-checked backend, view separately tracked connection state, and distinguish a selected tool from a verified authorized connection. Onboarding's completion page links to Integration Center. Settings no longer mislabels a preference as Connector ready.</p>
     <p className="text-sm text-muted-foreground"><strong>Not yet connected:</strong> agency-scoped provider OAuth authorization, credential vault, token refresh/revocation, webhooks, sync adapters, real connection tests, and connector health monitoring. Twilio is the first concrete provider adapter: server-side master credential test and agency subaccount provisioning/ownership checks exist; number purchasing remains in Settings with separate authorization. HubSpot private-app token adapter now supports encrypted storage (requires INTEGRATION_ENCRYPTION_KEY), live contacts.read verification, read-only preview and disconnect; no CRM data synchronization or import yet. Google Calendar and Gmail now have OAuth authorization-code/PKCE adapters, server-side encrypted tokens, refresh and read-only verification; configuration and live consent tests remain outstanding. Other connectors need explicit OAuth and sync implementation. First integration tranche: calendar/email, CRM, e-signature, storage and Twilio. Third-party tokens must never be stored in agency records or browser state.</p>
   </section>
   <section className="border border-border bg-card p-5 space-y-3">
     <h2 className="text-xl font-semibold">Onboarding hardening — November 2, 2026</h2>
     <p className="text-sm">Implemented: separate agency owner seat_role from global platform admin role during registration; email-bound, seven-day agency invitation codes replace unrestricted join-by-shared-code; onboarding redirects to a live workspace readiness checklist; dedicated backend readiness reporting checks provisioned seats, AI service identities, available providers, verified billing, Twilio subaccount, and backup state.</p>
     <p className="text-sm text-muted-foreground">Still pending: end-to-end authenticated signup/invite tests, atomic/recoverable workspace factory, verified payment-first activation, automated phone purchasing with explicit authorization and compliance, carrier knowledge certification, real backup/restore, production DNS proof, and external tenant isolation audit. Checkout and phone purchases remain disabled.</p>
   </section>
   <section className="border border-border bg-card p-5 space-y-3">
     <h2 className="text-xl font-semibold">Financial ledger architecture — approved decision B</h2>
     <p className="text-sm">Base44 remains the primary InsureIQ application database. A separate ACID transactional ledger must be the financial source of truth for agency balances, credit reservations, settlements, refunds, reversals, and Stripe webhook event processing. Base44 wallet and billing records are projections only, not spending authority.</p>
     <p className="text-sm text-muted-foreground"><strong>Mandatory correctness guarantees:</strong> unique agency-scoped idempotency keys, transactional balance locking or conditional updates, an immutable double-entry journal, reservation state transitions, unique provider transaction identifiers, Stripe event and object deduplication, durable outbox-based projection delivery, audit trails and recurring reconciliation. Financial records must commit together or roll back together.</p>
     <p className="text-sm text-muted-foreground"><strong>Delivery gates:</strong> choose and provision the transactional database/service, configure private authenticated connectivity and server-only secrets, migrate no existing Base44 balance into spendable funds without verified source, implement and exercise concurrent reservation/refund/retry tests, then verify Stripe webhook events and projection reconciliation before allowing customer charges or automatic debits.</p>
     <p className="text-sm text-muted-foreground"><strong>Current status:</strong> architecture approved; Neon project curly-wave-11067239 / production is the selected single authoritative ledger (fresh start, no previous customer transactions). Do not use an unrelated Neon database; no migration or historical balance transfer is required. Neon connection verified, schema present, and all eight isolated synthetic checks reported passed (funding, concurrent overspend prevention, idempotent reservations, settlement, settlement replay, refunds, refund replay and final balances). Stripe signature-verified events now have a Neon-backed unique-key receipt inbox (code built, live delivery pending); actual paid-invoice settlement, webhook lifecycle processing, ledger-to-Base44 projection, full reconciliation and production stress/security tests remain outstanding. Wallet spending and subscription checkout intentionally disabled.</p>
   </section>
   <section className="border border-border bg-card p-5 space-y-3">
     <h2 className="text-xl font-semibold">Stripe subscription development — November 2, 2026</h2>
     <p className="text-sm">All currently defined subscriptions and add-ons have a temporary <strong>$1.00 per month</strong> development price. This is an internal Base44 catalog only, not a set of Stripe products or active recurring prices.</p>
     <div className="grid gap-2 md:grid-cols-2">{['Individual Agent','Agency Team','Brokerage','Compliance Seat add-on','BOB Training add-on','Live Q&A / Live Coach add-on'].map(name=><div className="flex items-center justify-between gap-3 border border-border p-3 text-sm" key={name}><span>{name}</span><strong>$1.00/mo</strong></div>)}</div>
     <p className="text-sm text-muted-foreground">Built in code: subscriptionPlans catalog, read-only $1 checkout preview, Stripe product/price audit and confirmed admin-controlled price provisioning, Stripe merchant connectivity check, signed webhook receiver, informational event diagnostics, billing readiness, Service Credits wallet schema, transaction schema, usage statements and credit quote interface. Stripe connection was reported verified by the operator; the signed webhook delivery and actual financial settlement have not been independently verified.</p>
     <p className="text-sm text-muted-foreground"><strong>Still blocked:</strong> verification of created Stripe Prices, customer Checkout, subscription entitlement activation, payment collection, atomic wallet funding/reservations, refunds, dispute handling, monthly invoice reconciliation, and verified signed event delivery. Financial events currently return a retryable error rather than being marked settled. No real customer charges authorized.</p>
   </section>
   <section className="border border-border p-5 space-y-3">
     <h2 className="text-xl font-semibold">Original 20-workstream coverage checklist</h2>
     <div className="grid gap-2 md:grid-cols-2">{original20.map((x,i)=><div className="flex gap-3 border-b border-border py-2 text-sm" key={x}><span className="w-7 shrink-0 font-mono text-muted-foreground">{String(i+1).padStart(2,'0')}</span><span>{x}</span></div>)}</div>
     <p className="text-xs text-muted-foreground">These items are a consolidated index of previous planning, not 20 individually certified completed milestones.</p>
   </section>
   <section className="border border-border bg-card p-5 space-y-3">
     <h2 className="text-xl font-semibold flex gap-2 items-center"><ShieldCheck size={18}/> Verified status versus outstanding work</h2>
     <p className="text-sm">Already present in Base44 source: organization-scoped CRM entities, Lead Vault, importer, prospect/client pipelines, some AI gateway plumbing, service identities, a screening event schema, manual and batch lead routing, follow-up tasks, and BOB/knowledge screens. Code and UI presence do not establish real provider connectivity, concurrency safety, or production readiness.</p>
     <p className="text-sm text-muted-foreground">Critical open dependencies: actual provider secret connectivity and test receipts; DNC/phone/email paid screening end-to-end; Stripe Checkout, verified webhook delivery, safe subscription settlement, atomic credit reservations and payments; Twilio number purchase, messaging compliance and webhooks; atomic lead routing; certified knowledge and fact-level lineage; encrypted external backups and tested restore; independent security and cross-tenant verification; commercial onboarding controls.</p>
   </section>
   <footer className="text-xs text-muted-foreground">Source of truth: this project's prior UnderWriterIQ planning and development discussions. Deliberately excludes the separate Gemini-authored Render/Supabase blueprint. <Link className="underline" to="/settings">Workspace settings</Link></footer>
 </div>;
}