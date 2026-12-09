import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { callFn } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PhoneNumberRow from '@/components/settings/PhoneNumberRow';
import { useWorkspace } from '@/lib/workspace';

const money = (cents) => '$' + ((Number(cents) || 0) / 100).toFixed(2);

export default function PhoneNumbers({ isAdmin }) {
  const { agency }=useWorkspace();
  const [state, setState] = useState(null);
  const [filters, setFilters] = useState({ country: 'US', number_type: 'local', area_code: '' });
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      setState(await callFn('twilioComms', { action: 'list' }));
    } catch (e) {
      setError(e?.response?.data?.error || 'Phone numbers could not be loaded.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(()=>{if(agency?.phone_setup_requested){setFilters(old=>({...old,number_type:agency.requested_number_type||'local',area_code:agency.requested_area_code||''}));}},[agency?.id,agency?.requested_number_type,agency?.requested_area_code]);

  const run = async (payload, successMessage) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await callFn('twilioComms', payload);
      if (successMessage) setNotice(successMessage);
      await load();
      return result;
    } catch (e) {
      const body = e?.response?.data;
      if (body?.requires_confirmation) setNotice(body.warning);
      else setError(body?.error || 'That request failed.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const search = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    setPending(null);
    try {
      const result = await callFn('twilioComms', { action: 'search', ...filters });
      setResults(result.available || []);
      setSearched(true);
    } catch (e) {
      setResults([]);
      setSearched(true);
      setError(e?.response?.data?.error || 'Number search failed.');
    } finally {
      setBusy(false);
    }
  };

  const buy = async () => {
    if (!pending) return;
    const chosen = pending;
    setPending(null);
    await run(
      { action: 'purchase', phone_number: chosen.phone_number, number_type: chosen.number_type, idempotency_key: crypto.randomUUID() },
      `${chosen.phone_number} is provisioned. Messaging stays unavailable until carrier registration completes.`
    );
  };

  const provision = () => run({ action: 'provision_subaccount' }, 'Agency Twilio subaccount is active. Numbers purchased here will belong to this subaccount.');
  const quota = state?.quota;

  return (
    <div className="space-y-5">
      <div className="border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[13px]">Buy a number</p>
            <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-muted-foreground">
              Search Twilio inventory using your organization's selected account. With an InsureIQ-managed account, platform number pricing applies; with an existing customer-owned Twilio account, Twilio bills you directly. US numbers only until regulatory bundles are approved.
            </p>
          </div>
          {quota ? (
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {quota.used} / {quota.max} numbers
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-border p-3">
          <div>
            <p className="text-xs font-medium">{state?.connection_mode==='existing'?'Existing customer-owned Twilio account':'Dedicated InsureIQ-managed Twilio subaccount'}</p>
            <p className="text-[11px] text-muted-foreground">{state?.twilio_subaccount?.configured ? (state?.connection_mode==='existing'?'Connected — numbers remain in your own Twilio account; you can import existing numbers above.':'Configured — purchased numbers belong to your dedicated InsureIQ subaccount.') : 'Not configured — select and connect an account above before purchasing numbers.'}</p>
          </div>
          {isAdmin && state?.connection_mode!=='existing' && !state?.twilio_subaccount?.configured && <Button variant="outline" size="sm" disabled={busy} onClick={provision}>Create agency subaccount</Button>}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label className="eyebrow">Type</Label>
            <Select value={filters.number_type} onValueChange={(v) => setFilters({ ...filters, number_type: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="local">Local</SelectItem>
                <SelectItem value="toll_free">Toll-free</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="eyebrow">Area code</Label>
            <Input
              value={filters.area_code}
              onChange={(e) => setFilters({ ...filters, area_code: e.target.value.replace(/\D/g, '').slice(0, 3) })}
              placeholder="305"
              inputMode="numeric"
              disabled={filters.number_type === 'toll_free'}
            />
          </div>
          <div className="flex items-end">
            <Button size="sm" onClick={search} disabled={busy||!state?.twilio_subaccount?.configured} className="w-full">
              <Search className="h-3.5 w-3.5" strokeWidth={1.8} />
              {busy ? 'Searching…' : 'Search inventory'}
            </Button>
          </div>
        </div>

        {error ? <p className="mt-3 text-[11.5px] text-destructive">{error}</p> : null}
        {notice ? <p className="mt-3 text-[11.5px] text-muted-foreground">{notice}</p> : null}

        {pending ? (
          <div className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2.5">
            <p className="text-[11.5px] leading-relaxed">
              {state?.connection_mode==='existing'?`Purchase ${pending.phone_number} directly through your connected Twilio account? Twilio will charge your account at your applicable rates. This is a real purchase, not an import.`:`Provision ${pending.phone_number} for ${money(pending.monthly_retail_cents)}/month on your InsureIQ-managed subaccount? This is a real purchase.`}
            </p>
            <div className="mt-2 flex gap-2">
              <Button size="sm" onClick={buy} disabled={busy}>
                Confirm purchase
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPending(null)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        {searched ? (
          results.length ? (
            <ul className="mt-4 divide-y divide-border border border-border">
              {results.map((number) => (
                <li key={number.phone_number} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                  <div>
                    <p className="font-mono text-[12.5px]">{number.phone_number}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {[number.locality, number.region].filter(Boolean).join(', ') || 'United States'} ·{' '}
                      {state?.connection_mode==='existing'?'Billed by your Twilio account':money(number.monthly_retail_cents)+'/month'} ·{' '}
                      {number.capabilities?.voice ? 'voice' : 'no voice'}
                      {number.capabilities?.sms ? ' · SMS' : ''}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy || !isAdmin}
                    onClick={() => setPending({ ...number, number_type: filters.number_type })}
                  >
                    {isAdmin ? 'Buy' : 'Admin only'}
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[11.5px] text-muted-foreground">
              Twilio returned no numbers for that search. Try a different area code or toll-free.
            </p>
          )
        ) : null}
      </div>

      <div className="border border-border bg-card">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-[13px]">Numbers on this workspace</p>
          {state?.connection_mode!=='existing'&&state?.credentials_configured === false ? (
            <p className="text-[11px] text-destructive">Twilio master credentials are not configured</p>
          ) : null}
        </div>
        {state?.numbers?.length ? (
          <ul className="divide-y divide-border border-t border-border">
            {state.numbers.map((number) => (
              <PhoneNumberRow
                key={number.id}
                number={number}
                busy={busy}
                onRelease={(id) => run({ action: 'release', number_id: id, confirm: true }, number.number_origin==='existing_import'?'Number detached from InsureIQ. It remains owned and billed in Twilio.':'Number released from Twilio.')}
                onCheckRouting={async id=>{setBusy(true);setError('');try{const v=await callFn('existingTwilio',{action:'checkRouting',number_id:id});setNotice(v.note);await load()}catch(e){setError(e?.response?.data?.error||e?.message||'Could not check voice routing')}finally{setBusy(false)}}}
              />
            ))}
          </ul>
        ) : (
          <p className="border-t border-border px-4 py-4 text-[12px] text-muted-foreground">
            No phone numbers linked yet. Existing-account owners can import their existing numbers above; new numbers require a confirmed purchase. Messaging registration (A2P 10DLC for local numbers, toll-free verification)
            starts after a number is provisioned.
          </p>
        )}
      </div>
    </div>
  );
}