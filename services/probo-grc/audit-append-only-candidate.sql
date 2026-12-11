-- Candidate only: reviewed staging migration, never auto-applied.
-- Required: independently authorized manifest with database, owner, project,
-- branch and endpoint; verify provider metadata and protected connection before
-- opening psql. The in-session Neon tuple is a second guard, not authorization.
-- Disposable CI supplies synthetic GUCs only to exercise the comparisons.
-- This protects normal DML, not a database owner capable of disabling triggers.
\set ON_ERROR_STOP on
\if :{?expected_database}
\else
  DO $missing$ BEGIN RAISE EXCEPTION 'expected_database required'; END $missing$;
\endif
\if :{?expected_owner}
\else
  DO $missing$ BEGIN RAISE EXCEPTION 'expected_owner required'; END $missing$;
\endif
\if :{?expected_project}
\else
  DO $missing$ BEGIN RAISE EXCEPTION 'expected_project required'; END $missing$;
\endif
\if :{?expected_branch}
\else
  DO $missing$ BEGIN RAISE EXCEPTION 'expected_branch required'; END $missing$;
\endif
\if :{?expected_endpoint}
\else
  DO $missing$ BEGIN RAISE EXCEPTION 'expected_endpoint required'; END $missing$;
\endif
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
SELECT set_config('rosie.audit_guard.expected_database', :'expected_database', true);
SELECT set_config('rosie.audit_guard.expected_owner', :'expected_owner', true);
SELECT set_config('rosie.audit_guard.expected_project', :'expected_project', true);
SELECT set_config('rosie.audit_guard.expected_branch', :'expected_branch', true);
SELECT set_config('rosie.audit_guard.expected_endpoint', :'expected_endpoint', true);
DO $guard$
DECLARE actual_owner text;
BEGIN
  IF current_database() <> current_setting('rosie.audit_guard.expected_database')
     OR current_user <> current_setting('rosie.audit_guard.expected_owner') THEN
    RAISE EXCEPTION 'audit guard target mismatch';
  END IF;
  IF nullif(current_setting('rosie.audit_guard.expected_project'), '') IS NULL
     OR nullif(current_setting('rosie.audit_guard.expected_branch'), '') IS NULL
     OR nullif(current_setting('rosie.audit_guard.expected_endpoint'), '') IS NULL
     OR current_setting('neon.project_id', true) IS DISTINCT FROM current_setting('rosie.audit_guard.expected_project')
     OR current_setting('neon.branch_id', true) IS DISTINCT FROM current_setting('rosie.audit_guard.expected_branch')
     OR current_setting('neon.endpoint_id', true) IS DISTINCT FROM current_setting('rosie.audit_guard.expected_endpoint') THEN
    RAISE EXCEPTION 'audit guard project/branch/endpoint mismatch';
  END IF;
  SELECT pg_get_userbyid(relowner) INTO actual_owner
    FROM pg_class WHERE oid=to_regclass('public.audit_log_entries') AND relkind='r';
  IF actual_owner IS DISTINCT FROM current_user THEN
    RAISE EXCEPTION 'audit table missing or unexpected owner';
  END IF;
  IF (SELECT count(*) FROM information_schema.columns
      WHERE table_schema='public' AND table_name='audit_log_entries'
        AND column_name IN ('id','tenant_id','organization_id','metadata')) <> 4 THEN
    RAISE EXCEPTION 'unexpected audit table shape';
  END IF;
END $guard$;
CREATE SCHEMA IF NOT EXISTS rosie_probo_audit_guard;
DO $guard$
BEGIN
  IF (SELECT pg_get_userbyid(nspowner) FROM pg_namespace
      WHERE nspname='rosie_probo_audit_guard') IS DISTINCT FROM current_user THEN
    RAISE EXCEPTION 'unexpected guard schema owner';
  END IF;
END $guard$;
REVOKE ALL ON SCHEMA rosie_probo_audit_guard FROM PUBLIC;
CREATE OR REPLACE FUNCTION rosie_probo_audit_guard.reject_mutation_v1()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER
SET search_path=pg_catalog AS $fn$
BEGIN
  RAISE EXCEPTION USING ERRCODE='42501',
    MESSAGE='audit records are append-only; use a new corrective observation';
END $fn$;
REVOKE ALL ON FUNCTION rosie_probo_audit_guard.reject_mutation_v1() FROM PUBLIC;
CREATE OR REPLACE TRIGGER rosie_audit_append_only_v1
BEFORE UPDATE OR DELETE OR TRUNCATE ON public.audit_log_entries
FOR EACH STATEMENT EXECUTE FUNCTION rosie_probo_audit_guard.reject_mutation_v1();
ALTER TABLE public.audit_log_entries ENABLE ALWAYS TRIGGER rosie_audit_append_only_v1;
COMMIT;
-- Required independent checks before release:
-- append via actual Probo app, deny update/delete/truncate through runtime role,
-- exact existing row/hash reconciliation, vendor migration/retention compatibility,
-- separate custody role and independently retained signed external hash checkpoints.
-- Owner/DDL access remains a bypass: never represent this trigger as WORM.
