// Tasks 2.1 + 2.2 — language engine and matcher, tested as the exact source injected into Code nodes.
import assert from 'node:assert/strict';
import { LANGUAGE, MATCH } from './snippets.mjs';

const L = new Function(`${LANGUAGE}\n${MATCH}\nreturn {detectLanguage, langKey, say, pickQuick, pickFaq, pickProduct, realProducts, norm};`)();
let n = 0; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; console.log('PASS', m); };

// ---- 2.1 language
const d = (t, p) => L.detectLanguage(t, p);
eq(d('tomi ke'), 'BANGLISH_LATIN', 'tomi ke → Banglish');
eq(d('who are you'), 'ENGLISH', 'who are you → English');
eq(d('dam koto'), 'BANGLISH_LATIN', 'dam koto → Banglish');
eq(d('price koto'), 'BANGLISH_LATIN', 'price koto → Banglish (tie goes Banglish)');
eq(d('hi vai'), 'BANGLISH_LATIN', 'hi vai → Banglish');
eq(d('Hi'), 'ENGLISH', 'Hi → English');
eq(d('আপনি কে'), 'BANGLA_SCRIPT', 'Bangla script detected');
eq(d('ok', 'BANGLISH_LATIN'), 'BANGLISH_LATIN', 'short ack keeps prior language');
eq(d('👍', ''), 'UNKNOWN', 'emoji without prior → unknown');
eq(d('reply in bangla please'), 'BANGLA_SCRIPT', 'explicit Bangla request');
eq(d('english e bolen'), 'ENGLISH', 'explicit English request (Banglish phrasing)');
eq(d('apnader delivery charge koto?'), 'BANGLISH_LATIN', 'mixed-vocabulary Banglish');
eq(d('What is the price of the headset?'), 'ENGLISH', 'English question');
eq(L.langKey('MIXED'), 'bn', 'MIXED uses Bangla texts');
assert.ok(!/[ঀ-৿]/u.test(L.say('fallback', 'BANGLISH_LATIN', {})), 'Banglish fallback is Latin'); n++;
assert.ok(/[ঀ-৿]/u.test(L.say('fallback', 'BANGLA_SCRIPT', {})), 'Bangla fallback is Bangla script'); n++;
eq(L.say('handoffAck', 'ENGLISH', { handoffAckText: 'Owner text' }), 'Owner text', 'English uses owner-configured text');
assert.ok(L.say('handoffAck', 'BANGLA_SCRIPT', { handoffAckText: 'Owner text' }) !== 'Owner text', 'Bangla does not reuse English owner text'); n++;

// ---- 2.2 matcher (fixtures = real sheet rows, 2026-10-22)
const QR = [
  { id: 1, trigger_phrases: 'hi|hello|hey|hii|hlw', match_type: 'exact', language: 'en', active: true, reply_text: 'Hello! 👋 Welcome to {businessName}. How can I help you today?' },
  { id: 2, trigger_phrases: 'salam|assalamu alaikum|আসসালামু আলাইকুম|সালাম', match_type: 'exact', language: 'bn', active: true, reply_text: 'ওয়ালাইকুম আসসালাম! 🙏 {businessName}-এ স্বাগতম।' },
  { id: 3, trigger_phrases: 'hello|হ্যালো|হাই', match_type: 'exact', language: 'bn', active: true, reply_text: 'হ্যালো! 👋 {businessName}-এ স্বাগতম।' },
  { id: 4, trigger_phrases: 'thanks|thank you|thx|ধন্যবাদ', match_type: 'exact', language: 'en', active: true, reply_text: "You're most welcome! 😊" },
  { id: 5, trigger_phrases: 'price|dam koto|দাম কত', match_type: 'contains', language: 'bn', active: false, reply_text: 'x' },
];
const q = (t) => { const r = L.pickQuick(t, QR, L.detectLanguage(t)); return r ? r.id : null; };
eq(q('hello'), 1, 'hello (English) → English row');
eq(q('Hello!!'), 1, 'punctuation ignored');
eq(q('হ্যালো'), 3, 'Bangla hello → Bangla row');
eq(q('salam'), 2, 'salam (Banglish) → Bangla greeting row');
eq(q('thanks'), 4, 'thanks → English row');
eq(q('ধন্যবাদ'), null, 'Bangla thanks has no Bangla row → AI answers in Bangla');
eq(q('dam koto'), null, 'inactive row ignored');
eq(q('hello how much is delivery'), null, 'exact triggers do not fire inside longer questions');

const KB = [
  { question: 'What are your opening hours?', keywords: 'hours|open|time|কখন খোলা|business hours|opening hours', active: 'True', answer: 'We are open Saturday–Thursday 10–8.' },
  { question: 'Do you deliver?', keywords: 'delivery|shipping|ডেলিভারি|delivery fee|shipping fee|Dhaka|outside Dhaka', active: 'True', answer: 'Yes. Inside Dhaka 70 BDT.' },
  { question: 'How can I pay?', keywords: 'payment|pay|bkash|nagad|cod|পেমেন্ট', active: 'True', answer: 'We accept bKash, Nagad, and Cash on Delivery.' },
];
const f = (t) => { const r = L.pickFaq(t, KB, L.detectLanguage(t)); return r ? r.question : null; };
eq(f('how much is delivery'), 'Do you deliver?', 'delivery question → delivery FAQ');
eq(f('is cod available?'), 'How can I pay?', 'COD → payment FAQ (before any product clarification)');
eq(f('delivery time'), null, 'ambiguous (delivery vs time) → AI');
eq(f('do you have a promo code for the headset'), null, '"code" does not match "cod"');
eq(f('what time do you open'), 'What are your opening hours?', 'two hours keywords → hours FAQ');
eq(f('ডেলিভারি চার্জ কত'), null, 'Bangla question + English answer → AI answers in Bangla');
eq(f('I live in Dhaka and want to buy a gaming headset for my brother, what is best'), null, 'long message with one generic hit → AI');

const PR = [
  { id: 'P001', name: 'Sample T-Shirt (Red)', price: '450', currency: 'BDT', stock: '25', active: 'True', image_urls: 'https://example.com/red-front.jpg' },
  { id: 'P010', name: 'Havit H2002D Gaming Headset', price: '2450', currency: 'BDT', stock: '5', active: 'True', image_urls: '' },
  { id: 'P011', name: 'Fantech WG11 Wireless Gaming Mouse', price: '1250', currency: 'BDT', stock: '0', active: 'True', image_urls: '' },
];
eq(L.realProducts(PR).map((p) => p.id), ['P010', 'P011'], 'placeholder products ignored');
const p = (t) => L.pickProduct(t, PR, L.detectLanguage(t));
eq(p('Sample T-Shirt (Red)'), null, 'placeholder never answered');
eq(p('havit h2002d gaming headset price')?.id, 'P010', 'product by full name');
eq(p('p010')?.id, 'P010', 'product by id');
eq(p('gaming mouse'), null, 'partial name → AI (may be ambiguous)');
assert.ok(/2450 BDT/.test(p('havit h2002d gaming headset').reply) && /stock/i.test(p('havit h2002d gaming headset').reply), 'English product reply has price + stock'); n++;
assert.ok(/[ঀ-৿]/u.test(L.pickProduct('Havit H2002D Gaming Headset দাম কত', PR, 'BANGLA_SCRIPT').reply), 'Bangla customer gets Bangla product reply'); n++;
eq(L.realProducts([PR[0]]).length, 0, 'only placeholders → no catalog (AI uses businessInfo)');

console.log(`\nsnippets: ${n} checks passed`);
