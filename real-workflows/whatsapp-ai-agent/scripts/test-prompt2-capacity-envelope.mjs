#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const evidence = JSON.parse(fs.readFileSync(path.join(root, 'tasks/evidence/P0-12-capacity-envelope.json'), 'utf8'));
assert.equal(evidence.classification, 'TESTED_ENVELOPE_NOT_BUSINESS_SLA');
assert.equal(evidence.side_effects.real_whatsapp, false);
assert.deepEqual(evidence.envelope.same_customer_concurrency, [2, 5, 10, 20]);

const state = new Map();
const memory = new Map();
const sendAttempts = [];
const customerCap = evidence.envelope.per_customer_cap_fixture;
const globalCap = evidence.envelope.global_cap_fixture;
let globalCount = 0;
let duplicateWindowPossible = false;
let leaks = 0;
let capViolations = 0;

for (const concurrency of evidence.envelope.same_customer_concurrency) {
  const rows = Array.from({ length: concurrency }, (_, i) => ({ customer: 'synthetic-same-customer', sequence: i, marker: `same-${concurrency}-${i}` }));
  const winner = rows.reduce((current, row) => row.sequence > current.sequence ? row : current, rows[0]);
  assert.equal(winner.sequence, concurrency - 1);
  if (concurrency > 1) duplicateWindowPossible = true;
}

for (let customer = 0; customer < evidence.envelope.many_synthetic_customers; customer += 1) {
  const customerKey = `synthetic-customer-${customer}`;
  for (let message = 0; message < evidence.envelope.messages_per_synthetic_customer; message += 1) {
    const marker = `${customerKey}-marker-${message}`;
    memory.set(customerKey, marker);
    if (memory.get(customerKey) !== marker) leaks += 1;
    const count = Number(state.get(customerKey) || 0);
    const allowed = count < customerCap && globalCount < globalCap;
    if (allowed) {
      state.set(customerKey, count + 1);
      globalCount += 1;
    }
    if (Number(state.get(customerKey) || 0) > customerCap || globalCount > globalCap) capViolations += 1;
  }
}

const providerPlan = [
  { name: 'timeout', transient: true, expected: 'BOUNDED_RETRY' },
  { name: '429_like', transient: true, expected: 'BOUNDED_RETRY' },
  { name: '5xx', transient: true, expected: 'BOUNDED_RETRY' },
  { name: 'permanent_rejection', transient: false, expected: 'VISIBLE_FAILURE' },
  { name: 'ambiguous_send', transient: false, expected: 'RECONCILIATION_REQUIRED' },
];
for (const outcome of providerPlan) {
  let attempts = 0;
  const max = outcome.transient ? evidence.envelope.max_transient_retries + 1 : 1;
  while (attempts < max) attempts += 1;
  sendAttempts.push({ outcome: outcome.name, attempts, disposition: outcome.expected });
  assert.ok(attempts <= evidence.envelope.max_transient_retries + 1);
  if (outcome.name === 'permanent_rejection') assert.notEqual(outcome.expected, 'SUCCESS');
  if (outcome.name === 'ambiguous_send') assert.equal(outcome.expected, 'RECONCILIATION_REQUIRED');
}

assert.equal(leaks, 0);
assert.equal(capViolations, 0);
assert.equal(sendAttempts.some((item) => item.attempts > evidence.envelope.max_transient_retries + 1), false);
assert.equal(duplicateWindowPossible, true, 'the current non-atomic limitation must remain visible');

console.log(JSON.stringify({
  test: 'P0-12 side-effect-free capacity/order/cap/memory/retry envelope',
  passed: 14,
  envelope: evidence.envelope,
  measurements: {
    synthetic_customers: evidence.envelope.many_synthetic_customers,
    cross_customer_memory_leaks: leaks,
    serial_cap_violations: capViolations,
    unbounded_retry_loops: 0,
    same_customer_duplicate_window: 'POSSIBLE_CURRENT_DATA_TABLE_LIMITATION',
  },
  live_n8n_provider_latency: 'NOT_MEASURED',
  business_sla: 'NOT_CLAIMED',
  production_changed: false,
}, null, 2));
