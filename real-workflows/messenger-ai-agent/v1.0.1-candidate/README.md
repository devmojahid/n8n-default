# FB Messenger Customer Automation Control Plane — v1.0.1 (CANDIDATE)

This is the single inactive Messenger candidate built from the v1.0.0 visual baseline and the current WhatsApp Golden behavior contract.

## Live candidate

- Workflow ID: `Y2PjUf1n7qsvk8VW`
- State: inactive and unpublished (`active=false`, `activeVersionId=null`)
- Webhook path: `fb-messenger-v1`
- Graph: 107 enabled nodes and 131 valid connections
- Child workflows: none
- PostgreSQL, queue, Redis, and external database dependencies: none
- Rollback/reference baseline: [v1.0.0 baseline export](../v1.0.0-baseline/FB-MESSENGER-CUSTOMER-AUTOMATION.json)

The original v1.0.0 workflow remains unchanged. WhatsApp Golden workflow `2pCu0eK2LPUGQngX` was inspected read-only only.

## Included behavior

The graph preserves the existing left-to-right visual language and adds bounded lanes for:

- raw-body GET verification and POST HMAC gating;
- independent Page/event expansion with Page/PSID-qualified identity;
- dedupe no-amplification, bounded burst consolidation, and best-effort customer lease;
- shared configuration, Quick Replies, Knowledge, Products, customer state, and existing n8n Data Tables;
- deterministic greeting, common, product, catalog, FAQ, and clarification replies before AI;
- the compatible AI Agent, OpenAI model, memory, and structured-output links;
- admin authorization/confirmation/audit, opt-out, pause/resume, handoff, operator alert, and final ownership veto;
- Messenger Send API envelopes, mark-seen, typing on/off, bounded delay, provider-result classification, and monotonic delivery/read reconciliation;
- explicit failure, unsupported-event, provider-failure, no-send, logging, lead, and status paths.

Messenger outbound data uses Page ID and PSID. WhatsApp phone-number transport fields are not used in Messenger HTTP send paths. Media and proactive/follow-up sending remain explicitly deferred because they were not proven in the current reference scope and were not added speculatively.

## Evidence

- Local n8n strict validation: valid, 0 errors, 131 valid connections, 227 expressions; 47 non-fatal validator recommendations remain documented in the canonical tracker.
- Local n8n runtime validation: valid, 0 errors, 0 warnings.
- Offline contract fixtures: 35/35 assertions passed, including GET verification, raw-byte HMAC comparison, batch identity, Page isolation, duplicate no-amplification, burst consolidation, customer isolation, deterministic Sheet routes, opt-out, lease busy suppression, Messenger envelope/window guard, provider ID/error handling, monotonic status, AI fallback, and final ownership veto.
- No live customer message, Meta subscription change, credential mutation, publish, activation, or provider acceptance test was performed.

## Owner setup before bounded acceptance

1. Confirm the intended n8n base URL and use the generated webhook URL for path `fb-messenger-v1`; the local health readback reported `https://vibeacademy.cloud`, so confirm the final URL in the n8n UI.
2. Configure the dedicated Messenger App Secret through the approved credential/secret mechanism supported by the current local node schema and bind it to both Messenger HMAC gates. Do not reuse the WhatsApp App Secret.
3. Put only the verify-token digest/configuration in the approved configuration source; never put the raw verify token in the workflow, Sheet, logs, or Git.
4. Configure the Messenger Page ID, Page access-token credential, approved Graph API version, Messenger enable switch, admin destination, and any approved window/timing values through the existing config contract.
5. Configure Meta’s callback verification and Page webhook subscriptions for the intended Page and required messaging fields.
6. Provide an approved owner/test PSID and a bounded acceptance window. Keep the candidate inactive until the owner explicitly approves publish/activation and real-message testing.

## Guarantee boundary

Dedupe and leasing use the existing n8n Data Tables. They provide deterministic keys, bounded no-amplification behavior, and a final state/ownership recheck, but Data Table read/write sequences are not atomic transactions. The workflow therefore records the boundary as `BEST_EFFORT_NOT_EXACTLY_ONCE`; it does not claim exactly-once delivery, zero loss, perfect concurrency protection, or production acceptance.

See the [canonical Messenger tracker](../../../tasks/MESSENGER-AUTOMATION-PLAN.md) for the parity matrix, task ledger, validation evidence, owner gates, and handoff.
