import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';

/**
 * Acceptance-only identity contract.
 *
 * The WhatsApp business workflows remain the authority for signature
 * verification and message routing. This module consumes a runtime envelope
 * only after that path has marked the envelope as verified. It never returns
 * or persists a raw WhatsApp identity.
 */

export const RUNTIME_OPERATOR_DESTINATION_SOURCE =
  'wa_config_cache/__config_snapshot.domains.config.adminWaId';

const ACCEPTANCE_STATE_VERSION = 1;
const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/u;
const INTERNAL_TELEMETRY = /(?:^|\b)(?:intent|config|trace|workflow|node|execution|stack|debug|error_class|provider_message_id)\s*=/iu;

function parseObject(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Meta's normalized WhatsApp sender is a digits-only wa_id. The optional
 * prefix handling supports the internal `wa:` key without accepting arbitrary
 * chat text or a provider identifier as an identity.
 */
export function normalizeRuntimeIdentity(value) {
  const text = String(value ?? '').trim();
  const normalized = text.replace(/^wa:/iu, '').replace(/^\+/u, '');
  return /^\d{6,20}$/u.test(normalized) ? normalized : '';
}

export function fingerprintRuntimeIdentity(value) {
  const normalized = normalizeRuntimeIdentity(value);
  if (!normalized) return '';
  return `sha256:${createHash('sha256').update(normalized).digest('hex')}`;
}

function fingerprintOpaque(value) {
  const text = String(value ?? '').trim();
  if (!text || text.length > 512 || CONTROL_CHARACTERS.test(text)) return '';
  return `sha256:${createHash('sha256').update(text).digest('hex')}`;
}

function getSnapshotFromRuntimeConfig(runtimeConfig) {
  const root = parseObject(runtimeConfig);
  const row = Array.isArray(root.rows)
    ? root.rows.find((candidate) => String(candidate?.key ?? '').trim() === '__config_snapshot')
    : null;
  return parseObject(
    root?.wa_config_cache?.__config_snapshot
      ?? root?.__config_snapshot
      ?? root?.config_snapshot
      ?? row?.value,
  );
}

/**
 * Read only the config path used by the RF1 candidate. Deliberately does not
 * fall back to ADMIN_WA_ID, operatorAlertWaId, or any shell value.
 */
export function readCanonicalOperatorDestination(runtimeConfig) {
  const snapshot = getSnapshotFromRuntimeConfig(runtimeConfig);
  const config = snapshot?.domains?.config;
  const snapshotValid = Boolean(
    snapshot?.schema === 'wa_config_snapshot'
      && Number(snapshot?.schema_version) === 1
      && String(snapshot?.config_version ?? '').trim()
      && config
      && typeof config === 'object'
      && !Array.isArray(config),
  );
  const operatorFingerprint = snapshotValid
    ? fingerprintRuntimeIdentity(config.adminWaId)
    : '';
  const explicitlyVerified = String(config?.operatorAlertDestinationVerified ?? '')
    .trim().toLowerCase() === 'true';
  const verified = Boolean(snapshotValid && operatorFingerprint && explicitlyVerified);

  return {
    source: RUNTIME_OPERATOR_DESTINATION_SOURCE,
    snapshot_status: snapshotValid ? 'VALID_RUNTIME_SNAPSHOT' : 'UNVERIFIED_RUNTIME_SNAPSHOT',
    operator_destination_fingerprint: operatorFingerprint,
    operator_destination_status: verified ? 'VERIFIED' : 'UNVERIFIED',
    verified,
  };
}

function isSignedRuntimeEnvelope(envelope) {
  const sourceVerified = envelope?.source === 'n8n_verified_webhook'
    || envelope?.runtime_envelope_verified === true
    || envelope?.webhook_verified === true;
  const signatureVerified = envelope?.signature_verified === true
    || envelope?.hmac_verified === true
    || String(envelope?.signature_status ?? '').trim().toUpperCase() === 'VERIFIED';
  return sourceVerified && signatureVerified;
}

/**
 * Extract identity only from a verified runtime envelope. `text` is never
 * consulted, so a customer cannot choose the identity through chat content.
 */
export function extractVerifiedInboundIdentity(envelope) {
  if (!isSignedRuntimeEnvelope(envelope)) {
    return { ok: false, reason: 'SIGNED_RUNTIME_ENVELOPE_REQUIRED' };
  }
  const kind = String(envelope.kind ?? envelope.event_kind ?? '').trim().toLowerCase();
  if (kind !== 'message') return { ok: false, reason: 'CUSTOMER_MESSAGE_REQUIRED' };

  const identity = normalizeRuntimeIdentity(
    envelope.normalized_sender_identity
      ?? envelope.customer_key
      ?? envelope.wa_id
      ?? envelope.from
      ?? envelope.message?.from,
  );
  if (!identity) return { ok: false, reason: 'NORMALIZED_INBOUND_IDENTITY_MISSING' };

  const recipientKey = String(envelope.recipient_key ?? '').trim();
  if (recipientKey && recipientKey !== `wa:${identity}`) {
    return { ok: false, reason: 'RUNTIME_RECIPIENT_IDENTITY_MISMATCH' };
  }

  const inboundMessageFingerprint = fingerprintOpaque(
    envelope.inbound_message_id ?? envelope.wamid ?? envelope.message?.id,
  );
  if (!inboundMessageFingerprint) return { ok: false, reason: 'INBOUND_PROVIDER_ID_MISSING' };

  return {
    ok: true,
    customer_fingerprint: fingerprintRuntimeIdentity(identity),
    inbound_message_fingerprint: inboundMessageFingerprint,
  };
}

function windowIsOpen(state, nowMs = Date.now()) {
  const startMs = Date.parse(String(state?.window_start_utc ?? ''));
  const endMs = Date.parse(String(state?.window_end_utc ?? ''));
  return Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
    && nowMs >= startMs && nowMs <= endMs;
}

function cleanAttemptId(value) {
  const text = String(value ?? '').trim();
  return /^[A-Za-z0-9._:-]{1,120}$/u.test(text) ? text : `acceptance-${randomUUID()}`;
}

export function sanitizeAcceptanceState(state = {}) {
  return {
    state_version: ACCEPTANCE_STATE_VERSION,
    acceptance_attempt_id: cleanAttemptId(state.acceptance_attempt_id),
    window_start_utc: String(state.window_start_utc ?? '').trim(),
    window_end_utc: String(state.window_end_utc ?? '').trim(),
    identity_binding: state.identity_binding === 'BOUND'
      ? 'BOUND'
      : 'PENDING_FIRST_SIGNED_INBOUND',
    binding_source: state.identity_binding === 'BOUND'
      ? 'SIGNED_RUNTIME_INBOUND'
      : 'PENDING',
    acceptance_customer_fingerprint: String(state.acceptance_customer_fingerprint ?? '').startsWith('sha256:')
      ? String(state.acceptance_customer_fingerprint)
      : '',
    bound_inbound_fingerprint: String(state.bound_inbound_fingerprint ?? '').startsWith('sha256:')
      ? String(state.bound_inbound_fingerprint)
      : '',
    bound_at_utc: String(state.bound_at_utc ?? '').trim(),
    operator_destination_source: RUNTIME_OPERATOR_DESTINATION_SOURCE,
    operator_destination_status: state.operator_destination_status === 'VERIFIED'
      ? 'VERIFIED'
      : state.operator_destination_status === 'UNVERIFIED'
        ? 'UNVERIFIED'
        : 'PENDING_RUNTIME_READ',
    operator_destination_fingerprint: String(state.operator_destination_fingerprint ?? '').startsWith('sha256:')
      ? String(state.operator_destination_fingerprint)
      : '',
    customer_operator_collision: state.customer_operator_collision === 'NO'
      ? 'NO'
      : state.customer_operator_collision === 'YES'
        ? 'YES'
        : 'PENDING',
  };
}

export function bindFirstSignedInbound({ state = {}, envelope, now = new Date() } = {}) {
  const prior = sanitizeAcceptanceState(state);
  if (!windowIsOpen(prior, now.getTime())) {
    return { ok: false, reason: 'ACCEPTANCE_WINDOW_NOT_OPEN', state: prior };
  }
  if (prior.identity_binding === 'BOUND') {
    return { ok: false, reason: 'IDENTITY_ALREADY_BOUND', state: prior };
  }

  const extracted = extractVerifiedInboundIdentity(envelope);
  if (!extracted.ok) return { ok: false, reason: extracted.reason, state: prior };

  return {
    ok: true,
    reason: 'IDENTITY_BOUND_FROM_FIRST_SIGNED_INBOUND',
    state: sanitizeAcceptanceState({
      ...prior,
      identity_binding: 'BOUND',
      acceptance_customer_fingerprint: extracted.customer_fingerprint,
      bound_inbound_fingerprint: extracted.inbound_message_fingerprint,
      bound_at_utc: now.toISOString(),
    }),
  };
}

export function evaluateOperatorCollision({ state = {}, runtimeConfig } = {}) {
  const prior = sanitizeAcceptanceState(state);
  const operator = readCanonicalOperatorDestination(runtimeConfig);
  if (prior.identity_binding !== 'BOUND') {
    return {
      allowed: false,
      collision: false,
      reason: 'IDENTITY_BINDING_PENDING',
      customer_operator_collision: 'PENDING',
      operator,
    };
  }
  if (!operator.verified) {
    return {
      allowed: false,
      collision: false,
      reason: 'OPERATOR_DESTINATION_UNVERIFIED',
      customer_operator_collision: 'PENDING',
      operator,
    };
  }
  const collision = Boolean(
    prior.acceptance_customer_fingerprint
      && operator.operator_destination_fingerprint
      && prior.acceptance_customer_fingerprint === operator.operator_destination_fingerprint,
  );
  return {
    allowed: !collision,
    collision,
    reason: collision ? 'CUSTOMER_OPERATOR_COLLISION' : 'CUSTOMER_OPERATOR_DISTINCT',
    customer_operator_collision: collision ? 'YES' : 'NO',
    operator,
  };
}

export function bindAndCheckRuntimeIdentity({ state = {}, envelope, runtimeConfig, now = new Date() } = {}) {
  const binding = bindFirstSignedInbound({ state, envelope, now });
  if (!binding.ok && binding.reason !== 'IDENTITY_ALREADY_BOUND') return binding;
  const collision = evaluateOperatorCollision({ state: binding.state, runtimeConfig });
  const nextState = sanitizeAcceptanceState({
    ...binding.state,
    operator_destination_status: collision.operator.operator_destination_status,
    operator_destination_fingerprint: collision.operator.operator_destination_fingerprint,
    customer_operator_collision: collision.customer_operator_collision,
  });
  return {
    ok: Boolean(binding.state.identity_binding === 'BOUND' && collision.allowed),
    reason: collision.reason,
    state: nextState,
    binding,
    collision,
  };
}

export function isCustomerSurfaceSafe(value) {
  return !INTERNAL_TELEMETRY.test(String(value ?? ''));
}

export function evaluateAcceptancePreflight({
  env = {},
  state = {},
  now = Date.now(),
} = {}) {
  const windowStart = String(env.WINDOW_START_UTC ?? '').trim();
  const windowEnd = String(env.WINDOW_END_UTC ?? '').trim();
  const base = sanitizeAcceptanceState({
    ...state,
    window_start_utc: windowStart || state.window_start_utc,
    window_end_utc: windowEnd || state.window_end_utc,
  });
  const startMs = Date.parse(base.window_start_utc);
  const endMs = Date.parse(base.window_end_utc);
  const result = {
    pass: false,
    reason: 'UNKNOWN',
    identity_binding: base.identity_binding,
    operator_identity_source: RUNTIME_OPERATOR_DESTINATION_SOURCE,
    operator_destination: base.operator_destination_status,
    customer_operator_collision: base.customer_operator_collision,
    window: 'CLOSED',
    compatibility_overrides: {
      customer_present: Boolean(String(env.CUSTOMER_TEST_WA_ID ?? '').trim()),
      admin_present: Boolean(String(env.ADMIN_WA_ID ?? '').trim()),
      used_as_runtime_identity: false,
    },
  };

  if (!base.window_start_utc || !base.window_end_utc
    || !Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    result.reason = 'ACCEPTANCE_WINDOW_NOT_SET';
    return result;
  }
  if (endMs <= startMs) {
    result.reason = 'ACCEPTANCE_WINDOW_END_BEFORE_START';
    return result;
  }
  if (now < startMs || now > endMs) {
    result.reason = 'ACCEPTANCE_WINDOW_OUT_OF_RANGE';
    result.window = now < startMs ? 'BEFORE_START' : 'AFTER_END';
    return result;
  }
  result.window = 'OPEN';

  if (base.identity_binding === 'BOUND') {
    if (base.operator_destination_status !== 'VERIFIED') {
      result.reason = 'OPERATOR_DESTINATION_UNVERIFIED';
      return result;
    }
    if (base.customer_operator_collision !== 'NO') {
      result.reason = base.customer_operator_collision === 'YES'
        ? 'CUSTOMER_OPERATOR_COLLISION'
        : 'CUSTOMER_OPERATOR_COLLISION_NOT_PROVEN';
      return result;
    }
    result.pass = true;
    result.reason = 'OK';
    return result;
  }

  result.pass = true;
  result.reason = 'IDENTITY_BINDING_PENDING_FIRST_SIGNED_INBOUND';
  result.identity_binding = 'PENDING_FIRST_SIGNED_INBOUND';
  result.operator_destination = 'PENDING_RUNTIME_READ';
  result.customer_operator_collision = 'PENDING';
  return result;
}

export function runAcceptanceIdentityTests() {
  const results = [];
  const run = (id, fn) => {
    try {
      fn();
      results.push({ id, status: 'PASS' });
    } catch {
      results.push({ id, status: 'FAIL', error: 'assertion_failed' });
    }
  };
  const window = {
    WINDOW_START_UTC: '2026-08-20T00:00:00.000Z',
    WINDOW_END_UTC: '2026-08-20T01:00:00.000Z',
  };
  const syntheticCustomer = '1'.repeat(12);
  const syntheticSecondCustomer = '3'.repeat(12);
  const syntheticOperator = '2'.repeat(12);
  const signedEnvelope = {
    source: 'n8n_verified_webhook',
    runtime_envelope_verified: true,
    signature_verified: true,
    kind: 'message',
    from: syntheticCustomer,
    recipient_key: `wa:${syntheticCustomer}`,
    inbound_message_id: 'wamid.synthetic.inbound.acceptance',
    phone_number_id: 'synthetic-phone-number-id',
    text: 'customer supplied text is not used as identity',
  };
  const runtimeConfig = {
    wa_config_cache: {
      __config_snapshot: {
        schema: 'wa_config_snapshot',
        schema_version: 1,
        config_version: 'cfg-synthetic-acceptance',
        domains: {
          config: {
            adminWaId: syntheticOperator,
            operatorAlertDestinationVerified: true,
          },
        },
      },
    },
  };
  const initialState = {
    acceptance_attempt_id: 'acceptance-synthetic-identity',
    window_start_utc: window.WINDOW_START_UTC,
    window_end_utc: window.WINDOW_END_UTC,
  };

  run('IDENTITY-01-no-env-opens-pending', () => {
    const result = evaluateAcceptancePreflight({ env: window, state: initialState, now: Date.parse('2026-08-20T00:30:00.000Z') });
    assert.equal(result.pass, true);
    assert.equal(result.identity_binding, 'PENDING_FIRST_SIGNED_INBOUND');
    assert.equal(result.compatibility_overrides.used_as_runtime_identity, false);
  });
  run('IDENTITY-02-unsigned-inbound-rejected', () => {
    const result = bindFirstSignedInbound({
      state: initialState,
      envelope: { ...signedEnvelope, signature_verified: false },
      now: new Date('2026-08-20T00:30:00.000Z'),
    });
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'SIGNED_RUNTIME_ENVELOPE_REQUIRED');
  });
  run('IDENTITY-03-first-signed-inbound-binds', () => {
    const result = bindFirstSignedInbound({
      state: initialState,
      envelope: signedEnvelope,
      now: new Date('2026-08-20T00:30:00.000Z'),
    });
    assert.equal(result.ok, true);
    assert.equal(result.state.identity_binding, 'BOUND');
    assert.equal(result.state.binding_source, 'SIGNED_RUNTIME_INBOUND');
    assert.equal(result.state.acceptance_customer_fingerprint.startsWith('sha256:'), true);
    assert.equal(JSON.stringify(result.state).includes(signedEnvelope.from), false);
  });
  run('IDENTITY-04-first-only-cannot-rebind', () => {
    const bound = bindFirstSignedInbound({
      state: initialState,
      envelope: signedEnvelope,
      now: new Date('2026-08-20T00:30:00.000Z'),
    });
    const second = bindFirstSignedInbound({
      state: bound.state,
      envelope: { ...signedEnvelope, from: syntheticSecondCustomer, recipient_key: `wa:${syntheticSecondCustomer}` },
      now: new Date('2026-08-20T00:31:00.000Z'),
    });
    assert.equal(second.ok, false);
    assert.equal(second.reason, 'IDENTITY_ALREADY_BOUND');
    assert.equal(second.state.acceptance_customer_fingerprint, bound.state.acceptance_customer_fingerprint);
  });
  run('IDENTITY-05-canonical-runtime-operator-source', () => {
    const result = readCanonicalOperatorDestination(runtimeConfig);
    assert.equal(result.source, RUNTIME_OPERATOR_DESTINATION_SOURCE);
    assert.equal(result.verified, true);
    assert.equal(result.operator_destination_status, 'VERIFIED');
    assert.equal(JSON.stringify(result).includes(syntheticOperator), false);
  });
  run('IDENTITY-06-distinct-customer-operator-passes', () => {
    const result = bindAndCheckRuntimeIdentity({
      state: initialState,
      envelope: signedEnvelope,
      runtimeConfig,
      now: new Date('2026-08-20T00:30:00.000Z'),
    });
    assert.equal(result.ok, true);
    assert.equal(result.collision.customer_operator_collision, 'NO');
    assert.equal(result.state.operator_destination_status, 'VERIFIED');
  });
  run('IDENTITY-07-collision-suppresses-alert', () => {
    const collisionConfig = {
      ...runtimeConfig,
      wa_config_cache: {
        __config_snapshot: {
          ...runtimeConfig.wa_config_cache.__config_snapshot,
          domains: { config: { adminWaId: signedEnvelope.from, operatorAlertDestinationVerified: true } },
        },
      },
    };
    const result = bindAndCheckRuntimeIdentity({
      state: initialState,
      envelope: signedEnvelope,
      runtimeConfig: collisionConfig,
      now: new Date('2026-08-20T00:30:00.000Z'),
    });
    assert.equal(result.ok, false);
    assert.equal(result.collision.collision, true);
    assert.equal(result.collision.reason, 'CUSTOMER_OPERATOR_COLLISION');
    assert.equal(result.state.customer_operator_collision, 'YES');
  });
  run('IDENTITY-08-missing-or-unverified-operator-fails-closed', () => {
    const unverified = readCanonicalOperatorDestination({
      wa_config_cache: {
        __config_snapshot: {
          ...runtimeConfig.wa_config_cache.__config_snapshot,
          domains: { config: { adminWaId: syntheticOperator } },
        },
      },
    });
    assert.equal(unverified.verified, false);
    const result = bindAndCheckRuntimeIdentity({
      state: initialState,
      envelope: signedEnvelope,
      runtimeConfig: { wa_config_cache: { __config_snapshot: {} } },
      now: new Date('2026-08-20T00:30:00.000Z'),
    });
    assert.equal(result.ok, false);
    assert.equal(result.collision.reason, 'OPERATOR_DESTINATION_UNVERIFIED');
  });
  run('IDENTITY-09-raw-identities-absent-from-state-and-decision', () => {
    const result = bindAndCheckRuntimeIdentity({
      state: initialState,
      envelope: signedEnvelope,
      runtimeConfig,
      now: new Date('2026-08-20T00:30:00.000Z'),
    });
    const serialized = JSON.stringify({ state: result.state, collision: result.collision });
    assert.equal(serialized.includes(signedEnvelope.from), false);
    assert.equal(serialized.includes(syntheticOperator), false);
  });
  run('IDENTITY-10-clean-handoff-ack-is-customer-safe', () => {
    const acknowledgement = 'Thanks — I am connecting you with a member of our team. Someone will reply here shortly.';
    assert.equal(isCustomerSurfaceSafe(acknowledgement), true);
    assert.equal(isCustomerSurfaceSafe('Human handoff requested | intent=handoff_request | trace=internal'), false);
  });
  run('IDENTITY-11-operator-surface-is-separate', () => {
    const customerAcknowledgement = 'I will have our team confirm that for you.';
    const operatorAlert = 'Human support requested | Case: redacted | Status: Waiting for human';
    assert.equal(isCustomerSurfaceSafe(customerAcknowledgement), true);
    assert.equal(isCustomerSurfaceSafe(operatorAlert), true);
    assert.equal(isCustomerSurfaceSafe('intent=handoff_request'), false);
  });

  const failed = results.filter((result) => result.status === 'FAIL');
  return {
    total: results.length,
    passed: results.length - failed.length,
    failed: failed.length,
    results,
    raw_identity_persisted: false,
    side_effects: false,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = runAcceptanceIdentityTests();
  console.log(JSON.stringify(report, null, 2));
  if (report.failed) process.exitCode = 1;
}
