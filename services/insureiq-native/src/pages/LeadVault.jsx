import { useCallback, useEffect, useState } from 'react';
import { Search, RefreshCw, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { callFn } from '@/lib/api';
import { useWorkspace } from '@/lib/workspace';
import { shortDate } from '@/lib/display';
import { Button } from '@/components/ui/button';
import Pill from '@/components/common/Pill';
import ImportLeadsDialog from '@/components/vault/ImportLeadsDialog';
import AssignLeadDialog from '@/components/vault/AssignLeadDialog';

const FILTERS = [
  { key: 'vault', label: 'In the vault' },
  { key: 'validated', label: 'Checked' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'all', label: 'Everything' },
];

const CHECK_TONE = { not_checked: 'neutral', clear: 'good', flagged: 'bad' };

export default function LeadVault() {
  const { agencyId, user, members, canManageLeads } = useWorkspace();
  const [leads, setLeads] = useState([]);
  const [counts, setCounts] = useState({});
  const [filter, setFilter] = useState('vault');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [importOpen, setImportOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState('');
  const [vaultServices, setVaultServices] = useState([]);
  const [routingMode, setRoutingMode] = useState('round_robin');
  const [routingProduct, setRoutingProduct] = useState('');
  const [routingState, setRoutingState] = useState('');
  const [routingCap, setRoutingCap] = useState('0');
  const [vaultBusy, setVaultBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const base = { agency_id: agencyId };
    const page = await base44.entities.Lead.filter(
      filter === 'all' ? base : { ...base, status: filter },
      { sort: '-created_date', limit: 100 }
    );
    setLeads(page.items || []);
    const [vault, validated, rejected, assigned] = await Promise.all([
      base44.entities.Lead.count({ ...base, status: 'vault' }),
      base44.entities.Lead.count({ ...base, status: 'validated' }),
      base44.entities.Lead.count({ ...base, status: 'rejected' }),
      base44.entities.Lead.count({ ...base, status: 'assigned' }),
    ]);
    setCounts({ vault, validated, rejected, assigned, all: vault + validated + rejected + assigned });
    setLoading(false);
  }, [agencyId, filter]);

  useEffect(() => {
    load();
  }, [load]);

  const loadServices = async () => {
    if (!canManageLeads) return;
    try { const r = await callFn('vaultServices', { action: 'list' }); setVaultServices(r.services || []); }
    catch { setVaultServices([]); }
  };
  useEffect(() => { loadServices(); }, [agencyId, canManageLeads]);
  const provisionService = async (service) => {
    setVaultBusy(true);
    try {
      const r = await callFn('vaultServices', { action: 'provision', service });
      setVaultServices(r.services || []);
      setNote(service.toUpperCase() + ' internal identity created. Paid screening stays disabled until the provider and billing are connected.');
    } catch (e) { setNote(e?.response?.data?.error || 'Could not provision service'); }
    finally { setVaultBusy(false); }
  };
  const distribute = async () => {
    if (!window.confirm('Distribute validated leads with explicitly reviewed DNC and litigation statuses? These statuses may be manually entered and are not independent screening.')) return;
    setVaultBusy(true);
    try {
      const r = await callFn('distributeInsuranceLeads', { mode: routingMode, limit: 20, product: routingProduct.trim(), state: routingState.trim().toUpperCase(), max_per_producer: Number(routingCap) || 0 });
      setNote(r.assigned ? r.assigned + ' leads assigned. ' + (r.skipped?.length || 0) + ' skipped. Confirm contact consent before outreach.' : r.message || 'No leads assigned; review license, product, screening receipts, and caps.');
      await load();
    } catch(e) { setNote(e?.response?.data?.error || 'Could not distribute leads'); }
    finally { setVaultBusy(false); }
  };

  const verifyEmail = async (lead) => {
    setVaultBusy(true); setNote('');
    try {
      const r = await callFn('screening', { action: 'email_verify', lead_id: lead.id, idempotency_key: 'email_verify:' + lead.id + ':' + crypto.randomUUID() });
      setNote('BounceVerify: ' + r.result + '. Receipt: ' + r.receipt_id + '.');
      await load();
    } catch (e) { setNote(e?.response?.data?.error || 'Email verification failed'); }
    finally { setVaultBusy(false); }
  };
  const runChecks = async () => {
    setRunning(true);
    setNote('');
    try {
      const result = await callFn('leadValidate', {});
      setNote(result.message || `${result.checked} leads checked.`);
      await load();
    } catch (error) {
      setNote(error?.response?.data?.error || 'The check run failed.');
    } finally {
      setRunning(false);
    }
  };

  const importRows = async (rows, meta) => {
    const payload = rows.slice(0, 400).map((r) => ({
      agency_id: agencyId,
      full_name: r.full_name,
      email: r.email,
      phone: r.phone,
      city: r.city,
      state: r.state,
      source: r.source || meta.source,
      source_detail: meta.fileName,
      status: 'vault',
      email_status: 'unchecked',
      phone_status: 'unchecked',
      dnc_status: 'not_checked',
      litigation_status: 'not_checked',
      raw: r,
    }));
    const created = await base44.entities.Lead.bulkCreate(payload);
    await base44.entities.AuditEvent.bulkCreate(
      (created || []).map((lead, index) => ({
        agency_id: agencyId,
        entity_type: 'Lead',
        entity_id: lead.id,
        entity_label: lead.full_name,
        action: 'created',
        source_type: 'csv_import',
        source_ref: meta.fileName,
        detail: `Imported row ${index + 1} from ${meta.fileName}`,
        actor_name: user?.full_name || user?.email,
        actor_id: user?.id,
      }))
    );
    setNote(`${(created || []).length} leads imported from ${meta.fileName}. Run the checks before assigning.`);
    await load();
  };

  const assign = async (lead, member) => {
    try {
      await callFn('assignLead', { lead_id: lead.id, member_id: member.id });
      setNote(`Assigned ${lead.full_name} to ${member.full_name || member.email}.`);
      await load();
    } catch (error) {
      const message = error?.response?.data?.error || error?.message || 'Assignment failed';
      setNote(message);
      throw error;
    }
  };


  const screenLead = async (lead, action) => {
    if (!window.confirm('Run an external provider lookup for ' + lead.full_name + '? Provider usage may incur costs.')) return;
    setVaultBusy(true); setNote('');
    try {
      const result = await callFn('screening', { action, lead_id: lead.id, idempotency_key: action + ':' + lead.id + ':' + crypto.randomUUID() });
      setNote((result.provider || 'Provider') + ' lookup: ' + (result.result || 'unknown') + '. Receipt ' + (result.receipt_id || 'pending') + '. Unknown and failed checks are not clearance.');
      await load();
    } catch (error) { setNote(error?.response?.data?.error || error?.message || 'Provider lookup failed'); }
    finally { setVaultBusy(false); }
  };

  const visible = leads.filter((l) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return [l.full_name, l.email, l.phone, l.source].join(' ').toLowerCase().includes(q);
  });

  return (
    <div className="rise space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Intake and routing</p>
          <h1 className="display mt-1.5 text-[40px] leading-none">Lead Vault</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Nothing in here has an owner. Check it, clear compliance, then assign it — assignment is what
            turns a lead into a prospect.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={runChecks} disabled={running}>
            <RefreshCw className={running ? 'mr-1.5 h-3.5 w-3.5 animate-spin' : 'mr-1.5 h-3.5 w-3.5'} strokeWidth={1.6} />
            {running ? 'Checking…' : 'Run checks'}
          </Button>
          <Button size="sm" onClick={() => setImportOpen(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.6} />
            Import leads
          </Button>
        </div>
      </header>

      {canManageLeads ? (
        <section className="border border-border bg-card p-4 space-y-4">
          <div>
            <p className="eyebrow">Vault service access</p>
            <h2 className="mt-1 text-lg">Optional screening and metering</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Internal service identities are separate for DNC, litigator, phone and email validation.
              Provisioning an identity does not activate a vendor lookup or charge credits.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
            {['dnc_litigator', 'phone_lookup', 'email_verify'].map((service) => {
              const entry = vaultServices.find((x) => x.service === service);
              return (
                <div key={service} className="border border-border p-3">
                  <p className="text-xs font-semibold uppercase">{service} validation</p>
                  <p className="mt-1 text-xs text-muted-foreground">{entry ? 'Identity provisioned · Paid lookup inactive' : 'Not provisioned'}</p>
                  {entry?.key_prefix ? <p className="mt-1 truncate font-mono text-[10px]">{entry.key_prefix}</p> : null}
                  {!entry ? <Button size="sm" variant="outline" className="mt-2" disabled={vaultBusy} onClick={() => provisionService(service)}>Provision key</Button> : null}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-3">
            <label className="text-xs font-medium" htmlFor="vault-route-mode">Team distribution</label>
            <select id="vault-route-mode" className="border border-border bg-card p-2 text-xs" value={routingMode} onChange={(event) => setRoutingMode(event.target.value)}>
              <option value="round_robin">Round robin</option>
              <option value="least_loaded">Least-loaded producer</option>
              <option value="solo">Account owner only</option>
            </select>
            <input aria-label="State license filter" value={routingState} onChange={e=>setRoutingState(e.target.value)} maxLength={2} placeholder="State (OH)" className="w-24 border border-border bg-card p-2 text-xs" />
            <input aria-label="Product specialization filter" value={routingProduct} onChange={e=>setRoutingProduct(e.target.value)} placeholder="Product (life)" className="w-32 border border-border bg-card p-2 text-xs" />
            <label className="text-xs">Max open prospects per producer <input aria-label="Producer assignment cap" type="number" min="0" max="500" value={routingCap} onChange={e=>setRoutingCap(e.target.value)} className="ml-1 w-16 border border-border bg-card p-2 text-xs" /></label>
            <Button size="sm" disabled={vaultBusy} onClick={distribute}>Distribute up to 20 eligible leads</Button>
          </div>
          <p className="text-xs text-muted-foreground">Insurance routing creates prospect records; unlike Fronter, it does not route into an AI dialer or debt-marketing pool. Manual DNC/litigator status is not equivalent to vendor clearance.</p>
        </section>
      ) : null}

      {note ? (
        <p className="border-l-2 border-signal bg-card px-3 py-2 text-[12.5px] leading-snug text-muted-foreground">
          {note}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={
                filter === f.key
                  ? 'rounded-sm bg-foreground px-2.5 py-1 text-[11.5px] text-background'
                  : 'rounded-sm px-2.5 py-1 text-[11.5px] text-muted-foreground hover:text-foreground'
              }
            >
              {f.label}
              <span className="ml-1.5 font-mono text-[9.5px] opacity-60">{counts[f.key] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 border border-border px-2 py-1">
          <Search className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.6} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the vault"
            className="w-40 bg-transparent text-[12px] outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-sm border border-border bg-card/40" />
      ) : visible.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border">
                {['Name', 'Contact', 'Origin', 'Checks', 'Status', ''].map((h) => (
                  <th key={h} className="pb-2 pr-4 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((lead) => (
                <tr key={lead.id} className="group align-top">
                  <td className="py-3 pr-4">
                    <p className="text-[13.5px]">{lead.full_name}</p>
                    <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
                      {lead.city || '—'}
                      {lead.state ? `, ${lead.state}` : ''}
                    </p>
                  </td>
                  <td className="py-3 pr-4 text-[12px] text-muted-foreground">
                    <p>{lead.email || 'no email'}</p>
                    {canManageLeads && lead.email ? (
                      <button className="mt-1 text-[10.5px] text-signal underline disabled:opacity-40"
                        disabled={vaultBusy || !vaultServices.some((x) => x.service === 'email' && x.enabled && x.billing_status === 'active')}
                        title="Direct provider lookup requires a verified service entitlement and server-side API key"
                        onClick={() => verifyEmail(lead)}>Verify via BounceVerify</button>
                    ) : null}
                    <p className="font-mono text-[11px]">{lead.phone || 'no phone'}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="text-[12px]">{lead.source || 'Unknown'}</p>
                    <p className="truncate text-[10.5px] text-muted-foreground">{lead.source_detail}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1">
                      <Pill tone={lead.email_status === 'valid' ? 'good' : lead.email_status === 'invalid' ? 'bad' : lead.email_status === 'risky' ? 'warm' : 'neutral'}>
                        email
                      </Pill>
                      <Pill tone={lead.phone_status === 'valid' ? 'good' : lead.phone_status === 'invalid' ? 'bad' : 'neutral'}>
                        phone
                      </Pill>
                      <span title="Screening result — cannot be changed through local syntax checks">
                        <Pill tone={CHECK_TONE[lead.dnc_status || 'not_checked']}>
                          dnc {(lead.dnc_status || 'not_checked').replace('_', ' ')}
                        </Pill>
                      </span>
                      <span title="Screening result — cannot be changed through local syntax checks">
                        <Pill tone={CHECK_TONE[lead.litigation_status || 'not_checked']}>
                          lit {(lead.litigation_status || 'not_checked').replace('_', ' ')}
                        </Pill>
                      </span>
                    </div>
                    {canManageLeads && lead.phone && <div className="mt-2 flex flex-wrap gap-2">
                      <button disabled={vaultBusy} className="text-[10px] underline disabled:opacity-40" onClick={() => screenLead(lead, 'dnc_litigator')}>Vendor DNC + litigator</button>
                      <button disabled={vaultBusy} className="text-[10px] underline disabled:opacity-40" onClick={() => screenLead(lead, 'phone_lookup')}>Twilio lookup</button>
                    </div>}
                    {lead.validation_notes ? (
                      <p className="mt-1 max-w-[240px] text-[10.5px] leading-snug text-muted-foreground">
                        {lead.validation_notes}
                      </p>
                    ) : null}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="text-[12px] capitalize">{lead.status}</p>
                    <p className="text-[10.5px] text-muted-foreground">
                      {lead.status === 'assigned' ? `${lead.assigned_to_name || 'assigned'} · ${shortDate(lead.assigned_at)}` : shortDate(lead.validated_at)}
                    </p>
                  </td>
                  <td className="py-3 text-right">
                    {canManageLeads && lead.status !== 'assigned' ? (
                      <button
                        onClick={() => setAssignTarget(lead)}
                        className="text-[11.5px] text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
                      >
                        Assign
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-border px-6 py-12">
          <p className="display text-2xl">The vault is empty</p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Import a list to start. Every row arrives unvalidated with its origin attached.
          </p>
        </div>
      )}

      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
        Email and phone checks are automated · DNC and litigation scrubs are manual until a scrub vendor is connected
      </p>

      <ImportLeadsDialog open={importOpen} onOpenChange={setImportOpen} onImported={importRows} />
      <AssignLeadDialog
        lead={assignTarget}
        members={members.filter((m) => m.seat_role !== 'assistant')}
        onOpenChange={(open) => !open && setAssignTarget(null)}
        onAssign={assign}
      />
    </div>
  );
}