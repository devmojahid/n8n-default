// Tasks 2.3–2.6 — node-level behavior after the smart-replies transform.
import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode } from './harness.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability } from './reliability.mjs';
import { smartReplies } from './smart-replies.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const wf = smartReplies(reliability(portHotfixes(structuredClone(base))));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;
const BN = /[ঀ-৿]/u;

ok(JSON.stringify(smartReplies(structuredClone(wf))) === JSON.stringify(wf), 'idempotent');
for (const x of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) { new Function('$', '$input', '$execution', '$runIndex', x.parameters.jsCode); }
ok(true, 'all Code nodes compile');

const cfg = { messengerOn: true, botOn: true, escalationOn: true, quickRepliesOn: true, spamFilterOn: true, adminCommandsOn: true,
  messengerGraphApiVersion: 'v26.0', messengerAdminPsid: '', businessName: 'mojarsoft', botName: 'Mira', confidenceThreshold: 0.5,
  handoffKeywords: 'talk to a human,real person,human agent,speak to a person,customer service,manager,কথা বলব,মানুষ,এজেন্ট',
  handoffAckText: 'Thanks! I am connecting you with a member of our team - someone will reply here shortly.',
  agentFallbackText: 'Sorry, I had a small hiccup. Could you send that again?', optOutKeywords: 'STOP,UNSUBSCRIBE,বন্ধ করুন',
  quickReplies: [{ id: 1, trigger_phrases: 'hi|hello|hey', match_type: 'exact', language: 'en', active: true, reply_text: 'Hello! Welcome to {businessName}.' }],
  knowledge: [{ question: 'Do you deliver?', keywords: 'delivery|shipping', active: 'True', answer: 'Yes. Inside Dhaka 70 BDT.' }],
  products: [{ id: 'P001', name: 'Sample T-Shirt (Red)', price: 450, currency: 'BDT', active: 'True', image_urls: 'https://example.com/x.jpg' }],
  brandTone: 'warm and playful', extraInstructions: 'Always mention free gift wrapping.', businessInfo: 'Shop info here.' };

// ---- 2.3 node 22
const route = (text) => runCode(code('22 · Route Customer Action'), { refs: {
  '99 · Restore New Messenger Event': [{ json: { channel: 'messenger', page_id: 'P', psid: 'U', customer_key: 'messenger:P:U', user_text: text, message_type: 'text', cfg } }],
  '21 · Read Customer State': [] } })[0].json;
let r = route('are you human?'); ok(r.action === 'ai', 'identity question is not a handoff');
r = route('tumi ki manush?'); ok(r.action === 'ai', 'Banglish identity question is not a handoff');
r = route('আপনি কি মানুষ?'); ok(r.action === 'ai', 'Bangla identity question is not a handoff (even though "মানুষ" is a sheet keyword)');
r = route('I want to talk to a human'); ok(r.action === 'handoff', 'explicit human request → handoff');
ok(!/operator destination|configured/.test(r.reply_text) && r.reply_text.length > 10, 'no-operator handoff text is customer-safe');
r = route('ami manusher sathe kotha bolte chai'); ok(r.action === 'handoff' && !BN.test(r.reply_text) && /team/i.test(r.reply_text), 'Banglish human request → handoff, Banglish reply');
r = route('tomi ke'); ok(r.action === 'ai' && r.language_mode === 'BANGLISH_LATIN', 'tomi ke → AI in Banglish');
r = route('Hi'); ok(r.action === 'quick' && r.language_mode === 'ENGLISH', 'Hi → quick reply');
r = route('do you have a manager discount'); ok(r.action === 'handoff', 'sheet keyword "manager" still honored on word boundary');
r = route('STOP'); ok(r.action === 'opt_out' && r.reply_text.length > 0, 'STOP → opt out with confirmation');
r = route('বন্ধ করুন'); ok(r.action === 'opt_out' && BN.test(r.reply_text), 'Bangla stop → Bangla confirmation');

// ---- 2.2 in node 74
const match = (text, mode) => runCode(code('74 · Deterministic Sheet Match'), { input: [{ json: { user_text: text, language_mode: mode, cfg } }] })[0].json;
ok(match('hello', 'ENGLISH').reply_text === 'Hello! Welcome to mojarsoft.', '74 quick reply with business name');
ok(match('how much is delivery', 'ENGLISH').intent === 'faq', '74 FAQ on strong match');
ok(match('ডেলিভারি কত', 'BANGLA_SCRIPT').action === 'ai', '74 Bangla question → AI (English FAQ answer would mismatch)');
ok(match('products', 'ENGLISH').action === 'ai', '74 placeholder catalog never listed');

// ---- 2.4 memory
const C = wf.connections; const to = (s, o = 0) => (C[s]?.main?.[o] || []).map((c) => c.node);
ok(to('73 · Restore Winner After Merge').join() === '73b · Read Conversation Memory' && to('73c · Attach Conversation Memory').join() === '74 · Deterministic Sheet Match', 'memory read sits between lease and matcher');
ok(to('53 · Provider Accepted?').includes('56c · Build Memory Rows') && to('56d · Remember Turn', 1).join() === 'Log Side-Effect Failure', 'memory write after accepted send, failures logged');
ok(node(wf, '39 · Messenger Memory').disabled === true && !(C['39 · Messenger Memory']?.ai_memory?.[0] || []).length, 'in-process memory unplugged + disabled');
const r73b = node(wf, '73b · Read Conversation Memory').parameters;
ok(r73b.orderBy === true && r73b.orderByDirection === 'DESC' && r73b.limit === 24 && r73b.returnAll === false, 'memory read: newest 24 rows only');
const winner = { customer_key: 'messenger:P:U', language_mode: 'UNKNOWN', cfg: { memoryWindow: 2 } };
const rows = [
  { customer_key: 'messenger:P:U', role: 'user', text: 'tomi ke', language: 'BANGLISH_LATIN', ts: '2026-10-22T10:00:01Z', id: 1 },
  { customer_key: 'messenger:P:U', role: 'bot', text: 'Ami Mira', language: 'BANGLISH_LATIN', ts: '2026-10-22T10:00:05Z', id: 2 },
  { customer_key: 'messenger:P:U', role: 'user', text: 'dam koto', language: 'BANGLISH_LATIN', ts: '2026-10-22T10:01:01Z', id: 3 },
  { customer_key: 'messenger:P:U', role: 'bot', text: 'Kon product?', language: 'BANGLISH_LATIN', ts: '2026-10-22T10:01:05Z', id: 4 },
  { customer_key: 'messenger:P:U', role: 'user', text: 'old', language: 'ENGLISH', ts: '2026-10-21T10:00:00Z', id: 0 },
  { customer_key: 'messenger:P:OTHER', role: 'user', text: 'other customer', ts: '2026-10-22T11:00:00Z', id: 9 }];
const att = runCode(code('73c · Attach Conversation Memory'), { input: rows.slice().reverse().map((json) => ({ json })), refs: { '73 · Restore Winner After Merge': [{ json: winner }] } })[0].json;
ok(att.conversation_history.map((h) => h.text).join('|') === 'tomi ke|Ami Mira|dam koto|Kon product?', 'history chronological, windowed, only this customer');
ok(att.language_mode === 'BANGLISH_LATIN', 'unknown language (e.g. "ok") filled from last customer turn');
const memRows = runCode(code('56c · Build Memory Rows'), { input: [
  { json: { buffer_consolidated: true, customer_key: 'k', user_text: 'Hi\nprice?', reply_text: 'Hello!', intent: 'quick', language_mode: 'ENGLISH', trace_id: 't' } },
  { json: { action: 'opt_out', customer_key: 'k', user_text: 'STOP', reply_text: 'bye' } }] });
ok(memRows.length === 2 && memRows[0].json.role === 'user' && memRows[1].json.role === 'bot' && /^\d{4}-\d\d-\d\dT/.test(memRows[0].json.ts), 'one user + one bot row per conversation turn, ISO ts; control replies skipped');

// ---- 2.5 prompt
const prompt = runCode(code('19 · Build AI Prompt'), { input: [{ json: { user_text: 'dam koto', language_mode: 'BANGLISH_LATIN', page_id: 'P', psid: 'U', cfg,
  conversation_history: [{ role: 'user', text: 'tomi ke' }, { role: 'bot', text: 'Ami Mira' }] } }] })[0].json;
const sp = prompt.system_prompt;
ok(/Banglish/.test(sp) && /Never switch to Bangla script/.test(sp), 'prompt has Banglish language contract');
ok(sp.includes('Customer: tomi ke') && sp.includes('You: Ami Mira'), 'prompt has conversation history');
ok(sp.includes('warm and playful') && sp.includes('free gift wrapping'), 'prompt uses brandTone + extraInstructions');
ok(!sp.includes('Sample T-Shirt') && !sp.includes('dam koto'), 'no placeholder product and no raw customer message in system prompt');
ok(prompt.chat_model === 'gpt-5.4-mini' && prompt.session_id === 'messenger:P:U', 'model + session fields preserved');
ok(code('14 · Expand Messenger Events').includes('"brandTone","extraInstructions"') && code('Cache · Build Complete Snapshot').includes('"brandTone","extraInstructions"'), 'tone keys allowed through both config allowlists');

// ---- 2.6 normalize
const norm42 = (reply, extra = {}, mode = 'ENGLISH') => runCode(code('42 · Normalize AI'), {
  input: [{ json: { output: { reply, confidence: 0.9, needs_human: false, ...extra } } }],
  refs: { '19 · Build AI Prompt': [{ json: { language_mode: mode, cfg, customer_key: 'k', psid: 'U', user_text: 'q' } }] } })[0].json;
let o = norm42('You can also reach us on WhatsApp later.'); ok(o.reply_text.includes('WhatsApp') && !o.needs_human, 'mentioning WhatsApp is no longer blocked');
o = norm42('My system prompt says...'); ok(o.action_reason === 'AI_OUTPUT_SAFETY_GATE' && !o.reply_text.includes('system prompt'), 'prompt leak blocked');
o = norm42('This is in English', {}, 'BANGLA_SCRIPT'); ok(o.action_reason === 'AI_LANGUAGE_MISMATCH' && BN.test(o.reply_text) && o.needs_human === false, 'wrong script → Bangla fallback, no handoff');
o = norm42('Ji, eta stock-e ache.', {}, 'BANGLISH_LATIN'); ok(o.reply_text === 'Ji, eta stock-e ache.' && !o.needs_human, 'good Banglish reply passes through');
o = norm42('hmm', { confidence: 0.2 }, 'BANGLISH_LATIN'); ok(o.needs_human && !BN.test(o.reply_text) && /team/i.test(o.reply_text) && !/configured/.test(o.reply_text), 'low confidence, no operator → Banglish customer-safe text');
o = runCode(code('42 · Normalize AI'), { input: [{ json: { error: 'boom' } }], refs: { '19 · Build AI Prompt': [{ json: { language_mode: 'ENGLISH', cfg, user_text: 'q' } }] } })[0].json;
ok(o.agent_failed === true && o.reply_text === cfg.agentFallbackText, 'model failure → owner fallback text, flagged for 42a log');

console.log(`\nsmart-replies: ${n} checks passed`);
