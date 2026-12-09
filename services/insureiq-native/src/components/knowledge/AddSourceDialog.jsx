import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { callFn } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const KINDS = [
  { key: 'website', label: 'Website' },
  { key: 'document', label: 'Document' },
  { key: 'audio', label: 'Call recording' },
  { key: 'note', label: 'Note' },
];

export default function AddSourceDialog({ open, onOpenChange, onAdded }) {
  const [kind, setKind] = useState('website');
  const [form, setForm] = useState({ title: '', source_url: '', text: '', carrier: '', product_name: '' });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const payload = { kind, ...form };
      if (kind === 'document') {
        if (!file) throw new Error('Choose a document to upload.');
        const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
        payload.file_uri = file_uri;
        payload.file_name = file.name;
        if (!payload.title) payload.title = file.name;
      }
      if (kind === 'audio') {
        if (!file) throw new Error('Choose a recording to upload.');
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
        payload.file_url = file_url;
        payload.file_name = file.name;
        if (!payload.title) payload.title = file.name;
      }
      const result = await callFn('knowledgeIngest', payload);
      onAdded(result.source);
      setForm({ title: '', source_url: '', text: '', carrier: '', product_name: '' });
      setFile(null);
      onOpenChange(false);
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'That source could not be read.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl font-normal">Feed the brain</DialogTitle>
          <DialogDescription>
            Product sheets, carrier rules, call recordings, past objections — anything Bob should know. He
            summarises it and tags it so it can be cited later.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1">
            {KINDS.map((item) => (
              <button
                key={item.key}
                onClick={() => { setKind(item.key); setFile(null); }}
                className={
                  kind === item.key
                    ? 'rounded-sm bg-foreground px-2.5 py-1 text-[11.5px] text-background'
                    : 'rounded-sm border border-border px-2.5 py-1 text-[11.5px] text-muted-foreground hover:text-foreground'
                }
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="eyebrow">Carrier (optional)</Label>
              <Input value={form.carrier} onChange={(e) => setForm({ ...form, carrier: e.target.value })} placeholder="AIG" />
            </div>
            <div className="space-y-1.5">
              <Label className="eyebrow">Product (optional)</Label>
              <Input value={form.product_name} onChange={(e) => setForm({ ...form, product_name: e.target.value })} placeholder="Quality of Life" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="eyebrow">Title</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Leave blank to use the file or page name" />
          </div>

          {kind === 'website' ? (
            <div className="space-y-1.5">
              <Label className="eyebrow">Page address</Label>
              <Input value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} placeholder="https://www.iamsinc.com/products/" />
            </div>
          ) : null}

          {kind === 'note' ? (
            <div className="space-y-1.5">
              <Label className="eyebrow">What Bob should know</Label>
              <textarea
                value={form.text}
                onChange={(e) => setForm({ ...form, text: e.target.value })}
                rows={6}
                className="w-full rounded-sm border border-input bg-card p-3 text-[13px] leading-relaxed outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          ) : null}

          {kind === 'document' || kind === 'audio' ? (
            <div className="space-y-1.5">
              <Label className="eyebrow">{kind === 'audio' ? 'Recording' : 'Document'}</Label>
              <label className="flex cursor-pointer items-center gap-2 border border-dashed border-border px-3 py-3 text-[12.5px] text-muted-foreground hover:text-foreground">
                {file ? file.name : kind === 'audio' ? 'Choose an mp3 or m4a' : 'Choose a PDF, doc or text file'}
                <input
                  type="file"
                  className="hidden"
                  accept={kind === 'audio' ? 'audio/*' : '.pdf,.doc,.docx,.txt,.md,.csv'}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
              <p className="text-[11px] text-muted-foreground">
                {kind === 'audio'
                  ? 'Recordings upload publicly so the transcription service can read them.'
                  : 'Documents are stored privately.'}
              </p>
            </div>
          ) : null}

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button onClick={submit} disabled={busy} className="w-full">
            {busy ? 'Reading and filing…' : 'Add to the brain'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}