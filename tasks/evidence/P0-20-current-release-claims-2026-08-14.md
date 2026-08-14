# P0-20 Current Release Claims Evidence — 2026-08-14

Status: `READY_FOR_APPROVAL`; Prompt-2 execution processed P0-11 through P0-20, but current-release acceptance remains open for the documented human/provider evidence gates.

## Current claim lock

The current truthful classification is **Supervised small-business text pilot — not yet accepted as an unrestricted production guarantee**. The current README lead claim was corrected from “text + image + voice”, “100% configurable”, and active follow-ups to the narrower single-business text-pilot boundary. The original initial plan and historical audit documents were not rewritten; they remain target vision or historical evidence.

The full matrix is `tasks/CURRENT-RELEASE-CAPABILITY-MATRIX.md`. It separates runtime proof from customer-visible acceptance and marks media, proactive messaging, multi-tenant, million-user scale, enterprise readiness, and automatic failover as deferred or unproven.

## Scan result

Current operator/customer/release wording was searched for unsupported claims including perfect reliability, no bans, guaranteed delivery, millions of users, enterprise readiness, complete automation, active media, full multi-tenancy, and human indistinguishability. Historical plans, old exports, and audit quotations were excluded from rewriting; their intent is explicitly preserved. The current README now links the matrix and states the boundary.

## Evidence dependencies

- Current `n8n-local` inventory: 17 workflows, 7 active, 10 inactive; Phase-3 media candidates remain inactive.
- Current cache: `Mira`, `botOn=true`, `followupsOn=false`, promoted `__products` snapshot present; no customer content is copied here.
- Product source: source-to-cache promotion is proven; current post-promotion PRODUCT-A through PRODUCT-F and mixed-language rows are now customer/provider correlated in `tasks/evidence/P2-ACT-005-product-matrix-2026-08-14.md`.
- Meta policy: [WhatsApp Business Policy](https://whatsappbusiness.com/policy/) requires permission/opt-out handling and allows enforcement/restrictions; no “never banned” claim is valid.
- Provider evidence: [Meta webhook payload reference](https://www.postman.com/meta/whatsapp-business-platform/folder/tduohwq/webhook-payload-reference) distinguishes status callbacks; HTTP send success is not delivery proof.
- Security evidence: [OWASP prompt-injection prevention cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) supports trust separation, least privilege, monitoring, and testing; it does not support a perfect-prevention claim.

## Closure condition

P0-20 cannot close until the final P0-11..P0-20 scoreboard is reconciled and the matrix contains an evidence reference for each current-release claim. An open human action affecting a deferred feature does not silently become a current claim; a required current-release action keeps acceptance open.

## Final Prompt-2 reconciliation

- The final P0-11..P0-20 dispositions are recorded in `tasks/PROMPT-2-EXECUTION-PLAN.md` and `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`; legacy Prompt-1 issue snapshots are explicitly historical and no longer the current status authority.
- Current claims remain limited to a supervised single-business text pilot. Media, proactive campaigns/follow-ups, multi-tenant operation, million-user scale, enterprise readiness, and automatic failover remain excluded or deferred.
- Product source promotion is live and the seven-row post-promotion product/mixed-language matrix is `CUSTOMER_ACCEPTED`; `P2-ACT-005` is verified and closed for the current text pilot.
- Independent alerting/SLO ownership (`P2-ACT-002`), recovery backup/RPO/RTO ownership (`P2-ACT-003`), and installed n8n server-version verification (`P2-ACT-006`) remain open. Consent/legal decisions are future-only while proactive messaging is disabled; no business traffic/SLA action is required for the current pilot.
- Therefore the current release is not represented as unrestricted production accepted, and Prompt-2 acceptance remains `NOT_COMPLETE`.
