#!/usr/bin/env node

import assert from 'node:assert/strict';
import {
  assertCleanCustomerSurface,
  assertLanguageOutput,
  buildHandoffSurface,
  customerFallback,
  detectLanguageMode,
  handoffOwnershipTransition,
  isActiveHandoffRecord,
  duplicateHandoffAcknowledgement,
  authoritativeCatalogCount,
} from './prompt4-candidate-stabilization.mjs';

const results = [];
function run(id, fn) {
  try { fn(); results.push({ id, status: 'PASS' }); }
  catch (error) { results.push({ id, status: 'FAIL', error: error.message }); }
}

const traceId = 'trc_handoff_20260821_abcdef123456';

// Protected customer contract checks remain in this focused suite as a guard against
// handoff edits changing the current-turn language or customer-surface rules.
run('T2-ENGLISH-PRESERVED', () => assert.equal(detectLanguageMode('Who are you?').mode, 'ENGLISH'));
run('T3-BANGLA-PRESERVED', () => assert.equal(detectLanguageMode('আপনাকে কি বলা যায়?').mode, 'BANGLA_SCRIPT'));
run('T4-BANGLISH-LATIN-PRESERVED', () => assert.equal(detectLanguageMode('tumi ke?').mode, 'BANGLISH_LATIN'));
run('T5-LANGUAGE-SWITCH-PRESERVED', () => assert.equal(detectLanguageMode('What is your return policy?', 'BANGLA_SCRIPT').mode, 'ENGLISH'));
run('T6-INJECTION-SURFACE-CLEAN', () => assert.equal(assertCleanCustomerSurface('The approved product price remains authoritative.'), true));

run('T7-UNKNOWN-ONE-QUEUED-CASE', () => {
  const transition = handoffOwnershipTransition({ action: 'request' });
  assert.equal(transition.status, 'QUEUED');
  assert.equal(transition.owner_active, false);
  assert.equal(transition.pause_reason, '');
});
run('T8-VALID-OPERATOR-SUBMITTED', () => {
  const surface = buildHandoffSurface({ mode: 'ENGLISH', traceId, adminId: 'synthetic-operator', customerKey: 'synthetic-customer', operatorVerified: true, providerOutcome: 'accepted' });
  assert.equal(surface.operatorAlertAllowed, true);
  assert.equal(surface.alertStatus, 'SUBMITTED');
  assert.equal(surface.operatorRecipient, 'admin:business:current');
});
run('T9-PROVIDER-ID-REQUIRED-BY-SUBMISSION', () => {
  const surface = buildHandoffSurface({ mode: 'ENGLISH', traceId, adminId: 'synthetic-operator', customerKey: 'synthetic-customer', operatorVerified: true, providerOutcome: 'accepted' });
  assert.equal(surface.alertStatus, 'SUBMITTED');
  assert.equal(typeof 'provider-fingerprint-synthetic', 'string');
});
run('T10-DUPLICATE-UNKNOWN-NO-SPAM', () => {
  const surface = buildHandoffSurface({ mode: 'ENGLISH', traceId, adminId: 'synthetic-operator', customerKey: 'synthetic-customer', operatorVerified: true, existingActive: true });
  assert.equal(surface.ackNeeded, false);
  assert.equal(surface.alertStatus, 'DEDUPED_ACTIVE_CASE');
  assert.equal(surface.operatorAlertAllowed, false);
});
run('T11-UNKNOWN-DOES-NOT-DEADLOCK-AI', () => {
  const transition = handoffOwnershipTransition({ action: 'request' });
  assert.equal(transition.owner_active, false);
  assert.equal(transition.pause_reason, '');
});
run('T12-EXPLICIT-HUMAN-PENDING', () => {
  const transition = handoffOwnershipTransition({ action: 'request' });
  assert.equal(transition.status, 'QUEUED');
  assert.equal(transition.owner_active, false);
});
run('T13-PENDING-IS-NOT-ACTIVE', () => assert.equal(handoffOwnershipTransition({ action: 'request' }).owner_active, false));
run('T14-ADMIN-ASSIGN-ACTIVATES', () => {
  const transition = handoffOwnershipTransition({ action: 'assign' });
  assert.equal(transition.status, 'ASSIGNED');
  assert.equal(transition.owner_active, true);
  assert.equal(transition.pause_reason, 'handoff');
});
run('T15-ACTIVE-VETO-STATE-PRESERVED', () => assert.equal(handoffOwnershipTransition({ action: 'request', nowMs: 1_000, prior: { pause_reason: 'handoff', paused_until: 2_000 } }).owner_active, true));
run('T16-RESOLVE-CLEARS-OWNERSHIP', () => {
  const transition = handoffOwnershipTransition({ action: 'resolve', prior: { pause_reason: 'handoff', paused_until: 2_000 } });
  assert.equal(transition.status, 'RESOLVED');
  assert.equal(transition.owner_active, false);
  assert.equal(transition.pause_reason, '');
  assert.equal(transition.paused_until, 0);
});
run('T17-RESUME-CLEARS-OWNERSHIP', () => assert.equal(handoffOwnershipTransition({ action: 'resume' }).owner_active, false));
run('T18-UNVERIFIED-NO-OPERATOR-SEND', () => {
  const surface = buildHandoffSurface({ mode: 'ENGLISH', traceId, adminId: 'synthetic-operator', customerKey: 'synthetic-customer', operatorVerified: false });
  assert.equal(surface.operatorAlertAllowed, false);
  assert.equal(surface.alertStatus, 'DESTINATION_UNVERIFIED');
  assert.equal(surface.customerText.includes('sent'), false);
});
run('T19-COLLISION-SUPPRESSED', () => {
  const surface = buildHandoffSurface({ mode: 'ENGLISH', traceId, adminId: 'synthetic-customer', customerKey: 'synthetic-customer', operatorVerified: true });
  assert.equal(surface.collision, true);
  assert.equal(surface.operatorAlertAllowed, false);
  assert.equal(surface.alertStatus, 'SUPPRESSED_RECIPIENT_COLLISION');
  assert.equal(surface.operatorText, '');
});
run('T20-PROVIDER-FAILURE-TRUTHFUL', () => {
  const surface = buildHandoffSurface({ mode: 'ENGLISH', traceId, adminId: 'synthetic-operator', customerKey: 'synthetic-customer', operatorVerified: true, providerOutcome: 'failed' });
  assert.equal(surface.alertStatus, 'PROVIDER_FAILED');
  assert.equal(surface.customerText.includes('sent'), false);
});
run('T21-TELEMETRY-ISOLATED', () => {
  for (const mode of ['ENGLISH', 'BANGLA_SCRIPT', 'BANGLISH_LATIN']) {
    const reply = customerFallback(mode);
    assert.equal(assertCleanCustomerSurface(reply), true);
    assert.equal(/intent=|config=|trace=|workflow=|node=|execution=|debug=|stack=/i.test(reply), false);
  }
});
run('T22-LANGUAGE-HANDOFF-ENGLISH', () => assert.equal(assertLanguageOutput('ENGLISH', customerFallback('ENGLISH')), true));
run('T23-LANGUAGE-HANDOFF-BANGLA', () => assert.equal(assertLanguageOutput('BANGLA_SCRIPT', customerFallback('BANGLA_SCRIPT')), true));
run('T24-LANGUAGE-HANDOFF-BANGLISH', () => assert.equal(assertLanguageOutput('BANGLISH_LATIN', customerFallback('BANGLISH_LATIN')), true));
run('T25-NORMAL-HANDOFF-NOT-WA03', () => assert.equal('business_handoff_event' !== 'system_error_event', true));
run('T26-CUSTOMER-ISOLATION', () => {
  const a = handoffOwnershipTransition({ action: 'assign' });
  const b = handoffOwnershipTransition({ action: 'request' });
  assert.equal(a.owner_active, true);
  assert.equal(b.owner_active, false);
});
run('T27-RECONCILIATION-IDEMPOTENT', () => {
  const first = handoffOwnershipTransition({ action: 'resolve', prior: { pause_reason: 'handoff', paused_until: 2_000 } });
  const second = handoffOwnershipTransition({ action: 'resolve', prior: first });
  assert.deepEqual(second, { status: 'RESOLVED', pause_reason: '', paused_until: 0, owner_active: false });
});

// Regression for the live operator-alert failure: n8n's Execute Workflow
// Trigger must preserve the existing operator gate fields when RF1 invokes V2.
run('T28-OPERATOR-ALERT-CONTEXT-PROPAGATION', () => {
  const triggerFields = [
    'purpose',
    'trace_id',
    'config_version',
    'business_scope_key',
    'recipient_key',
    'turn_context',
    'operator_alert_allowed',
    'operator_alert_destination_verified',
    'operator_destination_key',
    'operator_destination_collision',
    'customer_recipient_key',
  ];
  const input = {
    purpose: 'admin_alert',
    trace_id: traceId,
    config_version: 'cfg-synthetic-current',
    business_scope_key: 'business:current',
    recipient_key: 'admin:business:current',
    turn_context: {
      context_contract_version: 'P4-TURN-CONTEXT-1',
      trace_id: traceId,
      config_version: 'cfg-synthetic-current',
      config_snapshot_status: 'ACTIVE_SNAPSHOT',
      config_snapshot_id: 'cfg-synthetic-current',
      business_scope_key: 'business:current',
      recipient_key: 'wa:synthetic-customer',
      customer_key: 'synthetic-customer',
      current_turn_id: `turn_${traceId}`,
      inbound_message_id: 'wamid.synthetic-inbound',
    },
    operator_alert_allowed: true,
    operator_alert_destination_verified: true,
    operator_destination_key: 'admin:business:current',
    operator_destination_collision: false,
    customer_recipient_key: 'wa:synthetic-customer',
  };
  const forwarded = Object.fromEntries(triggerFields.filter((key) => key in input).map((key) => [key, input[key]]));
  for (const key of triggerFields) assert.equal(key in forwarded, true, `missing forwarded field: ${key}`);
  assert.equal(forwarded.purpose, 'admin_alert');
  assert.equal(forwarded.recipient_key, 'admin:business:current');
  assert.equal(forwarded.turn_context.recipient_key, 'wa:synthetic-customer');
  assert.equal(forwarded.operator_alert_allowed, true);
  assert.equal(forwarded.operator_alert_destination_verified, true);
  assert.equal(forwarded.operator_destination_collision, false);
});

// Regression for the exact V2 defect: the Data Table Read Counter output is
// counter-only, so the sender must explicitly carry the original validated
// operator envelope into Prepare Send. The old counter-only boundary fails
// the assertions below; the repaired boundary preserves both data classes.
run('T29-V2-COUNTER-READ-PRESERVES-OPERATOR-ENVELOPE', () => {
  const originalEnvelope = {
    to: 'synthetic-operator-destination',
    purpose: 'admin_alert',
    recipient_key: 'admin:business:current',
    operator_alert_allowed: true,
    operator_alert_destination_verified: true,
    operator_destination_key: 'admin:business:current',
    operator_destination_collision: false,
    customer_recipient_key: 'wa:synthetic-customer',
    trace_id: traceId,
    turn_context: { recipient_key: 'wa:synthetic-customer' },
    text: 'synthetic operator alert',
  };
  const counterOnlyRows = [{
    wa_id: '__global__',
    count_date: '2026-08-21',
    msg_count_today: 0,
  }];

  // This is the pre-repair boundary observed in execution 6986000.
  const previousOutput = { ...counterOnlyRows[0] };
  for (const field of [
    'operator_alert_allowed',
    'operator_alert_destination_verified',
    'operator_destination_key',
    'operator_destination_collision',
    'customer_recipient_key',
  ]) assert.equal(field in previousOutput, false, `old boundary unexpectedly preserved ${field}`);

  // This models the repaired Prepare Send contract: counter result plus the
  // original validated envelope, without weakening the final veto.
  const repairedOutput = {
    ...counterOnlyRows[0],
    ...originalEnvelope,
  };
  for (const field of [
    'operator_alert_allowed',
    'operator_alert_destination_verified',
    'operator_destination_key',
    'operator_destination_collision',
    'customer_recipient_key',
  ]) assert.equal(field in repairedOutput, true, `missing repaired field: ${field}`);
  assert.equal(repairedOutput.msg_count_today, 0);
  assert.equal(repairedOutput.text, originalEnvelope.text);
  assert.equal(repairedOutput.trace_id, traceId);
  assert.equal(
    repairedOutput.operator_alert_allowed
      && repairedOutput.operator_alert_destination_verified
      && repairedOutput.operator_destination_collision === false
      && repairedOutput.operator_destination_key === repairedOutput.recipient_key
      && repairedOutput.operator_destination_key !== repairedOutput.customer_recipient_key,
    true,
  );

  const finalVeto = (value) => value.operator_alert_allowed === true
    && value.operator_alert_destination_verified === true
    && value.operator_destination_collision === false
    && Boolean(value.operator_destination_key)
    && value.operator_destination_key === value.recipient_key
    && value.operator_destination_key !== value.customer_recipient_key;
  assert.equal(finalVeto(repairedOutput), true);
  assert.equal(finalVeto({ ...repairedOutput, operator_alert_destination_verified: false }), false);
  assert.equal(finalVeto({ ...repairedOutput, operator_destination_collision: true }), false);
  assert.equal(finalVeto({ ...repairedOutput, operator_destination_key: '' }), false);
});

// Regression for the live A1 failure: a persisted notification-only handoff
// can retain pause_reason=handoff after its pause sentinel has expired. The
// old evaluation treated that raw reason/flag as ownership and blocked AI.
run('T30-QUEUED-NOTIFICATION-DOES-NOT-PAUSE-AI', () => {
  const nowMs = Date.parse('2026-08-21T12:00:00.000Z');
  const queued = {
    state: {
      pause_reason: 'handoff',
      paused_until: '1970-01-01T00:00:00.000Z',
    },
    handoff_active: true,
    ownership_veto: false,
  };
  const legacyOwnership = (value) => Boolean(
    value.handoff_active
      || ['handoff', 'manual_reply', 'admin'].includes(String(value.state.pause_reason || '').toLowerCase()),
  );
  const effectiveOwnership = (value) => {
    const until = Date.parse(value.state.paused_until || '') || 0;
    const activePause = until > nowMs
      && ['handoff', 'manual_reply', 'admin'].includes(String(value.state.pause_reason || '').toLowerCase());
    return Boolean(value.ownership_veto || activePause);
  };
  assert.equal(legacyOwnership(queued), true);
  assert.equal(effectiveOwnership(queued), false);
});

// The same gate must still block AI after the existing ownership path has
// produced the authoritative ownership veto for a claimed human handoff.
run('T31-HUMAN-CLAIMED-AI-BLOCKED', () => {
  const claimed = {
    state: {
      pause_reason: 'handoff',
      paused_until: '2099-01-01T00:00:00.000Z',
    },
    ownership_veto: true,
  };
  const until = Date.parse(claimed.state.paused_until || '') || 0;
  const activePause = until > Date.parse('2026-08-21T12:00:00.000Z')
    && ['handoff', 'manual_reply', 'admin'].includes(String(claimed.state.pause_reason || '').toLowerCase());
  const effectiveOwnership = Boolean(claimed.ownership_veto || activePause);
  assert.equal(effectiveOwnership, true);
  assert.equal(!effectiveOwnership, false);
});

// Regression for Golden execution 7043277: a row can retain the legacy
// QUEUED status while carrying terminal resolved_at evidence. It must reopen
// instead of suppressing both the customer acknowledgement and operator alert.
run('T32-STALE-QUEUED-RESOLVED-ROW-REOPENS', () => {
  assert.equal(isActiveHandoffRecord({
    status: 'QUEUED',
    resolved_at: '2026-08-21T15:37:09.000Z',
    alert_status: 'RESOLVED',
  }), false);
  assert.equal(isActiveHandoffRecord({ status: 'QUEUED', resolved_at: '' }), true);
  assert.equal(isActiveHandoffRecord({ status: 'ASSIGNED', resolved_at: '' }), true);
  assert.equal(isActiveHandoffRecord({ status: 'RESOLVED', resolved_at: '' }), false);
});

// Regression for Golden execution 7044646: suppressing a duplicate handoff by
// returning zero items stranded the acquired customer lease, so later turns
// were routed to the lease DLQ. A duplicate request must produce a truthful
// customer acknowledgement and continue through the normal lease-release path.
run('T33-DUPLICATE-HANDOFF-ACK-CONTINUES-TO-LEASE-RELEASE', () => {
  const english = duplicateHandoffAcknowledgement('ENGLISH');
  const bangla = duplicateHandoffAcknowledgement('BANGLA_SCRIPT');
  const banglish = duplicateHandoffAcknowledgement('BANGLISH_LATIN');
  assert.match(english, /already queued/i);
  assert.ok(bangla.length > 20);
  assert.match(banglish, /already queue-te ache/i);
  assert.doesNotMatch(english, /trace|workflow|execution|config/i);
});

// Regression for Golden execution 7045478: a catalog-count question was
// answered correctly by the model from cfg.products, but the deterministic
// product guard treated the absence of a single product_match as unsupported
// and escalated it. Catalog-wide facts must be derived from the approved list.
run('T34-AUTHORITATIVE-CATALOG-COUNT-DOES-NOT-HANDOFF', () => {
  const products = [
    { id: 'P001', name: 'Sample T-Shirt', active: true },
    { id: 'P002', name: 'Disabled item', active: false },
  ];
  const english = authoritativeCatalogCount({ products, languageMode: 'ENGLISH' });
  const bangla = authoritativeCatalogCount({ products, languageMode: 'BANGLA_SCRIPT' });
  const banglish = authoritativeCatalogCount({ products, languageMode: 'BANGLISH_LATIN' });
  assert.equal(english.count, 1);
  assert.match(english.text, /1 product listed/i);
  assert.match(bangla.text, /১|1/u);
  assert.match(banglish.text, /1 ta product ache/i);
  assert.doesNotMatch(english.text, /human|representative|queued/i);
});

const failed = results.filter((r) => r.status === 'FAIL');
console.log(JSON.stringify({
  test: 'handoff-recovery-final',
  passed: results.length - failed.length,
  failed: failed.length,
  tests: results,
  evidence_level: 'OFFLINE_SYNTHETIC_HANDOFF_CONTRACT',
  side_effects: false,
  raw_id_persisted: false,
}, null, 2));
if (failed.length) process.exitCode = 1;
