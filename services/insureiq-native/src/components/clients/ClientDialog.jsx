import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useWorkspace } from '@/lib/workspace';
import { logEvent } from '@/lib/audit';
import { money, shortDate } from '@/lib/display';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';

export default function ClientDialog({ client, onOpenChange, onChanged }) {
  const { agencyId, user } = useWorkspace();
  const [busy, setBusy] = useState(false);
  if (!client) return null;

  const togglePortal = async (enabled) => {
    setBusy(true);
    await base44.entities.Client.update(client.id, { portal_enabled: enabled });
    await logEvent({
      agencyId,
      user,
      entityType: 'Client',
      entityId: client.id,
      entityLabel: client.full_name,
      action: 'updated',
      field: 'portal_enabled',
      oldValue: String(Boolean(client.portal_enabled)),
      newValue: String(enabled),
      sourceType: 'agent_input',
      detail: enabled ? 'Client portal access enabled for this client' : 'Client portal access switched off',
    });
    setBusy(false);
    onChanged();
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl font-normal">{client.full_name}</DialogTitle>
          <DialogDescription>
            {client.email || 'no email'} · {client.phone || 'no phone'} · owner {client.owner_name || 'unassigned'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="flex items-baseline justify-between border-y border-border py-3">
            <div>
              <p className="eyebrow">Annual premium</p>
              <p className="display text-2xl leading-none">{money(client.annual_premium)}</p>
            </div>
            <div className="text-right">
              <p className="eyebrow">Next review</p>
              <p className="mt-1 text-[13px]">{shortDate(client.next_review_date)}</p>
            </div>
          </div>

          <div>
            <p className="rule-label mb-3">Policies held</p>
            <div className="space-y-2">
              {(client.policies || []).length ? (
                client.policies.map((p, index) => (
                  <div key={index} className="flex items-start justify-between gap-3 border border-border px-3 py-2">
                    <div>
                      <p className="text-[12.5px]">{p.carrier} · {p.product}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">{p.policy_number || 'no policy number'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[12px]">{money(p.annual_premium)}</p>
                      <p className="text-[10px] text-muted-foreground">{p.status}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[12.5px] text-muted-foreground">No policies recorded yet.</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border border-border px-3 py-3">
            <div>
              <p className="text-[13px]">Client portal access</p>
              <p className="text-[11.5px] text-muted-foreground">
                Grants this client sign-in to their own policies and documents once the portal ships.
              </p>
            </div>
            <Switch checked={Boolean(client.portal_enabled)} disabled={busy} onCheckedChange={togglePortal} />
          </div>

          {client.notes ? (
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">{client.notes}</p>
          ) : null}

          <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}