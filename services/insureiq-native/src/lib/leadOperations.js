export const normalizeState = value => String(value || '').trim().toUpperCase();
export const normalizeProduct = value => String(value || '').trim().toLowerCase();
export function isLicensedForLead(producer, lead) {
  const state = normalizeState(lead.state);
  return producer?.license_verified === true && Boolean(state) &&
    (producer.licensed_states || []).some(s => normalizeState(s) === state);
}
export function canRouteToProducer(producer, lead, { product = '', maxLoad = 0, load = 0 } = {}) {
  if (!producer || !['admin', 'manager', 'agent'].includes(producer.seat_role) || producer.seat_type === 'assistant' || producer.routing_disabled) return false;
  if (!isLicensedForLead(producer, lead)) return false;
  const requested = normalizeProduct(product || lead.product_interest);
  if (requested && !(producer.product_specializations || []).some(v => normalizeProduct(v) === requested)) return false;
  return !(maxLoad > 0 && load >= maxLoad);
}
export function verifiedScreening(event, lead) {
  if (!event || !lead || event.agency_id !== lead.agency_id || event.lead_id !== lead.id || event.service !== 'dnc_litigator' || event.provider !== 'landlineremover') return false;
  if (event.status !== 'settled' || event.result !== 'clear' || !event.provider_http_status || event.provider_http_status >= 300) return false;
  if (!['federal_dnc','state_dnc','tcpa_litigator'].every(k => event.findings?.[k] === 'clear')) return false;
  const eventPhone = String(event.findings?.screened_phone || '').replace(/\D/g, '').slice(-10);
  const leadPhone = String(lead.phone || '').replace(/\D/g, '').slice(-10);
  return eventPhone.length === 10 && eventPhone === leadPhone;
}
export function crmMetrics(leads, prospects, clients) {
  const today = new Date().toISOString().slice(0, 10);
  const due = prospects.filter(p => !p.converted_client_id && p.next_action_date && p.next_action_date <= today);
  return {
    leads: leads.length, awaitingScreen: leads.filter(l => l.status === 'validated' && (l.dnc_status !== 'clear' || l.litigation_status !== 'clear')).length,
    assigned: leads.filter(l => l.status === 'assigned').length,
    prospects: prospects.filter(p => !p.converted_client_id).length,
    hot: prospects.filter(p => !p.converted_client_id && (p.heat === 'hot' || Number(p.intent_score || 0) >= 70)).length,
    followupsDue: due.length,
    clients: clients.length,
    premium: clients.reduce((sum, c) => sum + Math.max(0, Number(c.annual_premium) || 0), 0),
  };
}
