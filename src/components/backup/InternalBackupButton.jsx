/**
 * InternalBackupButton — one click, one ZIP with everything needed to rebuild
 * this app. The collector and the archiver are loaded on click, so nothing
 * heavy is in the first bundle. Every message goes to onStatus; a failure is
 * reported there too and never thrown at the page.
 */
import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';

export default function InternalBackupButton({ internalSession = null, coreSession = null, onStatus = () => {}, className = '' }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const report = (text, failed = false) => {
    setMessage(text || '');
    setIsError(!!failed);
    try {
      onStatus(text, !!failed);
    } catch {
      /* a status handler must never break the run */
    }
  };

  const run = async () => {
    if (busy) return;
    setBusy(true);
    report('Starting backup…');
    try {
      const [{ collectBackup }, archiver] = await Promise.all([
        import('@/lib/backup/collectBackup'),
        import('@/lib/backup/buildBackupArchive'),
      ]);
      const collected = await collectBackup({
        internalSession,
        coreSession,
        onProgress: (text) => report(text),
      });
      report('Packaging the archive…');
      const blob = await archiver.buildBackupArchive(collected);
      archiver.downloadArchive(blob, archiver.archiveName(collected.generatedAt));
      report(`Backup downloaded (${(blob.size / 1048576).toFixed(1)} MB).`);
    } catch (error) {
      report(`Backup failed: ${error?.message || error}`, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <button
        type="button"
        onClick={run}
        disabled={busy}
        title="Download one ZIP with the code, schemas, records, build output and docs"
        className="inline-flex items-center gap-2 rounded-full border border-home-line bg-white/95 px-3.5 py-2 text-[11px] font-semibold tracking-wide text-home-ink shadow-sm transition hover:border-home-accent hover:text-home-navy disabled:cursor-not-allowed disabled:opacity-70"
      >
        {busy ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
        {busy ? 'Building backup…' : 'Internal backup'}
      </button>
      {message ? (
        <span className={`max-w-[280px] text-[10px] leading-snug ${isError ? 'text-red-600' : 'text-home-muted-ink'}`}>
          {message}
        </span>
      ) : null}
    </div>
  );
}