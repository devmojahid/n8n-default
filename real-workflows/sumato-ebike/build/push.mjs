// Create or update the workflow on n8n via the public API. Usage: node build/push.mjs [workflowId]
// Reads the API URL/key from ~/.local/share/n8n-mcp/.env (never committed).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const env = Object.fromEntries(readFileSync(process.env.HOME + '/.local/share/n8n-mcp/.env', 'utf8')
  .split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
const base = env.N8N_API_URL.replace(/\/$/, '') + '/api/v1';
const headers = { 'X-N8N-API-KEY': env.N8N_API_KEY, 'Content-Type': 'application/json' };
const wf = JSON.parse(readFileSync(new URL('../sumato-central.json', import.meta.url)));
const idFile = new URL('../.workflow-id', import.meta.url);
const id = process.argv[2] || (existsSync(idFile) ? readFileSync(idFile, 'utf8').trim() : '');
const body = JSON.stringify({ name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: wf.settings });
if (id) {
  const cur = await (await fetch(`${base}/workflows/${id}`, { headers })).json();
  if (cur.active) { console.error('REFUSING: workflow is active. Deactivate first.'); process.exit(1); }
  writeFileSync(new URL(`../backups/${id}-${Date.now()}.json`, import.meta.url), JSON.stringify(cur, null, 2));
}
const r = await fetch(id ? `${base}/workflows/${id}` : `${base}/workflows`, { method: id ? 'PUT' : 'POST', headers, body });
const j = await r.json();
if (!r.ok) { console.error(r.status, JSON.stringify(j).slice(0, 800)); process.exit(1); }
if (!id) writeFileSync(idFile, j.id);
console.log('ok', j.id, 'nodes', j.nodes.length, 'active', j.active);
