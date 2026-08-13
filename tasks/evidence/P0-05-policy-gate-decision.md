# P0-05 — WhatsApp outbound policy gate decision

Status: `BLOCKED_DEPENDENCY`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Current policy basis

Current official Meta policy research accessed on 2026-08-13 establishes the
release-scope boundary:

- a business may reply without a template while within 24 hours of the last
  user message;
- outside that customer-service window, business-initiated messages require
  an approved Message Template;
- templates may be reviewed, approved, paused, or rejected and must be used
  for their designated purpose;
- opt-out requests must be honored.

This issue does not claim to complete the later P0-13 consent registry or all
marketing/campaign compliance. Future re-engagement remains disabled unless
its policy and consent evidence exists.

## Current implementation evidence

The live production send boundary currently reaches SUB-1 directly from
multiple WA-01 producers (`📨 Send Quick`, `📨 Send AI Reply`, admin/confirm
paths) and then `📤 Send`. The earlier local inventory also showed `followupsOn`
false and an empty follow-up template configuration in the current config
cache. That configuration is not a substitute for a hard technical gate:
normal replies can still reach the sender without a centralized policy
decision.

P0-02/P0-03 have shown that the current Data Table state and direct sender do
not provide the durable boundary needed to enforce a decision immediately
before an external send.

## Safe work completed

The repository-only contract harness is:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-prompt1-policy-gate.mjs
```

It passes ten deterministic cases:

- in-window free-form service reply;
- expired window with/without template;
- approved template;
- missing, rejected, paused, or changed template;
- opt-out suppression;
- locale mismatch;
- unknown purpose;
- missing identity/policy state.

The contract fails closed and decides from deterministic data, never from an
LLM. The minimum policy decision includes business, phone, customer, purpose,
last qualifying inbound time, suppression, template identity/status/category,
locale, and a denial reason.

## Why live integration remains blocked

The central gate must be consumed by the shared outbound outbox at the actual
send boundary. Since P0-03 has no approved durable outbox/lease primitive, no
safe live integration can prove that a producer cannot bypass this decision.
No workflow, credential, template, webhook, table, or production behavior was
changed.

## Tests and rollback

- `P0-05-POLICY-01..10`: current static contract pass; no execution IDs.
- No real send was performed.
- No customer data or secrets are stored in the harness or this record.
- No runtime change was made. The active sender and golden baseline remain the
  rollback state.

## Required owner/platform action

Provide a durable template-status/policy snapshot source and approve the
shared outbox integration. Then test the gate at queue time and immediately
before provider send, including status changes between those points.

## Prompt 1F current-pilot disposition — 2026-08-13

The deterministic 10/10 policy contract and isolated staging cases remain
valid evidence. The owner intentionally defers the durable shared outbox and
central no-bypass enforcement for the current pilot, so the active direct
SUB-1 path is not represented as fully policy-gated. Proactive follow-ups,
re-engagement, and campaign behavior remain disabled in the observed pilot
configuration. Release disposition for the durable enforcement portion is
`DEFERRED_FUTURE_ACCEPTED_RISK`, not `CLOSED`.
