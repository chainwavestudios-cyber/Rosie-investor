// The host supplies actor from getOperator(request) after verifying the current
// session, MFA, and unexpired operator and workspace grants. No client-supplied
// role, tenant, session cookie contents, header, or query parameter belongs here.
const dimensions = Object.freeze({
  applications: ['app_key', 'connection_status', 'lifecycle'],
  health: ['app_key', 'status'],
  billing: ['app_key', 'subscription_status'],
  events: ['app_key'],
  usage: ['app_key'],
});
const datasets = Object.keys(dimensions);

export function unavailableOperationsData() {
  return {
    ...Object.fromEntries(datasets.map(name => [name, []])),
    availability: Object.fromEntries(datasets.map(name => [name, false])),
  };
}

const queries = new Map(Object.entries(dimensions).map(([name, fields]) => {
  const columns = fields.join(', ');
  // Checking database and effective role in the same statement prevents a
  // miswired pool (including an owner connection) being used as a fallback.
  return [name, `SELECT CASE
    WHEN current_database() = 'rosie_core_native_staging' AND current_user = 'rosie_core_ops_reader'
    THEN (SELECT COALESCE(jsonb_agg(to_jsonb(entry) ORDER BY ${columns}), '[]'::jsonb)
          FROM (SELECT ${columns}, record_count::text AS record_count
                FROM rosie_core_ops.${name} ORDER BY ${columns} LIMIT 3001) entry)
    END AS records`];
}));

function projection(name, records) {
  // With nineteen listed products plus the catch-all, even the registry's
  // full combination of public dimensions fits below this limit.
  if (!Array.isArray(records) || records.length > 3000) throw new Error('unavailable_operations_projection');
  return records.map(row => {
    const item = {};
    for (const key of dimensions[name]) {
      const value = row[key];
      if (typeof value !== 'string' || !/^[a-z][a-z0-9_]{0,79}$/.test(value)) {
        throw new Error('invalid_operations_dimension');
      }
      item[key] = value;
    }
    const count = Number(row.record_count);
    if (!/^\d{1,16}$/.test(String(row.record_count)) || !Number.isSafeInteger(count)) {
      throw new Error('invalid_operations_count');
    }
    return { ...item, record_count: count };
  });
}

export async function loadOperationsData(pool, actor) {
  const result = unavailableOperationsData();
  if (actor?.active !== true || actor.grant !== 'administrator' || actor.mfaReady !== true ||
      actor.environment !== 'staging' || typeof actor.subject !== 'string' || !actor.subject.trim() ||
      typeof actor.organization !== 'string' || !actor.organization.trim() || typeof pool?.query !== 'function') {
    return result;
  }
  const reads = await Promise.allSettled(datasets.map(async name => {
    const { rows } = await pool.query(queries.get(name));
    if (rows.length !== 1) throw new Error('invalid_operations_readback');
    return projection(name, rows[0].records);
  }));
  reads.forEach((read, index) => {
    if (read.status === 'fulfilled') {
      const name = datasets[index];
      result[name] = read.value;
      result.availability[name] = true;
    }
  });
  return result;
}
