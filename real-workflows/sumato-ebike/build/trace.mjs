// Print per-node outcome of an execution: node -> first item (trimmed) or error. Usage: node build/trace.mjs <execId>
import { readFileSync } from 'node:fs';
const env = Object.fromEntries(readFileSync(process.env.HOME + '/.local/share/n8n-mcp/.env', 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
const r = await (await fetch(`${env.N8N_API_URL}/api/v1/executions/${process.argv[2]}?includeData=true`, { headers: { 'X-N8N-API-KEY': env.N8N_API_KEY } })).json();
const rd = r.data?.resultData || {};
console.log('status', r.status, rd.error ? 'ERR ' + rd.error.message : '');
for (const [k, v] of Object.entries(rd.runData || {})) {
  const run = v[v.length - 1];
  if (run.error) { console.log('✗', k, '->', run.error.message, JSON.stringify(run.error.description || '').slice(0, 300)); continue; }
  const outs = run.data?.main || run.data?.ai_languageModel || run.data?.ai_tool || [];
  const counts = outs.map((o) => (o || []).length).join('/');
  const first = outs.find((o) => o && o.length)?.[0]?.json;
  console.log('✓', k, `[${counts}]`, JSON.stringify(first || {}).slice(0, Number(process.argv[3] || 220)));
}
