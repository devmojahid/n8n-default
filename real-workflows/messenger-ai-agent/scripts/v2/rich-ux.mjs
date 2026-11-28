// Phase 3 — rich Messenger UX: chips, product cards, postback mapping, early typing, thanks reaction.
import { node, patchCode, connect, disconnect, addNode } from '../lib/wf.mjs';
import { LANGUAGE, MATCH } from './snippets.mjs';
import { SIDE_EFFECT_LOG } from './port-hotfixes.mjs';

const MATCH_MARK = '// ==== MATCHER (v2)';

// Extra send nodes reuse node 50's exact HTTP/credential configuration.
function sendLike(wf, name, position, jsonBody) {
  const base = node(wf, '50 · Send Messenger Reply');
  return addNode(wf, { name, type: base.type, typeVersion: base.typeVersion, position, credentials: structuredClone(base.credentials),
    onError: 'continueErrorOutput', retryOnFail: false,
    parameters: { ...structuredClone(base.parameters), url: '={{ $json.provider_url }}', jsonBody } });
}
function ifTrue(wf, name, position, expr) {
  return addNode(wf, { name, type: 'n8n-nodes-base.if', typeVersion: 2, position, parameters: {
    conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and',
      conditions: [{ id: name.replace(/\W+/g, '-').toLowerCase(), leftValue: expr, rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }] },
    options: {} } });
}

export function richUx(wf) {
  // ---- 3.2 parser: payload-only buttons become customer text; synthetic text never decides the language
  patchCode(wf, '14 · Expand Messenger Events',
    "const text=cleanText(msg.text || postback.title || quick.payload || '',4000);",
    "const pbPayload=String(postback.payload || '');let synthetic='';\n" +
    "    if(/^GET_STARTED$/i.test(pbPayload))synthetic='Hi';\n" +
    "    else{const pm=pbPayload.match(/^(ORDER|DETAILS):(.{1,64})$/i);if(pm){const pid=pm[2];const prod=(Array.isArray(cfg.products)?cfg.products:[]).find((p)=>String(p.id || '')===pid);const pname=prod?String(prod.name || pid):pid;synthetic=pm[1].toUpperCase()==='ORDER'?'I want to order '+pname:'Tell me more about '+pname;}}\n" +
    "    const text=cleanText(synthetic || msg.text || postback.title || quick.payload || '',4000);");
  patchCode(wf, '14 · Expand Messenger Events',
    "customer_key:customerKey,wamid:eventKey, message_type:text?'text'",
    "customer_key:customerKey,wamid:eventKey,synthetic_text:Boolean(synthetic),postback_payload:pbPayload, message_type:text?'text'");
  patchCode(wf, '22 · Route Customer Action', "const m=detectLanguage(text,'');", "const m=e.synthetic_text===true?'UNKNOWN':detectLanguage(text,'');");
  for (const n of ['14 · Expand Messenger Events', 'Cache · Build Complete Snapshot'])
    patchCode(wf, n, '"brandTone","extraInstructions"]', '"brandTone","extraInstructions","suggestionChipsOn"]');

  // ---- 3.3 matcher: product browsing → picture cards; quick-reply answers get tap-to-answer chips
  patchCode(wf, '74 · Deterministic Sheet Match',
    "if(!reply){const p=pickProduct(j.user_text,cfg.products,mode);if(p){reply=clean(p.reply,max);intent='product';}}",
    "if(!reply){const p=pickProduct(j.user_text,cfg.products,mode);if(p){reply=clean(p.reply,max);intent='product';}}\n" +
    "  let cards=[];\n" +
    "  if(!reply&&isListRequest(j.user_text)){const withImg=realProducts(cfg.products).filter((p)=>firstImage(p));if(withImg.length){reply=say('productIntro',mode,cfg);intent='product_list';cards=withImg.slice(0,10).map((p)=>String(p.id || ''));}}\n" +
    "  if(reply&&intent==='quick'&&!quickReplies&&String(cfg.suggestionChipsOn??'true').toLowerCase()!=='false')quickReplies=defaultChips(mode);");
  patchCode(wf, '74 · Deterministic Sheet Match', 'deterministic_reply:Boolean(reply),reply_text:reply,quick_replies:quickReplies,',
    'deterministic_reply:Boolean(reply),reply_text:reply,quick_replies:quickReplies,product_cards:cards,');

  // ---- 3.4 AI may suggest chips and product cards
  const schemaNode = node(wf, '40 · Structured Output');
  const schema = JSON.parse(schemaNode.parameters.inputSchema);
  schema.properties.suggestions = { type: 'array', items: { type: 'string' }, description: 'Up to 3 short tap-to-answer next steps (max 20 characters each) in the customer language. Empty if not useful.' };
  schema.properties.show_products = { type: 'array', items: { type: 'string' }, description: 'Product ids from the PRODUCTS TAB to show as picture cards when the customer is browsing or comparing. Empty otherwise.' };
  schemaNode.parameters.inputSchema = JSON.stringify(schema, null, 2);
  patchCode(wf, '19 · Build AI Prompt', "  const faq=(Array.isArray(cfg.knowledge)",
    "  const withImages=realProducts(cfg.products).some((p)=>firstImage(p));\n  const faq=(Array.isArray(cfg.knowledge)");
  patchCode(wf, '19 · Build AI Prompt', "is_lead, lead_name, lead_contact.',",
    "is_lead, lead_name, lead_contact, suggestions (0-3 short next-step buttons, max 20 characters each, in the customer language; empty when not helpful), show_products ('+(withImages?'ids from PRODUCTS TAB to show as picture cards when the customer is browsing or comparing, max 10':'always empty')+').',");
  patchCode(wf, '42 · Normalize AI', '// ==== END LANGUAGE ENGINE ====\n', '// ==== END LANGUAGE ENGINE ====\n' + MATCH);
  patchCode(wf, '42 · Normalize AI', "reply=clean(reply,max)||say('fallback',mode,cfg);",
    "reply=clean(reply,max)||say('fallback',mode,cfg);\n" +
    "  const plain=!needs&&!modelError&&!unsafe&&!wrongScript;\n" +
    "  const sugg=plain&&Array.isArray(model.suggestions)?model.suggestions.map((s)=>String(s||'').replace(/\\s+/g,' ').trim()).filter((s)=>s&&s.length<=20).slice(0,3):[];\n" +
    "  const imgIds=new Set(realProducts(cfg.products).filter((p)=>firstImage(p)).map((p)=>String(p.id)));\n" +
    "  const cards=plain&&Array.isArray(model.show_products)?[...new Set(model.show_products.map(String))].filter((id)=>imgIds.has(id)).slice(0,10):[];");
  patchCode(wf, '42 · Normalize AI', "handoff_active:needs,ai_enabled:!needs,",
    "quick_replies:sugg.length?sugg.map(chip):null,product_cards:cards,handoff_active:needs,ai_enabled:!needs,");

  // ---- 3.5 envelope: cards payload + thanks reaction target
  const n25 = node(wf, '25 · Build Send Envelope');
  if (!n25.parameters.jsCode.includes(MATCH_MARK)) n25.parameters.jsCode = LANGUAGE + MATCH + n25.parameters.jsCode;
  patchCode(wf, '25 · Build Send Envelope', "const payload=allowed?{recipient:{id:psid},messaging_type:'RESPONSE',message}:null;",
    "const payload=allowed?{recipient:{id:psid},messaging_type:'RESPONSE',message}:null;\n" +
    "  const mode=String(j.language_mode || 'UNKNOWN');const byId=new Map(realProducts(cfg.products).map((p)=>[String(p.id || ''),p]));\n" +
    "  const elements=(Array.isArray(j.product_cards)?j.product_cards:[]).map((id)=>byId.get(String(id))).filter((p)=>p&&firstImage(p)).slice(0,10).map((p)=>{\n" +
    "    const price=p.price!==undefined&&String(p.price)!==''?String(p.price)+' '+String(p.currency || ''):'';\n" +
    "    const stock=p.stock===undefined||String(p.stock)===''?'':(String(p.stock).toLowerCase()==='true'||Number(p.stock)>0)?say('inStock',mode):say('outOfStock',mode);\n" +
    "    return {title:String(p.name || '').slice(0,80),image_url:firstImage(p),subtitle:[price,stock].filter(Boolean).join(' · ').slice(0,80),\n" +
    "      buttons:[{type:'postback',title:say('btnOrder',mode).slice(0,20),payload:'ORDER:'+String(p.id)},{type:'postback',title:say('btnDetails',mode).slice(0,20),payload:'DETAILS:'+String(p.id)}]};});\n" +
    "  const cardsPayload=allowed&&elements.length?{recipient:{id:psid},messaging_type:'RESPONSE',message:{attachment:{type:'template',payload:{template_type:'generic',elements}}}}:null;\n" +
    "  const THANKS=/^(?:thanks?|thank\\s*(?:you|u)|thx|tnx|ty|many thanks|thanks?\\s+(?:a\\s+lot|vai|bhai|apu)|ধন্যবাদ|অনেক ধন্যবাদ|dhonnobad|donnobad|dhonnobaad)[\\s!.🙏😊❤️]*$/iu;\n" +
    "  const reactMid=allowed&&THANKS.test(String(j.current_turn_text || j.user_text || '').trim())?String(j.mid || ''):'';");
  patchCode(wf, '25 · Build Send Envelope', 'send_allowed:allowed,no_send_reason:reason,',
    "cards_payload_json:cardsPayload?JSON.stringify(cardsPayload):'',has_product_cards:Boolean(cardsPayload),react_to_mid:reactMid,send_allowed:allowed,no_send_reason:reason,");

  const [x53, y53] = node(wf, '53 · Provider Accepted?').position;
  ifTrue(wf, '50b · Has Product Cards?', [x53 + 1120, y53 - 448], '={{ $json.has_product_cards }}');
  sendLike(wf, '50c · Send Product Cards', [x53 + 1344, y53 - 448], '={{ $json.cards_payload_json }}');
  ifTrue(wf, '50d · React To Thanks?', [x53 + 1120, y53 - 640], '={{ !!$json.react_to_mid }}');
  sendLike(wf, '50e · React 👍', [x53 + 1344, y53 - 640],
    "={{ JSON.stringify({recipient:{id:$json.recipient_psid},sender_action:'react',payload:{message_id:$json.react_to_mid,reaction:'👍'}}) }}");
  connect(wf, '53 · Provider Accepted?', '50b · Has Product Cards?', { output: 0 });
  connect(wf, '50b · Has Product Cards?', '50c · Send Product Cards');
  connect(wf, '50c · Send Product Cards', SIDE_EFFECT_LOG, { output: 1 });
  connect(wf, '53 · Provider Accepted?', '50d · React To Thanks?', { output: 0 });
  connect(wf, '50d · React To Thanks?', '50e · React 👍');
  connect(wf, '50e · React 👍', SIDE_EFFECT_LOG, { output: 1 });

  // ---- 3.6 typing: show it as soon as the turn is ours (before memory + AI), drop the pre-send typing_off
  const [x73c, y73c] = node(wf, '73c · Attach Conversation Memory').position;
  const y74 = node(wf, '74 · Deterministic Sheet Match').position[1];
  const yTop = Math.min(y73c, y74) - 320; // above the main branch → runs first in v1 execution order
  ifTrue(wf, '73d · Early Typing?', [x73c + 224, yTop],
    '={{ !!($json.cfg && $json.cfg.messengerOn === true && $json.cfg.botOn === true && $json.cfg.typingIndicatorOn === true && $json.cfg.messengerGraphApiVersion && $json.page_id && $json.psid) }}');
  const early = sendLike(wf, '73e · Early Typing On', [x73c + 448, yTop],
    "={{ JSON.stringify({recipient:{id:$json.psid},sender_action:'typing_on'}) }}");
  early.parameters.url = "={{ 'https://graph.facebook.com/' + encodeURIComponent($json.cfg.messengerGraphApiVersion) + '/' + encodeURIComponent($json.page_id) + '/messages' }}";
  early.onError = 'continueRegularOutput';
  early.parameters.options = { ...early.parameters.options, timeout: 5000 };
  connect(wf, '73c · Attach Conversation Memory', '73d · Early Typing?');
  connect(wf, '73d · Early Typing?', '73e · Early Typing On');
  disconnect(wf, '44 · Human Delay', '94 · Messenger Typing Off');
  connect(wf, '44 · Human Delay', '94b · Restore Messenger Send Context');
  node(wf, '94 · Messenger Typing Off').disabled = true;
  return wf;
}
