import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, Sparkles, UserCheck } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { callFn } from '@/lib/api';
import { useWorkspace } from '@/lib/workspace';
import { logEvent } from '@/lib/audit';
import { ACTION_LABELS, PROSPECT_STAGES, SOURCE_LABELS, heatTone, shortDate } from '@/lib/display';
import { Button } from '@/components/ui/button';
import Pill from '@/components/common/Pill';
import IntentPanel from '@/components/prospect/IntentPanel';
import CallTimeline from '@/components/prospect/CallTimeline';
import LogCallDialog from '@/components/prospect/LogCallDialog';
import ConvertClientDialog from '@/components/prospect/ConvertClientDialog';
import AgentContactWorkspace from '@/components/agent/AgentContactWorkspace';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ProspectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agencyId, user } = useWorkspace();
  const [prospect, setProspect] = useState(null);
  const [calls, setCalls] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [callOpen, setCallOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [nextAction, setNextAction] = useState('');
  const [flash, setFlash] = useState('');
  const [tasks, setTasks] = useState([]);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState('');
  const [taskBusy, setTaskBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const record = await base44.entities.Prospect.get(id);
      setProspect(record);
      setNextAction(record.next_action || '');
      const [callPage, auditPage] = await Promise.all([
        base44.entities.CallRecord.filter({ agency_id: agencyId, prospect_id: id }, { sort: '-call_date', limit: 20 }),
        base44.entities.AuditEvent.filter({ agency_id: agencyId, entity_id: id }, { sort: '-created_date', limit: 14 }),
      ]);
      setCalls(callPage.items || []);
      const taskPage = await base44.entities.CrmTask.filter({ agency_id: agencyId, entity_type: 'Prospect', entity_id: id }, { sort: '-created_date', limit: 80 });
      setTasks(taskPage.items || []);
      setEvents(auditPage.items || []);
    } catch (error) {
      setProspect(null);
    } finally {
      setLoading(false);
    }
  }, [agencyId, id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (loading || prospect) return;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [loading, prospect]);

  const createTask = async (event) => {
    event.preventDefault();
    if (!taskTitle.trim()) return;
    setTaskBusy(true);
    try {
      await base44.entities.CrmTask.create({
        agency_id: agencyId, entity_type: 'Prospect', entity_id: id,
        title: taskTitle.trim(), due_date: taskDue || '',
        assigned_to_id: prospect.owner_id || user?.id,
        assigned_to_name: prospect.owner_name || user?.full_name || user?.email,
        status: 'open', priority: 'normal', created_by_id: user?.id,
      });
      setTaskTitle(''); setTaskDue(''); await load();
    } catch (error) { setFlash(error?.message || 'Task could not be saved'); }
    finally { setTaskBusy(false); }
  };
  const toggleTask = async (task) => {
    try {
      await base44.entities.CrmTask.update(task.id, {
        status: task.status === 'done' ? 'open' : 'done',
        completed_at: task.status === 'done' ? '' : new Date().toISOString()
      });
      await load();
    } catch (error) { setFlash(error?.message || 'Task update failed'); }
  };

  const changeStage = async (stage) => {
    const previous = prospect.stage;
    setProspect({ ...prospect, stage });
    await base44.entities.Prospect.update(prospect.id, { stage });
    await logEvent({
      agencyId,
      user,
      entityType: 'Prospect',
      entityId: prospect.id,
      entityLabel: prospect.full_name,
      action: 'stage_changed',
      field: 'stage',
      oldValue: previous,
      newValue: stage,
      sourceType: 'agent_input',
      detail: `Stage set to ${stage} from the prospect record`,
    });
    load();
  };

  const saveNextAction = async () => {
    if (nextAction === (prospect.next_action || '')) return;
    await base44.entities.Prospect.update(prospect.id, { next_action: nextAction });
    await logEvent({
      agencyId,
      user,
      entityType: 'Prospect',
      entityId: prospect.id,
      entityLabel: prospect.full_name,
      action: 'updated',
      field: 'next_action',
      oldValue: prospect.next_action,
      newValue: nextAction,
      sourceType: 'agent_input',
      detail: 'Next step updated by the agent',
    });
    load();
  };

  const convert = async ({ policies, next_review_date }) => {
    const result = await callFn('convertProspect', { prospect_id: prospect.id, policies, next_review_date });
    navigate('/clients/' + result.client_id);
  };

  if (loading) return <div className="h-72 animate-pulse rounded-sm border border-border bg-card/40" />;

  if (!prospect) {
    return (
      <div className="border border-dashed border-border px-6 py-16">
        <p className="display text-3xl">Prospect not found</p>
        <Link to="/prospects" className="mt-3 inline-block text-[13px] text-muted-foreground underline underline-offset-4">
          Back to the pipeline
        </Link>
      </div>
    );
  }

  const converted = Boolean(prospect.converted_client_id);

  return (
    <div className="rise space-y-8">
      <AgentContactWorkspace record={prospect} kind="Prospect" onLogCall={() => setCallOpen(true)} onRecordChange={(updated) => {setProspect(updated);setNextAction(updated.next_action || "");}} />
      <Link to="/prospects" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} /> Pipeline
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={heatTone(prospect.heat)}>{prospect.heat}</Pill>
            <Pill>{prospect.stage}</Pill>
            {(prospect.tags || []).map((tag) => (
              <Pill key={tag}>{tag}</Pill>
            ))}
          </div>
          <h1 className="display mt-3 text-[40px] leading-none">{prospect.full_name}</h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">
            {prospect.headline || prospect.summary || 'No read on this prospect yet.'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <div className="text-right">
            <p className="eyebrow">Intent</p>
            <p className="display text-4xl leading-none">{prospect.intent_score || 0}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setCallOpen(true)}>
              <Phone className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.6} /> Log a call
            </Button>
            {converted ? (
              <Button size="sm" variant="outline" onClick={() => navigate('/clients')}>
                <UserCheck className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.6} /> Client
              </Button>
            ) : (
              <Button size="sm" onClick={() => setConvertOpen(true)}>
                <UserCheck className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.6} /> Convert
              </Button>
            )}
          </div>
        </div>
      </header>

      {flash ? (
        <p className="flex items-start gap-2 border-l-2 border-signal bg-card px-3 py-2 text-[12.5px] leading-snug">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" strokeWidth={1.6} />
          {flash}
        </p>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-5">
        <section className="space-y-6 lg:col-span-3">
          <IntentPanel prospect={prospect} />

          {(prospect.objections || []).length || (prospect.buying_signals || []).length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="rule-label mb-2.5">Objections</p>
                <div className="space-y-2">
                  {(prospect.objections || []).map((obj, index) => (
                    <div key={index} className="border-l-2 border-destructive/40 pl-2.5">
                      <p className="text-[12.5px]">{obj.label}</p>
                      {obj.quote ? (
                        <p className="mt-0.5 text-[11.5px] italic leading-snug text-muted-foreground">"{obj.quote}"</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="rule-label mb-2.5">Buying signals</p>
                <div className="space-y-1.5">
                  {(prospect.buying_signals || []).map((signal) => (
                    <p key={signal} className="text-[12.5px] leading-snug">— {signal}</p>
                  ))}
                  {!(prospect.buying_signals || []).length ? (
                    <p className="text-[12.5px] text-muted-foreground">None captured yet.</p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          <div>
            <p className="rule-label mb-3">Calls</p>
            <CallTimeline calls={calls} />
          </div>
        </section>

        <aside className="space-y-6 lg:col-span-2">
          <div className="border border-border bg-card p-4">
            <p className="eyebrow mb-2">Next step</p>
            <textarea
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
              onBlur={saveNextAction}
              rows={2}
              className="w-full resize-none bg-transparent text-[13px] leading-snug outline-none"
              placeholder="What happens next"
            />
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                Due {shortDate(prospect.next_action_date)}
              </span>
              <Select value={prospect.stage} onValueChange={changeStage}>
                <SelectTrigger className="h-7 w-[140px] border-none px-0 text-[11.5px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROSPECT_STAGES.map((s) => (
                    <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border border-border bg-card p-4">
            <p className="eyebrow mb-3">Follow-up tasks</p>
            <form onSubmit={createTask} className="space-y-2">
              <input aria-label="New task" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Add a follow-up task" maxLength={180}
                className="w-full border border-border bg-transparent px-2 py-2 text-xs" />
              <div className="flex items-center gap-2">
                <input type="date" aria-label="Task due date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)}
                  className="min-w-0 flex-1 border border-border bg-transparent px-2 py-1.5 text-xs" />
                <Button size="sm" type="submit" disabled={taskBusy || !taskTitle.trim()}>Add task</Button>
              </div>
            </form>
            <div className="mt-3 space-y-2">
              {tasks.map((task) => (
                <label key={task.id} className="flex items-start gap-2 border-t border-border pt-2 text-xs">
                  <input type="checkbox" checked={task.status === 'done'} onChange={() => toggleTask(task)} />
                  <span className={task.status === 'done' ? 'flex-1 text-muted-foreground line-through' : 'flex-1'}>
                    {task.title}
                    {task.due_date ? <small className="block text-muted-foreground">Due {shortDate(task.due_date)}</small> : null}
                  </span>
                </label>
              ))}
              {!tasks.length ? <p className="text-xs text-muted-foreground">No follow-up tasks yet.</p> : null}
            </div>
          </div>

          <div className="border border-border bg-card p-4">
            <p className="eyebrow mb-2">Contact</p>
            <p className="text-[12.5px]">{prospect.phone || 'no phone'}</p>
            <p className="text-[12.5px] text-muted-foreground">{prospect.email || 'no email'}</p>
            <p className="mt-2 text-[11.5px] text-muted-foreground">
              {[prospect.city, prospect.state].filter(Boolean).join(', ') || 'No location'}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Owner</p>
                <p className="text-[12px]">{prospect.owner_name || 'Unassigned'}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Origin</p>
                <p className="text-[12px]">{prospect.source || 'Unknown'}</p>
              </div>
            </div>
          </div>

          <div>
            <p className="rule-label mb-3">Provenance</p>
            <div className="space-y-3">
              {events.map((event) => (
                <div key={event.id} className="border-l border-border pl-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    {ACTION_LABELS[event.action] || event.action} · {SOURCE_LABELS[event.source_type] || event.source_type}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-snug">{event.detail}</p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    {event.actor_name} · {shortDate(event.created_date)}
                  </p>
                </div>
              ))}
              {!events.length ? <p className="text-[12px] text-muted-foreground">Nothing logged yet.</p> : null}
            </div>
          </div>
        </aside>
      </div>

      <LogCallDialog
        prospect={prospect}
        open={callOpen}
        onOpenChange={setCallOpen}
        onDone={async (result) => {
          setFlash(
            `${result.learned?.length ? `${result.learned.length} new brain entr${result.learned.length === 1 ? 'y' : 'ies'} learned. ` : ''}Profile rebuilt to depth ${result.prospect?.profile_depth ?? ''}.`
          );
          await load();
        }}
      />
      <ConvertClientDialog prospect={prospect} open={convertOpen} onOpenChange={setConvertOpen} onConvert={convert} />
    </div>
  );
}