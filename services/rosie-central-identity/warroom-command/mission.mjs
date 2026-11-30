import { createHash } from 'node:crypto';
import { validEvidenceRef, validId, validTicket } from './identifiers.mjs';

export const limits = Object.freeze({ teams: 2, perTeam: 11, agents: 22, futureAgents: 80 });
export const roles = Object.freeze([
  'commander', 'architecture', 'backend', 'frontend', 'infrastructure', 'database',
  'security', 'integration', 'recovery', 'testing', 'documentation',
]);
const priorities = ['P0', 'P1', 'P2', 'P3'];
export const parentPackage = 'mission-parent';
const owners = { recovery: 'WR-03', emergency: 'WR-04', certification: 'WR-05', engineering: 'WR-02' };
export const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
export const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const key = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,59}$/.test(value);
export function reject(status, code) {
  throw Object.assign(new Error(code), { status, code });
}
const bounded = (value, size) => typeof value === 'string' && value.trim().length > 0 && value.length <= size;

export function normalizeMission(input, access) {
  const { objective, agentCount, targets, priority, scope, criteria, template } = input ?? {};
  if (!bounded(objective, 1000) || !Number.isInteger(agentCount) || agentCount < 1 || agentCount > limits.agents ||
      !Array.isArray(targets) || targets.length < 1 || targets.length > 8 || !targets.every(key) ||
      new Set(targets).size !== targets.length || !priorities.includes(priority) || !bounded(scope, 1500) ||
      !Array.isArray(criteria) || criteria.length < 1 || criteria.length > 12 || !criteria.every(item => bounded(item, 500)) || !key(template)) {
    reject(400, 'invalid_mission');
  }
  if (!access.targets?.every(key) || targets.some(target => !access.targets.includes(target)) || !access.templates?.includes(template)) {
    reject(403, 'mission_scope_denied');
  }
  return { objective: objective.trim(), agentCount, targets: [...targets].sort(), priority,
    scope: scope.trim(), criteria: criteria.map(item => item.trim()), template };
}

export function availableAgents(roster, reserved = [], reservedSubjects = []) {
  const seen = new Set();
  const subjects = new Set();
  const agents = [];
  for (const row of roster) {
    if (row.active !== true || row.available !== true || !(/^[A-Z][0-9]{2,4}$/.test(row.id ?? '') || validId(row.id)) || !validId(row.subject) ||
        !Array.isArray(row.roles) || reserved.includes(row.id) || reservedSubjects.includes(row.subject)) continue;
    if (seen.has(row.id) || subjects.has(row.subject)) reject(503, 'ambiguous_agent_registry');
    seen.add(row.id);
    subjects.add(row.subject);
    agents.push({ id: row.id, subject: row.subject, roles: roles.filter(role => row.roles.includes(role)),
      targets: Array.isArray(row.targets) ? row.targets.filter(key) : [] });
  }
  return agents.sort((a, b) => a.id.localeCompare(b.id));
}

function orderedPackages(packages) {
  const index = new Map();
  if (!Array.isArray(packages) || !packages.length || packages.length > limits.agents) reject(503, 'invalid_approved_template');
  for (const work of packages) {
    if (!key(work.id) || work.id === parentPackage || index.has(work.id) || !roles.includes(work.role) || !Object.hasOwn(owners, work.route) ||
        !bounded(work.title, 150) || !Array.isArray(work.dependsOn) || !work.dependsOn.every(key) ||
        new Set(work.dependsOn).size !== work.dependsOn.length) reject(503, 'invalid_approved_template');
    index.set(work.id, work);
  }
  const sorted = [];
  const visiting = new Set();
  const done = new Set();
  function visit(id) {
    if (done.has(id)) return;
    if (visiting.has(id) || !index.has(id)) reject(503, 'invalid_template_dependencies');
    visiting.add(id);
    for (const parent of index.get(id).dependsOn) visit(parent);
    visiting.delete(id);
    done.add(id);
    sorted.push(index.get(id));
  }
  for (const id of index.keys()) visit(id);
  return sorted;
}

export function previewMission({ request, catalog }) {
  const approved = catalog[request.template];
  if (!Object.hasOwn(catalog, request.template) || !key(approved?.revision)) reject(503, 'approved_template_unavailable');
  const packages = orderedPackages(approved.packages);
  const teamCount = Math.ceil(request.agentCount / limits.perTeam);
  const requiredRoles = new Set(packages.map(item => item.role).filter(role => role !== 'commander'));
  if (requiredRoles.size + teamCount > request.agentCount) reject(409, 'team_size_below_required_roles');
  return { templateRevision: approved.revision, teamCount, packages };
}

export function planMission({ request, roster, reservations, catalog }) {
  const { templateRevision, packages, teamCount } = previewMission({ request, catalog });
  if (reservations.teams + teamCount > limits.teams || reservations.agents.length + request.agentCount > limits.agents) {
    reject(409, 'operational_capacity_reached');
  }
  const agents = availableAgents(roster, reservations.agents, reservations.subjects).filter(row => request.targets.every(target => row.targets.includes(target)));
  if (agents.length < request.agentCount) reject(409, 'insufficient_available_agents');
  // Reserve one eligible commander per team and one eligible worker per role.
  // Matching can move an earlier assignment when a later role has fewer choices.
  const slots = [...Array(teamCount).fill('commander'), ...new Set(packages.map(work => work.role).filter(role => role !== 'commander'))];
  if (slots.length > request.agentCount) reject(409, 'team_size_below_required_roles');
  const matched = new Map();
  function assign(slot, visited) {
    for (const agent of agents) {
      if (!agent.roles.includes(slots[slot]) || visited.has(agent.id)) continue;
      visited.add(agent.id);
      if (!matched.has(agent.id) || assign(matched.get(agent.id), visited)) {
        matched.set(agent.id, slot);
        return true;
      }
    }
    return false;
  }
  if (!slots.every((_, slot) => assign(slot, new Set()))) reject(409, 'required_agent_role_unavailable');
  const assigned = [...matched].sort((a, b) => a[1] - b[1]).map(([id, slot]) => ({ id, role: slots[slot] }));
  for (const agent of agents) {
    if (assigned.length === request.agentCount) break;
    if (!matched.has(agent.id) && agent.roles.length) {
      assigned.push({ id: agent.id, role: agent.roles.find(role => role !== 'commander') ?? 'commander' });
    }
  }
  if (assigned.length !== request.agentCount) reject(409, 'insufficient_available_agents');
  const teams = assigned.slice(0, teamCount).map((commander, index) => ({ id: index + 1, commander: commander.id, members: [commander] }));
  assigned.slice(teamCount).forEach((member, index) => teams[index % teamCount].members.push(member));
  const work = packages.map(item => ({ id: item.id, title: item.title, role: item.role, route: item.route,
    owner: owners[item.route], dependsOn: [...item.dependsOn], assignee: assigned.find(row => row.role === item.role).id }));
  return { templateRevision, commander: teams[0].commander, teams, work,
    subjects: assigned.map(member => agents.find(agent => agent.id === member.id).subject) };
}

export function matchTicket(binding, proof) {
  return validTicket(proof?.ticketId) && validId(proof.receiptId) && proof.verified === true &&
    Object.entries(binding).every(([field, value]) => proof[field] === value);
}

export function ticketState(ticket, proof, agents, commanderSubject) {
  if (!matchTicket(ticket, proof)) return { state: 'assigned', blocker: 'verified_ticket_readback_pending' };
  const evidence = validEvidenceRef(proof.executionEvidence) && validEvidenceRef(proof.testEvidence);
  const candidate = typeof proof.candidateCommit === 'string' && /^[a-f0-9]{40}$/.test(proof.candidateCommit) &&
    typeof proof.candidateDigest === 'string' && /^[a-f0-9]{64}$/.test(proof.candidateDigest)
    ? { candidateCommit: proof.candidateCommit, candidateDigest: proof.candidateDigest } : null;
  const independent = candidate && proof.review?.verified === true && proof.review.subject !== commanderSubject &&
    !agents.includes(proof.review.subject) && ['TesterIQ', 'RosieEyez'].includes(proof.review.source) &&
    validId(proof.review.subject) && validEvidenceRef(proof.review.evidence) &&
    proof.review.executionEvidence === proof.executionEvidence && proof.review.testEvidence === proof.testEvidence &&
    proof.review.candidateCommit === candidate.candidateCommit && proof.review.candidateDigest === candidate.candidateDigest;
  if (proof.state === 'blocked' || proof.state === 'canceled' || (independent && proof.review.decision === 'rejected')) {
    return { state: 'blocked', blocker: independent && proof.review.decision === 'rejected' ? 'independent_review_rejected' : 'canonical_ticket_blocked' };
  }
  const accepted = evidence && independent && proof.review.decision === 'accepted' && proof.workerQuiescent === true;
  if (accepted && ['verified', 'archived'].includes(proof.state)) {
    const acceptedEvidence = [proof.executionEvidence, proof.testEvidence, proof.review.evidence];
    const archive = proof.archive;
    const archiveVerified = archive?.verified === true && archive.source === 'Guardian' &&
      archive.reviewEvidence === proof.review.evidence && validEvidenceRef(archive.evidence) &&
      archive.candidateDigest === candidate.candidateDigest && validId(archive.receiptId) && Number.isFinite(Date.parse(archive.readbackAt));
    const docs = proof.documentation;
    if (archiveVerified && docs?.verified === true && docs.source === 'Documentation Center' &&
        docs.archiveReceiptId === archive.receiptId && docs.candidateDigest === candidate.candidateDigest &&
        validId(docs.revisionId) && validId(docs.ackId) && validEvidenceRef(docs.evidence) &&
        Date.parse(docs.committedAt) >= Date.parse(archive.readbackAt)) {
      return { state: 'archived', evidence: [...acceptedEvidence, archive.evidence, docs.evidence] };
    }
    return { state: 'accepted', evidence: archiveVerified ? [...acceptedEvidence, archive.evidence] : acceptedEvidence,
      blocker: archiveVerified ? 'documentation_ack_pending' : 'guardian_archive_readback_pending' };
  }
  if (evidence && ['review', 'verified', 'archived'].includes(proof.state)) {
    return { state: 'independent_review', candidate, evidence: [proof.executionEvidence, proof.testEvidence],
      ...(!candidate && { blocker: 'exact_candidate_readback_pending' }) };
  }
  if (validEvidenceRef(proof.executionEvidence)) return { state: 'testing', evidence: [proof.executionEvidence] };
  if (proof.lease?.verified === true && Date.parse(proof.lease.expiresAt) > Date.now()) {
    return { state: proof.lease.working === true ? 'executing' : 'claimed' };
  }
  return { state: 'assigned' };
}

export function summarize(tasks, parent) {
  if (parent.state === 'blocked' || tasks.some(task => task.state === 'blocked')) return 'blocked';
  if (parent.state === 'archived' && tasks.every(task => task.state === 'archived')) return 'archived';
  if (tasks.every(task => ['accepted', 'archived'].includes(task.state))) {
    return ['accepted', 'archived'].includes(parent.state) ? 'accepted' : 'independent_review';
  }
  // A mission can report active execution while downstream DAG nodes still await prerequisites.
  for (const phase of ['executing', 'claimed', 'testing', 'independent_review']) {
    if (tasks.some(task => task.state === phase)) return phase;
  }
  return 'assigned';
}
