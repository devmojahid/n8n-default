// Tests for Phase 0 / Task 0.2 (port of 2026-10-22 live hotfixes into the v1.0.3 base).
import assert from 'node:assert/strict';
import { load, node } from '../lib/wf.mjs';
import { runCode } from './harness.mjs';
import { portHotfixes, DATE_COLUMNS, SIDE_EFFECT_LOG, fixDateValue } from './port-hotfixes.mjs';

const BASE = new URL('../../v2.0.0-build/base-v1.0.3-instance.json', import.meta.url).pathname;
const base = load(BASE);
const wf = portHotfixes(structuredClone(base));
let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; console.log('PASS', msg); };

// Idempotence
ok(JSON.stringify(portHotfixes(structuredClone(wf))) === JSON.stringify(wf), 'second run changes nothing');

// 1. buffer timestamp
ok(node(wf, '66 · Prepare Messenger Buffer').parameters.jsCode.includes('event_timestamp:j.event_timestamp})'), '66 carries event_timestamp');

// 2. date columns
const bad = [];
for (const x of wf.nodes) {
  const t = x.parameters?.dataTableId?.cachedResultName; const v = x.parameters?.columns?.value;
  if (!v || !DATE_COLUMNS[t]) continue;
  for (const c of DATE_COLUMNS[t]) {
    if (!(c in v)) continue; const s = String(v[c]);
    if (s === '' || /\|\| \$now\.toISO\(\)|\|\| ''|: '' \}\}$|owner_pause_until \}\}$/.test(s)) bad.push(`${x.name}.${c}=${s}`);
  }
}
ok(bad.length === 0, 'no date column can receive "" or epoch-ms: ' + bad.join(' ; '));
const iso = fixDateValue('={{ $json.event_timestamp || $now.toISO() }}');
const evalIso = (expr, json) => new Function('$json', 'DateTime', '$now', `return (${expr.slice(4, -3)})`)(json,
  { fromMillis: (ms) => ({ toISO: () => new Date(ms).toISOString() }) }, { toISO: () => 'NOW' });
ok(evalIso(iso, { event_timestamp: '1792663192189' }) === new Date(1792663192189).toISOString(), 'epoch-ms string → ISO');
ok(evalIso(iso, { event_timestamp: '1792663192' }) === new Date(1792663192000).toISOString(), 'epoch-seconds → ISO');
ok(evalIso(iso, {}) === 'NOW', 'missing timestamp → now');

// 3. side effects
const C = wf.connections;
const se = wf.nodes.filter((x) => x.onError === 'continueErrorOutput' && C[x.name]?.main?.[1]?.some((c) => c.node === SIDE_EFFECT_LOG));
ok(se.length >= 10, `side-effect nodes routed to log (${se.length}): ${se.map((x) => x.name.split(' · ')[0]).join(',')}`);
ok(se.every((x) => !(C[x.name]?.main?.[0]?.length)), 'only leaf nodes get error routing (no branch is cut)');
ok(node(wf, SIDE_EFFECT_LOG).onError === 'continueRegularOutput', 'side-effect log itself never fails the run');
for (const req of ['55 · Touch Customer State', '56 · Log Conversation', '54 · Upsert Provider Context']) ok(se.some((x) => x.name === req), `${req} routed`);

// 4. lease retry wiring
const tgt = (s, i) => (C[s]?.main?.[i] || []).map((c) => c.node);
ok(tgt('78 · Lease Available?', 1).join() === '78a · Lease Retry Budget', '78 false → retry budget (not dropped)');
ok(tgt('78b · Retry Lease?', 0).join() === '78c · Lease Retry Wait' && tgt('78b · Retry Lease?', 1).join() === '81 · Log Messenger Lease Busy', 'retry → wait, exhausted → log');
ok(tgt('78c · Lease Retry Wait', 0).join() === '76 · Read Messenger Lease', 'wait → re-read lease');
const budget = node(wf, '78a · Lease Retry Budget').parameters.jsCode;
ok(runCode(budget, { input: [{ json: {} }], runIndex: 11 })[0].json.lease_retry_exhausted === false, 'attempt 12 still retries');
ok(runCode(budget, { input: [{ json: {} }], runIndex: 12 })[0].json.lease_retry_exhausted === true, 'attempt 13 gives up');

// 5. handoff guard
const h102 = node(wf, '102 · Decide Messenger Handoff Alert').parameters.jsCode;
const old102 = node(base, '102 · Decide Messenger Handoff Alert').parameters.jsCode;
const h22 = [{ json: { action: 'handoff', customer_key: 'messenger:p:u', user_text: 'talk to a human' } }];
assert.throws(() => runCode(old102, { input: [{ json: {} }], refs: { '22 · Route Customer Action': h22 } }), /hasn't been executed/);
ok(runCode(h102, { input: [{ json: {} }], refs: { '22 · Route Customer Action': h22 } }).length === 1, 'keyword handoff without AI branch builds a case (base threw)');

// 6. multi-line text
const c14 = node(wf, '14 · Expand Messenger Events').parameters.jsCode;
ok(c14.includes('const text=cleanText(msg.text'), 'parser uses cleanText for message text');
const cleanSrc = c14.split('\n').find((l) => l.startsWith('const cleanText='));
const cleanText = new Function(`${cleanSrc}; return cleanText;`)();
ok(cleanText('Hello\r\nprice?\u0007') === 'Hello\nprice?', 'newlines kept, control chars stripped');
ok(cleanText('x'.repeat(5000)).length === 4000, 'long text truncated, not rejected');
ok(/const page=safe\(echo \?/.test(c14), 'receipt direction already correct in base (only echoes come from Page)');

// 7. winner election
const c70 = node(wf, '70 · Messenger Winner + Merge').parameters.jsCode;
const row = (text, ts, key, id) => ({ json: { id, wa_id: 'messenger:p:u', wamid: key, processed: false,
  content: JSON.stringify({ channel: 'messenger', page_id: 'p', psid: 'u', customer_key: 'messenger:p:u', event_key: key, trace_id: 't' + id, user_text: text, event_timestamp: String(ts) }) } });
const src = (key, text) => [{ json: { event_key: key, customer_key: 'messenger:p:u', user_text: text, cfg: { botOn: true } } }];
const rows = [row('Hi', 1000, 'k1', 1), row('Hey', 2000, 'k2', 2)];
ok(runCode(c70, { input: rows, refs: { '66 · Prepare Messenger Buffer': src('k1', 'Hi') } }).length === 0, 'burst: older execution stops');
const won = runCode(c70, { input: rows, refs: { '66 · Prepare Messenger Buffer': src('k2', 'Hey') } });
ok(won.length === 1 && won[0].json.user_text === 'Hi\nHey', 'burst: newest execution answers both, merged');
ok(runCode(c70, { input: [], refs: { '66 · Prepare Messenger Buffer': src('k2', 'Hey') } }).length === 0, 'already drained → no duplicate rebuild');
ok(runCode(c70, { input: [row('Hi', 1000, 'k1', 1)], refs: { '66 · Prepare Messenger Buffer': src('k1', 'Hi') } }).length === 1, 'single message answered');

console.log(`\nport-hotfixes: ${n} checks passed`);
