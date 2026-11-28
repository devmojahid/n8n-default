import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { consolidateLanes } from './consolidate-lanes.mjs';
import { hardenTransport } from './harden-transport.mjs';
import { hardenBusiness } from './harden-business.mjs';
const read = name => JSON.parse(readFileSync(new URL(`../v1.0.2-candidate/${name}.json`, import.meta.url)));
const base = hardenTransport(read('FB-MESSENGER-CUSTOMER-AUTOMATION')); hardenBusiness(base);
const w = consolidateLanes(base, read('FB-02-MESSENGER-CONFIG-SYNC'), read('FB-01-MESSENGER-ERROR-HANDLER'));
const node = name => w.nodes.find(n=>n.name===name);
let count=0;
const test=(name,fn)=>{fn();count++;console.log(`PASS ${name}`);};
const run=(name,sources={},input=[])=>new Function('$','$input',node(name).parameters.jsCode)(
  name=>({all:()=> (sources[name]||[]).map(json=>({json}))}),{all:()=>input.map(json=>({json}))}).map(i=>i.json);
const RealDate=globalThis.Date;const now=RealDate.parse('2026-10-09T06:00:00Z');
globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};
try {
 const codes=w.nodes.filter(n=>n.type==='n8n-nodes-base.code');for(const n of codes)new Function('$','$input','$execution','$now',n.parameters.jsCode);
 console.log(`COMPILE ${codes.length}/${codes.length} Code bodies`);
 const sources={'Cache · Read Config':[{key:'messengerPageId',value:'PAGE'},{key:'messengerVerifyTokenHmac',value:'a'.repeat(64)}],
  'Cache · Read Quick_Replies':[{}],'Cache · Read Knowledge':[{question:'Q',answer:'A'}],'Cache · Read Products':[{}]};
 const packed=run('Cache · Build Complete Snapshot',sources)[0];
 test('single snapshot atomically contains all four successful datasets',()=>{const s=JSON.parse(packed.value);assert.equal(s.config.length,2);assert.equal(s.knowledge.length,1);assert.deepEqual(s.products,[]);assert.equal(s.synced_at,new Date(now).toISOString());});
 test('read failure cannot publish partial or empty replacement',()=>assert.throws(()=>run('Cache · Build Complete Snapshot',{...sources,'Cache · Read Knowledge':[{error:'read failed'}]}),/READ_FAILED/));
 test('empty mandatory Config cannot publish snapshot',()=>assert.throws(()=>run('Cache · Build Complete Snapshot',{...sources,'Cache · Read Config':[{}]}),/SOURCE_EMPTY/));
 test('snapshot config excludes verify tokens, credentials, unknown keys and extra row columns',()=>{
  const config=[...sources['Cache · Read Config'],{key:'verifyToken',value:'SYNTHETIC_PRIVATE'},
   {key:'messengerVerifyToken',value:'SYNTHETIC_PRIVATE'},{key:'accessToken',value:'SYNTHETIC_PRIVATE'},
   {key:'somethingNew',value:'SYNTHETIC_PRIVATE'},{key:'businessName',value:'Public business',notes:'SYNTHETIC_PRIVATE'}];
  const result=run('Cache · Build Complete Snapshot',{...sources,'Cache · Read Config':config})[0];
  assert.ok(!result.value.includes('SYNTHETIC_PRIVATE'));assert.ok(JSON.parse(result.value).config.some(r=>r.key==='messengerVerifyTokenHmac'));
 });
 const lookup='13s · Read Complete Messenger Snapshot';
 test('fresh snapshot restores existing parser source contract',()=>{assert.equal(run('13a · Read Messenger Config',{[lookup]:[packed]})[0].key,'messengerPageId');assert.deepEqual(run('13d · Read Messenger Products',{[lookup]:[packed]}),[{}]);});
 test('stale, missing and duplicate snapshots fail closed',()=>{
  assert.throws(()=>run('13a · Read Messenger Config',{[lookup]:[]}),/UNAVAILABLE/);
  assert.throws(()=>run('13a · Read Messenger Config',{[lookup]:[packed,packed]}),/DUPLICATED/);
  const stale={...JSON.parse(packed.value),synced_at:new Date(now-301000).toISOString()};
  assert.throws(()=>run('13a · Read Messenger Config',{[lookup]:[{...packed,value:JSON.stringify(stale)}]}),/STALE/);
 });
 test('GET verification exposes only exact digest row',()=>{const rows=run('03 · Read Messenger Verify Config',{'03s · Read Verification Snapshot':[packed]});assert.equal(rows.length,1);assert.equal(rows[0].key,'messengerVerifyTokenHmac');});
 test('hot path has no Sheets reads or helper workflow references',()=>{
  for(const prefix of ['03 ·','13a ·','13b ·','13c ·','13d ·'])assert.equal(w.nodes.find(n=>n.name.startsWith(prefix)).type,'n8n-nodes-base.code');
  assert.equal(w.settings.errorWorkflow,'ZSKPOlm1YpkAw9Sn');assert.equal(w.nodes.filter(n=>n.type==='n8n-nodes-base.errorTrigger').length,1);
  assert.equal(w.nodes.filter(n=>n.type==='n8n-nodes-base.executeWorkflow').length,0);
 });
 test('error lane needs its own proven operator response window',()=>{
  const source={'Error · Build Operator Alert':[{operator_page:'PAGE',operator_psid:'ADMIN',alert_ready:true}]};
  assert.equal(run('Error · Enforce Operator Window',source,[])[0].alert_ready,false);
  assert.equal(run('Error · Enforce Operator Window',source,[{wa_id:'messenger:PAGE:ADMIN',last_inbound_at:String(now-1000)}])[0].alert_ready,true);
  assert.equal(run('Error · Enforce Operator Window',source,[{wa_id:'messenger:PAGE:OTHER',last_inbound_at:String(now-1000)}])[0].alert_ready,false);
 });
 test('error-handler failures do not recursively alert',()=>assert.deepEqual(run('Error · Format Error',{},[{execution:{lastNodeExecuted:'Error · Log Messenger Error'}}]),[]));
 test('all graph targets exist and IDs remain unique',()=>{
  const names=new Set(w.nodes.map(n=>n.name));assert.equal(names.size,w.nodes.length);assert.equal(new Set(w.nodes.map(n=>n.id)).size,w.nodes.length);
  for(const [from,types]of Object.entries(w.connections)){assert.ok(names.has(from));for(const outputs of Object.values(types))for(const slot of outputs)for(const e of slot)assert.ok(names.has(e.node),e.node);}
  const positions=new Set();for(const n of w.nodes){const p=JSON.stringify(n.position);assert.ok(!positions.has(p),'duplicate position '+p);positions.add(p);}
 });
 test('parser identifies validated cached snapshot and keeps raw token outside customer output',()=>{
  const result=run('14 · Expand Messenger Events',{
   '01 · Messenger Webhook':[{body:{object:'page',entry:[{id:'PAGE',messaging:[{sender:{id:'CUSTOMER'},recipient:{id:'PAGE'},timestamp:now,message:{mid:'MID',text:'hi'}}]}]}}],
   '13a · Read Messenger Config':JSON.parse(packed.value).config,
   [lookup]:[packed],
  })[0];
  assert.equal(result.config_snapshot_status,'CACHED_VALIDATED');assert.equal(result.cfg.config_synced_at,new Date(now).toISOString());
  assert.equal(result.cfg.messengerVerifyTokenHmac,'');assert.ok(result.config_snapshot_id.includes(new Date(now).toISOString()));
 });
 console.log(`CONSOLIDATION ${count} tests passed; schedule/error trigger execution and cache prime need instance evidence`);
} finally{globalThis.Date=RealDate;}
