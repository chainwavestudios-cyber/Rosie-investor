/**
 * collectRuntime.js — captures the compiled assets the app actually served.
 *
 * The build output is read from the live page: every same-origin script and
 * stylesheet it loaded. Source maps are skipped and any single asset over
 * 20 MB is left out. Failures are recorded, never thrown, so a blocked asset
 * cannot stop the archive.
 */

const MAX_FILE_BYTES = 20 * 1024 * 1024;

function assetUrls() {
  const urls = new Set();
  document.querySelectorAll('script[src]').forEach((element) => {
    const src = element.getAttribute('src');
    if (src) urls.add(src);
  });
  document.querySelectorAll('link[href]').forEach((element) => {
    const rel = (element.getAttribute('rel') || '').toLowerCase();
    const href = element.getAttribute('href');
    if (!href) return;
    if (rel.includes('stylesheet') || rel.includes('modulepreload') || rel.includes('preload')) urls.add(href);
  });
  return [...urls];
}

export async function collectRuntime(onProgress = () => {}) {
  const files = {};
  const meta = {
    collected_at: new Date().toISOString(),
    origin: window.location.origin,
    page: window.location.pathname + window.location.search,
    assets: [],
    skipped: [],
    failures: [],
    file_count: 0,
  };

  const urls = assetUrls();
  onProgress(`Capturing build output (${urls.length} assets)…`);

  for (const raw of urls) {
    let absolute;
    try {
      absolute = new URL(raw, window.location.href);
    } catch {
      continue;
    }
    if (absolute.pathname.endsWith('.map')) {
      meta.skipped.push({ url: absolute.href, reason: 'source map' });
      continue;
    }
    if (absolute.origin !== window.location.origin) {
      meta.skipped.push({ url: absolute.href, reason: 'cross-origin' });
      continue;
    }
    try {
      const response = await fetch(absolute.href, { credentials: 'include', cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (text.length > MAX_FILE_BYTES) {
        meta.skipped.push({ url: absolute.href, reason: 'larger than 20 MB' });
        continue;
      }
      const path = decodeURIComponent(absolute.pathname.replace(/^\/+/, '')) || 'index.html';
      files[path] = text;
      meta.assets.push({ url: absolute.href, path, bytes: text.length });
    } catch (error) {
      meta.failures.push({ url: absolute.href, error: String(error?.message || error) });
    }
  }

  // The page markup itself is part of what the app serves.
  if (!files['index.html']) {
    try {
      const html = `<!doctype html>\n${document.documentElement.outerHTML}`;
      files['index.html'] = html;
      meta.assets.push({ url: window.location.href, path: 'index.html', bytes: html.length, note: 'serialized from the live DOM' });
    } catch {
      meta.failures.push({ url: window.location.href, error: 'could not serialize the live page' });
    }
  }

  meta.file_count = Object.keys(files).length;
  onProgress(`Build output captured (${meta.file_count} files).`);
  return { files, meta };
}