import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Pill from '@/components/common/Pill';

export default function DevAllowance({ access, onSave, busy }) {
  const [form, setForm] = useState({ enabled: false, daily: '200', user: '50', expires: '' });

  useEffect(() => {
    const grant = access?.grant;
    setForm({
      enabled: Boolean(grant?.enabled),
      daily: String(grant?.daily_request_cap || 200),
      user: String(grant?.user_request_cap || 50),
      expires: grant?.expires_at ? String(grant.expires_at).slice(0, 10) : '',
    });
  }, [access]);

  return (
    <div className="border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[13px]">Development testing allowance</p>
          <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-muted-foreground">
            Master provider access without verified billing, for this organization only. Caps and an expiry are
            enforced server-side and every use is written to the usage ledger. Production subscription checks remain
            untouched.
          </p>
        </div>
        <Pill tone={access?.allowed ? 'good' : 'neutral'}>{access?.allowed ? 'Active' : 'Not active'}</Pill>
      </div>

      {!access?.allowed && access?.reason ? (
        <p className="mt-3 border-l-2 border-border pl-3 text-[11.5px] text-muted-foreground">{access.reason}</p>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label className="eyebrow">Daily cap</Label>
          <Input value={form.daily} onChange={(e) => setForm({ ...form, daily: e.target.value })} inputMode="numeric" />
        </div>
        <div className="space-y-1.5">
          <Label className="eyebrow">Per-user cap</Label>
          <Input value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })} inputMode="numeric" />
        </div>
        <div className="space-y-1.5">
          <Label className="eyebrow">Expires</Label>
          <Input type="date" value={form.expires} onChange={(e) => setForm({ ...form, expires: e.target.value })} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          disabled={busy}
          onClick={() =>
            onSave({
              enabled: true,
              daily_request_cap: Number(form.daily) || 200,
              user_request_cap: Number(form.user) || 50,
              expires_at: form.expires ? new Date(form.expires + 'T23:59:59Z').toISOString() : '',
            })
          }
        >
          {form.enabled ? 'Update allowance' : 'Grant allowance'}
        </Button>
        {form.enabled ? (
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => onSave({ enabled: false })}>
            Revoke
          </Button>
        ) : null}
      </div>
    </div>
  );
}