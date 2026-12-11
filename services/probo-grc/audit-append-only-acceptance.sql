\set ON_ERROR_STOP on
DO $test$
BEGIN
 IF (SELECT metadata FROM public.audit_log_entries WHERE id='existing') IS DISTINCT FROM '{"before":true}'::jsonb THEN
   RAISE EXCEPTION 'existing evidence changed';
 END IF;
 INSERT INTO public.audit_log_entries
   VALUES ('append','fixture-tenant','fixture-org','fixture-actor','fixture-type','fixture-action','fixture-resource','fixture-id','{"after":true}','2026-01-01T00:00:01Z')
   ON CONFLICT (id) DO NOTHING;
 BEGIN
   UPDATE public.audit_log_entries SET metadata='{}' WHERE id='existing';
   RAISE EXCEPTION 'UPDATE unexpectedly succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
   DELETE FROM public.audit_log_entries WHERE id='existing';
   RAISE EXCEPTION 'DELETE unexpectedly succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
   TRUNCATE public.audit_log_entries;
   RAISE EXCEPTION 'TRUNCATE unexpectedly succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 -- PostgreSQL RI cascades invoke the child guard. A supported organization
 -- deletion or identifier change would also be blocked; require owner review.
 BEGIN
   DELETE FROM public.organizations WHERE id='fixture-org';
   RAISE EXCEPTION 'cascading organization DELETE unexpectedly succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
   UPDATE public.organizations SET id='fixture-org-renamed' WHERE id='fixture-org';
   RAISE EXCEPTION 'cascading organization UPDATE unexpectedly succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF (SELECT count(*) FROM public.organizations) <> 1 OR
    NOT EXISTS(SELECT 1 FROM public.organizations WHERE id='fixture-org') THEN
   RAISE EXCEPTION 'organization not preserved';
 END IF;
 IF (SELECT count(*) FROM public.audit_log_entries) <> 2 OR
    (SELECT count(*) FROM public.audit_log_entries WHERE organization_id='fixture-org' AND tenant_id='fixture-tenant') <> 2 THEN
   RAISE EXCEPTION 'unexpected audit scope or row count';
 END IF;
 IF (SELECT metadata FROM public.audit_log_entries WHERE id='existing') IS DISTINCT FROM '{"before":true}'::jsonb OR
    (SELECT metadata FROM public.audit_log_entries WHERE id='append') IS DISTINCT FROM '{"after":true}'::jsonb THEN
   RAISE EXCEPTION 'audit metadata changed';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.audit_log_entries'::regclass
    AND tgname='rosie_audit_append_only_v1' AND tgenabled='A') THEN
   RAISE EXCEPTION 'guard not enabled always';
 END IF;
END $test$;
SELECT 'append, direct and cascaded mutation refusal, organization/evidence preservation and trigger mode passed' AS result;
