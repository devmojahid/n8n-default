-- Prompt 1B staging-only transactional data plane.
--
-- This file is intentionally self-contained and namespace-scoped. It is not
-- an n8n internal-database migration and must not be run against a production
-- database without a separately approved migration/review. The accompanying
-- test harness creates an isolated PostgreSQL container with no published
-- port, loads this contract, and destroys that container after the run.
--
-- The contract stores hashes/references rather than raw WhatsApp content. The
-- functions below are the single transactional boundaries used by the staging
-- tests for inbox claims, outbox claims, policy, human ownership, bounded
-- retry/DLQ handling, and asynchronous optional logging.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DROP SCHEMA IF EXISTS wa_prompt1_stage CASCADE;
CREATE SCHEMA wa_prompt1_stage;
SET search_path = wa_prompt1_stage, public;

CREATE TABLE inbox_events (
  id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_key         text NOT NULL,
  phone_number_id    text NOT NULL,
  event_key          text NOT NULL,
  event_type         text NOT NULL,
  received_at        timestamptz NOT NULL DEFAULT clock_timestamp(),
  authenticated_at   timestamptz NOT NULL,
  status             text NOT NULL DEFAULT 'PENDING'
                     CHECK (status IN ('PENDING','PROCESSING','PROCESSED','RETRY','DEAD_LETTER')),
  attempt_count      integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  claimed_at         timestamptz,
  lease_until        timestamptz,
  lease_owner        text,
  next_attempt_at    timestamptz NOT NULL DEFAULT clock_timestamp(),
  processed_at       timestamptz,
  failure_class      text,
  last_error_code    text,
  correlation_id     uuid NOT NULL DEFAULT gen_random_uuid(),
  payload_ref        text NOT NULL,
  payload_sha256     text NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (tenant_key, phone_number_id, event_key)
);

CREATE INDEX inbox_claim_idx
  ON inbox_events (status, next_attempt_at, received_at, id);

CREATE TABLE error_events (
  id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  occurred_at        timestamptz NOT NULL DEFAULT clock_timestamp(),
  correlation_id     uuid,
  operation          text NOT NULL,
  failure_class      text NOT NULL
                     CHECK (failure_class IN ('SECURITY_INTEGRITY','REQUIRED_OPERATION','TRANSIENT_EXTERNAL','OPTIONAL_ENRICHMENT')),
  provider           text,
  error_code         text NOT NULL,
  retryable          boolean NOT NULL,
  attempt_count      integer NOT NULL DEFAULT 0,
  final_disposition  text NOT NULL
                     CHECK (final_disposition IN ('RETRY_SCHEDULED','DEAD_LETTER','FAILED','DEGRADED','BLOCKED','NOOP')),
  customer_key       text,
  runbook_category   text NOT NULL,
  safe_detail        text
);

CREATE INDEX error_events_time_idx ON error_events (occurred_at, operation);

CREATE OR REPLACE FUNCTION enqueue_inbox_event(
  p_tenant_key text,
  p_phone_number_id text,
  p_event_key text,
  p_event_type text,
  p_payload_ref text,
  p_payload_sha256 text,
  p_authenticated_at timestamptz
)
RETURNS TABLE(event_id bigint, inserted boolean, event_status text, correlation_id uuid)
LANGUAGE sql
AS $$
  WITH inserted_row AS (
    INSERT INTO inbox_events (
      tenant_key, phone_number_id, event_key, event_type,
      authenticated_at, payload_ref, payload_sha256
    )
    VALUES (
      p_tenant_key, p_phone_number_id, p_event_key, p_event_type,
      p_authenticated_at, p_payload_ref, p_payload_sha256
    )
    ON CONFLICT (tenant_key, phone_number_id, event_key) DO NOTHING
    RETURNING id, status, correlation_id
  )
  SELECT id, true, status, correlation_id FROM inserted_row
  UNION ALL
  SELECT e.id, false, e.status, e.correlation_id
  FROM inbox_events e
  WHERE e.tenant_key = p_tenant_key
    AND e.phone_number_id = p_phone_number_id
    AND e.event_key = p_event_key
    AND NOT EXISTS (SELECT 1 FROM inserted_row);
$$;

CREATE OR REPLACE FUNCTION claim_inbox_event(
  p_worker text,
  p_lease_seconds integer,
  p_max_attempts integer
)
RETURNS TABLE(event_id bigint, event_key text, event_status text, attempt_count integer, lease_owner text, lease_until timestamptz, correlation_id uuid)
LANGUAGE sql
AS $$
  WITH candidate AS (
    SELECT e.id
    FROM inbox_events e
    WHERE (
      (e.status IN ('PENDING','RETRY') AND e.next_attempt_at <= clock_timestamp())
      OR (e.status = 'PROCESSING' AND e.lease_until < clock_timestamp())
    )
      AND e.attempt_count < p_max_attempts
    ORDER BY e.received_at, e.id
    FOR UPDATE SKIP LOCKED
    LIMIT 1
  ), claimed AS (
    UPDATE inbox_events e
    SET status = 'PROCESSING',
        attempt_count = e.attempt_count + 1,
        claimed_at = clock_timestamp(),
        lease_until = clock_timestamp() + make_interval(secs => p_lease_seconds),
        lease_owner = p_worker,
        next_attempt_at = clock_timestamp()
    FROM candidate c
    WHERE e.id = c.id
    RETURNING e.id, e.event_key, e.status, e.attempt_count,
              e.lease_owner, e.lease_until, e.correlation_id
  )
  SELECT id, event_key, status, attempt_count, lease_owner, lease_until, correlation_id
  FROM claimed;
$$;

CREATE OR REPLACE FUNCTION mark_inbox_processed(
  p_event_id bigint,
  p_worker text
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE inbox_events
  SET status = 'PROCESSED',
      processed_at = clock_timestamp(),
      lease_until = NULL,
      lease_owner = NULL
  WHERE id = p_event_id
    AND status = 'PROCESSING'
    AND lease_owner = p_worker;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION mark_inbox_retry(
  p_event_id bigint,
  p_worker text,
  p_failure_class text,
  p_error_code text,
  p_retry_after_seconds integer,
  p_max_attempts integer
)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_status text;
  v_correlation_id uuid;
  v_attempt_count integer;
BEGIN
  UPDATE inbox_events
  SET status = CASE WHEN attempt_count >= p_max_attempts THEN 'DEAD_LETTER' ELSE 'RETRY' END,
      next_attempt_at = clock_timestamp() + make_interval(secs => GREATEST(p_retry_after_seconds, 0)),
      failure_class = p_failure_class,
      last_error_code = p_error_code,
      lease_until = NULL,
      lease_owner = NULL
  WHERE id = p_event_id
    AND status = 'PROCESSING'
    AND lease_owner = p_worker
  RETURNING status, correlation_id, attempt_count
  INTO v_status, v_correlation_id, v_attempt_count;

  IF NOT FOUND THEN
    RETURN 'NOT_OWNER_OR_NOT_PROCESSING';
  END IF;

  INSERT INTO error_events (
    correlation_id, operation, failure_class, error_code, retryable,
    attempt_count, final_disposition, runbook_category, safe_detail
  )
  VALUES (
    v_correlation_id,
    'inbox_processing',
    p_failure_class,
    p_error_code,
    v_status = 'RETRY',
    v_attempt_count,
    CASE WHEN v_status = 'RETRY' THEN 'RETRY_SCHEDULED' ELSE 'DEAD_LETTER' END,
    CASE WHEN v_status = 'RETRY' THEN 'INBOX_RETRY' ELSE 'INBOX_DLQ' END,
    'sanitized staging disposition'
  );

  RETURN v_status;
END;
$$;

CREATE OR REPLACE FUNCTION mark_inbox_dead_letter(
  p_event_id bigint,
  p_worker text,
  p_error_code text
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  v_correlation_id uuid;
  v_attempt_count integer;
BEGIN
  UPDATE inbox_events
  SET status = 'DEAD_LETTER',
      failure_class = 'REQUIRED_OPERATION',
      last_error_code = p_error_code,
      lease_until = NULL,
      lease_owner = NULL
  WHERE id = p_event_id
    AND status = 'PROCESSING'
    AND lease_owner = p_worker
  RETURNING correlation_id, attempt_count INTO v_correlation_id, v_attempt_count;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  INSERT INTO error_events (
    correlation_id, operation, failure_class, error_code, retryable,
    attempt_count, final_disposition, runbook_category, safe_detail
  )
  VALUES (
    v_correlation_id, 'inbox_processing', 'REQUIRED_OPERATION', p_error_code,
    false, v_attempt_count, 'DEAD_LETTER', 'INBOX_DLQ',
    'sanitized permanent-failure disposition'
  );
  RETURN true;
END;
$$;

CREATE TABLE policy_snapshots (
  tenant_key                 text NOT NULL,
  customer_key               text NOT NULL,
  service_window_ends_at    timestamptz,
  suppressed                 boolean NOT NULL DEFAULT false,
  template_name              text,
  template_status            text,
  template_purpose           text,
  template_locale            text,
  updated_at                 timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_key, customer_key)
);

CREATE TABLE customer_control_state (
  tenant_key                 text NOT NULL,
  customer_key               text NOT NULL,
  state                      text NOT NULL DEFAULT 'AI_ACTIVE'
                             CHECK (state IN ('AI_ACTIVE','HUMAN_OWNED','AI_PAUSED_MANUAL','RESUME_PENDING')),
  reason                     text,
  owner_key                  text,
  pause_until                timestamptz,
  updated_at                 timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_key, customer_key)
);

CREATE OR REPLACE FUNCTION set_customer_control_state(
  p_tenant_key text,
  p_customer_key text,
  p_state text,
  p_reason text,
  p_owner_key text,
  p_pause_until timestamptz
)
RETURNS void
LANGUAGE sql
AS $$
  INSERT INTO customer_control_state (
    tenant_key, customer_key, state, reason, owner_key, pause_until
  )
  VALUES (
    p_tenant_key, p_customer_key, p_state, p_reason, p_owner_key, p_pause_until
  )
  ON CONFLICT (tenant_key, customer_key) DO UPDATE
  SET state = EXCLUDED.state,
      reason = EXCLUDED.reason,
      owner_key = EXCLUDED.owner_key,
      pause_until = EXCLUDED.pause_until,
      updated_at = clock_timestamp();
$$;

CREATE TABLE customer_sequences (
  tenant_key     text NOT NULL,
  customer_key   text NOT NULL,
  next_sequence  bigint NOT NULL CHECK (next_sequence > 0),
  PRIMARY KEY (tenant_key, customer_key)
);

CREATE TABLE send_caps (
  tenant_key       text NOT NULL,
  phone_number_id  text NOT NULL,
  bucket_key       text NOT NULL,
  max_messages     integer NOT NULL CHECK (max_messages >= 0),
  used_messages    integer NOT NULL DEFAULT 0 CHECK (used_messages >= 0),
  updated_at       timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_key, phone_number_id, bucket_key)
);

CREATE OR REPLACE FUNCTION reserve_send_cap(
  p_tenant_key text,
  p_phone_number_id text,
  p_bucket_key text,
  p_max_messages integer
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO send_caps (
    tenant_key, phone_number_id, bucket_key, max_messages
  )
  VALUES (p_tenant_key, p_phone_number_id, p_bucket_key, p_max_messages)
  ON CONFLICT (tenant_key, phone_number_id, bucket_key) DO UPDATE
  SET max_messages = EXCLUDED.max_messages,
      updated_at = clock_timestamp();

  UPDATE send_caps
  SET used_messages = used_messages + 1,
      updated_at = clock_timestamp()
  WHERE tenant_key = p_tenant_key
    AND phone_number_id = p_phone_number_id
    AND bucket_key = p_bucket_key
    AND used_messages < max_messages;
  RETURN FOUND;
END;
$$;

CREATE TABLE outbox_intents (
  id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_key         text NOT NULL,
  phone_number_id    text NOT NULL,
  customer_key       text NOT NULL,
  idempotency_key    text NOT NULL,
  customer_sequence  bigint NOT NULL,
  purpose            text NOT NULL,
  locale             text,
  template_name      text,
  payload_ref        text NOT NULL,
  payload_sha256     text NOT NULL,
  status             text NOT NULL DEFAULT 'PENDING'
                     CHECK (status IN ('PENDING','PROCESSING','SENT','RETRY','FAILED','AMBIGUOUS','BLOCKED_POLICY','BLOCKED_HUMAN')),
  attempt_count      integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  claimed_at         timestamptz,
  lease_until        timestamptz,
  lease_owner        text,
  next_attempt_at    timestamptz NOT NULL DEFAULT clock_timestamp(),
  policy_reason      text,
  provider_wamid     text,
  last_error_code    text,
  correlation_id     uuid NOT NULL DEFAULT gen_random_uuid(),
  queued_at          timestamptz NOT NULL DEFAULT clock_timestamp(),
  sent_at            timestamptz,
  UNIQUE (tenant_key, idempotency_key),
  UNIQUE (tenant_key, customer_key, customer_sequence)
);

CREATE INDEX outbox_claim_idx
  ON outbox_intents (status, next_attempt_at, queued_at, id);

CREATE OR REPLACE FUNCTION enqueue_outbox_intent(
  p_tenant_key text,
  p_phone_number_id text,
  p_customer_key text,
  p_idempotency_key text,
  p_purpose text,
  p_locale text,
  p_template_name text,
  p_payload_ref text,
  p_payload_sha256 text
)
RETURNS TABLE(intent_id bigint, inserted boolean, intent_status text, customer_sequence bigint, correlation_id uuid)
LANGUAGE plpgsql
AS $$
DECLARE
  v_sequence bigint;
  v_id bigint;
  v_status text;
  v_existing_sequence bigint;
  v_correlation_id uuid;
BEGIN
  INSERT INTO customer_sequences (tenant_key, customer_key, next_sequence)
  VALUES (p_tenant_key, p_customer_key, 2)
  ON CONFLICT (tenant_key, customer_key) DO UPDATE
  SET next_sequence = customer_sequences.next_sequence + 1
  RETURNING next_sequence - 1 INTO v_sequence;

  INSERT INTO outbox_intents (
    tenant_key, phone_number_id, customer_key, idempotency_key,
    customer_sequence, purpose, locale, template_name,
    payload_ref, payload_sha256
  )
  VALUES (
    p_tenant_key, p_phone_number_id, p_customer_key, p_idempotency_key,
    v_sequence, p_purpose, p_locale, p_template_name,
    p_payload_ref, p_payload_sha256
  )
  ON CONFLICT (tenant_key, idempotency_key) DO NOTHING
  RETURNING outbox_intents.id, outbox_intents.status,
            outbox_intents.customer_sequence, outbox_intents.correlation_id
  INTO v_id, v_status, v_existing_sequence, v_correlation_id;

  IF FOUND THEN
    RETURN QUERY SELECT v_id, true, v_status, v_existing_sequence, v_correlation_id;
    RETURN;
  END IF;

  SELECT o.id, o.status, o.customer_sequence, o.correlation_id
  INTO v_id, v_status, v_existing_sequence, v_correlation_id
  FROM outbox_intents o
  WHERE o.tenant_key = p_tenant_key
    AND o.idempotency_key = p_idempotency_key;
  RETURN QUERY SELECT v_id, false, v_status, v_existing_sequence, v_correlation_id;
END;
$$;

CREATE OR REPLACE FUNCTION evaluate_policy(
  p_tenant_key text,
  p_customer_key text,
  p_purpose text,
  p_locale text,
  p_template_name text
)
RETURNS TABLE(allowed boolean, reason text)
LANGUAGE plpgsql
AS $$
DECLARE
  s policy_snapshots%ROWTYPE;
BEGIN
  SELECT * INTO s
  FROM policy_snapshots
  WHERE tenant_key = p_tenant_key AND customer_key = p_customer_key;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'POLICY_STATE_MISSING';
    RETURN;
  END IF;
  IF s.suppressed THEN
    RETURN QUERY SELECT false, 'SUPPRESSED';
    RETURN;
  END IF;
  IF p_purpose = 'service'
     AND s.service_window_ends_at IS NOT NULL
     AND s.service_window_ends_at > clock_timestamp() THEN
    RETURN QUERY SELECT true, 'IN_SERVICE_WINDOW';
    RETURN;
  END IF;
  IF p_template_name IS NULL THEN
    RETURN QUERY SELECT false, 'TEMPLATE_REQUIRED';
    RETURN;
  END IF;
  IF s.template_name IS DISTINCT FROM p_template_name THEN
    RETURN QUERY SELECT false, 'TEMPLATE_NOT_IN_SNAPSHOT';
    RETURN;
  END IF;
  IF s.template_status IS DISTINCT FROM 'APPROVED' THEN
    RETURN QUERY SELECT false, 'TEMPLATE_NOT_APPROVED';
    RETURN;
  END IF;
  IF s.template_purpose IS DISTINCT FROM p_purpose THEN
    RETURN QUERY SELECT false, 'TEMPLATE_PURPOSE_MISMATCH';
    RETURN;
  END IF;
  IF s.template_locale IS DISTINCT FROM p_locale THEN
    RETURN QUERY SELECT false, 'TEMPLATE_LOCALE_MISMATCH';
    RETURN;
  END IF;
  RETURN QUERY SELECT true, 'APPROVED_TEMPLATE';
END;
$$;

CREATE OR REPLACE FUNCTION claim_outbox_intent(
  p_worker text,
  p_lease_seconds integer,
  p_max_attempts integer,
  p_cap_limit integer
)
RETURNS TABLE(intent_id bigint, claimed boolean, disposition text, reason text, customer_sequence bigint, lease_owner text)
LANGUAGE plpgsql
AS $$
DECLARE
  v_id bigint;
  v_tenant text;
  v_phone text;
  v_customer text;
  v_sequence bigint;
  v_purpose text;
  v_locale text;
  v_template text;
  v_status text;
  v_state text;
  v_allowed boolean;
  v_reason text;
BEGIN
  SELECT o.id, o.tenant_key, o.phone_number_id, o.customer_key,
         o.customer_sequence, o.purpose, o.locale, o.template_name
  INTO v_id, v_tenant, v_phone, v_customer, v_sequence,
       v_purpose, v_locale, v_template
  FROM outbox_intents o
  WHERE (
    (o.status IN ('PENDING','RETRY') AND o.next_attempt_at <= clock_timestamp())
    OR (o.status = 'PROCESSING' AND o.lease_until < clock_timestamp())
  )
    AND o.attempt_count < p_max_attempts
    AND NOT EXISTS (
      SELECT 1
      FROM outbox_intents prior
      WHERE prior.tenant_key = o.tenant_key
        AND prior.customer_key = o.customer_key
        AND prior.customer_sequence < o.customer_sequence
        AND prior.status NOT IN ('SENT','FAILED','BLOCKED_POLICY','BLOCKED_HUMAN')
    )
  ORDER BY o.queued_at, o.id
  FOR UPDATE SKIP LOCKED
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  INSERT INTO customer_control_state (tenant_key, customer_key, state)
  VALUES (v_tenant, v_customer, 'AI_ACTIVE')
  ON CONFLICT (tenant_key, customer_key) DO NOTHING;
  SELECT state INTO v_state
  FROM customer_control_state
  WHERE tenant_key = v_tenant AND customer_key = v_customer
  FOR UPDATE;

  IF v_state IN ('HUMAN_OWNED','AI_PAUSED_MANUAL') THEN
    UPDATE outbox_intents
    SET status = 'BLOCKED_HUMAN',
        policy_reason = 'HUMAN_CONTROL_ACTIVE',
        lease_until = NULL,
        lease_owner = NULL
    WHERE id = v_id;
    INSERT INTO error_events (
      correlation_id, operation, failure_class, error_code, retryable,
      final_disposition, customer_key, runbook_category, safe_detail
    )
    SELECT correlation_id, 'outbox_claim', 'SECURITY_INTEGRITY',
           'HUMAN_CONTROL_ACTIVE', false, 'BLOCKED', customer_key,
           'HUMAN_VETO', 'sanitized human-owned send veto'
    FROM outbox_intents WHERE id = v_id;
    RETURN QUERY SELECT v_id, false, 'BLOCKED_HUMAN', 'HUMAN_CONTROL_ACTIVE', v_sequence, NULL::text;
    RETURN;
  END IF;

  SELECT ep.allowed, ep.reason INTO v_allowed, v_reason
  FROM evaluate_policy(v_tenant, v_customer, v_purpose, v_locale, v_template) ep;

  IF NOT v_allowed THEN
    UPDATE outbox_intents
    SET status = 'BLOCKED_POLICY',
        policy_reason = v_reason,
        lease_until = NULL,
        lease_owner = NULL
    WHERE id = v_id;
    INSERT INTO error_events (
      correlation_id, operation, failure_class, error_code, retryable,
      final_disposition, customer_key, runbook_category, safe_detail
    )
    SELECT correlation_id, 'outbox_claim', 'SECURITY_INTEGRITY',
           v_reason, false, 'BLOCKED', customer_key,
           'WHATSAPP_POLICY', 'sanitized policy veto'
    FROM outbox_intents WHERE id = v_id;
    RETURN QUERY SELECT v_id, false, 'BLOCKED_POLICY', v_reason, v_sequence, NULL::text;
    RETURN;
  END IF;

  IF NOT reserve_send_cap(v_tenant, v_phone, 'staging-window', p_cap_limit) THEN
    UPDATE outbox_intents
    SET status = 'RETRY',
        policy_reason = 'CAPACITY_LIMIT',
        next_attempt_at = clock_timestamp() + interval '1 second'
    WHERE id = v_id;
    INSERT INTO error_events (
      correlation_id, operation, failure_class, error_code, retryable,
      final_disposition, customer_key, runbook_category, safe_detail
    )
    SELECT correlation_id, 'outbox_claim', 'TRANSIENT_EXTERNAL',
           'CAPACITY_LIMIT', true, 'RETRY_SCHEDULED', customer_key,
           'OUTBOX_BACKPRESSURE', 'sanitized cap reservation failure'
    FROM outbox_intents WHERE id = v_id;
    RETURN QUERY SELECT v_id, false, 'RETRY', 'CAPACITY_LIMIT', v_sequence, NULL::text;
    RETURN;
  END IF;

  UPDATE outbox_intents
  SET status = 'PROCESSING',
      attempt_count = attempt_count + 1,
      claimed_at = clock_timestamp(),
      lease_until = clock_timestamp() + make_interval(secs => p_lease_seconds),
      lease_owner = p_worker,
      next_attempt_at = clock_timestamp(),
      policy_reason = v_reason
  WHERE id = v_id
  RETURNING status INTO v_status;

  RETURN QUERY SELECT v_id, true, 'PROCESSING', v_reason, v_sequence, p_worker;
END;
$$;

CREATE OR REPLACE FUNCTION mark_outbox_sent(
  p_intent_id bigint,
  p_worker text,
  p_wamid text
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE outbox_intents
  SET status = 'SENT',
      provider_wamid = p_wamid,
      sent_at = clock_timestamp(),
      lease_until = NULL,
      lease_owner = NULL
  WHERE id = p_intent_id
    AND status = 'PROCESSING'
    AND lease_owner = p_worker;
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION mark_outbox_ambiguous(
  p_intent_id bigint,
  p_worker text,
  p_error_code text
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  v_correlation_id uuid;
  v_customer_key text;
BEGIN
  UPDATE outbox_intents
  SET status = 'AMBIGUOUS',
      last_error_code = p_error_code,
      lease_until = NULL,
      lease_owner = NULL
  WHERE id = p_intent_id
    AND status = 'PROCESSING'
    AND lease_owner = p_worker
  RETURNING correlation_id, customer_key INTO v_correlation_id, v_customer_key;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  INSERT INTO error_events (
    correlation_id, operation, failure_class, error_code, retryable,
    final_disposition, customer_key, runbook_category, safe_detail
  )
  VALUES (
    v_correlation_id, 'outbox_send', 'TRANSIENT_EXTERNAL', p_error_code,
    false, 'FAILED', v_customer_key, 'AMBIGUOUS_SEND',
    'external effect may have occurred; reconcile by provider id'
  );
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION reconcile_outbox_sent(
  p_intent_id bigint,
  p_wamid text
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE outbox_intents
  SET status = 'SENT',
      provider_wamid = p_wamid,
      sent_at = COALESCE(sent_at, clock_timestamp())
  WHERE id = p_intent_id
    AND status = 'AMBIGUOUS';
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION mark_outbox_retry(
  p_intent_id bigint,
  p_worker text,
  p_error_code text,
  p_retry_after_seconds integer,
  p_max_attempts integer
)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_status text;
  v_correlation_id uuid;
  v_customer_key text;
  v_attempt_count integer;
BEGIN
  UPDATE outbox_intents
  SET status = CASE WHEN attempt_count >= p_max_attempts THEN 'FAILED' ELSE 'RETRY' END,
      next_attempt_at = clock_timestamp() + make_interval(secs => GREATEST(p_retry_after_seconds, 0)),
      last_error_code = p_error_code,
      lease_until = NULL,
      lease_owner = NULL
  WHERE id = p_intent_id
    AND status = 'PROCESSING'
    AND lease_owner = p_worker
  RETURNING status, correlation_id, customer_key, attempt_count
  INTO v_status, v_correlation_id, v_customer_key, v_attempt_count;
  IF NOT FOUND THEN
    RETURN 'NOT_OWNER_OR_NOT_PROCESSING';
  END IF;
  INSERT INTO error_events (
    correlation_id, operation, failure_class, error_code, retryable,
    attempt_count, final_disposition, customer_key, runbook_category, safe_detail
  )
  VALUES (
    v_correlation_id, 'outbox_send', 'TRANSIENT_EXTERNAL', p_error_code,
    v_status = 'RETRY', v_attempt_count,
    CASE WHEN v_status = 'RETRY' THEN 'RETRY_SCHEDULED' ELSE 'FAILED' END,
    v_customer_key,
    CASE WHEN v_status = 'RETRY' THEN 'OUTBOX_RETRY' ELSE 'OUTBOX_PERMANENT_FAILURE' END,
    'sanitized provider disposition'
  );
  RETURN v_status;
END;
$$;

CREATE TABLE config_snapshots (
  tenant_key      text NOT NULL,
  snapshot_version text NOT NULL,
  is_valid        boolean NOT NULL,
  snapshot_hash   text NOT NULL,
  published_at    timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_key, snapshot_version)
);

CREATE TABLE async_log_queue (
  id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_key         text NOT NULL,
  event_type         text NOT NULL,
  payload_ref        text NOT NULL,
  status             text NOT NULL DEFAULT 'PENDING'
                     CHECK (status IN ('PENDING','PROCESSING','DONE','RETRY','DEAD_LETTER')),
  attempt_count      integer NOT NULL DEFAULT 0,
  next_attempt_at    timestamptz NOT NULL DEFAULT clock_timestamp(),
  lease_until        timestamptz,
  lease_owner        text,
  created_at         timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE OR REPLACE FUNCTION enqueue_async_log(
  p_tenant_key text,
  p_event_type text,
  p_payload_ref text,
  p_max_pending integer
)
RETURNS TABLE(accepted boolean, reason text, queue_id bigint)
LANGUAGE plpgsql
AS $$
DECLARE
  v_pending integer;
  v_id bigint;
BEGIN
  -- The queue bound is a correctness property. Serialize the count-plus-
  -- insert pair per tenant so concurrent optional loggers cannot all pass a
  -- stale count and create unbounded backlog.
  PERFORM pg_advisory_xact_lock(hashtext('wa_prompt1_async_log:' || p_tenant_key));
  SELECT count(*) INTO v_pending
  FROM async_log_queue
  WHERE tenant_key = p_tenant_key AND status IN ('PENDING','PROCESSING','RETRY');
  IF v_pending >= p_max_pending THEN
    INSERT INTO error_events (
      operation, failure_class, error_code, retryable,
      final_disposition, runbook_category, safe_detail
    )
    VALUES (
      'async_logging', 'OPTIONAL_ENRICHMENT', 'LOG_QUEUE_FULL',
      false, 'DEGRADED', 'OPTIONAL_LOGGING',
      'optional log dropped; core data plane remains independent'
    );
    RETURN QUERY SELECT false, 'LOG_QUEUE_FULL', NULL::bigint;
    RETURN;
  END IF;
  INSERT INTO async_log_queue (tenant_key, event_type, payload_ref)
  VALUES (p_tenant_key, p_event_type, p_payload_ref)
  RETURNING id INTO v_id;
  RETURN QUERY SELECT true, 'QUEUED', v_id;
END;
$$;

COMMIT;
