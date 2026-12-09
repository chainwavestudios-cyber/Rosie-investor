import { useState } from 'react';
import { useWorkspace } from '@/lib/workspace';
import { parseLeadCsv } from '@/lib/csv';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Upload } from 'lucide-react';

export default function ImportLeadsDialog({ open, onOpenChange, onImported }) {
  const { agencyId } = useWorkspace();
  const [raw, setRaw] = useState('');
  const [source, setSource] = useState('CSV import');
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const readFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setRaw(await file.text());
  };

  const run = async () => {
    setBusy(true);
    setError('');
    try {
      const { rows, skipped } = parseLeadCsv(raw);
      if (!rows.length) throw new Error('No rows found. Include a header row with name, email and phone.');
      await onImported(rows, { source, fileName: fileName || 'pasted list', skipped });
      setRaw('');
      setFileName('');
      onOpenChange(false);
    } catch (err) {
      setError(err.message || 'Import failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl font-normal">Bring in a lead list</DialogTitle>
          <DialogDescription>
            Header row with name, email, phone, city, state and source columns. Everything lands unvalidated
            in the vault, so nothing can be assigned until you run the checks.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label className="eyebrow">List file</Label>
            <label className="flex cursor-pointer items-center gap-2 border border-dashed border-border px-3 py-3 text-[13px] text-muted-foreground hover:text-foreground">
              <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
              {fileName || 'Choose a CSV file, or paste below'}
              <input type="file" accept=".csv,text/csv,text/plain" className="hidden" onChange={readFile} />
            </label>
          </div>

          <div className="space-y-1.5">
            <Label className="eyebrow">Paste rows</Label>
            <textarea
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              rows={7}
              placeholder={'name,email,phone,city,state,source\nMarcus Whitlock,marcus@gmail.com,5125550148,Austin,TX,Referral'}
              className="w-full rounded-sm border border-input bg-card p-3 font-mono text-[11.5px] outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="eyebrow">Where did this list come from</Label>
            <Input value={source} onChange={(e) => setSource(e.target.value)} placeholder="Purchased list, March batch" />
            <p className="text-[11.5px] text-muted-foreground">
              This becomes the provenance on every record from the import.
            </p>
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button data-telemetry-id="save" onClick={run} disabled={busy || !raw.trim()} className="w-full">
            {busy ? 'Importing…' : 'Import into the vault'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}