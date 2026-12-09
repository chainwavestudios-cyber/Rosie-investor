import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

// The existing Render npm install/start commands are sufficient. Feature-off
// builds do not install native dependencies, contact its DB or build its UI.
if (process.env.INSUREIQ_NATIVE_ENABLED !== 'true') {
  console.log('Native app feature is disabled; original relay build preserved.');
  process.exit(0);
}
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 14)) throw Error('Native app requires Node >=22.14.0');
if (process.env.INSUREIQ_ENVIRONMENT !== 'staging') throw Error('Combined-host acceptance build requires the isolated staging environment');
const root = fileURLToPath(new URL('../insureiq-native/', import.meta.url));
function run(command, args, extraEnv = {}) {
  const result = spawnSync(command, args, {cwd:root,stdio:'inherit',env:{...process.env,...extraEnv}});
  if (result.error || result.status !== 0) { console.error('Native acceptance build step failed.'); process.exit(1); }
}
run('npm', ['ci','--include=dev','--ignore-scripts','--no-audit','--no-fund']);
run('npm', ['run','build']);
run('npm', ['test']);
run(process.execPath, ['--test','server/data/store.integration.test.mjs'], {INSURE_DB_INTEGRATION:'1'});
console.log('Native app build, focused tests and isolated database verification passed.');
