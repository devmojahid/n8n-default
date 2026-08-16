# Prompt 4 Human Actions

One durable queue for P1-11 through P1-20. No secrets, raw phone numbers,
customer messages, media, or screenshots with PII belong here.

| Action ID | Issue/Wave | Status | Why agent cannot do it | Exact beginner steps | Secret/PII warning | Blocks | Proof required |
|---|---|---|---|---|---|---|---|
| P4-ACT-001 | P1-18/P1-11/P1-12/P1-13/P1-14/P1-19/P1-20 | READY_FOR_USER | Protected production publication and any real provider/customer test require owner authorization; the inactive candidates are ready for review but cannot be promoted autonomously | Review `tasks/evidence/PROMPT-4-CANDIDATE-INTEGRATION-2026-08-16.md`. If approved, authorize only WA-01 candidate `RF1x7PyBvOOYTB6Z` draft `797f75ec-1504-4afd-b10e-6899f91e48e3` and SUB-1 candidate `V2mTqvY6wx57jKMg` draft `73621ac7-d1c9-4d24-85b8-1066153fccd7`, replacing only active WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` and SUB-1 `60c0bc9d-5e08-444a-b102-1b05abf6f185`, for one named approved test identity and UTC observation window. The inactive synthetic canary is current at `xwa1fKpl0oqvXOKL` draft `a101495c-40e7-49c0-ba9c-c69048a99fc7`, bound to those candidate versions and accepting canonical `business_scope_key`, and remains outside production. The SUB-1 candidate includes the scoped Meta breaker key pattern `__p4_breaker_meta_send_<business_scope>` in the existing `wa_config_cache`: three retryable/rate-limited failures in 60 seconds open it; open/read-error/malformed states fail closed; provider response headers expose `Retry-After` for later approved classification; timeout/network markers remain ambiguous even on 5xx; malformed or duplicate emergency kill-switch rows fail closed; no new table or automatic resend is authorized. The final veto also re-reads current `wa_state` immediately before the provider branch so live opt-out/handoff ownership remains stronger than the candidate feature. Start with no broad rollout/0% exposure; do not approve a 0%→100% shift. Confirm rollback to the recorded active versions and final kill key `__p4_emergency_kill_switch`. Require evidence for execution IDs, candidate/published versions, trace_id, config_version, semantic decision, retry/breaker decision, kill decision, provider message ID, timestamped status correlation, and final customer result. | Never paste tokens, credentials, customer text, phone numbers, media, temporary URLs, or provider secrets into the approval record | Production integration/acceptance only; inactive staging work is not blocked | The approval record names both candidate workflow IDs/versions, the current canary binding/version, replaced production versions, one test identity, UTC window, 0% starting scope, rollback versions, kill-switch procedure, invalidated trace/config/sender/semantic/trust/final-veto paths, and required sanitized evidence. Media activation, proactive messaging, new infrastructure, and multi-tenant rollout are explicitly excluded |
| P4-ACT-002 | P1-16 | DEFERRED_OWNER | Legal/business retention periods and host-level n8n execution/binary/database/backup retention require owner-controlled policy and hosting access | When the owner has the policy and host access, record the approved retention periods and verify the host settings/readback. Until then, keep application-controlled cleanup and synthetic dry-run evidence separate from host claims. | Do not export execution payloads, raw conversations, media, or backup secrets | Full privacy lifecycle claim only; current synthetic/application work continues | Approved policy plus redacted host configuration/readback and deletion/retention audit |
| P4-ACT-003 | P1-15 | DEFERRED_OWNER | Media activation and any malware-scanning architecture are outside the current release scope | Keep all media workflows inactive. Reopen only if the owner explicitly changes scope; then approve the architecture checkpoint, test identity, limits, cleanup, and rollback before any provider/customer media test. | Never share media URLs, temporary download URLs, customer media, or API credentials | Media production acceptance only; inactive hardening continues | Explicit scope change, architecture decision, inactive-state readback, and authorized staging/provider evidence |
| P4-ACT-004 | P1-17 | DEFERRED_OWNER | Full multi-tenant guarantees require a scope change and architecture decision; current release is intentionally single-business | Keep the declared single-business binding. Reopen only after a documented multi-business trigger or explicit owner decision. Do not infer multi-tenant readiness from a defensive scope key. | Do not add real business/customer identifiers to fixtures or evidence | Full multi-tenant claim only; current defensive checks continue | Approved architecture decision, migration/rollback plan, cross-business isolation runtime evidence |

There are no Prompt-3 actions duplicated here. P3-ACT-002 and P3-ACT-003
remain in `tasks/PROMPT-3-HUMAN-ACTIONS.md` as historical/current owner
deferrals and are not Prompt-4 blockers.

Approval-packet note: strict-profile validation reports the known dynamic
`Wait.amount` string-versus-number discrepancy on the RF1/V2 candidates.
Runtime validation and the current n8n Wait schema accept expression-valued
numeric parameters, and the dynamic debounce/pacing behavior is intentionally
preserved. This known validator-profile discrepancy must remain visible in any
promotion review; it is not production acceptance evidence.

## Latest P4-ACT-001 authorization revalidation — 2026-08-16T18:36:27Z

The continuation authorization was checked against fresh `n8n-local` drafts.
It is invalidated for the complete protected packet because it named the
superseded V2 draft `35f9c9d2-9b33-4112-aa2e-e9ff9f8ff9ee` while the current
V2 draft is `73621ac7-d1c9-4d24-85b8-1066153fccd7`, and it named superseded
canary draft `a26c9f7b-4326-498f-97c8-fc94b6779f22` while the current canary
draft is `a101495c-40e7-49c0-ba9c-c69048a99fc7`. The existing single action row
therefore remains `READY_FOR_USER`; it is not marked verified.

Before any promotion, provider request, or customer/provider acceptance test,
issue a new exact approval packet for the current RF1 `797f75ec…`, V2
`73621ac7…`, canary `a101495c…`, and inactive SUB-2 `4039e693…` versions.
No production or provider action is authorized by the stale packet, and no
repeat test is requested now.

## Replacement packet prepared — 2026-08-16T19:33:05Z

The existing `P4-ACT-001` row remains the single current action. A replacement
packet for RF1 `797f75ec…`, V2 `73621ac7…`, and canary `a101495c…` is recorded
in `tasks/evidence/PROMPT-4-CANDIDATE-INTEGRATION-2026-08-16.md`. It remains
`READY_FOR_USER` until the owner confirms the existing approved test identity
and one 30-minute UTC observation window. No repeat test is requested and no
production/provider action is authorized yet.
