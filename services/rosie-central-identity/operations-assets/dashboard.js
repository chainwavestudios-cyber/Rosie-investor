const pulseMarkup="<div class=\"core-pulse-shell no-evidence\" aria-label=\"Rosie Core orchestration hub. No recent signed check\"><div class=\"core-energy-field\" aria-hidden=\"true\"><span class=\"core-energy-orbit orbit-one\"></span><span class=\"core-energy-orbit orbit-two\"></span><span class=\"core-energy-orbit orbit-three\"></span><span class=\"core-energy-flare flare-one\"></span><span class=\"core-energy-flare flare-two\"></span></div><div class=\"core-pulse-core\"><svg class=\"core-crest\" viewBox=\"0 0 132 122\" role=\"img\" aria-label=\"Metallic gold Rosie R with AI star\"><defs><linearGradient id=\"core-foil\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a76524\"></stop><stop offset=\".16\" stop-color=\"#fff2c5\"></stop><stop offset=\".33\" stop-color=\"#c98732\"></stop><stop offset=\".52\" stop-color=\"#fff8df\"></stop><stop offset=\".73\" stop-color=\"#c17c26\"></stop><stop offset=\".89\" stop-color=\"#ffe2a0\"></stop><stop offset=\"1\" stop-color=\"#985d20\"></stop></linearGradient><filter id=\"crest-glow\" x=\"-40%\" y=\"-40%\" width=\"180%\" height=\"180%\"><feGaussianBlur stdDeviation=\"3\"></feGaussianBlur></filter></defs><path d=\"M28 108 V13 H75 C108 13 113 49 86 59 C114 64 105 96 117 108 H88 C78 94 89 72 62 71 H54 V108 Z M54 34 V52 H75 C88 52 88 34 75 34 Z\" fill=\"#f6ad45\" opacity=\".4\" filter=\"url(#crest-glow)\"></path><path d=\"M28 108 V13 H75 C108 13 113 49 86 59 C114 64 105 96 117 108 H88 C78 94 89 72 62 71 H54 V108 Z M54 34 V52 H75 C88 52 88 34 75 34 Z\" fill=\"url(#core-foil)\" fill-rule=\"evenodd\" stroke=\"#fff2c4\" stroke-width=\".8\"></path><path d=\"M112 8 L116 21 L129 25 L116 29 L112 42 L108 29 L95 25 L108 21 Z\" fill=\"#fff6cd\"></path><circle cx=\"112\" cy=\"25\" r=\"9\" fill=\"#ffe1a1\" opacity=\".35\" filter=\"url(#crest-glow)\"></circle></svg><strong>Rosie Core</strong><small>ORCHESTRATION HEART</small><span class=\"core-pulse-beat\" aria-hidden=\"true\"><svg viewBox=\"0 0 160 25\" preserveAspectRatio=\"none\"><path d=\"M0 13 H48 L58 13 L65 5 L72 23 L82 1 L93 14 L160 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg></span><span class=\"core-pulse-caption\">Orchestration hub</span></div></div>";
const iconMarkup={"Boxes":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-boxes\" aria-hidden=\"true\"><path d=\"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z\"></path><path d=\"m7 16.5-4.74-2.85\"></path><path d=\"m7 16.5 5-3\"></path><path d=\"M7 16.5v5.17\"></path><path d=\"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z\"></path><path d=\"m17 16.5-5-3\"></path><path d=\"m17 16.5 4.74-2.85\"></path><path d=\"M17 16.5v5.17\"></path><path d=\"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z\"></path><path d=\"M12 8 7.26 5.15\"></path><path d=\"m12 8 4.74-2.85\"></path><path d=\"M12 13.5V8\"></path></svg>","Activity":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-activity\" aria-hidden=\"true\"><path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"></path></svg>","HeartPulse":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-heart-pulse\" aria-hidden=\"true\"><path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"></path><path d=\"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\"></path></svg>","Database":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-database\" aria-hidden=\"true\"><ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"></ellipse><path d=\"M3 5V19A9 3 0 0 0 21 19V5\"></path><path d=\"M3 12A9 3 0 0 0 21 12\"></path></svg>","Coins":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-coins\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"8\" r=\"6\"></circle><path d=\"M18.09 10.37A6 6 0 1 1 10.34 18\"></path><path d=\"M7 6h1v4\"></path><path d=\"m16.71 13.88.7.71-2.82 2.82\"></path></svg>","Workflow":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-workflow\" aria-hidden=\"true\"><rect width=\"8\" height=\"8\" x=\"3\" y=\"3\" rx=\"2\"></rect><path d=\"M7 11v4a2 2 0 0 0 2 2h4\"></path><rect width=\"8\" height=\"8\" x=\"13\" y=\"13\" rx=\"2\"></rect></svg>","Network":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-network\" aria-hidden=\"true\"><rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"></rect><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"></rect><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"></rect><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"></path><path d=\"M12 12V8\"></path></svg>","ShieldCheck":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-shield-check\" aria-hidden=\"true\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"></path><path d=\"m9 12 2 2 4-4\"></path></svg>"};
// Native port of CoreDashboard + CoreLiveHub. All counts refer to source
// records summarized by the server for the authorized scope, not array length.
const sections = {
  applications: { title:'Application fleet', eyebrow:'Service registry', metric:'Product registry', icon:'Boxes',
    columns:[['app_key','Application'],['lifecycle','Lifecycle'],['connection_status','Registry connection'],['record_count','Registry records']] },
  health: { title:'App & provider monitoring', eyebrow:'Reliability operations', metric:'Health snapshots', icon:'HeartPulse',
    columns:[['app_key','Application'],['status','Reported status'],['record_count','Snapshots']] },
  billing: { title:'Subscription & billing projections', eyebrow:'Customer economics', metric:'Central billing', icon:'Database',
    columns:[['app_key','Application'],['subscription_status','Subscription status'],['record_count','Projections']] },
  events: { title:'Customer and application engagement', eyebrow:'Product intelligence', metric:'Product events', icon:'Workflow',
    columns:[['app_key','Application'],['record_count','Product events']] },
  usage: { title:'Usage ledger', eyebrow:'Product metering', metric:'Usage records', icon:'Coins',
    columns:[['app_key','Application'],['record_count','Usage records']] },
};
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'",'&#39;');
const format = value => value.toLocaleString('en-US');
const titles = {
  'directd':'Direct D','direct-d':'Direct D','voiceiq':'Voice IQ','emailiq':'Email IQ','insureiq':'InsureIQ',
  'settlementiq':'Settlement IQ','bob':'BOB Training','warroom':'Agent War Room','crmplugins':'CRM Plugins',
  'meetingiq':'Meeting IQ','commandxr':'Command XR','fundraisingiq':'Fundraising IQ','testeriq':'TesterIQ',
};
function display(key, value) {
  if (key === 'record_count') return format(value);
  if (typeof value !== 'string' || !value) return 'Unreported';
  if (key === 'app_key' && Object.hasOwn(titles,value)) return titles[value];
  return value.replaceAll('_',' ');
}
function normalize(data) {
  const result = {};
  for (const key of Object.keys(sections)) {
    const rows = data?.[key];
    const available = data?.availability?.[key] === true && Array.isArray(rows) &&
      rows.every(row => row && typeof row.app_key === 'string' && Number.isSafeInteger(row.record_count) && row.record_count >= 0);
    const count = available ? rows.reduce((sum,row)=>sum + row.record_count,0) : null;
    result[key] = available && Number.isSafeInteger(count) ? {rows, count, available:true} : {rows:[],count:null,available:false};
  }
  return result;
}
const countLabel = projection => projection.available ? format(projection.count) : 'Unavailable';
function heading(eyebrow,title) {
  return `<div class="core-command-heading"><div><div class="core-crumb">${eyebrow}</div><h1>${title}</h1></div></div>`;
}
function table(key,projection) {
  const { title,eyebrow,columns } = sections[key];
  const head = heading(eyebrow,title);
  if (!projection.available) return head + '<div class="read-state">Native projection unavailable. Refresh to retry the read.</div>';
  if (!projection.rows.length) return head + '<div class="read-state">No records in native staging.</div>';
  const rows = projection.rows.map(row=>'<tr>'+columns.map(([field])=>
    '<td>'+escapeText(display(field,row[field]))+'</td>').join('')+'</tr>').join('');
  return head + `<section class="projection-panel"><div class="core-panel-heading"><h2>Native staging projection</h2>
    <span>${format(projection.count)} records</span></div><div tabindex="0" role="region" aria-label="${title}" class="scroll-table">
    <table><thead><tr>${columns.map(([,label])=>'<th scope="col">'+label+'</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>`;
}
function registryRows(projection) {
  if (!projection.available) return '<p class="read-state">Native registry projection unavailable.</p>';
  if (!projection.rows.length) return '<p class="read-state">No records in native staging.</p>';
  const byApp = new Map();
  for (const row of projection.rows) byApp.set(row.app_key,(byApp.get(row.app_key) ?? 0) + row.record_count);
  const systems = [...byApp].sort(([left],[right])=>left.localeCompare(right,'en'));
  const midpoint = Math.ceil(systems.length/2);
  const stack = group => '<div class="core-live-product-stack">' + group.map(([key,total])=>
    `<div class="core-live-product"><span class="core-live-product-icon">${iconMarkup.Boxes}</span>
      <span class="core-live-product-name">${escapeText(display('app_key',key))}</span><span class="core-live-product-state">${format(total)} records</span></div>`).join('')+'</div>';
  return `<div class="core-network-visual">${stack(systems.slice(0,midpoint))}${pulseMarkup}${stack(systems.slice(midpoint))}</div>`;
}
function overview(model) {
  const complete = Object.values(model).every(x=>x.available);
  const cards = Object.entries(sections).map(([key,section])=>
    `<a class="core-live-status" href="#${key}"><span class="core-live-status-top">${iconMarkup[section.icon]}${section.metric}</span>
      <span class="core-live-status-detail">${countLabel(model[key])}</span><span class="core-live-status-wave" aria-hidden="true"></span></a>`).join('');
  const activity = Object.entries(sections).map(([key,section])=>
    `<div class="core-live-activity-line">${iconMarkup[section.icon]}<span>${section.metric}</span><strong>${countLabel(model[key])}</strong></div>`).join('');
  // Preserve the Core visual center for empty or inaccessible registries
  // without drawing imaginary products, signed links or heartbeat signals.
  const network = model.applications.rows.length ? registryRows(model.applications)
    : `<div class="unpopulated-network">${pulseMarkup}${registryRows(model.applications)}</div>`;
  return `<section class="core-command" aria-label="Rosie Core Command Center"><div class="core-command-heading"><div>
    <div class="core-crumb">ROSIE AI / PLATFORM OPERATIONS</div><h1>Rosie Core Command Center
    <span class="core-data-badge">${complete?'Core read models':'Partial data'}</span></h1>
    <p>Shared identity, organizational access, credit metering, centralized billing and governed integrations across the Rosie ecosystem.</p></div></div>
    <div class="core-status-grid">${cards}</div><div class="core-live-workspace"><section class="core-network-panel">
    <div class="core-panel-heading"><h2>Rosie Ecosystem · Connected Systems</h2><a href="#applications">View registry</a></div>
    <p class="core-network-description">Application registrations in the native staging projection.</p>${network}</section>
    <aside class="core-live-activity"><div class="core-panel-heading"><h2>Registry &amp; activity</h2><span class="core-activity-kind">Read-only</span></div>
    ${activity}</aside></div></section>`;
}
const content = document.getElementById('operations');
const status = document.getElementById('load-status');
const refresh = document.getElementById('refresh');
const select = document.getElementById('section-select');
let state = null;
let generation = 0;
let outstanding;
function render() {
  const hash = location.hash.slice(1);
  const section = Object.hasOwn(sections,hash) ? hash : 'overview';
  for (const link of document.querySelectorAll('[data-section]')) {
    if (link.dataset.section===section) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  select.value = section;
  content.innerHTML = !state ? '' : section === 'overview' ? overview(state) : table(section,state[section]);
}
function unavailable(message) {
  state = null;
  content.replaceChildren();
  status.textContent = message;
}
async function load() {
  if (location.pathname !== '/native/operations') { unavailable('Open the administrator workspace through Rosie Core.'); return; }
  outstanding?.abort();
  outstanding = new AbortController();
  const turn = ++generation;
  unavailable('Loading native staging projections…');
  refresh.disabled = true;
  try {
    const response = await fetch('/native/operations/data',{credentials:'same-origin',cache:'no-store',redirect:'error',
      headers:{Accept:'application/json'}, signal:outstanding.signal});
    if (turn !== generation) return;
    if (response.status===401 || response.status===403) {
      unavailable('Current administrator access is required. Open your Core session to sign in.');
      return;
    }
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('projection_read');
    const payload = await response.json();
    if (turn !== generation) return;
    state = normalize(payload);
    status.textContent = Object.values(state).every(x=>x.available) ? '' : 'Some native staging projections are unavailable.';
    render();
  } catch {
    if (turn===generation) unavailable('Native staging projections could not be read. Refresh to retry.');
  } finally { if (turn===generation) refresh.disabled=false; }
}
select.addEventListener('change',()=>{ location.hash=select.value; });
refresh.addEventListener('click',load);
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',()=>{ ++generation; outstanding?.abort(); unavailable(''); });
window.addEventListener('pageshow',event=>{ if (event.persisted) load(); });
load();
