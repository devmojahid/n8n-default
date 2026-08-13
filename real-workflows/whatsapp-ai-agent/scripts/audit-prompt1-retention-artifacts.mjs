#!/usr/bin/env node

/**
 * P0-09 repository artifact scan.
 *
 * This checks remediation artifacts for obvious secret/raw-payload leakage and
 * records the result without printing matching content. It is not a legal
 * retention decision and does not inspect provider-side or n8n database rows.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import assert from 'node:assert/strict';

const repoRoot = process.cwd();
const targets = [
  'release-manifest.json',
  'tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json',
  'tasks/evidence',
  'real-workflows/whatsapp-ai-agent/scripts',
  'real-workflows/whatsapp-ai-agent/staging',
];
const files = [];
for (const relative of targets) {
  const absolute = path.join(repoRoot, relative);
  if (!fs.existsSync(absolute)) continue;
  const stat = fs.statSync(absolute);
  if (stat.isFile()) files.push(absolute);
  else {
    const stack = [absolute];
    while (stack.length) {
      const current = stack.pop();
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const child = path.join(current, entry.name);
        if (entry.isDirectory()) stack.push(child);
        else if (entry.isFile()) files.push(child);
      }
    }
  }
}

const forbidden = [
  /sk-[A-Za-z0-9]{20,}/,
  /Bearer\s+[A-Za-z0-9._-]{20,}/i,
  /(?:access[_-]?token|api[_-]?key|app[_-]?secret|password)\s*[:=]\s*["']?(?!pending|unknown|redacted|configured|placeholder|synthetic)[A-Za-z0-9._/+=-]{16,}/i,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];

const findings = [];
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const pattern of forbidden) {
    if (pattern.test(text)) findings.push({ file: path.relative(repoRoot, file), pattern: pattern.source });
  }
}

assert.deepEqual(findings, [], 'secret-like artifact content found');
const state = JSON.parse(fs.readFileSync(path.join(repoRoot, 'tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'release-manifest.json'), 'utf8'));
assert.equal(state.project, 'WhatsApp AI Customer Automation Agent');
assert.equal(manifest.approval_status?.production_behavior_changed, true);
assert.equal(manifest.approval_status?.publish_performed, true);
assert.equal(manifest.approval_status?.authorized_test_number_messages_sent, true);
assert.match(String(manifest.approval_status?.real_customer_message_sent ?? ''), /^No unapproved customer messages/);
assert.equal(manifest.approval_status?.credential_changed, false);
assert.equal(manifest.approval_status?.webhook_configuration_changed, false);
assert.equal(manifest.approval_status?.authorized_test_number_messages_sent, true);
assert.equal(manifest.approval_status?.p0_11_started, false);

console.log(JSON.stringify({
  audit: 'P0-09 remediation artifact minimization scan',
  classification: 'STATIC_PRESENT',
  filesScanned: files.map((file) => path.relative(repoRoot, file)).sort(),
  secretLikeFindings: findings.length,
  stateAndManifestParsed: true,
  rawCustomerPayloadsStoredByScan: false,
  productionChanged: false,
}, null, 2));
