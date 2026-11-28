// Phase 4 tests — media understanding.
import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode, runEach } from './harness.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability } from './reliability.mjs';
import { smartReplies } from './smart-replies.mjs';
import { richUx } from './rich-ux.mjs';
import { media } from './media.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const wf = media(richUx(smartReplies(reliability(portHotfixes(structuredClone(base))))));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;
const C = wf.connections; const to = (s, o = 0) => (C[s]?.main?.[o] || []).map((c) => c.node);

ok(JSON.stringify(media(structuredClone(wf))) === JSON.stringify(wf), 'idempotent');
for (const x of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) new Function('$', '$input', '$execution', '$runIndex', '$json', x.parameters.jsCode);
ok(true, 'all Code nodes compile');

const CDN = 'https://scontent.xx.fbcdn.net/v/t1.15752-9/photo.jpg?oh=abc';
const AUDIO = 'https://cdn.fbsbx.com/v/t59.3654-21/audioclip.mp4?_nc_cat=1';
const cfg = { messengerOn: true, botOn: true, escalationOn: true, quickRepliesOn: true, typingIndicatorOn: true, messengerGraphApiVersion: 'v26.0',
  visionModel: 'gpt-5.4-mini', businessName: 'mojarsoft', botName: 'Mira', products: [], knowledge: [{ question: 'Do you deliver?', keywords: 'delivery|delivery charge', active: 'True', answer: 'Yes. Inside Dhaka 70 BDT.' }] };

// ---- parser keeps attachments, marks reactions
const parse14 = (event) => runCode(code('14 · Expand Messenger Events'), { refs: {
  '01 · Messenger Webhook': [{ json: { body: { object: 'page', entry: [{ id: 'PAGE', time: Date.now(), messaging: [event] }] } } }],
  '13a · Read Messenger Config': Object.entries({ messengerPageId: 'PAGE', messengerOn: 'TRUE', botOn: 'TRUE', messengerGraphApiVersion: 'v26.0' }).map(([key, value]) => ({ json: { key, value } })),
  '13b · Read Messenger Quick Replies': [], '13c · Read Messenger Knowledge': [], '13d · Read Messenger Products': [], '13 · Read Messenger Override': [],
  '13s · Read Complete Messenger Snapshot': [{ json: { key: '__messengerSnapshotV1', value: JSON.stringify({ synced_at: new Date().toISOString() }) } }] } })[0].json;
const ev = (message) => ({ sender: { id: 'USER' }, recipient: { id: 'PAGE' }, timestamp: Date.now(), message: { mid: 'm_' + Math.random(), ...message } });
let e = parse14(ev({ attachments: [{ type: 'image', payload: { url: CDN } }, { type: 'image', payload: { url: 'http://insecure.example/x.jpg' } }] }));
ok(e.message_type === 'attachment' && e.attachments.length === 2 && e.attachments[0].url === CDN && e.attachments[1].url === '', 'photo attachments kept; non-https URL dropped');
e = parse14(ev({ attachments: [{ type: 'image', payload: { url: CDN, sticker_id: 369239263222822 } }] }));
ok(e.attachments[0].sticker_id === '369239263222822', 'like sticker id kept');
e = parse14({ sender: { id: 'USER' }, recipient: { id: 'PAGE' }, timestamp: Date.now(), reaction: { mid: 'm_bot', action: 'react', reaction: 'love', emoji: '❤️' } });
ok(e.is_reaction === true, 'reaction event flagged');

// ---- router
const route = (extra) => runCode(code('22 · Route Customer Action'), { refs: {
  '99 · Restore New Messenger Event': [{ json: { channel: 'messenger', page_id: 'P', psid: 'U', customer_key: 'messenger:P:U', user_text: '', cfg, ...extra } }],
  '21 · Read Customer State': [] } })[0].json;
ok(route({ message_type: 'attachment', attachments: [{ type: 'image', url: CDN }] }).action === 'media', 'attachment → media lane');
ok(route({ is_reaction: true, message_type: 'unsupported' }).action === 'ignored', 'reaction → silently ignored (no "text only" reply)');
ok(route({ message_type: 'attachment', attachments: [{ type: 'audio', url: AUDIO }] }).action === 'media', 'voice → media lane');
const st = runCode(code('22 · Route Customer Action'), { refs: { '99 · Restore New Messenger Event': [{ json: { channel: 'messenger', page_id: 'P', psid: 'U', customer_key: 'messenger:P:U', user_text: '', message_type: 'attachment', attachments: [{ type: 'image', url: CDN }], cfg } }],
  '21 · Read Customer State': [{ json: { wa_id: 'messenger:P:U', opt_out: true } }] } })[0].json;
ok(st.action === 'suppressed', 'opted-out customer sending a photo stays suppressed');
const rules = node(wf, '22b · Route Customer Action').parameters.rules.values; const mi = rules.findIndex((r) => r.outputKey === 'media');
ok(mi === rules.length - 1 && to('22b · Route Customer Action', mi).join() === 'M1 · Plan Media', 'router media output → M1');
ok(!to('22b · Route Customer Action', rules.length).length, 'fallback (ignored) output unconnected → silent');

// ---- M1 plan
const plan = (atts, extraCfg = {}) => runCode(code('M1 · Plan Media'), { input: [{ json: { cfg: { ...cfg, ...extraCfg }, attachments: atts, page_id: 'P', psid: 'U' } }] })[0].json;
ok(plan([{ type: 'image', url: CDN }, { type: 'image', url: CDN }]).media_kind === 'image' && plan([{ type: 'image', url: CDN }, { type: 'image', url: CDN }]).image_count === 2, 'photos → vision');
ok(plan([{ type: 'audio', url: AUDIO }]).media_kind === 'audio', 'voice → transcription');
ok(plan([{ type: 'image', url: 'https://evil.example.com/x.jpg' }]).media_kind === 'other', 'non-Facebook URL is never downloaded');
ok(/👍 like/.test(plan([{ type: 'image', url: CDN, sticker_id: '369239263222822' }]).media_note), 'like sticker → like note (not vision)');
ok(/sticker/.test(plan([{ type: 'sticker', sticker_id: '123' }]).media_note), 'other sticker → sticker note');
ok(/video/.test(plan([{ type: 'video', url: CDN }]).media_note) && /file/.test(plan([{ type: 'file', url: CDN }]).media_note), 'video / file → honest notes');
ok(plan([{ type: 'image', url: CDN }], { mediaUnderstandingOn: 'FALSE' }).media_kind === 'other', 'mediaUnderstandingOn=FALSE → no vision/transcription');

// ---- M5 / M8 / M9 (per item, restore from M1)
const src = { channel: 'messenger', customer_key: 'messenger:P:U', cfg, language_mode: 'UNKNOWN', image_count: 2, media_kind: 'image', action: 'media', event_timestamp: '1', psid: 'U' };
const vision = [{ id: 'msg', type: 'message', content: [{ type: 'output_text', text: 'A black Havit H2002D gaming headset with RGB lights.' }] }];
let m = runEach(code('M5 · Photo To Text'), { items: [{ json: vision }], refs: { 'M1 · Plan Media': [{ json: src }] } })[0].json;
ok(m.action === 'ai' && /Havit H2002D/.test(m.user_text) && /\+1 more photo\)/.test(m.user_text) && m.customer_key === 'messenger:P:U', 'photo → description text, context restored');
m = runEach(code('M5 · Photo To Text'), { items: [{ json: { error: 'download failed' } }], refs: { 'M1 · Plan Media': [{ json: src }] } })[0].json;
ok(m.media_failed === true && /could not be viewed/.test(m.user_text), 'download/vision failure → ask to describe');
m = runEach(code('M8 · Voice To Text'), { items: [{ json: { text: 'আমি একটি গেমিং হেডসেট কিনতে চাই। দাম কত?' } }], refs: { 'M1 · Plan Media': [{ json: { ...src, media_kind: 'audio' } }] } })[0].json;
ok(m.user_text.startsWith('আমি') && m.voice_note === true && m.language_mode === 'BANGLA_SCRIPT', 'Bangla voice → Bangla text, language detected from transcript');
m = runEach(code('M8 · Voice To Text'), { items: [{ json: { text: 'delivery charge koto vai' } }], refs: { 'M1 · Plan Media': [{ json: { ...src, media_kind: 'audio' } }] } })[0].json;
ok(m.language_mode === 'BANGLISH_LATIN', 'Banglish voice transcript detected');
m = runEach(code('M8 · Voice To Text'), { items: [{ json: { error: 'x' } }], refs: { 'M1 · Plan Media': [{ json: { ...src, media_kind: 'audio' } }] } })[0].json;
ok(m.media_failed === true && /could not be understood/.test(m.user_text), 'transcription failure → ask to type');
m = runEach(code('M9 · Media Note To Text'), { items: [{ json: {} }], refs: { 'M1 · Plan Media': [{ json: { ...src, media_kind: 'other', media_note: '[Customer sent a 👍 like]' } }] } })[0].json;
ok(m.action === 'ai' && m.user_text === '[Customer sent a 👍 like]', 'like → AI with context');

// ---- downstream behaviour
const prepared = runCode(code('66 · Prepare Messenger Buffer'), { input: [{ json: { ...m, event_key: 'k', trace_id: 't', page_id: 'P', psid: 'U', user_text: '[Customer sent a photo. What the photo shows: delivery box]', media_kind: 'image', voice_note: false } }] });
ok(prepared.length === 1 && JSON.parse(prepared[0].json.buffer_content_json).media_kind === 'image', 'media turn enters the buffer with media_kind');
const det = runCode(code('74 · Deterministic Sheet Match'), { input: [{ json: { user_text: '[Customer sent a photo. What the photo shows: a delivery box]', media_kind: 'image', language_mode: 'ENGLISH', cfg } }] })[0].json;
ok(det.action === 'ai', 'photo description never triggers a canned FAQ (e.g. "delivery")');
const det2 = runCode(code('74 · Deterministic Sheet Match'), { input: [{ json: { user_text: 'how much is delivery', media_kind: 'audio', language_mode: 'ENGLISH', cfg } }] })[0].json;
ok(det2.intent === 'faq', 'voice transcript can still get a fast FAQ answer');
const sp = runCode(code('19 · Build AI Prompt'), { input: [{ json: { language_mode: 'BANGLA_SCRIPT', cfg, page_id: 'P', psid: 'U', voice_note: true } }] })[0].json.system_prompt;
ok(/square brackets/.test(sp) && /voice note/.test(sp), 'prompt explains media notes and voice notes');

// ---- wiring
ok(to('M2 · Media Kind?', 0).join() === 'M3 · Download Photo' && to('M2 · Media Kind?', 1).join() === 'M6 · Download Voice' && to('M2 · Media Kind?', 2).join() === 'M9 · Media Note To Text', 'media kinds routed');
ok(to('M3 · Download Photo', 1).join() === 'M5 · Photo To Text' && to('M4 · Describe Photo', 1).join() === 'M5 · Photo To Text', 'photo failures still produce a reply');
ok(to('M6 · Download Voice', 1).join() === 'M8 · Voice To Text' && to('M7 · Transcribe Voice', 1).join() === 'M8 · Voice To Text', 'voice failures still produce a reply');
ok(['M5 · Photo To Text', 'M8 · Voice To Text', 'M9 · Media Note To Text'].every((x) => to(x).join() === '66 · Prepare Messenger Buffer'), 'all media turns join the normal buffer → lease → AI path');
ok(node(wf, 'M4 · Describe Photo').parameters.inputType === 'base64' && node(wf, 'M7 · Transcribe Voice').parameters.operation === 'transcribe', 'proven OpenAI configs (probe 2026-10-22)');
ok(node(wf, 'M1b · Media Typing On?').position[1] < node(wf, 'M2 · Media Kind?').position[1], 'typing shown before slow media work');

console.log(`\nmedia: ${n} checks passed`);
