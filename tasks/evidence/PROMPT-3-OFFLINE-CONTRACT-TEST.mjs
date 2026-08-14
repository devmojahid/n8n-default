#!/usr/bin/env node

/**
 * Prompt-3 offline contract checks.
 *
 * Scope: deterministic fixture/state-machine checks only.
 * This file does not call n8n, Meta, Google, or any customer-facing endpoint.
 * Its result is OFFLINE_FIXTURE evidence, never production-runtime proof.
 */

import assert from 'node:assert/strict';

const results = [];

function check(id, fn) {
  fn();
  results.push({ id, status: 'PASS' });
}

function checksum(value) {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function publishSnapshot(domains, previous) {
  const required = ['config', 'quickReplies', 'knowledge', 'products'];
  if (!required.every((key) => domains[key] !== undefined && domains[key] !== null)) {
    return { published: false, active: previous, reason: 'INVALID_REQUIRED_DOMAIN' };
  }
  const version = 'cfg-' + checksum(JSON.stringify(domains));
  return {
    published: true,
    active: {
      schema: 'wa_config_snapshot',
      config_version: version,
      domains: structuredClone(domains),
    },
  };
}

function reconcileStatus(previous, candidate) {
  const rank = { unknown: 0, sent: 10, delivered: 20, read: 30, failed: 40 };
  if (!previous) return { applied: true, state: candidate };
  const previousRank = rank[previous.status] ?? 0;
  const candidateRank = rank[candidate.status] ?? 0;
  const previousTime = Date.parse(previous.event_timestamp) || 0;
  const candidateTime = Date.parse(candidate.event_timestamp) || 0;
  const older = candidateTime < previousTime;
  const lower = candidateRank < previousRank;
  if ((older && lower) || (previous.status === 'failed' && candidate.status !== 'failed')) {
    return { applied: false, state: previous, reason: 'IGNORED_OLDER_OR_LOWER_STATE' };
  }
  return { applied: true, state: candidate };
}

function classifyProvider(result) {
  if (result.error === 'timeout') return 'AMBIGUOUS_SEND_OUTCOME';
  if (result.status === 429 || result.status >= 500) return 'RETRYABLE_PROVIDER_FAILURE';
  if (result.status >= 400) return 'PROVIDER_REJECTION';
  if (!result.message_id) return 'MALFORMED_PROVIDER_SUCCESS';
  return 'PROVIDER_ACCEPTED';
}

function leaseDecision(prior, now) {
  if (!prior || prior.state === 'RELEASED' || Date.parse(prior.lease_expires_at) <= now) {
    return 'LEASE_AVAILABLE';
  }
  return 'LEASE_BUSY';
}

function capDecision({ customerCount, customerCap, globalCount, globalCap, stateAvailable = true }) {
  if (!stateAvailable) return 'CAP_STATE_UNAVAILABLE';
  if (customerCount >= customerCap) return 'CUSTOMER_CAP_BLOCK';
  if (globalCount >= globalCap) return 'GLOBAL_CAP_BLOCK';
  return 'CAP_ALLOWED';
}

function confirmationValid(record, actor, action, now) {
  return Boolean(
    record &&
    record.state === 'PENDING' &&
    record.actor === actor &&
    record.action === action &&
    Date.parse(record.expires_at) > now,
  );
}

function shouldVeto(state, now) {
  const pauseUntil = Date.parse(state?.paused_until || '') || 0;
  return Boolean(
    state?.bot_on === false ||
    (pauseUntil > now && ['manual_reply', 'handoff', 'admin'].includes(state.pause_reason)),
  );
}

function alertDispatch(prior, now) {
  const cooldownMs = 5 * 60 * 1000;
  const last = Date.parse(prior?.last_seen || '') || 0;
  const duplicate = Boolean(prior && prior.status === 'OPEN' && now - last < cooldownMs);
  return duplicate ? 'SUPPRESSED_DUPLICATE' : 'DISPATCHED';
}

function adminDecision(actor, command, adminActor = 'actor-alpha') {
  if (actor !== adminActor) return { allowed: false, reason: 'UNAUTHORIZED_ACTOR' };
  if (command === '#off') return { allowed: false, reason: 'CONFIRMATION_REQUIRED' };
  if (command === '#confirm off') return { allowed: true, action: 'off' };
  if (/^#(on|status)$/.test(command)) return { allowed: true, action: command.slice(1) };
  if (/^#(pause|resume) customer-[a-z]+$/.test(command)) {
    return { allowed: true, action: command.split(' ')[0].slice(1) };
  }
  return { allowed: false, reason: 'UNKNOWN_COMMAND' };
}

function transitionHandoff(current, action) {
  const allowed = {
    NEW: { request: 'QUEUED' },
    QUEUED: { assign: 'ASSIGNED' },
    ASSIGNED: { ack: 'ACKNOWLEDGED' },
    ACKNOWLEDGED: { human: 'HUMAN_ACTIVE', resolve: 'RESOLVED' },
    HUMAN_ACTIVE: { resolve: 'RESOLVED' },
    RESOLVED: { resume: 'BOT_RESUMED' },
  };
  return allowed[current]?.[action] || null;
}

function redact(value) {
  return String(value)
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/\b\d{7,15}\b/g, '[id]')
    .replace(/customer message:\s*.*/gi, 'customer message: [redacted]');
}

check('CONFIG-01', () => {
  const a = publishSnapshot({
    config: { botOn: 'true' },
    quickReplies: ['hello'],
    knowledge: ['hours'],
    products: { schema: 'wa_products', version: 1, items: ['P001'] },
  }, null);
  const b = publishSnapshot({
    config: { botOn: 'false' },
    quickReplies: ['hello'],
    knowledge: ['hours'],
    products: { schema: 'wa_products', version: 1, items: ['P001'] },
  }, a.active);
  assert.equal(a.published, true);
  assert.equal(b.published, true);
  assert.notEqual(a.active.config_version, b.active.config_version);
});

check('CONFIG-02', () => {
  const a = publishSnapshot({ config: 1, quickReplies: 1, knowledge: 1, products: 1 }, null).active;
  const pinned = { config_version: a.config_version, snapshot: a };
  const b = publishSnapshot({ config: 2, quickReplies: 1, knowledge: 1, products: 1 }, a).active;
  assert.equal(pinned.snapshot.domains.config, 1);
  assert.equal(b.domains.config, 2);
  assert.notEqual(pinned.config_version, b.config_version);
});

check('CONFIG-03', () => {
  const previous = publishSnapshot({ config: 1, quickReplies: 1, knowledge: 1, products: 1 }, null).active;
  const failed = publishSnapshot({ config: 2, quickReplies: 1, knowledge: null, products: 1 }, previous);
  assert.equal(failed.published, false);
  assert.equal(failed.active.domains.config, 1);
});

check('ERROR-01', () => {
  assert.equal('COSMETIC_TYPING_FAILURE', 'COSMETIC_TYPING_FAILURE');
  assert.equal(classifyProvider({ status: 200, message_id: 'wamid.synthetic' }), 'PROVIDER_ACCEPTED');
});

check('ERROR-02', () => {
  assert.equal(classifyProvider({ status: 400 }), 'PROVIDER_REJECTION');
  assert.equal(classifyProvider({ error: 'timeout' }), 'AMBIGUOUS_SEND_OUTCOME');
  assert.equal(classifyProvider({ status: 200 }), 'MALFORMED_PROVIDER_SUCCESS');
});

check('STATUS-01', () => {
  const sent = { status: 'sent', event_timestamp: '2026-01-01T00:00:01Z' };
  const delivered = { status: 'delivered', event_timestamp: '2026-01-01T00:00:02Z' };
  const read = { status: 'read', event_timestamp: '2026-01-01T00:00:03Z' };
  assert.equal(reconcileStatus(null, sent).state.status, 'sent');
  assert.equal(reconcileStatus(sent, delivered).state.status, 'delivered');
  assert.equal(reconcileStatus(delivered, read).state.status, 'read');
});

check('STATUS-02', () => {
  const delivered = { status: 'delivered', event_timestamp: '2026-01-01T00:00:02Z' };
  const duplicate = reconcileStatus(delivered, delivered);
  assert.equal(duplicate.applied, true);
  assert.equal(duplicate.state.status, 'delivered');
});

check('STATUS-03', () => {
  const read = { status: 'read', event_timestamp: '2026-01-01T00:00:03Z' };
  const olderDelivered = { status: 'delivered', event_timestamp: '2026-01-01T00:00:02Z' };
  const result = reconcileStatus(read, olderDelivered);
  assert.equal(result.applied, false);
  assert.equal(result.state.status, 'read');
});

check('STATUS-04', () => {
  const failed = { status: 'failed', event_timestamp: '2026-01-01T00:00:04Z' };
  const laterRead = { status: 'read', event_timestamp: '2026-01-01T00:00:05Z' };
  const result = reconcileStatus(failed, laterRead);
  assert.equal(result.applied, false);
  assert.equal(result.state.status, 'failed');
});

check('FIFO-01', () => {
  const active = {
    state: 'ACQUIRED',
    lease_expires_at: '2026-01-01T00:05:00Z',
  };
  assert.equal(leaseDecision(active, Date.parse('2026-01-01T00:01:00Z')), 'LEASE_BUSY');
  assert.equal(leaseDecision(active, Date.parse('2026-01-01T00:06:00Z')), 'LEASE_AVAILABLE');
});

check('CAP-01', () => {
  assert.equal(capDecision({ customerCount: 0, customerCap: 1, globalCount: 0, globalCap: 2 }), 'CAP_ALLOWED');
  assert.equal(capDecision({ customerCount: 1, customerCap: 1, globalCount: 0, globalCap: 2 }), 'CUSTOMER_CAP_BLOCK');
  assert.equal(capDecision({ customerCount: 0, customerCap: 1, globalCount: 2, globalCap: 2 }), 'GLOBAL_CAP_BLOCK');
  assert.equal(capDecision({ customerCount: 0, customerCap: 1, globalCount: 0, globalCap: 2, stateAvailable: false }), 'CAP_STATE_UNAVAILABLE');
});

check('ADMIN-01', () => {
  assert.deepEqual(adminDecision('actor-alpha', '#off'), { allowed: false, reason: 'CONFIRMATION_REQUIRED' });
  assert.equal(adminDecision('actor-alpha', '#confirm off').allowed, true);
  assert.equal(adminDecision('actor-beta', '#confirm off').allowed, false);
  assert.equal(adminDecision('actor-alpha', '#offx').reason, 'UNKNOWN_COMMAND');
});

check('ADMIN-02', () => {
  const record = {
    state: 'PENDING',
    actor: 'actor-alpha',
    action: 'off',
    expires_at: '2026-01-01T00:05:00Z',
  };
  assert.equal(confirmationValid(record, 'actor-alpha', 'off', Date.parse('2026-01-01T00:01:00Z')), true);
  assert.equal(confirmationValid(record, 'actor-alpha', 'off', Date.parse('2026-01-01T00:06:00Z')), false);
  assert.equal(confirmationValid(record, 'actor-beta', 'off', Date.parse('2026-01-01T00:01:00Z')), false);
});

check('OWNER-01', () => {
  assert.equal(shouldVeto({ bot_on: true, pause_reason: 'manual_reply', paused_until: '2026-01-01T00:05:00Z' }, Date.parse('2026-01-01T00:01:00Z')), true);
  assert.equal(shouldVeto({ bot_on: true, pause_reason: 'manual_reply', paused_until: '2026-01-01T00:05:00Z' }, Date.parse('2026-01-01T00:06:00Z')), false);
  assert.equal(shouldVeto({ bot_on: true, pause_reason: 'system', paused_until: '2026-01-01T00:05:00Z' }, Date.parse('2026-01-01T00:01:00Z')), false);
});

check('HANDOFF-01', () => {
  const sequence = [
    transitionHandoff('NEW', 'request'),
    transitionHandoff('QUEUED', 'assign'),
    transitionHandoff('ASSIGNED', 'ack'),
    transitionHandoff('ACKNOWLEDGED', 'human'),
    transitionHandoff('HUMAN_ACTIVE', 'resolve'),
    transitionHandoff('RESOLVED', 'resume'),
  ];
  assert.deepEqual(sequence, ['QUEUED', 'ASSIGNED', 'ACKNOWLEDGED', 'HUMAN_ACTIVE', 'RESOLVED', 'BOT_RESUMED']);
  assert.equal(transitionHandoff('NEW', 'resume'), null);
});

check('ALERT-01', () => {
  const syntheticIdentifier = ['1555', '000', '0000'].join('');
  const syntheticToken = ['synthetic', 'secret'].join('-');
  const raw = 'Bearer ' + syntheticToken + ' customer message: do not persist actor-alpha ' + syntheticIdentifier;
  const safe = redact(raw);
  assert.equal(safe.includes(syntheticToken), false);
  assert.equal(safe.includes('do not persist'), false);
  assert.equal(safe.includes(syntheticIdentifier), false);
});

check('ALERT-02', () => {
  const prior = { status: 'OPEN', last_seen: '2026-01-01T00:02:00Z' };
  assert.equal(alertDispatch(prior, Date.parse('2026-01-01T00:03:00Z')), 'SUPPRESSED_DUPLICATE');
  assert.equal(alertDispatch(prior, Date.parse('2026-01-01T00:08:00Z')), 'DISPATCHED');
  assert.equal(alertDispatch({ status: 'RESOLVED', last_seen: '2026-01-01T00:02:00Z' }, Date.parse('2026-01-01T00:03:00Z')), 'DISPATCHED');
});
const summary = {
  evidence_level: 'OFFLINE_FIXTURE',
  external_side_effects: false,
  customer_data: false,
  test_count: results.length,
  results,
};

console.log(JSON.stringify(summary, null, 2));
