// Tests for Phase 1 reliability transforms.
import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode } from './harness.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability, CARRIED_FIELDS, SAFE_NO_OPERATOR_TEXT } from './reliability.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const wf = reliability(portHotfixes(structuredClone(base)));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };

ok(JSON.stringify(reliability(structuredClone(wf))) === JSON.stringify(wf), 'idempotent');

// H2 — round-trip through the buffer keeps every field
const routed = { action: 'ai', channel: 'messenger', page_id: 'p', psid: 'u', customer_key: 'messenger:p:u', event_key: 'k1', trace_id: 't1',
  current_turn_id: 'turn1', user_text: 'tomi ke', config_version: 'v', config_snapshot_status: 'VALID', config_snapshot_id: 's', event_timestamp: '1792663257283',
  language_mode: 'BANGLISH_LATIN', msg_count_today: 4, count_date_prev: '2026-10-22', mid: 'm_1', event_id: 'e_1', business_scope_key: 'messenger:p',
  recipient_key: 'messenger:p:u', context_contract_version: 'MESSENGER-TURN-CONTEXT-1', recipient_psid: 'u', name: 'Mojahid', message_type: 'text', wamid: 'm_1' };
const prepared = runCode(node(wf, '66 · Prepare Messenger Buffer').parameters.jsCode, { input: [{ json: routed }] });
const row = { json: { id: 7, wa_id: 'messenger:p:u', wamid: 'm_1', kind: 'customer_message', processed: false, name: '', content: prepared[0].json.buffer_content_json } };
const merged = runCode(node(wf, '70 · Messenger Winner + Merge').parameters.jsCode, { input: [row], refs: { '66 · Prepare Messenger Buffer': prepared } });
ok(merged.length === 1, 'merged turn produced');
for (const f of [...CARRIED_FIELDS, 'event_timestamp']) ok(merged[0].json[f] === routed[f], `buffer keeps ${f}`);

// H5 — error lane releases only the failed execution's lease
const C = wf.connections; const to = (s) => (C[s]?.main?.[0] || []).map((c) => c.node);
ok(to('Error · Error Trigger').includes('Error · Read Active Leases'), 'error trigger → read active leases');
ok(to('Error · Read Active Leases').join() === 'Error · Pick Failed Execution Lease' && to('Error · Pick Failed Execution Lease').join() === 'Error · Release Failed Lease', 'lease release chain wired');
const pick = node(wf, 'Error · Pick Failed Execution Lease').parameters.jsCode;
const leases = [{ json: { customer_key: 'messenger:p:u', lock_owner: 'messenger-execution:555:messenger:p:u', state: 'active' } },
  { json: { customer_key: 'messenger:p:v', lock_owner: 'messenger-execution:5555:messenger:p:v', state: 'active' } }];
const picked = runCode(pick, { input: leases, refs: { 'Error · Error Trigger': [{ json: { execution: { id: '555' } } }] } });
ok(picked.length === 1 && picked[0].json.customer_key === 'messenger:p:u', 'only the failed execution (555, not 5555) is released');
ok(runCode(pick, { input: leases, refs: { 'Error · Error Trigger': [{ json: {} }] } }).length === 0, 'no execution id → releases nothing');
const rel = node(wf, 'Error · Release Failed Lease').parameters;
ok(rel.operation === 'update' && rel.columns.value.state === 'released' && rel.filters.conditions.length === 2, 'release filters by customer + owner');
ok(node(wf, '14 · Expand Messenger Events').parameters.jsCode.includes('leaseSeconds:90'), 'crash ceiling 90 s');
// owner claim format must match what the error lane expects
ok(node(wf, '77 · Decide Messenger Lease').parameters.jsCode.includes("const claim='messenger-execution:'+String($execution.id)+':'+key;"), 'node 77 owner format matches error-lane prefix');

// H3 — no setup text to customers
const c42 = node(wf, '42 · Normalize AI').parameters.jsCode;
ok(!/operator destination|be configured/.test(c42), 'no internal setup wording in customer replies');
ok(c42.includes(SAFE_NO_OPERATOR_TEXT), 'customer-safe text used when no operator is configured');

console.log(`\nreliability: ${n} checks passed`);
