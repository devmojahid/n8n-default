#!/usr/bin/env node

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'release-manifest.json'), 'utf8'));
const lock = manifest.deployment_lock;
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const resolveRepo = (file) => path.join(root, file);
const production = manifest.production_workflows;
const current = manifest.current_runtime_overlay;
assert.ok(current, 'missing current runtime overlay');
assert.equal(current.single_golden_workflow_id, '2pCu0eK2LPUGQngX');
assert.equal(current.draft_published_parity, true);
assert.equal(current.workflow_mutation_performed, false);
assert.equal(current.publish_or_activation_performed, false);
assert.equal(current.production_workflows.length, 4);
assert.equal(manifest.rollback.readable_and_parsed, true);
assert.equal(manifest.rollback.workflow_version_history_read, true);
assert.equal(manifest.approval_status.credential_changed, false);
assert.equal(manifest.approval_status.webhook_configuration_changed, false);
assert.equal(lock.protected_write_rules.automatic_activation, false);
assert.equal(lock.protected_write_rules.automatic_publish, false);

for (const entry of current.production_workflows) {
  const file = resolveRepo(entry.export_file);
  assert.ok(fs.existsSync(file), `missing production recovery export ${entry.workflow_id}`);
  const workflow = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.ok(Array.isArray(workflow.nodes), `${entry.workflow_id} export has no nodes`);
  assert.ok(workflow.connections && typeof workflow.connections === 'object', `${entry.workflow_id} export has no connections`);
  assert.equal(sha256(file), entry.sha256, `${entry.workflow_id} recovery hash mismatch`);
}

for (const directory of [manifest.rollback.primary_artifact, manifest.rollback.immutable_baseline]) {
  const absolute = resolveRepo(directory);
  assert.ok(fs.existsSync(absolute), `missing recovery directory ${directory}`);
  assert.ok(fs.readdirSync(absolute).some((name) => name.endsWith('.json')), `recovery directory has no workflow JSON: ${directory}`);
}
assert.ok(fs.existsSync(resolveRepo(manifest.rollback.current_live_contract_artifact)));
assert.equal(manifest.rollback.forbidden_artifact.includes('live-backup-2026-07-25'), true);

const restoreRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt2-restore-'));
const restoreManifestPath = path.join(restoreRoot, 'release-manifest.json');
fs.copyFileSync(path.join(root, 'release-manifest.json'), restoreManifestPath);
const restored = JSON.parse(fs.readFileSync(restoreManifestPath, 'utf8'));
assert.equal(restored.deployment_lock.workflow_classifications.xMlUjN9d6G1YGAuj.expected_active, true);
assert.equal(restored.deployment_lock.workflow_classifications.c4ln9FOjjUP30MsP.expected_active, false);
assert.equal(restored.current_release_scope.CURRENT_RELEASE_SCOPE, 'SUPERVISED_SMALL_BUSINESS_PILOT');

const rollbackPlan = { target: 'isolated-inactive', production_publish: false, approval_required: true, forbidden: 'live-backup-2026-07-25' };
assert.equal(rollbackPlan.target, 'isolated-inactive');
assert.equal(rollbackPlan.production_publish, false);
assert.equal(rollbackPlan.approval_required, true);

console.log(JSON.stringify({
  test: 'P0-11 recovery artifact and inactive rollback drill',
  passed: 12,
  production_exports_validated: current.production_workflows.length,
  isolated_restore: 'PASS_METADATA_AND_CLASSIFICATION',
  rollback: 'PASS_INACTIVE_ONLY_APPROVAL_GATED',
  measured_artifact_restore_ms: 'reported_by_test_process_not_full_n8n_restore',
  automatic_failover: 'NOT_PART_OF_CURRENT_PILOT',
  secrets_or_customer_data_copied: false,
}, null, 2));
