#!/usr/bin/env node

/**
 * P0-05 deterministic policy contract.
 *
 * This intentionally has no n8n or provider side effects. It defines the
 * fail-closed decision that every future outbound intent must pass immediately
 * before the provider adapter. Consent/marketing registry completeness remains
 * a later scope; suppression and the obvious 24-hour/template safety boundary
 * are included here.
 */

import assert from 'node:assert/strict';

const WINDOW_MS = 24 * 60 * 60 * 1000;

function evaluatePolicy(input) {
  const now = input.now;
  const customer = input.customer ?? {};
  const template = input.template ?? null;
  const purpose = String(input.purpose ?? '').trim();
  const locale = String(input.locale ?? '').trim();
  const serviceReply = purpose === 'service_reply' || purpose === 'handoff_reply';

  if (!customer.key || !input.businessKey || !input.phoneNumberId) {
    return { allowed: false, reason: 'missing_policy_identity' };
  }
  if (customer.optedOut === true || customer.suppressed === true) {
    return { allowed: false, reason: 'customer_suppressed' };
  }
  if (!serviceReply && purpose !== 'approved_template_notification') {
    return { allowed: false, reason: 'unsupported_purpose' };
  }

  const lastInbound = Date.parse(String(customer.lastQualifyingInboundAt ?? ''));
  const windowOpen = Number.isFinite(lastInbound) && now - lastInbound >= 0 && now - lastInbound < WINDOW_MS;

  if (windowOpen && serviceReply && !input.templateRequired) {
    return { allowed: true, mode: 'free_form_service_reply', reason: 'service_window_open' };
  }

  if (!template) {
    return { allowed: false, reason: windowOpen ? 'template_required_or_missing' : 'outside_service_window_template_required' };
  }
  if (template.status !== 'APPROVED' || template.paused === true || template.rejected === true || template.deleted === true) {
    return { allowed: false, reason: 'template_ineligible_status' };
  }
  if (!template.id || !template.name || !template.category || !template.locale) {
    return { allowed: false, reason: 'template_metadata_incomplete' };
  }
  if (locale && template.locale !== locale) {
    return { allowed: false, reason: 'template_locale_mismatch' };
  }
  if (purpose === 'approved_template_notification' && template.purpose !== 'approved_template_notification') {
    return { allowed: false, reason: 'template_purpose_mismatch' };
  }

  return { allowed: true, mode: 'approved_template', reason: windowOpen ? 'explicit_template_selected' : 'outside_window_approved_template' };
}

const base = {
  businessKey: 'business-test',
  phoneNumberId: 'phone-test',
  now: Date.parse('2026-08-13T12:00:00.000Z'),
  customer: {
    key: 'customer-test',
    lastQualifyingInboundAt: '2026-08-13T10:00:00.000Z',
    optedOut: false,
    suppressed: false,
  },
};
const approved = {
  id: 'template-test-1',
  name: 'service_update',
  category: 'UTILITY',
  locale: 'en_US',
  purpose: 'approved_template_notification',
  status: 'APPROVED',
};

const cases = [
  ['POLICY-01 in-window service reply', { purpose: 'service_reply' }, { allowed: true, mode: 'free_form_service_reply' }],
  ['POLICY-02 expired window without template', { purpose: 'service_reply', customer: { ...base.customer, lastQualifyingInboundAt: '2026-08-11T10:00:00.000Z' } }, { allowed: false, reason: 'outside_service_window_template_required' }],
  ['POLICY-03 expired window approved template', { purpose: 'approved_template_notification', customer: { ...base.customer, lastQualifyingInboundAt: '2026-08-11T10:00:00.000Z' }, template: approved, locale: 'en_US' }, { allowed: true, mode: 'approved_template' }],
  ['POLICY-04 missing template', { purpose: 'approved_template_notification', customer: { ...base.customer, lastQualifyingInboundAt: '2026-08-11T10:00:00.000Z' }, locale: 'en_US' }, { allowed: false, reason: 'outside_service_window_template_required' }],
  ['POLICY-05 rejected/paused template', { purpose: 'approved_template_notification', customer: { ...base.customer, lastQualifyingInboundAt: '2026-08-11T10:00:00.000Z' }, template: { ...approved, status: 'REJECTED' }, locale: 'en_US' }, { allowed: false, reason: 'template_ineligible_status' }],
  ['POLICY-06 opted out', { purpose: 'service_reply', customer: { ...base.customer, optedOut: true } }, { allowed: false, reason: 'customer_suppressed' }],
  ['POLICY-07 incorrect locale', { purpose: 'approved_template_notification', customer: { ...base.customer, lastQualifyingInboundAt: '2026-08-11T10:00:00.000Z' }, template: approved, locale: 'bn_BD' }, { allowed: false, reason: 'template_locale_mismatch' }],
  ['POLICY-08 unknown purpose', { purpose: 'campaign_guess' }, { allowed: false, reason: 'unsupported_purpose' }],
  ['POLICY-09 missing identity/policy state', { purpose: 'service_reply', businessKey: '', customer: { ...base.customer, key: '' } }, { allowed: false, reason: 'missing_policy_identity' }],
  ['POLICY-10 template status changed before send', { purpose: 'approved_template_notification', customer: { ...base.customer, lastQualifyingInboundAt: '2026-08-11T10:00:00.000Z' }, template: { ...approved, status: 'PAUSED' }, locale: 'en_US' }, { allowed: false, reason: 'template_ineligible_status' }],
];

for (const [name, overrides, expected] of cases) {
  const input = { ...base, ...overrides, customer: { ...base.customer, ...(overrides.customer ?? {}) } };
  const result = evaluatePolicy(input);
  assert.equal(result.allowed, expected.allowed, name);
  if (expected.mode) assert.equal(result.mode, expected.mode, name);
  if (expected.reason) assert.equal(result.reason, expected.reason, name);
}

console.log(JSON.stringify({
  testSuite: 'P0-05 WhatsApp outbound policy gate contract',
  classification: 'DESIGN_CONTRACT_ONLY',
  windowHours: 24,
  passed: cases.length,
  tests: cases.map(([name]) => name),
  allDecisionsFailClosed: true,
  centralLiveIntegrationProven: false,
  productionChanged: false,
}, null, 2));
