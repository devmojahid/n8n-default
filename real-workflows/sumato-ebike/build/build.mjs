// Assemble the Sumato central workflow -> ../sumato-central.json (+ one-time setup -> ../setup-once.json)
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { WF } from './lib.mjs';
import * as s0 from './s0-setup.mjs';
import * as s1 from './s1-publisher.mjs';
import * as s2 from './s2-meta.mjs';
import * as s3 from './s3-team-and-errors.mjs';

const idFile = new URL('../.workflow-id', import.meta.url);
const selfId = existsSync(idFile) ? readFileSync(idFile, 'utf8').trim() : undefined;
const settings = { executionOrder: 'v1', timezone: 'Asia/Dhaka', saveDataErrorExecution: 'all', saveDataSuccessExecution: 'all', saveManualExecutions: true, executionTimeout: 300, availableInMCP: true, ...(selfId && process.env.SET_ERROR_WF ? { errorWorkflow: selfId } : {}) };

const wf = new WF();
s1.build(wf); s2.build(wf); s3.build(wf);
writeFileSync(new URL('../sumato-central.json', import.meta.url), JSON.stringify({ name: 'Sumato E-Bike — Central Automation', nodes: wf.nodes, connections: wf.connections, settings }, null, 2));

const setup = new WF(); s0.build(setup);
writeFileSync(new URL('../setup-once.json', import.meta.url), JSON.stringify({ name: 'Sumato — one-time setup (already run 2026-11-27)', nodes: setup.nodes, connections: setup.connections, settings: { executionOrder: 'v1' } }, null, 2));
console.log('central nodes:', wf.nodes.length, '| setup nodes:', setup.nodes.length);
