# MASTER REMEDIATION PROMPT 3 — Execution Plan

Status: `IN_PROGRESS`
Scope: canonical `P1-01` through `P1-10` only
Stop point: before `P1-11`
Started: 2026-08-15

This is the single durable Prompt-3 operator plan. Machine-readable issue state is maintained in `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`. Evidence records belong in `tasks/evidence/`; they are not competing state trackers.

## One-time Prompt-2 handoff reconciliation

Completed once at the beginning of Prompt 3.

- Repository: `/home/mojahid/dev/n8n`, branch `main`.
- Pre-existing user changes preserved: `.codex/config.toml`, `MASTER-REMEDIATION-PROMPT-2.md`, and `MASTER-REMEDIATION-PROMPT-3.md` remain outside Prompt-3 ownership.
- Management route: `n8n-local` through `http://127.0.0.1:17321/mcp`.
- Live API identity returned by the local route: `https://vibeacademy.cloud`.
- Local health/API connectivity: PASS.
- MCP/control-plane version: `2.69.0`; installed n8n server version: `UNKNOWN`.
- Live inventory: 17 workflows, 7 active, 10 inactive, 0 archived.
- Core saved/published parity: WA-01 `8b585104-c136-401b-9cce-c1555202d3c0`, SUB-1 `45f21d13-2260-436a-a79b-070843ea9dfc`, WA-03 `de151873-2c30-40e3-bdd9-6973dfbacdd2`, WA-04 `92594fa5-ad9e-4720-82af-11222a497668`, and WA-05 `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0`; each is active and saved/published aligned at handoff.
- Prompt-2 execution: `COMPLETE_ALL_TEN_ISSUES_PROCESSED`.
- Prompt-2 current-scope acceptance: `COMPLETE_CURRENT_SCOPE_FUTURE_GATES_DEFERRED`.
- Current supervised small-business text/product pilot: accepted with bounded claims.
- P2-ACT-007: verified current parity reconciliation; the stale WA-04 repository pointer and accidentally active TEST-P1K state were resolved in Prompt 2.
- Media candidates, HMAC probes/gates, error-handler test, and TEST-P1K are inactive. Proactive messaging remains disabled.
- Google Sheets plus existing n8n Data Tables remain the current storage strategy. PostgreSQL, Redis, queue mode, multi-worker/HA, independent infrastructure monitoring, full VPS recovery, and enterprise-scale claims remain deferred.
- Handoff conclusion: Prompt 2 is not reopened. Prompt 3 may proceed from P1-01.

## Verified canonical Prompt-3 scope

The current canonical remediation master plan was checked before issue work. The exact scope is:

| ID | Canonical title |
|---|---|
| P1-01 | Atomic config snapshot + config_version per turn |
| P1-02 | Asynchronous/queued Sheets writes off the hot path |
| P1-03 | Per-customer FIFO queue/lock + timeout/DLQ |
| P1-04 | Transactional and observable global/customer send caps |
| P1-05 | Separate cosmetic typing/read errors from business send failures |
| P1-06 | Status callback upsert/reconciliation |
| P1-07 | Authenticated/authorized/audited admin commands + confirmations |
| P1-08 | Owner echo detection + pause TTL state machine |
| P1-09 | Handoff queue/SLA/assignment/ack/resume |
| P1-10 | Independent alert channel + redaction/severity/dedupe/escalation |

No P1-11, Prompt 4, or P2 backlog work is in scope.

## Research decisions used by the plan

Research was targeted to the material design decisions rather than treated as a substitute for live runtime evidence.

- n8n official Execute Sub-workflow docs: disabling `Wait for Sub-Workflow Completion` lets the parent continue, but the child remains a separate execution and child failure/correlation must be handled explicitly: <https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.executeworkflow>
- n8n official Data Table row docs describe get/insert/update/upsert but do not promise transactions, compare-and-swap, or mutex semantics: <https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.datatable/rows>
- n8n official save/publish docs keep drafts separate from the published production version: <https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows>
- n8n official concurrency docs describe an instance-wide production execution limit, not per-customer FIFO and not subworkflow serialization: <https://docs.n8n.io/deploy/host-n8n/configure-n8n/scaling/control-concurrency>
- Google officially documents per-minute Sheets quotas, 429 responses, bounded exponential backoff, and a roughly one-request-per-second concurrency recommendation for one spreadsheet: <https://developers.google.com/workspace/sheets/api/limits> and <https://developers.google.com/workspace/sheets/api/troubleshoot-api-errors>
- Meta’s official Postman collection documents provider message IDs, `sent`/`delivered`/`read`/`failed` callbacks, provider timestamps, and callback order not necessarily representing event timing: <https://www.postman.com/meta/whatsapp-business-platform/request/rgtfq23/message-status-update-notifications>
- OWASP authorization, transaction-authorization, and logging guidance supports deny-by-default authorization, actor/action-bound confirmation, and redacted structured audit events: <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>, <https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html>, and <https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html>
- Community/maintainer reports were used only as failure-mode discovery: fire-and-forget child failures, wait-version behavior, and Data Table counter races. They do not override official schemas or this target’s live evidence.
- `smb_message_echoes` was found in coexistence references, but account-level subscription/capability and a real sanitized payload remain unproven; automatic owner echo stays deferred/unadvertised.

## Dependency-aware issue table

| Wave | Issue | Dependency | Current truth | Required runtime change | Test gate | Evidence level | Status | Commit | Human Action | Next action |
|---|---|---|---|---|---|---|---|---|---|---|
| P3-A | P1-01 | none | E — active WA-04/WA-01 still legacy; inactive candidates now build/read combined snapshot | Combined __config_snapshot and config_version are staged with legacy fallback; no cross-row transaction claim | CONFIG-01..03 offline; candidate validation; CONFIG-04..08 and runtime promotion pending | OFFLINE_FIXTURE + STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | P3-ACT-004 after protected review | isolated/runtime/provider regression, then approval decision |
| P3-B | P1-05 | none | B — active sender remains old; inactive SUB-1 candidate has typed contract | Cosmetic/business/provider result classifications, provider ID validation, bounded cosmetic behavior, redacted logs | ERROR-01..02 offline; candidate validation; ERROR-03..08 pending | OFFLINE_FIXTURE + STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | P3-ACT-004 | isolated sender failure tests and protected review |
| P3-B | P1-02 | P1-05 | B/E — active Sheets logging remains synchronous; inactive child is no-wait | Noncritical quick/AI logging is staged through async child with trace/idempotency inputs and bounded child retry | Candidate structure/validation; SHEETS-HOT-01..07 pending | STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | P3-ACT-004 | isolated latency/failure test; no durable queue claim |
| P3-B | P1-06 | P1-05 | E — active status route remains no-op; inactive candidate now reconciles | Status capture/upsert/reconcile by provider ID and provider timestamp, safe failed-status log | STATUS-01..03 offline; candidate validation; STATUS-04..10/provider proof pending | OFFLINE_FIXTURE + STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | P3-ACT-004 | isolated ordering tests and authorized provider correlation |
| P3-C | P1-03 | P1-01; existing buffer | B/F — active debounce is not FIFO; inactive candidate adds bounded lease | Best-effort lease, expiry, release, and DLQ_PENDING visibility; strong transactional FIFO remains deferred | FIFO-01 offline; candidate/table validation; FIFO-02..10 pending | OFFLINE_FIXTURE + STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | none for deferred guarantee | keep accepted limitation; reopen only on documented trigger |
| P3-C | P1-04 | P1-03/P1-05 | B/F — active check/send/update races; inactive sender has typed fail-closed decisions | Provider-accepted cap unit, typed block/state-unavailable decisions, counter update after validated acceptance | CAP-01 offline; candidate validation; CAP-02..10 pending | OFFLINE_FIXTURE + STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | none for deferred guarantee | isolated concurrency/failure tests; retain strong deferral |
| P3-D | P1-07 | P1-05 | B/E — active identity/allowlist foundation; inactive candidate adds confirmation/audit | Strict allowlist/target handling, actor-bound #off confirmation, audit table, staged handoff commands | ADMIN-01 offline; candidate/table validation; ADMIN-02..11 pending | OFFLINE_FIXTURE + STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | P3-ACT-004 | protected promotion only after negative/expiry/duplicate tests |
| P3-D | P1-08 | P1-07/P1-09 | B/F — echo remains unproven; inactive candidate adds final manual/handoff/admin veto | Best-effort last-moment ownership veto; automatic owner echo remains deferred | Candidate validation; OWNER-01..10 unavailable until P3-ACT-002 | STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | P3-ACT-002 for automatic echo; P3-ACT-004 for veto promotion | preserve manual fallback; no echo claim |
| P3-D | P1-09 | P1-07/P1-08/P1-10 | E — active path flags/alerts only; inactive candidate creates lifecycle case and admin transitions | Idempotent case creation, assignment/ack/resolve/resume controls, age timestamps, safe fallback, no invented SLA | HANDOFF-01 offline; candidate/table validation; HANDOFF-02..12 pending | OFFLINE_FIXTURE + STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | P3-ACT-004 | isolated lifecycle/failure tests and protected promotion |
| P3-E | P1-10 | P1-02/P1-05/P1-06/P1-09 | B/F — active same-domain alert only; inactive candidate adds structured event ledger | Redaction, severity, fingerprint/cooldown, nonrecursive failure classification; independent destination deferred | ALERT-01 offline; candidate/table validation; ALERT-02..09 pending | OFFLINE_FIXTURE + STATIC_PRESENT | IMPLEMENTED_STAGING | 9a11f7b | P3-ACT-003 external destination; P3-ACT-004 internal promotion | isolated dedupe/failure tests; no independence claim |

## Prompt-3 staging checkpoint

All ten canonical issues have been opened, researched, and taken through the safe inactive-candidate implementation pass. The current machine-state count is ten IMPLEMENTED_STAGING, zero TESTED_STAGING, zero production-runtime-proven, and zero customer-accepted. The offline contract harness passed 17/17 checks; that evidence remains OFFLINE_FIXTURE.

Current inactive candidate versions:

- WA-04 snapshot publisher: zmfxTteR1sTrjvvX / 74253391-8490-4562-9dcf-b8cd78ee264a
- WA-01 integrated Prompt-3 candidate: RF1x7PyBvOOYTB6Z / f207891b-d411-40b7-9b4c-e886eeb08297
- SUB-1 typed sender candidate: V2mTqvY6wx57jKMg / edb08284-833f-47ee-ae70-282312adb279
- async Sheets projection: GUK5cNasnlD1OUpS / 1ff4350a-a9c4-4745-a911-12032f368089
- WA-03 alert candidate: 0Nzkbi3rTdU4Tr6W / a2385686-76eb-40eb-9846-5a5347b40628

The final fresh inventory is 20 workflows total, 7 active, and 0 archived; the production workflow set remains WA-01, SUB-1, WA-03, WA-04, and WA-05. No Prompt-3 candidate is active. The exact WA-04 product-enabled graph was recovered after an early active-version accident; its current saved/published pointer is 8610b456-e3c2-4410-bf7d-656a4c412eb3 and the manifest now records that controlled reconciliation. No further active workflow write is part of this staging pass.

The remaining safe work is evidence completion: isolated candidate tests that do not send customer messages, fresh inventory/parity, secret/PII review, local commit, and final Prompt-3 reconciliation. Protected promotion of the WA-01/SUB-1/async/logger controls remains P3-ACT-004. Automatic owner echo remains P3-ACT-002; an independent external alert destination remains P3-ACT-003.

## Final pre-commit reconciliation

- Fresh n8n-local diagnostic health: PASS; target https://vibeacademy.cloud; installed n8n server version UNKNOWN; MCP control-plane 2.69.0.
- Fresh inventory: 20 workflows total, 7 active, 0 archived. The five core WhatsApp production workflows remain active. All Prompt-3 candidates and known media/HMAC/TEST-P1K/error test workflows remain inactive.
- Active core validation: WA-01, SUB-1, WA-03, WA-04, and WA-05 valid with zero errors. WA-04 retains two existing executeOnce warnings.
- Prompt-3 candidate validation: WA-04, WA-01, SUB-1, async logger, and WA-03 candidates valid with zero errors. The inactive WA-04 candidate retains two executeOnce warnings.
- Prompt-3-created lease, confirmation, audit, and alert tables contain zero rows after read-back.
- Offline contract harness: 17/17 PASS; evidence remains OFFLINE_FIXTURE.
- Manifest: production WA-04 pointer/hash and inactive candidate draft pointers reconciled to current reads; historical Prompt-2 evidence remains unchanged.
- Secret/PII review: no literal credential or customer data was added; the synthetic redaction fixture constructs test identifiers at runtime.
- No provider/customer runtime test was run for Prompt-3 because no candidate was promoted and no additional customer-side effect was authorized.
- Protected promotion remains READY_FOR_USER as P3-ACT-004. P3-ACT-002 and P3-ACT-003 remain DEFERRED_OWNER and are not current execution blockers.

## Current runtime findings and boundaries

- P1-01 is a real coherence gap. A single combined snapshot row is safer than claiming a transaction across sequential Data Table upserts, but publication atomicity must be described according to the actual primitive.
- P1-02 applies to noncritical projections only. Required state must not be silently moved off-path. Fire-and-forget is not durable delivery without a visible child execution and bounded retry contract.
- P1-03 and P1-04 cannot honestly be called transactional on the current Data Tables. Their current-pilot layer may be improved and proven; the stronger guarantee remains an accepted future risk under the existing owner scope.
- P1-05 must be the shared failure vocabulary for sender, Sheets projection, status, and alerting. `HTTP 200` is not final delivery.
- P1-06 must correlate outbound provider message ID to status callbacks and use provider timestamps; arrival order is not sufficient.
- P1-07 must preserve the raw-byte HMAC boundary and manual/admin fallback while making privileged actions explicit and auditable.
- P1-08 automatic owner echo remains `UNPROVEN / DEFERRED`; do not advertise it or activate media/coexistence changes.
- P1-09 must never promise a human response before a real case exists. No business SLA is configured; record age only.
- P1-10 WhatsApp admin alerting remains a useful same-domain fallback, not an independent channel. No paid or new external infrastructure is introduced without an owner decision.

## Wave completion gate

Before moving to the next wave: issue state and evidence are updated; touched-path regressions are run; no unexpected production drift is present; temporary values and test workflow states are restored; the coherent local work is committed; the active/draft/published distinction is recorded.

## Final stop requirements

After P1-10 only, perform the Prompt-3 final reconciliation: validate machine-state counters, re-read this plan and Human Actions, run fresh `n8n-local` inventory/parity, verify test/media inactivity, run safe touched-path regression, review secrets/PII, record local commits and `Push performed: NO`, and stop with `P1-11` as the next canonical issue if no open Prompt-3 human action remains. Do not execute P1-11.
