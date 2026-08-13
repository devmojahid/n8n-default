#!/usr/bin/env node

/**
 * P0-04 deterministic contract test.
 *
 * This is deliberately a repository-only state-machine harness. It proves
 * isolation and transition rules for the proposed contract; it does not claim
 * that the current n8n Data Table path is atomic or that owner echoes are
 * available for this account.
 */

import assert from 'node:assert/strict';

const STATES = Object.freeze({
  AI_ACTIVE: 'AI_ACTIVE',
  HANDOFF_REQUESTED: 'HANDOFF_REQUESTED',
  HUMAN_OWNED: 'HUMAN_OWNED',
  AI_PAUSED_MANUAL: 'AI_PAUSED_MANUAL',
  AI_ACTIVE_RESUMED: 'AI_ACTIVE_RESUMED',
});

function initial(customerKey) {
  return {
    customerKey,
    state: STATES.AI_ACTIVE,
    reason: 'initial',
    owner: '',
    requestedAt: null,
    acknowledgedAt: null,
    lastHumanActivityAt: null,
    pauseUntil: null,
    resumeRule: 'explicit_or_expiry_without_recent_human_activity',
    updatedAt: 0,
  };
}

function transition(current, event) {
  const next = { ...current, updatedAt: event.at };
  if (event.type === 'handoff_requested') {
    return { ...next, state: STATES.HANDOFF_REQUESTED, reason: event.reason ?? 'handoff', requestedAt: event.at };
  }
  if (event.type === 'owner_acknowledged' || event.type === 'owner_activity') {
    return {
      ...next,
      state: STATES.HUMAN_OWNED,
      reason: event.reason ?? 'human_activity',
      owner: event.owner ?? current.owner,
      acknowledgedAt: current.acknowledgedAt ?? event.at,
      lastHumanActivityAt: event.at,
      pauseUntil: null,
    };
  }
  if (event.type === 'manual_pause') {
    return {
      ...next,
      state: STATES.AI_PAUSED_MANUAL,
      reason: event.reason ?? 'manual_pause',
      pauseUntil: event.pauseUntil ?? null,
    };
  }
  if (event.type === 'manual_resume') {
    return {
      ...next,
      state: STATES.AI_ACTIVE_RESUMED,
      reason: 'manual_resume',
      pauseUntil: null,
    };
  }
  if (event.type === 'expiry') {
    const expiry = current.pauseUntil == null || current.pauseUntil <= event.at;
    const humanRecent = current.lastHumanActivityAt != null
      && event.at - current.lastHumanActivityAt < (event.quietMs ?? 30 * 60 * 1000);
    if (expiry && !humanRecent && current.state !== STATES.HUMAN_OWNED) {
      return { ...next, state: STATES.AI_ACTIVE_RESUMED, reason: 'pause_expired', pauseUntil: null };
    }
  }
  return next;
}

function canCreateOutbound(record) {
  return record.state === STATES.AI_ACTIVE || record.state === STATES.AI_ACTIVE_RESUMED;
}

const tests = [];
function test(id, fn) {
  fn();
  tests.push(id);
}

test('OWNER-SM-01 customer isolation', () => {
  const alice = transition(initial('customer-a'), { type: 'manual_pause', at: 100, pauseUntil: 500 });
  const bob = initial('customer-b');
  assert.equal(alice.state, STATES.AI_PAUSED_MANUAL);
  assert.equal(canCreateOutbound(alice), false);
  assert.equal(canCreateOutbound(bob), true);
});

test('OWNER-SM-02 owner activity owns only the target', () => {
  const state = transition(initial('customer-a'), { type: 'owner_activity', at: 200, owner: 'owner-1' });
  assert.equal(state.state, STATES.HUMAN_OWNED);
  assert.equal(state.lastHumanActivityAt, 200);
  assert.equal(canCreateOutbound(state), false);
});

test('OWNER-SM-03 handoff is recorded before acknowledgement text is considered truthful', () => {
  const state = transition(initial('customer-a'), { type: 'handoff_requested', at: 300, reason: 'needs_human' });
  assert.equal(state.state, STATES.HANDOFF_REQUESTED);
  assert.equal(state.requestedAt, 300);
  assert.equal(canCreateOutbound(state), false);
});

test('OWNER-SM-04 manual resume is explicit', () => {
  const paused = transition(initial('customer-a'), { type: 'manual_pause', at: 100, pauseUntil: null });
  const resumed = transition(paused, { type: 'manual_resume', at: 200 });
  assert.equal(resumed.state, STATES.AI_ACTIVE_RESUMED);
  assert.equal(canCreateOutbound(resumed), true);
});

test('OWNER-SM-05 expiry does not resume over recent human activity', () => {
  const owned = transition(initial('customer-a'), { type: 'owner_activity', at: 1000 });
  const afterExpiry = transition(owned, { type: 'expiry', at: 1100, quietMs: 180 });
  assert.equal(afterExpiry.state, STATES.HUMAN_OWNED);
  assert.equal(canCreateOutbound(afterExpiry), false);
});

test('OWNER-SM-06 restart preserves the customer state and send veto', () => {
  const persisted = transition(initial('customer-a'), { type: 'manual_pause', at: 100, pauseUntil: 500 });
  const restored = JSON.parse(JSON.stringify(persisted));
  assert.equal(restored.state, STATES.AI_PAUSED_MANUAL);
  assert.equal(canCreateOutbound(restored), false);
});

test('OWNER-SM-07 race contract checks state at intent creation', () => {
  const active = initial('customer-a');
  const owned = transition(active, { type: 'owner_acknowledged', at: 100 });
  assert.equal(canCreateOutbound(active), true);
  assert.equal(canCreateOutbound(owned), false);
});

console.log(JSON.stringify({
  testSuite: 'P0-04 owner pause/resume state-machine contract',
  classification: 'DESIGN_CONTRACT_ONLY',
  states: Object.values(STATES),
  passed: tests.length,
  tests,
  runtimeIntegrationProven: false,
  ownerEchoAvailabilityProven: false,
  productionChanged: false,
}, null, 2));
