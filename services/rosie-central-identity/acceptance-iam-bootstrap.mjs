import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import pg from 'pg';
import {getMigrations} from 'better-auth/db/migration';
import {nativeOperatorTables} from './native-operator-migrate.mjs';
import {acceptanceHost} from './native-host-config.mjs';
import {createNativeIdentityWithPool} from './native-operator-auth.mjs';
import {randomBytes} from 'node:crypto';

const scope = `DO $scope$ BEGIN
  IF current_database()<>'rosie_cloud_identity' OR current_user<>'rosie_native_owner'
     OR (SELECT datdba FROM pg_database WHERE datname=current_database())<>'rosie_native_owner'::regrole
     OR NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='rosie_iam_runtime' AND rolcanlogin AND NOT rolinherit
         AND NOT rolsuper AND NOT rolbypassrls AND NOT rolcreatedb AND NOT rolcreaterole AND NOT rolreplication)
     OR EXISTS (SELECT FROM pg_auth_members WHERE member='rosie_iam_runtime'::regrole)
     OR to_regnamespace('rosie_clean_acceptance_iam') IS NOT NULL
     OR EXISTS (SELECT FROM pg_class WHERE relnamespace='public'::regnamespace AND relkind IN ('r','p','v','m','S','f'))
  THEN RAISE EXCEPTION 'fresh_acceptance_identity_database_and_runtime_required'; END IF;
END $scope$`;

// Each checked-in native SQL file contains a guard and ordinary table/privilege DDL.
// Preserve semicolons inside its guard, and let the caller own the transaction.
function nativeDdlParts(text) {
  const cleaned=text.replaceAll('\r\n','\n').replace(/^--[^\n]*$/gm,'').replace(/^\s*(BEGIN|COMMIT);\s*$/gm,'').trim();
  const guard=cleaned.match(/^DO (\$(?:\w+)?\$)[\s\S]*?END \1;/i);
  if(!guard)throw Error('native_iam_guard_missing');
  const ordinary=cleaned.slice(guard[0].length).split(';').map(s=>s.trim()).filter(Boolean);
  if(ordinary.some(s=>! /^(CREATE (TABLE|INDEX)|REVOKE|GRANT)\s/i.test(s))) throw Error('unrecognized_native_iam_ddl');
  return [guard[0].slice(0,-1),...ordinary];
}

export async function acceptanceIamStatements(ownerPool) {
  const identity=createNativeIdentityWithPool(ownerPool,randomBytes(48).toString('hex'),acceptanceHost.origin);
  const migration=await getMigrations(identity.auth.options);
  const expected=['account','rateLimit','session','twoFactor','user','verification'];
  if(JSON.stringify(migration.toBeCreated.map(v=>v.table).sort())!==JSON.stringify(expected))
    throw Error('clean_better_auth_database_required');
  const compiled=(await migration.compileMigrations()).split(';').map(s=>s.trim()).filter(Boolean);
  if(compiled.some(s=>! /^create (?:unique )?(table|index) /i.test(s))) throw Error('unexpected_better_auth_ddl');
  const statements=[scope,'SET LOCAL search_path TO public,pg_catalog',
    'REVOKE CREATE ON SCHEMA public FROM PUBLIC,rosie_iam_runtime',
    'GRANT USAGE ON SCHEMA public TO rosie_iam_runtime',...compiled,...nativeOperatorTables];
  for(const file of ['customer-foundation.sql','core/customer-announcements.sql','native-login-alias.sql'])
    statements.push(...nativeDdlParts(await readFile(new URL(file,import.meta.url),'utf8')));
  statements.push(
    'GRANT SELECT ON public."user",public.account,public.native_core_operator_grants TO rosie_iam_runtime',
    'GRANT UPDATE ("twoFactorEnabled","updatedAt") ON public."user" TO rosie_iam_runtime',
    'GRANT UPDATE (password,"updatedAt") ON public.account TO rosie_iam_runtime',
    'GRANT SELECT,INSERT ON public.native_core_mfa_sessions TO rosie_iam_runtime',
    'GRANT SELECT,INSERT,UPDATE,DELETE ON public."session",public."twoFactor",public."rateLimit",public.verification TO rosie_iam_runtime',
    'CREATE SCHEMA rosie_clean_acceptance_iam',
    'REVOKE ALL ON SCHEMA rosie_clean_acceptance_iam FROM PUBLIC,rosie_iam_runtime'
  );
  return statements;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  let ownerPool;
  try {
    const url=new URL(process.env.ROSIE_ACCEPTANCE_IAM_OWNER_DATABASE_URL||'about:blank');
    if(url.protocol!=='postgresql:'||url.hostname!==acceptanceHost.neonHost||url.username!=='rosie_native_owner'||
       !url.password||url.port||url.hash||url.pathname!=='/rosie_cloud_identity'||url.search!=='?sslmode=verify-full')
      throw Error('fresh_owner_target_required');
    ownerPool=new pg.Pool({connectionString:url.href,max:1,connectionTimeoutMillis:6000});
    const statements=await acceptanceIamStatements(ownerPool);
    const client=await ownerPool.connect();
    try {
      await client.query('BEGIN');
      for(const statement of statements)await client.query(statement);
      await client.query('COMMIT');
      console.log('Fresh acceptance IAM schema and runtime privileges initialized');
    }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
  }catch{console.error('Fresh acceptance IAM initialization failed');process.exitCode=1;}
  finally{if(ownerPool)await ownerPool.end();}
}
