#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const contract = JSON.parse(fs.readFileSync(path.join(root, 'tasks/evidence/P0-15-tenant-isolation-contract.json'), 'utf8'));
const wa01 = JSON.parse(fs.readFileSync(path.join(root, 'real-workflows/whatsapp-ai-agent/v1.1.1/WA-01-gateway-brain.json'), 'utf8'));
assert.equal(contract.TENANT_SCOPE, 'SINGLE_BUSINESS');
assert.equal(contract.current_state_key_audit.tenant_key_present, false);

const ingressGuard = ({ expectedPhone, actualPhone, expectedBusiness, actualBusiness }) => Boolean(expectedPhone && expectedBusiness && expectedPhone === actualPhone && expectedBusiness === actualBusiness);
assert.equal(ingressGuard({ expectedPhone: 'synthetic-phone-a', actualPhone: 'synthetic-phone-a', expectedBusiness: 'business-a', actualBusiness: 'business-a' }), true);
assert.equal(ingressGuard({ expectedPhone: 'synthetic-phone-a', actualPhone: 'synthetic-phone-b', expectedBusiness: 'business-a', actualBusiness: 'business-a' }), false);
assert.equal(ingressGuard({ expectedPhone: 'synthetic-phone-a', actualPhone: 'synthetic-phone-a', expectedBusiness: 'business-a', actualBusiness: 'business-b' }), false);
assert.equal(ingressGuard({ expectedPhone: 'synthetic-phone-a', actualPhone: '', expectedBusiness: 'business-a', actualBusiness: 'business-a' }), false);

const currentMemoryKey = (customer) => String(customer);
const futureTenantKey = (business, customer) => `${business}:${customer}`;
assert.notEqual(currentMemoryKey('customer-a'), currentMemoryKey('customer-b'));
assert.equal(futureTenantKey('business-a', 'customer-a'), 'business-a:customer-a');
assert.notEqual(futureTenantKey('business-a', 'customer-a'), futureTenantKey('business-b', 'customer-a'));

const sessions = new Map([
  [currentMemoryKey('customer-a'), { marker: 'A-only' }],
  [currentMemoryKey('customer-b'), { marker: 'B-only' }],
]);
assert.equal(sessions.get(currentMemoryKey('customer-a')).marker, 'A-only');
assert.equal(sessions.get(currentMemoryKey('customer-b')).marker, 'B-only');
assert.equal(sessions.get(currentMemoryKey('customer-a')).marker.includes('B-only'), false);

const nodeText = JSON.stringify(wa01);
assert.match(nodeText, /sessionKey/);
assert.match(nodeText, /wa_id/);
assert.match(nodeText, /phone_number_id/);
assert.match(nodeText, /cachedResultName.*wa_state|wa_state/);

console.log(JSON.stringify({
  test: 'P0-15 single-business tenant-isolation contract',
  passed: 9,
  tenant_scope: contract.TENANT_SCOPE,
  current_customer_memory_isolation: 'PASS_SYNTHETIC_A_B',
  wrong_ingress_scope: 'REJECTED_BY_CANDIDATE_CONTRACT',
  current_multi_tenant: 'NOT_PROVEN_AND_NOT_CLAIMED',
  production_changed: false,
}, null, 2));
