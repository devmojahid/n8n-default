#!/usr/bin/env node

/**
 * P0-10 static hot-path and backpressure audit.
 *
 * This reads the versioned v1.1.1 exports only. It does not execute n8n,
 * call Google, call Meta, change workflow state, or claim a queue exists.
 * The output distinguishes the current topology from the target backpressure
 * contract that still depends on the P0-02/P0-03 durable data-plane work.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repoRoot = process.cwd();
const base = path.join(repoRoot, 'real-workflows/whatsapp-ai-agent/v1.1.1');

function load(file) {
  const fullPath = path.join(base, file);
  return {
    path: path.relative(repoRoot, fullPath),
    workflow: JSON.parse(fs.readFileSync(fullPath, 'utf8')),
  };
}

function outgoing(workflow, nodeName) {
  return (workflow.connections?.[nodeName]?.main ?? [])
    .flat()
    .map((target) => target.node)
    .filter(Boolean);
}

function findPath(workflow, start, target) {
  const queue = [[start]];
  const seen = new Set([start]);
  while (queue.length > 0) {
    const current = queue.shift();
    const last = current[current.length - 1];
    if (last === target) return current;
    for (const next of outgoing(workflow, last)) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push([...current, next]);
      }
    }
  }
  return [];
}

function reachable(workflow, start) {
  const result = [];
  const queue = [start];
  const seen = new Set();
  while (queue.length > 0) {
    const current = queue.shift();
    if (seen.has(current)) continue;
    seen.add(current);
    result.push(current);
    queue.push(...outgoing(workflow, current));
  }
  return result;
}

function tableId(node) {
  const value = node?.parameters?.dataTableId;
  return typeof value === 'object' ? value?.value ?? '' : value ?? '';
}

function sheetName(node) {
  const value = node?.parameters?.sheetName;
  return typeof value === 'object' ? value?.value ?? '' : value ?? '';
}

function summarize(entry) {
  const { workflow } = entry;
  const nodes = workflow.nodes ?? [];
  const nodeByName = new Map(nodes.map((node) => [node.name, node]));
  const dataTables = nodes
    .filter((node) => node.type === 'n8n-nodes-base.dataTable')
    .map((node) => ({
      name: node.name,
      operation: node.parameters?.operation ?? '',
      tableId: tableId(node),
    }));
  const sheets = nodes
    .filter((node) => node.type === 'n8n-nodes-base.googleSheets')
    .map((node) => ({
      name: node.name,
      operation: node.parameters?.operation ?? '',
      sheet: sheetName(node),
    }));
  const waits = nodes
    .filter((node) => node.type === 'n8n-nodes-base.wait')
    .map((node) => node.name);
  const http = nodes
    .filter((node) => node.type === 'n8n-nodes-base.httpRequest')
    .map((node) => node.name);

  return {
    path: entry.path,
    id: workflow.id ?? 'repository export',
    name: workflow.name,
    nodeCount: nodes.length,
    triggerNodes: nodes.filter((node) => /Trigger|Webhook/i.test(node.type)).map((node) => node.name),
    dataTables,
    sheets,
    waits,
    http,
    nodeNames: nodes.map((node) => node.name),
    nodeByName,
  };
}

const wa01 = load('WA-01-gateway-brain.json');
const sub1 = load('SUB-1-send-message-paced.json');
const wa04 = load('WA-04-config-sync.json');
const wa05 = load('WA-05-maintenance.json');
const wa01Summary = summarize(wa01);
const sub1Summary = summarize(sub1);
const wa04Summary = summarize(wa04);
const wa05Summary = summarize(wa05);
const summaries = [wa01Summary, sub1Summary, wa04Summary, wa05Summary];

const wa01WebhookPostPath = findPath(wa01.workflow, '⚡ WhatsApp Webhook', '📨 Respond 200');
const wa01PostAckReachable = reachable(wa01.workflow, '📨 Respond 200');
const wa01PreAckNodes = new Set(wa01WebhookPostPath);
const wa01PostAckNodes = new Set(wa01PostAckReachable);
const wa01SheetsBeforeAck = wa01WebhookPostPath.filter((name) =>
  wa01.workflow.nodes.find((node) => node.name === name)?.type === 'n8n-nodes-base.googleSheets',
);

const requiredPath = ['📦 Raw→Text', '🔐 HMAC (App Secret)', '🛂 Signature Gate', '📨 Respond 200'];
const checks = [
  {
    id: 'HOTPATH-STATIC-01',
    pass: requiredPath.every((name) => wa01PreAckNodes.has(name)),
    detail: `WA-01 POST acknowledgement path contains ${requiredPath.join(' -> ')}`,
  },
  {
    id: 'HOTPATH-STATIC-02',
    pass: wa01SheetsBeforeAck.length === 0,
    detail: `Google Sheets nodes before WA-01 acknowledgement: ${wa01SheetsBeforeAck.length}`,
  },
  {
    id: 'HOTPATH-STATIC-03',
    pass: wa01PostAckNodes.has('📖 Load Config') && wa01PostAckNodes.has('🆔 New wamid?'),
    detail: 'WA-01 config read and dedupe check are downstream of acknowledgement',
  },
  {
    id: 'HOTPATH-STATIC-04',
    pass: wa01PostAckReachable.some((name) => wa01.workflow.nodes.find((node) => node.name === name)?.type === 'n8n-nodes-base.googleSheets'),
    detail: 'WA-01 contains post-ack Sheets logging/lead paths',
  },
  {
    id: 'HOTPATH-STATIC-05',
    pass: sub1Summary.nodeNames.includes('📤 Send') && sub1Summary.http.includes('📤 Send') && sub1Summary.waits.includes('⏳ Human Delay'),
    detail: 'SUB-1 direct sender and Wait-based pacing are present',
  },
  {
    id: 'HOTPATH-STATIC-06',
    pass: sub1Summary.dataTables.filter((node) => /Counter|Count/i.test(node.name)).length >= 2,
    detail: 'SUB-1 uses separate customer/global counter Data Table writes',
  },
  {
    id: 'HOTPATH-STATIC-07',
    pass: wa04Summary.sheets.length === 3 &&
      wa04Summary.sheets.every((node) => /^📖 Read /.test(node.name)) &&
      wa04Summary.dataTables.filter((node) => node.operation === 'upsert').length === 3,
    detail: 'WA-04 performs three Sheets reads and three cache upserts per sync run',
  },
  {
    id: 'HOTPATH-STATIC-08',
    pass: wa05Summary.dataTables.length === 3,
    detail: 'WA-05 maintenance cleans three Data Table areas',
  },
  {
    id: 'HOTPATH-STATIC-09',
    pass: !summaries.some((summary) => summary.nodeNames.some((name) => /outbox|lease|inbox|queue/i.test(name))),
    detail: 'no durable inbox/outbox/lease/queue node is present in the inspected baseline exports',
  },
];

const backpressureCases = [
  {
    id: 'BACKPRESSURE-01',
    failure: 'sheets_429',
    coreDataPlane: 'continue_with_last_known_good_cache',
    nonCriticalLogging: 'defer_bounded_retry_and_alert',
    durableEvent: 'retain_in_transactional_inbox',
    retryBounded: true,
    dropEvent: false,
  },
  {
    id: 'BACKPRESSURE-02',
    failure: 'sheets_timeout',
    coreDataPlane: 'continue_with_last_known_good_cache',
    nonCriticalLogging: 'defer_bounded_retry_and_alert',
    durableEvent: 'retain_in_transactional_inbox',
    retryBounded: true,
    dropEvent: false,
  },
  {
    id: 'BACKPRESSURE-03',
    failure: 'config_unavailable_with_cache',
    coreDataPlane: 'use_versioned_last_known_good_cache',
    nonCriticalLogging: 'record_degraded_config_event',
    durableEvent: 'do_not_overwrite_good_state_with_empty_config',
    retryBounded: true,
    dropEvent: false,
  },
  {
    id: 'BACKPRESSURE-04',
    failure: 'meta_429',
    coreDataPlane: 'retain_outbox_intent',
    nonCriticalLogging: 'bounded_retry_with_retry_after_when_available',
    durableEvent: 'do_not_send_duplicate_on_retry',
    retryBounded: true,
    dropEvent: false,
  },
  {
    id: 'BACKPRESSURE-05',
    failure: 'db_or_queue_unavailable',
    coreDataPlane: 'fail_closed_before_unrecoverable_processing',
    nonCriticalLogging: 'alert_and_recover_from_durable_record',
    durableEvent: 'do_not_ack_as_processed_without_durable_claim',
    retryBounded: true,
    dropEvent: false,
  },
  {
    id: 'BACKPRESSURE-06',
    failure: 'queue_depth_high',
    coreDataPlane: 'bounded_admission_or_defer',
    nonCriticalLogging: 'shed_optional_enrichment_first',
    durableEvent: 'preserve_order_and_dead_letter_after_budget',
    retryBounded: true,
    dropEvent: false,
  },
];

const contractChecks = backpressureCases.flatMap((item) => [
  { id: `${item.id}-BOUNDED`, pass: item.retryBounded, detail: `${item.failure} has a finite retry/defer decision` },
  { id: `${item.id}-NO-DROP`, pass: item.dropEvent === false, detail: `${item.failure} does not silently drop a durable event` },
]);

const failures = [...checks, ...contractChecks].filter((check) => !check.pass);
for (const failure of failures) console.error(`${failure.id}: FAIL — ${failure.detail}`);
if (failures.length > 0) process.exitCode = 1;

const cleanSummary = summaries.map(({ nodeByName, ...summary }) => summary);
console.log(JSON.stringify({
  audit: 'P0-10 Sheets/Data Table hot-path and backpressure boundary',
  classification: 'STATIC_BASELINE_RISK',
  sourceOfTruth: 'versioned v1.1.1 repository exports; live structure re-read separately through n8n-local',
  workflows: cleanSummary,
  paths: {
    wa01PostWebhookToAck: wa01WebhookPostPath,
    wa01PostAckReachableCount: wa01PostAckReachable.length,
    wa01PreAckSheets: wa01SheetsBeforeAck,
    wa01PostAckSheets: wa01PostAckReachable.filter((name) => wa01.workflow.nodes.find((node) => node.name === name)?.type === 'n8n-nodes-base.googleSheets'),
  },
  checks: checks.map(({ id, pass, detail }) => ({ id, pass, detail })),
  backpressureContract: {
    checks: contractChecks.map(({ id, pass, detail }) => ({ id, pass, detail })),
    cases: backpressureCases,
    currentDataPlaneCanSatisfyInboxRequirement: false,
    currentCorePathCanUseCachedConfigWhenSheetIsDown: 'UNPROVEN_RUNTIME',
  },
  conclusion: {
    sheetsOnCorePreAck: false,
    nonTransactionalStatePresent: true,
    durableQueuePresent: false,
    boundedBackpressureContractDocumented: true,
    productionChanged: false,
    dependency: 'P0-02/P0-03 transactional inbox/outbox and worker/queue primitive',
  },
}, null, 2));
