import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const base = JSON.parse(readFileSync(resolve('real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/WA-01-gateway-brain.json'), 'utf8'));
const workflow = {
  name: 'WA-01 · WhatsApp Gateway + Brain — v1.2.0 (Phase 3, INACTIVE)',
  nodes: structuredClone(base.nodes),
  connections: structuredClone(base.connections),
  settings: { executionOrder:'v1', timezone:'Asia/Dhaka', saveDataSuccessExecution:'none', saveDataErrorExecution:'none',
    saveManualExecutions:false, errorWorkflow:'Mpjm0J2RnXZV1azn' },
};
let sequence = 0;
const nextId = () => 'f3000000-0000-4000-8000-' + String(++sequence).padStart(12, '0');
const body = (fn) => { const source=fn.toString(); return source.slice(source.indexOf('{')+1,source.lastIndexOf('}')).trim(); };
const find = (name) => { const node=workflow.nodes.find(n=>n.name===name); if(!node) throw new Error('Missing '+name); return node; };
const add = (name,type,typeVersion,position,parameters,extra={}) => {
  const node={id:nextId(),name,type,typeVersion,position,parameters,...extra}; workflow.nodes.push(node); return node;
};
const wire = (node,index=0) => ({node,type:'main',index});
const boolIf = (expression) => ({conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},
  combinator:'and',conditions:[{id:nextId(),leftValue:expression,rightValue:true,operator:{type:'boolean',operation:'true',singleValue:true}}]},options:{}});
const waCredential={httpHeaderAuth:{id:'eL36ihFfPyij7xSw',name:'WhatsApp Token'}};

function winnerCode(){
  const drained=[];const seen=new Set();
  for(const it of $input.all()){const r=it.json||{};if(r.id===undefined||seen.has(r.id))continue;seen.add(r.id);drained.push(r);}
  const myRows=$('📥 Buffer Insert').all().map(i=>i.json||{});const gkByWa={};
  for(const it of $('🚻 Gatekeeper').all()){const j=it.json||{};if(j.route==='proceed')gkByWa[j.wa_id]=j;}
  const myMax={};for(const r of myRows){const id=Number(r.id);if(!myMax[r.wa_id]||id>myMax[r.wa_id])myMax[r.wa_id]=id;}
  const groups={};for(const r of drained)(groups[r.wa_id]=groups[r.wa_id]||[]).push(r);
  const decode=(r)=>{try{const e=JSON.parse(String(r.content||''));if(e&&Number(e.v)===1)return Object.assign({},e,
    {_row_id:Number(r.id),_name:r.name||'',_wamid:r.wamid||e.wamid||''});}catch{}
    return {v:0,type:['text','button','interactive'].includes(r.kind)?r.kind:'unknown',text:String(r.content||''),caption:'',
      media_id:'',mime_type:'',wamid:r.wamid||'',timestamp:'',_row_id:Number(r.id),_name:r.name||'',_wamid:r.wamid||''};};
  const out=[];
  for(const wa of Object.keys(groups)){
    const rows=groups[wa];const maxId=Math.max(...rows.map(r=>Number(r.id)));if(!myMax[wa]||maxId>myMax[wa])continue;
    const events=rows.map(decode).sort((a,b)=>{const ta=Number(a.timestamp||0),tb=Number(b.timestamp||0);return ta&&tb&&ta!==tb?ta-tb:a._row_id-b._row_id;});
    const gk=gkByWa[wa]||{},supported=[],unsupported=[],textEvents=[];
    events.forEach((e,index)=>{e.media_index=index;if(['image','audio'].includes(e.type)&&e.media_id)supported.push(e);
      else if(['video','document','sticker'].includes(e.type)||!['text','button','interactive','image','audio'].includes(e.type))unsupported.push(e);
      if(['text','button','interactive'].includes(e.type)&&String(e.text||'').trim())textEvents.push(String(e.text).trim());});
    const last=events[events.length-1]||{};
    out.push({json:{wa_id:wa,name:last._name||gk.name||'',user_text:textEvents.join('\n'),raw_text:textEvents.join('\n'),
      last_wamid:last._wamid||'',max_row_id:maxId,msg_count:events.length,phone_number_id:gk.phone_number_id||'',cfg:gk.cfg||{},
      turn_id:wa+':'+maxId,events,media_items:supported,unsupported_items:unsupported}});
  }return out;
}
function statusCode(){return $input.all().map(item=>{const j=item.json||{},seconds=Number(j.timestamp||0);return {json:{
  event_key:(String(j.wamid||'')+':'+String(j.status||'unknown')).slice(0,240),wamid:String(j.wamid||''),status:String(j.status||'unknown'),
  recipient_id:String(j.recipient_id||''),error_code:String(j.error_code||''),error_title:String(j.error_title||'').slice(0,300),
  event_timestamp:seconds>0?new Date(seconds*1000).toISOString():$now.toISO(),received_at:$now.toISO()}};});}
function expandMediaCode(){const out=[];for(const item of $input.all()){const j=item.json||{},cfg=j.cfg||{};
  for(const m of(j.media_items||[]))out.push({json:{phone_number_id:j.phone_number_id,media_id:String(m.media_id||''),message_type:String(m.type||''),
    caption:String(m.caption||''),mime_hint:String(m.mime_type||''),wamid:String(m.wamid||m._wamid||''),turn_id:j.turn_id,media_index:Number(m.media_index||0),
    provider_configuration:{primary:String(cfg.mediaPrimaryProvider||'openai'),fallback:String(cfg.mediaFallbackProvider||'gemini'),
      gemini_configured:cfg.geminiConfigured===true,graph_version:String(cfg.graphApiVersion||'v25.0')},
    model_configuration:{graph_version:String(cfg.graphApiVersion||'v25.0'),openai_stt_model:String(cfg.openaiSttModel||'gpt-transcribe'),
      openai_vision_model:String(cfg.openaiVisionModel||cfg.visionModel||'gpt-5.6-luna'),gemini_audio_model:String(cfg.geminiAudioModel||'gemini-3.6-flash'),
      gemini_vision_model:String(cfg.geminiVisionModel||'gemini-3.6-flash'),language_hint:String(cfg.voiceLang||'')}}});}return out;}
function combineMediaCode(){const winners=$('🏁 Winner + Merge').all().map(i=>i.json||{}),grouped={};
  for(const it of $input.all()){const j=it.json||{};(grouped[j.turn_id]=grouped[j.turn_id]||[]).push(j);}
  return winners.filter(w=>grouped[w.turn_id]).map(w=>({json:Object.assign({},w,{media_results:grouped[w.turn_id].sort((a,b)=>Number(a.media_index)-Number(b.media_index))})}));}
function applyMediaCode(){const out=[];for(const item of $input.all()){const j=item.json||{},cfg=j.cfg||{};
  const results=new Map((j.media_results||[]).map(r=>[Number(r.media_index),r])),parts=[],audit=[];let usableText=false,mediaSuccess=false;
  for(const e of(j.events||[])){const type=String(e.type||'');
    if(['text','button','interactive'].includes(type)&&String(e.text||'').trim()){parts.push('Customer text: '+String(e.text).trim());usableText=true;continue;}
    if(type==='image'||type==='audio'){if(String(e.caption||'').trim()){parts.push('Customer '+type+' caption: '+String(e.caption).trim());usableText=true;}
      const r=results.get(Number(e.media_index));audit.push({media_index:Number(e.media_index),type,ok:r?.ok===true,provider:String(r?.provider||''),
        model:String(r?.model||''),error_code:String(r?.error_code||'')});
      if(r?.ok===true&&String(r.media_text||'').trim()){parts.push((type==='image'?'Observed image facts':'Voice transcript')+': '+String(r.media_text).trim());mediaSuccess=true;}
      else parts.push('Internal media note: processing skipped ('+String(r?.error_code||'media_not_processed')+').');continue;}
    if(['video','document','sticker'].includes(type))audit.push({media_index:Number(e.media_index),type,ok:false,provider:'',model:'',error_code:'unsupported_'+type});}
  const hadMedia=(j.media_items||[]).length>0||(j.unsupported_items||[]).length>0;let forced='';
  if(!usableText&&!mediaSuccess){if((j.unsupported_items||[]).length)forced=String(cfg.unsupportedMediaText||'Sorry, right now I can understand text, photos and voice notes.');
    else if((j.media_items||[]).length&&j.media_items.every(m=>m.type==='audio'))forced=String(cfg.transcribeFailText||'Sorry, I could not hear that voice note clearly. Could you type it?');
    else if((j.media_items||[]).length)forced=String(cfg.agentFallbackText||'Sorry, I could not process that media. Could you send it again?');}
  const normalized=hadMedia?(parts.join('\n').trim()||String(j.user_text||'').trim()):String(j.raw_text||j.user_text||'').trim();
  out.push({json:Object.assign({},j,{user_text:normalized,quick_source_text:String(j.raw_text||''),
    forced_reply:forced,had_media:hadMedia,media_processing_skipped:hadMedia&&audit.some(a=>!a.ok),media_audit:audit})});}return out;}
function quickCode(){const out=[];for(const item of $input.all()){const j=item.json||{},cfg=j.cfg||{},forced=String(j.forced_reply||'').trim();
  const source=String(j.quick_source_text!==undefined?j.quick_source_text:j.user_text||'');
  const norm=source.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();let hit=null;
  if(!forced&&cfg.quickRepliesOn&&norm&&norm.length<=60&&(j.msg_count||1)<=2){for(const q of(cfg.quickReplies||[])){
    const phrases=String(q.trigger_phrases||'').split('|').map(p=>p.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim()).filter(Boolean);
    const contains=String(q.match_type||'exact')==='contains';if(phrases.some(p=>contains?norm.includes(p):norm===p)){hit=q;break;}}}
  const sheet=hit?String(hit.reply_text||'').split('{businessName}').join(cfg.businessName||'our shop').split('{botName}').join(cfg.botName||'Mira'):'';
  const quick=forced||sheet;out.push({json:Object.assign({},j,{quick_hit:quick!=='',quick_text:quick,quick_reason:forced?'deterministic_media':(hit?'sheet':'')})});}return out;}
function extractCode(){const prompts=$('🧠 Build Prompt').all(),inputs=$input.all(),out=[];for(let i=0;i<inputs.length;i++){
  const src=(prompts[i]||prompts[0]||{json:{}}).json||{},cfg=src.cfg||{};let o=(inputs[i].json||{}).output;
  if(typeof o==='string'){try{o=JSON.parse(o);}catch{o={reply:o};}}o=o||{};let reply=String(o.reply||'').trim();
  const kw=String(cfg.handoffKeywords||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  const askedHuman=kw.some(k=>String(src.user_text||'').toLowerCase().includes(k));
  let needs=o.needs_human===true||askedHuman||Number(o.confidence??1)<Number(cfg.confidenceThreshold||0.5);if(!cfg.escalationOn)needs=false;
  let fallback_used=false;if(!reply){reply=needs?String(cfg.handoffAckText||''):String(cfg.agentFallbackText||'');fallback_used=true;}
  reply=reply.replace(/\*\*([^*]*)\*\*/g,'$1').replace(/\*([^*]*)\*/g,'$1').replace(/__([^_]*)__/g,'$1').replace(/~~([^~]*)~~/g,'$1')
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g,'$1 $2').replace(/^#+\s*/gm,'').replace(/\x60\x60\x60[a-zA-Z]*\n?/g,'').trim().slice(0,Number(cfg.maxReplyChars||900));
  const byId=new Map((cfg.products||[]).filter(p=>p.active===true&&Number(p.stock)>0).map(p=>[p.id,p])),selected=[],seen=new Set();
  const max=Math.max(0,Math.min(10,Number(cfg.maxProductImages||3)));for(const raw of(Array.isArray(o.product_ids)?o.product_ids:[])){const id=String(raw),p=byId.get(id);
    if(!p||seen.has(id)||!Array.isArray(p.image_urls)||!p.image_urls.length)continue;seen.add(id);selected.push({id:p.id,name:p.name,image_url:p.image_urls[0]});if(selected.length>=max)break;}
  const mn=Number(cfg.minReplyDelaySeconds||2),mx=Math.max(mn,Number(cfg.maxReplyDelaySeconds||6));
  out.push({json:{to:src.wa_id,wa_id:src.wa_id,name:src.name||'',phone_number_id:src.phone_number_id,graph_version:cfg.graphApiVersion||'v25.0',
    text:reply,read_wamid:src.last_wamid||'',delay_seconds:Math.round(mn+Math.random()*(mx-mn)),daily_cap:Number(cfg.maxMsgsPerCustomerPerDay||0),
    global_daily_cap:Number(cfg.globalDailySendCap||0),needs_human:needs,confidence:Number(o.confidence??0),intent:String(o.intent||''),language:String(o.language||''),
    is_lead:o.is_lead===true,lead_name:String(o.lead_name||''),lead_contact:String(o.lead_contact||''),fallback_used,adminWaId:String(cfg.adminWaId||''),
    handoffPauseMinutes:Number(cfg.handoffPauseMinutes||0),sheetId:String(cfg.sheetId||''),user_text:src.user_text,turn_id:src.turn_id||'',had_media:src.had_media===true,
    media_audit:src.media_audit||[],media_processing_skipped:src.media_processing_skipped===true,safe_products:selected,
    product_image_gap_seconds:Math.max(7,Number(cfg.productImageGapSeconds||7)),cfg}});}return out;}

function expandProductsCode(){const sends=$input.all(),clean=$('🧾 Extract & Clean').all().map(i=>i.json||{}),byWa=new Map(clean.map(j=>[j.wa_id,j])),out=[];
  for(const item of sends){const sent=item.json||{},src=byWa.get(String(sent.to||''));if(!src)continue;for(const p of(src.safe_products||[]))
    out.push({json:{to:src.to,phone_number_id:src.phone_number_id,graph_version:src.graph_version,daily_cap:src.daily_cap,
      global_daily_cap:src.global_daily_cap,delay_seconds:src.product_image_gap_seconds,product_id:p.id,product_name:p.name,
      product_url:p.image_url,turn_id:src.turn_id}});}return out;}
async function validateProductCode(){let src={};try{src=$('🖼️ Expand Product Images').item.json||{};}catch{}
  const buffer=await this.helpers.getBinaryDataBuffer(0,'data'),jpeg=buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff;
  const png=buffer.length>=8&&[0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a].every((v,i)=>buffer[i]===v);
  const mime=jpeg?'image/jpeg':png?'image/png':'',error=!mime?'invalid_product_image_mime':buffer.length>5*1024*1024?'product_image_too_large':'';
  return {json:Object.assign({},src,{product_valid:!error,actual_mime:mime,file_size:buffer.length,error_code:error,error_node:'product image validation'}),binary:$binary};}
function productDownloadErrorCode(){const e=$json.error||$json||{};let src={};try{src=$('🖼️ Expand Product Images').item.json||{};}catch{}
  const safe=[e.httpCode,e.statusCode,e.code,e.message].filter(v=>v!==undefined).join(' '),m=safe.match(/\b(4\d\d|5\d\d)\b/);
  const status=Number(e.httpCode||e.statusCode||(m?m[1]:0)||0),retryable=status===429||(status>=500&&status<=599)||/timeout|ECONNRESET|EAI_AGAIN|temporar/i.test(safe);
  return [{json:Object.assign({},src,{retryable,error_code:'product_download'+(status?'_'+status:''),error_node:'product image download'})}];}
function productUploadErrorCode(){const e=$json.error||$json||{};let src={};try{src=$('✅ Validate Product Image').item.json||{};}catch{}
  const safe=[e.httpCode,e.statusCode,e.code,e.message].filter(v=>v!==undefined).join(' '),m=safe.match(/\b(4\d\d|5\d\d)\b/);
  const status=Number(e.httpCode||e.statusCode||(m?m[1]:0)||0),retryable=status===429||(status>=500&&status<=599)||/timeout|ECONNRESET|EAI_AGAIN|temporar/i.test(safe);
  return [{json:Object.assign({},src,{retryable,error_code:'product_upload'+(status?'_'+status:''),error_node:'WhatsApp product image upload'})}];}
function prepareImageSendCode(){let src={};try{src=$('✅ Validate Product Image').item.json||{};}catch{}
  const id=String($json.id||'');return {json:Object.assign({},src,{upload_ok:id!=='',media_id:id,error_code:id?'':'product_upload_empty_id',
    error_node:'WhatsApp product image upload'})};}
function formatProductErrorCode(){return $input.all().map(i=>{const j=i.json||{};return {json:Object.assign({},j,{
  error_message:('product '+String(j.product_id||'unknown')+': '+String(j.error_code||'product_media_failed')).slice(0,480)})};});}

const webhook=find('⚡ WhatsApp Webhook');
webhook.parameters.path='whatsapp-inbound-phase3-test-20260731';
webhook.webhookId=nextId();

const configNode=find('🧩 Config + Parse Events');
let configCode=configNode.parameters.jsCode;
configCode=configCode.replace("visionModel: 'gpt-5.4-mini', transcribeModel: 'whisper-1', voiceLang: 'bn',",[
  "visionModel: 'gpt-5.4-mini', transcribeModel: 'whisper-1', voiceLang: 'bn',",
  "  mediaPrimaryProvider: 'openai', mediaFallbackProvider: 'gemini', geminiConfigured: false,",
  "  openaiSttModel: 'gpt-transcribe', openaiVisionModel: 'gpt-5.6-luna',",
  "  geminiAudioModel: 'gemini-3.6-flash', geminiVisionModel: 'gemini-3.6-flash',",
  "  maxProductImages: 3, productImageGapSeconds: 7, maxProductsInPrompt: 100,"
].join('\n'));
configCode=configCode.replace("'adminCommandsOn','escalationOn','followupsOn']","'adminCommandsOn','escalationOn','followupsOn','geminiConfigured']");
configCode=configCode.replace("'quietHoursStart','quietHoursEnd','maxMsgsPerCustomerPerDay','globalDailySendCap']",
  "'quietHoursStart','quietHoursEnd','maxMsgsPerCustomerPerDay','globalDailySendCap','maxProductImages','productImageGapSeconds','maxProductsInPrompt']");
configCode=configCode.replace("let qrBlob = '', knBlob = '', botOnOverride = '';","let qrBlob = '', knBlob = '', productBlob = '', botOnOverride = '';");
configCode=configCode.replace("if (k === '__knowledge') { knBlob = String(v || ''); continue; }",
  "if (k === '__knowledge') { knBlob = String(v || ''); continue; }\n  if (k === '__products') { productBlob = String(v || ''); continue; }");
configCode=configCode.replace("try { cfg.knowledge = knBlob ? JSON.parse(knBlob) : []; } catch (e) { cfg.knowledge = []; }",[
  "try { cfg.knowledge = knBlob ? JSON.parse(knBlob) : []; } catch (e) { cfg.knowledge = []; }",
  "cfg.products = [];",
  "try {",
  "  const wrapper = productBlob ? JSON.parse(productBlob) : {};",
  "  const rows = wrapper && wrapper.schema === 'wa_products' && Number(wrapper.version) === 1 && Array.isArray(wrapper.products) ? wrapper.products : [];",
  "  const idRe = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/;",
  "  const safeUrl = (raw) => { try { const u = new URL(String(raw)); const h = u.hostname.toLowerCase();",
  "    if (u.protocol !== 'https:' || u.username || u.password || h === 'localhost' || h.endsWith('.local')) return false;",
  "    if (/^(127\\.|10\\.|0\\.|169\\.254\\.|192\\.168\\.)/.test(h) || /^172\\.(1[6-9]|2\\d|3[01])\\./.test(h) || h === '::1') return false;",
  "    return true; } catch { return false; } };",
  "  const seen = new Set();",
  "  for (const p of rows) { const id = String(p.id || ''); const urls = Array.isArray(p.image_urls) ? p.image_urls.filter(safeUrl).slice(0, 5) : [];",
  "    if (!idRe.test(id) || seen.has(id) || p.active !== true || !Number.isInteger(Number(p.stock)) || Number(p.stock) < 0 || !urls.length) continue;",
  "    seen.add(id); cfg.products.push({id,name:String(p.name || ''),price:Number(p.price),currency:String(p.currency || ''),description:String(p.description || ''),image_urls:urls,stock:Number(p.stock),category:String(p.category || ''),active:true}); }",
  "} catch (e) { cfg.products = []; }",
  "const sttAllow = ['gpt-transcribe','gpt-4o-transcribe','gpt-4o-mini-transcribe','whisper-1'];",
  "const visionAllow = ['gpt-5.4-mini','gpt-5.6-luna','gpt-5.6-terra','gpt-4.1-mini'];",
  "const geminiAllow = ['gemini-3.6-flash','gemini-3.5-flash-lite','gemini-2.5-flash'];",
  "if (String(cfg.mediaPrimaryProvider).toLowerCase() !== 'openai') cfg.mediaPrimaryProvider = DEFAULTS.mediaPrimaryProvider;",
  "if (!['gemini','none'].includes(String(cfg.mediaFallbackProvider).toLowerCase())) cfg.mediaFallbackProvider = DEFAULTS.mediaFallbackProvider;",
  "if (!sttAllow.includes(String(cfg.openaiSttModel))) cfg.openaiSttModel = DEFAULTS.openaiSttModel;",
  "if (!visionAllow.includes(String(cfg.openaiVisionModel))) cfg.openaiVisionModel = DEFAULTS.openaiVisionModel;",
  "if (!geminiAllow.includes(String(cfg.geminiAudioModel))) cfg.geminiAudioModel = DEFAULTS.geminiAudioModel;",
  "if (!geminiAllow.includes(String(cfg.geminiVisionModel))) cfg.geminiVisionModel = DEFAULTS.geminiVisionModel;",
  "cfg.maxProductImages = Math.max(0, Math.min(10, Number(cfg.maxProductImages || DEFAULTS.maxProductImages)));",
  "cfg.productImageGapSeconds = Math.max(7, Number(cfg.productImageGapSeconds || DEFAULTS.productImageGapSeconds));",
  "cfg.maxProductsInPrompt = Math.max(1, Math.min(250, Number(cfg.maxProductsInPrompt || DEFAULTS.maxProductsInPrompt)));"
].join('\n'));
configCode=configCode.replace("error_title: (((st.errors || [])[0]) || {}).title || '',\n          cfg",
  "error_title: (((st.errors || [])[0]) || {}).title || '',\n          timestamp: st.timestamp || '',\n          cfg");
configNode.parameters.jsCode=configCode;

find('📥 Buffer Insert').parameters.columns.value.content=
  "={{ JSON.stringify({ v: 1, type: $json.msg_type || 'unknown', text: ['text','button','interactive'].includes($json.msg_type) ? ($json.text || '') : '', caption: $json.caption || '', media_id: $json.media_id || '', mime_type: $json.media_mime || '', wamid: $json.wamid || '', timestamp: $json.timestamp || '' }) }}";
find('🏁 Winner + Merge').parameters.jsCode=body(winnerCode);

const status=find('📊 Status (Phase 2)');
delete workflow.connections[status.name];status.name='📊 Prepare Status';status.type='n8n-nodes-base.code';status.typeVersion=2;status.parameters={jsCode:body(statusCode)};
workflow.connections['🚦 Route Events'].main[1]=[wire(status.name)];
add('💾 Upsert Message Status','n8n-nodes-base.dataTable',1.1,[2288,-288],{operation:'upsert',
  dataTableId:{__rl:true,mode:'id',value:'qs196N0zzqGnFKGL',cachedResultName:'wa_message_status'},matchType:'allConditions',
  filters:{conditions:[{keyName:'event_key',keyValue:'={{ $json.event_key }}'}]},columns:{mappingMode:'defineBelow',value:{
    event_key:'={{ $json.event_key }}',wamid:'={{ $json.wamid }}',status:'={{ $json.status }}',recipient_id:'={{ $json.recipient_id }}',
    error_code:'={{ $json.error_code }}',error_title:'={{ $json.error_title }}',event_timestamp:'={{ $json.event_timestamp }}',received_at:'={{ $json.received_at }}'
  },matchingColumns:[],schema:[]},options:{}},{retryOnFail:true,maxTries:2,waitBetweenTries:1000});
add('🚨 Failed Status?','n8n-nodes-base.if',2.3,[2512,-288],boolIf("={{ $json.status === 'failed' }}"));
add('🧯 Prepare Failed Status Error','n8n-nodes-base.code',2,[2736,-352],{jsCode:
  "const j=$input.first().json||{};return [{json:{workflow_name:'WA-01 Phase 3',node:'WhatsApp delivery status',error_message:('wamid '+String(j.wamid||'unknown')+' failed; code '+String(j.error_code||'unknown')+'; '+String(j.error_title||'')).slice(0,480),execution_id:$execution.id,execution_url:'',ts:$now.toISO()}}];"});
add('💾 Log Failed Status','n8n-nodes-base.dataTable',1.1,[2960,-352],{dataTableId:{__rl:true,mode:'id',value:'l3Nl1jHAhkUGtrdF',cachedResultName:'wa_errors'},
  columns:{mappingMode:'defineBelow',value:{workflow_name:'={{ $json.workflow_name }}',node:'={{ $json.node }}',error_message:'={{ $json.error_message }}',
    execution_id:'={{ $json.execution_id }}',execution_url:'',ts:'={{ $json.ts }}'},matchingColumns:[],schema:[]},options:{}});
workflow.connections['📊 Prepare Status']={main:[[wire('💾 Upsert Message Status')]]};
workflow.connections['💾 Upsert Message Status']={main:[[wire('🚨 Failed Status?')]]};
workflow.connections['🚨 Failed Status?']={main:[[wire('🧯 Prepare Failed Status Error')],[]]};
workflow.connections['🧯 Prepare Failed Status Error']={main:[[wire('💾 Log Failed Status')]]};

add('🖼️ Has Supported Media?','n8n-nodes-base.if',2.3,[4256,80],boolIf('={{ Array.isArray($json.media_items) && $json.media_items.length > 0 }}'));
add('🧩 Expand Media Items','n8n-nodes-base.code',2,[4480,-16],{jsCode:body(expandMediaCode)});
add('🔬 Understand Media (SUB-2)','n8n-nodes-base.executeWorkflow',1.3,[4704,-16],{
  workflowId:{__rl:true,mode:'id',value:'6Ge4MJ3DgB9xKEYo',cachedResultName:'SUB-2 · WA: Understand Media — v1.2.0 (Phase 3, INACTIVE)'},
  workflowInputs:{mappingMode:'defineBelow',value:{phone_number_id:'={{ $json.phone_number_id }}',media_id:'={{ $json.media_id }}',
    message_type:'={{ $json.message_type }}',caption:'={{ $json.caption }}',mime_hint:'={{ $json.mime_hint }}',wamid:'={{ $json.wamid }}',
    turn_id:'={{ $json.turn_id }}',media_index:'={{ $json.media_index }}',provider_configuration:'={{ $json.provider_configuration }}',
    model_configuration:'={{ $json.model_configuration }}'},matchingColumns:[],schema:[]},mode:'each',options:{waitForSubWorkflow:true}});
add('🧺 Combine Media Results','n8n-nodes-base.code',2,[4928,-16],{jsCode:body(combineMediaCode)});
add('📝 Apply Media Context','n8n-nodes-base.code',2,[5152,80],{jsCode:body(applyMediaCode)});
workflow.connections['🏁 Winner + Merge'].main[0]=[wire('✔️ Mark Merged'),wire('🖼️ Has Supported Media?')];
workflow.connections['🖼️ Has Supported Media?']={main:[[wire('🧩 Expand Media Items')],[wire('📝 Apply Media Context')]]};
workflow.connections['🧩 Expand Media Items']={main:[[wire('🔬 Understand Media (SUB-2)')]]};
workflow.connections['🔬 Understand Media (SUB-2)']={main:[[wire('🧺 Combine Media Results')]]};
workflow.connections['🧺 Combine Media Results']={main:[[wire('📝 Apply Media Context')]]};
workflow.connections['📝 Apply Media Context']={main:[[wire('⚡ Quick Match')]]};
find('⚡ Quick Match').parameters.jsCode=body(quickCode);

const prompt=find('🧠 Build Prompt');
prompt.parameters.jsCode=prompt.parameters.jsCode.replace("const notConfigured = !cfg.businessInfo || /NOT CONFIGURED/i.test(cfg.businessInfo);",
  "const notConfigured = !cfg.businessInfo || /NOT CONFIGURED/i.test(cfg.businessInfo);\n  const products = (cfg.products || []).filter(p => p.active === true && Number(p.stock) > 0).slice(0, Number(cfg.maxProductsInPrompt || 100));\n  const productText = products.length ? products.map(p => JSON.stringify({id:p.id,name:p.name,price:p.price,currency:p.currency,stock:p.stock,category:p.category,description:p.description})).join('\\n') : '(no active in-stock products cached)';");
prompt.parameters.jsCode=prompt.parameters.jsCode.replace("lines.push(kbText);\n  lines.push('');\n  lines.push('RULES:');",
  "lines.push(kbText);\n  lines.push('');\n  lines.push('=== VALIDATED PRODUCTS ===');\n  lines.push(productText);\n  lines.push('');\n  lines.push('RULES:');");
prompt.parameters.jsCode=prompt.parameters.jsCode.replace(
  "lines.push('6. LEADS: if the customer shares their name/phone/address or clear buying intent, set is_lead=true and fill lead_name/lead_contact from THEIR words only.');",
  "lines.push('6. LEADS: if the customer shares their name/phone/address or clear buying intent, set is_lead=true and fill lead_name/lead_contact from THEIR words only.');\n  lines.push('7. PRODUCTS: product_ids is optional. Use only exact IDs copied from VALIDATED PRODUCTS. Never invent an ID. Include an ID only when its image directly helps answer the customer.');");
find('📐 Output Schema').parameters.inputSchema=JSON.stringify({type:'object',properties:{
  reply:{type:'string',description:'The WhatsApp reply. Plain text only, no markdown.'},language:{type:'string'},intent:{type:'string'},
  needs_human:{type:'boolean'},confidence:{type:'number'},is_lead:{type:'boolean'},lead_name:{type:'string'},lead_contact:{type:'string'},
  product_ids:{type:'array',items:{type:'string'},maxItems:10}},required:['reply','needs_human','confidence']},null,2);
find('🧾 Extract & Clean').parameters.jsCode=body(extractCode);

const logAi=find('📊 Log AI Chat');
logAi.parameters.columns.value.content="={{ $('🧾 Extract & Clean').item.json.had_media ? JSON.stringify({ turn_id: $('🧾 Extract & Clean').item.json.turn_id, media: $('🧾 Extract & Clean').item.json.media_audit, media_processing_skipped: $('🧾 Extract & Clean').item.json.media_processing_skipped, reply_sent: $json.ok === true }).slice(0, 1200) : ('Q: ' + $('🧾 Extract & Clean').item.json.user_text + ' | A: ' + $('🧾 Extract & Clean').item.json.text).slice(0, 1200) }}";
logAi.parameters.columns.value.kind="={{ $('🧾 Extract & Clean').item.json.had_media ? 'media_turn' : 'text' }}";
const logQuick=find('📊 Log Quick');
logQuick.parameters.columns.value.content="={{ $('⚡ Quick Match').item.json.had_media ? JSON.stringify({ turn_id: $('⚡ Quick Match').item.json.turn_id, media: $('⚡ Quick Match').item.json.media_audit, deterministic_reply: true }).slice(0, 900) : ('Q: ' + $('⚡ Quick Match').item.json.user_text + ' | A: ' + $('⚡ Quick Match').item.json.quick_text).slice(0, 900) }}";
logQuick.parameters.columns.value.kind="={{ $('⚡ Quick Match').item.json.had_media ? 'media_turn' : 'text' }}";

add('✅ Text Send OK?','n8n-nodes-base.if',2.3,[6464,224],boolIf('={{ $json.ok === true }}'));
add('🖼️ Expand Product Images','n8n-nodes-base.code',2,[6688,160],{jsCode:body(expandProductsCode)});
add('⬇️ Download Product Image','n8n-nodes-base.httpRequest',4.4,[6912,160],
  {method:'GET',url:'={{ $json.product_url }}',options:{response:{response:{responseFormat:'file'}}}},{onError:'continueErrorOutput'});
add('🧭 Classify Product Download Error','n8n-nodes-base.code',2,[7136,352],{jsCode:body(productDownloadErrorCode)});
add('🔁 Retry Product Download?','n8n-nodes-base.if',2.3,[7360,352],boolIf('={{ $json.retryable }}'));
add('⏳ Product Download Retry Delay','n8n-nodes-base.wait',1.1,[7584,288],{amount:3});
add('⬇️ Download Product Image Retry','n8n-nodes-base.httpRequest',4.4,[7808,288],
  {method:'GET',url:'={{ $json.product_url }}',options:{response:{response:{responseFormat:'file'}}}},{onError:'continueErrorOutput'});
add('✅ Validate Product Image','n8n-nodes-base.code',2,[7136,160],{mode:'runOnceForEachItem',jsCode:body(validateProductCode)});
add('🖼️ Product Image Valid?','n8n-nodes-base.if',2.3,[7360,160],boolIf('={{ $json.product_valid }}'));
const uploadParameters={method:'POST',url:"=https://graph.facebook.com/{{ $json.graph_version }}/{{ $json.phone_number_id }}/media",
  authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',sendBody:true,contentType:'multipart-form-data',
  bodyParameters:{parameters:[{name:'messaging_product',value:'whatsapp'},{name:'type',value:'={{ $json.actual_mime }}'},
    {parameterType:'formBinaryData',name:'file',inputDataFieldName:'data'}]},options:{}};
add('📤 Upload Product Image','n8n-nodes-base.httpRequest',4.4,[7584,96],structuredClone(uploadParameters),
  {credentials:waCredential,onError:'continueErrorOutput'});
add('🧭 Classify Product Upload Error','n8n-nodes-base.code',2,[7808,480],{jsCode:body(productUploadErrorCode)});
add('🔁 Retry Product Upload?','n8n-nodes-base.if',2.3,[8032,480],boolIf('={{ $json.retryable }}'));
add('⏳ Product Upload Retry Delay','n8n-nodes-base.wait',1.1,[8256,416],{amount:3});
add('📤 Upload Product Image Retry','n8n-nodes-base.httpRequest',4.4,[8480,416],structuredClone(uploadParameters),
  {credentials:waCredential,onError:'continueErrorOutput'});
add('🧾 Prepare Product Image Send','n8n-nodes-base.code',2,[8032,96],{mode:'runOnceForEachItem',jsCode:body(prepareImageSendCode)});
add('✅ Product Upload OK?','n8n-nodes-base.if',2.3,[8256,96],boolIf('={{ $json.upload_ok }}'));
add('📨 Send Product Image (SUB-1)','n8n-nodes-base.executeWorkflow',1.3,[8480,32],{
  workflowId:{__rl:true,mode:'id',value:'UauPWBGKfCHRD2SH',cachedResultName:'WA: Send message (paced) — SUB-1 v1.0.0'},
  workflowInputs:{mappingMode:'defineBelow',value:{to:'={{ $json.to }}',phone_number_id:'={{ $json.phone_number_id }}',
    graph_version:'={{ $json.graph_version }}',kind:'image',text:'',media_id:'={{ $json.media_id }}',media_link:'',read_wamid:'',
    delay_seconds:'={{ Math.max(7, Number($json.delay_seconds || 7)) }}',daily_cap:'={{ $json.daily_cap }}',
    global_daily_cap:'={{ $json.global_daily_cap }}'},matchingColumns:[],schema:[]},mode:'each',options:{waitForSubWorkflow:true}});
add('🧯 Format Product Error','n8n-nodes-base.code',2,[8704,352],{jsCode:body(formatProductErrorCode)});
add('💾 Log Product Media Error','n8n-nodes-base.dataTable',1.1,[8928,352],{
  dataTableId:{__rl:true,mode:'id',value:'l3Nl1jHAhkUGtrdF',cachedResultName:'wa_errors'},columns:{mappingMode:'defineBelow',value:{
    workflow_name:'WA-01 Phase 3',node:'={{ $json.error_node || "product_media" }}',
    error_message:'={{ String($json.error_message || $json.error_code || "product media failed").slice(0, 480) }}',
    execution_id:'={{ $execution.id }}',execution_url:'',ts:'={{ $now.toISO() }}'},matchingColumns:[],schema:[]},options:{}});

workflow.connections['📨 Send AI Reply'].main[0].push(wire('✅ Text Send OK?'));
workflow.connections['✅ Text Send OK?']={main:[[wire('🖼️ Expand Product Images')],[]]};
workflow.connections['🖼️ Expand Product Images']={main:[[wire('⬇️ Download Product Image')]]};
workflow.connections['⬇️ Download Product Image']={main:[[wire('✅ Validate Product Image')],[wire('🧭 Classify Product Download Error')]]};
workflow.connections['🧭 Classify Product Download Error']={main:[[wire('🔁 Retry Product Download?')]]};
workflow.connections['🔁 Retry Product Download?']={main:[[wire('⏳ Product Download Retry Delay')],[wire('🧯 Format Product Error')]]};
workflow.connections['⏳ Product Download Retry Delay']={main:[[wire('⬇️ Download Product Image Retry')]]};
workflow.connections['⬇️ Download Product Image Retry']={main:[[wire('✅ Validate Product Image')],[wire('🧯 Format Product Error')]]};
workflow.connections['✅ Validate Product Image']={main:[[wire('🖼️ Product Image Valid?')]]};
workflow.connections['🖼️ Product Image Valid?']={main:[[wire('📤 Upload Product Image')],[wire('🧯 Format Product Error')]]};
workflow.connections['📤 Upload Product Image']={main:[[wire('🧾 Prepare Product Image Send')],[wire('🧭 Classify Product Upload Error')]]};
workflow.connections['🧭 Classify Product Upload Error']={main:[[wire('🔁 Retry Product Upload?')]]};
workflow.connections['🔁 Retry Product Upload?']={main:[[wire('⏳ Product Upload Retry Delay')],[wire('🧯 Format Product Error')]]};
workflow.connections['⏳ Product Upload Retry Delay']={main:[[wire('📤 Upload Product Image Retry')]]};
workflow.connections['📤 Upload Product Image Retry']={main:[[wire('🧾 Prepare Product Image Send')],[wire('🧯 Format Product Error')]]};
workflow.connections['🧾 Prepare Product Image Send']={main:[[wire('✅ Product Upload OK?')]]};
workflow.connections['✅ Product Upload OK?']={main:[[wire('📨 Send Product Image (SUB-1)')],[wire('🧯 Format Product Error')]]};
workflow.connections['🧯 Format Product Error']={main:[[wire('💾 Log Product Media Error')]]};

find('🗒️ READ ME').parameters.content=[
  '## WA-01 Phase 3 candidate — INACTIVE',
  'Production WA-01 remains unchanged until signed webhook, text-regression, real OGG/Opus, image, product, fallback, and duplicate-delivery tests pass.',
  '',
  'Media is buffered as a versioned envelope before provider calls. SUB-2 returns normalized text only. Product IDs are allowlisted after the Agent, and product images are downloaded, validated, uploaded, and sent serially through SUB-1.'
].join('\n');
const outputPath=resolve('real-workflows/whatsapp-ai-agent/v1.2.0-phase3/WA-01-gateway-brain-media.json');
writeFileSync(outputPath,JSON.stringify(workflow,null,2)+'\n');
console.log(JSON.stringify({outputPath,nodes:workflow.nodes.length,connectionSources:Object.keys(workflow.connections).length}));
