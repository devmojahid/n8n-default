# P0-20 Current Release Claims Evidence — 2026-08-14

Status: `BLOCKED_LIVE`; Prompt-2 execution processed P0-11 through P0-20, and current-release acceptance is blocked by fresh P0-18 live parity drift. Owner-deferred infrastructure items are not current-session actions.

## Current claim lock

The current truthful classification is **Supervised small-business text pilot — not yet accepted as an unrestricted production guarantee**. The current README lead claim was corrected from “text + image + voice”, “100% configurable”, and active follow-ups to the narrower single-business text-pilot boundary. The original initial plan and historical audit documents were not rewritten; they remain target vision or historical evidence.

The full matrix is `tasks/CURRENT-RELEASE-CAPABILITY-MATRIX.md`. It separates runtime proof from customer-visible acceptance and marks media, proactive messaging, multi-tenant, million-user scale, enterprise readiness, and automatic failover as deferred or unproven.

## Scan result

Current operator/customer/release wording was searched for unsupported claims including perfect reliability, no bans, guaranteed delivery, millions of users, enterprise readiness, complete automation, active media, full multi-tenancy, and human indistinguishability. Historical plans, old exports, and audit quotations were excluded from rewriting; their intent is explicitly preserved. The current README now links the matrix and states the boundary.

## Evidence dependencies

- Historical current `n8n-local` inventory was 17 workflows, 7 active, 10 inactive; the fresh read is 17 workflows, 8 active, 9 inactive. Phase-3 media candidates remain inactive, but TEST-P1K is unexpectedly active; see P0-18 drift evidence.
- Current cache: `Mira`, `botOn=true`, `followupsOn=false`, promoted `__products` snapshot present; no customer content is copied here.
- Product source: source-to-cache promotion is proven; current post-promotion PRODUCT-A through PRODUCT-F and mixed-language rows are now customer/provider correlated in `tasks/evidence/P2-ACT-005-product-matrix-2026-08-14.md`.
- Meta policy: [WhatsApp Business Policy](https://whatsappbusiness.com/policy/) requires permission/opt-out handling and allows enforcement/restrictions; no “never banned” claim is valid.
- Provider evidence: [Meta webhook payload reference](https://www.postman.com/meta/whatsapp-business-platform/folder/tduohwq/webhook-payload-reference) distinguishes status callbacks; HTTP send success is not delivery proof.
- Security evidence: [OWASP prompt-injection prevention cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) supports trust separation, least privilege, monitoring, and testing; it does not support a perfect-prevention claim.

## Closure condition

P0-20 cannot close until the final P0-11..P0-20 scoreboard is reconciled and the matrix contains an evidence reference for each current-release claim. An open human action affecting a deferred feature does not silently become a current claim; a required current-release action keeps acceptance open.

## Final Prompt-2 reconciliation

## 2026-08-15 current-pilot scope freeze and live parity challenge

The owner-defined current claim remains Supervised small-business text pilot.
Monitoring, full infrastructure recovery/RPO/RTO, and host-level
server-version verification are explicitly deferred future hardening, not
current-session blockers. Fresh read-only n8n-local parity nevertheless found
unapproved live WA-04 and TEST-P1K state/version pointers. P0-18 and P0-20
are therefore BLOCKED_LIVE under P2-ACT-007 until that identity drift is
reconciled. No broader claim is made.

- The final P0-11..P0-20 dispositions are recorded in `tasks/PROMPT-2-EXECUTION-PLAN.md` and `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`; legacy Prompt-1 issue snapshots are explicitly historical and no longer the current status authority.
- Current claims remain limited to a supervised single-business text pilot. Media, proactive campaigns/follow-ups, multi-tenant operation, million-user scale, enterprise readiness, and automatic failover remain excluded or deferred.
- Product source promotion is live and the seven-row post-promotion product/mixed-language matrix is `CUSTOMER_ACCEPTED`; `P2-ACT-005` is verified and closed for the current text pilot.
- Independent alerting/SLO ownership (`P2-ACT-002`), recovery backup/RPO/RTO ownership (`P2-ACT-003`), and installed n8n server-version verification (`P2-ACT-006`) are deferred until owner-controlled VPS/hosting access; they are not verified and are not current-session actions. Consent/legal decisions are future-only while proactive messaging is disabled; no business traffic/SLA action is required for the current pilot.
- Therefore the current release is not represented as unrestricted production accepted, and Prompt-2 acceptance remains `NOT_COMPLETE`.

## Current closure reconciliation — 2026-08-15

The prior blocked claim snapshot is preserved. P2-ACT-007 has now reconciled
the live identity lock: WA-04 `92594fa5…` is the approved product-source
state, the stale `d444b20b…` pointer is retained as history, and the known
TEST-P1K test harness is inactive. Current claims are therefore accepted only
as a **bounded supervised small-business text pilot**. P0-20 is `CLOSED` for
that current scope; it does not claim unrestricted production, media,
proactive campaigns, multi-tenancy, enterprise readiness, arbitrary scale,
independent monitoring, full disaster recovery, or automatic failover. See
`tasks/evidence/P2-ACT-007-LIVE-DRIFT-RECONCILIATION-2026-08-15.md` and the
fresh parity record.
