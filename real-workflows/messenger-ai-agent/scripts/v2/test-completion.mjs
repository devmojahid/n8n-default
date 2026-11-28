// Phase 8 tests — completion against the initial plan (Config-driven features, Hindi, photos, Customers control, retention).
import assert from 'node:assert/strict';
import { load, node, hasNode } from '../lib/wf.mjs';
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
import { runtimeFixes } from './runtime-fixes.mjs';
import { completion, NEW_CONFIG_KEYS, OWNER_TEXT_KEY } from './completion.mjs';

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const STEPS = [portHotfixes, reliability, smartReplies, richUx, media, handoffAdmin, business, acceptanceFixes, auditFixes, qualityFixes, runtimeFixes, completion];
const wf = STEPS.reduce((w, s) => s(w), structuredClone(base));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;
const C = wf.connections; const to = (s, o = 0) => (C[s]?.main?.[o] || []).map((c) => c.node);

ok(JSON.stringify(completion(structuredClone(wf))) === JSON.stringify(wf), 'completion is idempotent');
for (const x of wf.nodes.filter((x) => x.type === 'n8n-nodes-base.code')) new Function('$', '$input', '$execution', '$runIndex', '$json', '$workflow', x.parameters.jsCode);
ok(true, 'all Code nodes compile');
const walk = function* (o) { if (o && typeof o === 'object') for (const v of Object.values(o)) yield* walk(v); else if (typeof o === 'string' && o.startsWith('=')) yield o; };
const broken = [];
for (const x of wf.nodes.filter((x) => !x.type.endsWith('.code'))) for (const s of walk(x.parameters)) for (const m of s.matchAll(/\{\{(.*?)\}\}/gs)) if (m[1].split('{').length !== m[1].split('}').length) broken.push(x.name);
ok(broken.length === 0, 'no expression contains a premature "}}" ' + broken.join(','));
const names = new Set(wf.nodes.map((x) => x.name));
const dangling = Object.entries(C).flatMap(([s, t]) => [s, ...Object.values(t).flat(2).filter(Boolean).map((c) => c.node)]).filter((x) => !names.has(x));
ok(dangling.length === 0 && !hasNode(wf, '39 · Messenger Memory'), 'dead node 39 removed, no dangling connections');

// ---- 1. allowlists: new keys + per-language owner wording survive the cache and the live turn
const rows = [...NEW_CONFIG_KEYS.map((key) => ({ key, value: 'x' })), { key: 'text_handoffAck_bn', value: 'আমাদের টিম আসছে' }, { key: 'chips_en', value: 'A|B' },
  { key: 'text_secret_en', value: 'no' }, { key: 'apiKey', value: 'no' }, { key: 'botOn', value: 'TRUE' }];
const snap = JSON.parse(runCode(code('Cache · Build Complete Snapshot'), { refs: { 'Cache · Read Config': rows.map((json) => ({ json })), 'Cache · Read Quick_Replies': [{ json: {} }],
  'Cache · Read Knowledge': [{ json: {} }], 'Cache · Read Products': [{ json: {} }] } })[0].json.value);
const keys = snap.config.map((r) => r.key);
ok(NEW_CONFIG_KEYS.every((k) => keys.includes(k)) && keys.includes('text_handoffAck_bn') && keys.includes('chips_en'), 'snapshot carries new keys + owner wording');
ok(!keys.includes('apiKey') && !keys.includes('text_secret_en'), 'secret-looking keys still blocked');
ok(OWNER_TEXT_KEY.test('text_followup_hi') && !OWNER_TEXT_KEY.test('text_x_fr'), 'owner wording key pattern');
ok(/OWNER_TEXT_KEY\.test\(key\)/.test(code('14 · Expand Messenger Events')) && NEW_CONFIG_KEYS.every((k) => code('14 · Expand Messenger Events').includes('"' + k + '"')), 'live turn reads the same keys');

// ---- 2. prompt: Hindi, time zone, photos
const prompt = (j) => runCode(code('19 · Build AI Prompt'), { input: [{ json: { page_id: 'P', psid: 'U', customer_key: 'k', ...j } }] })[0].json.system_prompt;
const prods = [{ id: 'H1', name: 'Havit H2002D', price: 2450, currency: 'BDT', active: true, image_urls: 'https://cdn.shop.test/a.jpg | https://cdn.shop.test/b.jpg' }];
let sp = prompt({ language_mode: 'HINDI_SCRIPT', cfg: { timezone: 'Asia/Kolkata', products: prods } });
ok(/Reply in Hindi \(Devanagari script\)/.test(sp) && /Current local date\/time \(Asia\/Kolkata\)/.test(sp), 'Hindi contract + owner time zone');
ok(/send_images_of/.test(sp) && /PRODUCT PHOTOS/.test(sp), 'AI can send product photos');
sp = prompt({ language_mode: 'ENGLISH', cfg: { timezone: 'Mars/Base', products: prods, productImagesOn: 'FALSE' } });
ok(/\(Asia\/Dhaka\)/.test(sp) && !/PRODUCT PHOTOS/.test(sp) && /send_images_of \(always empty\)/.test(sp), 'bad time zone falls back; photos off by Config');
ok(JSON.parse(node(wf, '40 · Structured Output').parameters.inputSchema).properties.send_images_of.type === 'string', 'schema has send_images_of');

// ---- 3. normalizer
const cfg = { escalationOn: true, messengerAdminPsid: 'OWNER', messengerOn: true, messengerGraphApiVersion: 'v26.0', confidenceThreshold: 0.5, products: prods };
const norm42 = (output, extra = {}) => runCode(code('42 · Normalize AI'), { input: [{ json: { output } }], refs: { '19 · Build AI Prompt': [{ json: { language_mode: 'ENGLISH', cfg: { ...cfg, ...extra }, customer_key: 'k', psid: 'U' } }] } })[0].json;
ok(norm42({ reply: 'It costs 2450 BDT.', confidence: 0.2, needs_human: false }).needs_human === false, 'default: low confidence alone never hands off');
ok(norm42({ reply: 'It costs 2450 BDT.', confidence: 0.2, needs_human: false }, { handoffOnLowConfidence: 'TRUE' }).needs_human === true, 'handoffOnLowConfidence=TRUE hands off low-confidence answers');
let o = norm42({ reply: 'Sending the photos now.', confidence: 0.9, needs_human: false, send_images_of: 'H1' });
ok(o.product_images.length === 2 && o.product_images[0] === 'https://cdn.shop.test/a.jpg', 'AI photo request → validated image urls');
ok(norm42({ reply: 'ok', confidence: 0.9, needs_human: false, send_images_of: 'NOPE' }).product_images.length === 0, 'unknown product id → no photos');

// ---- 4. deterministic matcher
const run74 = (j, c = {}) => runCode(code('74 · Deterministic Sheet Match'), { input: [{ json: { ...j, cfg: { quickRepliesOn: true, products: prods, ...c } } }] })[0].json;
o = run74({ user_text: 'havit h2002d er chobi den', language_mode: 'BANGLISH_LATIN' });
ok(o.intent === 'product' && o.product_images.length === 2, 'product + "chobi" → photos with the deterministic answer');
ok(run74({ user_text: 'havit h2002d price', language_mode: 'ENGLISH' }).product_images.length === 0, 'no photo request → no photos');
ok(run74({ user_text: 'havit h2002d photo', language_mode: 'ENGLISH' }, { productImagesOn: false }).product_images.length === 0, 'productImagesOn=FALSE respected');
o = run74({ user_text: '[voice]', language_mode: 'BANGLA_SCRIPT', media_fixed_key: 'transcribeFail', media_kind: 'audio' });
ok(o.deterministic_reply && o.intent === 'media_fallback' && /ভয়েস/.test(o.reply_text), 'unclear voice note → fixed Bangla reply, no AI call');
o = run74({ user_text: '[photo]', language_mode: 'ENGLISH', media_fixed_key: 'unsupported', media_kind: 'image' }, { unsupportedMediaText: 'Please type your question 🙏' });
ok(o.reply_text === 'Please type your question 🙏', 'media off → owner unsupportedMediaText');
o = run74({ user_text: '[photo]\nprice?', language_mode: 'ENGLISH', media_fixed_key: 'unsupported', media_kind: 'image', buffer_count: 2 });
ok(o.intent !== 'media_fallback', 'burst with text still goes to normal handling');
o = run74({ user_text: 'hi', language_mode: 'ENGLISH' }, { quickReplies: [{ active: true, trigger_phrases: 'hi', reply_text: 'Hello!', language: 'en' }], chips_en: 'Price list|Delivery' });
ok(o.reply_text === 'Hello!' && o.quick_replies.map((q) => q.title).join() === 'Price list,Delivery', 'owner chips_en replace the default chips');

// ---- 5. media lane
const m1 = (atts, c = {}) => runCode(code('M1 · Plan Media'), { input: [{ json: { attachments: atts, cfg: c } }] })[0].json;
ok(m1([{ type: 'image', url: 'https://scontent.xx.fbcdn.net/a.jpg' }], { mediaUnderstandingOn: 'FALSE' }).media_fixed_key === 'unsupported', 'media off → fixed unsupported text');
ok(m1([{ type: 'image', url: 'https://scontent.xx.fbcdn.net/a.jpg' }]).media_fixed_key === '' && m1([{ type: 'image', sticker_id: 1 }], { mediaUnderstandingOn: 'FALSE' }).media_fixed_key === '', 'media on / sticker → no fixed text');
ok(/media_fixed_key:j\.media_fixed_key/.test(code('66 · Prepare Messenger Buffer')) && /media_fixed_key:'transcribeFail'/.test(code('M8 · Voice To Text')), 'fixed key carried through the burst buffer');
const m7 = node(wf, 'M7 · Transcribe Voice');
const fields = Object.fromEntries(m7.parameters.bodyParameters.parameters.map((p) => [p.name, p]));
ok(m7.type === 'n8n-nodes-base.httpRequest' && m7.parameters.nodeCredentialType === 'openAiApi' && m7.credentials.openAiApi.id === '8hpfrNbT6MvdLawl' && m7.onError === 'continueErrorOutput', 'voice → OpenAI REST with the stored credential');
ok(fields.file.parameterType === 'formBinaryData' && fields.file.inputDataFieldName === 'data' && /gpt-4o-transcribe/.test(fields.model.value) && !fields.language, 'gpt-4o-transcribe, binary file, no language code');
ok(to('M7 · Transcribe Voice', 0).join() === 'M8 · Voice To Text' && to('M7 · Transcribe Voice', 1).join() === 'M8 · Voice To Text', 'M7 wiring kept');
ok(/visionPrompt/.test(node(wf, 'M4 · Describe Photo').parameters.text) && !/electronics accessories/.test(node(wf, 'M4 · Describe Photo').parameters.text), 'vision prompt is Config-driven, no hard-coded industry');

// ---- 6. product photos send
const env = (j) => runCode(code('25 · Build Send Envelope'), { input: [{ json: { channel: 'messenger', page_id: 'P', psid: 'U', reply_text: 'Here you go.', event_timestamp: String(Date.now()),
  cfg: { messengerOn: true, botOn: true, messengerGraphApiVersion: 'v26.0' }, ...j } }] })[0].json;
let e = env({ product_images: ['https://cdn.shop.test/a.jpg'] });
let p = JSON.parse(e.images_payload_json);
ok(e.has_product_images && p.message.attachment.type === 'image' && p.message.attachment.payload.url === 'https://cdn.shop.test/a.jpg' && /^bot:/.test(p.message.metadata), 'one photo → image attachment tagged as bot');
p = JSON.parse(env({ product_images: ['https://cdn.shop.test/a.jpg', 'https://cdn.shop.test/b.jpg', 'http://insecure.test/c.jpg'] }).images_payload_json);
ok(p.message.attachments.length === 2 && p.message.attachments.every((a) => a.type === 'image'), 'several photos → one message, https only');
ok(env({}).has_product_images === false && env({ product_images: ['https://a.test/x.jpg'], cfg: { messengerOn: false, botOn: true, messengerGraphApiVersion: 'v26.0' } }).has_product_images === false, 'no photos when none / when sending is blocked');
ok(to('53 · Provider Accepted?').includes('50f · Has Product Photos?') && to('50f · Has Product Photos?').join() === '50g · Send Product Photos' && to('50g · Send Product Photos', 1).join() === 'Log Side-Effect Failure', 'photos sent after an accepted reply; failures logged');
ok(node(wf, '50g · Send Product Photos').parameters.jsonBody === '={{ $json.images_payload_json }}', '50g sends the photo payload');

// ---- 7. Customers tab control
const ctl = (sheet, held, cfgRows = []) => runCode(code('C3 · Plan Customer AI Switches'), { refs: { 'Cache · Read Config': cfgRows.map((json) => ({ json })),
  'C1 · Read Customers Tab': sheet.map((json) => ({ json })), 'C2 · Read Sheet-Paused State': held.map((json) => ({ json })) } }).map((i) => i.json);
const A = 'messenger:1126406087214015:111', B = 'messenger:1126406087214015:222';
let plan = ctl([{ wa_id: A, ai_enabled: 'FALSE', opt_out: 'FALSE' }, { wa_id: B, ai_enabled: 'TRUE' }], []);
ok(plan.length === 1 && plan[0].c_wa_id === A && plan[0].c_ai_enabled === false && plan[0].c_pause_reason === 'owner_sheet', 'owner sets FALSE → AI paused for that customer');
plan = ctl([{ wa_id: A, ai_enabled: 'FALSE' }], [{ wa_id: A, pause_reason: 'owner_sheet', ai_enabled: false }]);
ok(plan.length === 0, 'already paused → no write (no churn every 5 minutes)');
plan = ctl([{ wa_id: A, ai_enabled: 'TRUE' }], [{ wa_id: A, pause_reason: 'owner_sheet', ai_enabled: false }]);
ok(plan.length === 1 && plan[0].c_ai_enabled === true && plan[0].c_pause_reason === '', 'owner sets TRUE → AI resumed');
ok(ctl([{ wa_id: A, ai_enabled: false, opt_out: true }], []).length === 0, 'opted-out rows (old sync wrote FALSE) are not owner pauses');
ok(ctl([{ error: 'quota' }], [{ wa_id: A, pause_reason: 'owner_sheet' }]).length === 0, 'unreadable sheet → change nothing');
ok(ctl([{ wa_id: A, ai_enabled: 'FALSE' }], [], [{ key: 'customerSheetControlOn', value: 'FALSE' }]).length === 0, 'customerSheetControlOn=FALSE disables the lane');
ok(ctl([{ wa_id: '8801712345678', ai_enabled: 'FALSE' }], [{ wa_id: '8801700000000', pause_reason: 'owner_sheet' }]).length === 0, 'WhatsApp rows in the shared state table are never touched');
ok(to('Cache · Publish Complete Snapshot').join() === 'C1 · Read Customers Tab' && to('C3 · Plan Customer AI Switches').join() === 'C4 · Apply Customer AI Switch', 'control lane runs after each cache refresh');
const r3 = node(wf, 'R3 · Sync Customers Sheet').parameters.columns;
ok(!('ai_enabled' in r3.value) && r3.schema.find((s) => s.id === 'ai_enabled').removed === true, 'hourly sync never overwrites the owner ai_enabled column');

// ---- 7b. Customers tab pause visibility
const sync = (profiles, state) => runCode(code('R2 · Changed Customers'), { input: state.map((json) => ({ json })), refs: { 'R1 · Read Customer Profiles': profiles.map((json) => ({ json })) } }).map((i) => i.json);
const old = '2026-10-20T00:00:00.000Z', soon = new Date(Date.now() + 3600000).toISOString();
let rs = sync([{ customer_key: A, updated_at: old, sheet_synced_at: '2026-10-21T00:00:00.000Z' }], [{ wa_id: A, paused_until: soon, pause_reason: 'manual_reply', updatedAt: new Date().toISOString() }]);
ok(rs.length === 1 && rs[0].sheet_paused_until === soon && rs[0].sheet_pause_reason === 'owner replied in Page Inbox', 'new pause → Customers row shows until + why');
rs = sync([{ customer_key: A, updated_at: old, sheet_synced_at: new Date(Date.now() - 60000).toISOString() }], [{ wa_id: A, paused_until: new Date(Date.now() - 30000).toISOString(), pause_reason: 'handoff', updatedAt: old }]);
ok(rs.length === 1 && rs[0].sheet_paused_until === '' && rs[0].sheet_pause_reason === '', 'expired pause → row cleared on the next hourly sync');
ok(sync([{ customer_key: A, updated_at: old, sheet_synced_at: '2026-10-21T00:00:00.000Z' }], [{ wa_id: A, updatedAt: old }]).length === 0, 'nothing changed → no Sheets write');
ok(to('R1 · Read Customer Profiles').join() === 'R1b · Read Messenger State' && to('R1b · Read Messenger State').join() === 'R2 · Changed Customers' && node(wf, 'R1b · Read Messenger State').parameters.filters.conditions[0].keyValue === 'messenger:%', 'state read limited to Messenger rows');
ok(/sheet_paused_until/.test(r3.value.paused_until) && !r3.schema.find((x) => x.id === 'pause_reason').removed, 'R3 writes paused_until / pause_reason');

// ---- 8/9. policy + retention + report
ok(/CRITICAL/.test(node(wf, '62 · Log Unsupported Event').parameters.columns.value.error_message), 'policy enforcement logged as CRITICAL');
const report = (cfgRows, errs = []) => runCode(code('D4 · Build Daily Report'), { refs: { 'D1 · Read Snapshot': [{ json: { value: JSON.stringify({ config: cfgRows }) } }],
  'D2 · Read Recent Events': [{ json: {} }], 'D3 · Read Recent Errors': errs.map((json) => ({ json })) } })[0].json;
const yesterday = new Date(Date.now() - 86400000).toISOString();
let r = report([{ key: 'messengerAdminPsid', value: 'OWNER' }]);
ok(r.retention_days === 90 && Math.abs(Date.parse(r.retention_cutoff) - (Date.now() - 90 * 86400000)) < 60000, 'retention default 90 days');
ok(report([{ key: 'retentionDays', value: '0' }]).retention_days === 0 && report([{ key: 'retentionDays', value: '2' }]).retention_days === 7, 'retention 0 = keep forever, minimum 7 days');
ok(to('D4 · Build Daily Report').includes('D8 · Retention On?') && to('D8 · Retention On?').join() === 'D9a · Purge Old Events' && to('D9c · Purge Old Inbox').join() === 'D9d · Purge Closed Follow-ups', 'nightly purge chain wired');
const d9d = node(wf, 'D9d · Purge Closed Follow-ups').parameters.filters.conditions;
ok(d9d.some((c) => c.keyName === 'status' && c.condition === 'neq' && c.keyValue === 'pending') && ['D9a · Purge Old Events', 'D9b · Purge Old Memory', 'D9c · Purge Old Inbox'].every((x) => node(wf, x).parameters.filters.conditions[0].condition === 'lt' && node(wf, x).executeOnce), 'purges only old rows; pending follow-ups kept');
r = report([{ key: 'messengerAdminPsid', value: 'OWNER' }], [{ workflow_name: 'test', ts: yesterday, error_message: 'CRITICAL POLICY_BLOCK: spam' }, { workflow_name: 'test', ts: yesterday, error_message: 'SEND_FAILED: x' }]);
ok(r.errors === 2 && /CRITICAL: 1 — POLICY_BLOCK: spam/.test(r.report_text), 'daily report flags CRITICAL problems');
ok(/followupText\(cfg,k,/.test(code('F3 · Plan Follow-ups')) && /timezone/.test(code('F3 · Plan Follow-ups')), 'follow-up wording + quiet hours follow Config (text_followup_*, timezone)');
const ownCard = JSON.parse(env({ product_cards: ['H1'], cfg: { messengerOn: true, botOn: true, messengerGraphApiVersion: 'v26.0', products: [{ ...prods[0], stock: 3 }], text_btnOrder_en: 'Buy now', text_inStock_en: 'Ready to ship' } }).cards_payload_json).message.attachment.payload.elements[0];
ok(ownCard.buttons[0].title === 'Buy now' && /Ready to ship/.test(ownCard.subtitle), 'owner wording reaches card buttons and stock labels');
ok(/Ready/.test(run74({ user_text: 'havit h2002d', language_mode: 'ENGLISH' }, { products: [{ ...prods[0], stock: 2 }], text_inStock_en: 'Ready to ship.' }).reply_text), 'owner stock wording in instant product answers');
const leftovers = wf.nodes.filter((x) => x.parameters.jsCode).flatMap((x) => [...x.parameters.jsCode.matchAll(/say\(([^()]*)\)/g)].map((m) => m[1]).filter((a) => a.split(',').length < 3 && !/^\s*(?:key|k)\s*,/.test(a)).map((a) => x.name + ':' + a));
ok(leftovers.length === 0, 'every built-in text lookup can be overridden from Config ' + leftovers.join(' | '));
console.log(`\ncompletion: ${n} checks passed`);
