// Build v2.0.0 from the pristine v1.0.3 instance export. Deterministic & idempotent.
//   node scripts/v2/build.mjs
import { load, save, node } from '../lib/wf.mjs';
import { portHotfixes } from './port-hotfixes.mjs';
import { reliability } from './reliability.mjs';
import { smartReplies } from './smart-replies.mjs';
import { richUx } from './rich-ux.mjs';
import { media } from './media.mjs';
import { handoffAdmin } from './handoff-admin.mjs';
import { business } from './business.mjs';
import { acceptanceFixes } from './acceptance-fixes.mjs';
import { auditFixes } from './audit-fixes.mjs';
import { qualityFixes } from './quality-fixes.mjs';
import { runtimeFixes } from './runtime-fixes.mjs';
import { completion } from './completion.mjs';
import { operations } from './operations.mjs';

const root = new URL('../../v2.0.0-build/', import.meta.url).pathname;
const wf = load(root + 'base-v1.0.3-instance.json');
const STEPS = [portHotfixes, reliability, smartReplies, richUx, media, handoffAdmin, business, acceptanceFixes, auditFixes, qualityFixes, runtimeFixes, completion, operations];
for (const step of STEPS) step(wf);

wf.name = 'FB Messenger · Customer Automation — v2.0.0';
// Fresh webhook ids so v2 can never collide with v1.0.1 / v1.0.3 registrations.
const ids = { '01 · Messenger Webhook': 'a1f20000-0000-4000-8000-00000000f201', '44 · Human Delay': 'a1f20000-0000-4000-8000-00000000f244',
  '68 · Messenger Bounded Debounce': 'a1f20000-0000-4000-8000-00000000f268' };
for (const [n, id] of Object.entries(ids)) node(wf, n).webhookId = id;
if (node(wf, '01 · Messenger Webhook').parameters.path !== 'fb-messenger-v2') throw new Error('unexpected webhook path');
// Keep execution data while building/testing; switch back to 'none' at cutover (raw config secrecy).
wf.settings = { ...wf.settings, saveDataErrorExecution: 'all', saveDataSuccessExecution: 'all', saveManualExecutions: true };
delete wf.settings.errorWorkflow; // set to the new workflow's own id after creation
for (const k of ['id', 'versionId', 'activeVersionId', 'active', 'createdAt', 'updatedAt', 'shared', 'tags', 'pinData', 'meta', 'isArchived', 'triggerCount', 'staticData', 'activeVersion', 'description']) delete wf[k];
save(root + 'FB-MESSENGER-CUSTOMER-AUTOMATION.json', wf);
console.log(`built ${wf.nodes.length} nodes → v2.0.0-build/FB-MESSENGER-CUSTOMER-AUTOMATION.json`);
