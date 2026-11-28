// Phase 6 tests — leads, orders, customers, analytics, follow-ups.
import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode, runEach } from './harness.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability } from './reliability.mjs';
import { smartReplies } from './smart-replies.mjs';
import { richUx } from './rich-ux.mjs';
import { media } from './media.mjs';
import { handoffAdmin } from './handoff-admin.mjs';
import { business } from './business.mjs';
import { BUSINESS } from './business-code.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const wf = business(handoffAdmin(media(richUx(smartReplies(reliability(portHotfixes(structuredClone(base))))))));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;
const C = wf.connections; const to = (s, o = 0) => (C[s]?.main?.[o] || []).map((c) => c.node);
const realNow = Date.now; const at = (iso) => { Date.now = () => Date.parse(iso); }; const restore = () => { Date.now = realNow; };

ok(JSON.stringify(business(structuredClone(wf))) === JSON.stringify(wf), 'idempotent');
for (const x of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) new Function('$', '$input', '$execution', '$runIndex', '$json', x.parameters.jsCode);
ok(true, 'all Code nodes compile');

// ---- helpers
const H = new Function(`${BUSINESS}\nreturn {findPhone, findEmail, leadScore, leadTier, parseSnapshotCfg, inQuietHours, dhakaParts, FOLLOWUP};`)();
ok(H.findPhone('my number 01712345678') === '01712345678', 'BD mobile');
ok(H.findPhone('call +880 1712-345678 pls') === '01712345678', '+880 with spaces/dashes');
ok(H.findPhone('আমার নম্বর ০১৮১২৩৪৫৬৭৮') === '01812345678', 'Bangla digits');
ok(H.findPhone('order id 1792663192189') === '' && H.findPhone('ref 9801712345678') === '' && H.findPhone('01212345678') === '', 'no false phones (timestamps, embedded digits, invalid operator)');
ok(H.findEmail('mail me at Rahim.K@gmail.com thanks') === 'rahim.k@gmail.com', 'email');
const cfgS = H.parseSnapshotCfg(JSON.stringify({ synced_at: 'x', config: [{ key: 'followupsOn', value: 'TRUE' }, { key: 'messengerPageId', value: '1126406087214015' }, { key: 'quietHoursStart', value: 22 }, { key: 'messengerGraphApiVersion', value: 'v26.0' }, { key: 'messengerAdminPsid', value: '26444707358529473' }] }));
ok(cfgS.followupsOn === true && cfgS.messengerPageId === '1126406087214015' && cfgS.messengerAdminPsid === '26444707358529473' && cfgS.quietHoursStart === 22, 'snapshot config parsed; 16-17 digit IDs stay exact strings');
ok(H.inQuietHours({ quietHoursStart: 22, quietHoursEnd: 9 }, Date.parse('2026-10-22T17:30:00Z')) === true && H.inQuietHours({ quietHoursStart: 22, quietHoursEnd: 9 }, Date.parse('2026-10-22T09:00:00Z')) === false, 'quiet hours in Dhaka time (23:30 quiet, 15:00 not)');

// ---- P1 turn facts
const cfg = { messengerAdminPsid: '26444707358529473', businessName: 'mojarsoft', followupDelayHours: 20 };
const facts = (turn, profile = null) => runCode(code('P1 · Turn Business Facts'), { input: profile ? [{ json: profile }] : [{ json: {} }],
  refs: { '53 · Provider Accepted?': [{ json: { cfg, customer_key: 'messenger:P:U', psid: 'U', buffer_consolidated: true, event_timestamp: String(Date.parse('2026-10-22T10:00:00Z')), provider_url: 'https://graph.facebook.com/v26.0/P/messages', ...turn } }] } })[0].json;
let f = facts({ user_text: 'ami headset ta nibo, amar number 01712345678', intent: 'product', language_mode: 'BANGLISH_LATIN' });
ok(f.lead_detected && f.lead_phone === '01712345678' && ['HOT', 'WARM'].includes(f.lead_tier) && f.lead_score >= 60, 'phone + buying intent → lead, scored');
ok(f.followup_row.status === 'pending' && f.followup_row.due_at === '2026-10-23T06:00:00.000Z', 'interested but no order → follow-up pending at +20h');
ok(f.customer_row.messages === 1 && f.customer_row.phone === '01712345678' && f.biz_events.some((e) => e.type === 'lead'), 'customer row + lead event');
f = facts({ user_text: 'Dhanmondi 27, house 5, Dhaka', intent: 'order', order: { product: 'Havit H2002D', quantity: 1, customer_name: 'Rahim', phone: '01712345678', address: 'Dhanmondi 27, house 5, Dhaka', ready: true } },
  { customer_key: 'messenger:P:U', messages: 4, lead_tier: 'HOT', first_seen: '2026-10-20T00:00:00Z' });
ok(f.order_ready && f.lead_tier === 'ORDER' && /Havit H2002D x1/.test(f.order_summary) && /01712345678/.test(f.order_summary), 'complete order → ORDER tier + summary');
ok(f.followup_row.status === 'cancelled' && f.customer_row.messages === 5 && f.customer_row.first_seen === '2026-10-20T00:00:00Z', 'order done → no follow-up; profile history kept');
f = facts({ user_text: 'Dhaka', order: { product: 'Havit', phone: '', address: 'Dhaka', ready: true } });
ok(!f.order_ready, 'order.ready from AI ignored when phone is missing');
f = facts({ user_text: 'hi', intent: 'quick' }, { customer_key: 'messenger:P:U', lead_tier: 'HOT', lead_score: 75, phone: '01712345678' });
ok(f.lead_tier === 'HOT' && !f.lead_detected && f.followup_row.status === 'cancelled', 'tier never downgrades; repeat phone is not a new lead; small talk cancels follow-up');
f = facts({ action: 'opt_out', user_text: 'STOP', buffer_consolidated: false });
ok(f.optout_change && f.customer_row.opted_out === true && f.followup_row.status === 'cancelled' && f.biz_events[0].type === 'optout', 'STOP → opted out, follow-up cancelled, event');
f = facts({ action: 'admin', user_text: '#status 01712345678', buffer_consolidated: false });
ok(!f.lead_detected && f.followup_row === null, 'admin/control messages never become leads');

// ---- order alert
const oa = runCode(code('P6b · Build Order Alert'), { input: [{ json: { cfg, psid: 'U', order_summary: 'Havit x1 | Name: Rahim | Phone: 01712345678 | Address: Dhaka', lead_tier: 'ORDER', provider_url: 'https://x' } }] })[0].json;
ok(oa.order_alert_allowed && JSON.parse(oa.order_alert_payload).recipient.id === cfg.messengerAdminPsid && /🛒 New order/.test(JSON.parse(oa.order_alert_payload).message.text), 'order alert → owner');

// ---- follow-up planner
const snap = (extra = {}) => ({ json: { value: JSON.stringify({ config: Object.entries({ followupsOn: 'TRUE', messengerOn: 'TRUE', botOn: 'TRUE', messengerPageId: '1126406087214015',
  messengerGraphApiVersion: 'v26.0', quietHoursStart: 22, quietHoursEnd: 9, maxFollowupsPerCustomer: 2, ...extra }).map(([key, value]) => ({ key, value })) }) } });
const pending = (o = {}) => ({ json: { customer_key: 'messenger:P:U', psid: 'U', status: 'pending', due_at: '2026-10-23T06:00:00Z', last_inbound_at: '2026-10-22T10:00:00Z', language: 'BANGLISH_LATIN', product: 'Havit H2002D', name: 'Rahim Uddin', attempts: 0, ...o } });
const plan = (rows, s = snap()) => runCode(code('F3 · Plan Follow-ups'), { input: rows, refs: { 'F1 · Read Snapshot': [s] } }).map((i) => i.json);
at('2026-10-23T07:00:00Z'); // 13:00 Dhaka, 21h after last message
let p = plan([pending()]);
ok(p.length === 1 && p[0].fu_action === 'send' && JSON.parse(p[0].fu_payload).messaging_type === 'UPDATE' && /Havit H2002D niye/.test(p[0].fu_text) && /^Hi Rahim!/.test(p[0].fu_text), 'due + inside 24h → Banglish nudge with name + product');
ok(plan([pending()], snap({ followupsOn: 'FALSE' })).length === 0, 'followupsOn=FALSE → nothing sent');
ok(plan([pending({ due_at: '2026-10-23T09:00:00Z' })]).length === 0, 'not yet due → wait');
ok(plan([pending({ attempts: 2 })])[0].fu_status === 'cancelled', 'max follow-ups reached → cancelled');
at('2026-10-23T09:45:00Z'); // 23h45 after last message
ok(plan([pending()])[0].fu_status === 'expired', 'past 23.5h → never sent (24h rule)');
at('2026-10-22T17:30:00Z'); // 23:30 Dhaka
ok(plan([pending({ due_at: '2026-10-22T17:00:00Z' })]).length === 0, 'quiet hours → held');
restore();
const fin = (state) => runEach(code('F6 · Final Follow-up Check'), { items: [{ json: state }], refs: { 'F4 · Send Or Close?': [pending({ fu_action: 'send', fu_status: 'pending' })] } })[0].json;
ok(fin({ opt_out: true }).fu_ok === false && fin({ opt_out: true }).fu_error === 'OPTED_OUT', 'opted out at send time → cancelled');
ok(fin({ paused_until: new Date(Date.now() + 600000).toISOString() }).fu_ok === false, 'owner/handoff pause → cancelled');
ok(fin({}).fu_ok === true, 'normal customer → send');
const res = runEach(code('F9 · Follow-up Result'), { items: [{ json: { statusCode: 200, body: { recipient_id: 'U', message_id: 'm_1' } } }], refs: { 'F6 · Final Follow-up Check': [pending({ attempts: 0 })] } })[0].json;
ok(res.fu_sent && res.fu_status === 'sent' && res.attempts === 1, 'accepted send → sent, attempts+1');
ok(to('F4 · Send Or Close?', 1).join() === 'F10 · Save Follow-up' && to('F7 · Follow-up OK?', 1).join() === 'F10 · Save Follow-up' && to('F11 · Follow-up Sent?').length === 3, 'follow-up lane wired (close/cancel/sent all saved)');

// ---- customers sync + daily report
const changed = runCode(code('R2 · Changed Customers'), { input: [
  { json: { customer_key: 'a', updated_at: '2026-10-22T10:00:00Z', sheet_synced_at: null, phone: '01712345678', messages: 3, lead_tier: 'HOT' } },
  { json: { customer_key: 'b', updated_at: '2026-10-22T09:00:00Z', sheet_synced_at: '2026-10-22T09:30:00Z' } },
  { json: { customer_key: 'c', updated_at: '2026-10-22T11:00:00Z', sheet_synced_at: '2026-10-22T10:00:00Z' } }] });
ok(changed.map((i) => i.json.customer_key).join() === 'a,c' && /📞 01712345678/.test(changed[0].json.sheet_notes) && /HOT/.test(changed[0].json.sheet_tags), 'only changed customers synced, readable notes/tags');
ok(node(wf, 'R3 · Sync Customers Sheet').parameters.columns.matchingColumns.join() === 'wa_id' && node(wf, 'R3 · Sync Customers Sheet').parameters.operation === 'appendOrUpdate', 'Customers tab: one row per customer');
at('2026-10-22T18:15:00Z'); // 00:15 Dhaka on 23 Oct → reports 22 Oct
const ev = (type, ts, extra = {}) => ({ json: { type, ts, customer_key: extra.k || 'u1', tier: extra.tier || '' } });
const report = runCode(code('D4 · Build Daily Report'), { refs: {
  'D1 · Read Snapshot': [snap({ messengerAdminPsid: '26444707358529473' })],
  'D2 · Read Recent Events': [ev('ai_reply', '2026-10-22T05:00:00Z'), ev('quick_reply', '2026-10-22T06:00:00Z', { k: 'u2' }), ev('lead', '2026-10-22T06:01:00Z', { tier: 'HOT' }),
    ev('order', '2026-10-22T07:00:00Z', { tier: 'ORDER' }), ev('handoff', '2026-10-22T08:00:00Z'), ev('ai_reply', '2026-10-22T18:05:00Z', { k: 'today' }), ev('ai_reply', '2026-10-21T17:00:00Z', { k: 'old' })],
  'D3 · Read Recent Errors': [{ json: { workflow_name: 'FB Messenger · Customer Automation — v2.0.0', ts: '2026-10-22T09:00:00Z' } }, { json: { workflow_name: 'WA x', ts: '2026-10-22T09:00:00Z' } }] } })[0].json;
restore();
ok(report.date === '2026-10-22' && report.messages_in === 2 && report.unique_users === 2 && report.leads === 2 && report.hot_leads === 2 && report.handoffs === 1 && report.errors === 1, 'daily stats for yesterday (Dhaka day boundaries, Messenger errors only)');
ok(report.report_allowed && /📊 Messenger report for 2026-10-22/.test(report.report_text) && JSON.parse(report.report_payload).recipient.id === '26444707358529473', 'daily summary to owner');

// ---- wiring, sheets, AI
ok(to('53 · Provider Accepted?').includes('P0 · Read Customer Profile') && !to('53 · Provider Accepted?').includes('57 · Lead?') && to('P1 · Turn Business Facts').includes('57 · Lead?'), 'lead path now fed by computed facts');
const lead = node(wf, '58 · Save Lead').parameters;
ok(lead.operation === 'appendOrUpdate' && lead.columns.matchingColumns.join() === 'wa_id' && /lead_tier/.test(lead.columns.value.tier), 'Leads tab: one row per customer, real score/tier');
for (const s of ['P2 · Upsert Customer Profile', 'P3b · Record Events', 'P4b · Upsert Follow-up', 'P5b · Log Analytics', 'P6d · Send Order Alert', 'P7b · Log Opt-out', '58 · Save Lead', 'F10 · Save Follow-up', 'R3 · Sync Customers Sheet', 'D5 · Append Daily Analytics', 'D7 · Send Daily Report'])
  assert.ok(node(wf, s).onError === 'continueErrorOutput' && to(s, 1).includes('Log Side-Effect Failure'), s + ' errors logged'), n++;
ok(true, 'every new write is non-fatal and logged');
ok(JSON.parse(node(wf, '40 · Structured Output').parameters.inputSchema).properties.order.properties.ready.type === 'boolean' && /ORDERS:/.test(code('19 · Build AI Prompt')) && /PIN or OTP/.test(code('19 · Build AI Prompt')), 'AI collects orders safely (no PIN/OTP)');
const o42 = runCode(code('42 · Normalize AI'), { input: [{ json: { output: { reply: 'Got it!', confidence: 0.9, needs_human: false, order: { product: 'Havit', quantity: '2', phone: '01712345678', address: 'Dhaka', ready: true } } } }],
  refs: { '19 · Build AI Prompt': [{ json: { language_mode: 'ENGLISH', cfg: { escalationOn: true }, customer_key: 'k', psid: 'U' } }] } })[0].json;
ok(o42.order && o42.order.quantity === 2 && o42.order.ready === true, 'order passes through normalize');
for (const k of ['followupsOn', 'quietHoursStart', 'dailyReportOn']) assert.ok(code('Cache · Build Complete Snapshot').includes(`"${k}"`), k), n++;
ok(true, 'scheduled-lane config keys included in snapshot');

console.log(`\nbusiness: ${n} checks passed`);
