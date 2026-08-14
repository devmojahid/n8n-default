#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const matrixPath = path.join(root, 'tasks/CURRENT-RELEASE-CAPABILITY-MATRIX.md');
const readmePath = path.join(root, 'real-workflows/whatsapp-ai-agent/README.md');
const matrix = fs.readFileSync(matrixPath, 'utf8');
const readme = fs.readFileSync(readmePath, 'utf8');
const requiredCapabilities = [
  'Inbound text', 'Raw-byte HMAC boundary', 'Quick/token-free common replies',
  'AI answers', 'English', 'Bangla', 'Mixed Bangla-English', 'Memory',
  'Burst/debounce', 'Product data', 'Opt-out/suppression', 'Admin/human fallback',
  'Media voice/image', 'Automatic owner echo', 'Follow-ups/reminders',
  'Re-engagement/campaigns', 'Consent evidence', 'Approved templates',
  'Provider delivery status', 'Prompt-injection defenses', 'Pilot recovery',
  'Independent monitoring', 'Load/capacity envelope', 'Multi-business / multi-tenant',
  'Million-user scale', 'Disaster recovery', 'Enterprise readiness',
];
for (const capability of requiredCapabilities) assert.match(matrix, new RegExp(`\\| ${capability.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')} \\|`), `missing capability: ${capability}`);
assert.match(matrix, /Supervised small-business text pilot/);
assert.match(matrix, /MULTI_TENANT = NOT CURRENTLY PROVEN/);
assert.match(matrix, /AUTOMATIC_FAILOVER = NOT PART OF CURRENT PILOT/);
assert.match(matrix, /PROACTIVE_MESSAGING = DISABLED_BY_RELEASE_SCOPE/);
assert.match(readme, /Supervised small-business WhatsApp text pilot/);
assert.doesNotMatch(readme.split('## Read these in order')[0], /100% configurable|text \+ image \+ voice in|with human\s+handover, follow-ups/);

console.log(JSON.stringify({
  test: 'P0-20 current release claim lock',
  status: 'PASS_STATIC_CLAIMS_BOUNDARY',
  capabilities: requiredCapabilities.length,
  current_release: 'ACCEPTED_SUPERVISED_SMALL_BUSINESS_PILOT_BOUNDED_CLAIMS',
  historical_vision_preserved: true,
}, null, 2));
