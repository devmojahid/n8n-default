#!/usr/bin/env node

/**
 * Non-mutating vendor/version register checker for P0-19.
 * It records unknowns and requires review freshness, but never changes a
 * model, workflow, credential, API version, or provider setting.
 */

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const registerArgIndex = process.argv.indexOf('--register');
const registerPath = registerArgIndex === -1
  ? path.join(root, 'tasks/VENDOR-COMPATIBILITY-REGISTER.json')
  : path.resolve(process.argv[registerArgIndex + 1]);
const maxAgeArgIndex = process.argv.indexOf('--max-age-days');
const maxAgeDays = maxAgeArgIndex === -1 ? 31 : Number(process.argv[maxAgeArgIndex + 1]);
const register = JSON.parse(fs.readFileSync(registerPath, 'utf8'));
const requiredIds = [
  'n8n_server',
  'n8n_used_node_behavior',
  'meta_graph_api',
  'whatsapp_webhook_status_behavior',
  'openai_chat_model',
  'openai_utility_model',
  'openai_vision_model',
  'openai_transcription_model',
  'openai_phase3_candidate_model',
  'gemini_phase3_candidate_model',
  'google_sheets_api',
  'n8n_local_mcp',
];
const errors = [];
const unknown = [];
const deprecated = [];
const mismatches = [];
const stale = [];
const fail = (message) => errors.push(message);
const items = Array.isArray(register.items) ? register.items : [];
const byId = new Map(items.map((item) => [item.id, item]));

if (register.schema_version !== 1) fail('schema_version must be 1');
if (register.automatic_changes !== false) fail('automatic_changes must be false');
if (!Number.isFinite(maxAgeDays) || maxAgeDays <= 0) fail('max-age-days must be a positive number');
for (const id of requiredIds) if (!byId.has(id)) fail(`missing required component: ${id}`);

const now = Date.now();
for (const item of items) {
  if (!item.id || !item.component) fail('every item needs id and component');
  if (!item.configured_value) fail(`${item.id}: configured_value is required, use UNKNOWN when unproven`);
  if (!item.configured_source) fail(`${item.id}: configured_source is required`);
  if (!Array.isArray(item.authoritative_sources) || item.authoritative_sources.length === 0) fail(`${item.id}: authoritative_sources are required`);
  if (item.automatic_upgrade !== false) fail(`${item.id}: automatic_upgrade must be false`);
  const verified = Date.parse(item.last_verified_at);
  const ageDays = (now - verified) / 86_400_000;
  if (!Number.isFinite(verified) || ageDays < 0 || ageDays > maxAgeDays) stale.push(item.id);
  const status = String(item.compatibility_status ?? '');
  if (status.includes('UNKNOWN')) unknown.push(item.id);
  if (status.includes('DEPRECATED')) deprecated.push(item.id);
  if (status.includes('MISMATCH')) mismatches.push(item.id);
}
if (stale.length) fail(`stale or invalid verification timestamps: ${stale.join(', ')}`);
if (deprecated.length) fail(`deprecated configured components require migration review: ${deprecated.join(', ')}`);
if (mismatches.length) fail(`runtime/public compatibility mismatches require review: ${mismatches.join(', ')}`);

const result = {
  status: errors.length ? 'FAIL' : 'PASS_WITH_EXPLICIT_UNKNOWN_STATES',
  register: path.relative(root, registerPath),
  item_count: items.length,
  required_components: requiredIds.length,
  unknown_components: unknown,
  deprecated_components: deprecated,
  mismatch_components: mismatches,
  stale_components: stale,
  automatic_changes: register.automatic_changes,
  next_review_date: register.next_review_date,
  errors,
};
console.log(JSON.stringify(result, null, 2));
if (errors.length) process.exitCode = 1;
