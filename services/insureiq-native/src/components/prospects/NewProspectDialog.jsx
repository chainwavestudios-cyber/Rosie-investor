import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export default function NewProspectDialog({ open, onOpenChange, onCreate }) {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', city: '', state: '', source: 'Walk-in' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (!form.full_name.trim()) return;
    setBusy(true);
    setError('');
    try {
      await onCreate(form);
      setForm({ full_name: '', email: '', phone: '', city: '', state: '', source: 'Walk-in' });
      onOpenChange(false);
    } catch (cause) {
      setError(cause?.response?.data?.error || cause.message || 'The prospect could not be saved.');
    } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="display text-2xl font-normal">New prospect</DialogTitle>
          <DialogDescription>
            For people who arrive without going through the vault. You become the owner.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label className="eyebrow">Full name</Label>
            <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="eyebrow">Email</Label>
              <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="eyebrow">Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5 col-span-1">
              <Label className="eyebrow">City</Label>
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="space-y-1.5 col-span-1">
              <Label className="eyebrow">State</Label>
              <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </div>
            <div className="space-y-1.5 col-span-1">
              <Label className="eyebrow">Source</Label>
              <Input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" data-telemetry-id="save" disabled={busy} className="w-full">
            {busy ? 'Creating…' : 'Add to pipeline'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}