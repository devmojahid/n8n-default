// Phase 1 — reliability: buffer carries every downstream field (H2), the error lane releases the
// failed execution's customer lease (H5), and customers never see internal setup text (H3).
import { node, patchCode, connect, addNode } from '../lib/wf.mjs';

export const CARRIED_FIELDS = ['language_mode', 'msg_count_today', 'count_date_prev', 'mid', 'event_id', 'business_scope_key',
  'recipient_key', 'context_contract_version', 'recipient_psid', 'name', 'message_type'];

export const SAFE_NO_OPERATOR_TEXT = 'Thanks for your patience. I have noted your request for our team. Meanwhile, feel free to ask me anything else.';

export function reliability(wf) {
  // H2: fields present after routing must survive the buffer round-trip (66 → Data Table → 70).
  patchCode(wf, '66 · Prepare Messenger Buffer',
    'event_timestamp:j.event_timestamp})',
    'event_timestamp:j.event_timestamp,' + CARRIED_FIELDS.map((f) => `${f}:j.${f}`).join(',') + '})');

  // H5: a crashed execution must not keep the customer locked. The lease owner is
  // 'messenger-execution:<executionId>:<customerKey>' (node 77), so the error lane can find it.
  addNode(wf, { name: 'Error · Read Active Leases', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [-320, 3600],
    onError: 'continueRegularOutput',
    parameters: { operation: 'get', dataTableId: { __rl: true, mode: 'id', value: 'Bq5Vas4SxaO8zii9', cachedResultName: 'wa_customer_leases_p3' },
      matchType: 'allConditions', filters: { conditions: [{ keyName: 'state', keyValue: 'active' }] }, returnAll: true } });
  addNode(wf, { name: 'Error · Pick Failed Execution Lease', type: 'n8n-nodes-base.code', typeVersion: 2, position: [-96, 3600],
    onError: 'continueRegularOutput',
    parameters: { jsCode: [
      "const failed=String(($('Error · Error Trigger').first().json.execution||{}).id||'');",
      "if(!failed)return [];",
      "const prefix='messenger-execution:'+failed+':';",
      "return $input.all().map((i)=>i.json||{}).filter((r)=>String(r.lock_owner||'').startsWith(prefix))",
      "  .map((r)=>({json:{customer_key:r.customer_key,lock_owner:r.lock_owner,failed_execution_id:failed}}));",
    ].join('\n') } });
  addNode(wf, { name: 'Error · Release Failed Lease', type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [128, 3600],
    onError: 'continueRegularOutput',
    parameters: { operation: 'update', dataTableId: { __rl: true, mode: 'id', value: 'Bq5Vas4SxaO8zii9', cachedResultName: 'wa_customer_leases_p3' },
      matchType: 'allConditions', filters: { conditions: [
        { keyName: 'customer_key', keyValue: '={{ $json.customer_key }}' }, { keyName: 'lock_owner', keyValue: '={{ $json.lock_owner }}' }] },
      columns: { mappingMode: 'defineBelow', value: { state: 'released', lease_expires_at: '={{ $now.toISO() }}',
        release_reason: 'error_lane', last_error: "={{ 'execution ' + $json.failed_execution_id + ' failed' }}" }, matchingColumns: [], schema: [] },
      options: {} } });
  connect(wf, 'Error · Error Trigger', 'Error · Read Active Leases');
  connect(wf, 'Error · Read Active Leases', 'Error · Pick Failed Execution Lease');
  connect(wf, 'Error · Pick Failed Execution Lease', 'Error · Release Failed Lease');
  // Crash ceiling: a lease nobody releases expires in 90 s, not 5 min.
  patchCode(wf, '14 · Expand Messenger Events', 'leaseSeconds:300', 'leaseSeconds:90');

  // H3: never tell a customer about internal setup.
  patchCode(wf, '42 · Normalize AI',
    "'I am noting this for the team. A human reply requires the Messenger operator destination to be configured.'",
    JSON.stringify(SAFE_NO_OPERATOR_TEXT).replace(/"/g, "'"));
  return wf;
}
