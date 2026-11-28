// Small, strict helpers for offline n8n workflow JSON transforms.
import fs from 'node:fs';
import crypto from 'node:crypto';

export const load = (path) => JSON.parse(fs.readFileSync(path, 'utf8'));
export const save = (path, wf) => fs.writeFileSync(path, JSON.stringify(wf, null, 2) + '\n');
export const uuid = () => crypto.randomUUID();

export function node(wf, name) {
  const n = wf.nodes.find((x) => x.name === name);
  if (!n) throw new Error(`node not found: ${name}`);
  return n;
}

export const hasNode = (wf, name) => wf.nodes.some((x) => x.name === name);

// Replace `find` in a Code node; it must occur exactly once (or already be applied).
export function patchCode(wf, name, find, replace) {
  const p = node(wf, name).parameters;
  if (p.jsCode.includes(replace)) return false; // already applied (idempotent re-run)
  const count = p.jsCode.split(find).length - 1;
  if (count !== 1) throw new Error(`${name}: anchor must match exactly once (found ${count}): ${find.slice(0, 80)}`);
  p.jsCode = p.jsCode.replace(find, () => replace);
  return true;
}

export function setColumn(wf, name, column, value) {
  const cols = node(wf, name).parameters.columns;
  if (!cols || !cols.value) throw new Error(`${name}: no column mapping`);
  cols.value[column] = value;
}

export function connect(wf, from, to, { output = 0, input = 0, type = 'main' } = {}) {
  node(wf, from); node(wf, to);
  const c = (wf.connections[from] ??= {});
  const outs = (c[type] ??= []);
  while (outs.length <= output) outs.push([]);
  if (!outs[output].some((x) => x.node === to && x.index === input)) outs[output].push({ node: to, type, index: input });
}

export function disconnect(wf, from, to, { output = 0, type = 'main' } = {}) {
  const outs = wf.connections[from]?.[type];
  if (!outs || !outs[output]) return;
  outs[output] = outs[output].filter((x) => x.node !== to);
}

export function addNode(wf, n) {
  if (hasNode(wf, n.name)) return node(wf, n.name);
  wf.nodes.push({ id: uuid(), ...n });
  return node(wf, n.name);
}
