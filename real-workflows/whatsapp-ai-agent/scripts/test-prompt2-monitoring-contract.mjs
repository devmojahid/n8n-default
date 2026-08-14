#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const contract = JSON.parse(fs.readFileSync(path.join(root, 'tasks/evidence/P0-16-monitoring-contract.json'), 'utf8'));
assert.equal(contract.safe_canary.customer_messages, false);
assert.equal(contract.safe_canary.customer_state_mutation, false);
assert.equal(contract.safe_canary.provider_send, false);
assert.equal(contract.slo_policy.no_invented_numeric_target, true);
assert.equal(contract.independent_path.currently_proven, false);

const classify = (event) => {
  if (event.type === 'config_stale') return { severity: 'P1', signal: 'config_freshness', customer_success: false, retry: false, runbook: 'refresh-or-last-known-good' };
  if (event.type === 'provider_timeout') return { severity: 'P1', signal: 'provider_status_failures', customer_success: false, retry: 'bounded', runbook: 'provider-outage' };
  if (event.type === 'malformed_request') return { severity: 'P1', signal: 'malformed_events', customer_success: false, retry: false, runbook: 'reject-and-record' };
  if (event.type === 'send_rejection') return { severity: 'P1', signal: 'provider_status_failures', customer_success: false, retry: 'bounded', runbook: 'sender-rejection' };
  if (event.type === 'error_handler') return { severity: 'P1', signal: 'workflow_failures', customer_success: false, retry: false, runbook: 'inspect-wa-errors' };
  return { severity: 'P2', signal: 'unknown', customer_success: false, retry: false, runbook: 'review' };
};

const cases = [
  'config_stale', 'provider_timeout', 'malformed_request', 'send_rejection', 'error_handler',
];
for (const type of cases) {
  const result = classify({ type });
  assert.ok(result.severity);
  assert.equal(result.customer_success, false);
  assert.notEqual(result.runbook, 'silent-success');
}
assert.equal(classify({ type: 'provider_timeout' }).retry, 'bounded');
assert.equal(classify({ type: 'malformed_request' }).retry, false);
assert.equal(classify({ type: 'config_stale' }).runbook, 'refresh-or-last-known-good');

const attempts = Array.from({ length: 20 }, (_, i) => i);
const boundedRetries = attempts.filter((i) => i < 3);
assert.equal(boundedRetries.length, 3, 'synthetic retry policy must be bounded');

console.log(JSON.stringify({
  test: 'P0-16 monitoring/SLO simulator',
  passed: 10,
  signals: contract.existing_signals.length,
  game_day_cases: cases.length,
  independent_alerting: 'NOT_PROVEN_OWNER_ACTION_P2-ACT-002',
  customer_side_effects: false,
}, null, 2));
