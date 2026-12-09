-- Disposable CI fixture ONLY. Mirrors the observed Probo audit table columns
-- and organization cascade relationship, not the entire vendor schema.
\set ON_ERROR_STOP on
CREATE TABLE public.organizations (id text PRIMARY KEY);
INSERT INTO public.organizations VALUES ('fixture-org');
CREATE TABLE public.audit_log_entries (
 id text PRIMARY KEY,
 tenant_id text NOT NULL,
 organization_id text NOT NULL REFERENCES public.organizations(id) ON UPDATE CASCADE ON DELETE CASCADE,
 actor_id text NOT NULL,
 actor_type text NOT NULL,
 action text NOT NULL,
 resource_type text NOT NULL,
 resource_id text NOT NULL,
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL
);
INSERT INTO public.audit_log_entries VALUES ('existing','fixture-tenant','fixture-org','fixture-actor','fixture-type','fixture-action','fixture-resource','fixture-id','{"before":true}','2026-01-01T00:00:00Z');
