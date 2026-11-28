import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hardenTransport } from './harden-transport.mjs';
import { hardenBatch, uniquePhysicalRows } from './harden-batch.mjs';
const base=JSON.parse(readFileSync(new URL('../v1.0.2-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json',import.meta.url)));
const original=hardenTransport(base);const before=JSON.stringify(original);const w=hardenBatch(original);
assert.equal(JSON.stringify(original),before);
assert.deepEqual(w.connections['80b · Messenger Lease Confirmed?'].main[1],original.connections['80b · Messenger Lease Confirmed?'].main[1]);
assert.equal(uniquePhysicalRows([{id:1},{id:'1'},{id:2},{},{id:null}]).length,4);
const code=name=>w.nodes.find(n=>n.name===name).parameters.jsCode;
const source={customer_key:'c',cfg:{},event_key:'m',user_text:'Hi'};
const row={id:1,wa_id:'c',wamid:'m',content:JSON.stringify(source),ts:'2026-10-09T00:00:00Z'};
const merge=new Function('$','$input',code('70 · Messenger Winner + Merge'));
const merged=merge(()=>({all:()=>[{json:source}]}),{all:()=>[{json:row},{json:row}]});
assert.equal(merged[0].json.user_text,'Hi');assert.equal(merged[0].json.buffer_count,1);
const leaseSource={customer_key:'c',lease_lock_owner:'owner',final_side_effect_allowed:true};
const lease={id:7,customer_key:'c',lock_owner:'owner',lease_expires_at:'2099-01-01'};
for(const [name,resultKey] of [['80 · Restore Messenger Lease Context','lease_acquired'],['91c · Check Final Messenger Lease','final_side_effect_allowed']]){
 const run=new Function('$','$input',code(name));
 const call=rows=>run(()=>({all:()=>[{json:leaseSource}]}),{all:()=>rows.map(json=>({json}))})[0].json;
 assert.equal(call([lease,lease])[resultKey],true,'Repeated query result must preserve ownership');
 assert.equal(call([lease,{...lease,id:8}])[resultKey],false,'Distinct duplicate physical rows must reject');
 assert.equal(call([{...lease,lock_owner:'another'}])[resultKey],false,'Different owner must reject');
 assert.equal(call([{...lease,lease_expires_at:'2000-01-01'}])[resultKey],false,'Expired owner must reject');
}
const confirmed={...leaseSource,lease_acquired:true,cfg:{botOn:true},buffer_rows:[{id:'1',wamid:'m'}]};
const loser={customer_key:'loser',buffer_rows:[{id:'2',wamid:'m2'}]};
const confirmedLookup=name=>({all:branch=>{
 if(name==='80b · Messenger Lease Confirmed?'&&branch===0)return [{json:confirmed}];
 if(name==='70 · Messenger Winner + Merge')return [{json:confirmed},{json:loser}];
 throw new Error(`Unexpected source ${name} output ${branch}`);
}});
const marked=new Function('$',code('71 · Expand Buffer Merge Rows'))(confirmedLookup);
assert.deepEqual(marked.map(x=>x.json.buffer_wamid),['m']);
const restored=new Function('$',code('73 · Restore Winner After Merge'))(confirmedLookup);
assert.equal(restored.length,1);assert.equal(restored[0].json.lease_lock_owner,'owner');
assert.equal(restored[0].json.lease_acquired,true);assert.deepEqual(restored[0].json.cfg,{botOn:true});
assert.equal(restored[0].json.buffer_merge_marked,true);
const edges=from=>(w.connections[from]?.main||[]).flat().map(e=>e.node);
assert.deepEqual(edges('70 · Messenger Winner + Merge'),['76 · Read Messenger Lease']);
assert.deepEqual(edges('73 · Restore Winner After Merge'),['74 · Deterministic Sheet Match']);
assert.equal(w.connections['80b · Messenger Lease Confirmed?'].main[0][0].node,'71 · Expand Buffer Merge Rows');
const names=new Set(w.nodes.map(n=>n.name));
for(const [from,connections] of Object.entries(w.connections)){
 assert.ok(names.has(from));for(const branches of Object.values(connections))for(const branch of branches)for(const edge of branch)assert.ok(names.has(edge.node));
}
for(const n of w.nodes.filter(n=>n.type==='n8n-nodes-base.code'))new (Object.getPrototypeOf(async function(){}).constructor)(n.parameters.jsCode);
console.log('Batch fixtures passed: physical-row dedup; lease rejection; confirmed-only buffer marking; retained lease/config context; code compilation and connection targets.');
