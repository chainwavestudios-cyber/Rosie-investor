import { useState } from 'react';
import { callFn } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Pill from '@/components/common/Pill';

export default function AskPanel({ prospects }) {
  const [question, setQuestion] = useState('');
  const [prospectId, setProspectId] = useState('');
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState('');

  const ask = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await callFn('bobAsk', { question, prospect_id: prospectId || undefined });
      setAnswer(res);
    } catch (err) {
      setError(err?.response?.data?.error || 'Bob could not answer that right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="eyebrow">Question</Label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={4}
            placeholder="What do I say when a client with COPD wants final expense?"
            className="w-full rounded-sm border border-input bg-card p-3 text-[13px] leading-relaxed outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="eyebrow">A prospect in focus (optional)</Label>
          <Select value={prospectId} onValueChange={setProspectId}>
            <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
            <SelectContent>
              {prospects.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button onClick={ask} disabled={busy || !question.trim()} className="w-full">
          {busy ? 'Thinking through the brain…' : 'Ask Bob'}
        </Button>
      </div>

      <div>
        {!answer ? (
          <div className="flex h-full min-h-[220px] flex-col justify-center border border-dashed border-border px-6 py-10">
            <p className="display text-2xl">Answers cite their source</p>
            <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">
              Bob answers only from your agency's brain — carrier sheets, uploaded documents, transcribed calls
              and what he learned from past calls. If the brain doesn't cover it, he says so.
            </p>
          </div>
        ) : (
          <div className="space-y-4 rise">
            <p className="text-[13.5px] leading-relaxed">{answer.answer}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {answer.covered === false ? <Pill tone="bad">not in the brain</Pill> : null}
              {(answer.sources || []).map((s) => (
                <Pill key={s.id} tone="good">{s.title.slice(0, 36)}</Pill>
              ))}
              {answer.sources?.length ? null : <span className="eyebrow">no sources used</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}