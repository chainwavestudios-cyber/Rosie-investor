import React from "react";
import {Badge} from "@/components/ui/badge";
import {cn} from "@/lib/utils";

// Provider-backed state comes from the host app. A saved preference != a connection.
export const ROSIE_STATUS=Object.freeze({
 connected:{label:"Connected",style:"border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"},
 verified:{label:"Verified",style:"border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"},
 available:{label:"Setup available",style:"border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"},
 pending:{label:"Pending verification",style:"border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"},
 unknown:{label:"Verify in Integration Center",style:"border-border bg-muted/60 text-muted-foreground"},
 planned:{label:"Planned",style:"border-border bg-muted/60 text-muted-foreground"},
 inactive:{label:"Not active",style:"border-border bg-muted/60 text-muted-foreground"},
 unavailable:{label:"Unavailable",style:"border-border bg-muted/60 text-muted-foreground"},
 error:{label:"Attention required",style:"border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"}
});
export function RosieStatus({status="inactive",label,className}){
 const meta=ROSIE_STATUS[status]||ROSIE_STATUS.inactive;
 return <Badge data-testid="rosie-status" variant="outline" className={cn("inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium",meta.style,className)}>
  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"/>{label||meta.label}
 </Badge>;
}