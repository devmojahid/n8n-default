#!/usr/bin/env node

/**
 * P0-08 static audit and typed-error contract.
 *
 * The workflow exports are the repository baseline, while the live IDs and
 * settings are recorded in the remediation state. This script never executes
 * n8n and never prints raw error/customer content. It is intentionally a
 * decision aid: existing continuations must be classified before any edit.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const repoRoot = process.cwd();
const root = path.join(repoRoot, 'real-workflows/whatsapp-ai-agent/v1.1.1');
const files = [
  ['WA-01', 'WA-01-gateway-brain.json'],
  ['SUB-1', 'SUB-1-send-message-paced.json'],
  ['WA-03', 'WA-03-error-handler.json'],
  ['WA-04', 'WA-04-config-sync.json'],
  ['WA-05', 'WA-05-maintenance.json'],
];

function safeHash(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex').slice(0, 16);
}

function classifyFailure({ category, statusCode, code, retryAfter }) {
  if (category === 'invalid_signature' || category === 'unauthorized_admin' || category === 'invalid_policy') {
    return { class: 'SECURITY_INTEGRITY', retryable: false, disposition: 'FAIL_CLOSED_SECURITY_EVENT' };
  }
  if (category === 'required_state_write' || category === 'required_send' || category === 'idempotency_claim') {
    return { class: 'REQUIRED_BUSINESS_OPERATION', retryable: true, disposition: 'RETRY_THEN_DLQ_ALERT' };
  }
  if (statusCode === 429 || statusCode >= 500 || code === 'ETIMEDOUT' || code === 'TIMEOUT') {
    return { class: 'TRANSIENT_EXTERNAL_DEPENDENCY', retryable: true, disposition: retryAfter ? 'RETRY_AFTER_BOUNDED' : 'RETRY_BOUNDED_BACKOFF' };
  }
  if (category === 'optional_enrichment' || category === 'typing_indicator' || category === 'analytics') {
    return { class: 'OPTIONAL_ENRICHMENT', retryable: false, disposition: 'DEGRADE_WITH_METRIC' };
  }
  return { class: 'PERMANENT_EXTERNAL_OR_INPUT', retryable: false, disposition: 'NO_RETRY_ALERT_OR_DLQ' };
}

function toSafeEnvelope(input) {
  const failure = classifyFailure(input);
  return {
    timestamp: input.timestamp ?? '2026-08-13T00:00:00.000Z',
    correlationId: String(input.correlationId || `corr-${safeHash(input.workflowId || 'unknown')}`),
    workflowId: String(input.workflowId || 'unknown'),
    node: String(input.node || 'unknown'),
    class: failure.class,
    provider: String(input.provider || 'internal'),
    code: String(input.code || input.statusCode || 'UNKNOWN'),
    retryable: failure.retryable,
    attempt: Number.isInteger(input.attempt) ? input.attempt : 1,
    finalDisposition: failure.disposition,
    pseudonymousCustomerKey: input.customerKey ? `cust-${safeHash(input.customerKey)}` : '',
    runbookCategory: String(input.runbookCategory || failure.class.toLowerCase()),
  };
}

const audit = files.map(([label, filename]) => {
  const workflow = JSON.parse(fs.readFileSync(path.join(root, filename), 'utf8'));
  const nodes = workflow.nodes ?? [];
  const continuations = nodes.filter((node) => node.onError === 'continueRegularOutput' || node.onError === 'continueErrorOutput');
  const critical = continuations.filter((node) => /hmac|signature|record|send|counter|config|state|write|log|error|alert|claim/i.test(node.name));
  return {
    label,
    file: path.relative(repoRoot, path.join(root, filename)),
    workflowId: workflow.id,
    errorWorkflow: workflow.settings?.errorWorkflow ?? '',
    nodeCount: nodes.length,
    continueRegularOutput: nodes.filter((node) => node.onError === 'continueRegularOutput').length,
    continueErrorOutput: nodes.filter((node) => node.onError === 'continueErrorOutput').length,
    continueOnFail: nodes.filter((node) => node.continueOnFail === true).length,
    alwaysOutputData: nodes.filter((node) => node.alwaysOutputData === true).length,
    retryOnFail: nodes.filter((node) => node.retryOnFail === true).length,
    criticalContinuedNodes: critical.map((node) => ({ name: node.name, onError: node.onError })),
  };
});

const contractCases = [
  ['SECURITY-01', { category: 'invalid_signature', workflowId: 'wa', node: 'hmac' }, 'SECURITY_INTEGRITY', false],
  ['REQUIRED-01', { category: 'idempotency_claim', workflowId: 'wa', node: 'claim' }, 'REQUIRED_BUSINESS_OPERATION', true],
  ['TRANSIENT-01', { statusCode: 429, provider: 'meta', workflowId: 'sub1', node: 'send' }, 'TRANSIENT_EXTERNAL_DEPENDENCY', true],
  ['TRANSIENT-02', { code: 'ETIMEDOUT', provider: 'openai', workflowId: 'sub2', node: 'transcribe' }, 'TRANSIENT_EXTERNAL_DEPENDENCY', true],
  ['PERMANENT-01', { statusCode: 400, provider: 'meta', workflowId: 'sub1', node: 'send' }, 'PERMANENT_EXTERNAL_OR_INPUT', false],
  ['PERMANENT-02', { statusCode: 401, provider: 'meta', workflowId: 'sub1', node: 'send' }, 'PERMANENT_EXTERNAL_OR_INPUT', false],
  ['OPTIONAL-01', { category: 'typing_indicator', provider: 'meta', workflowId: 'sub1', node: 'typing' }, 'OPTIONAL_ENRICHMENT', false],
  ['RETRY-AFTER-01', { statusCode: 429, retryAfter: 3, provider: 'meta', workflowId: 'sub1', node: 'send' }, 'TRANSIENT_EXTERNAL_DEPENDENCY', true],
];

for (const [id, input, expectedClass, expectedRetryable] of contractCases) {
  const envelope = toSafeEnvelope(input);
  assert.equal(envelope.class, expectedClass, id);
  assert.equal(envelope.retryable, expectedRetryable, id);
  assert.equal(Object.prototype.hasOwnProperty.call(envelope, 'errorMessage'), false, id);
  assert.equal(Object.prototype.hasOwnProperty.call(envelope, 'rawPayload'), false, id);
  assert.equal(Object.prototype.hasOwnProperty.call(envelope, 'secret'), false, id);
}

const criticalContinuationCount = audit.reduce((sum, workflow) => sum + workflow.criticalContinuedNodes.length, 0);
console.log(JSON.stringify({
  audit: 'P0-08 soft-failure and incident-visibility boundary',
  classification: 'STATIC_BASELINE_RISK',
  workflows: audit,
  totalCriticalContinuedNodes: criticalContinuationCount,
  errorEnvelopeContract: {
    casesPassed: contractCases.length,
    rawCustomerOrSecretFieldsAllowed: false,
    requiredConsumer: 'shared error/DLQ/alert path for required operations',
  },
  conclusion: {
    criticalFailuresCanStillBeSoftContinued: criticalContinuationCount > 0,
    typedRuntimeEnvelopeIntegrated: false,
    productionChanged: false,
  },
}, null, 2));
