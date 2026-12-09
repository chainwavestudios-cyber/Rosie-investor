\set ON_ERROR_STOP on
DO $test$
BEGIN
 IF (SELECT metadata FROM public.audit_log_entries WHERE id='existing') IS DISTINCT FROM '{"before":true}'::jsonb THEN
   RAISE EXCEPTION 'existing evidence changed';
 END IF;
 INSERT INTO public.audit_log_entries VALUES ('append','fixture-tenant','fixture-org','{"after":true}') ON CONFLICT DO NOTHING;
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
 IF (SELECT count(*) FROM public.audit_log_entries) <> 2 THEN RAISE EXCEPTION 'unexpected audit row count'; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.audit_log_entries'::regclass
    AND tgname='rosie_audit_append_only_v1' AND tgenabled='A') THEN
   RAISE EXCEPTION 'guard not enabled always';
 END IF;
END $test$;
SELECT 'append, update/delete/truncate refusal, preservation and trigger mode passed' AS result;
