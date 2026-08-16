#!/usr/bin/env node

/**
 * P0-18 repository-side deployment preflight.
 *
 * This intentionally does not call n8n. A protected deployment must first
 * obtain fresh n8n-local health/parity evidence and save it at the path in the
 * manifest. The default mode therefore fails closed when that evidence is
 * missing or stale. --manifest-only is an explicitly weaker offline check.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const args = new Set(process.argv.slice(2));
const manifestArgIndex = process.argv.indexOf('--manifest');
const parityArgIndex = process.argv.indexOf('--parity');
const manifestPath = manifestArgIndex === -1
  ? path.join(repoRoot, 'release-manifest.json')
  : path.resolve(process.argv[manifestArgIndex + 1]);
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const lock = manifest.deployment_lock;
const manifestOnly = args.has('--manifest-only');
const parityPath = parityArgIndex === -1
  ? path.join(repoRoot, lock?.live_parity_evidence ?? '')
  : path.resolve(process.argv[parityArgIndex + 1]);

const errors = [];
const warnings = [];
const fail = (message) => errors.push(message);
const required = (condition, message) => {
  if (!condition) fail(message);
};
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const resolveRepoPath = (value) => path.resolve(repoRoot, value);
const allEntries = [...(manifest.production_workflows ?? []), ...(manifest.inactive_candidates ?? [])];
const byId = new Map(allEntries.map((entry) => [entry.workflow_id, entry]));

required(manifest.schema_version === 1, 'manifest schema_version must be 1');
required(typeof manifest.release_id === 'string' && manifest.release_id.length > 0, 'manifest release_id is required');
required(manifest.environment?.n8n_mcp_server === 'n8n-local', 'manifest management route must be n8n-local');
required(typeof manifest.environment?.n8n_api_identity === 'string' && manifest.environment.n8n_api_identity.length > 0, 'manifest target instance is required');
required(lock && lock.schema_version === 1, 'deployment_lock schema_version must be 1');
required(lock?.release_id === manifest.release_id, 'deployment_lock release_id does not match manifest');
required(lock?.approved_management_route === 'n8n-local', 'deployment_lock route must be n8n-local');
required(lock?.target_environment === manifest.environment?.n8n_api_identity, 'deployment_lock target does not match manifest environment');
required(lock?.protected_write_rules?.automatic_publish === false, 'automatic publish must be disabled');
required(lock?.protected_write_rules?.automatic_activation === false, 'automatic activation must be disabled');
required(lock?.protected_write_rules?.fresh_n8n_local_health_required === true, 'fresh n8n-local health must be required');
required(lock?.protected_write_rules?.fresh_live_parity_required === true, 'fresh live parity must be required');

const classifications = lock?.workflow_classifications ?? {};
const productionIds = (manifest.production_workflows ?? []).map((entry) => entry.workflow_id);
const candidateIds = (manifest.inactive_candidates ?? []).map((entry) => entry.workflow_id);
const productionClassifications = new Set(['PRODUCTION', 'PRODUCTION_SUPPORT']);
for (const id of [...productionIds, ...candidateIds]) {
  const classification = classifications[id];
  required(classification, `missing workflow classification for ${id}`);
  const entry = byId.get(id);
  required(entry, `manifest entry missing for classified workflow ${id}`);
  if (!entry || !classification) continue;
  required(entry.active === classification.expected_active, `manifest active state mismatch for ${id}`);
  required(entry.draft_version_id === classification.expected_draft_version_id, `manifest draft version mismatch for ${id}`);
  if (productionClassifications.has(classification.classification)) {
    required(entry.active === true, `production workflow ${id} must be active in the manifest`);
    required(entry.published_version_id === classification.expected_published_version_id, `manifest published version mismatch for ${id}`);
  } else {
    required(entry.active === false, `candidate/test workflow ${id} must be inactive in the manifest`);
    required(classification.expected_published_version_id === null, `inactive workflow ${id} cannot have a published version in the lock`);
  }
  required(['PRODUCTION', 'PRODUCTION_SUPPORT', 'INACTIVE_CANDIDATE', 'TEST_ONLY'].includes(classification.classification), `invalid classification for ${id}`);
  const artifactPathValue = entry.export_file ?? entry.live_snapshot_file;
  const artifactHashValue = entry.export_file ? entry.sha256 : entry.live_snapshot_sha256;
  required(typeof artifactPathValue === 'string' && artifactPathValue.length > 0, `export or live snapshot artifact path is required for ${id}`);
  if (typeof artifactPathValue === 'string' && artifactPathValue.length > 0) {
    const artifactPath = resolveRepoPath(artifactPathValue);
    required(fs.existsSync(artifactPath), `artifact missing for ${id}: ${artifactPathValue}`);
    if (fs.existsSync(artifactPath)) {
      required(typeof artifactHashValue === 'string' && artifactHashValue.length > 0, `artifact hash is required for ${id}`);
      required(sha256(artifactPath) === artifactHashValue, `artifact hash mismatch for ${id}`);
    }
  }
  if (entry.live_snapshot_file) {
    const snapshotPath = resolveRepoPath(entry.live_snapshot_file);
    required(fs.existsSync(snapshotPath), `live snapshot missing for ${id}: ${entry.live_snapshot_file}`);
    if (fs.existsSync(snapshotPath)) required(sha256(snapshotPath) === entry.live_snapshot_sha256, `live snapshot hash mismatch for ${id}`);
  }
}

for (const artifact of lock?.required_rollback_artifacts ?? []) {
  required(typeof artifact.path === 'string' && artifact.path.length > 0, 'rollback artifact path is required');
  if (artifact.path) required(fs.existsSync(resolveRepoPath(artifact.path)), `rollback artifact missing: ${artifact.path}`);
}
const contractPath = resolveRepoPath(manifest.rollback?.current_live_contract_artifact ?? '');
required(fs.existsSync(contractPath), 'current live contract artifact is missing');
if (fs.existsSync(contractPath)) {
  required(sha256(contractPath) === manifest.rollback.current_live_contract_sha256, 'current live contract hash mismatch');
}
required(manifest.environment?.installed_n8n_version === 'UNKNOWN (API diagnostic returned unknown)', 'installed n8n version must remain honestly UNKNOWN when unproven');

const manifestText = fs.readFileSync(manifestPath, 'utf8');
const secretPatterns = [
  /sk-[A-Za-z0-9]{20,}/,
  /Bearer\s+[A-Za-z0-9._-]{20,}/i,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];
for (const pattern of secretPatterns) required(!pattern.test(manifestText), `secret-like content found in manifest: ${pattern.source}`);

let parity = null;
if (!manifestOnly) {
  required(fs.existsSync(parityPath), `fresh live parity evidence is required: ${path.relative(repoRoot, parityPath)}`);
  if (fs.existsSync(parityPath)) {
    parity = JSON.parse(fs.readFileSync(parityPath, 'utf8'));
    required(parity.target_instance === lock.target_environment, 'live parity target does not match deployment lock');
    required(parity.management_route === 'n8n-local', 'live parity route is not n8n-local');
    required(parity.health?.status === 'ok', 'live parity health is not ok');
    required(parity.health?.installed_n8n_version === 'UNKNOWN', 'live parity must not invent installed n8n version');
    required(parity.parity_result === 'PASS_CURRENT_TRACKED_WORKFLOWS_AND_CANDIDATE_STATES_MATCH_RELEASE_LOCK', 'live parity result is not a pass');
    const ageHours = (Date.now() - Date.parse(parity.captured_at)) / 3_600_000;
    required(Number.isFinite(ageHours) && ageHours >= 0 && ageHours <= Number(lock.live_parity_max_age_hours), 'live parity evidence is stale or has an invalid timestamp');
    const parityEntries = { ...(parity.production_workflows ?? {}), ...(parity.candidate_workflows ?? {}) };
    for (const id of [...productionIds, ...candidateIds]) {
      const expected = classifications[id];
      const actual = parityEntries[id];
      required(actual, `live parity missing workflow ${id}`);
      if (!actual) continue;
      required(actual.active === expected.expected_active, `live active state mismatch for ${id}`);
      required((actual.published_version_id ?? null) === expected.expected_published_version_id, `live published version mismatch for ${id}`);
      required((actual.draft_version_id ?? null) === expected.expected_draft_version_id, `live draft version mismatch for ${id}`);
    }
    const expectedInventory = lock.expected_inventory ?? { total_workflows: 17, active_workflows: null, inactive_workflows: null, archived_workflows: 0 };
    for (const key of ['total_workflows', 'active_workflows', 'inactive_workflows', 'archived_workflows']) {
      if (expectedInventory[key] !== null && expectedInventory[key] !== undefined) {
        required(parity.inventory?.[key] === expectedInventory[key], `live inventory ${key} does not match the recorded parity`);
      }
    }
  }
} else {
  warnings.push('manifest-only mode: no live n8n parity was checked; this is not a protected deployment pass');
}

if (errors.length) {
  console.error(JSON.stringify({ status: 'FAIL', protected: !manifestOnly, errors, warnings }, null, 2));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({
    status: manifestOnly ? 'PASS_MANIFEST_ONLY' : 'PASS_PROTECTED_PREFLIGHT',
    protected: !manifestOnly,
    release_id: manifest.release_id,
    target: lock.target_environment,
    production_workflows: productionIds.length,
    inactive_candidates: candidateIds.length,
    live_parity_captured_at: parity?.captured_at ?? null,
    warnings,
  }, null, 2));
}
