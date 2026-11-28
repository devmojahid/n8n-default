// Offline safety probes: synthetic data only, no network or workflow mutations.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = process.argv[2] || fileURLToPath(new URL('../v1.0.2-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json', import.meta.url));
const workflow = JSON.parse(readFileSync(path, 'utf8'));
const nodes = Object.fromEntries(workflow.nodes.map(node => [node.name, node]));
let passed = 0;
let failed = 0;
function check(name, actual, expected) {
  const ok = Object.is(actual, expected);
  ok ? passed++ : failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: expected=${JSON.stringify(expected)} actual=${JSON.stringify(actual)}`);
}
function run(name, sources = {}, input = []) {
  const node = nodes[name];
  if (!node) throw new Error(`Missing node: ${name}`);
  const lookup = source => ({ all: () => (sources[source] || []).map(json => ({ json })) });
  return new Function('$', '$input', '$execution', node.parameters.jsCode)(lookup, {
    all: () => input.map(json => ({ json })),
  }, { id: 'synthetic-second-execution' }).map(item => item.json);
}

const RealDate = globalThis.Date;
const now = RealDate.parse('2026-10-09T06:00:00.000Z');
globalThis.Date = class extends RealDate {
  constructor(...args) { super(...(args.length ? args : [now])); }
  static now() { return now; }
};
const realRandom = Math.random;
Math.random = () => 0.5;
try {
  let compiled = 0;
  for (const node of workflow.nodes.filter(node => node.type === 'n8n-nodes-base.code')) {
    try { new Function('$', '$input', node.parameters.jsCode); compiled++; }
    catch (error) { check(`compile ${node.name}`, error.message, 'valid JavaScript'); }
  }
  console.log(`COMPILE ${compiled}/${workflow.nodes.filter(node => node.type === 'n8n-nodes-base.code').length} Code bodies; compilation is not behavioral proof`);

  const cfg = { messengerPageId: 'PAGE', messengerOn: true, botOn: true,
    adminCommandsOn: true, messengerAdminPsid: 'ADMIN', messengerGraphApiVersion: 'v26.0' };
  const customer = 'messenger:PAGE:CUSTOMER';
  const turn = { channel: 'messenger', page_id: 'PAGE', psid: 'ADMIN', customer_key: customer,
    wa_id: customer, wamid: 'messenger:PAGE:MID', trace_id: 'trace-latest',
    user_text: '#pause CUSTOMER', message_type: 'text', cfg };
  check('default admin prefix routes authorized command to admin', run('22 · Route Customer Action', {
    '99 · Restore New Messenger Event': [turn], '21 · Read Customer State': [],
  })[0].action, 'admin');

  const buffered = { id: 1, wa_id: customer, wamid: turn.wamid, content: JSON.stringify(turn) };
  const winner = run('70 · Messenger Winner + Merge', {
    '66 · Prepare Messenger Buffer': [turn],
  }, [buffered])[0];
  // A different execution drains the same buffer snapshot after the first acquired its lease.
  const admitted = run('77 · Decide Messenger Lease', {
    '73 · Restore Winner After Merge': [winner],
    '70 · Messenger Winner + Merge': [winner],
  }, [{ customer_key: customer, lock_owner: winner.trace_id,
    lease_expires_at: new Date(now + 60000).toISOString() }])[0].lease_available;
  check('overlapping drain cannot reuse another execution lease', admitted, false);

  const parse = event => run('14 · Expand Messenger Events', {
    '01 · Messenger Webhook': [{ body: { object: 'page', entry: [{ id: 'PAGE', messaging: [event] }] } }],
    '13a · Read Messenger Config': Object.entries(cfg).map(([key, value]) => ({ key, value })),
    '13s · Read Complete Messenger Snapshot': [{key:'__messengerSnapshotV1',value:JSON.stringify({synced_at:new Date(now).toISOString()})}],
  })[0];
  const envelope = { sender: { id: 'CUSTOMER' }, recipient: { id: 'PAGE' }, timestamp: now };
  check('delivery receipt customer-to-Page routes as status',
    parse({ ...envelope, delivery: { mids: ['MID'] } }).event_kind, 'status');
  check('read receipt customer-to-Page routes as status',
    parse({ ...envelope, read: { watermark: now } }).event_kind, 'status');

  const prior = { provider_message_id: 'messenger:PAGE:MID', created_at: new Date(now - 1000).toISOString(),
    event_timestamp: String(now - 1000), recipient_id: 'CUSTOMER', recipient_key: customer, status: 'accepted' };
  const read = { provider_message_id: '', receipt_kind: 'watermark', receipt_watermark: now, event_timestamp: String(now),
    status: 'read', recipient_id: 'CUSTOMER', recipient_key: customer, page_id: 'PAGE' };
  check('read watermark correlates an earlier message for the recipient', run('96 · Reconcile Messenger Status', {
    '64 · Normalize Status Event': [read],
  }, [prior])[0].status_correlated, true);
  check('late delivery cannot regress read status', run('96 · Reconcile Messenger Status', {
    '64 · Normalize Status Event': [{ ...read, provider_message_id: prior.provider_message_id, status: 'delivered' }],
  }, [{ ...prior, status: 'read' }])[0].status, 'read');

  const classify = body => run('52 · Classify Provider Result', {
    '94b · Restore Messenger Send Context': [{ page_id: 'PAGE', recipient_psid: 'CUSTOMER' }],
  }, [{ statusCode: 200, body }])[0].provider_accepted;
  check('valid provider result accepted', classify({ message_id: 'MID', recipient_id: 'CUSTOMER' }), true);
  check('missing provider message ID rejected', classify({ recipient_id: 'CUSTOMER' }), false);
  check('mismatched provider recipient rejected', classify({ message_id: 'MID', recipient_id: 'OTHER' }), false);

  const collisions = workflow.nodes.filter(node =>
    node.parameters?.dataTableId?.cachedResultName === 'wa_state' &&
    node.parameters?.filters?.conditions?.some(condition =>
      condition.keyName === 'wa_id' && condition.keyValue === '__global__')).map(node => node.name);
  check('Messenger avoids reserved shared WhatsApp global counter key', collisions.length, 0);
  if (collisions.length) console.log(`STATIC collision nodes: ${collisions.join(', ')}`);
} finally {
  globalThis.Date = RealDate;
  Math.random = realRandom;
}
console.log(`SAFETY PROBES ${passed} passed, ${failed} failed (offline only; no n8n node-runtime or provider execution)`);
process.exitCode = failed ? 1 : 0;
