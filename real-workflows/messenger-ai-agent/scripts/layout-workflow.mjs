/** Position-only layout preserving every original coordinate ordering comparison.
 * n8n executionOrder=v1 uses canvas order: never regroup executable branches here.
 * New service lanes must have deliberate, distinct coordinates before calling.
 */
export function layoutWorkflow(workflow) {
  workflow.nodes=workflow.nodes.filter(n=>!String(n.id||'').startsWith('messenger-layout-'));
  const nodes=workflow.nodes;
  if(nodes.some(n=>n.type==='n8n-nodes-base.stickyNote'))throw new Error('Preserve/review existing notes before layout; do not silently overlap or remove them');
  const xs=[...new Set(nodes.map(n=>n.position?.[0]))].sort((a,b)=>a-b);
  const ys=[...new Set(nodes.map(n=>n.position?.[1]))].sort((a,b)=>a-b);
  if([...xs,...ys].some(x=>!Number.isFinite(x)))throw new Error('Every node requires explicit finite coordinates');
  const occupied=new Set();
  for(const n of nodes){const key=n.position.join(',');if(occupied.has(key))throw new Error('Duplicate node coordinates require explicit priority: '+n.name);occupied.add(key);}
  // 280px columns and 190px rows include room for the node label and ports.
  const xmap=new Map(xs.map((x,i)=>[x,i*280]));
  const ymap=new Map(ys.map((y,i)=>[y,i*190]));
  for(const n of nodes)n.position=[xmap.get(n.position[0]),ymap.get(n.position[1])];
  const totalWidth=Math.max(1120,xs.length*280);
  const titles=[
    ['01 · Intake and verification','GET verification · signed POST intake · acknowledge before processing'],
    ['02 · Context and customer controls','Messenger-scoped configuration · state · opt-out · operator commands'],
    ['03 · Response and ownership','Deterministic answers · AI and memory · handoff · final send gates'],
    ['04 · Delivery and evidence','Provider response · status reconciliation · business logs · cleanup'],
  ];
  // Notes sit above the graph, never behind nodes, so labels remain readable.
  const segment=totalWidth/4;
  titles.forEach(([title,body],i)=>workflow.nodes.push({
    id:'messenger-layout-header-'+i,name:'Canvas · '+title,type:'n8n-nodes-base.stickyNote',typeVersion:1,
    position:[i*segment,-280],parameters:{content:`## ${title}\n${body}\n\nBranches retain their verified canvas execution order.`,width:segment-32,height:200,color:[5,4,6,3][i]},
  }));
  return workflow;
}
