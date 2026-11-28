// Phase 9 — operations (2026-10-23): business hours, Orders tab + order status answers, setup-health warnings,
// model upgrade (gpt-6.1-sol chat, gpt-6-luna utility — benchmarked on Bangla/Banglish/Hindi shop questions).
import { node, patchCode, connect, disconnect, addNode } from '../lib/wf.mjs';
import { SIDE_EFFECT_LOG } from './port-hotfixes.mjs';

export const OPS_CONFIG_KEYS = ['businessHoursOn', 'businessHoursStart', 'businessHoursEnd', 'businessDaysOff'];
export const MODELS = { chat: 'gpt-6.1-sol', utility: 'gpt-6-luna' };
const SHEET_ID = '1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac';
const ORDERS_TABLE = { __rl: true, mode: 'id', value: 'ayybD2Wjp3P7R8HN', cachedResultName: 'messenger_orders' };
export const ORDER_HEADERS = ['order_id', 'created_at', 'wa_id', 'name', 'phone', 'address', 'product', 'quantity', 'status', 'note_for_customer', 'updated_at'];
const schemaOf = (ids) => ids.map((id) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true }));
const sheetRef = (tab) => ({ documentId: { __rl: true, mode: 'id', value: SHEET_ID, cachedResultName: 'Messenger AI Agent' }, sheetName: { __rl: true, mode: 'name', value: tab, cachedResultName: tab } });

export const PLAN_ORDER_CODE = String.raw`
// One new order → order id + rows for the messenger_orders table and the Orders tab (duplicates were already filtered in P1).
const out=[];
for(const it of $input.all()){
  const j=it.json||{};const cfg=j.cfg||{};let local='';
  try{local=new Intl.DateTimeFormat('sv-SE',{timeZone:String(cfg.timezone||'Asia/Dhaka'),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());}
  catch(e){local=new Date(Date.now()+6*3600000).toISOString().slice(0,16).replace('T',' ');}
  const id='ORD-'+local.slice(2,10).replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6).toUpperCase().padEnd(4,'X');
  const nowIso=new Date().toISOString();
  out.push({json:{...j,order_id:id,order_created_local:local,order_row:{order_id:id,customer_key:String(j.customer_key||''),psid:String(j.psid||''),
    name:String(j.lead_name_final||''),phone:String(j.lead_phone||''),address:String(j.lead_address||''),product:String(j.order_product||j.lead_product||''),
    quantity:Math.max(1,Number(j.order_quantity)||1),status:'new',note:'',created_at:nowIso,updated_at:nowIso}}});
}
return out;`;

export const ORDER_UPDATES_CODE = String.raw`
// Orders tab → bot: the owner's status / note_for_customer edits reach messenger_orders (the AI answers "where is my order?" from it).
const sheet=$('O1 · Read Orders Tab').all().map((i)=>i.json||{});
if(sheet.some((r)=>r.error))return [];// unreadable sheet: change nothing
const bySheet=new Map(sheet.filter((r)=>String(r.order_id||'').trim()).map((r)=>[String(r.order_id).trim(),r]));
const out=[];
for(const r of $input.all().map((i)=>i.json||{}).filter((x)=>x&&x.order_id&&!x.error)){
  const s=bySheet.get(String(r.order_id));if(!s)continue;
  let st=String(s.status??'').trim().toLowerCase().slice(0,40);if(st==='canceled')st='cancelled';if(!st)continue;
  const note=String(s.note_for_customer??'').replace(/\s+/g,' ').trim().slice(0,300);
  if(st!==String(r.status||'')||note!==String(r.note||''))out.push({json:{o_order_id:String(r.order_id),o_status:st,o_note:note,o_updated_at:new Date().toISOString()}});
}
return out.slice(0,200);`;

export function operations(wf) {
  // 1. Config allowlists.
  const keyList = OPS_CONFIG_KEYS.map((k) => JSON.stringify(k)).join(',');
  for (const n of ['14 · Expand Messenger Events', 'Cache · Build Complete Snapshot']) patchCode(wf, n, '"handoffOnLowConfidence"]);', '"handoffOnLowConfidence",' + keyList + ']);');

  // 2. Business hours: the AI knows whether the team is in; off-hours handoffs say when it is back and never pause the bot.
  patchCode(wf, '19 · Build AI Prompt', "+parts.join(', ')+'.':'';})(),",
    "+parts.join(', ')+'.':'';})(),\n" +
    "    (()=>{const h=teamHours(cfg);return !h.on?'':h.open?'TEAM AVAILABILITY: the human team is available now.':'TEAM AVAILABILITY: the human team is offline now and replies '+opensText(h,'en')+' ('+tz+' time). Never promise an immediate human reply; say when the team is back and offer to help meanwhile.';})(),\n" +
    "    (()=>{const o=Array.isArray(j.customer_orders)?j.customer_orders:[];return o.length?'CUSTOMER ORDERS (our records, newest first): '+o.map((x)=>x.order_id+' | '+x.product+(x.quantity?' x'+x.quantity:'')+' | status: '+x.status+(x.note?' | note from team: '+x.note:'')+' | placed '+String(x.created_at).slice(0,10)).join(' ; ')+'. Status meaning: new = received, our team will call to confirm; confirmed = confirmed and being prepared; shipped = on the way; delivered = delivered; cancelled = cancelled. When the customer asks about an order, answer from these records and mention the order id. Do not collect a duplicate order for the same product unless the customer clearly wants another one.':'CUSTOMER ORDERS: none on record. If the customer asks about an existing order, ask for the phone number they used and say the team will check.';})(),");
  patchCode(wf, '42 · Normalize AI', 'handoff_active:needs,', 'handoff_active:needs,team_offline:needs&&teamOffline(cfg),');
  patchCode(wf, '22 · Route Customer Action', "handoff_active:action==='handoff'||paused,", "handoff_active:action==='handoff'||paused,team_offline:action==='handoff'&&teamOffline(cfg),");
  const v29 = node(wf, '29 · Persist Handoff State').parameters.columns.value;
  for (const k of ['paused_until', 'pause_reason']) if (!v29[k].includes('team_offline'))
    v29[k] = v29[k].replace("&& $json.operator_alert_allowed===true)", "&& $json.operator_alert_allowed===true && $json.team_offline !== true)");

  // 3. Orders: every turn sees this customer's last 3 orders (status answers, no duplicate orders).
  const [x2, y2] = node(wf, '73b2 · Read Customer Profile').position;
  addNode(wf, { name: '73b3 · Read Customer Orders', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [x2 + 112, y2 + 200], executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { operation: 'get', dataTableId: ORDERS_TABLE, matchType: 'allConditions', filters: { conditions: [{ keyName: 'customer_key', keyValue: "={{ $('73 · Restore Winner After Merge').first().json.customer_key }}" }] },
      returnAll: false, limit: 3, orderBy: true, orderByColumn: 'createdAt', orderByDirection: 'DESC' } });
  disconnect(wf, '73b2 · Read Customer Profile', '73c · Attach Conversation Memory');
  connect(wf, '73b2 · Read Customer Profile', '73b3 · Read Customer Orders');
  connect(wf, '73b3 · Read Customer Orders', '73c · Attach Conversation Memory');
  patchCode(wf, '73c · Attach Conversation Memory', "const profiles=new Map($input.all().map((i)=>i.json||{})",
    "const orders=$input.all().map((i)=>i.json||{}).filter((o)=>o&&o.order_id&&o.customer_key);\nconst profiles=new Map($('73b2 · Read Customer Profile').all().map((i)=>i.json||{})");
  patchCode(wf, '73c · Attach Conversation Memory', "lead_tier:String(p.lead_tier||'')}}};",
    "lead_tier:String(p.lead_tier||'')},\n    customer_orders:orders.filter((o)=>String(o.customer_key)===key).slice(0,3).map((o)=>({order_id:String(o.order_id||''),product:String(o.product||''),quantity:Number(o.quantity||0),\n      status:String(o.status||'new'),note:String(o.note||''),created_at:String(o.created_at||''),phone:String(o.phone||'')}))}};");
  // P1: an order identical to an open one (same product + phone, last 7 days) is not a new order; no sales follow-up while an order is open.
  patchCode(wf, 'P1 · Turn Business Facts', 'const orderReady=conversational&&order.ready===true&&Boolean(clip(order.product,200))&&Boolean(phone)&&Boolean(address);',
    "const orderReadyRaw=conversational&&order.ready===true&&Boolean(clip(order.product,200))&&Boolean(phone)&&Boolean(address);\n" +
    "  const normKey=(v)=>String(v||'').toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu,'');const last10=(v)=>String(v||'').replace(/\\D/g,'').slice(-10);\n" +
    "  const openOrders=(Array.isArray(t.customer_orders)?t.customer_orders:[]).filter((o)=>!/^(?:delivered|cancel)/i.test(String(o.status||''))&&(Date.now()-(Date.parse(String(o.created_at||''))||0))<7*86400000);\n" +
    "  const duplicateOrder=orderReadyRaw&&openOrders.some((o)=>normKey(o.product)===normKey(order.product)&&(!o.phone||last10(o.phone)===last10(phone)));\n" +
    "  const orderReady=orderReadyRaw&&!duplicateOrder;");
  patchCode(wf, 'P1 · Turn Business Facts', 'const eligible=conversational&&!optedOut&&!orderReady&&', 'const eligible=conversational&&!optedOut&&!orderReady&&!openOrders.length&&');
  patchCode(wf, 'P1 · Turn Business Facts', 'order_ready:orderReady,order_summary:orderSummary,',
    'order_ready:orderReady,order_summary:orderSummary,order_product:clip(order.product,200),order_quantity:qty,duplicate_order:duplicateOrder,');
  const [x6, y6] = node(wf, 'P6 · Order Ready?').position;
  addNode(wf, { name: 'P6a · Plan Order Record', type: 'n8n-nodes-base.code', typeVersion: 2, position: [x6 + 112, y6 + 200], parameters: { mode: 'runOnceForAllItems', jsCode: PLAN_ORDER_CODE } });
  addNode(wf, { name: 'P6e · Save Order', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [x6 + 336, y6 + 360], onError: 'continueErrorOutput',
    parameters: { operation: 'insert', dataTableId: ORDERS_TABLE, columns: { mappingMode: 'defineBelow', matchingColumns: [], schema: [], value: Object.fromEntries(
      ['order_id', 'customer_key', 'psid', 'name', 'phone', 'address', 'product', 'quantity', 'status', 'note', 'created_at', 'updated_at'].map((k) => [k, `={{ $json.order_row.${k} }}`])) }, options: {} } });
  addNode(wf, { name: 'P6f · Log Order Sheet', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: [x6 + 336, y6 + 520], credentials: structuredClone(node(wf, 'P5b · Log Analytics').credentials),
    onError: 'continueErrorOutput', parameters: { operation: 'append', ...sheetRef('Orders'), columns: { mappingMode: 'defineBelow', matchingColumns: [], schema: schemaOf(ORDER_HEADERS), value: {
      order_id: '={{ $json.order_id }}', created_at: '={{ $json.order_created_local }}', wa_id: '={{ $json.order_row.customer_key }}', name: '={{ $json.order_row.name }}',
      phone: '={{ $json.order_row.phone }}', address: '={{ $json.order_row.address }}', product: '={{ $json.order_row.product }}', quantity: '={{ $json.order_row.quantity }}',
      status: 'new', note_for_customer: '', updated_at: '={{ $json.order_created_local }}' } }, options: { cellFormat: 'RAW' } } });
  disconnect(wf, 'P6 · Order Ready?', 'P6b · Build Order Alert');
  connect(wf, 'P6 · Order Ready?', 'P6a · Plan Order Record');
  for (const t of ['P6b · Build Order Alert', 'P6e · Save Order', 'P6f · Log Order Sheet']) connect(wf, 'P6a · Plan Order Record', t);
  connect(wf, 'P6e · Save Order', SIDE_EFFECT_LOG, { output: 1 }); connect(wf, 'P6f · Log Order Sheet', SIDE_EFFECT_LOG, { output: 1 });
  patchCode(wf, 'P6b · Build Order Alert', "['🛒 New order ('+String(cfg.businessName||'Messenger')+')',String(j.order_summary||''),",
    "['🛒 New order '+String(j.order_id||'')+' ('+String(cfg.businessName||'Messenger')+')',String(j.order_summary||''),'Manage it in the Orders tab (status / note_for_customer).',");
  // Orders tab → table, every 5 minutes with the config cache.
  const [xp, yp] = node(wf, 'Cache · Publish Complete Snapshot').position; const c1 = node(wf, 'C1 · Read Customers Tab');
  addNode(wf, { name: 'O1 · Read Orders Tab', type: c1.type, typeVersion: c1.typeVersion, position: [xp + 224, yp + 200], credentials: structuredClone(c1.credentials),
    executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput', retryOnFail: true, maxTries: 2, waitBetweenTries: 2000, parameters: { ...structuredClone(c1.parameters), ...sheetRef('Orders') } });
  addNode(wf, { name: 'O2 · Read Recent Orders', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [xp + 448, yp + 200], executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { operation: 'get', dataTableId: ORDERS_TABLE, matchType: 'allConditions', filters: { conditions: [{ keyName: 'created_at', condition: 'gt', keyValue: '={{ $now.minus({ days: 120 }).toISO() }}' }] }, returnAll: true } });
  addNode(wf, { name: 'O3 · Plan Order Updates', type: 'n8n-nodes-base.code', typeVersion: 2, position: [xp + 672, yp + 200], parameters: { mode: 'runOnceForAllItems', jsCode: ORDER_UPDATES_CODE } });
  addNode(wf, { name: 'O4 · Update Order Status', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [xp + 896, yp + 200], onError: 'continueErrorOutput',
    parameters: { operation: 'update', dataTableId: ORDERS_TABLE, matchType: 'allConditions', filters: { conditions: [{ keyName: 'order_id', keyValue: '={{ $json.o_order_id }}' }] },
      columns: { mappingMode: 'defineBelow', matchingColumns: [], schema: [], value: { status: '={{ $json.o_status }}', note: '={{ $json.o_note }}', updated_at: '={{ $json.o_updated_at }}' } }, options: {} } });
  connect(wf, 'Cache · Publish Complete Snapshot', 'O1 · Read Orders Tab');
  connect(wf, 'O1 · Read Orders Tab', 'O2 · Read Recent Orders'); connect(wf, 'O2 · Read Recent Orders', 'O3 · Plan Order Updates');
  connect(wf, 'O3 · Plan Order Updates', 'O4 · Update Order Status'); connect(wf, 'O4 · Update Order Status', SIDE_EFFECT_LOG, { output: 1 });

  // 4. Setup health in the daily report: Google login expired (settings not refreshing) / no real customers (Meta app not Live?).
  patchCode(wf, 'D4 · Build Daily Report', "const admin=String(cfg.messengerAdminPsid||'').trim();",
    "const admin=String(cfg.messengerAdminPsid||'').trim();\n" +
    "const syncedMs=Date.parse(String(cfg.__synced_at||''))||0;const staleH=syncedMs?Math.floor((Date.now()-syncedMs)/3600000):-1;\n" +
    "const ownerKey='messenger:'+String(cfg.messengerPageId||'')+':'+admin;const weekAgo=Date.now()-7*86400000;\n" +
    "const realChats=$('D2 · Read Recent Events').all().map((i)=>i.json||{}).filter((e)=>['quick_reply','ai_reply'].includes(String(e.type||''))&&(Date.parse(String(e.ts||''))||0)>weekAgo&&String(e.customer_key||'')!==ownerKey);\n" +
    "const health=[];\n" +
    "if(staleH<0||staleH>=2)health.push('⚠️ Settings have not refreshed from Google Sheets for '+(staleH<0?'an unknown time':staleH+' h')+'. Fix: n8n → Credentials → Google Sheets account → Sign in again. Publish the Google OAuth app (In production) so it stops expiring every 7 days.');\n" +
    "if(!realChats.length)health.push('ℹ️ No customer other than you has messaged in 7 days. If customers say the Page does not answer: Meta App Dashboard → App Mode must be Live, and App Review → pages_messaging must have Advanced Access.');");
  patchCode(wf, 'D4 · Build Daily Report', "+' (check Meta Page quality / token)']:[])].join('\\n');",
    "+' (check Meta Page quality / token)']:[]),...health].join('\\n');");
  patchCode(wf, 'D4 · Build Daily Report', 'return [{json:{...row,retention_days:', 'return [{json:{...row,health_warnings:health,retention_days:');

  // 5. Models (owner can still change chatModel / utilityModel in Config).
  patchCode(wf, '19 · Build AI Prompt', "chat_model:String(cfg.chatModel||'gpt-5.4-mini'),utility_model:String(cfg.utilityModel||'gpt-5.4-nano')",
    `chat_model:String(cfg.chatModel||'${MODELS.chat}'),utility_model:String(cfg.utilityModel||'${MODELS.utility}')`);
  node(wf, '38 · Brain Model').parameters.model.value = `={{ $json.chat_model || '${MODELS.chat}' }}`;
  node(wf, '38 · Brain Model').parameters.options.timeout = 30000;
  // gpt-6 models reject function tools (the agent's structured-output tool) on /v1/chat/completions → Responses API
  // (verified 2026-10-23 on the real agent chain; gpt-5.4-mini also works this way, so switching back stays safe).
  for (const n of ['38 · Brain Model', '38b · Fallback Model', '41 · Schema Fixer Model']) node(wf, n).parameters.responsesApiEnabled = true;
  for (const n of ['38b · Fallback Model', '41 · Schema Fixer Model']) node(wf, n).parameters.model.value = `={{ $json.utility_model || '${MODELS.utility}' }}`;
  return wf;
}
