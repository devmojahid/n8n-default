# Current Release Capability Matrix — 2026-08-15

This is the current-release claims lock for P0-20. It is not a rewrite of the original product vision. The original plan remains a `TARGET VISION / NOT CURRENT RELEASE EVIDENCE`. “Production runtime proven” means a relevant live or authorized internal runtime path was observed; it does not by itself mean the whole supervised pilot is accepted.

Current release classification: **Supervised small-business text pilot — bounded claims only; current release identity is not yet accepted because fresh live parity is `BLOCKED_LIVE_DRIFT` (P0-18/P0-20).**

The owner has explicitly deferred independent monitoring, full infrastructure
recovery/RPO/RTO, and installed-server-version verification until
owner-controlled VPS/hosting access. Those items remain unverified future
hardening, not current-pilot guarantees. The manual readiness result
`https://vibeacademy.cloud/healthz/readiness -> {"status":"ok"}` is not
independent monitoring proof. Fresh live drift is recorded in
`tasks/evidence/P0-18-live-drift-2026-08-15.md` and must be reconciled before
the current release identity can be accepted.

Evidence levels are kept distinct: `OFFLINE_FIXTURE`, `INACTIVE_N8N_RUNTIME`, `PRODUCTION_INTERNAL_RUNTIME`, `REAL_PROVIDER`, `CUSTOMER_VISIBLE`, `DEFERRED`, and `NOT_RUN`.

| Capability / claim | Current classification | Evidence layer | Evidence reference | Current truthful boundary |
|---|---|---|---|---|
| Inbound text | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 active-text acceptance; live WA-01 `xMlUjN9d6G1YGAuj` | One supervised business; current pilot acceptance gates still open. |
| Raw-byte HMAC boundary | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 HMAC evidence; active WA-01 parity | Authorized test evidence exists; real Meta redelivery/retry proof remains incomplete. |
| Quick/token-free common replies | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 `P1G-2.1` / quick-reply regression | No claim of universal response correctness. |
| AI answers | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 AI/memory/structured-output evidence | Customer-visible factual/product acceptance is still pending. |
| English | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 text-pilot evidence | Supported only within the supervised text path. |
| Bangla | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 `P1G-2.8-BANGLA` | No claim for every dialect, transliteration, or media modality. |
| Mixed Bangla-English | `CURRENT_PRODUCTION_ACCEPTED` | `CUSTOMER_VISIBLE` | P0-17 current closure; P2-ACT-005 execution/provider correlation | Accepted for the supervised text path; no universal language or media claim. |
| Memory | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 `P1G-2.4-AI-MEMORY` | Current single-business/customer-key boundary; no multi-tenant claim. |
| Burst/debounce | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 burst and mid-merge evidence | Data Table ordering/dedupe is not arbitrarily atomic under concurrency. |
| Product data | `CURRENT_PRODUCTION_ACCEPTED` | `CUSTOMER_VISIBLE` | P2-ACT-005 current PRODUCT-A..F execution/provider matrix; live `__products` source/cache | P001 facts and safe inactive/unknown-product fallback are accepted for this supervised text pilot; no claim for stale or unapproved facts. |
| Opt-out/suppression | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 opt-out/opt-in evidence; P0-13 contract | Current inbound support reply remains distinct from proactive messaging. |
| Admin/human fallback | `CURRENT_PRODUCTION_ACCEPTED` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 owner-control evidence | Manual/admin fallback is accepted; automatic owner echo is not claimed. |
| Media voice/image | `DEFERRED_FEATURE_OWNER_DECISION` | `DEFERRED` | Inactive Phase-3 workflows; Prompt-1 offline 62/62 | No media activation or customer-visible media claim. |
| Automatic owner echo | `UNKNOWN` | `NOT_RUN` | Prompt-1 handoff reconciliation | Do not advertise automatic owner detection/echo. |
| Follow-ups/reminders | `DEFERRED_FEATURE_OWNER_DECISION` | `DEFERRED` | `followupsOn=false`; P0-13 | `PROACTIVE_MESSAGING = DISABLED_BY_RELEASE_SCOPE`. |
| Re-engagement/campaigns | `DEFERRED_FEATURE_OWNER_DECISION` | `DEFERRED` | No active producer; P0-13 | No campaign or re-engagement compliance claim. |
| Consent evidence | `CURRENT_RELEASE_LIMITATION_ACCEPTED` | `OFFLINE_FIXTURE` | P0-13 consent contract/tests; proactive producers disabled | Deterministic suppression is required for current inbound-support reply paths; future proactive wording/purpose/proof/retention remains deferred and is not advertised. |
| Approved templates | `DEFERRED_FEATURE_OWNER_DECISION` | `DEFERRED` | No active proactive producer | Do not claim template campaign readiness. |
| Provider delivery status | `PRODUCTION_RUNTIME_PROVEN` | `REAL_PROVIDER` | Historical authorized `wamid` callback evidence | Each new acceptance must correlate `wamid` and final status; HTTP success is not delivery proof. |
| Prompt-injection defenses | `CURRENT_RELEASE_LIMITATION_ACCEPTED` | `OFFLINE_FIXTURE` + `CUSTOMER_VISIBLE` | P0-14 threat model/corpus/tests; current Product-E customer-visible guard row in P0-17 | Defense in depth is accepted for the supervised text pilot; no claim of perfect prevention or arbitrary tool safety. |
| Pilot recovery | `DEFERRED_FUTURE_SCALING` | `DEFERRED` + `OFFLINE_FIXTURE` | P0-11 repository artifact/rollback harness; `FUTURE-INFRASTRUCTURE-HARDENING.md` | Repository rollback is preserved; full VPS/database/credential restore, measured RPO/RTO, and failover are unproven and deferred until owner-controlled VPS access. |
| Independent monitoring | `DEFERRED_FUTURE_SCALING` | `DEFERRED` + `OFFLINE_FIXTURE` | P0-16 contract/simulator; manual readiness only; `FUTURE-INFRASTRUCTURE-HARDENING.md` | No independent external-monitoring or 24/7 SLO guarantee is made; reopen after owner-controlled VPS access or an unattended/SLA requirement. |
| Load/capacity envelope | `CURRENT_RELEASE_LIMITATION_ACCEPTED` | `OFFLINE_FIXTURE` | P0-12 synthetic harness | `TESTED_ENVELOPE — NOT BUSINESS SLA`; live provider latency, arbitrary-concurrency, no-loss, and no-duplicate guarantees are not claimed. |
| Multi-business / multi-tenant | `DEFERRED_FUTURE_SCALING` | `DEFERRED` | P0-15 single-business contract | `MULTI_TENANT = NOT CURRENTLY PROVEN`. |
| Million-user scale | `DEFERRED_FUTURE_SCALING` | `DEFERRED` | Owner scope and P0-12 | No scale promise. |
| Disaster recovery | `DEFERRED_FUTURE_SCALING` | `DEFERRED` | P0-11 failover boundary; `FUTURE-INFRASTRUCTURE-HARDENING.md` | Full disaster recovery is not proven; `AUTOMATIC_FAILOVER = NOT PART OF CURRENT PILOT`. |
| Current release identity / deployment lock | `UNKNOWN` | `HISTORICAL_RUNTIME` + `BLOCKED_LIVE` | P0-18 historical lock evidence plus fresh drift evidence | Do not publish, activate, deactivate, or claim current release acceptance until P2-ACT-007 reconciles live WA-04 and TEST-P1K state/version pointers. |
| Enterprise readiness | `NOT_IMPLEMENTED` | `NOT_RUN` | Current scope and Prompt-1 limitations | No enterprise/SLA/compliance guarantee. |

## Claim rules

- Never promise “perfect”, “never fails”, “never banned”, guaranteed delivery, or human indistinguishability. Compliance controls can reduce risk; they cannot guarantee account treatment by Meta.
- Never turn a saved node, workflow JSON, public model page, or offline fixture into customer-visible acceptance.
- Keep the original plan and historical audit wording as history/vision; current operator and release wording must use this matrix.
- The active release remains one supervised small-business deployment. PostgreSQL staging, Redis, queue mode, multi-tenant architecture, media activation, and enterprise HA remain future work unless a documented owner decision/reopen trigger changes scope.
