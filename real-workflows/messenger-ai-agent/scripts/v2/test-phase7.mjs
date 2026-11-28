// Phase 7c/7d tests — research-driven quality fixes + live-audit runtime fixes.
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
import { auditFixes } from './audit-fixes.mjs';
import { qualityFixes } from './quality-fixes.mjs';
import { runtimeFixes, SAFE_BODIES } from './runtime-fixes.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const STEPS = [portHotfixes, reliability, smartReplies, richUx, media, handoffAdmin, business, acceptanceFixes, auditFixes, qualityFixes, runtimeFixes];
const wf = STEPS.reduce((w, s) => s(w), structuredClone(base));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;
const C = wf.connections; const to = (s, o = 0) => (C[s]?.main?.[o] || []).map((c) => c.node);

ok(JSON.stringify(runtimeFixes(qualityFixes(structuredClone(wf)))) === JSON.stringify(wf), 'quality + runtime fixes idempotent');
for (const x of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) new Function('$', '$input', '$execution', '$runIndex', '$json', '$workflow', x.parameters.jsCode);
ok(true, 'all Code nodes compile');

// ---- no expression anywhere can be cut short by an inner "}}"
const walk = function* (o) { if (o && typeof o === 'object') for (const v of Object.values(o)) yield* walk(v); else if (typeof o === 'string' && o.startsWith('=')) yield o; };
const broken = [];
for (const x of wf.nodes.filter((x) => !x.type.endsWith('.code'))) for (const s of walk(x.parameters)) for (const m of s.matchAll(/\{\{(.*?)\}\}/gs)) if (m[1].split('{').length !== m[1].split('}').length) broken.push(x.name);
ok(broken.length === 0, 'no expression contains a premature "}}" (was: 33 operator alert, Error alert, 50e reaction) ' + broken.join(','));
const evalBody = (expr, json) => new Function('$json', `return (${expr.slice(4, -3)})`)(json);
let b = JSON.parse(evalBody(SAFE_BODIES['33 · Send Operator Alert'], { operator_psid: 'OWNER', operator_text: 'hi' }));
ok(b.recipient.id === 'OWNER' && b.message.metadata === 'bot:operator-alert', 'operator alert body builds valid JSON');
b = JSON.parse(evalBody(SAFE_BODIES['50e · React 👍'], { recipient_psid: 'U', react_to_mid: 'm_1' }));
ok(b.sender_action === 'react' && b.payload.message_id === 'm_1' && b.payload.reaction === '👍', 'reaction body builds valid JSON');

// ---- quality fixes
const cfg = { escalationOn: true, messengerAdminPsid: '', messengerOn: true, messengerGraphApiVersion: 'v26.0', confidenceThreshold: 0.5 };
const norm42 = (output) => runCode(code('42 · Normalize AI'), { input: [{ json: { output } }], refs: { '19 · Build AI Prompt': [{ json: { language_mode: 'ENGLISH', cfg, customer_key: 'k', psid: 'U' } }] } })[0].json;
let o = norm42({ reply: 'The headset costs 2450 BDT.', confidence: 0.3, needs_human: false });
ok(o.reply_text === 'The headset costs 2450 BDT.' && o.needs_human === false, 'low model confidence alone keeps the good answer (no handoff)');
o = norm42({ reply: 'I will connect you.', confidence: 0.9, needs_human: true });
ok(o.needs_human === true, 'model-requested handoff still works');
o = norm42({ reply: 'Agent stopped due to max iterations.', confidence: 1 });
ok(o.agent_failed === true && !/max iterations/.test(o.reply_text), 'agent max-iteration message never reaches the customer');
ok(node(wf, '37 · Messenger AI Agent').parameters.options.maxIterations === 4, 'agent loop capped at 4');
ok(['38 · Brain Model', '38b · Fallback Model', '41 · Schema Fixer Model'].every((x) => node(wf, x).parameters.options.timeout === 20000 && node(wf, x).parameters.options.maxRetries === 1), 'model timeout 20 s, 1 retry');
ok(node(wf, 'Cache · Every 5 Minutes').parameters.rule.interval[0].minutesInterval === 5 && to('Cache · Every 5 Minutes').length > 0, 'config cache every 5 minutes (renamed, still wired)');
const classify = (err) => runCode(code('52 · Classify Provider Result'), { input: [{ json: { statusCode: 400, body: { error: err } } }],
  refs: { '94b · Restore Messenger Send Context': [{ json: { page_id: 'P', recipient_psid: 'U' } }] } })[0].json.provider_error_class;
ok(classify({ code: 10, error_subcode: 2018278, message: 'outside window' }) === 'OUTSIDE_24H_WINDOW', 'error 10/2018278 → outside window');
ok(classify({ code: 551, message: 'unavailable' }) === 'USER_UNAVAILABLE' && classify({ code: 190, message: 'token' }) === 'TOKEN_INVALID' && classify({ code: 613 }) === 'RATE_LIMIT_RETRY_LATER', 'user unavailable / token / rate limit classified');
const ok200 = runCode(code('52 · Classify Provider Result'), { input: [{ json: { statusCode: 200, body: { recipient_id: 'U', message_id: 'm1' } } }],
  refs: { '94b · Restore Messenger Send Context': [{ json: { page_id: 'P', recipient_psid: 'U' } }] } })[0].json;
ok(ok200.provider_accepted === true && ok200.provider_error_class === '', 'accepted send has no error class');
ok(/CRITICAL/.test(node(wf, '59 · Log Provider Failure').parameters.columns.value.error_message), 'critical classes flagged in error log');
// subscription watchdog
const snap = { json: { value: JSON.stringify({ config: [{ key: 'messengerPageId', value: '1126406087214015' }, { key: 'messengerGraphApiVersion', value: 'v26.0' }] }) } };
const target = runCode(code('W2 · Subscription Target'), { refs: { 'W1 · Read Snapshot': [snap] } })[0].json;
ok(target.base === 'https://graph.facebook.com/v26.0/1126406087214015/subscribed_apps' && target.app_id === '920700863915655', 'watchdog targets the right Page + app');
const check = (body, statusCode = 200) => runCode(code('W4 · Check Subscription'), { input: [{ json: { statusCode, body } }], refs: { 'W2 · Subscription Target': [{ json: target }] } })[0].json;
ok(check({ data: [{ id: '920700863915655', subscribed_fields: target.fields.split(',') }] }).needs_repair === false, 'healthy subscription → no action');
ok(check({ data: [] }).needs_repair === true, 'Page unsubscribed by Meta → repair');
ok(check({ data: [{ id: '920700863915655', subscribed_fields: ['messages'] }] }).missing_fields.includes('message_echoes'), 'missing fields detected');
ok(check({ error: { message: 'token' } }, 400).needs_repair === false, 'unreadable check never blind-repairs');
ok(to('R0 · Every Hour').includes('W1 · Read Snapshot') && to('W5 · Needs Repair?').join() === 'W6 · Re-subscribe Page', 'watchdog wired hourly');
ok(/STYLE EXAMPLES/.test(code('19 · Build AI Prompt')) && /about 300 characters/.test(code('19 · Build AI Prompt')), 'chat style contract + language examples');

// ---- runtime fixes
const env = (j) => runCode(code('25 · Build Send Envelope'), { input: [{ json: { channel: 'messenger', page_id: 'P', psid: 'U', reply_text: 'Hello there, here is your answer.', cfg: { messengerOn: true, botOn: true, messengerGraphApiVersion: 'v26.0', minReplyDelaySeconds: 2, maxReplyDelaySeconds: 6 }, ...j } }] })[0].json;
ok(env({ event_timestamp: String(Date.now() - 15000) }).delay_seconds === 0, 'after 15 s of buffer + AI, no extra artificial delay');
ok(env({ event_timestamp: String(Date.now()) }).delay_seconds >= 2 && env({ event_timestamp: String(Date.now()) }).delay_seconds <= 6, 'instant path still paced within min..max');
ok(env({ event_timestamp: String(Date.now()), action: 'opt_out' }).delay_seconds === 0, 'control replies go out immediately');
ok(to('66 · Prepare Messenger Buffer').includes('66t · Typing Now?') && node(wf, '66t · Typing Now?').position[1] < node(wf, '67 · Messenger Buffer Insert').position[1], 'typing shown before the burst wait (runs first)');
ok(to('73b · Read Conversation Memory').join() === '73b2 · Read Customer Profile' && to('73b2 · Read Customer Profile').join() === '73c · Attach Conversation Memory', 'profile read wired into memory step');
const att = runCode(code('73c · Attach Conversation Memory'), { input: [{ json: { customer_key: 'k', name: 'Mujarekul Islam', phone: '01712345678', address: '', last_product: 'Havit H2002D' } }],
  refs: { '73 · Restore Winner After Merge': [{ json: { customer_key: 'k', language_mode: 'BANGLISH_LATIN', cfg: {} } }], '73b · Read Conversation Memory': [{ json: { customer_key: 'k', role: 'user', text: 'hi', ts: '2026-10-22T10:00:00Z' } }] } })[0].json;
ok(att.name === 'Mujarekul Islam' && att.known_customer.phone === '01712345678' && att.history_count === 1, 'known name/phone/product attached to the turn');
const sp = runCode(code('19 · Build AI Prompt'), { input: [{ json: { ...att, page_id: 'P', psid: 'U' } }] })[0].json.system_prompt;
ok(/Customer name: Mujarekul Islam/.test(sp) && /KNOWN CUSTOMER DETAILS[^\n]*phone 01712345678[^\n]*interested in Havit H2002D/.test(sp), 'AI knows the customer and is told not to re-ask');
ok(/=== ?\$workflow\.name/.test(code('D4 · Build Daily Report')) && /' customer':' customers'/.test(code('D4 · Build Daily Report')), 'daily report: own errors only, correct plural');
const inb = node(wf, '56i · Log Inbound Message').parameters.columns;
ok(inb.value.direction === 'inbound' && inb.schema.length === 10 && to('53 · Provider Accepted?').includes('56i · Log Inbound Message') && to('56i · Log Inbound Message', 1).join() === 'Log Side-Effect Failure', 'inbound messages logged to Conversations_Log');
console.log(`\nphase7: ${n} checks passed`);
