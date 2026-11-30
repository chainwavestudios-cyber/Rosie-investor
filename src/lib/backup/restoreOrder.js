/**
 * restoreOrder.js — the order records must be inserted in.
 *
 * A record that points at another record (a lead that belongs to a campaign,
 * an email that belongs to a contact) has to be inserted after its parent, or
 * the foreign key will not resolve. References are read straight off the schema
 * field names, then the entities are topologically sorted. Cycles are broken
 * alphabetically and reported so a restorer knows what to null out first.
 */

const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

function referenceTargets(entityNames) {
  const byNormalized = new Map();
  for (const name of entityNames) byNormalized.set(normalize(name), name);
  return byNormalized;
}

function parentsOf(entity, properties, byNormalized, entityNames) {
  const parents = new Set();
  for (const field of Object.keys(properties || {})) {
    let base = field.replace(/Json$/, '');
    if (!/(Id|Ids)$/.test(base)) continue;
    base = base.replace(/Ids$/, '').replace(/Id$/, '');
    const normalized = normalize(base);
    if (!normalized) continue;

    let match = byNormalized.get(normalized);
    if (!match) {
      // A prefixed reference (sourceFronterLeadId, migratedDebtLeadId) ends with
      // the entity name — take the longest entity name that matches the tail.
      const candidates = entityNames
        .filter((name) => normalized.endsWith(normalize(name)))
        .sort((a, b) => b.length - a.length);
      match = candidates[0];
    }
    if (match && match !== entity) parents.add(match);
  }
  return parents;
}

export function buildRestoreOrder(schemas = {}, exportsList = []) {
  const entityNames = Object.keys(schemas).sort();
  const byNormalized = referenceTargets(entityNames);
  const parents = new Map();
  for (const name of entityNames) {
    const properties = schemas[name]?.schema?.properties || {};
    parents.set(name, parentsOf(name, properties, byNormalized, entityNames));
  }

  const order = [];
  const state = new Map();
  const cycles = [];

  const visit = (name, trail) => {
    const current = state.get(name);
    if (current === 'done') return;
    if (current === 'visiting') {
      cycles.push([...trail.slice(trail.indexOf(name)), name]);
      return;
    }
    state.set(name, 'visiting');
    for (const parent of [...(parents.get(name) || [])].sort()) {
      if (parent !== name) visit(parent, [...trail, name]);
    }
    state.set(name, 'done');
    order.push(name);
  };

  for (const name of entityNames) visit(name, []);

  const tables = {};
  for (const name of entityNames) {
    const entry = exportsList.find((item) => item.entity === name) || {};
    const schema = schemas[name]?.schema;
    tables[name] = {
      entity: name,
      depends_on: [...(parents.get(name) || [])].sort(),
      total: entry.total ?? 0,
      exported: entry.exported ?? 0,
      truncated: !!entry.truncated,
      scope: entry.scope || 'none',
      note: entry.note || '',
      access: schema?.rls || null,
    };
  }

  return {
    generated_at: new Date().toISOString(),
    order,
    tables,
    cycles: cycles.map((cycle) => [...new Set(cycle)]),
    note:
      'Insert in this order: every table appears after the tables it references. ' +
      'Break a reported cycle by inserting the parent rows with the reference null, then updating it.',
  };
}