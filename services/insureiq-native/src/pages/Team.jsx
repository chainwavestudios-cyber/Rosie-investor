import { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { callFn } from '@/lib/api';
import { useWorkspace } from '@/lib/workspace';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SeatRoster from '@/components/team/SeatRoster';
import OrgSeats from '@/components/team/OrgSeats';

export default function Team() {
  const {
    agency,
    agencyId,
    members,
    seats,
    isAdmin,
    user,
    primarySeats,
    orgSeats,
    isTeam,
    complianceAvailable,
    superAssistantUnlocked,
    reload,
  } = useWorkspace();

  const [copied, setCopied] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    if (!isAdmin || synced) return;
    setSynced(true);
    callFn('seatAdmin', { action: 'sync' })
      .then(() => reload())
      .catch(() => {});
  }, [isAdmin, synced, reload]);

  const copyCode = async () => {
    await navigator.clipboard.writeText(agency?.join_code || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const invite = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      const result = await callFn('agencyInvitations',{action:'create',email:inviteEmail});
      setStatus(`Invitation for ${result.email}: ${result.code} (expires ${new Date(result.expires_at).toLocaleDateString()}). Share this code securely with the recipient. They must register using the same email address.`);
      setInviteEmail('');
    } catch (error) {
      setStatus(error?.response?.data?.error || 'That invite could not be sent.');
    } finally {
      setBusy(false);
    }
  };

  const toggleCompliance = async (enabled) => {
    setBusy(true);
    try {
      await callFn('seatAdmin', { action: 'toggle_compliance', enabled });
      await reload();
    } catch (error) {
      setStatus(error?.response?.data?.error || 'That change could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  const extraRoles = [];
  if (superAssistantUnlocked) extraRoles.push({ value: 'super_assistant', label: 'Super assistant' });
  if (complianceAvailable && orgSeats.some((seat) => seat.seat_role === 'compliance')) {
    extraRoles.push({ value: 'compliance', label: 'Compliance' });
  }

  return (
    <div className="rise space-y-8">
      <header>
        <p className="eyebrow">Seats and access</p>
        <h1 className="display mt-1.5 text-[40px] leading-none">Team</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {isTeam
            ? 'Admin, manager and agent seats each arrive with their own assistant seat. Past four producer seats the team also carries one super assistant, and the compliance seat is available as an add-on from three.'
            : 'An individual workspace: your own admin seat and the assistant seat that comes with it. Switch to a team workspace when you add producers.'}
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-border bg-card p-5">
          <p className="eyebrow">Workspace</p>
          <p className="display mt-1 text-2xl leading-none">{agency?.name}</p>
          <p className="mt-1.5 text-[12px] text-muted-foreground">
            {[agency?.city, agency?.state].filter(Boolean).join(', ') || 'No location set'} · {isTeam ? 'Team' : 'Individual'} ·{' '}
            {primarySeats.length} producer seat{primarySeats.length === 1 ? '' : 's'}
          </p>
          <div className="mt-4 flex items-center gap-2">
            <div className="flex-1 border border-border px-3 py-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Legacy join code (not sufficient for access)</p>
              <p className="font-mono text-lg tracking-[0.22em]">{agency?.join_code || '—'}</p>
            </div>
            <button
              onClick={copyCode}
              className="flex h-[54px] w-11 items-center justify-center border border-border text-muted-foreground hover:text-foreground"
              aria-label="Copy join code"
            >
              {copied ? <Check className="h-4 w-4" strokeWidth={1.6} /> : <Copy className="h-4 w-4" strokeWidth={1.6} />}
            </button>
          </div>
        </div>

        <div className="border border-border bg-card p-5">
          <p className="eyebrow">Invite a teammate</p>
          {isAdmin ? (
            <form onSubmit={invite} className="mt-3 space-y-3">
              <div className="space-y-1.5">
                <Label className="eyebrow">Work email</Label>
                <Input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="name@agency.com" required />
              </div>
              <Button type="submit" size="sm" disabled={busy}>
                {busy ? 'Sending…' : 'Send invite'}
              </Button>
              {status ? <p className="text-[12px] leading-snug text-muted-foreground">{status}</p> : null}
            </form>
          ) : (
            <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
              Only an agency admin can invite people. Share the join code with teammates who already have an
              account.
            </p>
          )}
        </div>
      </div>

      <div>
        <p className="rule-label mb-4">Producer seats and their assistants</p>
        <SeatRoster
          seats={seats.filter((seat) => seat.seat_type !== 'org')}
          members={members}
          isAdmin={isAdmin}
          userId={user?.id}
          extraRoles={extraRoles}
          onChanged={reload}
        />
      </div>

      <div>
        <p className="rule-label mb-4">Team-wide seats</p>
        <OrgSeats
          orgSeats={orgSeats}
          primaryCount={primarySeats.length}
          isTeam={isTeam}
          isAdmin={isAdmin}
          complianceAvailable={complianceAvailable}
          busy={busy}
          onToggleCompliance={toggleCompliance}
        />
      </div>

      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
        Workspace {agencyId?.slice(0, 8)} · every seat, every record bound to this agency
      </p>
    </div>
  );
}