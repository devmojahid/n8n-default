// Phase 9 tests — business hours, Orders, setup-health warnings, model upgrade.
import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode } from './harness.mjs';
import { LANGUAGE } from './snippets.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability } from './reliability.mjs';
import { smartReplies } from './smart-replies.mjs';
import { richUx } from './rich-ux.mjs';
import { media } from './media.mjs';
import { handoffAdmin } from './handoff-admin.mjs';
import { business } from './business.mjs';
import { acceptanceFixes } from './acceptance-fixes.mjs';
import { auditFixes } from './audit-fixes.mjs';
import { qualityFixes } from './quality-fixes.mjs';
import { runtimeFixes } from './runtime-fixes.mjs';
import { completion } from './completion.mjs';
import { operations, OPS_CONFIG_KEYS, ORDER_HEADERS, MODELS } from './operations.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const STEPS = [portHotfixes, reliability, smartReplies, richUx, media, handoffAdmin, business, acceptanceFixes, auditFixes, qualityFixes, runtimeFixes, completion, operations];
const wf = STEPS.reduce((w, s) => s(w), structuredClone(base));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;
const C = wf.connections; const to = (s, o = 0) => (C[s]?.main?.[o] || []).map((c) => c.node);

ok(JSON.stringify(operations(structuredClone(wf))) === JSON.stringify(wf), 'operations is idempotent');
for (const x of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) new Function('$', '$input', '$execution', '$runIndex', '$json', '$workflow', x.parameters.jsCode);
ok(true, 'all Code nodes compile');
const walk = function* (o) { if (o && typeof o === 'object') for (const v of Object.values(o)) yield* walk(v); else if (typeof o === 'string' && o.startsWith('=')) yield o; };
const broken = [];
for (const x of wf.nodes.filter((x) => !x.type.endsWith('.code'))) for (const s of walk(x.parameters)) for (const m of s.matchAll(/\{\{(.*?)\}\}/gs)) if (m[1].split('{').length !== m[1].split('}').length) broken.push(x.name);
ok(broken.length === 0, 'no expression contains a premature "}}" ' + broken.join(','));
const names = new Set(wf.nodes.map((x) => x.name));
ok(Object.entries(C).flatMap(([s, t]) => [s, ...Object.values(t).flat(2).filter(Boolean).map((c) => c.node)]).every((x) => names.has(x)), 'no dangling connections');
ok(OPS_CONFIG_KEYS.every((k) => code('14 · Expand Messenger Events').includes('"' + k + '"') && code('Cache · Build Complete Snapshot').includes('"' + k + '"')), 'business-hours keys allowlisted (live turn + cache)');

// ---- business hours engine
const L = new Function(LANGUAGE + '\nreturn {teamHours,teamOffline,say,opensText};')();
const H = { businessHoursOn: 'TRUE', businessHoursStart: '10:00', businessHoursEnd: '22:00', businessDaysOff: 'Fri', timezone: 'Asia/Dhaka' };
const at = (iso) => Date.parse(iso);
ok(L.teamHours(H, at('2026-10-22T09:00:00Z')).open === true, 'Thu 15:00 Dhaka → open');
let h = L.teamHours(H, at('2026-10-22T17:30:00Z'));
ok(!h.open && h.days === 2 && h.weekday === 6 && h.time === '10:00', 'Thu 23:30 with Friday off → back Saturday 10:00');
ok(L.teamHours(H, at('2026-10-24T02:00:00Z')).days === 0, 'Sat 08:00 → back today 10:00');
ok(L.teamHours({ ...H, businessHoursOn: 'FALSE' }, at('2026-10-22T20:00:00Z')).open === true, 'businessHoursOn=FALSE → always open (old behaviour)');
const night = { ...H, businessHoursStart: '20:00', businessHoursEnd: '02:00', businessDaysOff: '' };
ok(L.teamHours(night, at('2026-10-22T19:30:00Z')).open === true && L.teamHours(night, at('2026-10-22T21:00:00Z')).open === false, 'overnight hours (20:00–02:00) handled');
ok(L.teamHours({ ...H, businessHoursStart: 0.375, businessHoursEnd: '9 pm' }, at('2026-10-22T03:30:00Z')).open === true && L.teamHours({ ...H, businessHoursStart: 0.375, businessHoursEnd: '9 pm' }, at('2026-10-22T15:30:00Z')).open === false,
  'Sheets time cells (0.375) and "9 pm" understood');
ok(L.teamHours({ ...H, timezone: 'Not/AZone' }, at('2026-10-22T09:00:00Z')).open === true, 'bad time zone falls back to Dhaka');
const ackAt = (mode, cfg) => L.say('handoffAck', mode, cfg);
const realNow = Date.now; const freeze = (iso) => { Date.now = () => at(iso); };
freeze('2026-10-22T17:30:00Z');
ok(/offline/.test(ackAt('ENGLISH', H)) && /on Saturday at 10:00 AM/.test(ackAt('ENGLISH', H)), 'English off-hours handoff says when the team is back');
ok(/শনিবার 10:00 টায়/.test(ackAt('BANGLA_SCRIPT', H)) && /Shonibar 10:00 tay/.test(ackAt('BANGLISH_LATIN', H)) && /शनिवार को 10:00 बजे/.test(ackAt('HINDI_SCRIPT', H)), 'Bangla / Banglish / Hindi off-hours texts');
ok(ackAt('ENGLISH', { ...H, text_offHoursHandoff_en: 'Back {opens}!' }) === 'Back on Saturday at 10:00 AM!', 'owner off-hours wording with {opens}');
freeze('2026-10-22T09:00:00Z');
ok(!/offline/.test(ackAt('ENGLISH', H)), 'inside hours → normal handoff text');
Date.now = realNow;

// ---- off-hours: AI told, handoff never pauses the bot overnight
freeze('2026-10-22T17:30:00Z');
const sp = runCode(code('19 · Build AI Prompt'), { input: [{ json: { page_id: 'P', psid: 'U', customer_key: 'k', language_mode: 'ENGLISH', cfg: H } }] })[0].json;
ok(/TEAM AVAILABILITY: the human team is offline now and replies on Saturday at 10:00 AM/.test(sp.system_prompt), 'AI prompt knows the team is offline and when it is back');
const n42 = runCode(code('42 · Normalize AI'), { input: [{ json: { output: { reply: 'Connecting you.', confidence: 0.9, needs_human: true } } }],
  refs: { '19 · Build AI Prompt': [{ json: { language_mode: 'ENGLISH', cfg: { ...H, escalationOn: true, messengerAdminPsid: 'OWNER', messengerOn: true, messengerGraphApiVersion: 'v26.0' }, customer_key: 'k', psid: 'U' } }] } })[0].json;
ok(n42.needs_human === true && n42.team_offline === true, 'AI handoff off-hours is marked team_offline');
Date.now = realNow;
const v29 = node(wf, '29 · Persist Handoff State').parameters.columns.value;
ok(/team_offline !== true/.test(v29.paused_until) && /team_offline !== true/.test(v29.pause_reason), 'off-hours handoff never pauses the AI (customer keeps getting help)');
ok(/team_offline:action==='handoff'&&teamOffline\(cfg\)/.test(code('22 · Route Customer Action')), 'keyword handoff marks team_offline too');
ok(sp.chat_model === MODELS.chat && sp.utility_model === MODELS.utility, 'defaults: gpt-6.1-sol chat, gpt-6-luna utility');

// ---- orders: read, prompt, duplicate guard
ok(to('73b2 · Read Customer Profile').join() === '73b3 · Read Customer Orders' && to('73b3 · Read Customer Orders').join() === '73c · Attach Conversation Memory', 'customer orders read each turn');
const o73 = node(wf, '73b3 · Read Customer Orders').parameters;
ok(o73.limit === 3 && o73.orderByDirection === 'DESC' && o73.dataTableId.value === 'ayybD2Wjp3P7R8HN', 'latest 3 orders, newest first');
const att = runCode(code('73c · Attach Conversation Memory'), { input: [{ json: { order_id: 'ORD-261023-AB12', customer_key: 'k', product: 'Havit H2002D', quantity: 1, status: 'shipped', note: 'Courier: Pathao', created_at: '2026-10-23T10:00:00Z', phone: '01712345678' } }],
  refs: { '73 · Restore Winner After Merge': [{ json: { customer_key: 'k', language_mode: 'ENGLISH', cfg: {} } }], '73b · Read Conversation Memory': [], '73b2 · Read Customer Profile': [{ json: { customer_key: 'k', name: 'Rafi', phone: '01712345678' } }] } })[0].json;
ok(att.customer_orders.length === 1 && att.customer_orders[0].status === 'shipped' && att.known_customer.phone === '01712345678', 'orders + profile attached to the turn');
const sp2 = runCode(code('19 · Build AI Prompt'), { input: [{ json: { ...att, page_id: 'P', psid: 'U' } }] })[0].json.system_prompt;
ok(/CUSTOMER ORDERS \(our records, newest first\): ORD-261023-AB12 \| Havit H2002D x1 \| status: shipped \| note from team: Courier: Pathao/.test(sp2), 'AI sees order status + team note → answers "where is my order?"');
ok(/CUSTOMER ORDERS: none on record/.test(runCode(code('19 · Build AI Prompt'), { input: [{ json: { page_id: 'P', psid: 'U', customer_key: 'k', cfg: {} } }] })[0].json.system_prompt), 'no orders → AI asks for the phone used');
const p1 = (t, prof = {}) => runCode(code('P1 · Turn Business Facts'), { input: [{ json: { customer_key: 'k', ...prof } }],
  refs: { '53 · Provider Accepted?': [{ json: { customer_key: 'k', psid: 'U', buffer_consolidated: true, user_text: 'confirm', cfg: {}, ...t } }] } })[0].json;
const order = { product: 'Havit H2002D', quantity: 2, phone: '01712345678', address: 'House 1, Dhanmondi', customer_name: 'Rafi', ready: true };
let f = p1({ order });
ok(f.order_ready === true && f.order_quantity === 2 && f.order_product === 'Havit H2002D', 'complete order → new order');
f = p1({ order, customer_orders: [{ order_id: 'ORD-1', product: 'havit  h2002d', status: 'new', phone: '+8801712345678', created_at: new Date().toISOString() }] });
ok(f.order_ready === false && f.duplicate_order === true && !f.biz_events.some((e) => e.type === 'order'), 'same product + phone while an order is open → no duplicate order / alert');
ok(f.followup_row.status === 'cancelled', 'no sales follow-up while an order is open');
ok(p1({ order, customer_orders: [{ order_id: 'ORD-1', product: 'Havit H2002D', status: 'delivered', created_at: new Date().toISOString() }] }).order_ready === true, 'after delivery the customer can order again');
ok(p1({ order, customer_orders: [{ order_id: 'ORD-1', product: 'Other mouse', status: 'new', created_at: new Date().toISOString() }] }).order_ready === true, 'a different product is a new order');

// ---- orders: write
const plan = runCode(code('P6a · Plan Order Record'), { input: [{ json: { ...p1({ order }), cfg: { timezone: 'Asia/Dhaka' }, lead_name_final: 'Rafi' } }] })[0].json;
ok(/^ORD-\d{6}-[A-Z0-9]{4}$/.test(plan.order_id) && plan.order_row.quantity === 2 && plan.order_row.status === 'new' && plan.order_row.phone === '01712345678', 'order id + row built');
ok(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(plan.order_created_local), 'Orders tab gets local date/time');
ok(to('P6 · Order Ready?').join() === 'P6a · Plan Order Record' && ['P6b · Build Order Alert', 'P6e · Save Order', 'P6f · Log Order Sheet'].every((x) => to('P6a · Plan Order Record').includes(x)), 'order → alert + table + Orders tab');
ok(to('P6e · Save Order', 1).join() === 'Log Side-Effect Failure' && to('P6f · Log Order Sheet', 1).join() === 'Log Side-Effect Failure', 'order write failures are logged');
const p6f = node(wf, 'P6f · Log Order Sheet').parameters;
ok(Object.keys(p6f.columns.value).join() === ORDER_HEADERS.join() && p6f.columns.schema.length === 11 && p6f.options.cellFormat === 'RAW' && p6f.sheetName.value === 'Orders', 'Orders tab columns match headers; phone kept as text');
ok(node(wf, 'P6e · Save Order').parameters.operation === 'insert', 'table insert');
const alert = runCode(code('P6b · Build Order Alert'), { input: [{ json: { ...plan, cfg: { messengerAdminPsid: 'OWNER', businessName: 'MojarSoft' }, psid: 'U', provider_url: 'x' } }] })[0].json;
ok(JSON.parse(alert.order_alert_payload).message.text.includes(plan.order_id) && /Orders tab/.test(JSON.parse(alert.order_alert_payload).message.text), 'owner alert shows the order id');

// ---- orders: owner status edits sync back
const sync = (sheet, rows) => runCode(code('O3 · Plan Order Updates'), { input: rows.map((json) => ({ json })), refs: { 'O1 · Read Orders Tab': sheet.map((json) => ({ json })) } }).map((i) => i.json);
let u = sync([{ order_id: 'ORD-1', status: 'Shipped', note_for_customer: 'Courier:  Pathao ' }], [{ order_id: 'ORD-1', status: 'new', note: '' }]);
ok(u.length === 1 && u[0].o_status === 'shipped' && u[0].o_note === 'Courier: Pathao', 'owner sets Shipped + note → table updated');
ok(sync([{ order_id: 'ORD-1', status: 'shipped', note_for_customer: '' }], [{ order_id: 'ORD-1', status: 'shipped', note: '' }]).length === 0, 'unchanged → no write');
ok(sync([{ error: 'quota' }], [{ order_id: 'ORD-1', status: 'new' }]).length === 0 && sync([{ order_id: 'ORD-1', status: '' }], [{ order_id: 'ORD-1', status: 'new' }]).length === 0, 'unreadable sheet / blank status → no change');
ok(to('Cache · Publish Complete Snapshot').includes('O1 · Read Orders Tab') && to('O3 · Plan Order Updates').join() === 'O4 · Update Order Status' && to('O4 · Update Order Status', 1).join() === 'Log Side-Effect Failure', 'order sync runs every 5 minutes');

// ---- setup health in the daily report
const report = (cfgRows, events, synced) => runCode(code('D4 · Build Daily Report'), { refs: { 'D1 · Read Snapshot': [{ json: { value: JSON.stringify({ synced_at: synced, config: cfgRows }) } }],
  'D2 · Read Recent Events': events.map((json) => ({ json })), 'D3 · Read Recent Errors': [] } })[0].json;
const cfgRows = [{ key: 'messengerAdminPsid', value: 'OWNER' }, { key: 'messengerPageId', value: '1126406087214015' }];
const fresh = new Date().toISOString();
let r = report(cfgRows, [{ type: 'ai_reply', customer_key: 'messenger:1126406087214015:CUST', ts: fresh }], fresh);
ok(r.health_warnings.length === 0, 'healthy → no warnings');
r = report(cfgRows, [{ type: 'ai_reply', customer_key: 'messenger:1126406087214015:OWNER', ts: fresh }], new Date(Date.now() - 5 * 3600000).toISOString());
ok(r.health_warnings.length === 2 && /Google Sheets/.test(r.report_text) && /App Mode must be Live/.test(r.report_text), 'stale settings + only-owner traffic → both warnings in the report');
ok(['38 · Brain Model', '38b · Fallback Model', '41 · Schema Fixer Model'].every((x) => node(wf, x).parameters.responsesApiEnabled === true), 'all model nodes use the Responses API (gpt-6 + tools)');
ok(node(wf, '38 · Brain Model').parameters.model.value.includes(MODELS.chat) && node(wf, '38b · Fallback Model').parameters.model.value.includes(MODELS.utility), 'model node defaults upgraded');
console.log(`\noperations: ${n} checks passed`);
