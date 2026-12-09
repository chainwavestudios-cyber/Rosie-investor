import { useState } from 'react';
import Pill from '@/components/common/Pill';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { callFn } from '@/lib/api';

const ROLE_OPTIONS = [
  { value: 'manager', label: 'Manager' },
  { value: 'agent', label: 'Agent' },
  { value: 'assistant', label: 'Assistant' },
  { value: 'admin', label: 'Admin' },
];

export default function SeatRoster({ seats, members, isAdmin, userId, extraRoles, onChanged }) {
  const [busy, setBusy] = useState('');

  const changeRole = async (memberId, role) => {
    setBusy(memberId);
    try {
      await callFn('setSeat', { member_id: memberId, seat_role: role });
      await onChanged?.();
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="divide-y divide-border border-y border-border">
      {seats.map((seat) => {
        const isAssistant = seat.seat_role === 'assistant';
        const member = members.find((m) => m.id === seat.holder_user_id);
        return (
          <div
            key={seat.id}
            className={
              isAssistant
                ? 'flex flex-wrap items-center justify-between gap-3 py-2.5 pl-6 pr-1'
                : 'flex flex-wrap items-center justify-between gap-3 py-3.5 pr-1'
            }
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className={isAssistant ? 'text-[12.5px] text-muted-foreground' : 'text-[13.5px]'}>
                  {seat.holder_name || seat.label}
                  {seat.holder_user_id === userId ? <span className="text-muted-foreground"> (you)</span> : null}
                </p>
                <Pill tone={seat.status === 'open' ? 'warm' : isAssistant ? 'cold' : 'neutral'}>
                  {seat.status === 'open' ? 'Open seat' : seat.seat_role.replace('_', ' ')}
                </Pill>
                {isAssistant ? <Pill tone="cold">Assistant · included</Pill> : null}
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {isAssistant
                  ? seat.paired_label
                    ? `Paired with ${seat.paired_label}`
                    : 'Support seat'
                  : seat.holder_email || 'Awaiting assignment'}
              </p>
            </div>

            {isAdmin && member && member.id !== userId ? (
              <Select
                value={member.seat_role || 'agent'}
                onValueChange={(value) => changeRole(member.id, value)}
                disabled={busy === member.id}
              >
                <SelectTrigger className="h-7 w-[142px] text-[11.5px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[...ROLE_OPTIONS, ...(extraRoles || [])].map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
          </div>
        );
      })}
      {seats.length === 0 ? <p className="py-6 text-[12.5px] text-muted-foreground">No seats yet.</p> : null}
    </div>
  );
}