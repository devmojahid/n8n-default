# P0-13 Consent Evidence Model — 2026-08-14

Status: `OFFLINE_FIXTURE` / `READY_FOR_APPROVAL` for the contract and deterministic harness. No inactive n8n runtime path was exercised in this closure, no proactive producer was activated, and no production table was created.

## Current outbound inventory

| Producer | Current state | Consent consequence |
|---|---|---|
| WA-01 inbound service response, quick reply, AI response, product response | `ACTIVE` | Direct response to a current inbound service event; this is not inferred marketing consent. Opt-out control confirmation is a narrowly scoped direct response. |
| WA-03/WA-01 admin or handoff alert | `ACTIVE` | Operator alert path, not a customer campaign; current provider/window limitations remain. |
| WA-02 follow-up | `INACTIVE_NOT_IMPLEMENTED` | No outbound permission from this issue; keep disabled. |
| Reminder/re-engagement/campaign/template producer | `DEFERRED` | No producer exists in current release; do not enable it from this contract. |

The current suppression source remains the existing `wa_state` `opt_out` field. A new consent table or durable outbox was intentionally not introduced because the owner-approved current storage strategy is Google Sheets plus existing n8n Data Tables.

## Contract

`tasks/evidence/P0-13-consent-contract.json` defines the minimum auditable fields: pseudonymous customer key, business scope, purpose, source, proof reference, timestamps, locale, withdrawal, current suppression, and provenance version. It forbids raw conversation bodies/screenshots in Git and keeps the LLM outside the authorization decision.

Deterministic rules:

- unknown proof, withdrawn consent, suppression, purpose mismatch, or locale mismatch fails closed for proactive/template/campaign use;
- a direct inbound service reply remains separately allowed so an opt-out control confirmation is not confused with future consent;
- duplicate grants with the same proof reference are idempotent; conflicting duplicates require review;
- `PROACTIVE_MESSAGING = DISABLED_BY_RELEASE_SCOPE` in the current pilot, so even a synthetic future-valid record cannot create a current proactive send.

## Policy research

The [official WhatsApp Business Policy](https://whatsappbusiness.com/policy/) says businesses may contact people when they have their mobile number and opt-in permission, must honor opt-out requests, and can be subject to restrictions for violations. It is used here as policy evidence, not as legal advice. Category wording, retention, proof source, and approved consent copy still require owner/legal decisions.

The [Meta-maintained WhatsApp Business Platform collection](https://www.postman.com/meta/whatsapp-business-platform/overview) and [template reference](https://www.postman.com/meta/whatsapp-business-platform/folder/lczy75a/templates) are recorded for future template work; they do not authorize activation of the deferred producer.

## Tests

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt2-consent-contract.mjs`

Result: 12 deterministic synthetic cases passed: valid proof, no evidence, withdrawal, category mismatch, locale mismatch, duplicate grant, opt-out, re-opt-in, retry suppression, active reply unaffected, proactive disabled, and unknown outbound mode. This is offline fixture evidence, not inactive n8n runtime, legal approval, or customer-visible campaign proof.

## Human action

`P2-ACT-001` is not required for the current release because proactive marketing, campaigns, re-engagement, follow-ups, and reminders are disabled by scope. The future wording, purposes/categories, proof source, and retention decision remains a reopen prerequisite; current release claims must continue to exclude proactive messaging.
