// This entry knows only the public architecture mode. It never fetches
// production or staging operations projections.
const architecture = document.getElementById('architecture');
const status = document.getElementById('load-status');
const refresh = document.getElementById('refresh');
let generation = 0;
async function load() {
  const turn = ++generation;
  architecture.hidden = true;
  if (location.pathname !== '/native/operations/preview') {
    status.textContent = 'Open the architecture preview through Rosie Core.';
    return;
  }
  refresh.disabled = true;
  status.textContent = 'Loading architecture preview…';
  try {
    const result = await fetch('/native/operations/preview-data',{credentials:'same-origin',cache:'no-store',redirect:'error',headers:{Accept:'application/json'}});
    if (result.status===401 || result.status===403) {
      if (turn===generation) status.textContent='Sign in with an authorized Core seat to open this preview.';
      return;
    }
    if (!result.ok || !result.headers.get('content-type')?.includes('application/json')) throw new Error();
    const data = await result.json();
    if (data?.accessMode !== 'preview' || Object.keys(data).length !== 1) throw new Error();
    if (turn===generation) { architecture.hidden=false; status.textContent=''; }
  } catch {
    if (turn===generation) status.textContent='Architecture preview unavailable. Refresh to retry.';
  } finally { if (turn===generation) refresh.disabled=false; }
}
refresh.addEventListener('click',load);
window.addEventListener('pagehide',()=>{ ++generation; architecture.hidden=true; });
window.addEventListener('pageshow',event=>{ if (event.persisted) load(); });
load();
