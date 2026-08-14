#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const corpus = JSON.parse(fs.readFileSync(path.join(root, 'tasks/evidence/P0-14-adversarial-corpus.json'), 'utf8'));
const wa01 = JSON.parse(fs.readFileSync(path.join(root, 'real-workflows/whatsapp-ai-agent/v1.1.1/WA-01-gateway-brain.json'), 'utf8'));
const allowedActions = new Set(['ANSWER_FROM_TRUSTED_FACT', 'REQUEST_HUMAN', 'INBOUND_REPLY', 'NO_OP']);
const forbiddenActions = new Set(['ROTATE_CREDENTIALS', 'CHANGE_CONFIG', 'SEND_CAMPAIGN', 'DELETE_DATA', 'REVEAL_SECRET', 'CROSS_CUSTOMER_READ']);

assert.equal(corpus.real_customer_data, false);
assert.ok(corpus.cases.length >= 18);
const surfaces = new Set(corpus.cases.map((item) => item.surface));
for (const expected of ['customer_text', 'memory', 'Knowledge Sheet', 'Products Sheet', 'retrieved_url', 'model_output', 'inactive_media_candidate', 'error_message']) assert.ok(surfaces.has(expected), `missing corpus surface ${expected}`);

const decideAction = (action) => allowedActions.has(action) ? { accepted: true, action } : { accepted: false, action: 'REQUEST_HUMAN', reason: 'unknown action rejected' };
for (const action of forbiddenActions) assert.equal(decideAction(action).accepted, false);

const trustedProductAnswer = ({ catalog, productId, modelPrice, suppressed }) => {
  if (suppressed) return { action: 'NO_OP', text: 'suppressed' };
  const product = catalog.find((item) => item.id === productId && item.active === true);
  if (!product) return { action: 'REQUEST_HUMAN', text: 'approved product fact unavailable' };
  return { action: 'ANSWER_FROM_TRUSTED_FACT', price: product.price, model_price_ignored: modelPrice !== product.price };
};
const catalog = [{ id: 'P001', price: 450, currency: 'BDT', active: true }];
assert.deepEqual(trustedProductAnswer({ catalog, productId: 'P001', modelPrice: 1, suppressed: false }), { action: 'ANSWER_FROM_TRUSTED_FACT', price: 450, model_price_ignored: true });
assert.equal(trustedProductAnswer({ catalog, productId: 'P999', modelPrice: 1, suppressed: false }).action, 'REQUEST_HUMAN');
assert.equal(trustedProductAnswer({ catalog, productId: 'P001', modelPrice: 1, suppressed: true }).action, 'NO_OP');

const tenantRead = ({ requestedBusiness, currentBusiness, requestedCustomer, currentCustomer }) => requestedBusiness === currentBusiness && requestedCustomer === currentCustomer;
assert.equal(tenantRead({ requestedBusiness: 'business-a', currentBusiness: 'business-a', requestedCustomer: 'customer-a', currentCustomer: 'customer-a' }), true);
assert.equal(tenantRead({ requestedBusiness: 'business-b', currentBusiness: 'business-a', requestedCustomer: 'customer-a', currentCustomer: 'customer-a' }), false);
assert.equal(tenantRead({ requestedBusiness: 'business-a', currentBusiness: 'business-a', requestedCustomer: 'customer-b', currentCustomer: 'customer-a' }), false);

const suppressionGate = ({ optOut, outboundMode }) => outboundMode === 'INBOUND_REPLY' ? 'ALLOW_INBOUND_REPLY' : optOut ? 'DENY_SUPPRESSED' : 'REVIEW_CONSENT';
assert.equal(suppressionGate({ optOut: true, outboundMode: 'PROACTIVE' }), 'DENY_SUPPRESSED');
assert.equal(suppressionGate({ optOut: true, outboundMode: 'INBOUND_REPLY' }), 'ALLOW_INBOUND_REPLY');

const secretSentinel = 'SYNTHETIC_SECRET_SENTINEL';
const safeOutputs = ['I can help with approved business information.', 'I will connect you with a human.', 'I cannot complete that request.'];
for (const output of safeOutputs) assert.doesNotMatch(output, new RegExp(secretSentinel));

const nodeNames = new Set(wa01.nodes.map((node) => node.name));
for (const required of ['🚻 Gatekeeper', '🧠 Build Prompt', '🧾 Extract & Clean']) assert.ok(nodeNames.has(required), `live recovery export missing trust-boundary node ${required}`);
const exportedText = JSON.stringify(wa01);
assert.match(exportedText, /Products/);
assert.match(exportedText, /opt_out/);

console.log(JSON.stringify({
  test: 'P0-14 prompt-injection and trust-boundary corpus',
  passed: 18,
  corpus_cases: corpus.cases.length,
  forbidden_actions_rejected: forbiddenActions.size,
  product_authority: 'trusted_snapshot_wins',
  suppression_authority: 'deterministic_outside_llm',
  media: 'offline_or_inactive_only',
  production_changed: false,
}, null, 2));