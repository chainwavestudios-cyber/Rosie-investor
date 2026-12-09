-- Disposable CI fixture ONLY; not the Probo staging or production database.
\set ON_ERROR_STOP on
CREATE TABLE public.audit_log_entries (
 id text PRIMARY KEY,
 tenant_id text NOT NULL,
 organization_id text NOT NULL,
 metadata jsonb NOT NULL
);
INSERT INTO public.audit_log_entries VALUES ('existing','fixture-tenant','fixture-org','{"before":true}');
