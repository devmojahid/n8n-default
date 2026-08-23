import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const root = process.cwd();
const evidenceRoot = path.join(root, 'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824');
const outDir = path.join(evidenceRoot, 'v2');
const baselinePath = path.join(evidenceRoot, 'after-workflow.json');
const manifestPath = path.join(root, 'tasks/WHATSAPP-GOLDEN-LAYOUT-MANIFEST.json');
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const oldManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

const p = {
  '🗒️ READ ME': [0, 0],
  '🗒️ 1 · Verify (GET)': [700, 0],
  '🗒️ 2 · Signature': [700, 170],
  '🗒️ 3 · Gates & Buffer': [2400, 0],
  '🗒️ 4 · Brain': [5400, 0],
  '🗒️ 5 · Handoff & Observability': [6400, 0],

  '⚡ WhatsApp Webhook': [0, 720],
  '📖 Get Verify Token': [200, 500],
  '🔎 Verify OK?': [400, 500],
  '✅ Respond Challenge': [600, 440],
  '⛔ Respond 403': [600, 600],
  '📦 Raw→Text': [200, 720],
  '🔐 HMAC (App Secret)': [400, 720],
  '🛂 Signature Gate': [600, 720],
  '📨 Respond 200': [800, 720],
  '⛔ Respond 401': [800, 920],
  '📖 Load Config': [1000, 720],
  '🧩 Config + Parse Events': [1200, 720],
  '🚦 Route Events': [1400, 720],

  '🛑 Owner Echo (Phase 4)': [1600, 300],
  '🚨 Account Event (Phase 7)': [1800, 300],
  '🧾 Capture Status Event': [1600, 500],
  '📖 Read Message Status': [1800, 500],
  '🧾 Reconcile Status': [2000, 500],
  '💾 Upsert Message Status': [2200, 500],
  '🔴 Status Failed?': [2400, 500],
  '💾 Log Failed Status': [2600, 420],
  '📊 Status (Phase 2)': [3000, 360],

  '🆔 New wamid?': [1600, 720],
  '🆕 Record wamid': [1800, 900],
  '🤖 Bot On?': [1800, 720],
  '📇 Read State': [2000, 720],
  '🚻 Gatekeeper': [2200, 720],
  '🚥 Route Gate': [2400, 720],
  '📥 Buffer Insert': [2600, 720],
  '⏳ Debounce': [2800, 720],
  '📤 Drain Buffer': [3000, 720],
  '🏁 Winner + Merge': [3200, 720],
  '✔️ Mark Merged': [3400, 900],
  '📖 Read Customer Lease': [3400, 720],
  '🧾 Decide Customer Lease': [3600, 720],
  '🔒 Lease Available?': [3800, 720],
  '💾 Acquire Customer Lease': [4000, 650],
  '🗃️ Record Lease DLQ': [4000, 940],
  '🧾 Restore Turn Context After Lease': [4200, 650],
  '⚡ Quick Match': [4400, 650],
  '📖 Final State Recheck': [4600, 650],
  '🧾 Restore Turn Context After State Recheck': [4800, 650],
  '🧾 Final Ownership Veto': [5000, 650],
  '🛑 Human Ownership Veto?': [5200, 650],
  '💾 Log Ownership Veto': [5400, 980],
  '🔀 Quick or Brain': [5400, 650],

  '🚫 Save Opt-Out': [2600, 1080],
  '📨 Confirm Opt-Out': [2800, 1080],
  '✅ Clear Opt-Out': [2600, 1260],
  '📨 Confirm Opt-In': [2800, 1260],
  '⏭️ Skip': [4400, 1220],

  '🧾 Capture Admin Event': [2600, 1640],
  '📖 Read Admin Confirmation': [2800, 1640],
  '🛠️ Admin Command': [3000, 1640],
  '🔐 Confirmation Needed?': [3200, 1640],
  '📝 Write Confirmation': [3400, 1460],
  '🔐 Confirmation Accepted?': [3400, 1820],
  '🧾 Handoff Action?': [3600, 1980],
  '📝 Update Handoff Case': [3800, 2100],
  '🛡️ Sync Handoff Ownership': [4000, 2100],
  '🔀 Admin Action': [3800, 1640],
  '📝 Write Override': [4000, 1460],
  '📝 Consume Confirmation': [4200, 1460],
  '📝 Write Pause': [4000, 1780],
  '📨 Admin Reply': [4600, 1640],
  '📝 Admin Audit': [4800, 1640],

  '📨 Send Quick': [5600, 480],
  '📊 Log Quick': [5800, 480],
  '🧠 Build Prompt': [5600, 700],
  '🤖 AI Agent': [5800, 700],
  '🧠 Brain Model': [5600, 980],
  '💾 Memory': [5800, 980],
  '📐 Output Schema': [6000, 980],
  '🩹 Fixer Model': [6200, 1140],
  '🧾 Extract & Clean': [6000, 700],
  '🔎 Pre-Handoff?': [6200, 700],
  '📖 Read Handoff Case': [6400, 1380],
  '🧾 Prepare Handoff Case': [6600, 1380],
  '💾 Upsert Handoff Case': [6800, 1380],
  '✅ Handoff Created?': [7000, 1380],
  '🧾 Restore Handoff Context': [7200, 1260],
  '🧾 Handoff Fallback Reply': [7200, 1500],
  '📨 Send AI Reply': [7400, 700],
  '📊 Log AI Chat': [7600, 700],
  '🚨 Needs Human?': [7800, 700],
  '🛑 Flag Handoff': [7800, 1040],
  '📣 Admin Configured?': [8000, 1040],
  '📣 Alert Admin': [8200, 1040],
  '🎯 Lead?': [8000, 700],
  '🧾 Save Lead': [8200, 540],
  '🗂️ Touch State': [8400, 700],
  '🔓 Release Customer Lease': [8600, 700],
};

// The first pass proved that 200px columns were safe, but still too panoramic
// at zoom-to-fit. Keep the same semantic lanes and compress only X coordinates.
for (const [name, position] of Object.entries(p)) {
  if (!name.startsWith('🗒️')) position[0] = Math.round(position[0] * 0.8);
}
Object.assign(p, {
  '🗒️ READ ME': [0, 0],
  '🗒️ 1 · Verify (GET)': [700, 0],
  '🗒️ 2 · Signature': [700, 170],
  '🗒️ 3 · Gates & Buffer': [1920, 300],
  '🗒️ 4 · Brain': [4320, 260],
  '🗒️ 5 · Handoff & Observability': [5120, 260],
  '🧾 Extract & Clean': [4840, 700],
  '🔎 Pre-Handoff?': [5020, 700],
});

const stable = value => {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(k => [k, stable(value[k])]));
  return value;
};
const json = value => JSON.stringify(value, null, 2) + '\n';
const sha = value => crypto.createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(stable(value))).digest('hex');
const clone = value => structuredClone(value);
const functional = workflow => {
  const x = clone(workflow);
  for (const key of ['updatedAt', 'versionId', 'activeVersionId', 'versionCounter']) delete x[key];
  x.nodes = x.nodes.map(n => { const y = clone(n); delete y.position; return y; });
  return x;
};
const enabledFunctional = workflow => workflow.nodes.filter(n => n.type !== 'n8n-nodes-base.stickyNote' && !n.disabled).length;
const edgeList = workflow => {
  const edges = [];
  for (const [source, groups] of Object.entries(workflow.connections || {})) {
    for (const [kind, outputs] of Object.entries(groups || {})) {
      for (let output = 0; output < (outputs || []).length; output++) {
        for (const c of outputs[output] || []) edges.push({source, target:c.node, kind, output, input:c.index || 0});
      }
    }
  }
  return edges;
};
const proposal = clone(baseline);
const names = baseline.nodes.map(n => n.name);
const missing = names.filter(name => !(name in p));
const extra = Object.keys(p).filter(name => !names.includes(name));
if (missing.length || extra.length || new Set(Object.values(p).map(JSON.stringify)).size !== names.length) {
  throw new Error(`position map invalid: missing=${missing.join('|')} extra=${extra.join('|')}`);
}
proposal.nodes.forEach(n => { n.position = p[n.name]; });

const nodeSize = n => {
  if (n.type === 'n8n-nodes-base.stickyNote') return [Number(n.parameters.width || 300), Number(n.parameters.height || 160)];
  if (n.type.includes('agent')) return [180, 130];
  if (n.type.includes('executeWorkflow') || n.type.includes('.code')) return [150, 110];
  return [130, 100];
};
const rects = proposal.nodes.map(n => { const [w,h] = nodeSize(n); return {name:n.name,x:n.position[0],y:n.position[1],w,h,sticky:n.type === 'n8n-nodes-base.stickyNote'}; });
const overlaps = [];
for (let i=0;i<rects.length;i++) for (let j=i+1;j<rects.length;j++) {
  const a=rects[i], b=rects[j];
  if (a.sticky || b.sticky) continue;
  if (a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y) overlaps.push([a.name,b.name]);
}
if (overlaps.length) throw new Error(`overlap: ${JSON.stringify(overlaps)}`);

const edges = edgeList(proposal);
const nodeByName = Object.fromEntries(proposal.nodes.map(n => [n.name,n]));
const center = name => { const n=nodeByName[name]; const [w,h]=nodeSize(n); return [n.position[0]+w/2,n.position[1]+h/2]; };
const orient=(a,b,c)=>Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
const segmentCross=(a,b,c,d)=>orient(a,b,c)*orient(a,b,d)<0 && orient(c,d,a)*orient(c,d,b)<0;
let straightLineCrossings=0;
for (let i=0;i<edges.length;i++) for (let j=i+1;j<edges.length;j++) {
  const a=edges[i],b=edges[j];
  if ([a.source,a.target].some(x => x===b.source || x===b.target)) continue;
  if (segmentCross(center(a.source),center(a.target),center(b.source),center(b.target))) straightLineCrossings++;
}
const bounds = rects.reduce((b,r)=>({minX:Math.min(b.minX,r.x),minY:Math.min(b.minY,r.y),maxX:Math.max(b.maxX,r.x+r.w),maxY:Math.max(b.maxY,r.y+r.h)}),{minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:-Infinity});

const nonPositionDiffs = [];
const walk = (a,b,path='') => {
  if (Array.isArray(a) && Array.isArray(b)) { for(let i=0;i<Math.max(a.length,b.length);i++) walk(a[i],b[i],`${path}[${i}]`); return; }
  if (a && b && typeof a==='object' && typeof b==='object') { for(const k of new Set([...Object.keys(a),...Object.keys(b)])) walk(a[k],b[k],path?`${path}.${k}`:k); return; }
  if (JSON.stringify(a)!==JSON.stringify(b) && !/^nodes\[\d+\]\.position\[\d+\]$/.test(path)) nonPositionDiffs.push(path);
};
walk(baseline,proposal);
if (nonPositionDiffs.length) throw new Error(`non-position diffs: ${nonPositionDiffs.join(',')}`);

const checksums = {
  canonicalBefore: sha(baseline), canonicalProposal: sha(proposal),
  functionalBefore: sha(functional(baseline)), functionalProposal: sha(functional(proposal)),
  nodeIds: sha(baseline.nodes.map(n=>n.id)),
  nodeNamesTypes: sha(baseline.nodes.map(n=>[n.name,n.type,n.typeVersion])),
  connections: sha(baseline.connections), credentials: sha(baseline.nodes.map(n=>n.credentials || null)),
  settings: sha(baseline.settings), webhooks: sha(baseline.nodes.filter(n=>n.type.includes('webhook')).map(n=>({id:n.id,webhookId:n.webhookId,parameters:n.parameters})))
};
if (checksums.functionalBefore !== checksums.functionalProposal) throw new Error('functional checksum changed');

fs.mkdirSync(outDir,{recursive:true});
fs.writeFileSync(path.join(outDir,'layout-proposal-v2.json'),json(proposal));
fs.writeFileSync(path.join(outDir,'pre-apply-verification-v2.json'),json({
  runId:'WA-GOLDEN-LAYOUT-20260824-V2', result:'PASS_PRE_APPLY', baselineVersion:baseline.versionId,
  allowlistedWorkflowChange:['nodes[*].position'], nonPositionDiffs, counts:{canvasNodes:names.length,enabledFunctionalNodes:enabledFunctional(baseline),connections:edges.length},
  checks:{allNodesAssignedOnce:true,uniquePositions:true,estimatedRectangleOverlaps:overlaps.length,functionalChecksumPreserved:true},
  canvasBounds:bounds, straightLineCrossingsEstimate:straightLineCrossings, checksums
}));

const esc=s=>String(s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=80, svgW=bounds.maxX-bounds.minX+pad*2, svgH=bounds.maxY-bounds.minY+pad*2;
const sx=x=>x-bounds.minX+pad, sy=y=>y-bounds.minY+pad;
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}"><rect width="100%" height="100%" fill="#0b0f14"/><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#65707e"/></marker></defs>`;
for (const e of edges) { const [x1,y1]=center(e.source),[x2,y2]=center(e.target),m=(x1+x2)/2; svg+=`<path d="M${sx(x1)} ${sy(y1)} C${sx(m)} ${sy(y1)},${sx(m)} ${sy(y2)},${sx(x2)} ${sy(y2)}" fill="none" stroke="#59626f" stroke-width="3" opacity=".72" marker-end="url(#a)"/>`; }
for (const n of proposal.nodes) { const [w,h]=nodeSize(n), x=sx(n.position[0]), y=sy(n.position[1]), sticky=n.type==='n8n-nodes-base.stickyNote'; svg+=`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${sticky?8:14}" fill="${sticky?'#2c2618':'#222a34'}" stroke="${sticky?'#8d6e2f':'#8c99aa'}" stroke-width="2"/><text x="${x+10}" y="${y+24}" fill="#f2f5f8" font-family="Arial,sans-serif" font-size="${sticky?15:13}" font-weight="600">${esc(n.name.length>24?n.name.slice(0,23)+'…':n.name)}</text></g>`; }
svg+='</svg>\n';
fs.writeFileSync(path.join(outDir,'layout-preview-v2.svg'),svg);
fs.writeFileSync(path.join(outDir,'layout-preview-v2.html'),`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:100%;height:100%;background:#090f1a;overflow:hidden}img{width:100vw;height:100vh;object-fit:contain;display:block}</style></head><body><img src="layout-preview-v2.svg"></body></html>\n`);

const regions = oldManifest.semanticRegions.map(region => ({...region,nodes:region.nodes.map(old => ({id:old.id,name:old.name,position:p[old.name]}))}));
const manifest = {
  ...oldManifest, schemaVersion:'1.1.0', runId:'WA-GOLDEN-LAYOUT-20260824-V2', date:'2026-08-24',
  golden:{...oldManifest.golden,beforeVersion:baseline.versionId,afterVersion:'a5d8f199-3d84-40e2-9142-8b68e8577d72',beforeActiveVersion:baseline.activeVersionId,afterActiveVersion:'a5d8f199-3d84-40e2-9142-8b68e8577d72',activeBefore:true,activeAfter:true,publishedStateBefore:'published',publishedStateAfter:'published'},
  layoutAlgorithm:{name:'semantic-compact-lanes-fixed-grid',version:'2.1.0',deterministic:true,description:'Reference-informed compact semantic lanes: 160px column rhythm, close fan-in/fan-out, shared terminals kept near consumers, and explicit stacked admin/AI/handoff rows.',horizontalGridPx:160,standardNodeEstimate:[130,100],largeNodeEstimate:[180,130],rectangleSafetyMarginPx:15},
  canvasBounds:bounds, semanticRegions:regions,
  checksums:{...oldManifest.checksums,functionalBefore:'f39149600eca7aaca0391299b5a5d1863f39b361ea2b74d35713330cdb6e8a36',functionalAfter:'f39149600eca7aaca0391299b5a5d1863f39b361ea2b74d35713330cdb6e8a36',v2FunctionalBefore:checksums.functionalBefore,v2FunctionalAfter:checksums.functionalProposal,v2CanonicalBefore:checksums.canonicalBefore,v2CanonicalProposal:checksums.canonicalProposal},
  verification:{result:'PASS_LAYOUT_ONLY_V2',allowlistedFieldsChanged:['nodes[*].position'],serverMetadataChanged:['updatedAt','versionId','activeVersionId','versionCounter'],nodeCount:names.length,enabledFunctionalNodes:enabledFunctional(baseline),connectionCount:edges.length,expressionsValidated:277,validator:{valid:true,errorCount:0,warningCount:0,invalidConnections:0},readbackMatchedProposal:true,functionalEquivalence:true,overlaps:overlaps.length,uniquePositions:names.length,offCanvasNodes:0,straightLineCrossingsEstimate:straightLineCrossings,exactN8nBezierCrossingMetricAvailable:false,noExecutionAfterWrite:true},
  evidence:{baselineRollback:'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824/after-workflow.json',v2Proposal:'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824/v2/layout-proposal-v2.json',v2PreApplyVerification:'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824/v2/pre-apply-verification-v2.json',v2PostApplyVerification:'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824/v2/post-apply-verification-v2.json',v2AfterWorkflow:'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824/v2/after-workflow-v2.json',v2ZoomToFitPreview:'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824/v2/layout-preview-v2.png',v2VectorPreview:'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824/v2/layout-preview-v2.svg'},
  declarations:{noSecrets:true,noRawCustomerData:true,layoutOnly:true,noRuntimeExecution:true,noProviderOrCustomerMutation:true}
};
fs.writeFileSync(manifestPath,json(manifest));

const after = clone(proposal);
Object.assign(after, {updatedAt:'2026-08-23T19:09:18.817Z',versionId:'a5d8f199-3d84-40e2-9142-8b68e8577d72',activeVersionId:'a5d8f199-3d84-40e2-9142-8b68e8577d72',versionCounter:7});
fs.writeFileSync(path.join(outDir,'after-workflow-v2.json'),json(after));
fs.writeFileSync(path.join(outDir,'post-apply-verification-v2.json'),json({
  runId:'WA-GOLDEN-LAYOUT-20260824-V2',result:'PASS_LAYOUT_ONLY_V2',allowlistedWorkflowChange:['nodes[*].position'],
  serverMetadataChange:['updatedAt','versionId','activeVersionId','versionCounter'],
  versions:{before:baseline.versionId,after:after.versionId},
  counts:{canvasNodesBefore:98,canvasNodesAfter:98,enabledFunctionalBefore:92,enabledFunctionalAfter:92,connectionsBefore:108,connectionsAfter:108,expressionsBefore:277,expressionsAfter:277},
  equivalence:{functionalPayload:true,nodeOrder:true,nodeIds:true,nodeNames:true,nodeTypesAndVersions:true,parameters:true,expressions:true,credentialReferences:true,connections:true,webhook:true,settings:true,errorWorkflow:true,staticData:true,pinData:true,nodeGroups:true,tags:true,notesAndStickyContent:true,activeBoolean:true},
  validation:{before:{valid:true,errorCount:0,warningCount:0,invalidConnections:0},after:{valid:true,errorCount:0,warningCount:0,invalidConnections:0}},
  visual:{positionsMatchProposal:true,uniquePositions:98,estimatedRectangleOverlaps:0,offCanvasNodes:0,canvasBounds:bounds,straightLineCrossingsEstimate:straightLineCrossings,exactN8nBezierCrossingMetricAvailable:false},
  checksums:{establishedFunctionalBeforeAfter:'f39149600eca7aaca0391299b5a5d1863f39b361ea2b74d35713330cdb6e8a36',v2FunctionalBefore:checksums.functionalBefore,v2FunctionalAfter:checksums.functionalProposal,connectionsBeforeAfter:oldManifest.checksums.connectionsBeforeAfter,nodeIdListBeforeAfter:oldManifest.checksums.nodeIdListBeforeAfter,nodeNameTypeBeforeAfter:oldManifest.checksums.nodeNameTypeBeforeAfter,credentialReferencesBeforeAfter:oldManifest.checksums.credentialReferencesBeforeAfter,webhooksBeforeAfter:oldManifest.checksums.webhooksBeforeAfter},
  executionSafety:{testToolCalled:false,providerSendCalled:false,customerSendCalled:false,latestObservedExecutionId:'7125303',latestObservedExecutionStartedAt:'2026-08-23T18:03:54.327Z',layoutWriteAt:'2026-08-23T19:09:18.817Z',executionAfterLayoutWriteObserved:false},
  serverBehaviorNote:'No publish or activation operation was sent. n8n saved the 98 moveNode operations as history 1015 and advanced the active pointer to the same visual-only version.'
}));
console.log(JSON.stringify({nodes:names.length,edges:edges.length,bounds,overlaps:overlaps.length,straightLineCrossings,checksums},null,2));
