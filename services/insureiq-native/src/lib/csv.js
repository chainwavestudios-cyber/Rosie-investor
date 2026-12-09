function splitLine(line) {
  const cells = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === ',' && !quoted) {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells.map((c) => c.trim());
}

const ALIASES = {
  full_name: ['full_name', 'name', 'full name', 'contact', 'contact name', 'first last'],
  email: ['email', 'email address', 'e-mail'],
  phone: ['phone', 'phone number', 'mobile', 'cell', 'cell phone'],
  city: ['city', 'town'],
  state: ['state', 'st'],
  source: ['source', 'lead source', 'origin'],
};

const KEYS = Object.keys(ALIASES);

export function parseLeadCsv(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return { rows: [], skipped: 0 };

  const header = splitLine(lines[0]).map((h) => h.toLowerCase().replace(/[_-]+/g, ' ').trim());
  const map = {};
  header.forEach((cell, index) => {
    for (const key of KEYS) {
      if (ALIASES[key].includes(cell) && map[key] === undefined) map[key] = index;
    }
  });

  const rows = [];
  let skipped = 0;
  for (const line of lines.slice(1)) {
    const cells = splitLine(line);
    const row = {};
    for (const key of KEYS) {
      row[key] = map[key] === undefined ? '' : cells[map[key]] || '';
    }
    if (!row.full_name && !row.phone && !row.email) {
      skipped += 1;
      continue;
    }
    if (!row.full_name) row.full_name = row.email || row.phone;
    rows.push(row);
  }
  return { rows, skipped };
}