import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const BLANK = { carrier: '', product: '', policy_number: '', annual_premium: '', status: 'in force', effective_date: '' };

export default function ConvertClientDialog({ prospect, open, onOpenChange, onConvert }) {
  const [policy, setPolicy] = useState(BLANK);
  const [nextReview, setNextReview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    const policies = policy.carrier || policy.product
      ? [{
          carrier: policy.carrier,
          product: policy.product,
          policy_number: policy.policy_number,
          annual_premium: Number(policy.annual_premium) || 0,
          status: policy.status,
          effective_date: policy.effective_date,
        }]
      : [];
    setError('');
    try {
      await onConvert({ policies, next_review_date: nextReview });
      setPolicy(BLANK);
      onOpenChange(false);
    } catch (cause) {
      setError(cause?.response?.data?.error || cause.message || 'The prospect could not be converted.');
    } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="display text-2xl font-normal">Convert {prospect?.full_name} to a client</DialogTitle>
          <DialogDescription>
            Record what they bought. The prospect closes out and the client opens in the client pipeline with
            the same owner.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="eyebrow">Carrier</Label>
              <Input value={policy.carrier} onChange={(e) => setPolicy({ ...policy, carrier: e.target.value })} placeholder="Athene" />
            </div>
            <div className="space-y-1.5">
              <Label className="eyebrow">Product</Label>
              <Input value={policy.product} onChange={(e) => setPolicy({ ...policy, product: e.target.value })} placeholder="Agility" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="eyebrow">Policy number</Label>
              <Input value={policy.policy_number} onChange={(e) => setPolicy({ ...policy, policy_number: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="eyebrow">Annual premium</Label>
              <Input value={policy.annual_premium} onChange={(e) => setPolicy({ ...policy, annual_premium: e.target.value })} placeholder="6000" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="eyebrow">Policy status</Label>
              <Input value={policy.status} onChange={(e) => setPolicy({ ...policy, status: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="eyebrow">Effective date</Label>
              <Input type="date" value={policy.effective_date} onChange={(e) => setPolicy({ ...policy, effective_date: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="eyebrow">Next review</Label>
            <Input type="date" value={nextReview} onChange={(e) => setNextReview(e.target.value)} />
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" data-telemetry-id="save" disabled={busy} className="w-full">
            {busy ? 'Converting…' : 'Convert to client'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}