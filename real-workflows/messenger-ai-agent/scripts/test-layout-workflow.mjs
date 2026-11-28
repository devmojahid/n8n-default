import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layoutWorkflow} from './layout-workflow.mjs';
const w=JSON.parse(readFileSync(new URL('../v1.0.2-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json',import.meta.url)));
const before=structuredClone(w);layoutWorkflow(w);
const core=x=>({...x,nodes:x.nodes.filter(n=>!n.id.startsWith('messenger-layout-')).map(({position,...n})=>n)});
assert.deepEqual(core(w),core(before),'Only positions and new layout notes may change');
const rect=n=>({x:n.position[0],y:n.position[1],w:n.type==='n8n-nodes-base.stickyNote'?n.parameters.width:200,h:n.type==='n8n-nodes-base.stickyNote'?n.parameters.height:150});
for(let i=0;i<w.nodes.length;i++)for(let j=i+1;j<w.nodes.length;j++){const a=rect(w.nodes[i]),b=rect(w.nodes[j]);assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,`Overlap ${w.nodes[i].name} / ${w.nodes[j].name}`);}
const now=new Map(w.nodes.map(n=>[n.name,n]));
for(let i=0;i<before.nodes.length;i++)for(let j=i+1;j<before.nodes.length;j++)for(const axis of [0,1])assert.equal(Math.sign(now.get(before.nodes[i].name).position[axis]-now.get(before.nodes[j].name).position[axis]),Math.sign(before.nodes[i].position[axis]-before.nodes[j].position[axis]),'Coordinate priority changed');
const once=structuredClone(w);layoutWorkflow(w);assert.deepEqual(w,once,'Layout must be idempotent');
console.log('PASS: no overlaps, all pairwise coordinate priorities preserved, behavioral fields/connections unchanged, idempotent');
