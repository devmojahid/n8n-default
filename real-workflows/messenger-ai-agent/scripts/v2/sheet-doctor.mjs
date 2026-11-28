// FB-04 · Messenger Sheet Doctor — makes every bot feature visible and editable in the Config tab.
//   node scripts/v2/sheet-doctor.mjs            → v2.0.0-build/FB-04-SHEET-DOCTOR.json (manual, inactive)
// Safe by design: appends only missing keys; never changes an owner's value except the two noted upgrades
// (transcribeModel whisper-1 → gpt-4o-transcribe, messengerWebhookPath → fb-messenger-v2 which is informational).
import { save, uuid } from '../lib/wf.mjs';
import { LANGUAGE } from './snippets.mjs';

const SHEET_ID = '1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac';
const { TEXTS, CHIPS } = new Function(LANGUAGE + '\nreturn {TEXTS,CHIPS};')();
const LANGS = ['en', 'bn', 'banglish', 'hi'];
const LANG_NAME = { en: 'English', bn: 'Bangla script', banglish: 'Banglish (Bangla in English letters)', hi: 'Hindi' };
// Built-in texts whose old single-language Config key is honoured (it seeds the matching language row).
const LEGACY = { handoffAck: 'handoffAckText', fallback: 'agentFallbackText', optOut: 'optOutConfirmText', optIn: 'optInConfirmText',
  transcribeFail: 'transcribeFailText', unsupported: 'unsupportedMediaText' };
const TEXT_HELP = { unsupported: 'reply when media understanding is off or an attachment cannot be read', fallback: 'reply when the AI fails or is unsure',
  noOperator: 'reply when a human is requested but no operator is set up', handoffAck: 'reply when connecting the customer to a human',
  optOut: 'reply after STOP / unsubscribe', optIn: 'reply after START / subscribe again', inStock: 'stock label on products', outOfStock: 'out-of-stock label on products',
  productIntro: 'text above product picture cards', btnOrder: 'Order button on product cards (max 20 chars)', btnDetails: 'Details button on product cards (max 20 chars)',
  transcribeFail: 'reply when a voice note cannot be understood', offHoursHandoff: 'handoff reply outside business hours; {opens} = when the team is back' };

export const NEW_ROWS = [
  ['timezone', 'Asia/Dhaka', 'Time zone for quiet hours, the daily report day and the AI clock (IANA name, e.g. Asia/Dhaka, Asia/Kolkata).'],
  ['transcribeModel', 'gpt-4o-transcribe', 'Voice-note model: gpt-4o-transcribe (best Bangla) | gpt-4o-mini-transcribe (cheaper) | whisper-1 (old).'],
  ['transcribePrompt', '', 'Optional voice-note hint: brand/product words customers say. Blank = automatic (uses businessName).'],
  ['visionPrompt', '', 'Optional instruction for reading customer photos. Blank = automatic (uses businessName).'],
  ['mediaUnderstandingOn', 'TRUE', 'TRUE = AI reads photos and voice notes. FALSE = reply with the "unsupported" text instead.'],
  ['productImagesOn', 'TRUE', 'TRUE = send product photos (Products tab image_urls, https) when a customer asks for pictures.'],
  ['suggestionChipsOn', 'TRUE', 'TRUE = show tap-to-answer buttons under replies (edit them in chips_* rows).'],
  ['customerSheetControlOn', 'TRUE', 'TRUE = Customers tab ai_enabled=FALSE pauses the bot for that customer (applied within 5 minutes); TRUE/blank resumes.'],
  ['handoffOnLowConfidence', 'FALSE', 'TRUE = hand over to a human whenever the AI is unsure (below confidenceThreshold). FALSE (recommended) = only when needed.'],
  ['dailyReportOn', 'TRUE', 'TRUE = send the daily summary to messengerAdminPsid at 00:10 (needs you to have messaged the Page in the last 24 h).'],
  ['retentionDays', '90', 'Delete chat memory, events and old inbox rows older than this many days (nightly). 0 = keep forever. Minimum 7.'],
  ['businessHoursOn', 'TRUE', 'TRUE = outside business hours, a human request is told when the team is back (and the bot keeps helping). FALSE = no hours.'],
  ['businessHoursStart', '10:00', 'Team opens (24 h clock, e.g. 10:00). Uses the timezone row.'],
  ['businessHoursEnd', '22:00', 'Team closes (e.g. 22:00; 02:00 = past midnight).'],
  ['businessDaysOff', '', 'Days the team is off, e.g. Fri or Fri,Sat. Blank = open every day.'],
  ['messengerAppId', '920700863915655', 'Meta App ID (not the Page ID). Used to recognise the bot’s own messages and to re-subscribe the Page.'],
  ...Object.keys(TEXT_HELP).flatMap((k) => LANGS.map((l) => ['text_' + k + '_' + l, TEXTS[k][l] || TEXTS[k].en,
    'Bot text (' + LANG_NAME[l] + '): ' + TEXT_HELP[k] + '. Edit freely; blank = built-in default.'])),
  ...LANGS.map((l) => ['text_followup_' + l, '', 'Follow-up message (' + LANG_NAME[l] + '). Blank = built-in. You may use {name} and {product}.']),
  ...LANGS.map((l) => ['chips_' + l, CHIPS[l].join(' | '), 'Quick-reply buttons (' + LANG_NAME[l] + '), separated by | (max 13, 20 characters each).']),
];
const WA_ONLY = 'WhatsApp only — not used by the Messenger bot (safe to leave).';
export const DESCRIPTIONS = {
  adminWaId: WA_ONLY, followupTemplateName: WA_ONLY, followupTemplateLang: WA_ONLY, reengageDays: WA_ONLY + ' Messenger cannot message after 24 h (Meta policy).',
  phoneNumberId: WA_ONLY, wabaId: WA_ONLY, graphApiVersion: WA_ONLY + ' Messenger uses messengerGraphApiVersion.', sheetId: WA_ONLY, operatorAlertDestinationVerified: WA_ONLY,
  voiceLang: 'Not used: the voice model detects Bangla/Banglish/English itself (forcing a language breaks Banglish).',
  verifyToken: 'WhatsApp leftover. Messenger uses messengerVerifyTokenHmac. Recommended: clear this value (it is a secret).',
  messengerWebhookPath: 'Informational: Meta callback is https://vibeacademy.cloud/webhook/fb-messenger-v2',
  visionModel: 'Photo reading model. gpt-5.4-mini (fast, tested) | gpt-6.1-sol (same quality, slower).',
  ...Object.fromEntries(Object.entries(LEGACY).map(([k, key]) => [key, 'Older single-language text. The text_' + k + '_en/bn/banglish/hi rows below now win.'])),
};

// Planned value upgrades: only when the cell still holds the old default (an owner's own choice is kept).
export const UPGRADES = {
  transcribeModel: { from: ['', 'whisper-1'], to: 'gpt-4o-transcribe', description: 'Voice-note model: gpt-4o-transcribe (best Bangla) | gpt-4o-mini-transcribe (cheaper) | whisper-1 (old).' },
  chatModel: { from: ['', 'gpt-5.4-mini'], to: 'gpt-6.1-sol', description: 'AI chat model. gpt-6.1-sol (best quality, ~1 BDT per AI reply) | gpt-6-luna (fast, ~10x cheaper) | gpt-5.4-mini (old).' },
  utilityModel: { from: ['', 'gpt-5.4-nano'], to: 'gpt-6-luna', description: 'Backup + JSON-repair model. gpt-6-luna (fast, cheap). gpt-5.4-nano retires 2027-04-01.' },
};
export const PLAN_CODE = String.raw`
const NEW_ROWS=${JSON.stringify(NEW_ROWS)};
const DESCRIPTIONS=${JSON.stringify(DESCRIPTIONS)};
const LEGACY=${JSON.stringify(LEGACY)};
const UPGRADES=${JSON.stringify(UPGRADES)};
const rows=$input.all().map((i)=>i.json||{}).filter((r)=>String(r.key||'').trim());
if(!rows.length)throw new Error('Config tab could not be read (0 rows) - nothing changed');
const byKey=new Map(rows.map((r)=>[String(r.key).trim(),r]));
const BN=/[ঀ-৿]/;const out=[];
for(const [key,def,description] of NEW_ROWS){
  if(byKey.has(key))continue;
  let value=def;const m=key.match(/^text_([a-zA-Z]+)_(en|bn|banglish|hi)$/);
  if(m&&LEGACY[m[1]]){const own=String((byKey.get(LEGACY[m[1]])||{}).value??'').trim();
    if(own&&((m[2]==='en'&&!BN.test(own))||(m[2]==='bn'&&BN.test(own))))value=own;}// keep the owner's existing wording
  out.push({json:{op:'append',key,value,description}});
}
for(const [key,description] of Object.entries(DESCRIPTIONS)){
  const r=byKey.get(key);if(!r)continue;const v=String(r.value??'').trim();
  if(key==='messengerWebhookPath'&&(!v||v==='fb-messenger-v1')){out.push({json:{op:'set',key,value:'fb-messenger-v2',description}});continue;}
  if(String(r.description||'')!==description)out.push({json:{op:'describe',key,description}});// value cell untouched
}
for(const [key,u] of Object.entries(UPGRADES)){const r=byKey.get(key);if(!r)continue;const v=String(r.value??'').trim();
  if(u.from.includes(v)){const i=out.findIndex((x)=>x.json.key===key);if(i>=0)out.splice(i,1);out.push({json:{op:'set',key,value:u.to,description:u.description}});}}
return out.length?out:[{json:{op:'none'}}];`;

const COLS = ['key', 'value', 'description'].map((id) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true }));
const sheetRef = { documentId: { __rl: true, mode: 'id', value: SHEET_ID, cachedResultName: 'Messenger AI Agent' }, sheetName: { __rl: true, mode: 'name', value: 'Config', cachedResultName: 'Config' } };
const creds = { googleSheetsOAuth2Api: { id: 'XajpUM4Odwj70KOy', name: 'Google Sheets account' } };
const ifOp = (op) => ({ conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }, combinator: 'and',
  conditions: [{ id: 'op-' + op, leftValue: '={{ $json.op }}', rightValue: op, operator: { type: 'string', operation: 'equals' } }] }, options: {} });

export function sheetDoctor(trigger) {
  const nodes = [trigger,
    { id: uuid(), name: 'Read Config Tab', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [224, 0], credentials: creds, executeOnce: true,
      parameters: { ...sheetRef, options: { dataLocationOnSheet: { values: { rangeDefinition: 'detectAutomatically' } }, outputFormatting: { values: { general: 'UNFORMATTED_VALUE', date: 'FORMATTED_STRING' } } } } },
    { id: uuid(), name: 'Plan Missing Keys', type: 'n8n-nodes-base.code', typeVersion: 2, position: [448, 0], parameters: { mode: 'runOnceForAllItems', jsCode: PLAN_CODE } },
    { id: uuid(), name: 'New Key?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [672, -120], parameters: ifOp('append') },
    { id: uuid(), name: 'Description Update?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [672, 120], parameters: ifOp('describe') },
    { id: uuid(), name: 'Value Upgrade?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [672, 360], parameters: ifOp('set') },
    { id: uuid(), name: 'Append Missing Keys', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [896, -120], credentials: creds,
      parameters: { operation: 'append', ...sheetRef, columns: { mappingMode: 'defineBelow', value: { key: '={{ $json.key }}', value: '={{ $json.value }}', description: '={{ $json.description }}' },
        matchingColumns: [], schema: COLS }, options: { cellFormat: 'RAW' } } },
    { id: uuid(), name: 'Update Descriptions', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [896, 120], credentials: creds,
      parameters: { operation: 'update', ...sheetRef, columns: { mappingMode: 'defineBelow', value: { key: '={{ $json.key }}', description: '={{ $json.description }}' },
        matchingColumns: ['key'], schema: COLS }, options: { cellFormat: 'RAW' } } },
    { id: uuid(), name: 'Upgrade Values', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [896, 360], credentials: creds,
      parameters: { operation: 'update', ...sheetRef, columns: { mappingMode: 'defineBelow', value: { key: '={{ $json.key }}', value: '={{ $json.value }}', description: '={{ $json.description }}' },
        matchingColumns: ['key'], schema: COLS }, options: { cellFormat: 'RAW' } } }];
  const link = (to) => ({ main: [[{ node: to, type: 'main', index: 0 }]] });
  return { name: 'FB-04 · Messenger Sheet Doctor', nodes, settings: { executionOrder: 'v1' }, connections: {
    [trigger.name]: link('Read Config Tab'), 'Read Config Tab': link('Plan Missing Keys'),
    'Plan Missing Keys': { main: [['New Key?', 'Description Update?', 'Value Upgrade?'].map((node) => ({ node, type: 'main', index: 0 }))] },
    'New Key?': link('Append Missing Keys'), 'Description Update?': link('Update Descriptions'), 'Value Upgrade?': link('Upgrade Values') } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const wf = sheetDoctor({ id: uuid(), name: 'Run Sheet Doctor', type: 'n8n-nodes-base.manualTrigger', typeVersion: 1, position: [0, 0], parameters: {} });
  save(new URL('../../v2.0.0-build/FB-04-SHEET-DOCTOR.json', import.meta.url).pathname, wf);
  console.log(`FB-04 Sheet Doctor: ${NEW_ROWS.length} keys known, ${Object.keys(DESCRIPTIONS).length} descriptions → v2.0.0-build/FB-04-SHEET-DOCTOR.json`);
}
