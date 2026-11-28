// Pure, additive workflow transformation. Does not call n8n or mutate its input.
// This is durable acceptance only: automatic recovery/draining is NOT enabled.
import { randomUUID } from 'node:crypto';

export const inboxColumns = [
  ['acceptance_id', 'string'], ['event_index', 'number'], ['page_id', 'string'],
  ['event_kind', 'string'], ['envelope_json', 'string'], ['status', 'string'],
  ['accepted_at', 'date'], ['source_execution_id', 'string'],
].map(([name, type]) => ({ name, type }));

export function splitInboxEnvelopes(body, executionId, now) {
  const rows = [];
  const emit = (envelope, page, kind) => rows.push({
    acceptance_id: `${executionId}:${rows.length}`, event_index: rows.length,
    page_id: String(page ?? ''), event_kind: kind,
    envelope_json: JSON.stringify(envelope), status: 'accepted_recovery_not_automated',
    accepted_at: now, source_execution_id: String(executionId),
  });
  if (body && body.object === 'page' && Array.isArray(body.entry) && body.entry.length) {
    for (const entry of body.entry) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        emit({ ...body, entry: [entry] }, '', 'malformed_entry'); continue;
      }
      const { messaging, standby, ...metadata } = entry;
      let count = 0;
      for (const [kind, events] of [['messaging', messaging], ['standby', standby]]) {
        if (Array.isArray(events)) for (const event of events) {
          emit({ ...body, entry: [{ ...metadata, [kind]: [event] }] }, entry.id, kind); count++;
        }
      }
      // Preserve unexpected fields and malformed/empty arrays for diagnosis.
      if (!count || (messaging !== undefined && !Array.isArray(messaging)) ||
          (standby !== undefined && !Array.isArray(standby))) {
        emit({ ...body, entry: [entry] }, entry.id, 'unclassified_entry');
      }
    }
  } else emit(body ?? {}, '', 'unclassified_payload');
  return rows;
}

export function hardenIngress(workflow, { inboxTableId } = {}) {
  if (!inboxTableId || typeof inboxTableId !== 'string') throw new Error('inboxTableId required');
  const w = structuredClone(workflow);
  const gate = '10 · POST Signature Valid?';
  const ack = '11 · Respond POST 200';
  if (!w.nodes.some(n => n.name === gate) || !w.nodes.some(n => n.name === ack)) throw new Error('Ingress source drift');
  if (w.connections[gate]?.main?.[0]?.length !== 1 || w.connections[gate].main[0][0].node !== ack)
    throw new Error('Expected signature-valid branch directly connected to ACK');
  const names = ['10a · Prepare Durable Messenger Inbox', '10b · Persist Messenger Inbox', '10c · Verify Durable Acceptance'];
  if (w.nodes.some(n => names.includes(n.name))) throw new Error('Ingress already hardened');
  const link = node => ({ node, type: 'main', index: 0 });
  const schema = inboxColumns.map(c => ({ id: c.name, displayName: c.name, type: c.type === 'date' ? 'dateTime' : c.type,
    required: false, defaultMatch: false, display: true, canBeUsedToMatch: true }));
  w.nodes.push({id:randomUUID(),name:names[0],type:'n8n-nodes-base.code',typeVersion:2,position:[900,400],
    parameters:{mode:'runOnceForAllItems',jsCode:`const splitInboxEnvelopes = ${splitInboxEnvelopes.toString()};
const hook = $('01 · Messenger Webhook').all(1).find(i => i && i.json) || {json:{}};
let body = hook.json.body;
if (body === undefined || body === null) throw new Error('MESSENGER_SIGNED_BODY_NOT_AVAILABLE');
if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = { malformed_raw_body: body }; } }
return splitInboxEnvelopes(body, $execution.id, new Date().toISOString()).map(json => ({json}));`},
    onError:'stopWorkflow'},
  {id:randomUUID(),name:names[1],type:'n8n-nodes-base.dataTable',typeVersion:1.1,position:[1120,400],
    parameters:{resource:'row',operation:'insert',dataTableId:{__rl:true,mode:'id',value:inboxTableId},
      columns:{mappingMode:'defineBelow',value:Object.fromEntries(inboxColumns.map(c=>[c.name,`={{ $json.${c.name} }}`])),
        matchingColumns:[],schema,attemptToConvertTypes:false,convertFieldsToString:false},options:{optimizeBulk:false}},
    onError:'stopWorkflow',alwaysOutputData:false},
  {id:randomUUID(),name:names[2],type:'n8n-nodes-base.code',typeVersion:2,position:[1340,400],
    parameters:{mode:'runOnceForAllItems',jsCode:`const expected = $('${names[0]}').all().map(i => i.json.acceptance_id);
const actual = $input.all().map(i => i.json || {});
const saved = new Set(actual.filter(i => i.id !== undefined && i.id !== null).map(i => i.acceptance_id));
if (actual.length !== expected.length || expected.some(id => !saved.has(id))) throw new Error('MESSENGER_INBOX_ACCEPTANCE_INCOMPLETE');
return [{json:{durably_accepted:true,accepted_events:expected.length,source_execution_id:$execution.id}}];`},onError:'stopWorkflow'});
  w.connections[gate].main[0] = [link(names[0])];
  for (let i=0;i<names.length;i++) w.connections[names[i]]={main:[[link(names[i+1] || ack)]]};
  return w;
}
