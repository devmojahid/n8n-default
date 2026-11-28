import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode } from './harness.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability } from './reliability.mjs';
import { smartReplies } from './smart-replies.mjs';
import { richUx } from './rich-ux.mjs';
import { media } from './media.mjs';
import { handoffAdmin } from './handoff-admin.mjs';
import { business } from './business.mjs';
import { acceptanceFixes } from './acceptance-fixes.mjs';
import { auditFixes, SHEET_HEADERS, STALE_NODES } from './audit-fixes.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const wf = auditFixes(acceptanceFixes(business(handoffAdmin(media(richUx(smartReplies(reliability(portHotfixes(structuredClone(base))))))))));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
ok(JSON.stringify(auditFixes(structuredClone(wf))) === JSON.stringify(wf), 'idempotent');
for (const [name, headers] of Object.entries(SHEET_HEADERS)) {
  const c = node(wf, name).parameters.columns;
  ok(c.schema.length === headers.length && Object.keys(c.value).every((k) => c.schema.some((s) => s.id === k && !s.removed)) && c.matchingColumns.every((m) => c.schema.some((s) => s.id === m)), `${name}: schema matches sheet headers + mapping`);
}
ok(wf.nodes.filter((x) => x.type === 'n8n-nodes-base.googleSheets' && x.parameters.columns).every((x) => x.parameters.columns.schema.length > 0), 'no Google Sheets writer left with an empty schema');
for (const name of ['28 · Write Admin State', '29 · Persist Handoff State']) ok(!('opt_out' in node(wf, name).parameters.columns.value), `${name} never touches opt_out`);
// staleness: a 2-hour-old snapshot is still served, a 2-day-old one is refused
const snap = (hoursOld) => [{ json: { key: '__messengerSnapshotV1', value: JSON.stringify({ version: 1, synced_at: new Date(Date.now() - hoursOld * 3600000).toISOString(), config: [{ key: 'botOn', value: 'TRUE' }], quickReplies: [], knowledge: [], products: [] }) } }];
const src = node(wf, '13b · Read Messenger Quick Replies').parameters.jsCode;
const refName = (src.match(/\$\('([^']*Snapshot[^']*)'\)/) || [])[1];
const run = (h) => { try { runCode(src, { input: snap(h), refs: { [refName]: snap(h) } }); return 'ok'; } catch (e) { return e.message; } };
ok(run(2) === 'ok', 'Sheets outage of 2 h: last good config still served');
ok(/CONFIG_SNAPSHOT_STALE/.test(run(48)), 'snapshot older than 24 h refused');
ok(run(0.01) === 'ok', 'fresh snapshot served');
ok(STALE_NODES.every((x) => !node(wf, x).parameters.jsCode.includes('age>300*1000')), 'all 6 snapshot readers use the 24 h ceiling');
ok(!wf.nodes.some((x) => /v1\.0\.2/.test(JSON.stringify(x.parameters?.columns?.value?.workflow_name ?? ''))), 'no log row labelled v1.0.2');
const sp = runCode(node(wf, '19 · Build AI Prompt').parameters.jsCode, { input: [{ json: { language_mode: 'ENGLISH', page_id: 'P', psid: 'U', cfg: {} } }] })[0].json.system_prompt;
ok(/You are an AI assistant/.test(sp) && !/human shop assistant/.test(sp), 'AI disclosure in prompt');
console.log(`\naudit-fixes: ${n} checks passed`);
