BEGIN;
CREATE SCHEMA IF NOT EXISTS rosie_cctas;
REVOKE ALL ON SCHEMA rosie_cctas FROM PUBLIC;

CREATE TABLE rosie_cctas.work_ticket (
  id uuid PRIMARY KEY,
  tenant text NOT NULL,
  source_id text NOT NULL,
  revision integer NOT NULL CHECK (revision > 0),
  correlation_id uuid NOT NULL UNIQUE,
  issued_by text NOT NULL,
  priority text NOT NULL CHECK (priority IN ('P0', 'P1', 'P2', 'P3')),
  brief text NOT NULL,
  acceptance text NOT NULL,
  evidence_ref text NOT NULL,
  state text NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'review', 'verified', 'closed', 'escalated')),
  guardian_receipt uuid UNIQUE,
  ticket_fence uuid,
  ticket_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant, source_id)
);

CREATE TABLE rosie_cctas.delivery (
  id uuid PRIMARY KEY,
  ticket_id uuid NOT NULL UNIQUE REFERENCES rosie_cctas.work_ticket (id),
  recipient text NOT NULL,
  idempotency_key text NOT NULL,
  request_hash text NOT NULL,
  phase text NOT NULL DEFAULT 'queued' CHECK (phase IN ('queued', 'claimed', 'result', 'dead_letter')),
  attempts integer NOT NULL DEFAULT 0,
  delivery_fence uuid,
  delivery_until timestamptz,
  result_id uuid UNIQUE,
  result_hash text,
  result jsonb
);
CREATE INDEX cctas_delivery_queue ON rosie_cctas.delivery (recipient, phase);

CREATE TABLE rosie_cctas.ticket_event (
  sequence bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id uuid NOT NULL UNIQUE,
  ticket_id uuid NOT NULL REFERENCES rosie_cctas.work_ticket (id),
  kind text NOT NULL,
  actor text NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  detail jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX cctas_event_ticket ON rosie_cctas.ticket_event (ticket_id, sequence);

CREATE TABLE rosie_cctas.service_nonce (
  principal text NOT NULL,
  nonce uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (principal, nonce)
);
CREATE INDEX cctas_nonce_expiry ON rosie_cctas.service_nonce (expires_at);

GRANT USAGE ON SCHEMA rosie_cctas TO rosie_cctas_runtime;
GRANT SELECT, INSERT, UPDATE ON rosie_cctas.work_ticket, rosie_cctas.delivery TO rosie_cctas_runtime;
GRANT SELECT, INSERT ON rosie_cctas.ticket_event TO rosie_cctas_runtime;
GRANT USAGE, SELECT ON SEQUENCE rosie_cctas.ticket_event_sequence_seq TO rosie_cctas_runtime;
GRANT SELECT, INSERT, DELETE ON rosie_cctas.service_nonce TO rosie_cctas_runtime;
COMMIT;
