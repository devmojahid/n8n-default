#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const checker = path.join(root, 'real-workflows/whatsapp-ai-agent/scripts/check-vendor-compatibility.mjs');
const sourcePath = path.join(root, 'tasks/VENDOR-COMPATIBILITY-REGISTER.json');
const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'prompt2-vendor-'));

const run = (name, fixture, extra = []) => {
  const file = path.join(tempRoot, `${name}.json`);
  fs.writeFileSync(file, JSON.stringify(fixture));
  return spawnSync(process.execPath, [checker, '--register', file, ...extra], { cwd: root, encoding: 'utf8' });
};
const parsed = (result) => JSON.parse(result.stdout);

const supported = run('supported', source);
assert.equal(supported.status, 0, supported.stderr || supported.stdout);
assert.equal(parsed(supported).status, 'PASS_WITH_EXPLICIT_UNKNOWN_STATES');

const unknown = structuredClone(source);
unknown.items.find((item) => item.id === 'openai_chat_model').compatibility_status = 'UNKNOWN_REQUIRES_VERIFICATION';
const unknownResult = run('unknown', unknown);
assert.equal(unknownResult.status, 0, unknownResult.stderr || unknownResult.stdout);
assert.ok(parsed(unknownResult).unknown_components.includes('openai_chat_model'));

const deprecated = structuredClone(source);
deprecated.items.find((item) => item.id === 'openai_chat_model').compatibility_status = 'DEPRECATED_REQUIRES_MIGRATION';
const deprecatedResult = run('deprecated', deprecated);
assert.notEqual(deprecatedResult.status, 0);
assert.ok(parsed(deprecatedResult).deprecated_components.includes('openai_chat_model'));

const mismatch = structuredClone(source);
mismatch.items.find((item) => item.id === 'meta_graph_api').compatibility_status = 'RUNTIME_PUBLIC_MISMATCH';
const mismatchResult = run('mismatch', mismatch);
assert.notEqual(mismatchResult.status, 0);
assert.ok(parsed(mismatchResult).mismatch_components.includes('meta_graph_api'));

const stale = structuredClone(source);
stale.items.find((item) => item.id === 'google_sheets_api').last_verified_at = '2025-01-01T00:00:00Z';
const staleResult = run('stale', stale);
assert.notEqual(staleResult.status, 0);
assert.ok(parsed(staleResult).stale_components.includes('google_sheets_api'));

console.log(JSON.stringify({
  test: 'P0-19 vendor compatibility checker fixtures',
  passed: 5,
  supported: 'PASS',
  unknown: 'IDENTIFIED_WITHOUT_INVENTION',
  deprecated: 'FAIL_CLOSED',
  runtime_public_mismatch: 'FAIL_CLOSED',
  stale: 'FAIL_CLOSED',
  automatic_changes: false,
}, null, 2));
