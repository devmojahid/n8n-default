import assert from 'node:assert/strict';
import { runCode } from './harness.mjs';
import { node, patchCode, setColumn, connect, disconnect } from '../lib/wf.mjs';

const out = runCode("return $('A').isExecuted ? $('A').all() : [{json:{none:true}}];", { input: [], refs: {} });
assert.deepEqual(out, [{ json: { none: true } }]);
assert.throws(() => runCode("return $('B').all();", { input: [], refs: {} }), /hasn't been executed/);
assert.equal(runCode('return [{json:{r:$runIndex}}];', { input: [], refs: {}, runIndex: 3 })[0].json.r, 3);

const wf = { nodes: [{ name: 'C', parameters: { jsCode: 'a=1;b=1;', columns: { value: { d: '' } } } }, { name: 'D', parameters: {} }], connections: {} };
assert.throws(() => node(wf, 'X'), /not found/);
assert.throws(() => patchCode(wf, 'C', '=1', '=2'), /exactly once/);
patchCode(wf, 'C', 'a=1', 'a=2');
assert.equal(node(wf, 'C').parameters.jsCode, 'a=2;b=1;');
setColumn(wf, 'C', 'd', '={{ null }}');
assert.equal(node(wf, 'C').parameters.columns.value.d, '={{ null }}');
connect(wf, 'C', 'D', { output: 1 });
assert.equal(wf.connections.C.main[1][0].node, 'D');
connect(wf, 'C', 'D', { output: 1 }); // idempotent
assert.equal(wf.connections.C.main[1].length, 1);
disconnect(wf, 'C', 'D', { output: 1 });
assert.equal(wf.connections.C.main[1].length, 0);
console.log('harness OK');
