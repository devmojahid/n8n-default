// Phase 4 — media understanding: photos (vision), voice notes (transcription), stickers/likes, video/file/link notes.
// Media is turned into customer text BEFORE the burst buffer, so everything downstream (lease, memory, AI) is unchanged.
import { node, patchCode, connect, addNode } from '../lib/wf.mjs';
import { LANGUAGE } from './snippets.mjs';

const OPENAI_CRED = { openAiApi: { id: '8hpfrNbT6MvdLawl', name: 'OpenAI account 156' } };
export const LIKE_STICKER_ID = '369239263222822';

export const PLAN_MEDIA_CODE = String.raw`
// Decide how to understand the customer's media. Only Facebook CDN URLs are downloaded.
const FB_CDN=/^https:\/\/(?:[a-z0-9-]+\.)*(?:fbcdn\.net|fbsbx\.com|facebook\.com|messenger\.com)\//i;
const out=[];
for(const item of $input.all()){
  const j=item.json||{};const cfg=j.cfg||{};const atts=Array.isArray(j.attachments)?j.attachments:[];
  const on=String(cfg.mediaUnderstandingOn??'true').toLowerCase()!=='false';
  const stickers=atts.filter((a)=>a&&(a.sticker_id||a.type==='sticker'));
  const images=atts.filter((a)=>a&&a.type==='image'&&!a.sticker_id&&FB_CDN.test(String(a.url||'')));
  const audio=atts.find((a)=>a&&a.type==='audio'&&FB_CDN.test(String(a.url||'')));
  let kind='other';let url='';let note='';
  if(on&&audio){kind='audio';url=audio.url;}
  else if(on&&images.length){kind='image';url=images[0].url;}
  else if(stickers.some((a)=>String(a.sticker_id)==='${LIKE_STICKER_ID}'))note='[Customer sent a 👍 like]';
  else if(stickers.length)note='[Customer sent a sticker]';
  else if(atts.some((a)=>a&&a.type==='image'))note='[Customer sent a photo, but it could not be viewed. Ask them to describe what they need in text.]';
  else if(atts.some((a)=>a&&a.type==='audio'))note='[Customer sent a voice message, but it could not be played. Ask them to type the question.]';
  else if(atts.some((a)=>a&&(a.type==='video'||a.type==='reel'||a.type==='ig_reel')))note='[Customer sent a video. You cannot watch videos; kindly ask them to describe it in text.]';
  else if(atts.some((a)=>a&&a.type==='file'))note='[Customer sent a file. You cannot open files; kindly ask what they need in text.]';
  else{const link=atts.find((a)=>a&&(a.url||a.title));note=link?'[Customer shared a link: '+String(link.title||link.url||'').slice(0,200)+']':'[Customer sent an attachment you cannot open. Ask what they need in text.]';}
  out.push({json:{...j,media_kind:kind,media_url:url,media_note:note,image_count:images.length}});
}
return out;
`;

const RESTORE = "const src=$('M1 · Plan Media').item.json;";
const FINISH = String.raw`
const turn=(text,extra)=>({json:{...src,...extra,action:'ai',action_reason:'',message_type:'text',user_text:text,current_turn_text:text,media_handled:true}});
`;

export const PHOTO_TO_TEXT_CODE = RESTORE + FINISH + String.raw`
const findText=(o,d)=>{if(d>6||o==null||typeof o!=='object')return '';
  if(Array.isArray(o)){for(const x of o){const t=findText(x,d+1);if(t)return t;}return '';}
  if(o.type==='output_text'&&typeof o.text==='string'&&o.text.trim())return o.text;
  if(typeof o.content==='string'&&o.content.trim())return o.content;
  if(typeof o.text==='string'&&o.text.trim()&&!o.type)return o.text;
  for(const k of Object.keys(o)){if(k==='error')continue;const t=findText(o[k],d+1);if(t)return t;}return '';};
const desc=$json&&$json.error?'':String(findText($json,0)||'').replace(/\s+/g,' ').trim().slice(0,700);
const more=Number(src.image_count||1)>1?' (+'+(Number(src.image_count)-1)+' more photo'+(Number(src.image_count)>2?'s':'')+')':'';
return desc
  ?turn('[Customer sent a photo'+more+'. What the photo shows: '+desc+']',{media_kind:'image',media_description:desc})
  :turn('[Customer sent a photo, but it could not be viewed. Ask them to describe what they need in text.]',{media_kind:'image',media_failed:true});
`;

export const VOICE_TO_TEXT_CODE = LANGUAGE + RESTORE + FINISH + String.raw`
const transcript=$json&&!$json.error?String($json.text||'').replace(/\s+/g,' ').trim().slice(0,2000):'';
if(!transcript)return turn('[Customer sent a voice message, but it could not be understood. Ask them to type the question.]',{media_kind:'audio',media_failed:true});
return turn(transcript,{media_kind:'audio',voice_note:true,language_mode:detectLanguage(transcript,'')});
`;

export const NOTE_TO_TEXT_CODE = RESTORE + FINISH + String.raw`
return turn(String(src.media_note||'[Customer sent an attachment]'),{media_kind:src.media_kind||'other'});
`;

function code(wf, name, position, jsCode, mode) {
  return addNode(wf, { name, type: 'n8n-nodes-base.code', typeVersion: 2, position, parameters: { ...(mode ? { mode } : {}), jsCode } });
}
function download(wf, name, position) {
  return addNode(wf, { name, type: 'n8n-nodes-base.httpRequest', typeVersion: 4.4, position, onError: 'continueErrorOutput',
    parameters: { method: 'GET', url: '={{ $json.media_url }}',
      options: { response: { response: { responseFormat: 'file' } }, timeout: 15000, redirect: { redirect: { followRedirects: true, maxRedirects: 3 } } } } });
}

export function media(wf) {
  // ---- parser: keep attachment metadata; mark reactions
  patchCode(wf, '14 · Expand Messenger Events', 'const attachmentCount=Array.isArray(msg.attachments)?msg.attachments.length:0;',
    "const attachmentCount=Array.isArray(msg.attachments)?msg.attachments.length:0;\n" +
    "    const attachments=(Array.isArray(msg.attachments)?msg.attachments:[]).slice(0,5).map((a)=>{const p=a&&a.payload&&typeof a.payload==='object'?a.payload:{};" +
    "const url=/^https:\\/\\/\\S+$/i.test(String(p.url || ''))?String(p.url).slice(0,2000):'';" +
    "return {type:String(a&&a.type || '').slice(0,20),url,sticker_id:p.sticker_id?String(p.sticker_id):'',title:String((a&&a.title) || p.title || '').slice(0,200)};});");
  patchCode(wf, '14 · Expand Messenger Events', 'attachment_count:attachmentCount,',
    'attachment_count:attachmentCount,attachments,is_reaction:Boolean(event&&event.reaction),');
  for (const n of ['14 · Expand Messenger Events', 'Cache · Build Complete Snapshot'])
    patchCode(wf, n, '"suggestionChipsOn"]', '"suggestionChipsOn","visionModel","mediaUnderstandingOn"]');

  // ---- router: media → understanding lane (after opt-out / pause / spam checks); empty non-messages are ignored silently
  patchCode(wf, '22 · Route Customer Action',
    "else if(e.message_type==='attachment'||!text){action='unsupported';reply=say('unsupported',mode,cfg);}",
    "else if(e.is_reaction===true||(e.message_type!=='attachment'&&!text)){action='ignored';reason='NON_MESSAGE_EVENT';}");
  patchCode(wf, '22 · Route Customer Action', 'else if(handoff&&cfg.escalationOn===true)',
    "else if(e.message_type==='attachment'){action='media';}\n  else if(handoff&&cfg.escalationOn===true)");
  const sw = node(wf, '22b · Route Customer Action').parameters.rules.values;
  if (!sw.some((r) => r.outputKey === 'media')) {
    const rule = structuredClone(sw[sw.length - 1]);
    rule.conditions.conditions[0].id = 'action-media'; rule.conditions.conditions[0].rightValue = 'media'; rule.outputKey = 'media';
    sw.push(rule);
  }
  const mediaOut = sw.findIndex((r) => r.outputKey === 'media');

  // ---- buffer carries media facts; matcher never answers a photo/sticker deterministically
  patchCode(wf, '66 · Prepare Messenger Buffer', 'message_type:j.message_type})', 'message_type:j.message_type,media_kind:j.media_kind,voice_note:j.voice_note})');
  patchCode(wf, '74 · Deterministic Sheet Match', "  const j=item.json||{};const cfg=j.cfg||{};const max=Number(cfg.maxReplyChars||900);",
    "  const j=item.json||{};const cfg=j.cfg||{};const max=Number(cfg.maxReplyChars||900);\n" +
    "  if(j.media_kind&&j.media_kind!=='audio'){out.push({json:{...j,deterministic_reply:false,reply_text:'',quick_replies:null,product_cards:[],action:'ai',intent:'ai',confidence:0,needs_human:false}});continue;}");
  patchCode(wf, '19 · Build AI Prompt', "'When the customer shares a name, phone number or address",
    "'MEDIA: text in [square brackets] describes something the customer sent (a photo description, a like, a sticker, a video or file you cannot open). For a photo of a product, compare it with the catalog and products: say whether you sell it or the closest match, and never claim an exact match unless brand and model clearly match. A 👍 like usually means yes/ok in context.'+(j.voice_note?' The latest message was a voice note (transcribed); reply in text in the same language.':''),\n    'When the customer shares a name, phone number or address");

  // ---- media lane
  const [x, y] = node(wf, '22b · Route Customer Action').position; const Y = y - 700;
  code(wf, 'M1 · Plan Media', [x + 300, Y], PLAN_MEDIA_CODE);
  addNode(wf, { name: 'M1b · Media Typing On?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [x + 520, Y - 240], parameters: {
    conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and',
      conditions: [{ id: 'media-typing', leftValue: '={{ !!($json.cfg && $json.cfg.typingIndicatorOn === true && $json.cfg.messengerGraphApiVersion && $json.page_id && $json.psid && $json.media_kind !== "other") }}', rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }] },
    options: {} } });
  const base = node(wf, '50 · Send Messenger Reply');
  addNode(wf, { name: 'M1c · Media Typing On', type: base.type, typeVersion: base.typeVersion, position: [x + 740, Y - 240], credentials: structuredClone(base.credentials),
    onError: 'continueRegularOutput', parameters: { ...structuredClone(base.parameters),
      url: "={{ 'https://graph.facebook.com/' + encodeURIComponent($json.cfg.messengerGraphApiVersion) + '/' + encodeURIComponent($json.page_id) + '/messages' }}",
      jsonBody: "={{ JSON.stringify({recipient:{id:$json.psid},sender_action:'typing_on'}) }}", options: { ...structuredClone(base.parameters.options), timeout: 5000 } } });
  const kindSwitch = structuredClone(node(wf, '22b · Route Customer Action'));
  const mk = (key) => { const r = structuredClone(sw[0]); r.conditions.conditions[0].id = 'media-' + key; r.conditions.conditions[0].leftValue = '={{ $json.media_kind }}'; r.conditions.conditions[0].rightValue = key; r.outputKey = key; return r; };
  addNode(wf, { name: 'M2 · Media Kind?', type: kindSwitch.type, typeVersion: kindSwitch.typeVersion, position: [x + 520, Y],
    parameters: { rules: { values: [mk('image'), mk('audio')] }, options: { fallbackOutput: 'extra' } } });
  download(wf, 'M3 · Download Photo', [x + 740, Y - 120]);
  addNode(wf, { name: 'M4 · Describe Photo', type: '@n8n/n8n-nodes-langchain.openAi', typeVersion: 2.3, position: [x + 960, Y - 120], credentials: OPENAI_CRED,
    onError: 'continueErrorOutput', parameters: { resource: 'image', operation: 'analyze',
      modelId: { __rl: true, mode: 'id', value: "={{ $('M1 · Plan Media').item.json.cfg.visionModel || 'gpt-5.4-mini' }}" },
      text: 'You help a Bangladeshi online shop that sells electronics accessories. Describe this customer photo in under 70 words, in English. If it shows a product, state the product type, brand, model and colour if visible, and copy any readable text or price. If it is a screenshot (e.g. a payment receipt or chat), summarise the key details. Do not guess brands you cannot see.',
      inputType: 'base64', binaryPropertyName: 'data', options: { detail: 'auto', maxTokens: 300 } } });
  code(wf, 'M5 · Photo To Text', [x + 1180, Y - 120], PHOTO_TO_TEXT_CODE, 'runOnceForEachItem');
  download(wf, 'M6 · Download Voice', [x + 740, Y + 120]);
  addNode(wf, { name: 'M7 · Transcribe Voice', type: '@n8n/n8n-nodes-langchain.openAi', typeVersion: 2.3, position: [x + 960, Y + 120], credentials: OPENAI_CRED,
    onError: 'continueErrorOutput', parameters: { resource: 'audio', operation: 'transcribe', binaryPropertyName: 'data', options: {} } });
  code(wf, 'M8 · Voice To Text', [x + 1180, Y + 120], VOICE_TO_TEXT_CODE, 'runOnceForEachItem');
  code(wf, 'M9 · Media Note To Text', [x + 960, Y + 320], NOTE_TO_TEXT_CODE, 'runOnceForEachItem');

  connect(wf, '22b · Route Customer Action', 'M1 · Plan Media', { output: mediaOut });
  connect(wf, 'M1 · Plan Media', 'M1b · Media Typing On?'); connect(wf, 'M1b · Media Typing On?', 'M1c · Media Typing On');
  connect(wf, 'M1 · Plan Media', 'M2 · Media Kind?');
  connect(wf, 'M2 · Media Kind?', 'M3 · Download Photo', { output: 0 });
  connect(wf, 'M2 · Media Kind?', 'M6 · Download Voice', { output: 1 });
  connect(wf, 'M2 · Media Kind?', 'M9 · Media Note To Text', { output: 2 });
  connect(wf, 'M3 · Download Photo', 'M4 · Describe Photo', { output: 0 });
  connect(wf, 'M3 · Download Photo', 'M5 · Photo To Text', { output: 1 });
  connect(wf, 'M4 · Describe Photo', 'M5 · Photo To Text', { output: 0 });
  connect(wf, 'M4 · Describe Photo', 'M5 · Photo To Text', { output: 1 });
  connect(wf, 'M6 · Download Voice', 'M7 · Transcribe Voice', { output: 0 });
  connect(wf, 'M6 · Download Voice', 'M8 · Voice To Text', { output: 1 });
  connect(wf, 'M7 · Transcribe Voice', 'M8 · Voice To Text', { output: 0 });
  connect(wf, 'M7 · Transcribe Voice', 'M8 · Voice To Text', { output: 1 });
  for (const n of ['M5 · Photo To Text', 'M8 · Voice To Text', 'M9 · Media Note To Text']) connect(wf, n, '66 · Prepare Messenger Buffer');
  return wf;
}
