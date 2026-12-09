import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Download, Loader2, Archive } from 'lucide-react';
import { callFn } from '@/lib/api';
import { Button } from '@/components/ui/button';

const fmtBytes = (n) => {
  const v = Number(n) || 0;
  if (v < 1024) return `${v} B`;
  if (v < 1024 * 1024) return `${(v / 1024).toFixed(1)} KB`;
  return `${(v / (1024 * 1024)).toFixed(1)} MB`;
};

const fmtDate = (v) => (v ? new Date(v).toLocaleString() : '—');

const message = (e) => e?.response?.data?.error || e?.message || 'Request failed';

export default function AppBackupPanel({ isAdmin }) {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState('');
  const [availability, setAvailability] = useState(null);

  const load = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const res = await callFn('underwriteriqBackup', { action: 'list' });
      setRows(res?.packages || []);
      setAvailability(res);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  const build = async () => {
    setBuilding(true);
    setError('');
    try {
      await callFn('underwriteriqBackup', { action: 'create' });
      await load();
    } catch (e) {
      setError(message(e));
    } finally {
      setBuilding(false);
    }
  };

  const download = async (id) => {
    setError('');
    try {
      const res = await callFn('underwriteriqBackup', { action: 'download', id });
      const name = res?.filename || 'underwriteriq-backup.zip';
      let saved = false;
      try {
        const file = await fetch(res.signed_url);
        if (file.ok) {
          const url = URL.createObjectURL(await file.blob());
          const a = document.createElement('a');
          a.href = url;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 6000);
          saved = true;
        }
      } catch { /* fall through to the direct link */ }
      if (!saved) window.location.assign(res.signed_url);
    } catch (e) {
      setError(message(e));
    }
  };

  if (!isAdmin) {
    return (
      <div className="border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">Only an administrator can open application backups.</p>
      </div>
    );
  }

  return (
    <div className="border border-border bg-card">
      {availability?.available===false&&<p role="status" className="border-b border-amber-400/30 p-3 text-xs">{availability.message}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <div>
          <p className="eyebrow">Application backup</p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            One private archive per run. Downloads are signed for two minutes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={busy || building}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-1.5 h-3.5 w-3.5" />}
            Refresh
          </Button>
          <Button size="sm" onClick={build} disabled={building || busy || availability?.available!==true}>
            {building ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Archive className="mr-1.5 h-3.5 w-3.5" />}
            {building ? 'Building…' : 'Build backup'}
          </Button>
        </div>
      </div>

      {error ? <p role="alert" className="border-b border-border px-5 py-2 text-[12px] text-destructive">{error}</p> : null}

      {rows.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground">
          {busy ? 'Reading packages…' : availability?.metadata_available===false ? 'Application recovery metadata is unavailable in this native deployment.' : 'No backup packages recorded in this native workspace.'}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead className="border-b border-border">
              <tr className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                <th className="px-5 py-2 font-normal">Package</th>
                <th className="px-3 py-2 font-normal">Branch / commit</th>
                <th className="px-3 py-2 font-normal">Created</th>
                <th className="px-3 py-2 font-normal">Size</th>
                <th className="px-3 py-2 font-normal">Status</th>
                <th className="px-3 py-2 font-normal">SHA-256</th>
                <th className="px-5 py-2 font-normal"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border/60 last:border-0">
                  <td className="px-5 py-2.5">
                    <p className="font-medium">{row.label}</p>
                    <p className="truncate font-mono text-[10px] text-muted-foreground">{row.filename}</p>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10.5px]">
                    {row.branch || '—'}{row.commit && row.commit !== 'unavailable' ? ` · ${row.commit}` : ''}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{fmtDate(row.created_at)}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{fmtBytes(row.size_bytes)}</td>
                  <td className="px-3 py-2.5">
                    <span className={row.status === 'complete' ? 'text-success' : row.status === 'failed' ? 'text-destructive' : 'text-muted-foreground'}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">
                    {row.sha256 ? `${row.sha256.slice(0, 16)}…` : '—'}
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    <Button variant="outline" size="sm" disabled={!row.sha256} onClick={() => download(row.id)}>
                      <Download className="mr-1.5 h-3.5 w-3.5" />
                      Download
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rows[0]?.notes ? (
        <p className="border-t border-border px-5 py-2.5 text-[11px] leading-relaxed text-muted-foreground">{rows[0].notes}</p>
      ) : null}
    </div>
  );
}
