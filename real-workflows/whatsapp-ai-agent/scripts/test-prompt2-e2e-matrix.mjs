#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const file = path.join(root, 'tasks/evidence/P0-17-e2e-acceptance-matrix.json');
const matrix = JSON.parse(fs.readFileSync(file, 'utf8'));
const allowedLayers = new Set(matrix.evidence_layers);
const allowedStatuses = new Set(['PASS', 'FAIL', 'BLOCKED', 'DEFERRED']);
const required = [
  'E2E-TEXT-EN-GREETING', 'E2E-TEXT-BN', 'E2E-TEXT-MIXED-BN-EN', 'E2E-TEXT-BURST',
  'E2E-PRODUCT-A', 'E2E-PRODUCT-B', 'E2E-PRODUCT-C', 'E2E-PRODUCT-D', 'E2E-PRODUCT-E', 'E2E-PRODUCT-F',
  'E2E-MALFORMED-JSON', 'E2E-WRONG-SIGNATURE', 'E2E-DUPLICATE-EVENT', 'E2E-OPTOUT-OPTIN',
  'E2E-PROMPT-INJECTION', 'E2E-MEDIA-VOICE', 'E2E-MEDIA-IMAGE', 'E2E-MEDIA-FAILURE',
];
const byId = new Map(matrix.rows.map((row) => [row.test_id, row]));
for (const id of required) assert.ok(byId.has(id), `missing required matrix row ${id}`);
assert.equal(matrix.production_changed, false);
assert.equal(matrix.current_release_scope, 'SUPERVISED_SMALL_BUSINESS_TEXT_PILOT');
assert.equal(matrix.summary.customer_visible_post_promotion_product_matrix, 'PASS_7_ROWS_CURRENT_EXECUTION_AND_PROVIDER_STATUS_CORRELATED');
assert.equal(matrix.human_action, null);

for (const row of matrix.rows) {
  for (const field of ['test_id', 'category', 'evidence_layer', 'expected', 'actual', 'workflow_or_execution_id', 'provider_message_id', 'final_provider_status', 'customer_visible_result', 'cleanup_restoration', 'status', 'evidence_reference']) assert.ok(Object.hasOwn(row, field), `${row.test_id}: missing ${field}`);
  assert.ok(allowedLayers.has(row.evidence_layer), `${row.test_id}: invalid evidence layer`);
  assert.ok(allowedStatuses.has(row.status), `${row.test_id}: invalid status`);
  if (row.evidence_layer === 'DEFERRED') assert.equal(row.status, 'DEFERRED', `${row.test_id}: deferred row cannot pass`);
  if (row.category === 'media') assert.ok(['DEFERRED', 'NOT_RUN'].includes(row.evidence_layer), `${row.test_id}: media cannot be current runtime evidence`);
  if (row.status === 'PASS' && row.evidence_layer === 'CUSTOMER_VISIBLE') assert.ok(row.provider_message_id && row.final_provider_status, `${row.test_id}: customer-visible pass requires provider evidence`);
}

const productRows = matrix.rows.filter((row) => row.test_id.startsWith('E2E-PRODUCT-'));
assert.equal(productRows.filter((row) => row.status === 'PASS').length, 6);
assert.equal(productRows.filter((row) => row.evidence_layer === 'CUSTOMER_VISIBLE').length, 6);
assert.equal(byId.get('E2E-TEXT-MIXED-BN-EN').status, 'PASS');
assert.equal(byId.get('E2E-TEXT-MIXED-BN-EN').evidence_layer, 'CUSTOMER_VISIBLE');
assert.equal(matrix.rows.filter((row) => row.status === 'FAIL').length, 0);

console.log(JSON.stringify({
  test: 'P0-17 E2E acceptance matrix integrity',
  status: 'PASS_MATRIX_SCHEMA_AND_BOUNDARIES',
  rows: matrix.rows.length,
  pass_rows: matrix.rows.filter((row) => row.status === 'PASS').length,
  blocked_rows: matrix.rows.filter((row) => row.status === 'BLOCKED').length,
  deferred_media_rows: matrix.rows.filter((row) => row.category === 'media' && row.status === 'DEFERRED').length,
  product_post_promotion: 'PASS_7_ROWS_CURRENT_EXECUTION_AND_PROVIDER_STATUS_CORRELATED',
  production_changed: false,
}, null, 2));
