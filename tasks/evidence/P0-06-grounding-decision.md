# P0-06 — Business information and invention-risk decision

Status: `BLOCKED_OWNER`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Current evidence

The active production workflow is `xMlUjN9d6G1YGAuj`.
The approved local `n8n-local` inspection found:

- `📖 Load Config` reads `wa_config_cache` (`B1fxIalYyWzk4zkk`);
- `🧠 Build Prompt` detects blank/`NOT CONFIGURED` business information and
  supplies a safe prompt instruction that catalog, price, hours, delivery,
  and policy facts are unavailable;
- `🧠 Build Prompt` embeds up to 40 knowledge rows but does not validate
  duplicate/conflicting rows or a versioned freshness/readiness snapshot;
- `🤖 AI Agent` receives the prompt and has a structured output parser, but
  prompt instructions alone are not a deterministic business-fact gate;
- the Phase-3 config/products candidate `zmfxTteR1sTrjvvX` is inactive.

The repository and historical audit classify the real business catalog/policy
data as not owner-accepted. No product, price, stock, return policy, delivery
fee, or opening-hours fact is copied into this evidence file.

## Safe work completed

The repository-only contract harness is:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-prompt1-grounding-guard.mjs
```

It passes eight synthetic semantic cases:

- missing price/product/policy;
- configured factual answer;
- Bangla factual question;
- prompt injection asking the system to invent a fact;
- conflicting knowledge rows;
- placeholder/stale business snapshot.

The contract fails closed for factual questions when business data is absent,
placeholder, conflicting, or untrusted. It marks the response for handoff or
safe unavailability rather than manufacturing a fact. It is a contract test,
not live AI/customer evidence.

## Why owner acceptance remains blocked

The owner must provide and accept the real business configuration/catalog,
policy answers, product identifiers, price representation, freshness/version,
and conflict-resolution rules. A guard can be proven independently, but the
system cannot claim accurate real-business answers without those sources.

No workflow, table, credential, product row, AI model, or production behavior
was changed. No customer content was used.

## Rollback and next action

No runtime change was made. The active text workflow and golden baseline remain
the rollback state. The next implementation step is to connect this
readiness/grounding decision to the outbound intent boundary after the shared
outbox exists; do not rely on a prompt-only sentence as the final control.

Required owner action: provide an approved business-data snapshot and confirm
the safe response/handoff behavior for facts not present in that snapshot.

## Prompt 1F current-pilot disposition — 2026-08-13

The owner-data gate remains open. The minimum approved checklist is:

- business identity and approved description;
- products/services with stable IDs;
- prices and currency;
- stock/freshness rule;
- delivery fees, areas, and timing;
- business hours and timezone;
- returns/refunds;
- warranty;
- payment policy;
- service area;
- handoff/escalation contacts and rules.

The 8/8 synthetic grounding contract is preserved and fails closed, but the
current cache is incomplete and not owner-approved. No factual business
acceptance or live invention-free answer claim is made.
