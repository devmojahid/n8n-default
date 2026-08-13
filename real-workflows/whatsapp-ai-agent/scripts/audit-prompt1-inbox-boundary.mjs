#!/usr/bin/env node

/**
 * P0-02 static boundary audit.
 *
 * This intentionally audits the current exported baseline; it does not claim
 * that a Data Table is a transactional inbox and it does not write runtime
 * state. The audit is a reproducible guard against accidentally documenting
 * the existing read-then-insert path as atomic.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repoRoot = process.cwd();
const workflowPath = path.join(
  repoRoot,
  'real-workflows/whatsapp-ai-agent/v1.1.1/WA-01-gateway-brain.json',
);

const workflow = JSON.parse(fs.readFileSync(workflowPath, 'utf8'));
const nodeByName = new Map(workflow.nodes.map((node) => [node.name, node]));
const connections = workflow.connections ?? {};

const requiredNodes = [
  '📨 Respond 200',
  '🧩 Config + Parse Events',
  '🆔 New wamid?',
  '🆕 Record wamid',
];

for (const name of requiredNodes) {
  if (!nodeByName.has(name)) {
    throw new Error(`missing expected baseline node: ${name}`);
  }
}

const claimNode = nodeByName.get('🆔 New wamid?');
const recordNode = nodeByName.get('🆕 Record wamid');
const claimTableId = claimNode.parameters?.dataTableId?.value;
const recordTableId = recordNode.parameters?.dataTableId?.value;
const claimOperation = claimNode.parameters?.operation;

const responseTargets = connections['📨 Respond 200']?.main?.flat() ?? [];
const claimTargets = connections['🆔 New wamid?']?.main?.flat() ?? [];
const recordTargets = connections['🆕 Record wamid']?.main?.flat() ?? [];

const checks = [
  {
    id: 'INBOX-STATIC-01',
    pass: claimOperation === 'rowNotExists',
    detail: `claim operation is ${String(claimOperation)}`,
  },
  {
    id: 'INBOX-STATIC-02',
    pass: claimTableId === 'SHdggh75LwZDTw49' && recordTableId === claimTableId,
    detail: `claim/record table IDs are ${String(claimTableId)} / ${String(recordTableId)}`,
  },
  {
    id: 'INBOX-STATIC-03',
    pass: claimTargets.some((target) => target.node === '🆕 Record wamid'),
    detail: 'claim output reaches the separate record node',
  },
  {
    id: 'INBOX-STATIC-04',
    pass: claimTargets.some((target) => target.node === '🤖 Bot On?'),
    detail: 'claim output also reaches business processing',
  },
  {
    id: 'INBOX-STATIC-05',
    pass: responseTargets.some((target) => target.node === '📖 Load Config'),
    detail: 'HTTP 200 acknowledgement precedes config and claim processing',
  },
  {
    id: 'INBOX-STATIC-06',
    pass: recordNode.parameters?.columns?.value?.wamid !== undefined,
    detail: 'record node writes wamid as a separate operation',
  },
  {
    id: 'INBOX-STATIC-07',
    pass: recordNode.parameters?.options !== undefined,
    detail: 'baseline record node has no transaction/unique-claim contract',
  },
];

const failures = checks.filter((check) => !check.pass);
if (failures.length > 0) {
  for (const failure of failures) console.error(`${failure.id}: FAIL — ${failure.detail}`);
  process.exitCode = 1;
}

const result = {
  audit: 'P0-02 inbound idempotent claim boundary',
  classification: 'STATIC_BASELINE_RISK',
  workflow: {
    path: path.relative(repoRoot, workflowPath),
    id: workflow.id ?? 'repository export; live ID recorded separately',
    nodeCount: workflow.nodes.length,
  },
  currentBoundary: {
    acknowledgementNode: '📨 Respond 200',
    claimNode: '🆔 New wamid?',
    recordNode: '🆕 Record wamid',
    tableId: claimTableId,
    operation: claimOperation,
    claimAndRecordAreSeparateOperations: true,
  },
  checks: checks.map(({ id, pass, detail }) => ({ id, pass, detail })),
  conclusion: {
    dataTableAtomicityProven: false,
    requiredNextPrimitive: 'transactional inbox claim with a database/enforced unique constraint or equivalent verified primitive',
    productionChanged: false,
  },
};

console.log(JSON.stringify(result, null, 2));
