// Phase 7c — best-practice fixes from the 2026-10-23 research (sources in plans/phase-7-acceptance.md).
import { node, hasNode, patchCode, connect, addNode } from '../lib/wf.mjs';

export const SUBSCRIBED_FIELDS = 'messages,messaging_postbacks,message_echoes,message_deliveries,message_reads';

function rename(wf, from, to) {
  if (!hasNode(wf, from) || hasNode(wf, to)) return;
  node(wf, from).name = to;
  if (wf.connections[from]) { wf.connections[to] = wf.connections[from]; delete wf.connections[from]; }
  for (const outs of Object.values(wf.connections)) for (const type of Object.values(outs)) for (const list of type) for (const c of list || []) if (c.node === from) c.node = to;
}
function graphCall(wf, name, pos, method, url) {
  const base = node(wf, '50 · Send Messenger Reply');
  return addNode(wf, { name, type: base.type, typeVersion: base.typeVersion, position: pos, credentials: structuredClone(base.credentials), onError: 'continueRegularOutput',
    parameters: { method, url, authentication: 'genericCredentialType', genericAuthType: 'httpQueryAuth',
      options: { response: { response: { fullResponse: true, neverError: true } }, timeout: 15000 } } });
}

export const SUBSCRIPTION_CHECK_CODE = String.raw`
// Meta unsubscribes a Page after ~1 h of webhook failures; detect and repair.
const plan=$('W2 · Subscription Target').first().json;const r=$input.first().json||{};
const body=r.body&&typeof r.body==='object'?r.body:{};const apps=Array.isArray(body.data)?body.data:[];
const need=String(plan.fields).split(',');
const mine=apps.find((a)=>String(a.id||'')===String(plan.app_id));
const have=mine&&Array.isArray(mine.subscribed_fields)?mine.subscribed_fields:[];
const missing=need.filter((f)=>!have.includes(f));
const readable=Number(r.statusCode)===200&&Array.isArray(body.data);
return [{json:{...plan,subscription_readable:readable,subscribed:Boolean(mine),missing_fields:missing,
  needs_repair:readable&&(!mine||missing.length>0),check_error:readable?'':String((body.error&&body.error.message)||'SUBSCRIPTION_CHECK_FAILED').slice(0,200)}}];
`;
export const SUBSCRIPTION_TARGET_CODE = String.raw`
let snap={};try{snap=JSON.parse(String(($('W1 · Read Snapshot').first()||{json:{}}).json.value||'{}'));}catch(e){}
const cfg={};for(const r of Array.isArray(snap.config)?snap.config:[]){const k=String(r&&r.key||'').trim();if(k)cfg[k]=String(r.value??'').trim();}
const page=cfg.messengerPageId;const ver=cfg.messengerGraphApiVersion;
if(!page||!/^v\d+\.\d+$/.test(ver||''))return [];
return [{json:{page_id:page,app_id:cfg.messengerAppId||'920700863915655',fields:'${SUBSCRIBED_FIELDS}',
  base:'https://graph.facebook.com/'+encodeURIComponent(ver)+'/'+encodeURIComponent(page)+'/subscribed_apps'}}];
`;

export function qualityFixes(wf) {
  // 1. Model confidence is poorly calibrated → never replace a good answer with a handoff on confidence alone.
  patchCode(wf, '42 · Normalize AI', 'const wantsHuman=model.needs_human===true||(lowConfidence&&!modelError);',
    'const wantsHuman=model.needs_human===true; // low confidence is logged only (calibration is unreliable)');
  // 2. 30-second responsiveness: bounded agent loop, model timeouts, max-iteration message is a failure.
  node(wf, '37 · Messenger AI Agent').parameters.options.maxIterations = 4;
  for (const n of ['38 · Brain Model', '38b · Fallback Model', '41 · Schema Fixer Model'])
    node(wf, n).parameters.options = { ...node(wf, n).parameters.options, timeout: 20000, maxRetries: 1 };
  patchCode(wf, '42 · Normalize AI', 'const modelError=Boolean(result.error||result.errorMessage||result.errorType||!raw);',
    'const modelError=Boolean(result.error||result.errorMessage||result.errorType||!raw||/agent stopped due to (?:max|maximum) iterations/i.test(raw));');
  // 3. Config cache every 5 minutes (1-minute runs flooded execution history; config is served for 24 h anyway).
  rename(wf, 'Cache · Every Minute', 'Cache · Every 5 Minutes');
  node(wf, 'Cache · Every 5 Minutes').parameters.rule.interval[0] = { field: 'minutes', minutesInterval: 5 };
  // 4. Meta send-error classes (never retry user-unavailable / outside-window; alert-worthy token/Page problems).
  patchCode(wf, '52 · Classify Provider Result',
    "provider_error_code:String(provider.error&&provider.error.code || '').replace(/[^A-Za-z0-9_.:-]/g,'').slice(0,40),",
    "provider_error_code:String(provider.error&&provider.error.code || '').replace(/[^A-Za-z0-9_.:-]/g,'').slice(0,40),\n" +
    "    provider_error_subcode:String(provider.error&&provider.error.error_subcode || ''),\n" +
    "    provider_error_class:(()=>{if(accepted)return '';const c=Number(provider.error&&provider.error.code),s=Number(provider.error&&provider.error.error_subcode);\n" +
    "      if(c===190)return 'TOKEN_INVALID';if(c===10&&s===1893063)return 'PAGE_RESTRICTED';if(c===10&&s===2018300)return 'BUSINESS_AI_OWNS_THREAD';\n" +
    "      if(c===10&&s===2018278)return 'OUTSIDE_24H_WINDOW';if(c===551||s===1545041)return 'USER_UNAVAILABLE';if(c===613&&s===2018338)return 'TAG_ABUSE';\n" +
    "      if([613,4,2,17,32].includes(c))return 'RATE_LIMIT_RETRY_LATER';if(c===100)return 'INVALID_REQUEST';return response.error?'NETWORK_OR_TIMEOUT':'OTHER';})(),");
  node(wf, '59 · Log Provider Failure').parameters.columns.value.error_message =
    "={{ ['TOKEN_INVALID','PAGE_RESTRICTED','BUSINESS_AI_OWNS_THREAD','TAG_ABUSE'].includes($json.provider_error_class) ? 'CRITICAL ' : '' }}{{ ($json.provider_error_class || 'SEND_FAILED') + ': ' + ($json.provider_error_message || 'PROVIDER_SEND_FAILED') }}";
  // 5. Hourly subscription watchdog (silent-bot prevention).
  const [rx, ry] = node(wf, 'R0 · Every Hour').position; const WY = ry + 320;
  addNode(wf, { name: 'W1 · Read Snapshot', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [rx + 224, WY], onError: 'continueRegularOutput',
    parameters: structuredClone(node(wf, '13s · Read Complete Messenger Snapshot').parameters) });
  addNode(wf, { name: 'W2 · Subscription Target', type: 'n8n-nodes-base.code', typeVersion: 2, position: [rx + 448, WY], parameters: { jsCode: SUBSCRIPTION_TARGET_CODE } });
  graphCall(wf, 'W3 · Read Page Subscription', [rx + 672, WY], 'GET', '={{ $json.base }}');
  addNode(wf, { name: 'W4 · Check Subscription', type: 'n8n-nodes-base.code', typeVersion: 2, position: [rx + 896, WY], parameters: { jsCode: SUBSCRIPTION_CHECK_CODE } });
  addNode(wf, { name: 'W5 · Needs Repair?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [rx + 1120, WY], parameters: { conditions: {
    options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and',
    conditions: [{ id: 'needs-repair', leftValue: '={{ $json.needs_repair === true }}', rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }] }, options: {} } });
  graphCall(wf, 'W6 · Re-subscribe Page', [rx + 1344, WY - 80], 'POST', "={{ $json.base + '?subscribed_fields=' + encodeURIComponent($json.fields) }}");
  addNode(wf, { name: 'W7 · Log Subscription Repair', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [rx + 1568, WY - 80], onError: 'continueRegularOutput',
    parameters: { dataTableId: { __rl: true, mode: 'id', value: 'l3Nl1jHAhkUGtrdF', cachedResultName: 'wa_errors' }, columns: { mappingMode: 'defineBelow', value: {
      workflow_name: '={{ $workflow.name }}', node: 'W6 · Re-subscribe Page',
      error_message: "={{ 'CRITICAL SUBSCRIPTION_REPAIRED missing=' + ($('W4 · Check Subscription').first().json.missing_fields || []).join(',') + ' result=' + JSON.stringify(($json.body || {})).slice(0, 200) }}",
      execution_id: '={{ $execution.id }}', execution_url: '={{ $execution.url }}', ts: '={{ $now.toISO() }}' }, matchingColumns: [], schema: [] }, options: {} } });
  connect(wf, 'R0 · Every Hour', 'W1 · Read Snapshot'); connect(wf, 'W1 · Read Snapshot', 'W2 · Subscription Target');
  connect(wf, 'W2 · Subscription Target', 'W3 · Read Page Subscription'); connect(wf, 'W3 · Read Page Subscription', 'W4 · Check Subscription');
  connect(wf, 'W4 · Check Subscription', 'W5 · Needs Repair?'); connect(wf, 'W5 · Needs Repair?', 'W6 · Re-subscribe Page');
  connect(wf, 'W6 · Re-subscribe Page', 'W7 · Log Subscription Repair');
  // 6. Chat style contract + fact-free language examples.
  patchCode(wf, '19 · Build AI Prompt', "Short and natural: usually 1-3 sentences, at most one question back.",
    "Short and natural: usually 1-3 sentences (about 300 characters), one idea per message, at most one question back; longer only when the customer asks for details or a list.");
  patchCode(wf, '19 · Build AI Prompt', "+' The current message decides the language, not earlier messages.',",
    "+' The current message decides the language, not earlier messages.',\n" +
    "    'STYLE EXAMPLES (tone and language only, never facts): Customer (Banglish) \"dam koto?\" -> You: \"Kon product-er dam jante chan? Nam ta bolle ekhoni bole dichchi 😊\" | Customer (Bangla) \"ধন্যবাদ\" -> You: \"আপনাকেও ধন্যবাদ! আর কিছু লাগলে জানাবেন 😊\" | Customer (English) \"is it available?\" -> You: \"Which item do you mean? Tell me the name and I will check right away.\"',");
  return wf;
}
