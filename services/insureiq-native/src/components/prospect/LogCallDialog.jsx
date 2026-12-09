import { useState } from 'react';
import { callFn } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function LogCallDialog({ prospect, open, onOpenChange, onDone }) {
  const [transcript, setTranscript] = useState('');
  const [channel, setChannel] = useState('phone');
  const [duration, setDuration] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    setBusy(true);
    setError('');
    try {
      const result = await callFn('bobCoach', {
        prospect_id: prospect.id,
        transcript,
        channel,
        duration_minutes: Number(duration) || 0,
      });
      setTranscript('');
      setDuration('');
      onDone(result);
      onOpenChange(false);
    } catch (err) {
      setError(err?.response?.data?.error || 'Bob could not work with that transcript.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl font-normal">Coach a call with {prospect?.full_name}</DialogTitle>
          <DialogDescription>
            Paste the transcript. Bob scores the call, pulls out objections and buying signals, rebuilds the
            intent profile, and adds anything reusable to the brain.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="eyebrow">Channel</Label>
              <Select value={channel} onValueChange={setChannel}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="in_person">In person</SelectItem>
                  <SelectItem value="seminar">Seminar</SelectItem>
                  <SelectItem value="sms">Text thread</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="eyebrow">Minutes</Label>
              <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="24" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="eyebrow">Transcript</Label>
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={12}
              placeholder="Agent: …&#10;Prospect: …"
              className="w-full rounded-sm border border-input bg-card p-3 font-mono text-[11.5px] leading-relaxed outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button onClick={run} disabled={busy || transcript.trim().length < 60} className="w-full">
            {busy ? 'Bob is reading the call…' : 'Run Bob'}
          </Button>
          {transcript.trim().length > 0 && transcript.trim().length < 60 ? (
            <p className="text-center text-[11.5px] text-muted-foreground">A little more transcript needed.</p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}