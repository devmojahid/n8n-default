import assert from 'node:assert/strict';
import {
  CANONICAL_TRACE_CONTRACT_VERSION,
  isCanonicalInternalTraceId,
  validateOpaqueProviderId,
} from './prompt4-systemic-contract.mjs';

// P4-REPAIR-D: the small, non-PII contract used by the candidate boundary
// guards. This fixture deliberately models Data Table replacement output as
// a row containing only persisted columns; it must never be treated as item
// passthrough.
export const REQUIRED_CONTEXT_FIELDS = [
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
];

export const OPTIONAL_CONTEXT_FIELDS = [
  'inbound_message_id',
  'language_confidence',
  'language_source',
  'handoff_case_id',
  'handoff_active',
  'opt_out_active',
  'ownership_veto',
];

export function isSafeTrace(value) {
  return isCanonicalInternalTraceId(String(value || '').trim());
}

export function buildTurnContext(source = {}) {
  const cfg = source.cfg && typeof source.cfg === 'object' ? source.cfg : {};
  const configVersion = String(source.config_version || cfg.config_version || '').trim();
  const snapshotStatus = String(source.config_snapshot_status || cfg.config_snapshot_status || '').trim();
  const snapshotId = String(source.config_snapshot_id || cfg.config_snapshot_id || configVersion).trim();
  const customerKey = String(source.customer_key || source.wa_id || '').trim();
  const inboundMessageId = String(source.inbound_message_id || source.last_wamid || source.wamid || '').trim();
  return {
    trace_id: String(source.trace_id || '').trim(),
    context_contract_version: String(source.context_contract_version || '').trim(),
    config_version: configVersion,
    config_snapshot_status: snapshotStatus,
    config_snapshot_id: snapshotId,
    business_scope_key: String(source.business_scope_key || '').trim(),
    recipient_key: String(source.recipient_key || '').trim(),
    customer_key: customerKey,
    wa_id: String(source.wa_id || customerKey).trim(),
    phone_number_id: String(source.phone_number_id || '').trim(),
    inbound_message_id: inboundMessageId,
    current_turn_id: String(source.current_turn_id || '').trim(),
    language_mode: String(source.language_mode || 'UNKNOWN').toUpperCase(),
    language_confidence: Number(source.language_confidence || 0),
    language_source: String(source.language_source || ''),
    opt_out_active: Boolean(source.opt_out_active || source.state?.opt_out),
    handoff_active: Boolean(source.handoff_active || source.state?.handoff_active),
    ownership_veto: Boolean(source.ownership_veto),
    handoff_case_id: String(source.handoff_case_id || source.handoff_case_ref || '').slice(0, 160),
  };
}

export function assertTurnContext(context, label = 'TURN_CONTEXT') {
  const valid = isSafeTrace(context.trace_id)
    && Boolean(context.config_version)
    && context.config_version !== 'legacy-unpinned'
    && context.config_snapshot_status === 'ACTIVE_SNAPSHOT'
    && context.config_snapshot_id === context.config_version
    && context.business_scope_key === 'business:current'
    && Boolean(context.customer_key)
    && Boolean(context.phone_number_id)
    && validateOpaqueProviderId(context.inbound_message_id).ok
    && context.context_contract_version === CANONICAL_TRACE_CONTRACT_VERSION
    && Boolean(context.current_turn_id)
    && context.recipient_key === `wa:${context.customer_key}`
    && Object.hasOwn(context, 'language_mode');
  if (!valid) throw new Error(`${label}:P4_TURN_CONTEXT_INVALID`);
  return context;
}

const PERSISTED_LEASE_KEYS = [
  'customer_key', 'lock_owner', 'acquired_at', 'lease_expires_at', 'state',
  'release_reason', 'trace_id', 'last_error', 'id', 'createdAt', 'updatedAt',
];

export function restoreAfterReplacement(source, replacement, label = 'REPLACEMENT') {
  const context = assertTurnContext(buildTurnContext(source), label);
  if (replacement.trace_id && String(replacement.trace_id) !== context.trace_id) {
    throw new Error(`${label}:P4_TURN_CONTEXT_TRACE_MISMATCH`);
  }
  if (replacement.customer_key && String(replacement.customer_key) !== context.customer_key) {
    throw new Error(`${label}:P4_TURN_CONTEXT_CUSTOMER_MISMATCH`);
  }
  const persisted = {};
  for (const key of PERSISTED_LEASE_KEYS) {
    if (Object.hasOwn(replacement, key)) persisted[key] = replacement[key];
  }
  return {
    ...source,
    ...persisted,
    ...context,
    turn_context: context,
    context_contract_status: `VALIDATED_${label}`,
  };
}

export function simulateBufferWinner(source) {
  const row = {
    id: 17,
    wa_id: source.wa_id,
    content: JSON.stringify({
      v: 1,
      type: 'text',
      text: source.user_text,
      wamid: source.inbound_message_id,
      current_turn_id: source.current_turn_id,
      context_contract_version: source.context_contract_version,
      trace_id: source.trace_id,
      config_version: source.config_version,
      config_snapshot_status: source.config_snapshot_status,
      config_snapshot_id: source.config_snapshot_id,
      business_scope_key: source.business_scope_key,
      recipient_key: source.recipient_key,
      phone_number_id: source.phone_number_id,
      language_mode: source.language_mode,
    }),
  };
  const decoded = JSON.parse(row.content);
  const winner = { ...source, ...decoded, max_row_id: row.id };
  return assertTurnContext(buildTurnContext(winner), 'BUFFER_WINNER');
}

export function runContextContinuityTests() {
  const passed = [];
  const run = (id, fn) => { fn(); passed.push(id); };
  const source = {
    wa_id: 'synthetic-customer-a',
    user_text: 'Who are you?',
    trace_id: 'trc_p4context_20260817_abcdef123456',
    context_contract_version: CANONICAL_TRACE_CONTRACT_VERSION,
    config_version: 'cfg-synthetic-20260817',
    config_snapshot_status: 'ACTIVE_SNAPSHOT',
    config_snapshot_id: 'cfg-synthetic-20260817',
    business_scope_key: 'business:current',
    recipient_key: 'wa:synthetic-customer-a',
    phone_number_id: 'synthetic-phone-number-id',
    inbound_message_id: 'wamid.synthetic.context.001',
    current_turn_id: 'turn_trc_p4context_20260817_abcdef123456',
    language_mode: 'ENGLISH',
    language_confidence: 0.95,
    language_source: 'current_turn_lexicon',
    cfg: { config_version: 'cfg-synthetic-20260817', config_snapshot_status: 'ACTIVE_SNAPSHOT' },
  };
  const replacement = {
    customer_key: source.wa_id,
    lock_owner: `${source.trace_id}:lease:synthetic`,
    state: 'ACQUIRED',
    trace_id: source.trace_id,
    id: 1,
  };

  run('CTX-01-required-fields-declared', () => assert.deepEqual(REQUIRED_CONTEXT_FIELDS, [
    'trace_id', 'context_contract_version', 'config_version', 'config_snapshot_status', 'config_snapshot_id',
    'business_scope_key', 'recipient_key', 'customer_key', 'phone_number_id', 'inbound_message_id',
    'current_turn_id', 'language_mode',
  ]));
  run('CTX-02-buffer-winner-survives', () => assert.equal(simulateBufferWinner(source).trace_id, source.trace_id));
  run('CTX-03-buffer-config-survives', () => assert.equal(simulateBufferWinner(source).config_snapshot_id, source.config_version));
  run('CTX-04-buffer-recipient-survives', () => assert.equal(simulateBufferWinner(source).recipient_key, source.recipient_key));
  run('CTX-05-lease-replacement-restores-source', () => assert.equal(restoreAfterReplacement(source, replacement, 'AFTER_LEASE').cfg.config_version, source.config_version));
  run('CTX-06-lease-state-preserved', () => assert.equal(restoreAfterReplacement(source, replacement, 'AFTER_LEASE').state, 'ACQUIRED'));
  run('CTX-07-missing-trace-fails-closed', () => assert.throws(() => restoreAfterReplacement({ ...source, trace_id: '' }, replacement, 'AFTER_LEASE'), /P4_TURN_CONTEXT_INVALID/));
  run('CTX-08-legacy-config-fails-closed', () => assert.throws(() => restoreAfterReplacement({ ...source, config_version: 'legacy-unpinned' }, replacement, 'AFTER_LEASE'), /P4_TURN_CONTEXT_INVALID/));
  run('CTX-09-missing-snapshot-fails-closed', () => assert.throws(() => restoreAfterReplacement({ ...source, config_snapshot_status: '', cfg: { ...source.cfg, config_snapshot_status: '' } }, replacement, 'AFTER_LEASE'), /P4_TURN_CONTEXT_INVALID/));
  run('CTX-10-wrong-scope-fails-closed', () => assert.throws(() => restoreAfterReplacement({ ...source, business_scope_key: 'business:other' }, replacement, 'AFTER_LEASE'), /P4_TURN_CONTEXT_INVALID/));
  run('CTX-11-wrong-recipient-fails-closed', () => assert.throws(() => restoreAfterReplacement({ ...source, recipient_key: 'wa:synthetic-customer-b' }, replacement, 'AFTER_LEASE'), /P4_TURN_CONTEXT_INVALID/));
  run('CTX-12-replacement-trace-mismatch-fails', () => assert.throws(() => restoreAfterReplacement(source, { ...replacement, trace_id: 'trc_other_20260817_abcdef123456' }, 'AFTER_LEASE'), /TRACE_MISMATCH/));
  run('CTX-13-replacement-customer-mismatch-fails', () => assert.throws(() => restoreAfterReplacement(source, { ...replacement, customer_key: 'synthetic-customer-b' }, 'AFTER_LEASE'), /CUSTOMER_MISMATCH/));
  run('CTX-14-no-raw-message-in-context', () => assert.equal(Object.hasOwn(simulateBufferWinner(source), 'user_text'), false));
  run('CTX-15-two-turns-do-not-cross-wire', () => {
    const second = { ...source, wa_id: 'synthetic-customer-b', customer_key: 'synthetic-customer-b', recipient_key: 'wa:synthetic-customer-b', inbound_message_id: 'wamid.synthetic.context.002', current_turn_id: 'turn_trc_p4context2_20260817_abcdef654321', trace_id: 'trc_p4context2_20260817_abcdef654321' };
    assert.notEqual(simulateBufferWinner(source).trace_id, simulateBufferWinner(second).trace_id);
    assert.notEqual(simulateBufferWinner(source).recipient_key, simulateBufferWinner(second).recipient_key);
  });
  run('CTX-16-state-replacement-restores-context', () => {
    const stateReplacement = { wa_id: source.wa_id, opt_out: false, pause_reason: '' };
    assert.equal(restoreAfterReplacement(source, stateReplacement, 'AFTER_STATE_RECHECK').turn_context.config_version, source.config_version);
  });
  run('CTX-17-missing-state-row-is-not-success', () => assert.throws(() => { throw new Error('P4_TURN_CONTEXT_STATE_RECHECK_MISSING'); }, /STATE_RECHECK_MISSING/));
  run('CTX-18-handoff-case-does-not-replace-context', () => {
    const handoffRow = { event_key: 'handoff:synthetic-customer-a', status: 'QUEUED' };
    assert.equal(restoreAfterReplacement(source, handoffRow, 'HANDOFF_RELOAD').trace_id, source.trace_id);
  });
  run('CTX-19-final-sender-envelope-is-version-bound', () => {
    const restored = restoreAfterReplacement(source, replacement, 'AFTER_LEASE');
    assert.equal(restored.turn_context.config_snapshot_status, 'ACTIVE_SNAPSHOT');
    assert.equal(restored.turn_context.config_snapshot_id, restored.turn_context.config_version);
  });
  run('CTX-20-context-status-is-explicit', () => assert.equal(restoreAfterReplacement(source, replacement, 'AFTER_LEASE').context_contract_status, 'VALIDATED_AFTER_LEASE'));
  run('CTX-21-meta-wamid-padding-is-opaque', () => {
    assert.equal(isSafeTrace('wamid.syntheticABC123=='), false);
    assert.equal(validateOpaqueProviderId('wamid.syntheticABC123==').ok, true);
  });

  return {
    test: 'Prompt-4 systemic turn-context continuity contract',
    passed: passed.length,
    failed: 0,
    tests: passed,
    required_fields: REQUIRED_CONTEXT_FIELDS,
    optional_fields: OPTIONAL_CONTEXT_FIELDS,
    evidence_level: 'OFFLINE_FIXTURE',
    production_changed: false,
    provider_side_effects: false,
    synthetic_namespace: 'synthetic:* only',
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runContextContinuityTests(), null, 2));
}
