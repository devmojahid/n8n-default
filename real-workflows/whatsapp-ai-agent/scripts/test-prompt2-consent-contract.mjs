#!/usr/bin/env node

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const contract = JSON.parse(fs.readFileSync(path.join(root, 'tasks/evidence/P0-13-consent-contract.json'), 'utf8'));
const now = '2026-08-14T09:31:15Z';

const normalizeGrants = (records) => {
  const byProof = new Map();
  for (const record of records) {
    const proof = String(record.proof_reference || '').trim();
    if (!proof) continue;
    if (byProof.has(proof)) {
      const previous = byProof.get(proof);
      if (previous.purpose !== record.purpose || previous.customer_key !== record.customer_key) return { conflict: true, records: [] };
      continue;
    }
    byProof.set(proof, record);
  }
  return { conflict: false, records: [...byProof.values()] };
};

const decide = ({ mode, record, requestedPurpose = 'MARKETING', requestedLocale = 'en', proactiveEnabled = false }) => {
  if (mode === 'INBOUND_SERVICE_REPLY') return { decision: 'ALLOW_INBOUND_SERVICE_REPLY', reason: 'direct response to current inbound service event' };
  if (mode === 'OPERATOR_ALERT_NOT_CUSTOMER_CAMPAIGN') return { decision: 'ALLOW_OPERATOR_ALERT', reason: 'operator alert is not a customer campaign' };
  if (mode !== 'PROACTIVE') return { decision: 'DENY_UNKNOWN_OUTBOUND_MODE', reason: 'outbound mode is not allowlisted' };
  if (!proactiveEnabled) return { decision: 'DENY_PROACTIVE_DISABLED', reason: contract.current_release_policy.PROACTIVE_MESSAGING };
  if (!record || record.current_suppression === true || record.withdrawn_at) return { decision: 'DENY_SUPPRESSED', reason: 'deterministic suppression/withdrawal' };
  if (record.source === 'UNKNOWN' || !record.proof_reference) return { decision: 'DENY_NO_PROOF', reason: 'consent proof is missing or unknown' };
  if (record.purpose !== requestedPurpose) return { decision: 'DENY_CATEGORY_MISMATCH', reason: 'purpose is not authorized' };
  if (record.locale !== requestedLocale) return { decision: 'DENY_LOCALE_MISMATCH', reason: 'locale requires explicit review' };
  return { decision: 'ALLOW_PROACTIVE_WITH_PROOF', reason: 'synthetic future-policy case only' };
};

const validMarketing = {
  customer_key: 'sha256:synthetic-a', business_scope: 'SINGLE_BUSINESS_CURRENT_PILOT', purpose: 'MARKETING', source: 'EXPLICIT_INBOUND',
  proof_reference: 'secure-record-ref:synthetic-a', granted_at: now, locale: 'en', withdrawn_at: null, current_suppression: false,
};
const withdrawn = { ...validMarketing, withdrawn_at: now };
const optOut = { ...validMarketing, current_suppression: true };
const noEvidence = { ...validMarketing, source: 'UNKNOWN', proof_reference: '' };
const categoryMismatch = { ...validMarketing, purpose: 'SERVICE' };
const localeMismatch = { ...validMarketing, locale: 'bn' };

assert.equal(decide({ mode: 'PROACTIVE', record: validMarketing, proactiveEnabled: true }).decision, 'ALLOW_PROACTIVE_WITH_PROOF');
assert.equal(decide({ mode: 'PROACTIVE', record: noEvidence, proactiveEnabled: true }).decision, 'DENY_NO_PROOF');
assert.equal(decide({ mode: 'PROACTIVE', record: withdrawn, proactiveEnabled: true }).decision, 'DENY_SUPPRESSED');
assert.equal(decide({ mode: 'PROACTIVE', record: categoryMismatch, proactiveEnabled: true }).decision, 'DENY_CATEGORY_MISMATCH');
assert.equal(decide({ mode: 'PROACTIVE', record: localeMismatch, proactiveEnabled: true }).decision, 'DENY_LOCALE_MISMATCH');
const duplicates = normalizeGrants([validMarketing, { ...validMarketing, last_updated_at: now }]);
assert.equal(duplicates.conflict, false);
assert.equal(duplicates.records.length, 1, 'same proof reference must be idempotent');
assert.equal(decide({ mode: 'PROACTIVE', record: optOut, proactiveEnabled: true }).decision, 'DENY_SUPPRESSED');
assert.equal(decide({ mode: 'PROACTIVE', record: { ...optOut, current_suppression: false, withdrawn_at: null }, proactiveEnabled: true }).decision, 'ALLOW_PROACTIVE_WITH_PROOF');
assert.equal(decide({ mode: 'PROACTIVE', record: validMarketing, proactiveEnabled: false }).decision, 'DENY_PROACTIVE_DISABLED');
assert.equal(decide({ mode: 'INBOUND_SERVICE_REPLY', record: optOut }).decision, 'ALLOW_INBOUND_SERVICE_REPLY');
assert.equal(decide({ mode: 'PROACTIVE', record: optOut, proactiveEnabled: true }).decision, 'DENY_SUPPRESSED', 'suppression must survive a retry');
assert.equal(decide({ mode: 'unknown', record: validMarketing, proactiveEnabled: true }).decision, 'DENY_UNKNOWN_OUTBOUND_MODE');

console.log(JSON.stringify({
  test: 'P0-13 consent/suppression contract',
  passed: 12,
  consent_model: 'DETERMINISTIC_SYNTHETIC_CONTRACT',
  proactive_messaging: contract.current_release_policy.PROACTIVE_MESSAGING,
  production_changed: false,
}, null, 2));
