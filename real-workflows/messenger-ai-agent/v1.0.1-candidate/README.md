# FB Messenger Customer Automation Control Plane — v1.0.1 (CANDIDATE)

This Messenger workflow was built from the v1.0.0 visual baseline and the current WhatsApp Golden behavior contract. Its merchant-facing source workbook is the separate Facebook workbook supplied for this release, not the WhatsApp workbook. The current live-state addendum below supersedes the original inactive-candidate handoff.

## Live candidate

- Workflow ID: `Y2PjUf1n7qsvk8VW`
- State: active and published; current verified active version `2251e989-d5e3-4bf2-b6d7-dfcd5593127a`
- Webhook path: `fb-messenger-v1`
- Graph: 111 enabled nodes and 135 valid connections
- Child workflows: none
- PostgreSQL, queue, Redis, and external database dependencies: none
- Rollback/reference baseline: [v1.0.0 baseline export](../v1.0.0-baseline/FB-MESSENGER-CUSTOMER-AUTOMATION.json)

The original v1.0.0 workflow remains unchanged. WhatsApp Golden workflow `2pCu0eK2LPUGQngX` was not modified by the 2026-08-30 Messenger repair.

## Included behavior

The graph preserves the existing left-to-right visual language and adds bounded lanes for:

- raw-body GET verification and POST HMAC gating;
- independent Page/event expansion with Page/PSID-qualified identity;
- dedupe no-amplification, bounded burst consolidation, and best-effort customer lease;
- Facebook-workbook Config, Quick_Replies, Knowledge, and Products reads, plus Facebook-workbook conversation/lead logging;
- Messenger-only runtime state, dedupe, handoff, provider, and admin override data in the existing approved n8n Data Tables;
- deterministic greeting, common, product, catalog, FAQ, and clarification replies before AI;
- the compatible AI Agent, OpenAI model, memory, and structured-output links;
- admin authorization/confirmation/audit, opt-out, pause/resume, handoff, operator alert, and final ownership veto;
- Messenger Send API envelopes, mark-seen, typing on/off, bounded delay, provider-result classification, and monotonic delivery/read reconciliation;
- explicit failure, unsupported-event, provider-failure, no-send, logging, lead, and status paths.

Messenger outbound data uses Page ID and PSID. WhatsApp phone-number transport fields are not used in Messenger HTTP send paths. Media and proactive/follow-up sending remain explicitly deferred because they were not proven in the current reference scope and were not added speculatively.

## Evidence

- Local n8n strict validation: valid, 0 errors, 135 valid connections; 48 non-fatal validator recommendations remain documented in the canonical tracker.
- Local n8n runtime validation after the 2026-08-30 repair: valid, 0 errors, 135 valid connections, and four expected notices confirming `executeOnce` on `13a`–`13d`.
- Offline contract fixtures: 35/35 assertions passed, including GET verification, raw-byte HMAC comparison, batch identity, Page isolation, duplicate no-amplification, burst consolidation, customer isolation, deterministic Sheet routes, opt-out, lease busy suppression, Messenger envelope/window guard, provider ID/error handling, monotonic status, AI fallback, and final ownership veto.
- The supplied Facebook workbook ID is `1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac`. The workflow selects its tabs by name, so `gid` values are not embedded.
- The private workbook was not readable through the available unauthenticated probe; the n8n Google Sheets credential must be granted access and the complete header contract must be confirmed before acceptance. All seven Google Sheets nodes use explicit `onError=stopWorkflow` so access or mapping failures remain visible.
- Live executions `7446850`, `7448112`, and `7473384` proved a Google Sheets request-amplification failure: 61 Config items caused the next read to emit 305 rows before the chain crossed Google's 60-read-requests-per-minute-per-user/project quota. The published repair sets `executeOnce=true` on `13a`–`13d`; one fresh signed Meta message and observed Messenger reply are still required for runtime/customer acceptance.

## Historical owner setup and remaining bounded acceptance checks

1. Confirm the intended n8n base URL and use the generated webhook URL for path `fb-messenger-v1`; the local health readback reported `https://vibeacademy.cloud`, so confirm the final URL in the n8n UI.
2. Share the separate Facebook workbook with the Google account behind `Google Sheets account` with edit access. Confirm the tabs `Config`, `Quick_Replies`, `Knowledge`, `Products`, `Conversations_Log`, and `Leads` exist with the required row-1 headers.
3. Keep the Facebook workbook's `Config` data Messenger-safe. Add the Messenger configuration keys required by the workflow, including `messengerPageId`, `messengerGraphApiVersion`, and the Messenger switch. Store only the verify-token digest; remove any raw verify token or access secret from the sheet.
4. Configure the dedicated Messenger App Secret through the approved credential/secret mechanism supported by the current local node schema and bind it to both Messenger HMAC gates. Do not reuse the WhatsApp App Secret.
5. Confirm the existing `Google Sheets account` can read and append to the Facebook workbook, then re-run node/workflow validation. n8n maps the write nodes to the exact headers rather than to `gid` values.
6. Configure the Messenger Page ID, Page access-token credential, approved Graph API version, Messenger enable switch, admin destination, and approved window/timing values through the Facebook Config tab.
7. Configure Meta’s callback verification and Page webhook subscriptions for the intended Page and required messaging fields.
8. Send one fresh approved test message after the 2026-08-30 repair, then verify the exact execution, provider result, and customer-visible reply separately.

## Facebook workbook contract

The workflow selects tabs by name, not by the numeric `gid`. Before acceptance, confirm these row-1 headers in the separate Facebook workbook:

- `Config`: `key,value,description`
- `Quick_Replies`: `id,trigger_phrases,match_type,reply_text,language,active`
- `Knowledge`: `question,answer,keywords,category,active`
- `Products`: `id,name,price,currency,description,image_urls,stock,category,active`
- `Conversations_Log`: `timestamp,wa_id,name,direction,kind,content,intent,language,tier,handled_by`
- `Leads`: `timestamp,wa_id,name,contact,intent,score,tier,notes`

The `wa_id`/`wamid` column names are retained only for compatibility with the existing log contract. Messenger writes channel-qualified keys such as `messenger:<page_id>:<psid>`; it does not write WhatsApp phone identities.

## Guarantee boundary

Dedupe and leasing use the existing n8n Data Tables. They provide deterministic keys, bounded no-amplification behavior, and a final state/ownership recheck, but Data Table read/write sequences are not atomic transactions. The workflow therefore records the boundary as `BEST_EFFORT_NOT_EXACTLY_ONCE`; it does not claim exactly-once delivery, zero loss, perfect concurrency protection, or production acceptance.

See the [canonical Messenger tracker](../../../tasks/MESSENGER-AUTOMATION-PLAN.md) for the parity matrix, task ledger, validation evidence, owner gates, and handoff.
