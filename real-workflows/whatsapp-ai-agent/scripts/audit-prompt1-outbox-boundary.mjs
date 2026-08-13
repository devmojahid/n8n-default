#!/usr/bin/env node

/**
 * P0-03 static boundary audit.
 *
 * This reads the versioned v1.1.1 sender export and identifies the current
 * direct-send/counter topology. It deliberately does not call Meta, execute
 * n8n, or represent a Wait node as a distributed rate limiter.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repoRoot = process.cwd();
const workflowPath = path.join(
  repoRoot,
  'real-workflows/whatsapp-ai-agent/v1.1.1/SUB-1-send-message-paced.json',
);
const workflow = JSON.parse(fs.readFileSync(workflowPath, 'utf8'));
const nodeByName = new Map(workflow.nodes.map((node) => [node.name, node]));
const connections = workflow.connections ?? {};

const requiredNodes = [
  '📇 Read Counter',
  '🧮 Prepare Send',
  '⏳ Human Delay',
  '📤 Send',
  '🔢 Update Counter',
  '🌐 Update Global Count',
  '💾 Log Send Failure',
];
for (const name of requiredNodes) {
  if (!nodeByName.has(name)) throw new Error(`missing expected sender node: ${name}`);
}

const send = nodeByName.get('📤 Send');
const prepare = nodeByName.get('🧮 Prepare Send');
const readCounter = nodeByName.get('📇 Read Counter');
const updateCounter = nodeByName.get('🔢 Update Counter');
const globalCounter = nodeByName.get('🌐 Update Global Count');
const sendTargets = connections['📤 Send']?.main ?? [];
const sendBody = String(send.parameters?.jsonBody ?? '');
const sendUrl = String(send.parameters?.url ?? '');

const checks = [
  {
    id: 'OUTBOX-STATIC-01',
    pass: send.type === 'n8n-nodes-base.httpRequest' && send.parameters?.method === 'POST',
    detail: 'the sender is a direct HTTP POST adapter',
  },
  {
    id: 'OUTBOX-STATIC-02',
    pass: send.parameters?.authentication === 'genericCredentialType',
    detail: 'the sender uses a configured credential reference rather than a literal token',
  },
  {
    id: 'OUTBOX-STATIC-03',
    pass: send.retryOnFail === true && Number(send.maxTries) > 0,
    detail: `sender retry configuration is retryOnFail=${String(send.retryOnFail)}, maxTries=${String(send.maxTries)}`,
  },
  {
    id: 'OUTBOX-STATIC-04',
    pass: Boolean(connections['📤 Send']?.main?.[0]?.some((target) => target.node === '🔢 Update Counter')),
    detail: 'customer counter update is downstream of the external send',
  },
  {
    id: 'OUTBOX-STATIC-05',
    pass: Boolean(connections['📤 Send']?.main?.[0]?.some((target) => target.node === '🌐 Update Global Count')),
    detail: 'global counter update is downstream of the external send',
  },
  {
    id: 'OUTBOX-STATIC-06',
    pass: Boolean(connections['📤 Send']?.main?.[1]?.some((target) => target.node === '💾 Log Send Failure')),
    detail: 'send error output reaches a failure log branch',
  },
  {
    id: 'OUTBOX-STATIC-07',
    pass: readCounter.parameters?.dataTableId?.value === 'xu57AN4YfBMPqKLo',
    detail: 'cap state is read from the current wa_state table',
  },
  {
    id: 'OUTBOX-STATIC-08',
    pass: !/(idempotency|outbox|lease|wamid|message_id)/i.test(sendBody),
    detail: 'the current outbound body has no explicit durable idempotency/lease contract',
  },
  {
    id: 'OUTBOX-STATIC-09',
    pass: updateCounter.parameters?.operation === 'upsert' && globalCounter.parameters?.operation === 'upsert',
    detail: 'customer/global counters use separate post-send upserts',
  },
];

const failures = checks.filter((check) => !check.pass);
if (failures.length > 0) {
  for (const failure of failures) console.error(`${failure.id}: FAIL — ${failure.detail}`);
  process.exitCode = 1;
}

console.log(JSON.stringify({
  audit: 'P0-03 outbound outbox boundary',
  classification: 'STATIC_BASELINE_RISK',
  workflow: {
    path: path.relative(repoRoot, workflowPath),
    id: workflow.id ?? 'repository export; live ID recorded separately',
    nodeCount: workflow.nodes.length,
  },
  currentBoundary: {
    readStateTableId: readCounter.parameters?.dataTableId?.value ?? '',
    sendUrlShape: sendUrl.replace(/\{\{.*?\}\}/g, '{{expression}}'),
    retryOnFail: send.retryOnFail === true,
    maxTries: send.maxTries ?? null,
    waitBetweenTries: send.waitBetweenTries ?? null,
    sendErrorOutputConnected: sendTargets.length > 1,
    customerCounterTableId: updateCounter.parameters?.dataTableId?.value ?? '',
    globalCounterTableId: globalCounter.parameters?.dataTableId?.value ?? '',
  },
  checks: checks.map(({ id, pass, detail }) => ({ id, pass, detail })),
  conclusion: {
    durableIntentBeforeSendProven: false,
    concurrencySafeCapReservationProven: false,
    providerWamidReconciliationProven: false,
    productionChanged: false,
  },
}, null, 2));
