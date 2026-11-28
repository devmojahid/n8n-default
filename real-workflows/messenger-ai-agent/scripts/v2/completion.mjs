// Phase 8 — completion against the initial production plan (2026-10-23).
// Everything new is owner-controlled from the Config tab (defaults keep today's behaviour unless noted).
import { node, hasNode, patchCode, connect, disconnect, addNode } from '../lib/wf.mjs';
import { SIDE_EFFECT_LOG } from './port-hotfixes.mjs';

// Config keys the bot now reads (also appended to the Config tab by FB-04 · Sheet Doctor).
export const NEW_CONFIG_KEYS = ['timezone', 'transcribeModel', 'transcribePrompt', 'transcribeFailText', 'visionPrompt', 'retentionDays',
  'productImagesOn', 'customerSheetControlOn', 'handoffOnLowConfidence'];
// Per-language owner wording: text_<key>_<en|bn|banglish|hi> and chips_<en|bn|banglish|hi> (chips separated by "|").
export const OWNER_TEXT_KEY = /^(?:text_[a-zA-Z]+_(?:en|bn|banglish|hi)|chips_(?:en|bn|banglish|hi))$/;
const OWNER_TEXT_KEY_SRC = '/^(?:text_[a-zA-Z]+_(?:en|bn|banglish|hi)|chips_(?:en|bn|banglish|hi))$/';
const T = { events: 'UrxsHcSozoKcDD5y', turns: 'Yzi2QOKFb8zt5Yee', inbox: 'veNa7qxabo60ABkc', followups: 'RtFN44DBEBq6YOvO', state: 'xu57AN4YfBMPqKLo' };
const SHEET_ID = '1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac';
const M1 = "$('M1 · Plan Media').item.json.cfg";

export const TRANSCRIBE_PROMPT = `={{ ${M1}.transcribePrompt || ('Customer voice message to ' + (${M1}.businessName || 'an online shop') + ' on Facebook Messenger. The speaker may use Bangla, Banglish or English and may mention products, prices in taka, delivery areas and phone numbers.') }}`;
export const VISION_PROMPT = `={{ ${M1}.visionPrompt || ('You help ' + (${M1}.businessName || 'a small online business') + ' answer customers on Facebook Messenger. Describe this customer photo in under 70 words, in English. If it shows a product, state the product type, brand, model and colour if visible, and copy any readable text or price. If it is a screenshot (for example a payment receipt or a chat), summarise the key details. Do not guess brands you cannot see.') }}`;

const ifNode = (id, left) => ({ conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and',
  conditions: [{ id, leftValue: left, rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }] }, options: {} });
const table = (id, name) => ({ __rl: true, mode: 'id', value: id, cachedResultName: name });

export const CUSTOMER_CONTROL_CODE = String.raw`
// Customers tab → bot: ai_enabled = FALSE pauses the AI for that customer; TRUE/blank gives it back.
// Only rows this lane paused (pause_reason=owner_sheet) are ever resumed; opt-outs stay untouched.
const cfgRows=$('Cache · Read Config').all().map((i)=>i.json||{});
const cfgVal=(k)=>{const r=cfgRows.find((x)=>String(x.key||'').trim()===k);return r?String(r.value??'').trim().toLowerCase():'';};
const on=cfgVal('customerSheetControlOn')!=='false';
const sheet=$('C1 · Read Customers Tab').all().map((i)=>i.json||{});
if(sheet.some((r)=>r.error))return [];// unreadable sheet: change nothing
const OFF=/^(?:false|no|off|0|pause|paused)$/i;const TRUE=/^(?:true|yes|1)$/i;
const isMessenger=(k)=>/^messenger:\d+:\d+$/.test(k);
const want=new Set(on?sheet.filter((r)=>isMessenger(String(r.wa_id||'').trim())&&OFF.test(String(r.ai_enabled??'').trim())&&!TRUE.test(String(r.opt_out??'').trim()))
  .map((r)=>String(r.wa_id).trim()):[]);
const held=$('C2 · Read Sheet-Paused State').all().map((i)=>i.json||{}).filter((r)=>!r.error&&isMessenger(String(r.wa_id||''))&&String(r.pause_reason||'')==='owner_sheet');
const heldKeys=new Set(held.map((r)=>String(r.wa_id)));
const sheetHasRows=sheet.some((r)=>isMessenger(String(r.wa_id||'').trim()));
const out=[];
for(const k of want)if(!heldKeys.has(k))out.push({json:{c_wa_id:k,c_ai_enabled:false,c_pause_reason:'owner_sheet',c_change:'pause'}});
if(sheetHasRows||!on)for(const k of heldKeys)if(!want.has(k))out.push({json:{c_wa_id:k,c_ai_enabled:true,c_pause_reason:'',c_change:'resume'}});
return out.slice(0,200);`;

export function completion(wf) {
  // 1. Config allowlists: new keys + per-language owner wording reach every node (live turn + cache snapshot).
  const keyList = NEW_CONFIG_KEYS.map((k) => JSON.stringify(k)).join(',');
  patchCode(wf, '14 · Expand Messenger Events', '"dailyReportOn"]);', '"dailyReportOn",' + keyList + ']);\nconst OWNER_TEXT_KEY=' + OWNER_TEXT_KEY_SRC + ';');
  patchCode(wf, '14 · Expand Messenger Events', 'if (!publicConfigKeys.has(key) || sensitiveConfigKey.test(key)) continue;',
    'if ((!publicConfigKeys.has(key) && !OWNER_TEXT_KEY.test(key)) || sensitiveConfigKey.test(key)) continue;');
  patchCode(wf, 'Cache · Build Complete Snapshot', '"dailyReportOn"]);', '"dailyReportOn",' + keyList + ']);\nconst OWNER_TEXT_KEY=' + OWNER_TEXT_KEY_SRC + ';');
  patchCode(wf, 'Cache · Build Complete Snapshot', ".filter(r=>safeKeys.has(String(r.key||'').trim()))",
    ".filter(r=>{const k=String(r.key||'').trim();return (safeKeys.has(k)||OWNER_TEXT_KEY.test(k))&&!/(?:secret|password|access[_-]?token|api[_-]?key)/i.test(k);})");

  // 2. Prompt: Hindi contract, owner time zone, product photos on request.
  patchCode(wf, '19 · Build AI Prompt', "  UNKNOWN:'Reply in the same language",
    "  HINDI_SCRIPT:'Reply in Hindi (Devanagari script) only. Product names and prices may stay in English letters.',\n  UNKNOWN:'Reply in the same language");
  patchCode(wf, '19 · Build AI Prompt', "const now=new Date().toLocaleString('en-GB',{timeZone:'Asia/Dhaka',",
    "const tz=(()=>{const z=String(cfg.timezone||'Asia/Dhaka').trim();try{new Intl.DateTimeFormat('en-GB',{timeZone:z});return z;}catch(e){return 'Asia/Dhaka';}})();\n" +
    "  const now=new Date().toLocaleString('en-GB',{timeZone:tz,");
  patchCode(wf, '19 · Build AI Prompt', "'Current date/time in Bangladesh: '+now+'.'", "'Current local date/time ('+tz+'): '+now+'.'");
  patchCode(wf, '19 · Build AI Prompt', 'const withImages=realProducts(cfg.products).some((p)=>firstImage(p));',
    "const withImages=realProducts(cfg.products).some((p)=>firstImage(p));const photosOn=withImages&&String(cfg.productImagesOn??'true').toLowerCase()!=='false';");
  patchCode(wf, '19 · Build AI Prompt', "Only say you are showing products or pictures when you put their ids in show_products.'",
    "Only say you are showing products or pictures when you put their ids in show_products.'+(photosOn?' PRODUCT PHOTOS: when the customer asks to see the photos or pictures of ONE specific product, put that product id in send_images_of; its photos are sent right after your reply, so say they are coming.':'')");
  patchCode(wf, '19 · Build AI Prompt', "+(withImages?'ids from PRODUCTS TAB to show as picture cards when the customer is browsing or comparing, max 10':'always empty')+').'",
    "+(withImages?'ids from PRODUCTS TAB to show as picture cards when the customer is browsing or comparing, max 10':'always empty')+'), send_images_of ('+(photosOn?'one product id whose photos the customer asked to see, else empty':'always empty')+').'");
  const schema = JSON.parse(node(wf, '40 · Structured Output').parameters.inputSchema);
  schema.properties.send_images_of ??= { type: 'string', description: 'One product id from the PRODUCTS TAB whose photos the customer asked to see. Empty otherwise.' };
  node(wf, '40 · Structured Output').parameters.inputSchema = JSON.stringify(schema, null, 2);

  // 3. Normalizer: optional low-confidence handoff (Config handoffOnLowConfidence, default off) + validated photo request.
  patchCode(wf, '42 · Normalize AI', 'const wantsHuman=model.needs_human===true; // low confidence is logged only (calibration is unreliable)',
    "const wantsHuman=model.needs_human===true||(String(cfg.handoffOnLowConfidence??'').toLowerCase()==='true'&&lowConfidence&&!modelError); // default: low confidence is logged only (calibration is unreliable)");
  patchCode(wf, '42 · Normalize AI', '.filter((id)=>imgIds.has(id)).slice(0,10):[];',
    ".filter((id)=>imgIds.has(id)).slice(0,10):[];\n  const photoProduct=plain&&String(cfg.productImagesOn??'true').toLowerCase()!=='false'&&String(model.send_images_of||'').trim()?realProducts(cfg.products).find((p)=>String(p.id)===String(model.send_images_of).trim()):null;\n  const productImages=photoProduct?allImages(photoProduct,10):[];");
  patchCode(wf, '42 · Normalize AI', 'product_cards:cards,handoff_active:needs,', 'product_cards:cards,product_images:productImages,handoff_active:needs,');

  // 4. Deterministic matcher: owner chips, product photos on request, fixed media fallbacks (no AI call).
  patchCode(wf, '74 · Deterministic Sheet Match', 'quickReplies=defaultChips(mode);', 'quickReplies=defaultChips(mode,cfg);');
  patchCode(wf, '74 · Deterministic Sheet Match', 'const p=pickProduct(j.user_text,cfg.products,mode);', 'const p=pickProduct(j.user_text,cfg.products,mode,cfg);');
  // Card stock labels and buttons honour owner wording too (text_inStock_bn, text_btnOrder_en, ...).
  patchCode(wf, '25 · Build Send Envelope', "(String(p.stock).toLowerCase()==='true'||Number(p.stock)>0)?say('inStock',mode):say('outOfStock',mode);",
    "(String(p.stock).toLowerCase()==='true'||Number(p.stock)>0)?say('inStock',mode,cfg):say('outOfStock',mode,cfg);");
  patchCode(wf, '25 · Build Send Envelope', "title:say('btnOrder',mode).slice(0,20)", "title:say('btnOrder',mode,cfg).slice(0,20)");
  patchCode(wf, '25 · Build Send Envelope', "title:say('btnDetails',mode).slice(0,20)", "title:say('btnDetails',mode,cfg).slice(0,20)");
  patchCode(wf, '74 · Deterministic Sheet Match', "  if(j.media_kind&&j.media_kind!=='audio'){",
    "  if(j.media_fixed_key&&Number(j.buffer_count||1)<=1){const fm=String(j.language_mode||'UNKNOWN');\n" +
    "    out.push({json:{...j,language_mode:fm,deterministic_reply:true,reply_text:clean(say(String(j.media_fixed_key),fm,cfg),max),quick_replies:null,product_cards:[],product_images:[],action:'quick',intent:'media_fallback',confidence:1,needs_human:false}});continue;}\n" +
    "  if(j.media_kind&&j.media_kind!=='audio'){");
  patchCode(wf, '74 · Deterministic Sheet Match', "  let reply='';let intent='';let quickReplies=null;", "  let reply='';let intent='';let quickReplies=null;let images=[];");
  patchCode(wf, '74 · Deterministic Sheet Match', "if(p){reply=clean(p.reply,max);intent='product';}",
    "if(p){reply=clean(p.reply,max);intent='product';if(PHOTO_REQUEST.test(String(j.user_text||''))&&String(cfg.productImagesOn??'true').toLowerCase()!=='false')images=allImages(p.product,10);}");
  patchCode(wf, '74 · Deterministic Sheet Match', 'quick_replies:quickReplies,product_cards:cards,', 'quick_replies:quickReplies,product_cards:cards,product_images:images,');

  // 5. Media: fixed owner texts when media understanding is off / a voice note cannot be transcribed.
  patchCode(wf, 'M1 · Plan Media', 'out.push({json:{...j,media_kind:kind,media_url:url,media_note:note,image_count:images.length}});',
    "const fixed=!on&&atts.some((a)=>a&&!a.sticker_id&&['image','audio','video','file'].includes(String(a.type||'')))?'unsupported':'';\n" +
    '  out.push({json:{...j,media_kind:kind,media_url:url,media_note:note,image_count:images.length,media_fixed_key:fixed}});');
  patchCode(wf, 'M8 · Voice To Text', "{media_kind:'audio',media_failed:true}", "{media_kind:'audio',media_failed:true,media_fixed_key:'transcribeFail'}");
  patchCode(wf, '66 · Prepare Messenger Buffer', 'voice_note:j.voice_note})', "voice_note:j.voice_note,media_fixed_key:j.media_fixed_key||''})");
  node(wf, 'M4 · Describe Photo').parameters.text = VISION_PROMPT;
  // Voice: gpt-4o-transcribe (much better Bangla than whisper-1) via the OpenAI REST API with a context prompt.
  // Never send voiceLang as `language` ('bn' returns 400); the model detects the language itself.
  const m7 = node(wf, 'M7 · Transcribe Voice');
  Object.assign(m7, { type: 'n8n-nodes-base.httpRequest', typeVersion: 4.4, onError: 'continueErrorOutput', parameters: {
    method: 'POST', url: 'https://api.openai.com/v1/audio/transcriptions', authentication: 'predefinedCredentialType', nodeCredentialType: 'openAiApi',
    sendBody: true, contentType: 'multipart-form-data', bodyParameters: { parameters: [
      { parameterType: 'formBinaryData', name: 'file', inputDataFieldName: 'data' },
      { parameterType: 'formData', name: 'model', value: `={{ ${M1}.transcribeModel || 'gpt-4o-transcribe' }}` },
      { parameterType: 'formData', name: 'prompt', value: TRANSCRIBE_PROMPT },
      { parameterType: 'formData', name: 'response_format', value: 'json' }] },
    options: { timeout: 30000, response: { response: { responseFormat: 'json' } } } } });

  // 6. Product photos: sent right after the accepted reply (one image, or up to 10 in one message).
  patchCode(wf, '25 · Build Send Envelope', "  const THANKS=",
    "  const imgUrls=[...new Set((Array.isArray(j.product_images)?j.product_images:[]).map(String))].filter((u)=>/^https:\\/\\/\\S+$/i.test(u)).slice(0,10);\n" +
    "  const imagesPayload=allowed&&imgUrls.length?{recipient:{id:psid},messaging_type:'RESPONSE',message:imgUrls.length===1?{attachment:{type:'image',payload:{url:imgUrls[0],is_reusable:true}},metadata:botTag}:{attachments:imgUrls.map((url)=>({type:'image',payload:{url}})),metadata:botTag}}:null;\n" +
    "  const THANKS=");
  patchCode(wf, '25 · Build Send Envelope', 'has_product_cards:Boolean(cardsPayload),',
    "has_product_cards:Boolean(cardsPayload),images_payload_json:imagesPayload?JSON.stringify(imagesPayload):'',has_product_images:Boolean(imagesPayload),");
  const c50 = node(wf, '50c · Send Product Cards'); const [x50, y50] = node(wf, '50b · Has Product Cards?').position;
  addNode(wf, { name: '50f · Has Product Photos?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [x50, y50 + 400], parameters: ifNode('50f-has-photos', '={{ $json.has_product_images }}') });
  addNode(wf, { name: '50g · Send Product Photos', type: c50.type, typeVersion: c50.typeVersion, position: [x50 + 224, y50 + 400], credentials: structuredClone(c50.credentials),
    onError: 'continueErrorOutput', retryOnFail: false, parameters: { ...structuredClone(c50.parameters), jsonBody: '={{ $json.images_payload_json }}' } });
  connect(wf, '53 · Provider Accepted?', '50f · Has Product Photos?', { output: 0 });
  connect(wf, '50f · Has Product Photos?', '50g · Send Product Photos');
  connect(wf, '50g · Send Product Photos', SIDE_EFFECT_LOG, { output: 1 });

  // 7. Customers tab ai_enabled is owner-controlled (checked every 5 minutes with the config cache).
  const r3 = node(wf, 'R3 · Sync Customers Sheet').parameters.columns;
  delete r3.value.ai_enabled; for (const s of r3.schema) if (s.id === 'ai_enabled') s.removed = true;
  const [xp, yp] = node(wf, 'Cache · Publish Complete Snapshot').position; const cfgRead = node(wf, 'Cache · Read Config');
  addNode(wf, { name: 'C1 · Read Customers Tab', type: 'n8n-nodes-base.googleSheets', typeVersion: cfgRead.typeVersion, position: [xp + 224, yp],
    credentials: structuredClone(cfgRead.credentials), executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput', retryOnFail: true, maxTries: 2, waitBetweenTries: 2000,
    parameters: { documentId: { __rl: true, mode: 'id', value: SHEET_ID, cachedResultName: 'Messenger AI Agent' }, sheetName: { __rl: true, mode: 'name', value: 'Customers', cachedResultName: 'Customers' },
      options: { dataLocationOnSheet: { values: { rangeDefinition: 'detectAutomatically' } }, outputFormatting: { values: { general: 'UNFORMATTED_VALUE', date: 'FORMATTED_STRING' } } } } });
  addNode(wf, { name: 'C2 · Read Sheet-Paused State', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [xp + 448, yp], executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { operation: 'get', dataTableId: table(T.state, 'wa_state'), matchType: 'allConditions', filters: { conditions: [{ keyName: 'pause_reason', keyValue: 'owner_sheet' }] }, returnAll: true } });
  addNode(wf, { name: 'C3 · Plan Customer AI Switches', type: 'n8n-nodes-base.code', typeVersion: 2, position: [xp + 672, yp], parameters: { mode: 'runOnceForAllItems', jsCode: CUSTOMER_CONTROL_CODE } });
  addNode(wf, { name: 'C4 · Apply Customer AI Switch', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [xp + 896, yp], onError: 'continueErrorOutput',
    parameters: { operation: 'upsert', dataTableId: table(T.state, 'wa_state'), matchType: 'allConditions', filters: { conditions: [{ keyName: 'wa_id', keyValue: '={{ $json.c_wa_id }}' }] },
      columns: { mappingMode: 'defineBelow', value: { wa_id: '={{ $json.c_wa_id }}', ai_enabled: '={{ $json.c_ai_enabled }}', pause_reason: '={{ $json.c_pause_reason }}' }, matchingColumns: [], schema: [] }, options: {} } });
  connect(wf, 'Cache · Publish Complete Snapshot', 'C1 · Read Customers Tab');
  connect(wf, 'C1 · Read Customers Tab', 'C2 · Read Sheet-Paused State');
  connect(wf, 'C2 · Read Sheet-Paused State', 'C3 · Plan Customer AI Switches');
  connect(wf, 'C3 · Plan Customer AI Switches', 'C4 · Apply Customer AI Switch');
  connect(wf, 'C4 · Apply Customer AI Switch', SIDE_EFFECT_LOG, { output: 1 });

  // 7b. Customers tab shows when and why the bot is paused for a customer (paused_until, pause_reason).
  const [xr1, yr1] = node(wf, 'R1 · Read Customer Profiles').position;
  addNode(wf, { name: 'R1b · Read Messenger State', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [xr1 + 112, yr1 + 200], executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { operation: 'get', dataTableId: table(T.state, 'wa_state'), matchType: 'allConditions', filters: { conditions: [{ keyName: 'wa_id', condition: 'like', keyValue: 'messenger:%' }] }, returnAll: true } });
  disconnect(wf, 'R1 · Read Customer Profiles', 'R2 · Changed Customers');
  connect(wf, 'R1 · Read Customer Profiles', 'R1b · Read Messenger State');
  connect(wf, 'R1b · Read Messenger State', 'R2 · Changed Customers');
  patchCode(wf, 'R2 · Changed Customers', "const rows=$input.all().map((i)=>i.json||{}).filter((r)=>r&&r.customer_key);\nconst changed=rows.filter((r)=>!r.sheet_synced_at||(Date.parse(String(r.updated_at||''))||0)>(Date.parse(String(r.sheet_synced_at||''))||0));",
    "const rows=$('R1 · Read Customer Profiles').all().map((i)=>i.json||{}).filter((r)=>r&&r.customer_key);\n" +
    "const st=new Map($input.all().map((i)=>i.json||{}).filter((x)=>x&&x.wa_id).map((x)=>[String(x.wa_id),x]));const now=Date.now();\n" +
    "const REASON={handoff:'human requested (handoff)',handoff_pending:'human requested (handoff)',manual_reply:'owner replied in Page Inbox',admin_pause:'admin #pause',owner_sheet:'ai_enabled = FALSE in this tab',opt_out:'customer opted out'};\n" +
    "const pause=(r)=>{const x=st.get(String(r.customer_key))||{};const pu=Date.parse(String(x.paused_until||''))||0;const active=x.ai_enabled===false||pu>now;\n" +
    "  return {x,pu,active,until:pu>now?new Date(pu).toISOString():'',reason:active?(REASON[String(x.pause_reason||'')]||String(x.pause_reason||'paused')):''};};\n" +
    "const changed=rows.filter((r)=>{const synced=Date.parse(String(r.sheet_synced_at||''))||0;const p=pause(r);const stateTs=Date.parse(String(p.x.updatedAt||''))||0;\n" +
    "  return !synced||(Date.parse(String(r.updated_at||''))||0)>synced||stateTs>synced||(p.pu>synced&&p.pu<=now);});");
  patchCode(wf, 'R2 · Changed Customers', "return changed.slice(0,200).map((r)=>({json:{...r,", "return changed.slice(0,200).map((r)=>({json:{...r,sheet_paused_until:pause(r).until,sheet_pause_reason:pause(r).reason,");
  r3.value.paused_until = "={{ $json.sheet_paused_until || '' }}"; r3.value.pause_reason = "={{ $json.sheet_pause_reason || '' }}";
  for (const sc of r3.schema) if (sc.id === 'paused_until' || sc.id === 'pause_reason') delete sc.removed;

  // 8. Meta policy-enforcement (block/unblock) is CRITICAL in the error log and counted in the daily report.
  node(wf, '62 · Log Unsupported Event').parameters.columns.value.error_message =
    "={{ (/^POLICY_/.test(String($json.unsupported_reason || '')) ? 'CRITICAL ' : '') + ($json.unsupported_reason || 'UNSUPPORTED_MESSENGER_EVENT') }}";
  patchCode(wf, 'D4 · Build Daily Report', "'Handoffs: '+row.handoffs+' · Follow-ups sent: '+count('followup')+' · Errors: '+row.errors].join('\\n');",
    "'Handoffs: '+row.handoffs+' · Follow-ups sent: '+count('followup')+' · Errors: '+row.errors,\n" +
    "  ...(critical.length?['⚠️ CRITICAL: '+critical.length+' — '+[...new Set(critical.map((e)=>String(e.error_message||'').replace(/^CRITICAL\\s*/,'').slice(0,60)))].slice(0,3).join(' | ')+' (check Meta Page quality / token)']:[])].join('\\n');");
  patchCode(wf, 'D4 · Build Daily Report', 'const count=(t)=>ev.filter((e)=>e.type===t).length;',
    "const critical=errs.filter((e)=>/^CRITICAL/.test(String(e.error_message||'')));const count=(t)=>ev.filter((e)=>e.type===t).length;");

  // 9. Retention: nightly delete of conversation data older than retentionDays (default 90, 0 = keep forever, minimum 7).
  patchCode(wf, 'D4 · Build Daily Report', 'return [{json:{...row,report_text:text,',
    "const rd=Number(cfg.retentionDays===undefined||cfg.retentionDays===''?90:cfg.retentionDays);const retentionDays=Number.isFinite(rd)&&rd>0?Math.max(7,Math.round(rd)):0;\n" +
    "return [{json:{...row,retention_days:retentionDays,retention_cutoff:retentionDays?new Date(Date.now()-retentionDays*86400000).toISOString():'',report_text:text,");
  const [xd, yd] = node(wf, 'D4 · Build Daily Report').position;
  addNode(wf, { name: 'D8 · Retention On?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [xd + 224, yd + 280],
    parameters: ifNode('d8-retention-on', '={{ Number($json.retention_days) > 0 && !!$json.retention_cutoff }}') });
  const cutoff = "={{ $('D4 · Build Daily Report').first().json.retention_cutoff }}";
  const purge = [['D9a · Purge Old Events', T.events, 'messenger_events', 'ts'], ['D9b · Purge Old Memory', T.turns, 'messenger_turns', 'ts'],
    ['D9c · Purge Old Inbox', T.inbox, 'messenger_inbox_v1', 'accepted_at'], ['D9d · Purge Closed Follow-ups', T.followups, 'messenger_followups', 'updated_at']];
  let prev = 'D8 · Retention On?';
  purge.forEach(([name, id, tname, col], i) => {
    const conditions = [{ keyName: col, condition: 'lt', keyValue: cutoff }];
    if (id === T.followups) conditions.push({ keyName: 'status', condition: 'neq', keyValue: 'pending' });
    addNode(wf, { name, type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [xd + 448 + i * 224, yd + 280], executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
      parameters: { operation: 'deleteRows', dataTableId: table(id, tname), matchType: 'allConditions', filters: { conditions }, options: {} } });
    connect(wf, prev, name); prev = name;
  });
  connect(wf, 'D4 · Build Daily Report', 'D8 · Retention On?');

  // 10. Remove the disabled, unconnected legacy memory node (blocked n8n-mcp updates/activation).
  if (hasNode(wf, '39 · Messenger Memory')) { wf.nodes = wf.nodes.filter((x) => x.name !== '39 · Messenger Memory'); delete wf.connections['39 · Messenger Memory']; }
  return wf;
}
