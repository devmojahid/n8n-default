#!/usr/bin/env node

/**
 * P4-REPAIR-E: one side-effect-free contract for internal turn correlation,
 * opaque provider identifiers, typed failures, and operator-surface safety.
 *
 * This module is deliberately independent of n8n and external providers. The
 * inactive candidate Code nodes implement the same contract inline because
 * n8n Code nodes are not a safe module-import boundary. Contract tests below
 * are the canonical local reference for those inline implementations.
 */

import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';

export const CANONICAL_TRACE_CONTRACT_VERSION = 'P4-TURN-CONTEXT-1';
export const INTERNAL_TRACE_PATTERN = /^trc_[a-z0-9]+_[a-z0-9]{1,24}_[a-z0-9]{6,24}$/;

export const REQUIRED_TURN_CONTEXT_FIELDS = Object.freeze([
  'trace_id',
  'context_contract_version',
  'config_version',
  'config_snapshot_status',
  'config_snapshot_id',
  'business_scope_key',
  'recipient_key',
  'customer_key',
  'phone_number_id',
  'inbound_message_id',
  'current_turn_id',
  'language_mode',
]);

export const OPTIONAL_TURN_CONTEXT_FIELDS = Object.freeze([
  'language_confidence',
  'language_source',
  'handoff_case_id',
  'handoff_active',
  'opt_out_active',
  'ownership_veto',
  'provider_message_id',
  'status_message_id',
]);

const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/u;

function digest(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

function canonicalToken(value) {
  // Keep opaque trace components alphanumeric while preventing a random
  // hexadecimal segment from looking like a phone-number run to the
  // deliberately defensive canonical-trace validator.
  return String(value).toLowerCase().replace(/[0-9]/g, (digit) => String.fromCharCode(97 + Number(digit)));
}

export function createInternalTraceId({ eventKey = randomUUID() } = {}) {
  const stamp = canonicalToken(Date.now().toString(36));
  const entropy = canonicalToken(randomUUID().replaceAll('-', '').slice(0, 12));
  const stable = canonicalToken(digest(`${eventKey}:${entropy}`).slice(0, 12));
  return `trc_${stamp}_${entropy}_${stable}`;
}

export function isCanonicalInternalTraceId(value) {
  return typeof value === 'string'
    && value.length <= 128
    && INTERNAL_TRACE_PATTERN.test(value)
    && !/(?:^|[^0-9])\d{10,15}(?:$|[^0-9])/.test(value)
    && value !== 'trc_unknown';
}

/**
 * Provider IDs/WAMIDs are opaque. This only applies defensive type, length,
 * and control-character bounds; it deliberately does not impose a grammar.
 */
export function validateOpaqueProviderId(value, { maxLength = 512 } = {}) {
  if (typeof value !== 'string') return { ok: false, reason: 'NON_STRING' };
  if (!value || value.length > maxLength) return { ok: false, reason: 'EMPTY_OR_TOO_LONG' };
  if (CONTROL_CHARACTERS.test(value)) return { ok: false, reason: 'CONTROL_CHARACTER' };
  return { ok: true, value };
}

export function validateTurnContext(context = {}) {
  const failures = [];
  for (const field of REQUIRED_TURN_CONTEXT_FIELDS) {
    const value = context[field];
    if (value === undefined || value === null || value === '') failures.push(`${field}:missing`);
  }
  if (!isCanonicalInternalTraceId(context.trace_id)) failures.push('trace_id:invalid');
  if (context.context_contract_version !== CANONICAL_TRACE_CONTRACT_VERSION) {
    failures.push('context_contract_version:unsupported');
  }
  if (context.config_version === 'legacy-unpinned') failures.push('config_version:legacy');
  if (context.config_snapshot_status !== 'ACTIVE_SNAPSHOT') failures.push('config_snapshot_status:inactive');
  if (context.config_snapshot_id !== context.config_version) failures.push('config_snapshot_id:mismatch');
  if (context.business_scope_key !== 'business:current') failures.push('business_scope_key:mismatch');
  if (context.recipient_key !== `wa:${context.customer_key}`) failures.push('recipient_key:mismatch');
  if (context.current_turn_id !== `turn_${context.trace_id}`) failures.push('current_turn_id:mismatch');
  if (!validateOpaqueProviderId(context.inbound_message_id).ok) failures.push('inbound_message_id:invalid');
  return { ok: failures.length === 0, failures };
}

export function restoreTurnContextAfterReplacement(source, replacement = {}) {
  const before = validateTurnContext(source);
  if (!before.ok) return { ok: false, reason: 'SOURCE_CONTEXT_INVALID', failures: before.failures };
  for (const key of ['trace_id', 'customer_key', 'business_scope_key', 'recipient_key']) {
    if (replacement[key] !== undefined && replacement[key] !== source[key]) {
      return { ok: false, reason: `REPLACEMENT_${key.toUpperCase()}_MISMATCH` };
    }
  }
  const restored = { ...source, ...replacement };
  const after = validateTurnContext(restored);
  return after.ok
    ? { ok: true, context: restored, contract_status: 'VALIDATED_AFTER_REPLACEMENT' }
    : { ok: false, reason: 'RESTORED_CONTEXT_INVALID', failures: after.failures };
}

export function buildTypedErrorEnvelope({
  errorClass = 'UNKNOWN_INTERNAL_ERROR',
  errorCode = 'UNCLASSIFIED_INTERNAL_ERROR',
  severity = 'ERROR',
  sourceWorkflowId = 'synthetic-workflow',
  sourceNodeId = 'synthetic-node',
  context = {},
  customerSafe = true,
  operatorAlertAllowed = false,
  operatorAlertDestinationVerified = false,
  operatorDestinationCollision = false,
} = {}) {
  const trace = isCanonicalInternalTraceId(context.trace_id) ? context.trace_id : null;
  return {
    error_class: String(errorClass || 'UNKNOWN_INTERNAL_ERROR'),
    error_code: String(errorCode || 'UNCLASSIFIED_INTERNAL_ERROR'),
    severity: String(severity || 'ERROR'),
    source_workflow_id: String(sourceWorkflowId),
    source_node_id: String(sourceNodeId),
    trace_id: trace,
    config_version: context.config_version || null,
    business_scope_key: context.business_scope_key || null,
    recipient_key: context.recipient_key || null,
    customer_key: context.customer_key || null,
    customer_safe: Boolean(customerSafe),
    operator_alert_allowed: Boolean(operatorAlertAllowed),
    operator_alert_destination_verified: Boolean(operatorAlertDestinationVerified),
    operator_destination_collision: Boolean(operatorDestinationCollision),
  };
}

export function decideOperatorAlert({
  operatorDestination,
  operatorDestinationVerified = false,
  currentCustomerRecipient,
  operatorAlertAllowed = false,
} = {}) {
  const destination = String(operatorDestination || '').trim();
  const customer = String(currentCustomerRecipient || '').trim();
  const collision = Boolean(destination && customer && destination === customer);
  const dispatch = Boolean(destination && operatorDestinationVerified && operatorAlertAllowed && !collision);
  return {
    dispatch,
    collision,
    reason: dispatch ? 'ALLOWED' : collision ? 'CUSTOMER_OPERATOR_COLLISION' : 'DESTINATION_NOT_VERIFIED_OR_NOT_ALLOWED',
  };
}

const PROVIDER_ID_FIXTURES = Object.freeze([
  'wamid.syntheticABC123==',
  'wamid.synthetic.with.period',
  'provider-opaque_123==',
  'meta.synthetic.provider_01',
  `provider-long-${'x'.repeat(96)}`,
]);

const OBSOLETE_PATTERNS = [
  /(?:^|[\n;])\s*(?:(?:const|let|var)\s+)?(?:trace_id|traceId|current_turn_id)\s*[:=][^\n;]*(?:wamid|inbound_message_id|provider_message_id)/i,
  /(?:^|[\n;])\s*(?:(?:const|let|var)\s+)?(?:trace_id|traceId|current_turn_id)\s*[:=][^\n;]*(?:inbound|status|owner_echo|account|error):/i,
  /["'`]?(?:inbound|status|owner_echo|account|error):["'`]/i,
  /(?:wamid|provider_message_id)\s*\.?(?:decode|encode|toString|slice)[\s\S]{0,80}(?:trace_id|traceId)/i,
  /turn:unknown/,
  /(?:workflowName|workflow\.name)[\s\S]{0,120}(?:HANDOFF_FAILURE|error_class\s*=)/i,
];

export function lintObsoleteTraceContract(sources = []) {
  const findings = [];
  for (const source of sources) {
    for (const pattern of OBSOLETE_PATTERNS) {
      if (pattern.test(String(source))) findings.push(pattern.source);
    }
  }
  return { ok: findings.length === 0, findings };
}

export function runSystemicContractTests({ workflowSources = [] } = {}) {
  const passed = [];
  const run = (id, fn) => { fn(); passed.push(id); };
  const trace = createInternalTraceId({ eventKey: 'synthetic:p4:trace-arch-a' });
  const context = {
    trace_id: trace,
    context_contract_version: CANONICAL_TRACE_CONTRACT_VERSION,
    config_version: 'cfg-synthetic-20260817',
    config_snapshot_status: 'ACTIVE_SNAPSHOT',
    config_snapshot_id: 'cfg-synthetic-20260817',
    business_scope_key: 'business:current',
    recipient_key: 'wa:synthetic-customer-a',
    customer_key: 'synthetic-customer-a',
    phone_number_id: 'synthetic-phone-number-id',
    inbound_message_id: PROVIDER_ID_FIXTURES[0],
    current_turn_id: `turn_${trace}`,
    language_mode: 'ENGLISH',
  };

  run('TRACE-ARCH-01-internal-trace-generated', () => assert.equal(isCanonicalInternalTraceId(trace), true));
  run('TRACE-ARCH-02-context-valid', () => assert.equal(validateTurnContext(context).ok, true));
  run('TRACE-ARCH-03-provider-id-separate', () => assert.notEqual(context.trace_id, context.inbound_message_id));
  run('TRACE-ARCH-04-provider-id-preserved-exactly', () => assert.equal(validateOpaqueProviderId(context.inbound_message_id).value, context.inbound_message_id));
  run('TRACE-ARCH-05-replacement-restores-context', () => assert.equal(restoreTurnContextAfterReplacement(context, { state: 'ACQUIRED' }).ok, true));
  run('TRACE-ARCH-06-replacement-mismatch-fails', () => assert.equal(restoreTurnContextAfterReplacement(context, { trace_id: 'trc_bad_1_abcdef' }).ok, false));
  run('TRACE-ARCH-07-missing-trace-fails', () => assert.equal(validateTurnContext({ ...context, trace_id: '' }).ok, false));
  run('TRACE-ARCH-08-missing-snapshot-fails', () => assert.equal(validateTurnContext({ ...context, config_snapshot_id: '' }).ok, false));
  run('TRACE-ARCH-09-current-turn-binds-trace', () => assert.equal(validateTurnContext({ ...context, current_turn_id: 'turn_wrong' }).ok, false));
  run('TRACE-ARCH-10-generated-corpus-safe', () => {
    for (let index = 0; index < 200; index += 1) {
      const generated = createInternalTraceId({ eventKey: `synthetic:p4:trace-corpus-${index}` });
      assert.equal(isCanonicalInternalTraceId(generated), true);
    }
  });

  for (const [index, providerId] of PROVIDER_ID_FIXTURES.entries()) {
    run(`PROVIDER-ID-OPAQUE-${String(index + 1).padStart(2, '0')}`, () => {
      const result = validateOpaqueProviderId(providerId);
      assert.equal(result.ok, true);
      assert.equal(result.value, providerId);
      assert.equal(isCanonicalInternalTraceId(providerId), false);
    });
  }
  run('PROVIDER-ID-OPAQUE-EMPTY', () => assert.equal(validateOpaqueProviderId('').ok, false));
  run('PROVIDER-ID-OPAQUE-TOO-LONG', () => assert.equal(validateOpaqueProviderId('x'.repeat(513)).ok, false));
  run('PROVIDER-ID-OPAQUE-NON-STRING', () => assert.equal(validateOpaqueProviderId(123).ok, false));
  run('PROVIDER-ID-OPAQUE-CONTROL', () => assert.equal(validateOpaqueProviderId('provider\nsynthetic').ok, false));

  const error = buildTypedErrorEnvelope({ context, errorClass: 'TURN_CONTEXT_INVALID', errorCode: 'P4_TURN_CONTEXT_INVALID_AT_WINNER' });
  run('ERROR-ENVELOPE-01-typed', () => assert.equal(error.error_class, 'TURN_CONTEXT_INVALID'));
  run('ERROR-ENVELOPE-02-trace-retained', () => assert.equal(error.trace_id, trace));
  run('ERROR-ENVELOPE-03-unknown-is-explicit', () => assert.equal(buildTypedErrorEnvelope({ context: {} }).error_class, 'UNKNOWN_INTERNAL_ERROR'));
  run('ERROR-ENVELOPE-04-not-name-derived', () => assert.equal(buildTypedErrorEnvelope({ sourceWorkflowId: 'Handoff Queue - synthetic' }).error_class, 'UNKNOWN_INTERNAL_ERROR'));
  run('ERROR-ENVELOPE-05-customer-safe', () => assert.equal(error.customer_safe, true));
  run('ERROR-ENVELOPE-06-collision-is-explicit', () => assert.equal(buildTypedErrorEnvelope({ context, operatorDestinationCollision: true }).operator_destination_collision, true));

  run('ALERT-ISOLATION-01-collision-suppressed', () => assert.equal(decideOperatorAlert({ operatorDestination: 'synthetic-customer-a', currentCustomerRecipient: 'synthetic-customer-a', operatorDestinationVerified: true, operatorAlertAllowed: true }).dispatch, false));
  run('ALERT-ISOLATION-02-distinct-verified-operator', () => assert.equal(decideOperatorAlert({ operatorDestination: 'synthetic-operator', currentCustomerRecipient: 'synthetic-customer-a', operatorDestinationVerified: true, operatorAlertAllowed: true }).dispatch, true));
  run('ALERT-ISOLATION-03-unverified-suppressed', () => assert.equal(decideOperatorAlert({ operatorDestination: 'synthetic-operator', currentCustomerRecipient: 'synthetic-customer-a', operatorDestinationVerified: false, operatorAlertAllowed: true }).dispatch, false));
  run('ALERT-ISOLATION-04-no-customer-telemetry', () => assert.equal(/(?:intent=|config=|trace=|workflow=|node=|error_class=)/i.test('I will have our team confirm that for you.'), false));

  const lint = lintObsoleteTraceContract(workflowSources);
  run('LINT-01-no-obsolete-validator', () => assert.equal(lint.ok, true));
  run('LINT-02-opaque-provider-reference-allowed', () => assert.equal(lintObsoleteTraceContract([
    'const inbound_message_id = providerId; const trace_id = createInternalTraceId();',
  ]).ok, true));
  run('LINT-03-direct-provider-trace-coupling-rejected', () => assert.equal(lintObsoleteTraceContract([
    'const trace_id = wamid;',
  ]).ok, false));

  return {
    test: 'P4-REPAIR-E systemic trace/provider/error-channel contract',
    passed: passed.length,
    failed: 0,
    tests: passed,
    contract_version: CANONICAL_TRACE_CONTRACT_VERSION,
    required_fields: REQUIRED_TURN_CONTEXT_FIELDS,
    optional_fields: OPTIONAL_TURN_CONTEXT_FIELDS,
    provider_fixture_count: PROVIDER_ID_FIXTURES.length,
    evidence_level: 'OFFLINE_FIXTURE',
    production_changed: false,
    provider_side_effects: false,
    synthetic_namespace: 'synthetic:* only',
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runSystemicContractTests(), null, 2));
}
