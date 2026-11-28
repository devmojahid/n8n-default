// Pure workflow transformation. No n8n/API calls and no filesystem mutations.
import { randomUUID } from 'node:crypto';
export function hardenTransport(workflow) {
  const w = structuredClone(workflow);
  const node = name => { const n = w.nodes.find(n => n.name === name); if (!n) throw new Error(`Missing node: ${name}`); return n; };
  const replace = (name, from, to) => {
    const n = node(name);
    if (!n.parameters.jsCode.includes(from)) throw new Error(`Transport source drift: ${name}`);
    n.parameters.jsCode = n.parameters.jsCode.replace(from, to);
  };
  const link = name => ({ node: name, type: 'main', index: 0 });
  const chain = (from, ...to) => { w.connections[from] = { main: [to.map(link)] }; };
  let layoutSlot=0;
  const add = n => {
    n.id = randomUUID(); if (w.nodes.some(x => x.name === n.name || x.id === n.id)) throw new Error(`Duplicate node ${n.name}`);
    do { n.position=[800+(layoutSlot%8)*320,4000+Math.floor(layoutSlot/8)*260]; layoutSlot++; }
    while(w.nodes.some(x=>JSON.stringify(x.position)===JSON.stringify(n.position)));
    w.nodes.push(n);
  };
  const addCode = (id, name, jsCode, position) => add({ id, name, type: 'n8n-nodes-base.code', typeVersion: 2, position, parameters: { mode: 'runOnceForAllItems', jsCode }, onError: 'stopWorkflow' });

  replace('14 · Expand Messenger Events', 'statusEvent || echo ? event.sender', 'echo ? event.sender');
  replace('14 · Expand Messenger Events', 'statusEvent || echo ? event.recipient', 'echo ? event.recipient');
  const parser = node('14 · Expand Messenger Events');
  const start = parser.parameters.jsCode.indexOf('    if (delivery && Array.isArray(delivery.mids)) {');
  const end = parser.parameters.jsCode.indexOf('    if (echo)', start);
  if (start < 0 || end < 0) throw new Error('Receipt parser source drift');
  parser.parameters.jsCode = parser.parameters.jsCode.slice(0, start) + `    if (delivery || read) {
      const receipt=delivery || read;
      const status=read?'read':'delivered';
      const watermark=Number(receipt.watermark || 0);
      const mids=delivery&&Array.isArray(delivery.mids)?[...new Set(delivery.mids.map(v=>safe(v,512)).filter(Boolean))]:[];
      const receiptBase={...common,event_kind:'status',status,recipient_id:psid,recipient_key:keyFor(page,psid),
        receipt_watermark:Number.isFinite(watermark)&&watermark>0?watermark:0,trace_id:trace()};
      for(const raw of mids){const id=keyFor(page,raw);out.push({json:{...receiptBase,provider_message_id:id,
        provider_message_id_raw:raw,event_id:raw,event_key:id,wamid:id,current_turn_id:'status_'+raw,receipt_kind:'message_id'}});}
      if(!mids.length&&receiptBase.receipt_watermark){
        const id=keyFor(page,'receipt-'+status+'-'+psid+'-'+watermark);
        out.push({json:{...receiptBase,provider_message_id:'',provider_message_id_raw:'',event_id:String(watermark),
          event_key:id,wamid:id,current_turn_id:'status_'+watermark,receipt_kind:'watermark'}});
      } else if(!mids.length){out.push({json:{...receiptBase,event_kind:'unsupported',unsupported_reason:'RECEIPT_WITHOUT_MID_OR_WATERMARK'}});}
      continue;
    }
` + parser.parameters.jsCode.slice(end);

  node('64 · Normalize Status Event').parameters.jsCode = `return $input.all().map((item,index)=>{
    const j=item.json||{};const raw=String(j.provider_message_id||'').trim();
    return {json:{...j,recipient_key:'messenger:'+String(j.page_id||'')+':'+String(j.recipient_id||j.psid||''),
      provider_message_id:raw,receipt_watermark:Number(j.receipt_watermark||0),
      status_outcome:'RECEIVED_PROVIDER_STATUS',error_code:'',error_title:''},pairedItem:{item:index}};
  });`;
  node('95 · Read Messenger Provider Context').parameters.filters.conditions = [
    { keyName: 'recipient_key', keyValue: '={{ $json.recipient_key }}' },
  ];
  node('96 · Reconcile Messenger Status').parameters.jsCode = `
const events=$('64 · Normalize Status Event').all().map(i=>i.json||{});
const rows=$input.all().map(i=>i.json||{});const out=[];const emitted=new Map();
const rank={accepted:0,sent:10,delivered:20,read:30};
const ms=value=>{const n=Number(value);return Number.isFinite(n)&&n>0?(n<100000000000?n*1000:n):(Date.parse(String(value||''))||0);};
for(const event of events){
 const id=String(event.provider_message_id||'');const recipient=String(event.recipient_key||'');
 const prefix='messenger:'+String(event.page_id||'')+':';const watermark=Number(event.receipt_watermark||0);
 const matches=rows.filter(row=>String(row.recipient_key||'')===recipient&&String(row.provider_message_id||'').startsWith(prefix)&&
   (id?String(row.provider_message_id)===id:watermark>0&&ms(row.created_at)>0&&ms(row.created_at)<=watermark));
 if(!matches.length){out.push({json:{...event,status_correlated:false,status_outcome:'UNMATCHED_PROVIDER_STATUS'}});continue;}
 for(const prior of matches){
   const key=String(prior.provider_message_id);const previous=String((emitted.get(key)||prior).status||'');
   const incoming=String(event.status||'');
   const chosen=(rank[previous]??-1)>(rank[incoming]??-1)?previous:incoming;
   const result={...event,...prior,provider_message_id:key,provider_message_id_raw:key.slice(prefix.length),
     status:chosen,provider_status:chosen,previous_status:previous,receipt_timestamp:event.event_timestamp,
     received_at:new Date().toISOString(),monotonic_status_rank:rank[chosen]??-1,
     status_correlated:true,status_outcome:'CORRELATED_MONOTONIC_STATUS'};
   emitted.set(key,result);
 }
}
return [...out,...[...emitted.values()].map(json=>({json}))];`;
  // Do not create fake message-status rows keyed by a watermark or unknown receipt.
  chain('96 · Reconcile Messenger Status', '97 · Messenger Status Correlated?');
  w.connections['97 · Messenger Status Correlated?'].main[0] = [link('98 · Persist Messenger Status Context'), link('65 · Upsert Status Event')];
  node('98 · Persist Messenger Status Context').parameters.columns.value.created_at = '={{ $json.created_at }}';

  replace('77 · Decide Messenger Lease', "const active=Boolean(owner&&expires>Date.now()&&owner!==String(winner.trace_id || ''));", "const claim='messenger-execution:'+String($execution.id)+':'+key;\n  const active=Boolean(owner&&expires>Date.now()&&owner!==claim);");
  replace('77 · Decide Messenger Lease', "lease_lock_owner:String(winner.trace_id || '')", "lease_lock_owner:claim,lease_guarantee:'BEST_EFFORT_NOT_ATOMIC'");
  const readback = structuredClone(node('76 · Read Messenger Lease'));
  Object.assign(readback, { id: 'messenger-lease-acquire-readback', name: '79b · Read Acquired Messenger Lease', position: [2040, 1500], alwaysOutputData: true });
  readback.parameters.filters.conditions = [{ keyName: 'customer_key', keyValue: '={{ $json.customer_key }}' }];
  add(readback);
  chain('79 · Acquire Messenger Lease', readback.name);
  chain(readback.name, '80 · Restore Messenger Lease Context');
  node('80 · Restore Messenger Lease Context').parameters.jsCode = `
const sources=$('78 · Lease Available?').all(0).map(i=>i.json||{});const rows=$input.all().map(i=>i.json||{});
return sources.map(source=>{const matches=rows.filter(r=>String(r.customer_key||'')===String(source.customer_key||''));
const owned=matches.length===1&&String(matches[0].lock_owner||'')===String(source.lease_lock_owner||'')&&Date.parse(matches[0].lease_expires_at)>Date.now();
return {json:{...source,lease_acquired:owned,lease_state:owned?'active':'claim_lost',
  existing_lease_owner:owned?'':String(matches[0]?.lock_owner||'CLAIM_NOT_VERIFIED')}};});`;
  const acquired = structuredClone(node('78 · Lease Available?'));
  Object.assign(acquired, { id: 'messenger-lease-confirmed', name: '80b · Messenger Lease Confirmed?', position: [2450, 1500] });
  acquired.parameters.conditions.conditions[0].leftValue = '={{ $json.lease_acquired }}';
  add(acquired);
  chain('80 · Restore Messenger Lease Context', acquired.name);
  w.connections[acquired.name] = { main: [[link('74 · Deterministic Sheet Match')], [link('81 · Log Messenger Lease Busy')]] };
  // A rejected contender has no lease to release; an error-row output is not send context.
  delete w.connections['81 · Log Messenger Lease Busy'];

  const finalRead = structuredClone(readback);
  Object.assign(finalRead, { id: 'messenger-final-lease-read', name: '91b · Read Final Messenger Lease', position: [4030, 1500] });
  finalRead.parameters.filters.conditions = [{ keyName: 'customer_key', keyValue: '={{ $json.customer_key || $json.wa_id }}' }];
  add(finalRead);
  addCode('messenger-final-lease-guard', '91c · Check Final Messenger Lease', `
const sources=$('91 · Decide Final Messenger Ownership').all().map(i=>i.json||{});const rows=$input.all().map(i=>i.json||{});
return sources.map(source=>{const required=Boolean(source.lease_lock_owner);
const matches=rows.filter(r=>String(r.customer_key||'')===String(source.customer_key||source.wa_id||''));
const owned=!required||(matches.length===1&&String(matches[0].lock_owner||'')===String(source.lease_lock_owner)&&Date.parse(matches[0].lease_expires_at)>Date.now());
return {json:{...source,final_side_effect_allowed:source.final_side_effect_allowed===true&&owned,
  final_veto:source.final_veto===true||!owned,final_veto_reason:owned?source.final_veto_reason:'FINAL_LEASE_NOT_OWNED'}};});`, [4240, 1500]);
  chain('91 · Decide Final Messenger Ownership', finalRead.name);
  chain(finalRead.name, '91c · Check Final Messenger Lease');
  chain('91c · Check Final Messenger Lease', '92 · Final Messenger Send?');

  for (const name of ['50 · Send Messenger Reply', '33 · Send Operator Alert']) {
    const n=node(name);n.retryOnFail=false;delete n.maxTries;delete n.waitBetweenTries;
  }
  // A thrown transport failure does not prove the provider rejected the message.
  replace('52 · Classify Provider Result', "provider_status:accepted?'accepted':'failed'", "provider_status:accepted?'accepted':response.error||status>=200&&status<300?'unknown':'failed'");
  replace('52 · Classify Provider Result', 'send_attempt:1,max_attempts:1,replay_eligible:false', "send_attempt:1,max_attempts:1,replay_eligible:false,delivery_guarantee:'SINGLE_ATTEMPT_NO_AUTOMATIC_REPLAY'");
  node('60 · Upsert Failed Message Status').parameters.columns.value.status = "={{ $json.provider_status || 'unknown' }}";
  replace('34 · Classify Operator Result', "recipient !== '' && error === ''", "recipient !== '' && recipient === String(base.operator_psid || '') && error === ''");
  replace('34 · Classify Operator Result', "operator_send_status:sent?'SENT':'FAILED'", "operator_send_status:sent?'SENT':response.error||status>=200&&status<300?'UNKNOWN':'FAILED',send_attempt:1,max_attempts:1,replay_eligible:false");
  return w;
}
