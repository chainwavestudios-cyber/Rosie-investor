export const PROSPECT_STAGES = [
  { key: 'new', label: 'New' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'qualifying', label: 'Qualifying' },
  { key: 'intent', label: 'Intent' },
  { key: 'proposal', label: 'Proposal' },
  { key: 'decision', label: 'Decision' },
];

export const CLIENT_STAGES = [
  { key: 'onboarding', label: 'Onboarding' },
  { key: 'active', label: 'Active' },
  { key: 'review', label: 'Review due' },
  { key: 'lapsed', label: 'Lapsed' },
];

export const SOURCE_LABELS = {
  agent_input: 'Agent entered',
  csv_import: 'CSV import',
  system: 'System',
  ai_inference: 'AI inference',
  call_transcript: 'Call transcript',
  knowledge_base: 'Knowledge base',
  external_check: 'External check',
};

export const ACTION_LABELS = {
  created: 'Created',
  updated: 'Updated',
  assigned: 'Assigned',
  validated: 'Validated',
  ai_inferred: 'AI inferred',
  converted: 'Converted',
  learned: 'Learned',
  stage_changed: 'Stage changed',
  ingested: 'Ingested',
};

export function heatTone(heat) {
  if (heat === 'hot') return 'hot';
  if (heat === 'warm') return 'warm';
  if (heat === 'cooling') return 'cold';
  return 'cold';
}

export function money(value) {
  const n = Number(value) || 0;
  return `$${n.toLocaleString('en-US')}`;
}

export function shortDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function initialsOf(name) {
  return String(name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}