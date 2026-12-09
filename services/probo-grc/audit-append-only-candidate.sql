-- Candidate only: reviewed staging migration, never auto-applied.
-- Run through psql with -v expected_database=... -v expected_owner=...
-- This protects normal DML, not a database owner capable of disabling triggers.
\set ON_ERROR_STOP on
\if :{?expected_database}
\else
  \echo 'expected_database required'
  \quit 3
\endif
\if :{?expected_owner}
\else
  \echo 'expected_owner required'
  \quit 3
\endif
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
SELECT set_config('rosie.audit_guard.expected_database', :'expected_database', true);
SELECT set_config('rosie.audit_guard.expected_owner', :'expected_owner', true);
DO $guard$
DECLARE actual_owner text;
BEGIN
  IF current_database() <> current_setting('rosie.audit_guard.expected_database')
     OR current_user <> current_setting('rosie.audit_guard.expected_owner') THEN
    RAISE EXCEPTION 'audit guard target mismatch';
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
