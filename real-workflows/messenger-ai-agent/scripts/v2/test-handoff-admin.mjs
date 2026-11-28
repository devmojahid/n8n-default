// Phase 5 tests — handoff, owner-reply pause, admin commands.
import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode } from './harness.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability } from './reliability.mjs';
import { smartReplies } from './smart-replies.mjs';
import { richUx } from './rich-ux.mjs';
import { media } from './media.mjs';
import { handoffAdmin, PAGE_INBOX_APP_ID, DEFAULT_APP_ID } from './handoff-admin.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const wf = handoffAdmin(media(richUx(smartReplies(reliability(portHotfixes(structuredClone(base)))))));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;

ok(JSON.stringify(handoffAdmin(structuredClone(wf))) === JSON.stringify(wf), 'idempotent');
for (const x of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) new Function('$', '$input', '$execution', '$runIndex', '$json', x.parameters.jsCode);
ok(true, 'all Code nodes compile');

const ADMIN = '26444707358529473'; // owner's personal PSID (from live executions 2026-10-22)
const cfg = { messengerOn: true, botOn: true, escalationOn: true, adminCommandsOn: true, adminCommandPrefix: '#', messengerAdminPsid: ADMIN,
  messengerGraphApiVersion: 'v26.0', messengerPageId: 'PAGE', pauseOnOwnerReply: 'TRUE', ownerPauseMinutes: 30, handoffPauseMinutes: 60, businessName: 'mojarsoft' };

// ---- sends carry the bot tag
const env = runCode(code('25 · Build Send Envelope'), { input: [{ json: { channel: 'messenger', page_id: 'PAGE', psid: 'U', cfg, trace_id: 'mtr_1', event_timestamp: String(Date.now()), reply_text: 'Hi', product_cards: [] } }] })[0].json;
ok(JSON.parse(env.payload_json).message.metadata === 'bot:mtr_1', 'customer reply tagged bot:<trace>');
ok(/metadata:'bot:operator-alert'/.test(node(wf, '33 · Send Operator Alert').parameters.jsonBody) && /metadata:'bot:operator-alert'/.test(node(wf, 'Error · Send Operator Alert').parameters.jsonBody), 'operator alerts tagged');
ok(/elements}},metadata:botTag}}/.test(code('25 · Build Send Envelope')), 'product cards tagged');

// ---- parser exposes echo sender
const parse14 = (event) => runCode(code('14 · Expand Messenger Events'), { refs: {
  '01 · Messenger Webhook': [{ json: { body: { object: 'page', entry: [{ id: 'PAGE', time: Date.now(), messaging: [event] }] } } }],
  '13a · Read Messenger Config': Object.entries({ messengerPageId: 'PAGE', messengerOn: 'TRUE', botOn: 'TRUE', messengerGraphApiVersion: 'v26.0' }).map(([key, value]) => ({ json: { key, value } })),
  '13b · Read Messenger Quick Replies': [], '13c · Read Messenger Knowledge': [], '13d · Read Messenger Products': [], '13 · Read Messenger Override': [],
  '13s · Read Complete Messenger Snapshot': [{ json: { key: '__messengerSnapshotV1', value: JSON.stringify({ synced_at: new Date().toISOString() }) } }] } })[0].json;
const echoEv = (msg) => ({ sender: { id: 'PAGE' }, recipient: { id: 'CUST' }, timestamp: Date.now(), message: { mid: 'm_echo_' + Math.random(), is_echo: true, text: 'x', ...msg } });
let e = parse14(echoEv({ app_id: Number(DEFAULT_APP_ID), metadata: 'bot:mtr_9' }));
ok(e.event_kind === 'owner_echo' && e.echo_app_id === DEFAULT_APP_ID && e.echo_metadata === 'bot:mtr_9' && e.psid === 'CUST', 'echo carries app_id, metadata, customer');

// ---- owner pause decision (61b)
const decide = (echo, knownIds = []) => runCode(code('61b · Decide Owner Pause'), { input: knownIds.map((id) => ({ json: { provider_message_id: id } })),
  refs: { '61 · Ignore Owner Echo': [{ json: { cfg, customer_key: 'messenger:PAGE:CUST', provider_message_id: 'messenger:PAGE:m1', ...echo } }] } })[0].json;
let d = decide({ echo_metadata: 'bot:mtr_1', echo_app_id: DEFAULT_APP_ID });
ok(d.owner_echo_own_send === true && d.owner_pause_applied === false, "bot's own reply (tag) never pauses — even before provider context is written");
d = decide({ echo_metadata: '', echo_app_id: DEFAULT_APP_ID });
ok(d.owner_echo_own_send === true, 'own app id alone is enough');
d = decide({ echo_app_id: PAGE_INBOX_APP_ID });
ok(d.owner_pause_applied === true && d.owner_echo_source === 'page_inbox' && Date.parse(d.owner_pause_until) - Date.now() > 29 * 60000, 'owner reply from Page inbox → pause this customer 30 min');
d = decide({ echo_app_id: '' });
ok(d.owner_pause_applied === true && d.owner_echo_source === 'unknown_human', 'echo without app id (phone app) treated as human');
d = decide({ echo_app_id: '' }, ['messenger:PAGE:m1']);
ok(d.owner_echo_own_send === true, 'previously recorded mid still recognised (old check kept)');
d = runCode(code('61b · Decide Owner Pause'), { input: [], refs: { '61 · Ignore Owner Echo': [{ json: { cfg: { ...cfg, pauseOnOwnerReply: 'FALSE' }, echo_app_id: PAGE_INBOX_APP_ID } }] } })[0].json;
ok(d.owner_pause_applied === false, 'pauseOnOwnerReply=FALSE → no pause');
ok(node(wf, '61c · Pause For Owner Reply').parameters.columns.value.paused_until === '={{ $json.owner_pause_until || null }}', 'pause write is date-safe');

// ---- admin routing + commands
const route = (psid, text) => runCode(code('22 · Route Customer Action'), { refs: {
  '99 · Restore New Messenger Event': [{ json: { channel: 'messenger', page_id: 'PAGE', psid, customer_key: 'messenger:PAGE:' + psid, user_text: text, message_type: 'text', cfg } }],
  '21 · Read Customer State': [] } })[0].json;
ok(route(ADMIN, '#status').action === 'admin', 'owner #status → admin');
ok(route('SOMEONE', '#status').action !== 'admin', 'a customer typing #status gets no admin power');
ok(route(ADMIN, 'what is the delivery charge?').action !== 'admin', 'owner chatting normally is a normal customer');
const cmd = (text, rows = []) => runCode(code('26 · Admin Command'), { input: [], refs: {
  '22 · Route Customer Action': [{ json: { ...route(ADMIN, text), cfg, config_snapshot_status: 'VALID' } }], '83 · Read Messenger Admin Confirmation': rows.map((json) => ({ json })) } })[0].json;
let c = cmd('#status'); ok(c.admin_command === 'status' && /channel=on/.test(c.reply_text) && /operator=configured/.test(c.reply_text), '#status reports channel + operator');
c = cmd('#pause 1234567890123456'); ok(c.admin_route === 'customer_state' && c.target_customer_key === 'messenger:PAGE:1234567890123456' && c.admin_state_ai_enabled === false, '#pause <PSID> pauses that customer');
c = cmd('#resume 1234567890123456'); ok(c.admin_route === 'customer_state' && c.admin_state_ai_enabled === true, '#resume <PSID>');
c = cmd('#pause ' + ADMIN); ok(c.admin_route === 'reply_only', 'cannot pause yourself');
c = cmd('#off'); ok(c.admin_route === 'confirmation_pending', '#off asks for confirmation');
c = cmd('#confirm off', [{ actor_key: route(ADMIN, '#confirm off').admin_actor_key, action: 'channel_off', state: 'pending', expires_at: new Date(Date.now() + 60000).toISOString() }]);
ok(c.admin_route === 'override' && c.admin_override_value === false, '#confirm off switches Messenger off');
c = cmd('#on'); ok(c.admin_route === 'override' && c.admin_override_value === true, '#on switches back on');
c = cmd('#handoff 1234567890123456 resolve'); ok(c.admin_route === 'handoff' && c.handoff_operation === 'resolve', '#handoff <PSID> resolve');

// ---- operator alert content
const alert = runCode(code('31 · Build Operator Alert'), { input: [{ json: { cfg, page_id: 'PAGE', psid: 'CUST123', operator_alert_allowed: true, user_text: 'I want to talk to a human about my order', action_reason: 'CUSTOMER_REQUESTED_HUMAN', name: '' } }] })[0].json;
ok(alert.operator_send_allowed === true && alert.operator_psid === ADMIN, 'alert goes to the owner');
ok(/talk to a human about my order/.test(alert.operator_text) && /#resume CUST123/.test(alert.operator_text) && /#handoff CUST123 resolve/.test(alert.operator_text) && /paused for this customer for 60 min/.test(alert.operator_text), 'alert has message, reason, pause info and copy-ready commands');
ok(alert.operator_text.length < 2000, 'alert fits Messenger text limit');
const self = runCode(code('31 · Build Operator Alert'), { input: [{ json: { cfg, page_id: 'PAGE', psid: ADMIN, operator_alert_allowed: true, user_text: 'test' } }] })[0].json;
ok(self.operator_send_allowed === false, 'owner testing as a customer does not alert themselves');

console.log(`\nhandoff-admin: ${n} checks passed`);
