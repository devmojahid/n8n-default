// Phase 7d — fixes proven by the live execution audit (2026-10-23, executions 10493223–10495431).
import { node, patchCode, connect, disconnect, addNode } from '../lib/wf.mjs';
import { SIDE_EFFECT_LOG } from './port-hotfixes.mjs';

// n8n ends an expression at the first "}}" — JSON object literals inside {{ }} must never contain "}}".
export const SAFE_BODIES = {
  '33 · Send Operator Alert': "={{ JSON.stringify({ recipient: { id: $json.operator_psid }, messaging_type: 'RESPONSE', message: { text: $json.operator_text, metadata: 'bot:operator-alert' } }) }}",
  'Error · Send Operator Alert': "={{ JSON.stringify({ recipient: { id: $json.operator_psid }, messaging_type: 'RESPONSE', message: { text: $json.operator_text, metadata: 'bot:operator-alert' } }) }}",
  '50e · React 👍': "={{ JSON.stringify({ recipient: { id: $json.recipient_psid }, sender_action: 'react', payload: { message_id: $json.react_to_mid, reaction: '👍' } }) }}",
};
const CONVERSATIONS_HEADERS = ['timestamp', 'wa_id', 'name', 'direction', 'kind', 'content', 'intent', 'language', 'tier', 'handled_by'];

export function runtimeFixes(wf) {
  // 1. Broken expressions: handoff alerts to the owner and the 👍 reaction never reached Meta.
  for (const [name, body] of Object.entries(SAFE_BODIES)) node(wf, name).parameters.jsonBody = body;

  // 2. Latency (16–26 s measured): the burst buffer + AI already take longer than any "human" delay, so the
  //    artificial delay only fills the time still missing; control replies (STOP, admin, handoff) go out at once.
  patchCode(wf, '25 · Build Send Envelope',
    'const typed=Math.round(text.length*0.05);const delay=Math.max(min,Math.min(bounded,typed||min))+Math.floor(Math.random()*2);',
    'const typed=Math.round(text.length*0.05);const target=Math.min(bounded,Math.max(min,typed||min)+Math.floor(Math.random()*2));' +
    'const elapsedS=eventMs>0?Math.max(0,(Date.now()-eventMs)/1000):0;const delay=control?0:Math.max(0,Math.round(target-elapsedS));');

  // 3. Typing appears as soon as a message is accepted (before the burst wait), not ~9 s later.
  const [x66, y66] = node(wf, '66 · Prepare Messenger Buffer').position;
  addNode(wf, { name: '66t · Typing Now?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [x66 + 224, y66 - 320], parameters: { conditions: {
    options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and',
    conditions: [{ id: 'typing-now', leftValue: '={{ !!($json.cfg && $json.cfg.messengerOn === true && $json.cfg.botOn === true && $json.cfg.typingIndicatorOn === true && $json.cfg.messengerGraphApiVersion && $json.page_id && $json.psid) }}',
      rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }] }, options: {} } });
  const early = node(wf, '73e · Early Typing On');
  addNode(wf, { name: '66u · Typing On Now', type: early.type, typeVersion: early.typeVersion, position: [x66 + 448, y66 - 320], credentials: structuredClone(early.credentials),
    onError: 'continueRegularOutput', parameters: structuredClone(early.parameters) });
  connect(wf, '66 · Prepare Messenger Buffer', '66t · Typing Now?');
  connect(wf, '66t · Typing Now?', '66u · Typing On Now');

  // 4. The AI knows the customer it already learned about (name, phone, address, last product) — never re-asks.
  const [x73b, y73b] = node(wf, '73b · Read Conversation Memory').position;
  addNode(wf, { name: '73b2 · Read Customer Profile', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [x73b + 112, y73b + 200],
    executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput',
    parameters: { operation: 'get', dataTableId: { __rl: true, mode: 'id', value: 'vNqnVDELqb99uKny', cachedResultName: 'messenger_customers' }, matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'customer_key', keyValue: "={{ $('73 · Restore Winner After Merge').first().json.customer_key }}" }] }, returnAll: false, limit: 1 } });
  disconnect(wf, '73b · Read Conversation Memory', '73c · Attach Conversation Memory');
  connect(wf, '73b · Read Conversation Memory', '73b2 · Read Customer Profile');
  connect(wf, '73b2 · Read Customer Profile', '73c · Attach Conversation Memory');
  patchCode(wf, '73c · Attach Conversation Memory',
    'const rows=$input.all().map((i)=>i.json||{}).filter((r)=>r&&r.customer_key&&r.text);',
    "const rows=$('73b · Read Conversation Memory').all().map((i)=>i.json||{}).filter((r)=>r&&r.customer_key&&r.text);\n" +
    "const profiles=new Map($input.all().map((i)=>i.json||{}).filter((p)=>p&&p.customer_key).map((p)=>[String(p.customer_key),p]));");
  patchCode(wf, '73c · Attach Conversation Memory',
    'return {json:{...w,language_mode:mode||\'UNKNOWN\',conversation_history:hist,history_count:hist.length}};',
    "const p=profiles.get(key)||{};\n" +
    "  return {json:{...w,language_mode:mode||'UNKNOWN',conversation_history:hist,history_count:hist.length,name:String(w.name||p.name||''),\n" +
    "    known_customer:{name:String(p.name||''),phone:String(p.phone||''),address:String(p.address||''),last_product:String(p.last_product||''),lead_tier:String(p.lead_tier||'')}}};");
  patchCode(wf, '19 · Build AI Prompt',
    "'Current date/time in Bangladesh: '+now+'.'+(name?' Customer name: '+name+'.':''),",
    "'Current date/time in Bangladesh: '+now+'.'+(name?' Customer name: '+name+'.':''),\n" +
    "    (()=>{const k=j.known_customer||{};const parts=[k.phone?'phone '+k.phone:'',k.address?'address '+k.address:'',k.last_product?'interested in '+k.last_product:''].filter(Boolean);" +
    "return parts.length?'KNOWN CUSTOMER DETAILS (from earlier messages; do not ask again unless they want to change them): '+parts.join(', ')+'.':'';})(),");

  // 5. Daily report: count only this workflow's errors; correct plural.
  patchCode(wf, 'D4 · Build Daily Report', "filter((e)=>/messenger/i.test(String(e.workflow_name||''))&&inDay(e.ts||e.createdAt));",
    "filter((e)=>String(e.workflow_name||'')===$workflow.name&&inDay(e.ts||e.createdAt));");
  patchCode(wf, 'D4 · Build Daily Report', "' from '+row.unique_users+' customers'", "' from '+row.unique_users+(row.unique_users===1?' customer':' customers')");

  // 6. Conversations_Log gets the customer's message too (inbound), not only the bot reply.
  const s56 = node(wf, '56 · Log Conversation');
  const [x56, y56] = s56.position;
  addNode(wf, { name: '56i · Log Inbound Message', type: s56.type, typeVersion: s56.typeVersion, position: [x56, y56 - 160], credentials: structuredClone(s56.credentials),
    onError: 'continueErrorOutput', parameters: { ...structuredClone(s56.parameters), columns: { mappingMode: 'defineBelow', matchingColumns: [],
      value: { timestamp: '={{ $now.toISO() }}', wa_id: '={{ $json.customer_key || $json.wa_id }}', name: "={{ $json.name || '' }}", direction: 'inbound',
        kind: "={{ $json.media_kind || 'text' }}", content: "={{ String($json.user_text || '').slice(0, 2000) }}", intent: "={{ $json.intent || '' }}",
        language: "={{ $json.language_mode || '' }}", tier: '', handled_by: 'customer' },
      schema: CONVERSATIONS_HEADERS.map((id) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true })) } } });
  connect(wf, '53 · Provider Accepted?', '56i · Log Inbound Message', { output: 0 });
  connect(wf, '56i · Log Inbound Message', SIDE_EFFECT_LOG, { output: 1 });
  return wf;
}
