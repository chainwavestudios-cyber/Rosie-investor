const prefix = new URL('.', import.meta.url).pathname.replace(/\/$/, '');
const form = document.querySelector('#mission-form');
const missions = document.querySelector('#missions');
const feedback = document.querySelector('#feedback');
const preview = document.querySelector('#preview');
const submit = document.querySelector('#submit');
const leave = document.querySelector('#clear');
const mode = document.querySelector('#mode');
const roster = document.querySelector('#roster');
let activeReplan = null;
let canCommand = false;
let busy = false;
let previousState;
let lastRequest;
let optionSignature;

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function label(text) { return text.replaceAll('_', ' '); }

function showOptions(state) {
  const signature = JSON.stringify([state.templates, state.targets]);
  if (optionSignature === signature) return;
  optionSignature = signature;
  form.elements.template.replaceChildren(...state.templates.map(template => {
    const option = element('option', label(template));
    option.value = template;
    return option;
  }));
  document.querySelector('#targets').replaceChildren(...state.targets.map(target => {
    const caption = element('label', '');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'target';
    input.value = target;
    caption.append(input, label(target));
    return caption;
  }));
}

function startReplan(mission) {
  activeReplan = mission;
  const request = mission.request;
  for (const field of ['objective', 'scope', 'agentCount', 'priority', 'template']) form.elements[field].value = request[field];
  form.elements.criteria.value = request.criteria.join('\n');
  for (const input of form.querySelectorAll('[name=target]')) input.checked = request.targets.includes(input.value);
  submit.textContent = `Replan revision ${mission.revision + 1}`;
  leave.hidden = false;
  form.elements.objective.focus();
}

function finishReplan() {
  activeReplan = null;
  leave.hidden = true;
  submit.textContent = 'Start SCRAMBLE';
  form.reset();
}

function render(mission) {
  const card = element('article', '');
  card.dataset.mission = mission.id;
  const title = element('h3', mission.request.objective);
  const status = element('p', `${mission.request.priority} · ${label(mission.state)} · Revision ${mission.revision}`, 'status');
  card.append(title, status, element('p', `Commander ${mission.commander} · ${mission.request.targets.join(', ')}`),
    element('small', mission.id));
  if (mission.pendingControl || mission.blocker) {
    card.append(element('p', mission.pendingControl ? `Awaiting ${mission.pendingControl} confirmation` : label(mission.blocker), 'blocker'));
  }
  const details = element('details', '');
  details.dataset.group = 'plan';
  details.append(element('summary', 'Scope, acceptance criteria and teams'), element('p', mission.request.scope));
  const criteria = element('ul', '');
  criteria.append(...mission.request.criteria.map(criterion => element('li', criterion)));
  details.append(criteria);
  for (const team of mission.teams) {
    details.append(element('p', `Team ${team.id} · ${team.members.map(member => `${member.id} (${member.role})`).join(', ')}`));
  }
  card.append(details);
  const work = element('details', '');
  work.dataset.group = 'work';
  work.open = true;
  work.append(element('summary', 'Dependencies and tickets'));
  if (mission.parent?.ticketId) work.append(element('p', `Canonical mission ticket ${mission.parent.ticketId}`));
  const taskTitles = new Map(mission.tasks.map(task => [task.id, task.title]));
  for (const task of [...mission.tasks, ...(mission.parent ? [mission.parent] : [])]) {
    const row = element('div', '', 'task');
    row.append(element('strong', task.title), element('p', `${label(task.state)} · ${task.assignee} · ${task.owner}`));
    if (task.dependsOn.length) row.append(element('p', `Requires ${task.dependsOn.map(id => taskTitles.get(id)).join(', ')}`));
    if (task.ticketId) row.append(element('small', task.ticketId));
    if (task.blocker) row.append(element('p', label(task.blocker), 'blocker'));
    if (task.evidence?.length) {
      const evidence = element('ul', '');
      evidence.append(...task.evidence.map(ref => element('li', ref)));
      row.append(evidence);
    }
    work.append(row);
  }
  card.append(work);
  const timeline = element('details', '');
  timeline.dataset.group = 'timeline';
  timeline.append(element('summary', 'Mission timeline'));
  const entries = element('ul', '');
  entries.append(...mission.timeline.map(entry => element('li',
    `${new Date(entry.at).toLocaleString()} · ${label(entry.action)}${entry.receipt ? ` · ${entry.receipt}` : ''}`)));
  timeline.append(entries);
  card.append(timeline);
  if (canCommand && !mission.finalized) {
    const controls = element('div', '', 'row');
    const bindings = [['Reconcile', 'sync']];
    if (!mission.pendingControl && !['accepted', 'archived'].includes(mission.state)) {
      if (mission.state === 'suspended') bindings.push(['Resume', 'resume'], ['Replan', 'replan']);
      else bindings.push(['Suspend', 'suspend']);
      bindings.push(['Cancel', 'cancel']);
    }
    for (const [text, action] of bindings) {
      const button = element('button', text);
      button.type = 'button';
      button.addEventListener('click', () => {
        if (action === 'replan') startReplan(mission);
        else if (action !== 'cancel' || window.confirm('Cancel this mission and request a verified worker stop?')) {
          void send({ action, id: mission.id, revision: mission.revision });
        }
      });
      controls.append(button);
    }
    card.append(controls);
  }
  return card;
}

async function refresh(force = false) {
  if (busy && !force) return;
  const response = await fetch(`${prefix}/state`, { cache: 'no-store' });
  if (!response.ok) {
    form.hidden = true;
    preview.replaceChildren();
    preview.hidden = true;
    roster.replaceChildren();
    missions.replaceChildren();
    previousState = undefined;
    mode.textContent = 'Operating mode unavailable';
    throw new Error(response.status === 401 || response.status === 403 ? 'War Room access has expired.' : 'War Room state is unavailable.');
  }
  const state = await response.json();
  const serialized = JSON.stringify(state);
  if (previousState === serialized) return;
  previousState = serialized;
  const workspace = document.querySelector('#workspace');
  workspace.textContent = state.workspace ?? '';
  workspace.hidden = !state.workspace;
  canCommand = state.canCommand;
  form.hidden = !(canCommand || state.canPreview);
  if (!activeReplan) submit.textContent = canCommand ? 'Start SCRAMBLE' : 'Preview SCRAMBLE';
  document.querySelector('#access').hidden = canCommand;
  showOptions(state);
  mode.textContent = state.operatingMode === 'unverified' ? 'Operating mode unverified' : `${state.operatingMode === 'emergency' ? 'Emergency' : 'Normal'} operating mode`;
  mode.dataset.emergency = String(state.operatingMode === 'emergency');
  roster.replaceChildren(...(state.roster?.length ? state.roster.map(agent => element('li', `${agent.id} · ${agent.roles.join(', ')}`)) :
    [element('li', state.roster ? 'No eligible agents available.' : 'Agent registry unavailable.')]));
  const open = new Map([...missions.querySelectorAll('article')].map(card => [card.dataset.mission,
    new Map([...card.querySelectorAll('details')].map(group => [group.dataset.group, group.open]))]));
  const cards = state.missions.map(mission => render(mission));
  for (const card of cards) {
    const groups = open.get(card.dataset.mission);
    if (groups) for (const detail of card.querySelectorAll('details')) detail.open = groups.get(detail.dataset.group);
  }
  missions.replaceChildren(...(cards.length ? cards : [element('p', state.missionReadbackPending ? 'Mission records are awaiting canonical readback.' : 'No missions in your authorized scope.')]));
}

async function send(command) {
  if (busy) return;
  busy = true;
  submit.disabled = true;
  const signature = JSON.stringify(command);
  if (lastRequest?.signature !== signature) lastRequest = { signature, requestId: crypto.randomUUID() };
  try {
    const response = await fetch(`${prefix}/command`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...command, requestId: lastRequest.requestId }) });
    const result = await response.json();
    if (!response.ok) throw new Error(label(result.error ?? 'command failed'));
    lastRequest = null;
    if (result.outcome === 'plan_preview') {
      const titles = new Map(result.packages.map(item => [item.id, item.title]));
      preview.replaceChildren(...result.packages.map(item => element('li', item.dependsOn.length
        ? `${item.title} · after ${item.dependsOn.map(id => titles.get(id)).join(', ')}` : item.title)));
      preview.hidden = false;
      feedback.textContent = 'Plan preview ready. Dispatch is awaiting authorization.';
      return;
    }
    if (command.mission) finishReplan();
    feedback.textContent = result.blocker ? label(result.blocker) : `Mission ${result.id} · ${label(result.state)}`;
    await refresh(true);
  } catch (error) { feedback.textContent = error.message; }
  finally { busy = false; submit.disabled = false; }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const mission = { objective: fields.get('objective'), scope: fields.get('scope'), agentCount: Number(fields.get('agentCount')),
    priority: fields.get('priority'), template: fields.get('template'), targets: fields.getAll('target'),
    criteria: fields.get('criteria').split('\n').map(criterion => criterion.trim()).filter(Boolean) };
  void send(activeReplan ? { action: 'replan', id: activeReplan.id, revision: activeReplan.revision, mission } : { action: canCommand ? 'scramble' : 'preview', mission });
});
leave.addEventListener('click', finishReplan);
const read = () => refresh().catch(error => { feedback.textContent = error.message; });
void read();
setInterval(() => { if (!document.hidden) void read(); }, 15000);
