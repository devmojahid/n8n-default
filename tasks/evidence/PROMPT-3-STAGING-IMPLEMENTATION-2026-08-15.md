# Prompt-3 staging implementation record — 2026-08-15

## Scope and evidence boundary

This record covers the bounded Prompt-3 staging wave for P1-01 through P1-10. It is not a production-acceptance record. No Prompt-3 candidate was activated, published into the active customer path, or used for real customer messaging.

- Target management route: n8n-local to https://vibeacademy.cloud
- Installed n8n server version: UNKNOWN
- Prompt-3 candidates: inactive
- External side effects: none intentionally triggered
- Customer data/PII: not stored in this record
- Offline harness: tasks/evidence/PROMPT-3-OFFLINE-CONTRACT-TEST.mjs
- Offline result: 17/17 deterministic checks passed; evidence level OFFLINE_FIXTURE

## Candidate inventory and validation

All rows below were re-read after their last staging write and validated with the local n8n runtime validator. active=false and activeVersionId=null are part of the staging proof.

| Capability | Workflow/table | ID | Saved candidate version | Active | Validation |
|---|---|---|---|---|---|
| P1-01 snapshot publisher | WA-04 Config Sync + Products candidate | zmfxTteR1sTrjvvX | 74253391-8490-4562-9dcf-b8cd78ee264a | false | valid; 15 enabled nodes; 0 errors; 2 warnings |
| P1-01 turn consumer and P1-02/03/06/07/08/09 foundations | WA-01 candidate | RF1x7PyBvOOYTB6Z | f207891b-d411-40b7-9b4c-e886eeb08297 | false | valid; 89 enabled nodes; 0 errors |
| P1-04/P1-05 typed sender | SUB-1 candidate | V2mTqvY6wx57jKMg | edb08284-833f-47ee-ae70-282312adb279 | false | valid; 18 enabled nodes; 0 errors |
| P1-02 async projection | Async Conversations Sheets Projection candidate | GUK5cNasnlD1OUpS | 1ff4350a-a9c4-4745-a911-12032f368089 | false | valid; 4 enabled nodes; 0 errors |
| P1-10 alert event/dedupe candidate | WA-03 Error Handler candidate | 0Nzkbi3rTdU4Tr6W | a2385686-76eb-40eb-9846-5a5347b40628 | false | valid; 13 enabled nodes; 0 errors |
| P1-03 best-effort lease state | wa_customer_leases_p3 | Bq5Vas4SxaO8zii9 | n/a | n/a | schema created; no transaction/CAS claim |
| P1-07 confirmation state | wa_admin_confirmations_p3 | EULmstSIgCGXIScM | n/a | n/a | schema created; no production consumer |
| P1-07 audit state | wa_admin_audit_p3 | CF5PRPIlzT3MOXR9 | n/a | n/a | schema created; no production consumer |
| P1-10 alert event ledger | wa_alert_events_p3 | omKylN8zipGfmlml | n/a | n/a | schema created; no production consumer |

## Runtime changes staged

### P1-01

- WA-04 candidate reads the four source domains, builds a combined snapshot, validates the product wrapper, computes a non-secret checksum-based version, and upserts one __config_snapshot row.
- WA-01 candidate recognizes and validates the snapshot, carries config_version, snapshot status, and trace_id in the event contract, and uses the snapshot domains for the turn when present.
- The active WA-04/WA-01 production pair was not switched to this candidate. The current active path therefore still requires a protected promotion and runtime proof.
- The single-row upsert is described as an atomic publication point for the current primitive only; no cross-row transaction is claimed.

### P1-02

- WA-01 candidate changes noncritical quick/AI conversation logging to an inactive Execute Sub-workflow child with waitForSubWorkflow=false.
- The child has bounded Sheets retry and a wa_errors failure projection, with trace_id and idempotency-key inputs.
- The customer path remains synchronous in active production until the candidate is approved and provider/latency behavior is proven.
- Durable queue semantics remain deferred; no Redis, PostgreSQL, queue mode, or external broker was introduced.

### P1-03

- WA-01 candidate adds a customer-keyed lease record with owner, acquisition time, expiry, state, release reason, trace ID, and error field.
- Busy/timeout conditions are visible through wa_errors as DLQ_PENDING.
- This is explicitly BEST_EFFORT_CURRENT_PILOT_SERIALIZATION; the read/upsert primitive is not called an atomic mutex, guaranteed FIFO, or crash-proof DLQ.

### P1-04 and P1-05

- SUB-1 candidate defines the cap unit as provider-accepted submission for customer replies; admin alerts bypass customer caps.
- Cap outcomes are typed (CAP_ALLOWED, CUSTOMER_CAP_BLOCK, GLOBAL_CAP_BLOCK, CAP_STATE_UNAVAILABLE) and fail closed when required state is unavailable.
- Cosmetic read/typing failure, optional logging failure, provider rejection, retryable provider failure, ambiguous timeout, malformed success, and provider acceptance are separated in the candidate result.
- Counter writes remain best-effort after provider acceptance; no transaction or exact-once reservation is claimed.
- Recipient identifiers are not included in candidate failure logs.

### P1-06

- WA-01 candidate routes status callbacks to a status capture/reconciliation path.
- The path upserts the existing wa_message_status table by provider message ID/event key, preserves higher-quality state against older/lower callbacks, records safe provider error fields, and logs failed status events.
- Orphan/unknown IDs are retained as safe status records; no customer message is triggered by a status callback.
- The active status branch remains unchanged until protected promotion and provider correlation evidence.

### P1-07

- The inactive WA-01 candidate adds an allowlisted admin command contract, strict admin identity check, target normalization, redacted audit rows, actor-bound short-lived confirmation for #off, and replay-aware confirmation consumption.
- HMAC remains upstream and is not replaced by text or AI classification.
- Handoff operator commands are staged through the same admin path.
- Production promotion remains a protected action (P3-ACT-004).

### P1-08

- Automatic smb_message_echoes owner detection remains unproven and deferred.
- The candidate adds a final state recheck immediately before customer quick/AI output and vetoes when an active manual/handoff/admin pause is present.
- The veto is explicitly best-effort, not transactional; it does not claim to close an owner-reply race under arbitrary concurrency.

### P1-09

- The candidate creates/upserts an idempotent wa_handoffs case before a customer-facing handoff claim.
- It preserves active assignment/status where present and records queue metadata without raw conversation storage.
- Staged admin actions support assignment, acknowledgement, resolution, and bot resume transitions.
- No business SLA is invented; case age/timestamps are the available operational measure.
- The conservative fallback remains available if case creation fails, and the candidate does not force AI suppression merely because a handoff flag exists.

### P1-10

- WA-03 candidate classifies errors into deterministic severity/event classes, emits safe fingerprints, redacts raw error content, upserts an alert event, suppresses repeated open events inside a bounded cooldown, and records alert delivery as FAILED or HTTP_ACCEPTED_NOT_DELIVERED.
- WhatsApp remains a same-domain best-effort destination. The candidate does not call it independent monitoring.
- No external destination was created or enabled; P3-ACT-003 remains an owner-scoped deferral.
- The error handler uses bounded retry and does not recursively send through its own error path.

## Active WA-04 recovery note

During early isolated testing, an API partial write accidentally advanced the active WA-04 version. A rollback to an older version removed the approved Products nodes, so the exact product-enabled graph was restored from the repository’s v1.2.0-phase3/WA-04-config-sync-products.json export and re-read/validated. Current active WA-04 now has the approved 14-node product-enabled graph, with saved and active version 8610b456-e3c2-4410-bf7d-656a4c412eb3.

This recovery changed the n8n version pointer/metadata compared with the pre-Prompt-3 handoff pointer; it did not intentionally promote Prompt-3 behavior. The manifest must be reconciled to this verified graph or the difference must remain explicitly classified before final completion. No further active-workflow write is authorized by this staging wave.

## What this record does not prove

- Final fresh local inventory: 20 workflows total, 7 active, 0 archived; the five core WhatsApp production workflows remain active, all five Prompt-3 candidates are inactive, and TEST-P1K/HMAC/error-harness/media candidates remain inactive.
- Prompt-3-created lease, confirmation, audit, and alert tables were read back with zero rows; no synthetic state was left behind.
- No candidate has production-runtime, provider-correlated, or customer-accepted evidence.
- P1-03 strong distributed FIFO/transactional locking remains deferred.
- P1-04 strong transactional cap reservation remains deferred.
- P1-08 automatic owner echo remains unproven/deferred.
- P1-10 independent external alerting and VPS/infrastructure monitoring remain deferred.
- A valid n8n workflow is not proof that its saved graph is published or that its business result is correct.
