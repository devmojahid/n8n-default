// Phase 3 tests — rich UX.
import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode } from './harness.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability } from './reliability.mjs';
import { smartReplies } from './smart-replies.mjs';
import { richUx } from './rich-ux.mjs';
import { LANGUAGE, MATCH } from './snippets.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const wf = richUx(smartReplies(reliability(portHotfixes(structuredClone(base)))));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;
const C = wf.connections; const to = (s, o = 0) => (C[s]?.main?.[o] || []).map((c) => c.node);
const BN = /[ঀ-৿]/u;
const S = new Function(`${LANGUAGE}\n${MATCH}\nreturn {defaultChips, isListRequest, firstImage};`)();

ok(JSON.stringify(richUx(structuredClone(wf))) === JSON.stringify(wf), 'idempotent');
for (const x of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) new Function('$', '$input', '$execution', '$runIndex', x.parameters.jsCode);
ok(true, 'all Code nodes compile');

// 3.1 chips
for (const m of ['ENGLISH', 'BANGLA_SCRIPT', 'BANGLISH_LATIN']) {
  const chips = S.defaultChips(m); ok(chips.length === 4 && chips.every((c) => c.content_type === 'text' && [...c.title].length <= 20 && c.payload.startsWith('CHIP:')), `chips valid (${m})`);
}
const PRODUCTS = [
  { id: 'P001', name: 'Sample T-Shirt (Red)', price: 450, currency: 'BDT', stock: 25, active: 'True', image_urls: 'https://example.com/red.jpg' },
  { id: 'P010', name: 'Havit H2002D Gaming Headset', price: 2450, currency: 'BDT', stock: 5, active: 'True', image_urls: 'https://cdn.mojarsoft.com/h.jpg' },
  { id: 'P011', name: 'Fantech WG11 Wireless Gaming Mouse', price: 1250, currency: 'BDT', stock: 0, active: 'True', image_urls: 'https://cdn.mojarsoft.com/m.jpg|https://cdn.mojarsoft.com/m2.jpg' },
  { id: 'P012', name: 'Hoco Cable', price: 450, currency: 'BDT', active: 'True', image_urls: '' }];
const cfg = { messengerOn: true, botOn: true, escalationOn: true, quickRepliesOn: true, typingIndicatorOn: true, markReadOn: true,
  messengerGraphApiVersion: 'v26.0', messengerAdminPsid: '', businessName: 'mojarsoft', botName: 'Mira', confidenceThreshold: 0.5,
  handoffKeywords: 'talk to a human,real person,manager', minReplyDelaySeconds: 2, maxReplyDelaySeconds: 6, maxReplyChars: 900,
  quickReplies: [{ id: 1, trigger_phrases: 'hi|hello|hey', match_type: 'exact', language: 'en', active: true, reply_text: 'Hello! Welcome to {businessName}.' }],
  knowledge: [{ question: 'Do you deliver?', keywords: 'delivery|shipping|delivery charge', active: 'True', answer: 'Yes. Inside Dhaka 70 BDT.' },
    { question: 'How can I pay?', keywords: 'payment|pay|cod', active: 'True', answer: 'bKash, Nagad, COD.' }],
  products: PRODUCTS };
ok(S.firstImage(PRODUCTS[2]) === 'https://cdn.mojarsoft.com/m.jpg' && S.firstImage(PRODUCTS[3]) === '', 'firstImage picks first https URL');
ok(S.isListRequest('🛍️ Products') && S.isListRequest('ki ki product ache') && !S.isListRequest('I ordered 2 items last week and they never arrived, where are my items'), 'list requests only for short browse messages');

// chip titles route correctly (as text, like Messenger delivers a tapped chip)
const route = (text, extra = {}) => runCode(code('22 · Route Customer Action'), { refs: {
  '99 · Restore New Messenger Event': [{ json: { channel: 'messenger', page_id: 'P', psid: 'U', customer_key: 'messenger:P:U', user_text: text, message_type: 'text', cfg, ...extra } }],
  '21 · Read Customer State': [] } })[0].json;
for (const m of ['ENGLISH', 'BANGLA_SCRIPT', 'BANGLISH_LATIN', 'HINDI_SCRIPT']) {
  const human = S.defaultChips(m).find((c) => c.title.startsWith('👤')).title;
  ok(route(human).action === 'handoff', `"${human}" chip → handoff`);
}
const match = (text, mode) => runCode(code('74 · Deterministic Sheet Match'), { input: [{ json: { user_text: text, language_mode: mode, cfg } }] })[0].json;
let m = match('🛍️ Products', 'ENGLISH'); ok(m.intent === 'product_list' && m.product_cards.join() === 'P010,P011', 'Products chip → cards for real products with images only');
m = match('🚚 Delivery', 'ENGLISH'); ok(m.intent === 'faq', 'Delivery chip → delivery FAQ');
m = match('💳 Payment', 'ENGLISH'); ok(m.intent === 'faq' && /bKash/.test(m.reply_text), 'Payment chip → payment FAQ');
m = match('🛍️ প্রোডাক্ট', 'BANGLA_SCRIPT'); ok(m.intent === 'product_list' && BN.test(m.reply_text), 'Bangla Products chip → Bangla intro + cards');
m = match('hello', 'ENGLISH'); ok(m.intent === 'quick' && m.quick_replies.length === 4, 'greeting gets default chips');
m = runCode(code('74 · Deterministic Sheet Match'), { input: [{ json: { user_text: 'hello', language_mode: 'ENGLISH', cfg: { ...cfg, suggestionChipsOn: 'FALSE' } } }] })[0].json;
ok(m.quick_replies === null, 'suggestionChipsOn=FALSE disables default chips');
m = runCode(code('74 · Deterministic Sheet Match'), { input: [{ json: { user_text: 'products', language_mode: 'ENGLISH', cfg: { ...cfg, products: [PRODUCTS[0]] } } }] })[0].json;
ok(m.action === 'ai' && !m.product_cards.length, 'only placeholder products → AI answers from businessInfo, no cards');

// 3.2 postbacks
const parse14 = (event) => runCode(code('14 · Expand Messenger Events'), { refs: {
  '01 · Messenger Webhook': [{ json: { body: { object: 'page', entry: [{ id: 'PAGE', time: Date.now(), messaging: [event] }] } } }],
  '13a · Read Messenger Config': Object.entries({ messengerPageId: 'PAGE', messengerOn: 'TRUE', botOn: 'TRUE', messengerGraphApiVersion: 'v26.0' }).map(([key, value]) => ({ json: { key, value } })),
  '13b · Read Messenger Quick Replies': [], '13c · Read Messenger Knowledge': [], '13d · Read Messenger Products': PRODUCTS.map((json) => ({ json })), '13 · Read Messenger Override': [],
  '13s · Read Complete Messenger Snapshot': [{ json: { key: '__messengerSnapshotV1', value: JSON.stringify({ synced_at: new Date().toISOString() }) } }] } })[0].json;
const pb = (payload, title) => ({ sender: { id: 'USER' }, recipient: { id: 'PAGE' }, timestamp: Date.now(), postback: { mid: 'm_pb_' + payload, title, payload } });
let e = parse14(pb('ORDER:P010', '🛒 Order')); ok(e.event_kind === 'customer_message' && e.user_text === 'I want to order Havit H2002D Gaming Headset' && e.synthetic_text === true, 'Order button → order request with product name');
e = parse14(pb('DETAILS:P011', 'ℹ️ Details')); ok(e.user_text === 'Tell me more about Fantech WG11 Wireless Gaming Mouse', 'Details button → details request');
e = parse14(pb('GET_STARTED', 'Get Started')); ok(e.user_text === 'Hi' && e.synthetic_text === true, 'Get Started → greeting');
e = parse14(pb('ICE:DELIVERY', 'ডেলিভারি চার্জ কত?')); ok(e.user_text === 'ডেলিভারি চার্জ কত?' && e.synthetic_text === false, 'ice breaker uses its (localized) question text');
ok(route('I want to order Havit H2002D Gaming Headset', { synthetic_text: true }).language_mode === 'UNKNOWN', 'synthetic text does not decide language (history does)');

// 3.4 AI suggestions + cards
const norm42 = (output, mode = 'ENGLISH') => runCode(code('42 · Normalize AI'), { input: [{ json: { output } }],
  refs: { '19 · Build AI Prompt': [{ json: { language_mode: mode, cfg, customer_key: 'k', psid: 'U', user_text: 'q' } }] } })[0].json;
let o = norm42({ reply: 'We have headsets and mice.', confidence: 0.9, needs_human: false, suggestions: ['See headsets', 'Delivery?', 'x'.repeat(25)], show_products: ['P010', 'P001', 'P012', 'P999', 'P010'] });
ok(o.quick_replies.map((c) => c.title).join('|') === 'See headsets|Delivery?', 'AI suggestions → chips (too long dropped)');
ok(o.product_cards.join() === 'P010', 'AI cards validated: real + has image + exists, deduped');
o = norm42({ reply: 'hmm', confidence: 0.1, suggestions: ['a'], show_products: ['P010'] }); ok(o.quick_replies === null && !o.product_cards.length, 'no chips/cards on handoff/fallback replies');
const sp = runCode(code('19 · Build AI Prompt'), { input: [{ json: { language_mode: 'ENGLISH', cfg, page_id: 'P', psid: 'U' } }] })[0].json.system_prompt;
ok(/suggestions \(0-3/.test(sp) && /picture cards/.test(sp), 'prompt explains suggestions + show_products');
ok(JSON.parse(node(wf, '40 · Structured Output').parameters.inputSchema).properties.show_products.type === 'array', 'schema has show_products + suggestions');

// 3.5 envelope + extra sends
const env = (j) => runCode(code('25 · Build Send Envelope'), { input: [{ json: { channel: 'messenger', page_id: 'PAGE', psid: 'USER', cfg, event_timestamp: String(Date.now()), reply_text: 'Here you go', ...j } }] })[0].json;
let v = env({ product_cards: ['P010', 'P011', 'P001'], language_mode: 'BANGLISH_LATIN' });
const cards = JSON.parse(v.cards_payload_json).message.attachment.payload;
ok(cards.template_type === 'generic' && cards.elements.length === 2, 'generic template with real products only');
ok(cards.elements[0].buttons.length === 2 && cards.elements[0].buttons[0].payload === 'ORDER:P010' && cards.elements.every((x) => x.buttons.every((b) => [...b.title].length <= 20)), 'Order/Details postbacks, titles ≤ 20');
ok(/2450 BDT/.test(cards.elements[0].subtitle) && /Stock-e ache/.test(cards.elements[0].subtitle) && /nei/.test(cards.elements[1].subtitle), 'subtitle: price + Banglish stock');
ok(v.send_allowed === true && JSON.parse(v.payload_json).message.text === 'Here you go', 'main text message unchanged');
ok(env({ user_text: 'thanks vai', mid: 'm_123' }).react_to_mid === 'm_123', 'thanks → react target');
ok(env({ user_text: 'ধন্যবাদ', mid: 'm_1' }).react_to_mid === 'm_1' && env({ user_text: 'thanks, and what is the delivery charge?', mid: 'm_2' }).react_to_mid === '', 'Bangla thanks reacts; a question with thanks does not');
ok(to('53 · Provider Accepted?').includes('50b · Has Product Cards?') && to('50b · Has Product Cards?').join() === '50c · Send Product Cards' && to('50c · Send Product Cards', 1).join() === 'Log Side-Effect Failure', 'cards sent after accepted reply; failures logged');
ok(to('50d · React To Thanks?').join() === '50e · React 👍' && to('50e · React 👍', 1).join() === 'Log Side-Effect Failure', 'reaction best-effort, failures logged');
const s50 = node(wf, '50 · Send Messenger Reply'); const s50c = node(wf, '50c · Send Product Cards');
ok(JSON.stringify(s50c.credentials) === JSON.stringify(s50.credentials) && s50c.parameters.genericAuthType === s50.parameters.genericAuthType, 'extra sends use the same Page credential');

// 3.6 typing
ok(to('73c · Attach Conversation Memory').includes('73d · Early Typing?') && to('73d · Early Typing?').join() === '73e · Early Typing On', 'early typing branch wired');
ok(node(wf, '73d · Early Typing?').position[1] < node(wf, '74 · Deterministic Sheet Match').position[1], 'early typing branch sits above main branch (runs first in v1 order)');
ok(to('44 · Human Delay').join() === '94b · Restore Messenger Send Context' && node(wf, '94 · Messenger Typing Off').disabled === true, 'no typing_off right before the reply');
ok(/typing_on/.test(node(wf, '73e · Early Typing On').parameters.jsonBody) && /graph\.facebook\.com/.test(node(wf, '73e · Early Typing On').parameters.url), 'early typing request built from config (no provider_url yet)');

console.log(`\nrich-ux: ${n} checks passed`);
