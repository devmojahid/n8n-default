// Phase 0 / Task 0.2 — port the 2026-10-22 live hotfixes (v1.0.1) into the v1.0.3 base.
// Idempotent: running twice produces identical JSON.
import { node, hasNode, patchCode, connect, disconnect, addNode } from '../lib/wf.mjs';

// Data Table columns typed `date` (n8n rejects '' and epoch-ms strings; accepts ISO or null).
export const DATE_COLUMNS = {
  wa_state: ['paused_until', 'last_inbound_at'],
  wa_message_status: ['event_timestamp', 'received_at'],
  wa_handoffs: ['created_at', 'updated_at', 'resolved_at'],
  wa_admin_confirmations_p3: ['created_at', 'confirmed_at', 'expires_at'],
  wa_customer_leases_p3: ['acquired_at', 'lease_expires_at'],
  wa_buffer: ['ts'], wa_dedupe: ['ts'], wa_errors: ['ts'], wa_admin_audit_p3: ['created_at'], wa_config_cache: ['updated_at'],
};

const MS = 'Number($json.event_timestamp) < 100000000000 ? Number($json.event_timestamp) * 1000 : Number($json.event_timestamp)';
export const EVENT_ISO = `Number($json.event_timestamp) > 0 ? DateTime.fromMillis(${MS}).toISO()`;

// Rewrite one date-column value to always yield ISO or null.
export function fixDateValue(v) {
  if (v === '' || v === null || v === undefined) return '={{ null }}';
  if (typeof v !== 'string') return v;
  let out = v
    .replace('$json.event_timestamp || $now.toISO()', `${EVENT_ISO} : $now.toISO()`)
    .replace("$json.event_timestamp || ''", `${EVENT_ISO} : null`)
    .replace(/: '' \}\}$/, ': null }}')
    .replace(/^=\{\{ \$json\.owner_pause_until \}\}$/, '={{ $json.owner_pause_until || null }}');
  return out;
}

export const SIDE_EFFECT_LOG = 'Log Side-Effect Failure';
// Leaf logging / state side effects: a failure here must never stop the run (lease release, other writes).
export const SIDE_EFFECT_CANDIDATES = [
  '54 · Upsert Provider Context', '55 · Touch Customer State', '55b · Update Global Send Count', '56 · Log Conversation',
  '58 · Save Lead', '59 · Log Provider Failure', '60 · Upsert Failed Message Status', '65 · Upsert Status Event',
  '98 · Persist Messenger Status Context', '93 · Log Final Messenger Veto', '81 · Log Messenger Lease Busy',
  '97b · Log Unmatched Status', '42b · Log Fallback Served',
];

const isLeaf = (wf, name) => !(wf.connections[name]?.main?.[0]?.length);

export function portHotfixes(wf) {
  // 1. Buffer keeps the message timestamp (node 25 needs it to prove the 24h window).
  patchCode(wf, '66 · Prepare Messenger Buffer',
    'config_snapshot_id:j.config_snapshot_id})',
    'config_snapshot_id:j.config_snapshot_id,event_timestamp:j.event_timestamp})');

  // 2. Date columns: ISO or null only.
  for (const n of wf.nodes) {
    if (n.type !== 'n8n-nodes-base.dataTable') continue;
    const table = n.parameters?.dataTableId?.cachedResultName;
    const vals = n.parameters?.columns?.value;
    if (!vals || !DATE_COLUMNS[table]) continue;
    for (const c of DATE_COLUMNS[table]) if (c in vals) vals[c] = fixDateValue(vals[c]);
  }

  // 3. Side-effect failures are logged, never fatal.
  addNode(wf, {
    name: SIDE_EFFECT_LOG, type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [6400, 1104], onError: 'continueRegularOutput',
    parameters: {
      dataTableId: { __rl: true, mode: 'id', value: 'l3Nl1jHAhkUGtrdF', cachedResultName: 'wa_errors' },
      columns: { mappingMode: 'defineBelow', value: {
        workflow_name: '={{ $workflow.name }}', node: '={{ $prevNode.name }}',
        error_message: "={{ 'SIDE_EFFECT_FAILED: ' + String($json.error?.message || $json.error || 'unknown').slice(0, 500) }}",
        execution_id: '={{ $execution.id }}', execution_url: '={{ $execution.url }}', ts: '={{ $now.toISO() }}',
      }, matchingColumns: [], schema: [] },
      options: {},
    },
  });
  for (const name of SIDE_EFFECT_CANDIDATES) {
    if (!hasNode(wf, name) || !isLeaf(wf, name)) continue;
    node(wf, name).onError = 'continueErrorOutput';
    connect(wf, name, SIDE_EFFECT_LOG, { output: 1 });
  }

  // 4. Lease busy → wait and retry (12 × 5 s) instead of dropping; exhausted → log busy.
  addNode(wf, { name: '78a · Lease Retry Budget', type: 'n8n-nodes-base.code', typeVersion: 2, position: [3744, 2624], parameters: {
    jsCode: '// Lease busy: another reply for this customer is in flight. Retry instead of dropping the message.\nconst max = 12; // 12 x 5s = 60s budget\nconst attempt = $runIndex + 1;\nreturn $input.all().map((item) => ({json: {...(item.json || {}), lease_retry_attempt: attempt, lease_retry_exhausted: attempt > max}}));' } });
  addNode(wf, { name: '78b · Retry Lease?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [3968, 2624], parameters: {
    conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and',
      conditions: [{ id: 'lease-retry-left', leftValue: '={{ $json.lease_retry_exhausted }}', rightValue: '', operator: { type: 'boolean', operation: 'false', singleValue: true } }] },
    options: {} } });
  addNode(wf, { name: '78c · Lease Retry Wait', type: 'n8n-nodes-base.wait', typeVersion: 1.1, position: [4192, 2624], webhookId: 'b7c1d6a0-4f2e-4d55-9a51-78c0000078c0',
    parameters: { resume: 'timeInterval', amount: 5, unit: 'seconds' } });
  disconnect(wf, '78 · Lease Available?', '81 · Log Messenger Lease Busy', { output: 1 });
  connect(wf, '78 · Lease Available?', '78a · Lease Retry Budget', { output: 1 });
  connect(wf, '78a · Lease Retry Budget', '78b · Retry Lease?');
  connect(wf, '78b · Retry Lease?', '78c · Lease Retry Wait', { output: 0 });
  connect(wf, '78b · Retry Lease?', '81 · Log Messenger Lease Busy', { output: 1 });
  connect(wf, '78c · Lease Retry Wait', '76 · Read Messenger Lease');

  // 5. Handoff decision never reads a branch that did not run.
  patchCode(wf, '102 · Decide Messenger Handoff Alert',
    "const sources=[...$('22 · Route Customer Action').all(),...$('42 · Normalize AI').all(),...$('26 · Admin Command').all()].map((item)=>item.json || {});",
    "const pick=(name)=>$(name).isExecuted?$(name).all():[];\nconst sources=[...pick('22 · Route Customer Action'),...pick('42 · Normalize AI'),...pick('26 · Admin Command')].map((item)=>item.json || {});");

  // 6. Multi-line customer text is kept (sanitized + truncated, not rejected).
  patchCode(wf, '14 · Expand Messenger Events', 'const safe=(value,max=512)=>',
    "const cleanText=(value,max=4000)=>String(value ?? '').replace(/\\r\\n?/g,'\\n').replace(/[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]/g,' ').trim().slice(0,max);\nconst safe=(value,max=512)=>");
  patchCode(wf, '14 · Expand Messenger Events',
    "const text=safe(msg.text || postback.title || quick.payload || '',4000);",
    "const text=cleanText(msg.text || postback.title || quick.payload || '',4000);");

  // 7. One reply per burst: the execution owning the newest buffered message answers; no self-rebuild.
  patchCode(wf, '70 · Messenger Winner + Merge',
    "if(!rows.length){\n  for(const source of sourceTurns){const key=String(source.customer_key || source.wa_id || '');if(!groups.has(key))groups.set(key,[]);\n    groups.get(key).push({...source,buffer_row_id:'',buffer_wamid:String(source.wamid || source.event_key || '')});}\n}",
    "// No self-rebuild: if another execution already drained our row, it has answered it.\nconst ownKeys=new Set(sourceTurns.flatMap((x)=>[x.event_key,x.wamid]).map((v)=>String(v || '')).filter(Boolean));");
  patchCode(wf, '70 · Messenger Winner + Merge',
    '  const last=items[items.length-1];let cfg=last.cfg || {};',
    "  const last=items[items.length-1];\n  // Winner election: a newer message's execution will answer the whole burst.\n  if(![last.event_key,last.wamid,last.buffer_wamid].some((v)=>v&&ownKeys.has(String(v))))continue;\n  let cfg=last.cfg || {};");
  return wf;
}
