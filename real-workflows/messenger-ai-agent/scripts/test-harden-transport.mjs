import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hardenTransport } from './harden-transport.mjs';

const base = JSON.parse(readFileSync(new URL('../v1.0.2-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json', import.meta.url)));
const w = hardenTransport(base);
let tests = 0;
const test = (name, fn) => { fn(); tests++; console.log(`PASS ${name}`); };
const node = prefix => w.nodes.find(n => n.name.startsWith(`${prefix} ·`));
const run = (prefix, sources = {}, input = [], id = 'EXECUTION-B') => new Function('$', '$input', '$execution', node(prefix).parameters.jsCode)(
  name => ({ all: () => (sources[name] || []).map(json => ({ json })) }),
  { all: () => input.map(json => ({ json })) }, { id },
).map(item => item.json);
const RealDate = globalThis.Date;
const now = RealDate.parse('2026-10-09T06:00:00.000Z');
globalThis.Date = class extends RealDate { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return now; } };
try {
  const codeNodes = w.nodes.filter(n => n.type === 'n8n-nodes-base.code');
  for (const n of codeNodes) new Function('$', '$input', '$execution', n.parameters.jsCode);
  console.log(`COMPILE ${codeNodes.length}/${codeNodes.length} Code bodies`);
  test('pure transform preserves input', () => assert.equal(base.nodes.length, 121));
  test('added node IDs are UUIDs and unique', () => {
    assert.equal(new Set(w.nodes.map(n => n.id)).size, w.nodes.length);
    for (const n of w.nodes.filter(n => !base.nodes.some(b => b.id === n.id))) assert.match(n.id, /^[a-f0-9-]{36}$/);
  });
  const customer = 'messenger:PAGE:CUSTOMER';
  const cfg = [{ key: 'messengerPageId', value: 'PAGE' }, { key: 'messengerOn', value: 'true' }];
  const parse = event => run('14', {
    '01 · Messenger Webhook': [{ body: { object: 'page', entry: [{ id: 'PAGE', messaging: [event] }] } }],
    '13a · Read Messenger Config': cfg,
  });
  const envelope = { sender: { id: 'CUSTOMER' }, recipient: { id: 'PAGE' }, timestamp: now };
  const receipts = parse({ ...envelope, delivery: { mids: ['ONE', 'TWO', 'ONE'], watermark: now } });
  test('delivery expands every unique mid with correct Page and customer', () => {
    assert.deepEqual(receipts.map(r => r.provider_message_id), ['messenger:PAGE:ONE', 'messenger:PAGE:TWO']);
    assert.ok(receipts.every(r => r.page_id === 'PAGE' && r.recipient_key === customer && r.status === 'delivered'));
  });
  const read = parse({ ...envelope, read: { watermark: now } })[0];
  test('read watermark is not invented message ID', () => {
    assert.equal(read.event_kind, 'status'); assert.equal(read.provider_message_id, ''); assert.equal(read.receipt_watermark, now);
  });
  const watermarkDelivery = parse({ ...envelope, delivery: { watermark: now } })[0];
  test('delivery watermark without mids remains supported', () => assert.equal(watermarkDelivery.receipt_kind, 'watermark'));
  const prior = { provider_message_id: 'messenger:PAGE:ONE', recipient_key: customer, recipient_id: 'CUSTOMER',
    created_at: new Date(now - 1000).toISOString(), status: 'accepted', trace_id: 'original-trace' };
  const rows = [prior, { ...prior, provider_message_id: 'messenger:PAGE:FUTURE', created_at: new Date(now + 1000).toISOString() },
    { ...prior, provider_message_id: 'messenger:OTHER:ONE', recipient_key: 'messenger:OTHER:CUSTOMER' },
    { ...prior, provider_message_id: 'messenger:PAGE:OTHER', recipient_key: 'messenger:PAGE:OTHER' }];
  const reconcile = (events, stored = rows) => run('96', { '64 · Normalize Status Event': events }, stored);
  test('watermark correlates only prior messages for exact customer and Page', () => {
    const result = reconcile([read]); assert.equal(result.length, 1); assert.equal(result[0].provider_message_id, prior.provider_message_id);
    assert.equal(result[0].status, 'read'); assert.equal(result[0].trace_id, 'original-trace'); assert.equal(result[0].created_at, prior.created_at);
  });
  test('status batch never regresses read and emits one update per mid', () => {
    const result = reconcile([read, receipts[0]]); assert.equal(result.length, 1); assert.equal(result[0].status, 'read');
  });
  test('unknown mid is unmatched without writing fake watermark context', () => {
    const result = reconcile([receipts[1]]); assert.equal(result[0].status_correlated, false);
    assert.deepEqual(w.connections['96 · Reconcile Messenger Status'].main[0].map(e => e.node), ['97 · Messenger Status Correlated?']);
  });
  const winner = { customer_key: customer, trace_id: 'SHARED-BUFFER-TRACE', cfg: {} };
  const lease = { customer_key: customer, lock_owner: `messenger-execution:EXECUTION-A:${customer}`, lease_expires_at: new Date(now + 60000).toISOString() };
  const decide = run('77', { '73 · Restore Winner After Merge': [winner] }, [lease])[0];
  test('execution-specific lease rejects shared-winner contender', () => { assert.equal(decide.lease_available, false); assert.notEqual(decide.lease_lock_owner, lease.lock_owner); });
  const claim = { ...winner, lease_lock_owner: `messenger-execution:EXECUTION-B:${customer}` };
  const verify = stored => run('80', { '78 · Lease Available?': [claim] }, stored)[0];
  test('acquisition readback rejects overwritten and duplicate lease rows', () => {
    assert.equal(verify([lease]).lease_acquired, false);
    assert.equal(verify([{ ...lease, lock_owner: claim.lease_lock_owner }, { ...lease, lock_owner: claim.lease_lock_owner }]).lease_acquired, false);
    assert.equal(verify([{ ...lease, lock_owner: claim.lease_lock_owner }]).lease_acquired, true);
  });
  test('final lease guard vetoes lost claim and preserves prior veto', () => {
    const source = { ...claim, final_side_effect_allowed: true, final_veto: false };
    assert.equal(run('91c', { '91 · Decide Final Messenger Ownership': [source] }, [lease])[0].final_side_effect_allowed, false);
    assert.equal(run('91c', { '91 · Decide Final Messenger Ownership': [{ ...source, final_side_effect_allowed: false, final_veto: true }] }, [{ ...lease, lock_owner: claim.lease_lock_owner }])[0].final_side_effect_allowed, false);
    assert.equal(w.connections['81 · Log Messenger Lease Busy'], undefined);
  });
  const classify = response => run('52', { '94b · Restore Messenger Send Context': [{ page_id: 'PAGE', recipient_psid: 'CUSTOMER' }] }, [response])[0];
  test('provider acceptance validates recipient and message ID', () => {
    assert.equal(classify({ statusCode: 200, body: { message_id: 'ONE', recipient_id: 'CUSTOMER' } }).provider_accepted, true);
    assert.equal(classify({ statusCode: 200, body: { recipient_id: 'CUSTOMER' } }).provider_accepted, false);
    assert.equal(classify({ statusCode: 200, body: { message_id: 'ONE', recipient_id: 'OTHER' } }).provider_accepted, false);
  });
  test('ambiguous send is unknown with no automatic replay', () => {
    const result = classify({ error: { message: 'synthetic timeout' } }); assert.equal(result.provider_status, 'unknown');
    assert.equal(result.max_attempts, 1); assert.equal(result.replay_eligible, false);
    assert.equal(node('50').retryOnFail, false); assert.equal(node('33').retryOnFail, false);
  });
  test('operator result rejects wrong recipient and marks timeout unknown', () => {
    const sources = { '32 · Operator Route Allowed?': [{ operator_psid: 'ADMIN' }] };
    assert.notEqual(run('34', sources, [{ statusCode: 200, body: { message_id: 'M', recipient_id: 'OTHER' } }])[0].operator_send_status, 'SENT');
    assert.equal(run('34', sources, [{ error: { message: 'timeout' } }])[0].operator_send_status, 'UNKNOWN');
  });
  console.log(`TRANSPORT ${tests} tests passed; Data Table atomicity and provider delivery remain runtime acceptance requirements`);
} finally { globalThis.Date = RealDate; }
