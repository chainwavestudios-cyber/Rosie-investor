BEGIN;

DO $$ BEGIN
  IF current_database() NOT IN ('insureiq_native_staging','insureiq_native_production') THEN
    RAISE EXCEPTION 'Run this migration only in the isolated native InsureIQ database';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='insureiq_native_runtime'
    AND NOT rolsuper AND NOT rolbypassrls AND NOT rolcreaterole AND NOT rolcreatedb) THEN
    RAISE EXCEPTION 'Provision the restricted insureiq_native_runtime role before migration';
  END IF;
  IF current_user='insureiq_native_runtime' THEN
    RAISE EXCEPTION 'The runtime must not own its schema';
  END IF;
END $$;

CREATE SCHEMA IF NOT EXISTS insureiq_native;
REVOKE ALL ON SCHEMA insureiq_native FROM PUBLIC;

CREATE TABLE IF NOT EXISTS insureiq_native.schema_version (
  version integer PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT statement_timestamp()
);

CREATE TABLE IF NOT EXISTS insureiq_native.agency_binding (
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  agency_id text NOT NULL CHECK(length(agency_id) BETWEEN 1 AND 128),
  environment text NOT NULL CHECK(environment IN ('staging','production')),
  created_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  PRIMARY KEY(tenant_id,workspace_id),
  UNIQUE(workspace_id),
  UNIQUE(tenant_id,agency_id)
);

CREATE TABLE IF NOT EXISTS insureiq_native.entity_record (
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  entity text NOT NULL CHECK(entity ~ '^[A-Za-z][A-Za-z0-9]{0,63}$'),
  id text NOT NULL CHECK(id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'),
  data jsonb NOT NULL CHECK(jsonb_typeof(data)='object' AND octet_length(data::text)<=262144),
  source_kind text NOT NULL DEFAULT 'native_user' CHECK(source_kind IN ('native_user','core_binding','native_system','client_annotation','verified_provider','verified_recovery')),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
  PRIMARY KEY(tenant_id,workspace_id,entity,id),
  FOREIGN KEY(tenant_id,workspace_id) REFERENCES insureiq_native.agency_binding(tenant_id,workspace_id),
  CHECK(NOT data ?| ARRAY['id','agency_id','created_date','updated_date','__proto__','constructor','prototype'])
);
CREATE INDEX IF NOT EXISTS native_entity_lookup ON insureiq_native.entity_record(tenant_id,workspace_id,entity,updated_at DESC,id);
CREATE UNIQUE INDEX IF NOT EXISTS native_client_prospect_once ON insureiq_native.entity_record(tenant_id,workspace_id,(data->>'prospect_id'))
  WHERE entity='Client' AND COALESCE(data->>'prospect_id','')<>'';
CREATE UNIQUE INDEX IF NOT EXISTS native_prospect_lead_once ON insureiq_native.entity_record(tenant_id,workspace_id,(data->>'lead_id'))
  WHERE entity='Prospect' AND COALESCE(data->>'lead_id','')<>'';

CREATE TABLE IF NOT EXISTS insureiq_native.mutation_audit (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  seat_id uuid NOT NULL,
  entity text NOT NULL,
  entity_id text NOT NULL,
  action text NOT NULL,
  changed_fields text[] NOT NULL DEFAULT '{}',
  occurred_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  FOREIGN KEY(tenant_id,workspace_id) REFERENCES insureiq_native.agency_binding(tenant_id,workspace_id)
);

CREATE TABLE IF NOT EXISTS insureiq_native.product_session (
  digest text PRIMARY KEY CHECK(digest ~ '^[a-f0-9]{64}$'),
  ciphertext text NOT NULL CHECK(length(ciphertext) BETWEEN 20 AND 32768),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT statement_timestamp()
);
CREATE INDEX IF NOT EXISTS native_session_expiry ON insureiq_native.product_session(expires_at);

ALTER TABLE insureiq_native.agency_binding ENABLE ROW LEVEL SECURITY;
ALTER TABLE insureiq_native.agency_binding FORCE ROW LEVEL SECURITY;
ALTER TABLE insureiq_native.entity_record ENABLE ROW LEVEL SECURITY;
ALTER TABLE insureiq_native.entity_record FORCE ROW LEVEL SECURITY;
ALTER TABLE insureiq_native.mutation_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE insureiq_native.mutation_audit FORCE ROW LEVEL SECURITY;

DO $$ DECLARE relation text; BEGIN
  FOREACH relation IN ARRAY ARRAY['agency_binding','entity_record','mutation_audit'] LOOP
    IF NOT EXISTS (SELECT FROM pg_policies WHERE schemaname='insureiq_native' AND tablename=relation AND policyname='native_workspace_scope') THEN
      EXECUTE format('CREATE POLICY native_workspace_scope ON insureiq_native.%I TO insureiq_native_runtime USING (tenant_id::text=current_setting(''insureiq.tenant_id'',true) AND workspace_id::text=current_setting(''insureiq.workspace_id'',true) AND NULLIF(current_setting(''insureiq.user_id'',true),'''') IS NOT NULL) WITH CHECK (tenant_id::text=current_setting(''insureiq.tenant_id'',true) AND workspace_id::text=current_setting(''insureiq.workspace_id'',true) AND NULLIF(current_setting(''insureiq.user_id'',true),'''') IS NOT NULL)',relation);
    END IF;
  END LOOP;
END $$;

REVOKE ALL ON ALL TABLES IN SCHEMA insureiq_native FROM PUBLIC;
GRANT USAGE ON SCHEMA insureiq_native TO insureiq_native_runtime;
GRANT SELECT ON insureiq_native.schema_version TO insureiq_native_runtime;
GRANT SELECT,INSERT ON insureiq_native.agency_binding TO insureiq_native_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON insureiq_native.entity_record TO insureiq_native_runtime;
GRANT SELECT,INSERT ON insureiq_native.mutation_audit TO insureiq_native_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON insureiq_native.product_session TO insureiq_native_runtime;
INSERT INTO insureiq_native.schema_version(version) VALUES(1) ON CONFLICT DO NOTHING;
COMMIT;
