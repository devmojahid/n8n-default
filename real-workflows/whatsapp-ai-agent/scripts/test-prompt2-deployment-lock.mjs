#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const repoRoot = process.cwd();
const lockScript = path.join(repoRoot, 'real-workflows/whatsapp-ai-agent/scripts/check-prompt2-deployment-lock.mjs');
const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'release-manifest.json'), 'utf8'));
const parity = JSON.parse(fs.readFileSync(path.join(repoRoot, manifest.deployment_lock.live_parity_evidence), 'utf8'));
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt2-lock-'));

const run = (name, fixtureManifest, fixtureParity = parity, flags = []) => {
  const manifestPath = path.join(tempRoot, `${name}-manifest.json`);
  const parityPath = path.join(tempRoot, `${name}-parity.json`);
  fs.writeFileSync(manifestPath, JSON.stringify(fixtureManifest));
  if (fixtureParity !== null) fs.writeFileSync(parityPath, JSON.stringify(fixtureParity));
  const args = [lockScript, '--manifest', manifestPath];
  if (fixtureParity !== null) args.push('--parity', parityPath);
  args.push(...flags);
  return spawnSync(process.execPath, args, { cwd: repoRoot, encoding: 'utf8' });
};

const baseline = run('baseline', manifest);
assert.equal(baseline.status, 0, baseline.stderr || baseline.stdout);

const expectFailure = (name, mutate) => {
  const fixture = structuredClone(manifest);
  const fixtureParity = structuredClone(parity);
  mutate(fixture, fixtureParity);
  const result = run(name, fixture, fixtureParity);
  assert.notEqual(result.status, 0, `${name} unexpectedly passed`);
};

expectFailure('wrong-id', (fixture) => {
  const value = fixture.deployment_lock.workflow_classifications.xMlUjN9d6G1YGAuj;
  delete fixture.deployment_lock.workflow_classifications.xMlUjN9d6G1YGAuj;
  fixture.deployment_lock.workflow_classifications['wrong-workflow-id'] = value;
});
expectFailure('changed-hash', (fixture) => {
  fixture.production_workflows.find((entry) => entry.workflow_id === 'xMlUjN9d6G1YGAuj').sha256 = '0'.repeat(64);
});
expectFailure('candidate-active', (_fixture, fixtureParity) => {
  fixtureParity.candidate_workflows.c4ln9FOjjUP30MsP.active = true;
});
expectFailure('missing-rollback', (fixture) => {
  fixture.deployment_lock.required_rollback_artifacts[0].path = 'missing/rollback/';
});
expectFailure('wrong-target', (fixture) => {
  fixture.deployment_lock.target_environment = 'https://unexpected.invalid';
});
expectFailure('stale-parity', (_fixture, fixtureParity) => {
  fixtureParity.captured_at = '2025-01-01T00:00:00Z';
});

const manifestOnly = run('manifest-only', manifest, null, ['--manifest-only']);
assert.equal(manifestOnly.status, 0, manifestOnly.stderr || manifestOnly.stdout);
assert.match(manifestOnly.stdout, /PASS_MANIFEST_ONLY/);

console.log(JSON.stringify({
  test: 'P0-18 deployment lock fixtures',
  passed: 8,
  baseline: 'PASS_PROTECTED_PREFLIGHT',
  negative_fixtures: ['wrong-id', 'changed-hash', 'candidate-active', 'missing-rollback', 'wrong-target', 'stale-parity'],
  manifest_only: 'PASS_MANIFEST_ONLY_WITH_EXPLICIT_WARNING',
  production_changed: false,
}, null, 2));
