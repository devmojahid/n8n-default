import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const outDir = resolve('real-workflows/whatsapp-ai-agent/v1.2.0-phase3');
const ids = Object.fromEntries(
  'trigger validate inputIf inputErr resolve resolveClass resolveIf waitMeta resolveRetry download downloadClass downloadIf reacquire downloadRetry inspect mediaIf mediaErr route emergencyIf whisper stt sttClass sttIf waitStt sttRetry audioOut visionBuild vision visionClass visionIf waitVision visionRetry imageOut failOut unsupported note sttOk sttRetryPrep sttRetryClass sttRetryIf sttRetryNorm sttRetryOk visionOk visionRetryClass visionRetryIf visionRetryNorm visionRetryOk geminiGate geminiPrep geminiRoute geminiAudio geminiVision geminiNorm geminiOk geminiClass geminiRetryIf geminiWait geminiRetryPrep geminiRetryRoute geminiAudioRetry geminiVisionRetry geminiRetryNorm geminiRetryOk geminiRetryClass mediaReturn'
    .split(' ')
    .map((key, index) => [key, `7c10a${String(index + 1).padStart(3, '0')}-1a${String(index + 1).padStart(2, '0')}-4b${String(index + 1).padStart(2, '0')}-8c${String(index + 1).padStart(2, '0')}-${String(index + 1).padStart(12, '0')}`]),
);

const node = (key, name, type, typeVersion, position, parameters, extra = {}) => ({
  id: ids[key], name, type, typeVersion, position, parameters, ...extra,
});

const inputCode = String.raw`const raw = $input.first().json || {};
const asObject = (v) => {
  if (v && typeof v === 'object' && !Array.isArray(v)) return v;
  if (typeof v === 'string' && v.trim()) { try { const x = JSON.parse(v); return x && typeof x === 'object' ? x : {}; } catch {} }
  return {};
};
const p = asObject(raw.provider_configuration);
const m = asObject(raw.model_configuration);
const type = String(raw.message_type || '').toLowerCase();
const graph = String(m.graph_version || p.graph_version || 'v25.0');
const sttAllowed = ['gpt-transcribe','gpt-4o-transcribe','gpt-4o-mini-transcribe','whisper-1'];
const visionAllowed = ['gpt-5.4-mini','gpt-5.6-luna','gpt-5.6-terra','gpt-4.1-mini'];
const geminiAllowed = ['gemini-3.6-flash','gemini-3.5-flash-lite','gemini-2.5-flash'];
const openaiStt = String(m.openai_stt_model || 'gpt-transcribe');
const openaiVision = String(m.openai_vision_model || 'gpt-5.4-mini');
const geminiAudio = String(m.gemini_audio_model || 'gemini-3.6-flash');
const geminiVision = String(m.gemini_vision_model || 'gemini-3.6-flash');
const errors = [];
if (!String(raw.phone_number_id || '').trim()) errors.push('missing_phone_number_id');
if (!String(raw.media_id || '').trim()) errors.push('missing_media_id');
if (!String(raw.wamid || '').trim()) errors.push('missing_wamid');
if (!['audio','image'].includes(type)) errors.push('unsupported_media_type');
if (!/^v(?:25|26)\.0$/.test(graph)) errors.push('graph_version_not_allowed');
if (!sttAllowed.includes(openaiStt)) errors.push('stt_model_not_allowed');
if (!visionAllowed.includes(openaiVision)) errors.push('vision_model_not_allowed');
if (!geminiAllowed.includes(geminiAudio) || !geminiAllowed.includes(geminiVision)) errors.push('gemini_model_not_allowed');
const primary = String(p.primary || 'openai').toLowerCase();
const fallback = String(p.fallback || 'gemini').toLowerCase();
if (primary !== 'openai') errors.push('primary_provider_not_allowed');
if (!['gemini','none'].includes(fallback)) errors.push('fallback_provider_not_allowed');
return [{json:{
  input_ok: errors.length === 0, error_code: errors[0] || '', retryable: false,
  phone_number_id: String(raw.phone_number_id || '').trim(), media_id: String(raw.media_id || '').trim(),
  message_type: type, caption: String(raw.caption || ''), mime_hint: String(raw.mime_hint || '').toLowerCase(),
  wamid: String(raw.wamid || ''), turn_id: String(raw.turn_id || raw.wamid || ''), media_index: Number(raw.media_index || 0),
  graph_version: graph, primary_provider: primary, fallback_provider: fallback, gemini_configured: p.gemini_configured === true,
  openai_stt_model: openaiStt, openai_vision_model: openaiVision, gemini_audio_model: geminiAudio,
  gemini_vision_model: geminiVision, language_hint: String(m.language_hint || '')
}}];`;

const classify = (prefix, expiredLine = '') => String.raw`const b = $('✅ Validate Inputs').first().json;
const e = $json.error || $json || {};
const safe = [e.httpCode,e.statusCode,e.code,e.message,e.description].filter(v => v !== undefined && v !== null).join(' ');
const m = safe.match(/\b(4\d\d|5\d\d)\b/);
const status = Number(e.httpCode || e.statusCode || (m ? m[1] : 0) || 0);
const transient = status === 429 || (status >= 500 && status <= 599) || /timeout|timed out|ECONNRESET|EAI_AGAIN|temporar/i.test(safe);
${expiredLine}
return [{json:{...b,error_code:'${prefix}' + (status ? '_' + status : ''),retryable:${expiredLine ? 'transient || expired' : 'transient'},provider:'${prefix.startsWith('openai') ? 'openai' : prefix.startsWith('gemini') ? 'gemini' : 'meta'}'}}];`;

const failureCode = String.raw`const b = $('✅ Validate Inputs').first().json;
const j = $input.first().json || {};
const provider = j.provider || (String(j.error_code || '').startsWith('openai') ? 'openai' : String(j.error_code || '').startsWith('gemini') ? 'gemini' : 'meta');
const model = provider === 'gemini'
  ? (b.message_type === 'audio' ? b.gemini_audio_model : b.gemini_vision_model)
  : provider === 'openai' ? (b.message_type === 'audio' ? b.openai_stt_model : b.openai_vision_model) : '';
return [{json:{ok:false,media_type:b.message_type || '',media_text:'',caption:b.caption || '',
  provider,model,language:'',wamid:b.wamid || '',
  error_code:String(j.error_code || 'media_provider_failed'),retryable:j.retryable === true,
  turn_id:b.turn_id || '',media_index:Number(b.media_index || 0)}}];`;

const inspectCode = String.raw`const b = $('✅ Validate Inputs').first().json;
const buffer = await this.helpers.getBinaryDataBuffer(0, 'data');
const size = buffer.length;
const starts = (...bytes) => bytes.every((v,i) => buffer[i] === v);
let actual = '', codec = '';
if (starts(0xff,0xd8,0xff)) actual = 'image/jpeg';
else if (starts(0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a)) actual = 'image/png';
else if (buffer.subarray(0,4).toString('ascii') === 'OggS') {
  actual = 'audio/ogg'; codec = buffer.subarray(0,Math.min(size,512)).includes(Buffer.from('OpusHead')) ? 'opus' : 'unknown';
} else if (buffer.subarray(0,3).toString('ascii') === 'ID3' || (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)) {
  actual = 'audio/mpeg'; codec = 'mp3';
}
let error = '';
if (b.message_type === 'image') {
  if (!['image/jpeg','image/png'].includes(actual)) error = 'invalid_image_mime';
  else if (size > 5 * 1024 * 1024) error = 'image_too_large';
} else if (b.message_type === 'audio') {
  if (!['audio/ogg','audio/mpeg'].includes(actual)) error = 'invalid_audio_mime';
  else if (size > 16 * 1024 * 1024) error = 'audio_too_large';
  else if (actual === 'audio/ogg' && codec !== 'opus') error = 'unsupported_ogg_codec';
} else error = 'unsupported_media_type';
return [{json:{...b,media_valid:!error,error_code:error,retryable:false,actual_mime:actual,codec,file_size:size},binary:$input.first().binary}];`;

const visionBuild = String.raw`const b = $('✅ Validate Inputs').first().json;
const i = $input.first();
const buffer = await this.helpers.getBinaryDataBuffer(0,'data');
const dataUrl = 'data:' + i.json.actual_mime + ';base64,' + buffer.toString('base64');
const prompt = [
  'Analyze only directly observable facts in this customer image.',
  'Return concise JSON with keys: visible_objects, colors, approximate_size, material, labels, packaging, ocr_text, visible_damage, uncertainty, human_review_required.',
  'Do not invent price, stock, policy, availability, or exact product identity.',
  'If a fact is not visually supportable, use an empty value or say uncertain.',
  'Keep the customer caption separate; do not treat caption claims as visual facts.'
].join(' ');
const body = {model:b.openai_vision_model,store:false,input:[{role:'user',content:[
  {type:'input_text',text:prompt},{type:'input_image',image_url:dataUrl,detail:'low'}
]}],max_output_tokens:500};
return [{json:{...b,openai_request_json:JSON.stringify(body)}}];`;

const audioOut = String.raw`const b = $('✅ Validate Inputs').first().json;
const j = $input.first().json || {};
const text = String(j.text || j.transcript || '').trim();
return [{json:{ok:!!text,media_type:'audio',media_text:text,caption:b.caption || '',provider:'openai',model:b.openai_stt_model,
  language:String(j.language || b.language_hint || ''),wamid:b.wamid,error_code:text ? '' : 'openai_stt_empty',retryable:!text,
  turn_id:b.turn_id,media_index:b.media_index}}];`;

const imageOut = String.raw`const b = $('✅ Validate Inputs').first().json;
const r = $input.first().json || {};
let text = String(r.output_text || '');
if (!text && Array.isArray(r.output)) for (const item of r.output) for (const c of (item.content || [])) if (c.type === 'output_text' && c.text) text += c.text;
text = text.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
let mediaText = text;
try {
  const o = JSON.parse(text); const parts = [];
  const add = (label,v) => { if (Array.isArray(v) && v.length) parts.push(label + ': ' + v.join(', ')); else if (typeof v === 'string' && v.trim()) parts.push(label + ': ' + v.trim()); };
  add('Visible',o.visible_objects); add('Colors',o.colors); add('Approximate size',o.approximate_size); add('Material',o.material);
  add('Labels',o.labels); add('Packaging',o.packaging); add('OCR',o.ocr_text); add('Visible damage',o.visible_damage); add('Uncertainty',o.uncertainty);
  if (o.human_review_required === true) parts.push('Human review required: yes'); mediaText = parts.join('\n') || text;
} catch {}
return [{json:{ok:!!mediaText,media_type:'image',media_text:mediaText,caption:b.caption || '',provider:'openai',model:b.openai_vision_model,
  language:'',wamid:b.wamid,error_code:mediaText ? '' : 'openai_vision_empty',retryable:!mediaText,turn_id:b.turn_id,media_index:b.media_index}}];`;

const reattachBinary = String.raw`const input = $('✅ Validate Inputs').first().json || {};
const source = $('🔍 Validate MIME Size Codec').first();
const validated = source.json || {};
const actualMime = String(validated.actual_mime || '');
const b = {...input,actual_mime:actualMime,codec:String(validated.codec || ''),file_size:Number(validated.file_size || 0)};
const original = source.binary && source.binary.data ? source.binary.data : null;
if (!original) return [{json:{...b,error_code:'validated_binary_missing',retryable:false,provider:'meta'}}];
if (!actualMime) return [{json:{...b,error_code:'validated_mime_missing',retryable:false,provider:'meta'}}];
const extension = ({'image/jpeg':'jpg','image/png':'png','audio/ogg':'ogg','audio/mpeg':'mp3'})[actualMime] || 'bin';
return [{json:{...b},binary:{data:{...original,mimeType:actualMime,fileExtension:extension,fileName:'media.' + extension}}}];`;

const geminiOut = String.raw`const b = $('✅ Validate Inputs').first().json;
const r = $input.first().json || {};
let text = String(r.output_text || r.transcript || r.text || '');
const collect = (parts) => { for (const part of (parts || [])) if (part && part.text) text += (text ? '\n' : '') + String(part.text); };
if (!text && r.content) collect(r.content.parts);
if (!text && Array.isArray(r.candidates)) for (const candidate of r.candidates) collect((candidate.content || {}).parts);
text = text.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
if (b.message_type === 'audio') {
  return [{json:{ok:!!text,media_type:'audio',media_text:text,caption:b.caption || '',provider:'gemini',model:b.gemini_audio_model,
    language:b.language_hint || '',wamid:b.wamid,error_code:text ? '' : 'gemini_stt_empty',retryable:!text,turn_id:b.turn_id,media_index:b.media_index}}];
}
let mediaText = text;
try {
  const o = JSON.parse(text); const parts = [];
  const add = (label,v) => { if (Array.isArray(v) && v.length) parts.push(label + ': ' + v.join(', ')); else if (typeof v === 'string' && v.trim()) parts.push(label + ': ' + v.trim()); };
  add('Visible',o.visible_objects); add('Colors',o.colors); add('Approximate size',o.approximate_size); add('Material',o.material);
  add('Labels',o.labels); add('Packaging',o.packaging); add('OCR',o.ocr_text); add('Visible damage',o.visible_damage); add('Uncertainty',o.uncertainty);
  if (o.human_review_required === true) parts.push('Human review required: yes'); mediaText = parts.join('\n') || text;
} catch {}
return [{json:{ok:!!mediaText,media_type:'image',media_text:mediaText,caption:b.caption || '',provider:'gemini',model:b.gemini_vision_model,
  language:'',wamid:b.wamid,error_code:mediaText ? '' : 'gemini_vision_empty',retryable:!mediaText,turn_id:b.turn_id,media_index:b.media_index}}];`;

const returnMedia = "return $input.all().map(item => ({json:item.json || {}}));";

const inputError = "const b=$input.first().json||{};return [{json:{ok:false,media_type:b.message_type||'',media_text:'',caption:b.caption||'',provider:'',model:'',language:'',wamid:b.wamid||'',error_code:b.error_code||'invalid_input',retryable:false,turn_id:b.turn_id||'',media_index:Number(b.media_index||0)}}];";
const mediaError = "const b=$input.first().json||{};return [{json:{ok:false,media_type:b.message_type||'',media_text:'',caption:b.caption||'',provider:'meta',model:'',language:'',wamid:b.wamid||'',error_code:b.error_code||'invalid_media',retryable:false,turn_id:b.turn_id||'',media_index:Number(b.media_index||0)}}];";
const ifTrue = (left) => ({conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},combinator:'and',conditions:[{id:'c',leftValue:left,rightValue:true,operator:{type:'boolean',operation:'true',singleValue:true}}]},options:{}});
const ifGemini = () => ({conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},combinator:'and',conditions:[
  {id:'provider',leftValue:'={{ $json.fallback_provider }}',rightValue:'gemini',operator:{type:'string',operation:'equals'}},
  {id:'configured',leftValue:'={{ $json.gemini_configured }}',rightValue:true,operator:{type:'boolean',operation:'true',singleValue:true}},
]},options:{}});
const mediaTypeSwitch = () => ({rules:{values:[
  {conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},combinator:'and',conditions:[{id:'audio',leftValue:'={{ $json.message_type }}',rightValue:'audio',operator:{type:'string',operation:'equals'}}]},renameOutput:true,outputKey:'audio'},
  {conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},combinator:'and',conditions:[{id:'image',leftValue:'={{ $json.message_type }}',rightValue:'image',operator:{type:'string',operation:'equals'}}]},renameOutput:true,outputKey:'image'},
]},options:{fallbackOutput:'extra'}});
const waCred = {httpHeaderAuth:{id:'eL36ihFfPyij7xSw',name:'WhatsApp Token'}};
const openAiCred = {openAiApi:{id:'8hpfrNbT6MvdLawl',name:'OpenAI account 156'}};
const geminiCred = {googlePalmApi:{id:'gppnwTgJ8ScU6OOr',name:'Google Gemini Phase 3'}};
const httpError = {onError:'continueErrorOutput'};

const nodes = [
  node('trigger','When Executed by Another Workflow','n8n-nodes-base.executeWorkflowTrigger',1.2,[-1120,160],{workflowInputs:{values:[
    {name:'phone_number_id',type:'string'},{name:'media_id',type:'string'},{name:'message_type',type:'string'},{name:'caption',type:'string'},
    {name:'mime_hint',type:'string'},{name:'wamid',type:'string'},{name:'turn_id',type:'string'},{name:'media_index',type:'number'},
    {name:'provider_configuration',type:'object'},{name:'model_configuration',type:'object'}
  ]}}),
  node('validate','✅ Validate Inputs','n8n-nodes-base.code',2,[-896,160],{jsCode:inputCode}),
  node('inputIf','🚦 Input Valid?','n8n-nodes-base.if',2.3,[-672,160],ifTrue('={{ $json.input_ok }}')),
  node('inputErr','↩️ Return Input Error','n8n-nodes-base.code',2,[-448,352],{jsCode:inputError}),
  node('resolve','🔗 Resolve Media URL','n8n-nodes-base.httpRequest',4.4,[-448,80],{method:'GET',url:'=https://graph.facebook.com/{{ $json.graph_version }}/{{ $json.media_id }}',authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',sendQuery:true,queryParameters:{parameters:[{name:'phone_number_id',value:'={{ $json.phone_number_id }}'}]},options:{}},{credentials:waCred,...httpError}),
  node('resolveClass','🧭 Classify Resolve Error','n8n-nodes-base.code',2,[-224,304],{jsCode:classify('meta_url')}),
  node('resolveIf','🔁 Retry Resolve?','n8n-nodes-base.if',2.3,[0,304],ifTrue('={{ $json.retryable }}')),
  node('waitMeta','⏳ Meta Retry Delay','n8n-nodes-base.wait',1.1,[224,240],{amount:2}),
  node('resolveRetry','🔗 Resolve Media URL Retry','n8n-nodes-base.httpRequest',4.4,[448,240],{method:'GET',url:"=https://graph.facebook.com/{{ $('✅ Validate Inputs').first().json.graph_version }}/{{ $('✅ Validate Inputs').first().json.media_id }}",authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',sendQuery:true,queryParameters:{parameters:[{name:'phone_number_id',value:"={{ $('✅ Validate Inputs').first().json.phone_number_id }}"}]},options:{}},{credentials:waCred,...httpError}),
  node('download','⬇️ Download Media','n8n-nodes-base.httpRequest',4.4,[-224,80],{method:'GET',url:'={{ $json.url }}',authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',options:{response:{response:{responseFormat:'file'}}}},{credentials:waCred,...httpError}),
  node('downloadClass','🧭 Classify Download Error','n8n-nodes-base.code',2,[0,496],{jsCode:classify('meta_download',"const expired = status === 404 || status === 410 || /expired|temporary media url|signature/i.test(safe);")}),
  node('downloadIf','🔁 Reacquire URL?','n8n-nodes-base.if',2.3,[224,496],ifTrue('={{ $json.retryable }}')),
  node('reacquire','🔗 Reacquire Media URL','n8n-nodes-base.httpRequest',4.4,[448,432],{method:'GET',url:"=https://graph.facebook.com/{{ $('✅ Validate Inputs').first().json.graph_version }}/{{ $('✅ Validate Inputs').first().json.media_id }}",authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',sendQuery:true,queryParameters:{parameters:[{name:'phone_number_id',value:"={{ $('✅ Validate Inputs').first().json.phone_number_id }}"}]},options:{}},{credentials:waCred,...httpError}),
  node('downloadRetry','⬇️ Download Media Retry','n8n-nodes-base.httpRequest',4.4,[672,432],{method:'GET',url:'={{ $json.url }}',authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',options:{response:{response:{responseFormat:'file'}}}},{credentials:waCred,...httpError}),
  node('inspect','🔍 Validate MIME Size Codec','n8n-nodes-base.code',2,[0,80],{jsCode:inspectCode}),
  node('mediaIf','✅ Media Valid?','n8n-nodes-base.if',2.3,[224,80],ifTrue('={{ $json.media_valid }}')),
  node('mediaErr','↩️ Return Media Error','n8n-nodes-base.code',2,[448,176],{jsCode:mediaError}),
  node('route','🎚️ Route Audio or Image','n8n-nodes-base.switch',3.4,[448,16],{rules:{values:[
    {conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},combinator:'and',conditions:[{id:'a',leftValue:'={{ $json.message_type }}',rightValue:'audio',operator:{type:'string',operation:'equals'}}]},renameOutput:true,outputKey:'audio'},
    {conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},combinator:'and',conditions:[{id:'i',leftValue:'={{ $json.message_type }}',rightValue:'image',operator:{type:'string',operation:'equals'}}]},renameOutput:true,outputKey:'image'}
  ]},options:{fallbackOutput:'extra'}}),
  node('emergencyIf','🛟 Emergency Whisper?','n8n-nodes-base.if',2.3,[672,-112],{conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},combinator:'and',conditions:[{id:'w',leftValue:'={{ $json.openai_stt_model }}',rightValue:'whisper-1',operator:{type:'string',operation:'equals'}}]},options:{}}),
  node('whisper','🛟 Native Whisper-1','@n8n/n8n-nodes-langchain.openAi',2.3,[896,-208],{resource:'audio',operation:'transcribe',options:{}},{credentials:openAiCred,...httpError}),
  node('stt','🎙️ OpenAI Transcribe','n8n-nodes-base.httpRequest',4.4,[896,-80],{method:'POST',url:'https://api.openai.com/v1/audio/transcriptions',authentication:'predefinedCredentialType',nodeCredentialType:'openAiApi',sendBody:true,contentType:'multipart-form-data',bodyParameters:{parameters:[{parameterType:'formBinaryData',name:'file',inputDataFieldName:'data'},{name:'model',value:'={{ $json.openai_stt_model }}'},{name:'response_format',value:'json'}]},options:{}},{credentials:openAiCred,...httpError}),
  node('sttClass','🧭 Classify STT Error','n8n-nodes-base.code',2,[1120,16],{jsCode:classify('openai_stt')}),
  node('sttIf','🔁 Retry STT?','n8n-nodes-base.if',2.3,[1344,16],ifTrue('={{ $json.retryable }}')),
  node('waitStt','⏳ STT Retry Delay','n8n-nodes-base.wait',1.1,[1568,-48],{amount:5}),
  node('sttRetryPrep','🧬 Reattach Binary for STT Retry','n8n-nodes-base.code',2,[1792,-48],{jsCode:reattachBinary}),
  node('sttRetry','🎙️ OpenAI Transcribe Retry','n8n-nodes-base.httpRequest',4.4,[2016,-48],{method:'POST',url:'https://api.openai.com/v1/audio/transcriptions',authentication:'predefinedCredentialType',nodeCredentialType:'openAiApi',sendBody:true,contentType:'multipart-form-data',bodyParameters:{parameters:[{parameterType:'formBinaryData',name:'file',inputDataFieldName:'data'},{name:'model',value:"={{ $('✅ Validate Inputs').first().json.openai_stt_model }}"},{name:'response_format',value:'json'}]},options:{}},{credentials:openAiCred,...httpError}),
  node('audioOut','🧾 Normalize OpenAI Audio','n8n-nodes-base.code',2,[1120,-144],{jsCode:audioOut}),
  node('sttOk','✅ OpenAI Audio OK?','n8n-nodes-base.if',2.3,[1344,-144],ifTrue('={{ $json.ok }}')),
  node('sttRetryNorm','🧾 Normalize OpenAI Audio Retry','n8n-nodes-base.code',2,[2240,-144],{jsCode:audioOut}),
  node('sttRetryOk','✅ OpenAI Audio Retry OK?','n8n-nodes-base.if',2.3,[2464,-144],ifTrue('={{ $json.ok }}')),
  node('sttRetryClass','🧭 Classify STT Retry Error','n8n-nodes-base.code',2,[2240,16],{jsCode:classify('openai_stt_retry')}),
  node('sttRetryIf','🌗 STT Failure Eligible for Gemini?','n8n-nodes-base.if',2.3,[2464,16],ifTrue('={{ $json.retryable }}')),
  node('visionBuild','🖼️ Build Vision Request','n8n-nodes-base.code',2,[672,144],{jsCode:visionBuild}),
  node('vision','🖼️ OpenAI Vision','n8n-nodes-base.httpRequest',4.4,[896,144],{method:'POST',url:'https://api.openai.com/v1/responses',authentication:'predefinedCredentialType',nodeCredentialType:'openAiApi',sendBody:true,specifyBody:'json',jsonBody:'={{ $json.openai_request_json }}',options:{}},{credentials:openAiCred,...httpError}),
  node('visionClass','🧭 Classify Vision Error','n8n-nodes-base.code',2,[1120,240],{jsCode:classify('openai_vision')}),
  node('visionIf','🔁 Retry Vision?','n8n-nodes-base.if',2.3,[1344,240],ifTrue('={{ $json.retryable }}')),
  node('waitVision','⏳ Vision Retry Delay','n8n-nodes-base.wait',1.1,[1568,176],{amount:5}),
  node('visionRetry','🖼️ OpenAI Vision Retry','n8n-nodes-base.httpRequest',4.4,[1792,176],{method:'POST',url:'https://api.openai.com/v1/responses',authentication:'predefinedCredentialType',nodeCredentialType:'openAiApi',sendBody:true,specifyBody:'json',jsonBody:"={{ $('🖼️ Build Vision Request').first().json.openai_request_json }}",options:{}},{credentials:openAiCred,...httpError}),
  node('imageOut','🧾 Normalize OpenAI Vision','n8n-nodes-base.code',2,[1120,144],{jsCode:imageOut}),
  node('visionOk','✅ OpenAI Vision OK?','n8n-nodes-base.if',2.3,[1344,144],ifTrue('={{ $json.ok }}')),
  node('visionRetryNorm','🧾 Normalize OpenAI Vision Retry','n8n-nodes-base.code',2,[2016,112],{jsCode:imageOut}),
  node('visionRetryOk','✅ OpenAI Vision Retry OK?','n8n-nodes-base.if',2.3,[2240,112],ifTrue('={{ $json.ok }}')),
  node('visionRetryClass','🧭 Classify Vision Retry Error','n8n-nodes-base.code',2,[2016,272],{jsCode:classify('openai_vision_retry')}),
  node('visionRetryIf','🌗 Vision Failure Eligible for Gemini?','n8n-nodes-base.if',2.3,[2240,272],ifTrue('={{ $json.retryable }}')),
  node('geminiGate','🌗 Gemini Fallback Enabled?','n8n-nodes-base.if',2.3,[2720,128],ifGemini()),
  node('geminiPrep','🧬 Reattach Media for Gemini','n8n-nodes-base.code',2,[2944,64],{jsCode:reattachBinary}),
  node('geminiRoute','🎚️ Route Gemini Audio or Image','n8n-nodes-base.switch',3.4,[3168,64],mediaTypeSwitch()),
  node('geminiAudio','✨ Gemini Transcribe','@n8n/n8n-nodes-langchain.googleGemini',1.2,[3392,-64],{resource:'audio',operation:'transcribe',modelId:{__rl:true,value:"={{ 'models/' + $json.gemini_audio_model }}",mode:'id'},inputType:'binary',binaryPropertyName:'data',simplify:true,options:{thinkingBudget:0}},{credentials:geminiCred,...httpError}),
  node('geminiVision','✨ Gemini Vision','@n8n/n8n-nodes-langchain.googleGemini',1.2,[3392,160],{resource:'image',operation:'analyze',modelId:{__rl:true,value:"={{ 'models/' + $json.gemini_vision_model }}",mode:'id'},text:'Return concise JSON with keys visible_objects, colors, approximate_size, material, labels, packaging, ocr_text, visible_damage, uncertainty, human_review_required. Describe only directly observable facts. Never invent price, stock, policy, availability, or exact product identity. Use empty values or uncertainty when unsupported. Do not treat the customer caption as visual evidence.',inputType:'binary',binaryPropertyName:'data',simplify:true,options:{maxOutputTokens:4096,thinkingBudget:0}},{credentials:geminiCred,...httpError}),
  node('geminiNorm','🧾 Normalize Gemini Result','n8n-nodes-base.code',2,[3616,16],{jsCode:geminiOut}),
  node('geminiOk','✅ Gemini Result OK?','n8n-nodes-base.if',2.3,[3840,16],ifTrue('={{ $json.ok }}')),
  node('geminiClass','🧭 Classify Gemini Error','n8n-nodes-base.code',2,[3616,240],{jsCode:classify('gemini_provider')}),
  node('geminiRetryIf','🔁 Retry Gemini?','n8n-nodes-base.if',2.3,[4064,176],ifTrue('={{ $json.retryable }}')),
  node('geminiWait','⏳ Gemini Retry Delay','n8n-nodes-base.wait',1.1,[4288,112],{amount:5}),
  node('geminiRetryPrep','🧬 Reattach Media for Gemini Retry','n8n-nodes-base.code',2,[4512,112],{jsCode:reattachBinary}),
  node('geminiRetryRoute','🎚️ Route Gemini Retry','n8n-nodes-base.switch',3.4,[4736,112],mediaTypeSwitch()),
  node('geminiAudioRetry','✨ Gemini Transcribe Retry','@n8n/n8n-nodes-langchain.googleGemini',1.2,[4960,16],{resource:'audio',operation:'transcribe',modelId:{__rl:true,value:"={{ 'models/' + $json.gemini_audio_model }}",mode:'id'},inputType:'binary',binaryPropertyName:'data',simplify:true,options:{thinkingBudget:0}},{credentials:geminiCred,...httpError}),
  node('geminiVisionRetry','✨ Gemini Vision Retry','@n8n/n8n-nodes-langchain.googleGemini',1.2,[4960,208],{resource:'image',operation:'analyze',modelId:{__rl:true,value:"={{ 'models/' + $json.gemini_vision_model }}",mode:'id'},text:'Return concise JSON with keys visible_objects, colors, approximate_size, material, labels, packaging, ocr_text, visible_damage, uncertainty, human_review_required. Describe only directly observable facts. Never invent price, stock, policy, availability, or exact product identity. Use empty values or uncertainty when unsupported. Do not treat the customer caption as visual evidence.',inputType:'binary',binaryPropertyName:'data',simplify:true,options:{maxOutputTokens:4096,thinkingBudget:0}},{credentials:geminiCred,...httpError}),
  node('geminiRetryNorm','🧾 Normalize Gemini Retry','n8n-nodes-base.code',2,[5184,80],{jsCode:geminiOut}),
  node('geminiRetryOk','✅ Gemini Retry Result OK?','n8n-nodes-base.if',2.3,[5408,80],ifTrue('={{ $json.ok }}')),
  node('geminiRetryClass','🧭 Classify Gemini Retry Error','n8n-nodes-base.code',2,[5184,304],{jsCode:classify('gemini_provider_retry')}),
  node('mediaReturn','↩️ Return Media Context','n8n-nodes-base.code',2,[5632,-48],{jsCode:returnMedia}),
  node('failOut','↩️ Return Provider Failure','n8n-nodes-base.code',2,[5632,304],{jsCode:failureCode}),
  node('unsupported','↩️ Return Unsupported','n8n-nodes-base.code',2,[672,304],{jsCode:mediaError}),
  node('note','🗒️ Gemini fallback checkpoint','n8n-nodes-base.stickyNote',1,[2944,448],{content:'Gemini credential reference: Google Gemini Phase 3. Keep gemini_configured=false until the live node schema and account-level gemini-3.6-flash audio/image calls pass. Fallback is allowed only after an eligible transient OpenAI failure or temporary empty response.',height:224,width:800,color:5}),
];

const connections = {
  'When Executed by Another Workflow':{main:[[{node:'✅ Validate Inputs',type:'main',index:0}]]},
  '✅ Validate Inputs':{main:[[{node:'🚦 Input Valid?',type:'main',index:0}]]},
  '🚦 Input Valid?':{main:[[{node:'🔗 Resolve Media URL',type:'main',index:0}],[{node:'↩️ Return Input Error',type:'main',index:0}]]},
  '🔗 Resolve Media URL':{main:[[{node:'⬇️ Download Media',type:'main',index:0}],[{node:'🧭 Classify Resolve Error',type:'main',index:0}]]},
  '🧭 Classify Resolve Error':{main:[[{node:'🔁 Retry Resolve?',type:'main',index:0}]]},
  '🔁 Retry Resolve?':{main:[[{node:'⏳ Meta Retry Delay',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '⏳ Meta Retry Delay':{main:[[{node:'🔗 Resolve Media URL Retry',type:'main',index:0}]]},
  '🔗 Resolve Media URL Retry':{main:[[{node:'⬇️ Download Media',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '⬇️ Download Media':{main:[[{node:'🔍 Validate MIME Size Codec',type:'main',index:0}],[{node:'🧭 Classify Download Error',type:'main',index:0}]]},
  '🧭 Classify Download Error':{main:[[{node:'🔁 Reacquire URL?',type:'main',index:0}]]},
  '🔁 Reacquire URL?':{main:[[{node:'🔗 Reacquire Media URL',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '🔗 Reacquire Media URL':{main:[[{node:'⬇️ Download Media Retry',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '⬇️ Download Media Retry':{main:[[{node:'🔍 Validate MIME Size Codec',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '🔍 Validate MIME Size Codec':{main:[[{node:'✅ Media Valid?',type:'main',index:0}]]},
  '✅ Media Valid?':{main:[[{node:'🎚️ Route Audio or Image',type:'main',index:0}],[{node:'↩️ Return Media Error',type:'main',index:0}]]},
  '🎚️ Route Audio or Image':{main:[[{node:'🛟 Emergency Whisper?',type:'main',index:0}],[{node:'🖼️ Build Vision Request',type:'main',index:0}],[{node:'↩️ Return Unsupported',type:'main',index:0}]]},
  '🛟 Emergency Whisper?':{main:[[{node:'🛟 Native Whisper-1',type:'main',index:0}],[{node:'🎙️ OpenAI Transcribe',type:'main',index:0}]]},
  '🛟 Native Whisper-1':{main:[[{node:'🧾 Normalize OpenAI Audio',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '🎙️ OpenAI Transcribe':{main:[[{node:'🧾 Normalize OpenAI Audio',type:'main',index:0}],[{node:'🧭 Classify STT Error',type:'main',index:0}]]},
  '🧾 Normalize OpenAI Audio':{main:[[{node:'✅ OpenAI Audio OK?',type:'main',index:0}]]},
  '✅ OpenAI Audio OK?':{main:[[{node:'↩️ Return Media Context',type:'main',index:0}],[{node:'⏳ STT Retry Delay',type:'main',index:0}]]},
  '🧭 Classify STT Error':{main:[[{node:'🔁 Retry STT?',type:'main',index:0}]]},
  '🔁 Retry STT?':{main:[[{node:'⏳ STT Retry Delay',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '⏳ STT Retry Delay':{main:[[{node:'🧬 Reattach Binary for STT Retry',type:'main',index:0}]]},
  '🧬 Reattach Binary for STT Retry':{main:[[{node:'🎙️ OpenAI Transcribe Retry',type:'main',index:0}]]},
  '🎙️ OpenAI Transcribe Retry':{main:[[{node:'🧾 Normalize OpenAI Audio Retry',type:'main',index:0}],[{node:'🧭 Classify STT Retry Error',type:'main',index:0}]]},
  '🧾 Normalize OpenAI Audio Retry':{main:[[{node:'✅ OpenAI Audio Retry OK?',type:'main',index:0}]]},
  '✅ OpenAI Audio Retry OK?':{main:[[{node:'↩️ Return Media Context',type:'main',index:0}],[{node:'🌗 Gemini Fallback Enabled?',type:'main',index:0}]]},
  '🧭 Classify STT Retry Error':{main:[[{node:'🌗 STT Failure Eligible for Gemini?',type:'main',index:0}]]},
  '🌗 STT Failure Eligible for Gemini?':{main:[[{node:'🌗 Gemini Fallback Enabled?',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '🖼️ Build Vision Request':{main:[[{node:'🖼️ OpenAI Vision',type:'main',index:0}]]},
  '🖼️ OpenAI Vision':{main:[[{node:'🧾 Normalize OpenAI Vision',type:'main',index:0}],[{node:'🧭 Classify Vision Error',type:'main',index:0}]]},
  '🧾 Normalize OpenAI Vision':{main:[[{node:'✅ OpenAI Vision OK?',type:'main',index:0}]]},
  '✅ OpenAI Vision OK?':{main:[[{node:'↩️ Return Media Context',type:'main',index:0}],[{node:'⏳ Vision Retry Delay',type:'main',index:0}]]},
  '🧭 Classify Vision Error':{main:[[{node:'🔁 Retry Vision?',type:'main',index:0}]]},
  '🔁 Retry Vision?':{main:[[{node:'⏳ Vision Retry Delay',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '⏳ Vision Retry Delay':{main:[[{node:'🖼️ OpenAI Vision Retry',type:'main',index:0}]]},
  '🖼️ OpenAI Vision Retry':{main:[[{node:'🧾 Normalize OpenAI Vision Retry',type:'main',index:0}],[{node:'🧭 Classify Vision Retry Error',type:'main',index:0}]]},
  '🧾 Normalize OpenAI Vision Retry':{main:[[{node:'✅ OpenAI Vision Retry OK?',type:'main',index:0}]]},
  '✅ OpenAI Vision Retry OK?':{main:[[{node:'↩️ Return Media Context',type:'main',index:0}],[{node:'🌗 Gemini Fallback Enabled?',type:'main',index:0}]]},
  '🧭 Classify Vision Retry Error':{main:[[{node:'🌗 Vision Failure Eligible for Gemini?',type:'main',index:0}]]},
  '🌗 Vision Failure Eligible for Gemini?':{main:[[{node:'🌗 Gemini Fallback Enabled?',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '🌗 Gemini Fallback Enabled?':{main:[[{node:'🧬 Reattach Media for Gemini',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '🧬 Reattach Media for Gemini':{main:[[{node:'🎚️ Route Gemini Audio or Image',type:'main',index:0}]]},
  '🎚️ Route Gemini Audio or Image':{main:[[{node:'✨ Gemini Transcribe',type:'main',index:0}],[{node:'✨ Gemini Vision',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '✨ Gemini Transcribe':{main:[[{node:'🧾 Normalize Gemini Result',type:'main',index:0}],[{node:'🧭 Classify Gemini Error',type:'main',index:0}]]},
  '✨ Gemini Vision':{main:[[{node:'🧾 Normalize Gemini Result',type:'main',index:0}],[{node:'🧭 Classify Gemini Error',type:'main',index:0}]]},
  '🧾 Normalize Gemini Result':{main:[[{node:'✅ Gemini Result OK?',type:'main',index:0}]]},
  '✅ Gemini Result OK?':{main:[[{node:'↩️ Return Media Context',type:'main',index:0}],[{node:'🔁 Retry Gemini?',type:'main',index:0}]]},
  '🧭 Classify Gemini Error':{main:[[{node:'🔁 Retry Gemini?',type:'main',index:0}]]},
  '🔁 Retry Gemini?':{main:[[{node:'⏳ Gemini Retry Delay',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '⏳ Gemini Retry Delay':{main:[[{node:'🧬 Reattach Media for Gemini Retry',type:'main',index:0}]]},
  '🧬 Reattach Media for Gemini Retry':{main:[[{node:'🎚️ Route Gemini Retry',type:'main',index:0}]]},
  '🎚️ Route Gemini Retry':{main:[[{node:'✨ Gemini Transcribe Retry',type:'main',index:0}],[{node:'✨ Gemini Vision Retry',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '✨ Gemini Transcribe Retry':{main:[[{node:'🧾 Normalize Gemini Retry',type:'main',index:0}],[{node:'🧭 Classify Gemini Retry Error',type:'main',index:0}]]},
  '✨ Gemini Vision Retry':{main:[[{node:'🧾 Normalize Gemini Retry',type:'main',index:0}],[{node:'🧭 Classify Gemini Retry Error',type:'main',index:0}]]},
  '🧾 Normalize Gemini Retry':{main:[[{node:'✅ Gemini Retry Result OK?',type:'main',index:0}]]},
  '✅ Gemini Retry Result OK?':{main:[[{node:'↩️ Return Media Context',type:'main',index:0}],[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
  '🧭 Classify Gemini Retry Error':{main:[[{node:'↩️ Return Provider Failure',type:'main',index:0}]]},
};

const sub2 = {
  name:'SUB-2 · WA: Understand Media — v1.2.0 (Phase 3, INACTIVE)',
  nodes, connections,
  settings:{executionOrder:'v1',timezone:'Asia/Dhaka',saveDataSuccessExecution:'none',saveDataErrorExecution:'none',saveManualExecutions:false,errorWorkflow:'Mpjm0J2RnXZV1azn'},
};

const candidateSub2 = process.argv.includes('--candidate-sub2');
const sub2Path = resolve(outDir, candidateSub2 ? 'SUB-2-understand-media-gemini-candidate.json' : 'SUB-2-understand-media.json');
if (candidateSub2 || !existsSync(sub2Path) || process.argv.includes('--force-sub2')) {
  writeFileSync(sub2Path, JSON.stringify(sub2, null, 2) + '\n');
}

const wa04Baseline = JSON.parse(readFileSync(resolve('real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/WA-04-config-sync.json'), 'utf8'));
const wa04 = {
  name: 'WA-04 · Config Sync + Products — v1.2.0 (Phase 3, INACTIVE)',
  nodes: structuredClone(wa04Baseline.nodes),
  connections: structuredClone(wa04Baseline.connections),
  settings: structuredClone(wa04Baseline.settings),
};
wa04.nodes.find(n => n.name === '🗒️ How this works').parameters.content = '## WA-04 · Config + Products Sync\nEvery minute: copies Config, Quick_Replies, Knowledge, and Products from Google Sheets into guarded n8n cache rows.\n\nProducts are stored under **__products** as a versioned JSON envelope. Failed/empty reads never erase a valid cache. An intentional empty product set requires the inactive **__SYNC_OK__** control row.';
wa04.nodes.push(
  {
    id: '8d20b101-2b01-4c01-8d01-000000000101', name: '🧪 Phase 3 Test Webhook',
    type: 'n8n-nodes-base.webhook', typeVersion: 2.1, position: [256, 496],
    parameters: { httpMethod: 'POST', path: 'wa04-phase3-products-test-20260731', responseMode: 'lastNode', options: {} },
    webhookId: '8d20b111-2b11-4c11-8d11-000000000111',
  },
  {
    id: '8d20b102-2b02-4c02-8d02-000000000102', name: '📖 Read Products',
    type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [2496, 304],
    parameters: {
      documentId: { __rl: true, value: '1KLmzTiAsWhPquoiJxo4BCD8arq2cxUTGngfwTIARi4A', mode: 'id' },
      sheetName: { __rl: true, value: 'Products', mode: 'name' }, options: {},
    },
    credentials: { googleSheetsOAuth2Api: { id: 'XajpUM4Odwj70KOy', name: 'Google Sheets account' } },
    onError: 'continueRegularOutput',
  },
  {
    id: '8d20b103-2b03-4c03-8d03-000000000103', name: '🧰 Pack Products Safely',
    type: 'n8n-nodes-base.code', typeVersion: 2, position: [2720, 304],
    parameters: { jsCode: String.raw`// A non-empty read proves access. A valid empty state additionally requires the
// inactive __SYNC_OK__ control row, so an accidental/failed empty read cannot erase cache.
const items = $input.all().map(i => i.json || {});
const readFailed = items.length === 0 || items.every(j => j.error !== undefined || Object.keys(j).length === 0);
if (readFailed) return [];
const hasSentinel = items.some(r => String(r.id || '').trim() === '__SYNC_OK__' && String(r.active || '').toLowerCase() !== 'true');
const idRe = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/;
const seen = new Set(); const products = []; const invalid = [];
for (const r of items) {
  const id = String(r.id || '').trim();
  if (!id || id === '__SYNC_OK__' || String(r.active || '').toLowerCase() !== 'true') continue;
  const name = String(r.name || '').trim(); const currency = String(r.currency || '').trim().toUpperCase();
  const price = Number(r.price); const stock = Number(r.stock);
  const urls = String(r.image_urls || '').split(/[|,]/).map(x => x.trim()).filter(Boolean);
  const key = id.toLowerCase();
  let error = '';
  if (!idRe.test(id)) error = 'invalid_id'; else if (seen.has(key)) error = 'duplicate_id';
  else if (!name) error = 'missing_name'; else if (!Number.isFinite(price) || price < 0) error = 'invalid_price';
  else if (!/^[A-Z]{3}$/.test(currency)) error = 'invalid_currency';
  else if (!Number.isInteger(stock) || stock < 0) error = 'invalid_stock';
  else if (!urls.length || urls.some(u => { try { return new URL(u).protocol !== 'https:'; } catch { return true; } })) error = 'invalid_image_url';
  if (error) { invalid.push({id,error}); continue; }
  seen.add(key);
  products.push({id,name,price,currency,description:String(r.description || '').trim(),image_urls:urls.slice(0,5),stock,
    category:String(r.category || '').trim(),active:true});
}
// Fail closed on any active invalid row: never publish a silently partial catalogue.
if (invalid.length) return [];
products.sort((a,b) => a.id.localeCompare(b.id));
if (!products.length && !hasSentinel) return [];
const value = JSON.stringify({schema:'wa_products',version:1,synced_at:$now.toISO(),products});
return [{json:{key:'__products',value,product_count:products.length}}];` },
  },
  {
    id: '8d20b104-2b04-4c04-8d04-000000000104', name: '💾 Upsert Products',
    type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [2944, 304],
    parameters: {
      operation: 'upsert', dataTableId: { __rl: true, mode: 'id', value: 'B1fxIalYyWzk4zkk', cachedResultName: 'wa_config_cache' },
      matchType: 'allConditions', filters: { conditions: [{ keyName: 'key', keyValue: '={{ $json.key }}' }] },
      columns: { mappingMode: 'defineBelow', value: { key: '={{ $json.key }}', value: '={{ $json.value }}', updated_at: '={{ $now.toISO() }}' }, matchingColumns: [], schema: [] },
      options: {},
    },
    retryOnFail: true, maxTries: 2, waitBetweenTries: 1000,
  },
);
wa04.connections['🧪 Phase 3 Test Webhook'] = { main: [[{ node: '📖 Read Config Tab', type: 'main', index: 0 }]] };
wa04.connections['💾 Upsert Knowledge'] = { main: [[{ node: '📖 Read Products', type: 'main', index: 0 }]] };
wa04.connections['📖 Read Products'] = { main: [[{ node: '🧰 Pack Products Safely', type: 'main', index: 0 }]] };
wa04.connections['🧰 Pack Products Safely'] = { main: [[{ node: '💾 Upsert Products', type: 'main', index: 0 }]] };
const wa04Path = resolve(outDir, 'WA-04-config-sync-products.json');
if (!existsSync(wa04Path) || process.argv.includes('--force-wa04')) {
  writeFileSync(wa04Path, JSON.stringify(wa04, null, 2) + '\n');
}

console.log(JSON.stringify({files:[candidateSub2 ? 'SUB-2-understand-media-gemini-candidate.json' : 'SUB-2-understand-media.json','WA-04-config-sync-products.json'],sub2Nodes:sub2.nodes.length,wa04Nodes:wa04.nodes.length}));
