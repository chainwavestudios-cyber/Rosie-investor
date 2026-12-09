import { useState } from 'react';
import { Button } from '@/components/ui/button';
import Pill from '@/components/common/Pill';

const money = (cents) => '$' + ((Number(cents) || 0) / 100).toFixed(2);

const STATUS_TONE = { active: 'good', provisioning: 'warm', release_pending: 'warm', released: 'neutral', failed: 'bad' };

export default function PhoneNumberRow({ number, onRelease, onCheckRouting, busy }) {
  const [confirming, setConfirming] = useState(false);
  const active = ['active', 'provisioning'].includes(number.status);

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-[13px] tracking-[0.04em]">{number.e164}</p>
          <p className="text-[11px] text-muted-foreground">
            {number.number_type === 'toll_free' ? 'Toll-free' : 'Local'} · {number.number_origin==='existing_import'||number.number_origin==='customer_purchase'?'Billed by your Twilio account':money(number.monthly_retail_cents)+'/month'} ·{' '}
            messaging {number.messaging_status.replace('_', ' ')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Pill tone={STATUS_TONE[number.status] || 'neutral'}>{number.status.replace('_', ' ')}</Pill>
          {active ? (
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirming((v) => !v)}>
              {confirming ? 'Cancel' : number.number_origin==='existing_import'?'Detach':'Release'}
            </Button>
          ) : null}
        </div>
      </div>

      {number.provisioning_error ? (
        <p className="mt-2 text-[11px] text-destructive">{number.provisioning_error}</p>
      ) : null}

      {number.number_origin==='existing_import'&&number.voice_routing==='insureiq_browser'&&onCheckRouting&&<button type="button" disabled={busy} onClick={()=>onCheckRouting(number.id)} className="text-[11px] underline mt-2">Check Twilio routing before detaching</button>}
      {confirming ? (
        <div className="mt-3 border border-destructive/40 bg-destructive/5 px-3 py-2">
          <p className="text-[11px] leading-relaxed">
            {number.number_origin==='existing_import'?`Detaching ${number.e164} only removes it from InsureIQ; the number stays in your Twilio account and Twilio billing continues. Restore the original incoming voice route in Twilio first.`:`Releasing ${number.e164} permanently returns it to Twilio. Calls and messages stop, and carrier billing ends only after confirmation.`}
          </p>
          <Button
            size="sm"
            variant="destructive"
            className="mt-2"
            disabled={busy}
            onClick={() => {
              setConfirming(false);
              onRelease(number.id);
            }}
          >
            {number.number_origin==='existing_import'?'Detach only — keep Twilio number':'Release permanently'}
          </Button>
        </div>
      ) : null}
    </li>
  );
}