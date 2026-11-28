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

const base = load(new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname);
const wf = acceptanceFixes(business(handoffAdmin(media(richUx(smartReplies(reliability(portHotfixes(structuredClone(base)))))))));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const code = (name) => node(wf, name).parameters.jsCode;
ok(JSON.stringify(acceptanceFixes(structuredClone(wf))) === JSON.stringify(wf), 'idempotent');
const norm42 = (output, mode) => runCode(code('42 · Normalize AI'), { input: [{ json: { output } }],
  refs: { '19 · Build AI Prompt': [{ json: { language_mode: mode, cfg: { escalationOn: true }, customer_key: 'k', psid: 'U' } }] } })[0].json;
// real case: Banglish order reply came with Bangla-script chips
let o = norm42({ reply: 'Ji, Havit H2002D nite paren. Apnar full delivery address ta diben?', confidence: 0.9, suggestions: ['ঠিকানা দিন', 'আরও জানান', 'Address dibo'] }, 'BANGLISH_LATIN');
ok(o.quick_replies.map((c) => c.title).join('|') === 'Address dibo', 'Banglish chat keeps only Latin-script chips');
o = norm42({ reply: 'ঠিকানা দিন প্লিজ', confidence: 0.9, suggestions: ['ঠিকানা দিন', 'Send address'] }, 'BANGLA_SCRIPT');
ok(o.quick_replies.map((c) => c.title).join('|') === 'ঠিকানা দিন', 'Bangla chat keeps only Bangla-script chips');
const prompt = (products) => runCode(code('19 · Build AI Prompt'), { input: [{ json: { language_mode: 'BANGLA_SCRIPT', page_id: 'P', psid: 'U', cfg: { products } } }] })[0].json.system_prompt;
ok(/cannot show pictures or cards/.test(prompt([{ id: 'P1', name: 'Sample T-Shirt', active: 'True', image_urls: 'https://example.com/x.jpg' }])), 'no real pictures → AI told to list in text, never claim to show');
ok(/Only say you are showing products/.test(prompt([{ id: 'P2', name: 'Havit', active: 'True', image_urls: 'https://cdn.mojarsoft.com/h.jpg' }])), 'pictures available → only claim when cards attached');
console.log(`\nacceptance-fixes: ${n} checks passed`);
