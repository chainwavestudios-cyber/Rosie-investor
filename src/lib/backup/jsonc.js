/**
 * jsonc.js — reads the .jsonc entity schemas.
 *
 * Entity schemas are JSON with comments allowed. This strips // and block
 * comments (respecting strings, so URLs survive) and trailing commas, then
 * parses. Throws on genuinely malformed input so the collector can record it.
 */

function stripComments(source) {
  let out = '';
  let index = 0;
  let inString = false;
  let quote = '';

  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];

    if (inString) {
      out += char;
      if (char === '\\') {
        out += source[index + 1] ?? '';
        index += 2;
        continue;
      }
      if (char === quote) inString = false;
      index += 1;
      continue;
    }

    if (char === '"' || char === "'") {
      inString = true;
      quote = char;
      out += char;
      index += 1;
      continue;
    }

    if (char === '/' && next === '/') {
      while (index < source.length && source[index] !== '\n') index += 1;
      continue;
    }

    if (char === '/' && next === '*') {
      index += 2;
      while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) index += 1;
      index += 2;
      continue;
    }

    out += char;
    index += 1;
  }

  return out;
}

export function parseJsonc(text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('empty schema');
  const withoutComments = stripComments(text);
  const withoutTrailingCommas = withoutComments.replace(/,\s*([}\]])/g, '$1');
  return JSON.parse(withoutTrailingCommas);
}

export function safeParseJson(text, fallback = null) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}