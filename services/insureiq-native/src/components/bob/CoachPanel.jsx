import { useState } from 'react';
import { callFn } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Pill from '@/components/common/Pill';

export default function CoachPanel({ prospects }) {
  const [prospectId, setProspectId] = useState('');
  const [transcript, setTranscript] = useState('');
  const [duration, setDuration] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const run = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await callFn('bobCoach', {
        prospect_id: prospectId,
        transcript,
        channel: 'phone',
        duration_minutes: Number(duration) || 0,
      });
      setResult(res);
      setTranscript('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Bob could not read that transcript.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="eyebrow">Whose call</Label>
          <Select value={prospectId} onValueChange={setProspectId}>
            <SelectTrigger><SelectValue placeholder="Choose a prospect" /></SelectTrigger>
            <SelectContent>
              {prospects.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="eyebrow">Minutes on the call</Label>
          <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="24" className="w-32" />
        </div>

        <div className="space-y-1.5">
          <Label className="eyebrow">Transcript</Label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={14}
            placeholder={'Agent: …\nProspect: …'}
            className="w-full rounded-sm border border-input bg-card p-3 font-mono text-[11.5px] leading-relaxed outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button onClick={run} disabled={busy || !prospectId || transcript.trim().length < 60} className="w-full">
          {busy ? 'Bob is listening…' : 'Coach this call'}
        </Button>
      </div>

      <div>
        {!result ? (
          <div className="flex h-full min-h-[280px] flex-col justify-center border border-dashed border-border px-6 py-10">
            <p className="display text-2xl">Bob's read lands here</p>
            <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">
              A call score, the objections the prospect actually raised, what the agent should have said, and
              the next move. Anything reusable goes into the brain automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-5 rise">
            <div className="flex items-baseline gap-4 border-y border-border py-4">
              <p className="display text-5xl leading-none">{result.call.score}</p>
              <div>
                <p className="eyebrow">Call score</p>
                <p className="text-[13px] leading-snug">{result.call.headline}</p>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed">{result.call.summary}</p>

            <div>
              <p className="rule-label mb-2">What to change next time</p>
              <ul className="space-y-1.5">
                {(result.call.coaching || []).map((note, index) => (
                  <li key={index} className="text-[12.5px] leading-snug text-muted-foreground">— {note}</li>
                ))}
              </ul>
            </div>

            {(result.call.objections || []).length ? (
              <div>
                <p className="rule-label mb-2">Objections raised</p>
                <div className="space-y-2">
                  {result.call.objections.map((obj, index) => (
                    <div key={index} className="border-l-2 border-destructive/40 pl-2.5">
                      <p className="text-[12.5px]">{obj.label}</p>
                      {obj.quote ? <p className="text-[11.5px] italic text-muted-foreground">"{obj.quote}"</p> : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <p className="border-l-2 border-signal pl-2.5 text-[12.5px] leading-snug">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Next · </span>
              {result.call.next_best_action}
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="eyebrow">Profile depth {result.prospect?.profile_depth ?? 0}</span>
              {(result.learned || []).map((item) => (
                <Pill key={item.id} tone="good">learned · {item.title.slice(0, 34)}</Pill>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}