// TEMPORARY helper workflow: proxies Google Sheets / Docs API calls through the n8n credentials (delete after use).
import { readFileSync, writeFileSync } from 'node:fs';
import { CRED } from './lib.mjs';
const env = Object.fromEntries(readFileSync(process.env.HOME + '/.local/share/n8n-mcp/.env', 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
const http = (name, x, cred, credType, withBody) => ({
  id: crypto.randomUUID(), name, type: 'n8n-nodes-base.httpRequest', typeVersion: 4.4, position: [x, 0], credentials: cred,
  parameters: { method: '={{ $json.method }}', url: '={{ $json.url }}', authentication: 'predefinedCredentialType', nodeCredentialType: credType,
    ...(withBody ? { sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify($json.body) }}' } : {}), options: {} },
});
const wf = {
  name: '[TEMP] Sumato helper — delete me',
  nodes: [
    { id: crypto.randomUUID(), name: 'Start', type: 'n8n-nodes-base.manualTrigger', typeVersion: 1, position: [0, 0], parameters: {} },
    { id: crypto.randomUUID(), name: 'Route', type: 'n8n-nodes-base.switch', typeVersion: 3.2, position: [200, 0], parameters: {
      rules: { values: ['sheets', 'docs_get', 'docs_post'].map((k) => ({ renameOutput: true, outputKey: k, conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, combinator: 'and', conditions: [{ id: k, leftValue: '={{ $json.api }}', rightValue: k, operator: { type: 'string', operation: 'equals' } }] } })) },
      looseTypeValidation: true, options: {} } },
    http('Sheets API', 420, CRED.sheets, 'googleSheetsOAuth2Api', true),
    http('Docs GET', 420, CRED.docs, 'googleDocsOAuth2Api', false),
    http('Docs POST', 420, CRED.docs, 'googleDocsOAuth2Api', true),
  ],
  settings: { executionOrder: 'v1', availableInMCP: true },
};
wf.connections = { Start: { main: [[{ node: 'Route', type: 'main', index: 0 }]] }, Route: { main: [[{ node: 'Sheets API', type: 'main', index: 0 }], [{ node: 'Docs GET', type: 'main', index: 0 }], [{ node: 'Docs POST', type: 'main', index: 0 }]] } };
const r = await fetch(env.N8N_API_URL + '/api/v1/workflows', { method: 'POST', headers: { 'X-N8N-API-KEY': env.N8N_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(wf) });
const j = await r.json(); if (!r.ok) { console.error(j); process.exit(1); }
writeFileSync(new URL('../.helper-id', import.meta.url), j.id); console.log('helper', j.id);
