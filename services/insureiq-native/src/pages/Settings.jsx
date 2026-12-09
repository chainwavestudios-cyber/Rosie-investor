import { useEffect, useState } from 'react';
import { Copy, Check, KeyRound, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RosieIntegrationDirectory } from '@/components/rosie/RosieIntegrationDirectory';
import { base44 } from '@/api/base44Client';
import { callFn } from '@/lib/api';
import { useWorkspace } from '@/lib/workspace';
import { usePlatformOperator } from '@/lib/usePlatformOperator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Pill from '@/components/common/Pill';
import { TOOL_BY_KEY, INTEGRATION_GROUPS } from '@/lib/integrations';
import { ACCOUNT_KIND_LABEL, DOMAIN_ROOT, workspaceUrl } from '@/lib/subdomains';
import AiKeyVault from '@/components/settings/AiKeyVault';
import NativeDataProtection from '@/components/settings/NativeDataProtection';
import PhoneNumbers from '@/components/settings/PhoneNumbers';
import VoiceBrowserSetup from '@/components/settings/VoiceBrowserSetup';
import ExistingTwilioSetup from '@/components/settings/ExistingTwilioSetup';
import RecoveryControls from '@/components/settings/RecoveryControls';
import EvacuationPanel from '@/components/settings/EvacuationPanel';
import AppBackupPanel from '@/components/settings/AppBackupPanel';
import SecurityAuditPanel from '@/components/settings/SecurityAuditPanel';

const BACKUP_PROVIDERS = [
  { value: 'none', label: 'Not set up' },
  { value: 'sql', label: 'External SQL endpoint' },
  { value: 's3', label: 'S3-compatible bucket' },
  { value: 'backblaze', label: 'Backblaze B2' },
  { value: 'dropbox', label: 'Dropbox business folder' },
];

const COUNTERS = [
  { entity: 'Lead', label: 'Leads' },
  { entity: 'Prospect', label: 'Prospects' },
  { entity: 'Client', label: 'Clients' },
  { entity: 'CallRecord', label: 'Calls' },
  { entity: 'AuditEvent', label: 'Ledger events' },
];

export default function Settings() {
  const { agency, agencyId, isAdmin, isTeam, primarySeats, seats, reload, user } = useWorkspace();
  const {isPlatformOperator}=usePlatformOperator();
  const [form, setForm] = useState(null);
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [counts, setCounts] = useState(null);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [stack, setStack] = useState([]);
  const [stackMeeting, setStackMeeting] = useState('google_meet');
  const [addressCopied, setAddressCopied] = useState(false);
  const [phoneRefresh,setPhoneRefresh]=useState(0);

  useEffect(() => {
    if (!agency) return;
    setForm({
      retention_days: String(agency.retention_days || 2555),
      backup_provider: agency.backup_provider || 'none',
      backup_endpoint: agency.backup_endpoint || '',
      backup_time: agency.backup_time || '02:00',
    });
    setStack(agency.integrations || []);
    setStackMeeting(agency.meeting_tool || 'google_meet');
  }, [agency]);

  const runCheck = async () => {
    if (!agencyId) return;
    setChecking(true);
    const results = await Promise.all(
      COUNTERS.map((item) => base44.entities[item.entity].count({ agency_id: agencyId }).catch(() => null))
    );
    setCounts(
      COUNTERS.map((item, index) => ({ label: item.label, value: results[index] }))
    );
    setChecking(false);
  };

  useEffect(() => {
    runCheck();
  }, [agencyId]);

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      const hasBackup = form.backup_provider !== 'none' && form.backup_endpoint.trim();
      await base44.entities.Agency.update(agencyId, {
        retention_days: Number(form.retention_days) || 2555,
        backup_provider: form.backup_provider,
        backup_endpoint: form.backup_endpoint.trim(),
        backup_time: form.backup_time,
        backup_enabled: false,
        backup_status: hasBackup ? 'destinations_saved' : 'not_configured',
      });
      await reload();
      setStatus('Saved.');
    } catch (error) {
      setStatus(error?.response?.data?.error || 'That could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  const copyKey = async () => {
    await navigator.clipboard.writeText(agencyId || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const key = agencyId || '';
  const masked = `${'•'.repeat(20)}${key.slice(-4)}`;

  if (!form) {
    return <div className="h-56 animate-pulse rounded-sm border border-border bg-card/40" />;
  }

  return (
    <div className="rise space-y-9">
      <header>
        <p className="eyebrow">Workspace controls</p>
        <h1 className="display mt-1.5 text-[40px] leading-none">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Set retention preferences, plan an external backup destination, and review workspace access controls.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="border border-border bg-card p-5">
          <p className="eyebrow">Organisation</p>
          <p className="display mt-1 text-2xl leading-none">{agency?.name}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Pill tone={isTeam ? 'ink' : 'neutral'}>{isTeam ? 'Team workspace' : 'Individual workspace'}</Pill>
            <Pill>{primarySeats.length} producer seat{primarySeats.length === 1 ? '' : 's'}</Pill>
            <Pill>{seats.length} total seats</Pill>
          </div>

          <div className="mt-4 border-t border-border pt-3">
            <p className="eyebrow">Address</p>
            {agency?.subdomain ? (
              <div className="mt-1.5 flex items-center gap-2">
                <p className="min-w-0 flex-1 truncate font-mono text-[12px] tracking-[0.06em]">
                  {workspaceUrl(agency.subdomain).replace('https://', '')}
                </p>
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(workspaceUrl(agency.subdomain));
                    setAddressCopied(true);
                    setTimeout(() => setAddressCopied(false), 1600);
                  }}
                  className="flex h-7 w-8 items-center justify-center border border-border text-muted-foreground hover:text-foreground"
                  aria-label="Copy workspace address"
                >
                  {addressCopied ? <Check className="h-3 w-3" strokeWidth={1.8} /> : <Copy className="h-3 w-3" strokeWidth={1.8} />}
                </button>
              </div>
            ) : (
              <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                Main platform · no separate address
              </p>
            )}
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
              {ACCOUNT_KIND_LABEL[agency?.account_kind] || 'Agency or team'}
              {agency?.subdomain
                ? ` · this address is connected separately from the Domains page and serves only this workspace's records.`
                : ` · runs on the shared ${DOMAIN_ROOT} application.`}
            </p>
          </div>
          {!isTeam && isAdmin ? (
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await callFn('seatAdmin', { action: 'set_org_type', org_type: 'team' });
                    await reload();
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Switch to a team workspace
              </Button>
            </div>
          ) : null}
          <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
            Seats, assistants and the brain all follow from the workspace type. A team unlocks admin, manager and
            agent seats, each with its own assistant seat.
          </p>
        </div>

        <div className="border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Workspace identity</p>
              <p className="display mt-1 text-2xl leading-none">Workspace reference code</p>
            </div>
            <KeyRound className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
          </div>
          <div className="mt-4 flex items-center gap-2">
            <div className="min-w-0 flex-1 border border-border px-3 py-2">
              <p className="truncate font-mono text-[12px] tracking-[0.12em]">{reveal ? key || '—' : masked}</p>
            </div>
            <button
              onClick={() => setReveal((value) => !value)}
              className="h-[38px] border border-border px-2.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
            >
              {reveal ? 'Hide' : 'Reveal'}
            </button>
            <button
              onClick={copyKey}
              className="flex h-[38px] w-9 items-center justify-center border border-border text-muted-foreground hover:text-foreground"
              aria-label="Copy workspace reference"
            >
              {copied ? <Check className="h-3.5 w-3.5" strokeWidth={1.6} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />}
            </button>
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
            The verified Core workspace reference. It identifies this workspace and cannot authorize access or decrypt any record.
          </p>
        </div>
      </section>

      <section>
        <p className="rule-label mb-4">Data protection</p>
        <NativeDataProtection />
      </section>

      <section>
        <p className="rule-label mb-4">Agency recovery testing</p>
        <RecoveryControls isAdmin={isAdmin} />
        <div className="mt-4"><EvacuationPanel isAdmin={isAdmin} /></div>
        <div className="mt-4"><AppBackupPanel isAdmin={isAdmin} /></div>
        {isPlatformOperator&&<div className="mt-4"><SecurityAuditPanel/></div>}
      </section>

      <section>
        <p className="rule-label mb-4">Data and continuity</p>
        <form onSubmit={save} className="grid gap-5 border border-border bg-card p-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="eyebrow">Record retention</Label>
            <Select value={form.retention_days} onValueChange={(value) => setForm({ ...form, retention_days: value })} disabled={!isAdmin}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1095">3 years</SelectItem>
                <SelectItem value="1825">5 years</SelectItem>
                <SelectItem value="2555">7 years (recommended)</SelectItem>
                <SelectItem value="3650">10 years</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="eyebrow">Planned backup destination (not active)</Label>
            <Select value={form.backup_provider} onValueChange={(value) => setForm({ ...form, backup_provider: value })} disabled={!isAdmin}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BACKUP_PROVIDERS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {form.backup_provider !== 'none' ? (
            <>
              <div className="space-y-1.5">
                <Label className="eyebrow">Endpoint or bucket</Label>
                <Input
                  value={form.backup_endpoint}
                  onChange={(e) => setForm({ ...form, backup_endpoint: e.target.value })}
                  placeholder="backup.youragency.com/uw"
                  disabled={!isAdmin}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="eyebrow">Nightly at</Label>
                <Input
                  type="time"
                  value={form.backup_time}
                  onChange={(e) => setForm({ ...form, backup_time: e.target.value })}
                  disabled={!isAdmin}
                />
              </div>
            </>
          ) : null}

          <div className="md:col-span-2">
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">
              {agency?.backup_status === 'destinations_saved'
                ? 'Backup destination details saved. No automatic backup runs yet. Provider access, scheduled exports, encryption and restore testing must be configured before nightly backups become active.'
                : 'No active backups configured. The retention setting is a policy preference, not an active deletion schedule; data retention and deletion jobs need operational verification.'}
            </p>
            {isAdmin ? (
              <div className="mt-3 flex items-center gap-3">
                <Button type="submit" size="sm" disabled={busy}>
                  {busy ? 'Saving…' : 'Save'}
                </Button>
                {status ? <span className="text-[11.5px] text-muted-foreground">{status}</span> : null}
              </div>
            ) : (
              <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                Only an admin can change these
              </p>
            )}
          </div>
        </form>
      </section>

      <section>
        <p className="rule-label mb-4">AI keys and models</p>
        <AiKeyVault agencyId={agencyId} isAdmin={isAdmin} />
      </section>

      <section>
        <p className="rule-label mb-4">Communications · phone numbers</p>
        <ExistingTwilioSetup isAdmin={isAdmin} onUpdated={()=>setPhoneRefresh(v=>v+1)} />
        <PhoneNumbers key={'numbers-'+phoneRefresh} isAdmin={isAdmin} />
        <VoiceBrowserSetup key={'voice-'+phoneRefresh} isAdmin={isAdmin} />
      </section>

      <section>
        <p className="rule-label mb-4">Connections</p>
        <div className="rounded-lg border border-border bg-card p-4 sm:p-5" data-testid="uwi-connections-summary">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-2xl">
              <h2 className="text-sm font-semibold">Your selected service stack</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Meeting provider: <span className="text-foreground">{TOOL_BY_KEY[stackMeeting]?.label || 'Google Meet'}</span>.
                These are agency preferences, not proof of live connections. Provider authorization,
                testing and connection changes belong in Integration Center.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/integrations">Open Integration Center <ArrowUpRight size={14} className="ml-1.5" aria-hidden="true"/></Link>
            </Button>
          </div>
          {stack.length ? (
            <div className="mt-4">
              <RosieIntegrationDirectory
                readOnly
                title="Selected services"
                description="This Settings view cannot verify provider authorization; check Integration Center for actual status."
                items={stack.map(key => {
                  const tool=TOOL_BY_KEY[key];
                  const group=INTEGRATION_GROUPS.find(g => g.tools.some(t => t.key===key));
                  return {
                    key,
                    name:tool?.label || key,
                    category:group?.label || 'Other',
                    description:tool?.blurb || 'Verify connection state in Integration Center.',
                    status:'unknown',
                  };
                })}
              />
            </div>
          ) : (
            <p className="mt-4 rounded-md border border-dashed px-4 py-6 text-sm text-muted-foreground">
              No services selected. Use Integration Center to choose and authorize services.
            </p>
          )}
        </div>
      </section>

      <section>
        <p className="rule-label mb-4">Isolation check</p>
        <div className="border border-border bg-card p-5">
          <p className="max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
            These counts are read through your own credentials right now. Row rules bind every record to this
            workspace, so the same request from another workspace returns nothing at all.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4 border-y border-border py-4 sm:grid-cols-5">
            {(counts || COUNTERS.map((item) => ({ label: item.label, value: null }))).map((item) => (
              <div key={item.label}>
                <p className="eyebrow">{item.label}</p>
                <p className="display text-2xl leading-none">{item.value === null ? '—' : item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={runCheck} disabled={checking}>
              {checking ? 'Reading…' : 'Run the check again'}
            </Button>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
              Key {key ? key.slice(-6) : '—'} · workspace {agencyId?.slice(0, 8)}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}