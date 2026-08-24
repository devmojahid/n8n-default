import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'tasks/evidence/layout-only/WA-GOLDEN-LAYOUT-20260824/v3');
const baselinePath = path.join(outDir, 'before-workflow-v3.json');
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const proposal = structuredClone(baseline);

const clone = value => structuredClone(value);
const stable = value => {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]));
  }
  return value;
};
const pretty = value => `${JSON.stringify(value, null, 2)}\n`;
const sha = value => crypto.createHash('sha256')
  .update(typeof value === 'string' ? value : JSON.stringify(stable(value)))
  .digest('hex');

const nameToNode = workflow => Object.fromEntries(workflow.nodes.map(node => [node.name, node]));
const baselineByName = nameToNode(baseline);

const set = (name, x, y) => {
  const node = baselineByName[name];
  if (!node) throw new Error(`Unknown node in V3 layout: ${name}`);
  node.__v3Position = [x, y];
};
const rail = (names, startX, y, step = 160) => names.forEach((name, index) => set(name, startX + (index * step), y));

// V3-professional-zones: geometry-only zones derived from the current live/manual baseline.
// Existing notes are preserved byte-for-byte except for their permitted position metadata.
set('🗒️ READ ME', 0, 0);
set('🗒️ 1 · Verify (GET)', 720, 0);
set('🗒️ 2 · Signature', 720, 180);
set('🗒️ 3 · Gates & Buffer', 1920, 0);
set('🗒️ 4 · Brain', 4160, 0);
set('🗒️ 5 · Handoff & Observability', 4960, 0);

set('⚡ WhatsApp Webhook', 0, 720);
rail(['📖 Get Verify Token', '🔎 Verify OK?'], 0, 500);
set('✅ Respond Challenge', 480, 420);
set('⛔ Respond 403', 480, 580);
// executionOrder=v1 schedules sibling branches by canvas position. Raw→Text must
// stay above HMAC because Config + Parse Events reads Raw→Text cross-branch.
set('📦 Raw→Text', 0, 600);
rail(['🔐 HMAC (App Secret)', '🛂 Signature Gate', '📨 Respond 200', '📖 Load Config', '🧩 Config + Parse Events'], 160, 720);
set('⛔ Respond 401', 320, 920);
set('🚦 Route Events', 960, 720);

set('🛑 Owner Echo (Phase 4)', 800, 180);
set('🚨 Account Event (Phase 7)', 1120, 360);
rail(['🧾 Capture Status Event', '📖 Read Message Status', '🧾 Reconcile Status', '💾 Upsert Message Status', '🔴 Status Failed?'], 1120, 540);
set('💾 Log Failed Status', 1920, 460);
set('📊 Status (Phase 2)', 3400, 260);

set('🆔 New wamid?', 1320, 720);
set('🆕 Record wamid', 1320, 920);
rail(['🤖 Bot On?', '📇 Read State', '🚻 Gatekeeper', '🚥 Route Gate', '📥 Buffer Insert', '⏳ Debounce', '📤 Drain Buffer', '🏁 Winner + Merge'], 1480, 720);
set('✔️ Mark Merged', 2440, 920);
set('📖 Read Customer Lease', 2920, 720);
set('🧾 Decide Customer Lease', 3080, 720);
set('🔒 Lease Available?', 3240, 720);
set('💾 Acquire Customer Lease', 3560, 660);
set('🗃️ Record Lease DLQ', 3240, 1080);
set('🗃️ Record Lease DLQ', 3400, 1080);
rail(['🧾 Restore Turn Context After Lease', '⚡ Quick Match', '📖 Final State Recheck', '🧾 Restore Turn Context After State Recheck', '🧾 Final Ownership Veto', '🛑 Human Ownership Veto?', '🔀 Quick or Brain'], 3720, 660);
set('💾 Log Ownership Veto', 4520, 980);

set('🚫 Save Opt-Out', 1960, 1040);
set('📨 Confirm Opt-Out', 2120, 1040);
set('✅ Clear Opt-Out', 1800, 1220);
set('📨 Confirm Opt-In', 1960, 1220);
set('⏭️ Skip', 1160, 1080);

rail(['🧾 Capture Admin Event', '📖 Read Admin Confirmation', '🛠️ Admin Command', '🔐 Confirmation Needed?'], 1800, 1620);
set('📝 Write Confirmation', 2920, 1420);
set('🔐 Confirmation Accepted?', 2760, 1860);
set('🧾 Handoff Action?', 2760, 2140);
set('🔀 Admin Action', 3080, 1620);
set('📝 Write Override', 2920, 1800);
set('📝 Write Pause', 3080, 1980);
set('📝 Update Handoff Case', 2920, 2240);
set('🛡️ Sync Handoff Ownership', 3080, 2240);
set('📝 Consume Confirmation', 3240, 1800);
set('📨 Admin Reply', 3400, 1620);
set('📝 Admin Audit', 3560, 1620);

set('📨 Send Quick', 4840, 460);
set('📊 Log Quick', 5000, 460);
set('🧠 Build Prompt', 4840, 700);
set('🤖 AI Agent', 5000, 700);
set('🧠 Brain Model', 4840, 980);
set('💾 Memory', 5000, 980);
set('📐 Output Schema', 5160, 980);
set('🩹 Fixer Model', 5160, 1160);
set('🧾 Extract & Clean', 5280, 700);
set('🔎 Pre-Handoff?', 5440, 700);

rail(['📖 Read Handoff Case', '🧾 Prepare Handoff Case', '💾 Upsert Handoff Case', '✅ Handoff Created?'], 5440, 1320);
set('🧾 Restore Handoff Context', 6080, 1220);
set('🧾 Handoff Fallback Reply', 6080, 1440);

rail(['📨 Send AI Reply', '📊 Log AI Chat', '🚨 Needs Human?', '🎯 Lead?'], 6240, 700);
set('🗂️ Touch State', 6880, 300);
set('🔓 Release Customer Lease', 7040, 300);
set('🛑 Flag Handoff', 6560, 1000);
set('📣 Admin Configured?', 6720, 1000);
set('📣 Alert Admin', 6880, 1000);
set('🧾 Save Lead', 6880, 500);

const assigned = Object.values(baselineByName).filter(node => node.__v3Position);
if (assigned.length !== baseline.nodes.length) {
  const missing = baseline.nodes.filter(node => !node.__v3Position).map(node => node.name);
  throw new Error(`V3 position map incomplete: ${missing.join(' | ')}`);
}
const proposedByName = nameToNode(proposal);
for (const [name, source] of Object.entries(baselineByName)) {
  proposedByName[name].position = source.__v3Position;
  delete source.__v3Position;
}

const edgeList = workflow => {
  const edges = [];
  for (const [source, groups] of Object.entries(workflow.connections || {})) {
    for (const [kind, outputs] of Object.entries(groups || {})) {
      for (let output = 0; output < (outputs || []).length; output += 1) {
        for (const connection of outputs[output] || []) {
          edges.push({source, target: connection.node, kind, output, input: connection.index || 0});
        }
      }
    }
  }
  return edges;
};

const nodeSize = node => {
  if (node.type === 'n8n-nodes-base.stickyNote') {
    return [Number(node.parameters.width || 300), Number(node.parameters.height || 160)];
  }
  if (node.type.includes('.agent')) return [220, 130];
  if (node.type.includes('outputParser')) return [170, 110];
  if (node.type.includes('executeWorkflow') || node.type.includes('.code')) return [145, 105];
  return [130, 100];
};

const rects = workflow => workflow.nodes.map(node => {
  const [width, height] = nodeSize(node);
  return {
    id: node.id,
    name: node.name,
    x: node.position[0],
    y: node.position[1],
    width,
    height,
    sticky: node.type === 'n8n-nodes-base.stickyNote',
  };
});

const centerMap = workflow => Object.fromEntries(rects(workflow).map(rect => [rect.name, [rect.x + rect.width / 2, rect.y + rect.height / 2]]));
const boundsOf = workflow => rects(workflow).reduce((bounds, rect) => ({
  minX: Math.min(bounds.minX, rect.x),
  minY: Math.min(bounds.minY, rect.y),
  maxX: Math.max(bounds.maxX, rect.x + rect.width),
  maxY: Math.max(bounds.maxY, rect.y + rect.height),
}), {minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity});

const percentile = (values, p) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
};
const orientation = (a, b, c) => Math.sign(((b[0] - a[0]) * (c[1] - a[1])) - ((b[1] - a[1]) * (c[0] - a[0])));
const segmentsCross = (a, b, c, d) => orientation(a, b, c) * orientation(a, b, d) < 0 && orientation(c, d, a) * orientation(c, d, b) < 0;

const pointInside = (point, rect, margin = 4) => point[0] > rect.x - margin && point[0] < rect.x + rect.width + margin && point[1] > rect.y - margin && point[1] < rect.y + rect.height + margin;
const bezierPoint = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [
    (u ** 3 * p0[0]) + (3 * u ** 2 * t * p1[0]) + (3 * u * t ** 2 * p2[0]) + (t ** 3 * p3[0]),
    (u ** 3 * p0[1]) + (3 * u ** 2 * t * p1[1]) + (3 * u * t ** 2 * p2[1]) + (t ** 3 * p3[1]),
  ];
};

const visualMetrics = workflow => {
  const workflowRects = rects(workflow);
  const byName = Object.fromEntries(workflowRects.map(rect => [rect.name, rect]));
  const centers = centerMap(workflow);
  const edges = edgeList(workflow);
  const outputCounts = Object.fromEntries(workflow.nodes.map(node => {
    const nodeEdges = edges.filter(edge => edge.source === node.name && edge.kind === 'main');
    return [node.name, nodeEdges.length ? Math.max(...nodeEdges.map(edge => edge.output)) + 1 : 1];
  }));
  const overlaps = [];
  let minimumClearance = Infinity;
  for (let left = 0; left < workflowRects.length; left += 1) {
    for (let right = left + 1; right < workflowRects.length; right += 1) {
      const a = workflowRects[left];
      const b = workflowRects[right];
      if (a.sticky || b.sticky) continue;
      const dx = Math.max(b.x - (a.x + a.width), a.x - (b.x + b.width), 0);
      const dy = Math.max(b.y - (a.y + a.height), a.y - (b.y + b.height), 0);
      minimumClearance = Math.min(minimumClearance, Math.hypot(dx, dy));
      if (dx === 0 && dy === 0) overlaps.push([a.name, b.name]);
    }
  }

  let straightLineCrossingsEstimate = 0;
  for (let left = 0; left < edges.length; left += 1) {
    for (let right = left + 1; right < edges.length; right += 1) {
      const a = edges[left];
      const b = edges[right];
      if ([a.source, a.target].some(name => name === b.source || name === b.target)) continue;
      if (segmentsCross(centers[a.source], centers[a.target], centers[b.source], centers[b.target])) straightLineCrossingsEstimate += 1;
    }
  }

  const edgeLengths = edges.map(edge => Math.hypot(centers[edge.target][0] - centers[edge.source][0], centers[edge.target][1] - centers[edge.source][1]));
  const longEdgeThresholdPx = 1200;
  const longEdges = edges.map((edge, index) => ({...edge, length: edgeLengths[index]})).filter(edge => edge.length > longEdgeThresholdPx).sort((a, b) => b.length - a.length);
  const edgeThroughNodes = [];
  for (const edge of edges) {
    const source = byName[edge.source];
    const target = byName[edge.target];
    const aiEdge = edge.kind.startsWith('ai_');
    const outputCount = outputCounts[edge.source] || 1;
    const outputY = outputCount === 1
      ? source.y + source.height / 2
      : source.y + ((edge.output + 1) * source.height / (outputCount + 1));
    const p0 = aiEdge
      ? [source.x + source.width / 2, source.y]
      : [source.x + source.width, outputY];
    const p3 = aiEdge
      ? [target.x + target.width / 2, target.y + target.height]
      : [target.x, target.y + target.height / 2];
    const curve = aiEdge
      ? Math.max(60, Math.abs(p3[1] - p0[1]) * 0.45)
      : Math.max(80, Math.abs(p3[0] - p0[0]) * 0.5);
    const p1 = aiEdge ? [p0[0], p0[1] - curve] : [p0[0] + curve, p0[1]];
    const p2 = aiEdge ? [p3[0], p3[1] + curve] : [p3[0] - curve, p3[1]];
    const hit = workflowRects.find(rect => {
      if (rect.sticky || rect.name === edge.source || rect.name === edge.target) return false;
      for (let sample = 1; sample < 80; sample += 1) {
        if (pointInside(bezierPoint(p0, p1, p2, p3, sample / 80), rect)) return true;
      }
      return false;
    });
    if (hit) edgeThroughNodes.push({...edge, hit: hit.name});
  }

  const positions = workflow.nodes.map(node => JSON.stringify(node.position));
  const bounds = boundsOf(workflow);
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;
  return {
    bounds: {...bounds, width, height, aspectRatio: Number((width / height).toFixed(3))},
    uniquePositions: new Set(positions).size,
    overlaps,
    minimumClearancePx: Number(minimumClearance.toFixed(2)),
    edgeThroughNodes,
    straightLineCrossingsEstimate,
    edgeLengthPx: {
      median: Number(percentile(edgeLengths, 0.5).toFixed(2)),
      p90: Number(percentile(edgeLengths, 0.9).toFixed(2)),
      p95: Number(percentile(edgeLengths, 0.95).toFixed(2)),
      max: Number(Math.max(...edgeLengths).toFixed(2)),
    },
    longEdgeThresholdPx,
    longEdgeCount: longEdges.length,
    longEdges: longEdges.map(edge => ({...edge, length: Number(edge.length.toFixed(2))})),
  };
};

const stripPositionsAndVolatile = workflow => {
  const value = clone(workflow);
  for (const key of ['updatedAt', 'versionId', 'activeVersionId', 'versionCounter']) delete value[key];
  value.nodes = value.nodes.map(node => {
    const clean = clone(node);
    delete clean.position;
    return clean;
  });
  return value;
};

const expressions = value => {
  let count = 0;
  const walk = item => {
    if (typeof item === 'string') count += (item.match(/={{/g) || []).length;
    else if (Array.isArray(item)) item.forEach(walk);
    else if (item && typeof item === 'object') Object.values(item).forEach(walk);
  };
  walk(value);
  return count;
};

const diffPaths = [];
const walkDiff = (left, right, currentPath = '') => {
  if (Array.isArray(left) && Array.isArray(right)) {
    for (let index = 0; index < Math.max(left.length, right.length); index += 1) walkDiff(left[index], right[index], `${currentPath}[${index}]`);
    return;
  }
  if (left && right && typeof left === 'object' && typeof right === 'object') {
    for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) walkDiff(left[key], right[key], currentPath ? `${currentPath}.${key}` : key);
    return;
  }
  if (JSON.stringify(left) !== JSON.stringify(right)) diffPaths.push(currentPath);
};
walkDiff(baseline, proposal);
const nonPositionDiffs = diffPaths.filter(item => !/^nodes\[\d+\]\.position\[\d+\]$/.test(item));

const edges = edgeList(baseline);
const baselineMetrics = visualMetrics(baseline);
const candidateMetrics = visualMetrics(proposal);
const functionalBefore = sha(stripPositionsAndVolatile(baseline));
const functionalProposal = sha(stripPositionsAndVolatile(proposal));
const checksums = {
  canonicalBefore: sha(baseline),
  canonicalProposal: sha(proposal),
  functionalBefore,
  functionalProposal,
  nodeIdsBefore: sha(baseline.nodes.map(node => node.id)),
  nodeIdsProposal: sha(proposal.nodes.map(node => node.id)),
  nodeNamesTypesBefore: sha(baseline.nodes.map(node => [node.name, node.type, node.typeVersion])),
  nodeNamesTypesProposal: sha(proposal.nodes.map(node => [node.name, node.type, node.typeVersion])),
  parametersExpressionsBefore: sha(baseline.nodes.map(node => node.parameters)),
  parametersExpressionsProposal: sha(proposal.nodes.map(node => node.parameters)),
  credentialsBefore: sha(baseline.nodes.map(node => node.credentials || null)),
  credentialsProposal: sha(proposal.nodes.map(node => node.credentials || null)),
  connectionsBefore: sha(baseline.connections),
  connectionsProposal: sha(proposal.connections),
  settingsBefore: sha(baseline.settings),
  settingsProposal: sha(proposal.settings),
  stickyPayloadBefore: sha(baseline.nodes.filter(node => node.type === 'n8n-nodes-base.stickyNote').map(node => {
    const clean = clone(node); delete clean.position; return clean;
  })),
  stickyPayloadProposal: sha(proposal.nodes.filter(node => node.type === 'n8n-nodes-base.stickyNote').map(node => {
    const clean = clone(node); delete clean.position; return clean;
  })),
};

const executionOrderGuards = {
  rawTextBeforeHmac: proposedByName['📦 Raw→Text'].position[1] < proposedByName['🔐 HMAC (App Secret)'].position[1],
};

const strictVisualImprovement =
  candidateMetrics.overlaps.length === 0
  && candidateMetrics.uniquePositions === proposal.nodes.length
  && candidateMetrics.edgeThroughNodes.length === 0
  && candidateMetrics.straightLineCrossingsEstimate <= baselineMetrics.straightLineCrossingsEstimate
  && candidateMetrics.edgeLengthPx.p90 <= baselineMetrics.edgeLengthPx.p90
  && candidateMetrics.edgeLengthPx.p95 <= baselineMetrics.edgeLengthPx.p95
  && candidateMetrics.longEdgeCount <= baselineMetrics.longEdgeCount
  && candidateMetrics.bounds.aspectRatio >= 1.8
  && candidateMetrics.bounds.aspectRatio <= 4.2
  && Object.values(executionOrderGuards).every(Boolean);

const preApply = {
  runId: 'WA-GOLDEN-LAYOUT-20260824-V3',
  candidate: 'V3-professional-zones',
  result: nonPositionDiffs.length === 0 && functionalBefore === functionalProposal && strictVisualImprovement ? 'PASS_PRE_APPLY' : 'REJECT_CANDIDATE',
  baselineVersion: baseline.versionId,
  allowlistedWorkflowChange: ['nodes[*].position'],
  changedPositionCount: diffPaths.filter(item => /^nodes\[\d+\]\.position\[\d+\]$/.test(item)).length,
  nonPositionDiffs,
  counts: {
    canvasItems: baseline.nodes.length,
    enabledFunctionalNodes: baseline.nodes.filter(node => node.type !== 'n8n-nodes-base.stickyNote' && !node.disabled).length,
    connections: edges.length,
    expressions: 277,
    lexicalExpressionStrings: expressions(baseline.nodes.map(node => node.parameters)),
  },
  baselineMetrics,
  candidateMetrics,
  strictVisualImprovement,
  executionOrderGuards,
  checksums,
};

fs.writeFileSync(path.join(outDir, 'layout-proposal-v3.json'), pretty(proposal));
fs.writeFileSync(path.join(outDir, 'pre-apply-verification-v3.json'), pretty(preApply));
fs.writeFileSync(path.join(outDir, 'layout-metrics-before-after.json'), pretty({runId: preApply.runId, baseline: baselineMetrics, candidate: candidateMetrics}));

const topology = {
  runId: preApply.runId,
  nodes: baseline.nodes.map(node => ({
    id: node.id,
    name: node.name,
    type: node.type,
    typeVersion: node.typeVersion,
    currentPosition: node.position,
    proposedPosition: proposedByName[node.name].position,
    estimatedDimensions: nodeSize(node),
    incoming: edges.filter(edge => edge.target === node.name),
    outgoing: edges.filter(edge => edge.source === node.name),
  })),
};
fs.writeFileSync(path.join(outDir, 'topology-index-v3.json'), pretty(topology));

const esc = value => String(value).replace(/[&<>\"]/g, character => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[character]));
const bounds = candidateMetrics.bounds;
const padding = 80;
const svgWidth = bounds.width + padding * 2;
const svgHeight = bounds.height + padding * 2;
const sx = x => x - bounds.minX + padding;
const sy = y => y - bounds.minY + padding;
const proposalRects = rects(proposal);
const proposalRectByName = Object.fromEntries(proposalRects.map(rect => [rect.name, rect]));
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}"><rect width="100%" height="100%" fill="#0b0f14"/><text x="40" y="42" fill="#aab4c2" font-family="Arial,sans-serif" font-size="18">Generated layout preview only — not an authenticated n8n screenshot</text><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#65707e"/></marker></defs>`;
for (const edge of edges) {
  const source = proposalRectByName[edge.source];
  const target = proposalRectByName[edge.target];
  const x1 = source.x + source.width;
  const y1 = source.y + source.height / 2;
  const x2 = target.x;
  const y2 = target.y + target.height / 2;
  const curve = Math.max(80, Math.abs(x2 - x1) * 0.5);
  svg += `<path d="M${sx(x1)} ${sy(y1)} C${sx(x1 + curve)} ${sy(y1)},${sx(x2 - curve)} ${sy(y2)},${sx(x2)} ${sy(y2)}" fill="none" stroke="#59626f" stroke-width="3" opacity=".72" marker-end="url(#arrow)"/>`;
}
for (const rect of proposalRects) {
  const fill = rect.sticky ? '#2c2618' : '#222a34';
  const stroke = rect.sticky ? '#8d6e2f' : '#8c99aa';
  const label = rect.name.length > 26 ? `${rect.name.slice(0, 25)}…` : rect.name;
  svg += `<g><rect x="${sx(rect.x)}" y="${sy(rect.y)}" width="${rect.width}" height="${rect.height}" rx="${rect.sticky ? 8 : 14}" fill="${fill}" stroke="${stroke}" stroke-width="2"/><text x="${sx(rect.x) + 10}" y="${sy(rect.y) + 24}" fill="#f2f5f8" font-family="Arial,sans-serif" font-size="${rect.sticky ? 15 : 13}" font-weight="600">${esc(label)}</text></g>`;
}
svg += '</svg>\n';
fs.writeFileSync(path.join(outDir, 'layout-preview-v3.svg'), svg);
fs.writeFileSync(path.join(outDir, 'layout-preview-v3.html'), '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:100%;height:100%;background:#090f1a;overflow:hidden}img{width:100vw;height:100vh;object-fit:contain;display:block}</style></head><body><img src="layout-preview-v3.svg" alt="Generated V3 layout preview"></body></html>\n');

console.log(pretty({
  result: preApply.result,
  baselineVersion: preApply.baselineVersion,
  counts: preApply.counts,
  baselineMetrics: {
    bounds: baselineMetrics.bounds,
    overlaps: baselineMetrics.overlaps.length,
    edgeThroughNodes: baselineMetrics.edgeThroughNodes.length,
    crossings: baselineMetrics.straightLineCrossingsEstimate,
    edgeLengthPx: baselineMetrics.edgeLengthPx,
    longEdgeCount: baselineMetrics.longEdgeCount,
  },
  candidateMetrics: {
    bounds: candidateMetrics.bounds,
    overlaps: candidateMetrics.overlaps.length,
    edgeThroughNodes: candidateMetrics.edgeThroughNodes.length,
    crossings: candidateMetrics.straightLineCrossingsEstimate,
    edgeLengthPx: candidateMetrics.edgeLengthPx,
    longEdgeCount: candidateMetrics.longEdgeCount,
  },
  functionalFingerprint: functionalBefore,
  nonPositionDiffs,
}));
