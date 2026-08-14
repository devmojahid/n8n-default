# Current Release Capability Matrix — 2026-08-14

This is the current-release claims lock for P0-20. It is not a rewrite of the original product vision. The original plan remains a `TARGET VISION / NOT CURRENT RELEASE EVIDENCE`. “Production runtime proven” means a relevant live or authorized internal runtime path was observed; it does not by itself mean the whole supervised pilot is accepted.

Current release classification: **Supervised small-business text pilot — not yet accepted as an unrestricted production guarantee**.

Evidence levels are kept distinct: `OFFLINE_FIXTURE`, `INACTIVE_N8N_RUNTIME`, `PRODUCTION_INTERNAL_RUNTIME`, `REAL_PROVIDER`, `CUSTOMER_VISIBLE`, `DEFERRED`, and `NOT_RUN`.

| Capability / claim | Current classification | Evidence layer | Evidence reference | Current truthful boundary |
|---|---|---|---|---|
| Inbound text | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 active-text acceptance; live WA-01 `xMlUjN9d6G1YGAuj` | One supervised business; current pilot acceptance gates still open. |
| Raw-byte HMAC boundary | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 HMAC evidence; active WA-01 parity | Authorized test evidence exists; real Meta redelivery/retry proof remains incomplete. |
| Quick/token-free common replies | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 `P1G-2.1` / quick-reply regression | No claim of universal response correctness. |
| AI answers | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 AI/memory/structured-output evidence | Customer-visible factual/product acceptance is still pending. |
| English | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 text-pilot evidence | Supported only within the supervised text path. |
| Bangla | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 `P1G-2.8-BANGLA` | No claim for every dialect, transliteration, or media modality. |
| Mixed Bangla-English | `LIVE_IMPLEMENTED_ACCEPTANCE_PENDING` | `OFFLINE_FIXTURE` | Prompt-2 E2E matrix; current live customer row not present | Must be accepted through the matrix before release claim. |
| Memory | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 `P1G-2.4-AI-MEMORY` | Current single-business/customer-key boundary; no multi-tenant claim. |
| Burst/debounce | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 burst and mid-merge evidence | Data Table ordering/dedupe is not arbitrarily atomic under concurrency. |
| Product data | `LIVE_IMPLEMENTED_ACCEPTANCE_PENDING` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1K-P2 source -> `__products` cache evidence; P0-17 matrix | Source/cache promotion is proven; post-promotion PRODUCT-A..F provider/customer results are not run. |
| Opt-out/suppression | `PRODUCTION_RUNTIME_PROVEN` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 opt-out/opt-in evidence; P0-13 contract | Current inbound support reply remains distinct from proactive messaging. |
| Admin/human fallback | `CURRENT_PRODUCTION_ACCEPTED` | `PRODUCTION_INTERNAL_RUNTIME` | Prompt-1 owner-control evidence | Manual/admin fallback is accepted; automatic owner echo is not claimed. |
| Media voice/image | `DEFERRED_FEATURE_OWNER_DECISION` | `DEFERRED` | Inactive Phase-3 workflows; Prompt-1 offline 62/62 | No media activation or customer-visible media claim. |
| Automatic owner echo | `UNKNOWN` | `NOT_RUN` | Prompt-1 handoff reconciliation | Do not advertise automatic owner detection/echo. |
| Follow-ups/reminders | `DEFERRED_FEATURE_OWNER_DECISION` | `DEFERRED` | `followupsOn=false`; P0-13 | `PROACTIVE_MESSAGING = DISABLED_BY_RELEASE_SCOPE`. |
| Re-engagement/campaigns | `DEFERRED_FEATURE_OWNER_DECISION` | `DEFERRED` | No active producer; P0-13 | No campaign or re-engagement compliance claim. |
| Consent evidence | `LIVE_IMPLEMENTED_ACCEPTANCE_PENDING` | `OFFLINE_FIXTURE` | P0-13 consent contract/tests | Technical suppression contract is staged; owner/legal wording, purpose, proof, and retention remain open. |
| Approved templates | `DEFERRED_FEATURE_OWNER_DECISION` | `DEFERRED` | No active proactive producer | Do not claim template campaign readiness. |
| Provider delivery status | `PRODUCTION_RUNTIME_PROVEN` | `REAL_PROVIDER` | Historical authorized `wamid` callback evidence | Each new acceptance must correlate `wamid` and final status; HTTP success is not delivery proof. |
| Prompt-injection defenses | `STAGING_RUNTIME_PROVEN` | `OFFLINE_FIXTURE` | P0-14 threat model/corpus/tests | Defense in depth; never claim perfect prompt-injection prevention. |
| Pilot recovery | `STAGING_RUNTIME_PROVEN` | `INACTIVE_N8N_RUNTIME` | P0-11 artifact/rollback drill | Current-pilot recovery procedure; encryption-key backup/RPO/RTO ownership remains open. |
| Independent monitoring | `LIVE_IMPLEMENTED_ACCEPTANCE_PENDING` | `OFFLINE_FIXTURE` | P0-16 monitoring contract/simulator | WA-03 and tables exist; independent alert destination still needs approval/proof. |
| Load/capacity envelope | `STAGING_RUNTIME_PROVEN` | `OFFLINE_FIXTURE` | P0-12 synthetic harness | Technical test envelope is not a business SLA; no millions-user claim. |
| Multi-business / multi-tenant | `DEFERRED_FUTURE_SCALING` | `DEFERRED` | P0-15 single-business contract | `MULTI_TENANT = NOT CURRENTLY PROVEN`. |
| Million-user scale | `DEFERRED_FUTURE_SCALING` | `DEFERRED` | Owner scope and P0-12 | No scale promise. |
| Disaster recovery | `DEFERRED_FUTURE_SCALING` | `DEFERRED` | P0-11 failover boundary | `AUTOMATIC_FAILOVER = NOT PART OF CURRENT PILOT`. |
| Enterprise readiness | `NOT_IMPLEMENTED` | `NOT_RUN` | Current scope and Prompt-1 limitations | No enterprise/SLA/compliance guarantee. |

## Claim rules

- Never promise “perfect”, “never fails”, “never banned”, guaranteed delivery, or human indistinguishability. Compliance controls can reduce risk; they cannot guarantee account treatment by Meta.
- Never turn a saved node, workflow JSON, public model page, or offline fixture into customer-visible acceptance.
- Keep the original plan and historical audit wording as history/vision; current operator and release wording must use this matrix.
- The active release remains one supervised small-business deployment. PostgreSQL staging, Redis, queue mode, multi-tenant architecture, media activation, and enterprise HA remain future work unless a documented owner decision/reopen trigger changes scope.
