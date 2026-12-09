import { base44 } from '@/api/base44Client';

export async function logEvent({
  agencyId,
  user,
  entityType,
  entityId,
  entityLabel,
  action,
  field = '',
  oldValue = '',
  newValue = '',
  sourceType = 'agent_input',
  sourceRef = '',
  detail = '',
}) {
  if (!agencyId) return;
  await base44.entities.AuditEvent.create({
    agency_id: agencyId,
    entity_type: entityType,
    entity_id: entityId || '',
    entity_label: entityLabel || '',
    action,
    field,
    old_value: String(oldValue ?? '').slice(0, 400),
    new_value: String(newValue ?? '').slice(0, 400),
    source_type: sourceType,
    source_ref: sourceRef,
    detail,
    actor_name: user?.full_name || user?.email || 'Unknown',
    actor_id: user?.id || '',
  });
}