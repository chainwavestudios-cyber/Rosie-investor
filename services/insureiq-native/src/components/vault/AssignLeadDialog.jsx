import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AssignLeadDialog({ lead, members, onOpenChange, onAssign }) {
  const [memberId, setMemberId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const assign = async () => {
    const member = members.find((m) => m.id === memberId);
    if (!member) return;
    setBusy(true);
    setError('');
    try {
      await onAssign(lead, member);
      onOpenChange(false);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Could not assign this lead.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={Boolean(lead)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="display text-2xl font-normal">Assign {lead?.full_name}</DialogTitle>
          <DialogDescription>
            Assigning moves this lead out of the vault and into the pipeline as a prospect owned by the
            person you pick.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Select value={memberId} onValueChange={setMemberId}>
            <SelectTrigger>
              <SelectValue placeholder="Choose an eligible producer" />
            </SelectTrigger>
            <SelectContent>
              {members.filter((m) => ["admin", "manager", "agent"].includes(m.seat_role) && m.seat_type !== "assistant").map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.full_name || m.email} · {m.seat_role || 'agent'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {!members.length ? (
            <p className="text-[12px] text-muted-foreground">
              Only an agency admin can see the roster. Ask your admin to assign, or share the join code so
              teammates can join.
            </p>
          ) : null}

          {error ? <p role="alert" className="text-sm text-red-600">{error}</p> : null}
          <Button onClick={assign} disabled={!memberId || busy} className="w-full">
            {busy ? 'Assigning…' : 'Assign and create prospect'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}