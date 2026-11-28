// Phase 6 — business features: leads (one row per customer), orders (+ owner alert), customer profiles + hourly
// Customers sheet sync, OptOuts + Analytics_Log, daily analytics report, 24h-safe follow-ups. All non-fatal.
import { node, patchCode, connect, disconnect, addNode } from '../lib/wf.mjs';
import { SIDE_EFFECT_LOG } from './port-hotfixes.mjs';
import * as B from './business-code.mjs';

const T = (id, name) => ({ __rl: true, mode: 'id', value: id, cachedResultName: name });
export const TABLES = { customers: T('vNqnVDELqb99uKny', 'messenger_customers'), events: T('UrxsHcSozoKcDD5y', 'messenger_events'),
  followups: T('RtFN44DBEBq6YOvO', 'messenger_followups'), turns: T('Yzi2QOKFb8zt5Yee', 'messenger_turns'), state: T('xu57AN4YfBMPqKLo', 'wa_state'),
  cache: T('B1fxIalYyWzk4zkk', 'wa_config_cache'), errors: T('l3Nl1jHAhkUGtrdF', 'wa_errors') };
const SHEET = { __rl: true, mode: 'id', value: '1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac', cachedResultName: 'Messenger AI Agent' };
const SHEETS_CRED = { googleSheetsOAuth2Api: { id: 'XajpUM4Odwj70KOy', name: 'Google Sheets account' } };
const tab = (name) => ({ __rl: true, mode: 'name', value: name, cachedResultName: name });
const map = (value, matchingColumns = []) => ({ mappingMode: 'defineBelow', value, matchingColumns, schema: [] });
const from = (obj, keys) => Object.fromEntries(keys.map((k) => [k, `={{ $json.${obj}.${k} }}`]));

function codeNode(wf, name, pos, jsCode, mode) { return addNode(wf, { name, type: 'n8n-nodes-base.code', typeVersion: 2, position: pos, parameters: { ...(mode ? { mode } : {}), jsCode } }); }
function ifNode(wf, name, pos, expr) {
  return addNode(wf, { name, type: 'n8n-nodes-base.if', typeVersion: 2, position: pos, parameters: { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
    combinator: 'and', conditions: [{ id: name.replace(/\W+/g, '-').toLowerCase(), leftValue: expr, rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }] }, options: {} } });
}
function table(wf, name, pos, parameters, { leaf = false, extra = {} } = {}) {
  return addNode(wf, { name, type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: pos, ...(leaf ? { onError: 'continueErrorOutput' } : {}), ...extra, parameters });
}
function sheet(wf, name, pos, parameters) {
  return addNode(wf, { name, type: 'n8n-nodes-base.googleSheets', typeVersion: 4.7, position: pos, credentials: structuredClone(SHEETS_CRED), onError: 'continueErrorOutput',
    parameters: { documentId: SHEET, ...parameters, options: {} } });
}
function send(wf, name, pos, url, body, onError = 'continueErrorOutput') {
  const base = node(wf, '50 · Send Messenger Reply');
  return addNode(wf, { name, type: base.type, typeVersion: base.typeVersion, position: pos, credentials: structuredClone(base.credentials), onError,
    parameters: { ...structuredClone(base.parameters), url, jsonBody: body } });
}
const logErrors = (wf, ...names) => names.forEach((n) => connect(wf, n, SIDE_EFFECT_LOG, { output: 1 }));
function schedule(wf, name, pos, interval) {
  const base = node(wf, 'Cache · Every Minute');
  return addNode(wf, { name, type: base.type, typeVersion: base.typeVersion, position: pos, parameters: { rule: { interval: [interval] } } });
}

export function business(wf) {
  // ---- config keys the scheduled lanes need (both allowlists)
  for (const n of ['14 · Expand Messenger Events', 'Cache · Build Complete Snapshot'])
    patchCode(wf, n, '"messengerAppId"]', '"messengerAppId","followupsOn","followupDelayHours","maxFollowupsPerCustomer","quietHoursStart","quietHoursEnd","dailyReportOn"]');

  // ---- AI: order-taking (structured order field)
  const sn = node(wf, '40 · Structured Output'); const schema = JSON.parse(sn.parameters.inputSchema);
  schema.properties.order = { type: 'object', description: 'Order being collected in this conversation (keep previously collected values).',
    properties: { product: { type: 'string' }, quantity: { type: 'number' }, customer_name: { type: 'string' }, phone: { type: 'string' }, address: { type: 'string' },
      ready: { type: 'boolean', description: 'true only when product, phone and full delivery address are all known and you have read back the summary' } } };
  sn.parameters.inputSchema = JSON.stringify(schema, null, 2);
  patchCode(wf, '19 · Build AI Prompt',
    "'When the customer shares a name, phone number or address to order, thank them, confirm what you understood, set is_lead=true and put the contact in lead_contact and the name in lead_name.',",
    "'ORDERS: when the customer wants to buy, collect the product, quantity, their name, a Bangladesh mobile number and the full delivery address. Ask only for what is missing, at most two things per message. Keep everything collected so far in the order field (product, quantity, customer_name, phone, address). When product, phone and address are all known, read back a short summary, say our team will call to confirm, and set order.ready=true. Never ask for card numbers, bKash/Nagad PIN or OTP. Set is_lead=true whenever the customer shares a phone number, email or address; put it in lead_contact and their name in lead_name.',");
  patchCode(wf, '42 · Normalize AI', 'quick_replies:sugg.length?sugg.map(chip):null,product_cards:cards,',
    "order:plain&&model.order&&typeof model.order==='object'?{product:clean(model.order.product,200),quantity:Number(model.order.quantity)||0,customer_name:clean(model.order.customer_name,120),phone:clean(model.order.phone,40),address:clean(model.order.address,300),ready:model.order.ready===true}:null,quick_replies:sugg.length?sugg.map(chip):null,product_cards:cards,");

  // ---- turn lane (after an accepted send)
  const [x, y] = node(wf, '53 · Provider Accepted?').position; const X = x + 1600; const Y = y + 900;
  table(wf, 'P0 · Read Customer Profile', [X, Y], { operation: 'get', dataTableId: TABLES.customers, matchType: 'allConditions',
    filters: { conditions: [{ keyName: 'customer_key', keyValue: '={{ $json.customer_key || $json.wa_id }}' }] }, returnAll: false, limit: 1 },
    { extra: { alwaysOutputData: true, onError: 'continueRegularOutput' } });
  codeNode(wf, 'P1 · Turn Business Facts', [X + 224, Y], B.TURN_FACTS_CODE);
  table(wf, 'P2 · Upsert Customer Profile', [X + 448, Y - 320], { operation: 'upsert', dataTableId: TABLES.customers, matchType: 'allConditions',
    filters: { conditions: [{ keyName: 'customer_key', keyValue: '={{ $json.customer_row.customer_key }}' }] },
    columns: map(from('customer_row', ['customer_key', 'psid', 'name', 'first_seen', 'last_seen', 'language', 'messages', 'last_intent', 'lead_tier', 'lead_score', 'phone', 'address', 'last_product', 'opted_out', 'updated_at'])), options: {} }, { leaf: true });
  codeNode(wf, 'P3 · Event Rows', [X + 448, Y - 160], B.EVENT_ROWS_CODE);
  table(wf, 'P3b · Record Events', [X + 672, Y - 160], { dataTableId: TABLES.events,
    columns: map(Object.fromEntries(['ts', 'customer_key', 'type', 'intent', 'language', 'tier', 'detail'].map((k) => [k, `={{ $json.${k} }}`]))), options: {} }, { leaf: true });
  ifNode(wf, 'P4 · Has Follow-up Row?', [X + 448, Y], '={{ !!$json.followup_row }}');
  table(wf, 'P4b · Upsert Follow-up', [X + 672, Y], { operation: 'upsert', dataTableId: TABLES.followups, matchType: 'allConditions',
    filters: { conditions: [{ keyName: 'customer_key', keyValue: '={{ $json.followup_row.customer_key }}' }] },
    columns: map(from('followup_row', ['customer_key', 'psid', 'status', 'due_at', 'last_inbound_at', 'language', 'product', 'name', 'last_error', 'updated_at'])), options: {} }, { leaf: true });
  codeNode(wf, 'P5 · Notable Rows', [X + 448, Y + 160], B.NOTABLE_ROWS_CODE);
  sheet(wf, 'P5b · Log Analytics', [X + 672, Y + 160], { operation: 'append', sheetName: tab('Analytics_Log'),
    columns: map({ timestamp: '={{ $json.ts }}', wa_id: '={{ $json.customer_key }}', type: '={{ $json.type }}', detail: '={{ $json.detail }}', language: '={{ $json.language }}', tier: '={{ $json.tier }}' }) });
  ifNode(wf, 'P6 · Order Ready?', [X + 448, Y + 320], '={{ $json.order_ready === true }}');
  codeNode(wf, 'P6b · Build Order Alert', [X + 672, Y + 320], B.ORDER_ALERT_CODE);
  ifNode(wf, 'P6c · Order Alert Allowed?', [X + 896, Y + 320], '={{ $json.order_alert_allowed === true }}');
  send(wf, 'P6d · Send Order Alert', [X + 1120, Y + 320], '={{ $json.provider_url }}', '={{ $json.order_alert_payload }}');
  ifNode(wf, 'P7 · Opt-out Change?', [X + 448, Y + 480], '={{ $json.optout_change === true }}');
  sheet(wf, 'P7b · Log Opt-out', [X + 672, Y + 480], { operation: 'append', sheetName: tab('OptOuts'),
    columns: map({ wa_id: '={{ $json.customer_key }}', timestamp: '={{ $now.toISO() }}', source: "={{ 'messenger_' + $json.action }}", keyword: "={{ String($json.user_text || '').slice(0, 100) }}" }) });

  // leads: one row per customer (append-or-update on wa_id), fed by the computed facts
  disconnect(wf, '53 · Provider Accepted?', '57 · Lead?', { output: 0 });
  node(wf, '57 · Lead?').parameters.conditions.conditions[0].leftValue = '={{ $json.lead_detected === true }}';
  const lead = node(wf, '58 · Save Lead').parameters;
  lead.operation = 'appendOrUpdate';
  lead.columns.matchingColumns = ['wa_id'];
  lead.columns.value = { timestamp: '={{ $now.toISO() }}', wa_id: '={{ $json.customer_key || $json.wa_id }}', name: '={{ $json.lead_name_final || \'\' }}',
    contact: "={{ [$json.lead_phone, $json.lead_email].filter(Boolean).join(' / ') }}", intent: "={{ $json.order_ready ? 'order' : ($json.intent || 'lead') }}",
    score: '={{ $json.lead_score }}', tier: '={{ $json.lead_tier }}',
    notes: "={{ String($json.order_summary || [$json.lead_product ? 'product: ' + $json.lead_product : '', $json.lead_address ? 'address: ' + $json.lead_address : '', String($json.user_text || '').slice(0, 200)].filter(Boolean).join(' | ')).slice(0, 500) }}" };
  node(wf, '57 · Lead?').position = [X + 448, Y + 640]; node(wf, '58 · Save Lead').position = [X + 672, Y + 640];

  connect(wf, '53 · Provider Accepted?', 'P0 · Read Customer Profile', { output: 0 });
  connect(wf, 'P0 · Read Customer Profile', 'P1 · Turn Business Facts');
  for (const n of ['P2 · Upsert Customer Profile', 'P3 · Event Rows', 'P4 · Has Follow-up Row?', 'P5 · Notable Rows', 'P6 · Order Ready?', 'P7 · Opt-out Change?', '57 · Lead?']) connect(wf, 'P1 · Turn Business Facts', n);
  connect(wf, 'P3 · Event Rows', 'P3b · Record Events'); connect(wf, 'P4 · Has Follow-up Row?', 'P4b · Upsert Follow-up');
  connect(wf, 'P5 · Notable Rows', 'P5b · Log Analytics'); connect(wf, 'P6 · Order Ready?', 'P6b · Build Order Alert');
  connect(wf, 'P6b · Build Order Alert', 'P6c · Order Alert Allowed?'); connect(wf, 'P6c · Order Alert Allowed?', 'P6d · Send Order Alert');
  connect(wf, 'P7 · Opt-out Change?', 'P7b · Log Opt-out');
  logErrors(wf, 'P2 · Upsert Customer Profile', 'P3b · Record Events', 'P4b · Upsert Follow-up', 'P5b · Log Analytics', 'P6d · Send Order Alert', 'P7b · Log Opt-out');

  // ---- scheduled lanes (positions: below everything)
  const maxY = Math.max(...wf.nodes.map((n) => n.position[1])); const SX = 0; let SY = maxY + 700;
  const snapshotRead = (name, pos) => table(wf, name, pos, structuredClone(node(wf, '13s · Read Complete Messenger Snapshot').parameters), { extra: { onError: 'continueRegularOutput' } });

  // F: follow-ups every 15 minutes
  schedule(wf, 'F0 · Every 15 Minutes', [SX, SY], { field: 'minutes', minutesInterval: 15 });
  snapshotRead('F1 · Read Snapshot', [SX + 224, SY]);
  table(wf, 'F2 · Read Pending Follow-ups', [SX + 448, SY], { operation: 'get', dataTableId: TABLES.followups, matchType: 'allConditions',
    filters: { conditions: [{ keyName: 'status', keyValue: 'pending' }] }, returnAll: true }, { extra: { executeOnce: true, onError: 'continueRegularOutput' } });
  codeNode(wf, 'F3 · Plan Follow-ups', [SX + 672, SY], B.PLAN_FOLLOWUPS_CODE);
  ifNode(wf, 'F4 · Send Or Close?', [SX + 896, SY], "={{ $json.fu_action === 'send' }}");
  table(wf, 'F5 · Read Customer State', [SX + 1120, SY - 160], { operation: 'get', dataTableId: TABLES.state, matchType: 'allConditions',
    filters: { conditions: [{ keyName: 'wa_id', keyValue: '={{ $json.customer_key }}' }] }, returnAll: false, limit: 1 }, { extra: { alwaysOutputData: true, onError: 'continueRegularOutput' } });
  codeNode(wf, 'F6 · Final Follow-up Check', [SX + 1344, SY - 160], B.FINAL_FOLLOWUP_CHECK_CODE, 'runOnceForEachItem');
  ifNode(wf, 'F7 · Follow-up OK?', [SX + 1568, SY - 160], '={{ $json.fu_ok === true }}');
  send(wf, 'F8 · Send Follow-up', [SX + 1792, SY - 240], '={{ $json.provider_url }}', '={{ $json.fu_payload }}', 'continueRegularOutput');
  codeNode(wf, 'F9 · Follow-up Result', [SX + 2016, SY - 240], B.FOLLOWUP_RESULT_CODE, 'runOnceForEachItem');
  table(wf, 'F10 · Save Follow-up', [SX + 2240, SY], { operation: 'upsert', dataTableId: TABLES.followups, matchType: 'allConditions',
    filters: { conditions: [{ keyName: 'customer_key', keyValue: '={{ $json.customer_key }}' }] },
    columns: map({ customer_key: '={{ $json.customer_key }}', status: '={{ $json.fu_status }}', attempts: '={{ Number($json.attempts || 0) }}',
      last_error: "={{ $json.fu_error || '' }}", sent_at: '={{ $json.sent_at || null }}', updated_at: '={{ $now.toISO() }}' }), options: {} }, { leaf: true });
  ifNode(wf, 'F11 · Follow-up Sent?', [SX + 2240, SY - 400], '={{ $json.fu_sent === true }}');
  table(wf, 'F12 · Remember Follow-up', [SX + 2464, SY - 560], { dataTableId: TABLES.turns, columns: map({ customer_key: '={{ $json.customer_key }}', role: 'bot',
    text: '={{ $json.fu_text }}', kind: 'followup', language: "={{ $json.language || '' }}", trace_id: 'followup', ts: '={{ $now.toISO() }}' }), options: {} }, { leaf: true });
  table(wf, 'F13 · Follow-up Event', [SX + 2464, SY - 400], { dataTableId: TABLES.events, columns: map({ ts: '={{ $now.toISO() }}', customer_key: '={{ $json.customer_key }}',
    type: 'followup', intent: 'followup', language: "={{ $json.language || '' }}", tier: '', detail: "={{ String($json.product || '').slice(0, 200) }}" }), options: {} }, { leaf: true });
  sheet(wf, 'F14 · Log Follow-up Sheet', [SX + 2464, SY - 240], { operation: 'append', sheetName: tab('Followups'),
    columns: map({ id: "={{ $json.customer_key + ':' + $json.sent_at }}", wa_id: '={{ $json.customer_key }}', due_at: '={{ $json.due_at }}', type: 'nudge_24h',
      message_or_template: '={{ $json.fu_text }}', template_lang: "={{ $json.language || '' }}", status: 'sent', attempts: '={{ $json.attempts }}', last_error: '', created_at: '={{ $now.toISO() }}' }) });
  connect(wf, 'F0 · Every 15 Minutes', 'F1 · Read Snapshot'); connect(wf, 'F1 · Read Snapshot', 'F2 · Read Pending Follow-ups');
  connect(wf, 'F2 · Read Pending Follow-ups', 'F3 · Plan Follow-ups'); connect(wf, 'F3 · Plan Follow-ups', 'F4 · Send Or Close?');
  connect(wf, 'F4 · Send Or Close?', 'F5 · Read Customer State', { output: 0 }); connect(wf, 'F4 · Send Or Close?', 'F10 · Save Follow-up', { output: 1 });
  connect(wf, 'F5 · Read Customer State', 'F6 · Final Follow-up Check'); connect(wf, 'F6 · Final Follow-up Check', 'F7 · Follow-up OK?');
  connect(wf, 'F7 · Follow-up OK?', 'F8 · Send Follow-up', { output: 0 }); connect(wf, 'F7 · Follow-up OK?', 'F10 · Save Follow-up', { output: 1 });
  connect(wf, 'F8 · Send Follow-up', 'F9 · Follow-up Result'); connect(wf, 'F9 · Follow-up Result', 'F10 · Save Follow-up');
  connect(wf, 'F9 · Follow-up Result', 'F11 · Follow-up Sent?');
  for (const n of ['F12 · Remember Follow-up', 'F13 · Follow-up Event', 'F14 · Log Follow-up Sheet']) connect(wf, 'F11 · Follow-up Sent?', n);
  logErrors(wf, 'F10 · Save Follow-up', 'F12 · Remember Follow-up', 'F13 · Follow-up Event', 'F14 · Log Follow-up Sheet');

  // R: Customers sheet sync every hour
  SY += 800;
  schedule(wf, 'R0 · Every Hour', [SX, SY], { field: 'hours', hoursInterval: 1 });
  table(wf, 'R1 · Read Customer Profiles', [SX + 224, SY], { operation: 'get', dataTableId: TABLES.customers, matchType: 'allConditions', filters: { conditions: [] }, returnAll: true },
    { extra: { onError: 'continueRegularOutput' } });
  codeNode(wf, 'R2 · Changed Customers', [SX + 448, SY], B.CHANGED_CUSTOMERS_CODE);
  sheet(wf, 'R3 · Sync Customers Sheet', [SX + 672, SY], { operation: 'appendOrUpdate', sheetName: tab('Customers'),
    columns: map({ wa_id: '={{ $json.customer_key }}', name: "={{ $json.name || '' }}", ai_enabled: "={{ $json.opted_out ? 'FALSE' : 'TRUE' }}",
      notes: '={{ $json.sheet_notes }}', tags: '={{ $json.sheet_tags }}', opt_out: "={{ $json.opted_out ? 'TRUE' : 'FALSE' }}", last_seen: '={{ $json.last_seen }}' }, ['wa_id']) });
  table(wf, 'R4 · Mark Synced', [SX + 896, SY], { operation: 'update', dataTableId: TABLES.customers, matchType: 'allConditions',
    filters: { conditions: [{ keyName: 'customer_key', keyValue: "={{ $('R2 · Changed Customers').item.json.customer_key }}" }] },
    columns: map({ sheet_synced_at: '={{ $now.toISO() }}' }), options: {} }, { extra: { onError: 'continueRegularOutput' } });
  connect(wf, 'R0 · Every Hour', 'R1 · Read Customer Profiles'); connect(wf, 'R1 · Read Customer Profiles', 'R2 · Changed Customers');
  connect(wf, 'R2 · Changed Customers', 'R3 · Sync Customers Sheet'); connect(wf, 'R3 · Sync Customers Sheet', 'R4 · Mark Synced');
  logErrors(wf, 'R3 · Sync Customers Sheet');

  // D: daily analytics at 00:10 Asia/Dhaka (workflow timezone), for yesterday
  SY += 600;
  schedule(wf, 'D0 · Daily 00:10', [SX, SY], { field: 'cronExpression', expression: '10 0 * * *' });
  snapshotRead('D1 · Read Snapshot', [SX + 224, SY]);
  table(wf, 'D2 · Read Recent Events', [SX + 448, SY], { operation: 'get', dataTableId: TABLES.events, matchType: 'allConditions', filters: { conditions: [] },
    returnAll: false, limit: 5000, orderBy: true, orderByColumn: 'createdAt', orderByDirection: 'DESC' }, { extra: { executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput' } });
  table(wf, 'D3 · Read Recent Errors', [SX + 672, SY], { operation: 'get', dataTableId: TABLES.errors, matchType: 'allConditions', filters: { conditions: [] },
    returnAll: false, limit: 1000, orderBy: true, orderByColumn: 'createdAt', orderByDirection: 'DESC' }, { extra: { executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput' } });
  codeNode(wf, 'D4 · Build Daily Report', [SX + 896, SY], B.DAILY_REPORT_CODE);
  sheet(wf, 'D5 · Append Daily Analytics', [SX + 1120, SY - 120], { operation: 'append', sheetName: tab('Daily_Analytics'),
    columns: map(Object.fromEntries(['date', 'messages_in', 'messages_out', 'unique_users', 'quick_replies', 'ai_replies', 'leads', 'hot_leads', 'handoffs', 'spam', 'errors'].map((k) => [k, `={{ $json.${k} }}`]))) });
  ifNode(wf, 'D6 · Send Report?', [SX + 1120, SY + 120], '={{ $json.report_allowed === true }}');
  send(wf, 'D7 · Send Daily Report', [SX + 1344, SY + 120], '={{ $json.provider_url }}', '={{ $json.report_payload }}');
  connect(wf, 'D0 · Daily 00:10', 'D1 · Read Snapshot'); connect(wf, 'D1 · Read Snapshot', 'D2 · Read Recent Events');
  connect(wf, 'D2 · Read Recent Events', 'D3 · Read Recent Errors'); connect(wf, 'D3 · Read Recent Errors', 'D4 · Build Daily Report');
  connect(wf, 'D4 · Build Daily Report', 'D5 · Append Daily Analytics'); connect(wf, 'D4 · Build Daily Report', 'D6 · Send Report?');
  connect(wf, 'D6 · Send Report?', 'D7 · Send Daily Report');
  logErrors(wf, 'D5 · Append Daily Analytics', 'D7 · Send Daily Report');
  return wf;
}
