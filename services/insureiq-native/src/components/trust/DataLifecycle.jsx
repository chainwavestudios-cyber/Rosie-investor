const STAGES=[
 {label:'Collected',body:'Manual entry and CSV lead imports keep their recorded origin. Provider imports, calls and messages require a separately connected native service.'},
 {label:'Checked',body:'Local email and phone format checks do not establish consent, DNC clearance or litigation clearance. Provider screening needs a verified receipt.'},
 {label:'Stored',body:'Operational CRM records are stored by the native server in the verified workspace. Recovered encrypted-vault content remains separate until an authorized migration is verified.'},
 {label:'Used by AI',body:'AI actions require a configured native provider and permission for the workspace. An unavailable provider returns an explicit error; the product does not invent a result.'},
 {label:'Traced',body:'Supported CRM writes record their source and server-resolved actor in the workspace audit trail.'},
 {label:'Retained and exported',body:'Retention and backup preferences describe requested policy. Automated deletion, external backups and restored legacy records must be separately configured and verified.'},
];
export default function DataLifecycle(){
 return <section><p className="rule-label mb-4">How data is collected and stored</p>
  <div className="border border-border bg-card">{STAGES.map((stage,index)=><div key={stage.label} className="flex flex-wrap items-start gap-4 border-b border-border px-5 py-4 last:border-b-0">
   <span className="w-6 shrink-0 font-mono text-[10px] text-muted-foreground">{String(index+1).padStart(2,'0')}</span>
   <span className="w-40 shrink-0 text-[12.5px]">{stage.label}</span>
   <span className="min-w-[220px] flex-1 text-xs leading-relaxed text-muted-foreground">{stage.body}</span>
  </div>)}</div>
 </section>;
}
