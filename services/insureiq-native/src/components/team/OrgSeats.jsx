import Pill from '@/components/common/Pill';
import { Switch } from '@/components/ui/switch';

function SeatHolder({ seat }) {
  if (!seat) return <Pill tone="warm">Not created yet</Pill>;
  return seat.status === 'filled' ? (
    <Pill tone="good">{seat.holder_name || 'Filled'}</Pill>
  ) : (
    <Pill tone="warm">Open seat</Pill>
  );
}

export default function OrgSeats({
  orgSeats,
  primaryCount,
  isTeam,
  isAdmin,
  complianceAvailable,
  busy,
  onToggleCompliance,
}) {
  const superSeat = orgSeats.find((seat) => seat.seat_role === 'super_assistant');
  const complianceSeat = orgSeats.find((seat) => seat.seat_role === 'compliance');
  const superUnlocked = primaryCount > 3;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="border border-border bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Team-wide seat</p>
            <p className="display mt-1 text-2xl leading-none">Super assistant</p>
          </div>
          <SeatHolder seat={superSeat} />
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
          One shared assistant for the whole team: triage, handoffs and cover when a producer is out. Included
          automatically once a team carries four producer seats.
        </p>
        {!superUnlocked ? (
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
            Unlocks at 4 producer seats · {primaryCount} now
          </p>
        ) : (
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-success">Included</p>
        )}
      </div>

      <div className="border border-border bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Optional add-on</p>
            <p className="display mt-1 text-2xl leading-none">Compliance</p>
          </div>
          <SeatHolder seat={complianceSeat} />
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
          A dedicated oversight seat for training continuity, call review and new-agent sign-off. Available to
          teams of three or more producer seats.
        </p>
        {!isTeam ? (
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">Teams only</p>
        ) : !complianceAvailable ? (
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
            Unlocks at 3 producer seats · {primaryCount} now
          </p>
        ) : isAdmin ? (
          <label className="mt-4 flex items-center gap-3 text-[12px]">
            <Switch
              checked={Boolean(complianceSeat) || Boolean(orgSeats.some((s) => s.seat_role === 'compliance'))}
              disabled={busy}
              onCheckedChange={(value) => onToggleCompliance?.(value)}
            />
            <span className="text-muted-foreground">
              {busy ? 'Saving…' : 'Include the compliance seat in this plan'}
            </span>
          </label>
        ) : (
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
            An admin can switch this on
          </p>
        )}
      </div>
    </div>
  );
}