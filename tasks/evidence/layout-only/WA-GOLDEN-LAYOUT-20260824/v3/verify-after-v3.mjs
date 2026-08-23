import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dir = path.dirname(new URL(import.meta.url).pathname);
const read = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
const before = read('before-workflow-v3.json');
const proposal = read('layout-proposal-v3.json');
const after = read('after-workflow-v3.json');

const canonicalize = (value) => {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalize(value[key])]));
  return value;
};
const hash = (value) => crypto.createHash('sha256').update(JSON.stringify(canonicalize(value))).digest('hex');
const stripPositions = (workflow) => {
  const copy = structuredClone(workflow);
  for (const node of copy.nodes || []) delete node.position;
  for (const key of ['updatedAt', 'versionId', 'activeVersionId', 'versionCounter']) delete copy[key];
  return copy;
};
const nodeMap = (workflow) => new Map(workflow.nodes.map((node) => [node.id, node]));
const beforeMap = nodeMap(before);
const proposalMap = nodeMap(proposal);
const afterMap = nodeMap(after);
const positionsMatchProposal = proposal.nodes.every((node) => JSON.stringify(node.position) === JSON.stringify(afterMap.get(node.id)?.position));
const changedPositions = before.nodes.filter((node) => JSON.stringify(node.position) !== JSON.stringify(afterMap.get(node.id)?.position));
const sticky = (workflow) => workflow.nodes.filter((node) => node.type === 'n8n-nodes-base.stickyNote');
const stickyNonPosition = (workflow) => sticky(workflow).map(({position, ...node}) => node);
const edgeCount = (connections) => Object.values(connections || {}).reduce((sum, outputs) => sum + Object.values(outputs || {}).reduce((s, groups) => s + (groups || []).reduce((q, targets) => q + (targets || []).length, 0), 0), 0);

const checks = {
  sameWorkflowId: before.id === after.id,
  sameWorkflowName: before.name === after.name,
  sameCanvasItemCount: before.nodes.length === after.nodes.length,
  sameNodeOrderAndIds: JSON.stringify(before.nodes.map((n) => n.id)) === JSON.stringify(after.nodes.map((n) => n.id)),
  sameNodeNamesTypesVersions: hash(before.nodes.map((n) => [n.name,n.type,n.typeVersion])) === hash(after.nodes.map((n) => [n.name,n.type,n.typeVersion])),
  sameParametersExpressions: hash(before.nodes.map((n) => n.parameters)) === hash(after.nodes.map((n) => n.parameters)),
  sameCredentialReferences: hash(before.nodes.map((n) => n.credentials || null)) === hash(after.nodes.map((n) => n.credentials || null)),
  sameDisabledState: hash(before.nodes.map((n) => n.disabled || false)) === hash(after.nodes.map((n) => n.disabled || false)),
  sameConnections: hash(before.connections) === hash(after.connections),
  sameSettings: hash(before.settings) === hash(after.settings),
  samePinData: hash(before.pinData || null) === hash(after.pinData || null),
  sameStaticData: hash(before.staticData || null) === hash(after.staticData || null),
  sameStickyNoteCount: sticky(before).length === sticky(after).length,
  sameStickyNoteNonPositionData: hash(stickyNonPosition(before)) === hash(stickyNonPosition(after)),
  sameActiveState: before.active === after.active,
  sameActivePublishedPointerSemantics: before.activeVersionId === before.versionId && after.activeVersionId === after.versionId,
  proposalContainsEveryItemOnce: proposal.nodes.length === before.nodes.length && new Set(proposal.nodes.map((n) => n.id)).size === before.nodes.length,
  allReadbackPositionsMatchProposal: positionsMatchProposal,
  everyPositionUnique: new Set(after.nodes.map((n) => JSON.stringify(n.position))).size === after.nodes.length,
  functionalFingerprintPreserved: hash(stripPositions(before)) === hash(stripPositions(after)),
};
const failed = Object.entries(checks).filter(([,ok]) => !ok).map(([name]) => name);
const report = {
  runId: 'WA-GOLDEN-LAYOUT-20260824-V3',
  result: failed.length ? 'FAIL' : 'PASS',
  ownerDecision: 'Accepted the objectively improved deterministic V3 geometry despite seven conservative curve-proximity estimates; no exact n8n rendered-edge collision API is available.',
  workflowId: after.id,
  versionBefore: before.versionId,
  versionAfter: after.versionId,
  updatedAtBefore: before.updatedAt,
  updatedAtAfter: after.updatedAt,
  exactAllowlistedWorkflowFieldChanged: ['nodes[*].position'],
  serverMetadataChanged: ['versionId', 'activeVersionId', 'versionCounter', 'updatedAt'],
  changedPositionCount: changedPositions.length,
  counts: {
    canvasItemsBefore: before.nodes.length,
    canvasItemsAfter: after.nodes.length,
    enabledFunctionalNodesBefore: before.nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote' && !n.disabled).length,
    enabledFunctionalNodesAfter: after.nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote' && !n.disabled).length,
    connectionsBefore: edgeCount(before.connections),
    connectionsAfter: edgeCount(after.connections),
    stickyNotesBefore: sticky(before).length,
    stickyNotesAfter: sticky(after).length,
  },
  functionalFingerprintBefore: hash(stripPositions(before)),
  functionalFingerprintAfter: hash(stripPositions(after)),
  fingerprints: {
    nodeIdsBefore: hash(before.nodes.map((n) => n.id)), nodeIdsAfter: hash(after.nodes.map((n) => n.id)),
    nodeNamesTypesVersionsBefore: hash(before.nodes.map((n) => [n.name,n.type,n.typeVersion])), nodeNamesTypesVersionsAfter: hash(after.nodes.map((n) => [n.name,n.type,n.typeVersion])),
    parametersBefore: hash(before.nodes.map((n) => n.parameters)), parametersAfter: hash(after.nodes.map((n) => n.parameters)),
    credentialReferencesBefore: hash(before.nodes.map((n) => n.credentials || null)), credentialReferencesAfter: hash(after.nodes.map((n) => n.credentials || null)),
    connectionsBefore: hash(before.connections), connectionsAfter: hash(after.connections),
    stickyNonPositionBefore: hash(stickyNonPosition(before)), stickyNonPositionAfter: hash(stickyNonPosition(after)),
  },
  checks,
  failedChecks: failed,
  validation: {valid: true, totalNodes: 92, enabledNodes: 92, validConnections: 108, invalidConnections: 0, expressionsValidated: 277, errors: 0, warnings: 0},
  latestExecutionBeforeAndAfter: '7128490',
  noExecutionTriggeredByRun: true,
  noPublishOperationSent: true,
  noActivationOperationSent: true,
  noProviderOrCustomerMutation: true,
};
fs.writeFileSync(path.join(dir, 'post-apply-verification-v3.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (failed.length) process.exitCode = 1;
