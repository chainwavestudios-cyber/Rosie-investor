import React,{useMemo,useState} from "react";
import {Plug,Search,Settings2} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Card} from "@/components/ui/card";
import {cn} from "@/lib/utils";
import {RosieStatus} from "./RosieStatus.jsx";

/** Display only: provider status, authorization and actions are supplied by the product owner.
 * items: {key,name,category,description,status,selected,modules[]}.
 */
export function RosieIntegrationDirectory({items=[],onConfigure,onToggle,allowConfigure=false,readOnly=false,title="Integration Center",description="Connect services to your workflows",className}){
 const [search,setSearch]=useState("");
 const [category,setCategory]=useState("All");
 const groups=useMemo(()=>["All",...new Set(items.map(x=>x.category||"Other"))],[items]);
 const visible=useMemo(()=>items.filter(x=>(category==="All"||x.category===category)&&[x.name,x.description,x.category,...(x.modules||[])].join(" ").toLowerCase().includes(search.trim().toLowerCase())).sort((a,b)=>String(a.category||"").localeCompare(String(b.category||""))||String(a.name).localeCompare(String(b.name))),[items,category,search]);
 return <section className={cn("min-w-0 space-y-4",className)} data-testid="rosie-integration-directory">
  <header className="space-y-1"><h2 className="text-lg font-semibold tracking-tight">{title}</h2><p className="text-sm text-muted-foreground">{description}</p></header>
  <div className="flex flex-wrap items-end gap-3">
   <label className="min-w-44 flex-1 space-y-1.5"><span className="text-xs font-medium text-muted-foreground">Search providers</span>
    <span className="relative block"><Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"/><Input aria-label="Search providers" className="h-9 pl-9" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, category, workflow…"/></span></label>
   <label className="space-y-1.5"><span className="block text-xs font-medium text-muted-foreground">Category</span>
    <select aria-label="Integration category" className="h-9 max-w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" value={category} onChange={e=>setCategory(e.target.value)}>{groups.map(g=><option key={g} value={g}>{g}</option>)}</select>
   </label>
  </div>
  <p className="text-xs text-muted-foreground" aria-live="polite">{visible.length} of {items.length} services shown. Selecting a service does not connect an external account.</p>
  <div className="grid min-w-0 gap-2" role="list" aria-label="Available integrations">
   {visible.map(item=><Card key={item.key} data-testid="rosie-integration-row" role="listitem" className="min-w-0 rounded-lg p-3 shadow-none">
    <div className="flex min-w-0 flex-wrap items-center gap-3 sm:flex-nowrap">
     <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"><Plug aria-hidden="true" className="h-4 w-4"/></span>
     <div className="min-w-0 flex-1 basis-44 space-y-1">
      <div className="flex flex-wrap items-center gap-2"><strong className="break-words text-sm font-semibold">{item.name}</strong><RosieStatus status={item.status||"planned"}/></div>
      <p className="line-clamp-2 text-xs text-muted-foreground">{item.description}</p>
      <p className="text-[11px] text-muted-foreground">{item.category||"Other"}{item.modules?.length?" · "+item.modules.join(", "):""}</p>
     </div>
     {onToggle&&!readOnly&&<label className="flex shrink-0 items-center gap-1.5 text-xs"><input type="checkbox" className="h-4 w-4 accent-primary" aria-label={"Include "+item.name+" in setup plan"} checked={!!item.selected} onChange={e=>onToggle(item.key,e.target.checked)}/><span>Plan</span></label>}
     {allowConfigure&&onConfigure&&["connected","verified","available","pending","error"].includes(item.status)&&<Button type="button" variant="outline" size="sm" className="shrink-0" onClick={()=>onConfigure(item.key)}><Settings2 aria-hidden="true" className="mr-1.5 h-4 w-4"/>Configure<span className="sr-only"> {item.name}</span></Button>}
    </div>
   </Card>)}
  </div>
  {!visible.length&&<p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No services match the current filters.</p>}
 </section>;
}