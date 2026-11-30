/**
 * collectArchitecture.js — describes how this app is put together.
 *
 * Everything here is derived from the source snapshot and the entity schemas:
 * routes, frontend layers, backend functions, entities with their access
 * rules, the execution flow, and the tests that exist.
 */

function parseRoutes(source) {
  const routes = [];
  if (!source) return routes;
  const pattern = /<Route\s+path="([^"]*)"\s+element=\{([^}]*)\}/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const components = [...match[2].matchAll(/<([A-Z][A-Za-z0-9_]*)/g)].map((item) => item[1]);
    if (!components.length) continue;
    routes.push({
      path: match[1],
      page: components[components.length - 1],
      wrappers: components.slice(0, -1),
    });
  }
  return routes;
}

function groupByLayer(files) {
  const layers = {};
  for (const path of Object.keys(files)) {
    if (!path.startsWith('src/')) continue;
    const parts = path.split('/');
    const key = parts.length > 2 ? parts.slice(0, 2).join('/') : 'src';
    if (!layers[key]) layers[key] = { path: key, files: 0 };
    layers[key].files += 1;
  }
  return Object.values(layers).sort((a, b) => b.files - a.files);
}

function listDirectory(files, prefix, depth = 2) {
  const names = new Set();
  for (const path of Object.keys(files)) {
    if (!path.startsWith(prefix)) continue;
    const rest = path.slice(prefix.length);
    const parts = rest.split('/');
    names.add(parts.length === 1 ? parts[0] : parts[0]);
  }
  return [...names].sort();
}

function accessSummary(schema) {
  const rls = schema?.rls;
  if (!rls) return 'no access rules declared (open)';
  return ['read', 'create', 'update', 'delete']
    .map((operation) => `${operation}: ${rls[operation] === null || rls[operation] === undefined ? 'open' : 'restricted'}`)
    .join(', ');
}

export function collectArchitecture({ files = {}, schemas = {}, exportsList = [], platform = null, appName = 'app' }) {
  const routes = parseRoutes(files['src/App.jsx'] || '');
  const backendFunctions = Object.keys(files)
    .filter((path) => /^base44\/functions\/[^/]+\/entry\.ts$/.test(path))
    .map((path) => path.split('/')[2])
    .sort();
  const sharedModules = Object.keys(files)
    .filter((path) => /^base44\/shared\/[^/]+\.(ts|js|mjs)$/.test(path))
    .map((path) => path.split('/')[2])
    .sort();
  const workflows = Object.keys(files)
    .filter((path) => /^base44\/workflows\/.+\.jsonc$/.test(path))
    .map((path) => path.split('/')[2].replace(/\.jsonc$/, ''))
    .sort();
  const tests = Object.keys(files)
    .filter((path) => /(\.test\.[cm]?[jt]sx?$|^tests\/)/.test(path))
    .sort();
  const entities = Object.keys(schemas)
    .sort()
    .map((name) => {
      const schema = schemas[name]?.schema;
      const properties = schema?.properties || {};
      return {
        entity: name,
        fields: Object.keys(properties).length,
        required: schema?.required || [],
        access: accessSummary(schema),
        exported: (exportsList.find((entry) => entry.entity === name)?.exported) || 0,
      };
    });

  const json = {
    generated_at: new Date().toISOString(),
    app: {
      name: appName,
      id: platform?.app?.id || '',
      url: platform?.app?.url || (typeof window !== 'undefined' ? window.location.origin : ''),
    },
    routes,
    layers: groupByLayer(files),
    backend_functions: backendFunctions,
    shared_modules: sharedModules,
    workflows,
    entities,
    tests,
    execution_flow: [
      'The browser loads the Vite bundle, then src/main.jsx mounts src/App.jsx.',
      'App.jsx holds the router, the auth provider, the data-fetching provider and the toast host.',
      'Public routes render directly; protected routes run through the auth gate, which asks the platform whether a session exists.',
      'A page reads and writes through the platform SDK (base44.entities / base44.functions), which talks to the entity API and the backend functions.',
      'Backend functions run on the platform runtime, read secrets from the environment, and call outside services or the entity API as the service role.',
      'Workflows fire on a schedule or an event and call backend functions or send email.',
      'Realtime entity subscriptions push record changes back into open pages.',
    ],
  };

  const lines = [
    `# Architecture — ${appName}`,
    '',
    `Generated ${json.generated_at}`,
    '',
    '## Routes',
    '',
    '| Path | Page | Wrappers |',
    '| --- | --- | --- |',
    ...routes.map((route) => `| \`${route.path || '/'}\` | ${route.page} | ${route.wrappers.join(', ') || '—'} |`),
    '',
    '## Frontend layers',
    '',
    '| Directory | Files |',
    '| --- | --- |',
    ...json.layers.map((layer) => `| \`${layer.path}\` | ${layer.files} |`),
    '',
    '## Backend functions',
    '',
    `${backendFunctions.length} functions, each at \`base44/functions/<name>/entry.ts\`:`,
    '',
    ...backendFunctions.map((name) => `- \`${name}\``),
    '',
    '## Shared backend modules',
    '',
    ...(sharedModules.length ? sharedModules.map((name) => `- \`base44/shared/${name}\``) : ['- none']),
    '',
    '## Workflows',
    '',
    ...(workflows.length ? workflows.map((name) => `- ${name}`) : ['- none']),
    '',
    '## Entities and access rules',
    '',
    '| Entity | Fields | Access | Records exported |',
    '| --- | --- | --- | --- |',
    ...entities.map((entity) => `| ${entity.entity} | ${entity.fields} | ${entity.access} | ${entity.exported} |`),
    '',
    '## Execution flow',
    '',
    ...json.execution_flow.map((step) => `1. ${step}`),
    '',
    '## Tests',
    '',
    ...(tests.length ? tests.map((path) => `- \`${path}\``) : ['- none found in the working tree']),
    '',
  ];

  return { json, markdown: lines.join('\n') };
}