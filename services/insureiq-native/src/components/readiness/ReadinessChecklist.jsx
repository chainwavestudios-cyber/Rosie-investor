import { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { callFn } from '@/lib/api';
import { useWorkspace } from '@/lib/workspace';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertTriangle, Clock, RefreshCw } from 'lucide-react';

const TONE = {
  ready: 'border-success/40 text-success',
  action: 'border-foreground/30 text-foreground',
  later: 'border-border text-muted-foreground',
};
const LABEL = { ready: 'Ready', action: 'Action needed', later: 'Not built yet' };
const ICON = { ready: CheckCircle2, action: AlertTriangle, later: Clock };

function Row({ item }) {
  const Icon = ICON[item.state];
  return (
    <div className="flex flex-wrap items-start gap-3 border-b border-border px-5 py-4 last:border-b-0">
      <div className="min-w-[180px] flex-1">
        <p className="text-[12.5px]">{item.title}</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{item.detail}</p>
      </div>
      <span className={`inline-flex shrink-0 items-center gap-1.5 border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${TONE[item.state]}`}>
        <Icon className="h-3 w-3" strokeWidth={2} />
        {LABEL[item.state]}
      </span>
    </div>
  );
}

export default function ReadinessChecklist({ onCounts }) {
  const { agency, agencyId, isAdmin, seats, members, primarySeats, reload } = useWorkspace();
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    const empty = { items: [] };
    const [identities, providers, orgSources, pending, certified, events, clients, portalClients] = await Promise.all([
      base44.entities.AiServiceIdentity.filter({ agency_id: agencyId }, { limit: 30 }).catch(() => empty),
      base44.entities.AiProviderSetting.filter({ agency_id: agencyId }, { limit: 10 }).catch(() => empty),
      base44.entities.KnowledgeSource.count({ agency_id: agencyId, scope: 'org' }).catch(() => null),
      base44.entities.KnowledgeSource.count({ agency_id: agencyId, status: 'pending_review' }).catch(() => null),
      base44.entities.KnowledgeSource.count({ agency_id: 'underwriteriq_master', scope: 'certified' }).catch(() => null),
      base44.entities.AuditEvent.count({ agency_id: agencyId }).catch(() => null),
      base44.entities.Client.count({ agency_id: agencyId }).catch(() => null),
      base44.entities.Client.count({ agency_id: agencyId, portal_enabled: true }).catch(() => null),
    ]);
    setData({
      identities: identities.items || [],
      providers: providers.items || [],
      orgSources,
      pending,
      certified,
      events,
      clients,
      portalClients,
    });
  }, [agencyId]);

  useEffect(() => {
    load();
  }, [load]);

  const reconcile = async () => {
    setBusy(true);
    setNote('');
    try {
      const result = await callFn('aiControl', { action: 'ensure' });
      setNote(result?.created ? `Issued ${result.created} missing records.` : 'Everything was already in place.');
      await load();
      await reload();
    } catch (error) {
      setNote(error?.response?.data?.error || 'That could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  const filledSeats = primarySeats.filter((seat) => seat.status === 'filled').length;
  const enabledIdentities = (data?.identities || []).filter((row) => row.enabled && !row.revoked_at).length;
  const liveProvider = (data?.providers || []).find((row) => row.enabled && row.connection_status === 'configured');

  const items = data
    ? [
        {
          title: 'Core workspace access',
          state: agency?.id ? 'ready' : 'action',
          detail: agency?.id
            ? 'Operational CRM uses the verified Core workspace. Legacy encrypted-vault migration remains separate.'
            : 'Verify your organization and seat with Rosie Core.',
        },
        {
          title: 'Seats and people',
          state: filledSeats > 0 ? 'ready' : 'action',
          detail: `${filledSeats} of ${primarySeats.length} producer seats filled · ${members.length} people on the workspace · ${seats.filter((s) => s.status === 'open').length} open.`,
        },
        {
          title: 'AI service identities',
          state: enabledIdentities >= 11 ? 'ready' : 'action',
          detail: `${enabledIdentities} of 11 workspace identities enabled. Each call is bound to one, so usage can be attributed per workspace.`,
        },
        {
          title: 'Live text provider',
          state: liveProvider ? 'ready' : 'action',
          detail: liveProvider
            ? `${liveProvider.provider} enabled on ${liveProvider.model}, master credential configured.`
            : 'No provider is both enabled and configured. Set the master credential for Anthropic, OpenAI or Gemini, then enable it.',
        },
        {
          title: 'Organisation brain',
          state: (data.orgSources || 0) > 0 ? 'ready' : 'action',
          detail: `${data.orgSources || 0} organisation sources · ${data.certified || 0} certified entries shared · ${data.pending || 0} awaiting review before Bob treats them as fact.`,
        },
        {
          title: 'Provenance ledger',
          state: (data.events || 0) > 0 ? 'ready' : 'action',
          detail: `${data.events || 0} recorded events. Every inference, assignment and stage change appends with its source.`,
        },
        {
          title: 'Retention policy',
          state: agency?.retention_days ? 'ready' : 'action',
          detail: `Records kept ${Math.round((agency?.retention_days || 0) / 365)} years. This is a policy preference; the deletion job is not automated.`,
        },
        {
          title: 'Connected tools',
          state: 'action',
          detail: `${(agency?.integrations || []).length} tools selected, 0 authorised. Selecting a tool records intent; the connection itself needs the provider's consent screen.`,
        },
        {
          title: 'Client portal',
          state: 'later',
          detail: `${data.portalClients || 0} of ${data.clients || 0} clients have portal access enabled. The client-facing sign-in, document view and booking flow are not built.`,
        },
        {
          title: 'Automated backups',
          state: 'later',
          detail: 'A destination can be named, but no export job runs. Nightly backup and a tested restore are outstanding.',
        },
        {
          title: 'Credit accounting',
          state: 'later',
          detail: 'Usage is metered with verified tokens; provider costs are recorded as unavailable. Pricing, atomic balance reservation and collection are not built, so nothing is billed.',
        },
      ]
    : [];

  useEffect(() => {
    if (!onCounts || !data) return;
    onCounts({
      ready: items.filter((item) => item.state === 'ready').length,
      action: items.filter((item) => item.state === 'action').length,
      later: items.filter((item) => item.state === 'later').length,
    });
  }, [data, agency]);

  return (
    <div className="border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <p className="eyebrow">Launch gate</p>
        <div className="flex items-center gap-2">
          {note ? <span className="text-[11px] text-muted-foreground">{note}</span> : null}
          <Button size="sm" variant="outline" onClick={() => { load(); reload(); }} disabled={busy}>
            <RefreshCw className="h-3 w-3" strokeWidth={2} /> Re-read
          </Button>
          {isAdmin ? (
            <Button size="sm" variant="outline" onClick={reconcile} disabled={busy}>
              {busy ? 'Reconciling…' : 'Run one-time reconciliation'}
            </Button>
          ) : null}
        </div>
      </div>
      {data ? items.map((item) => <Row key={item.title} item={item} />) : <p className="px-5 py-6 text-[12px] text-muted-foreground">Reading workspace state…</p>}
    </div>
  );
}