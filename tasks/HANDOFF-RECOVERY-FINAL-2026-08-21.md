# Handoff Recovery Final — 2026-08-21

CURRENT_RUN_ID=1e7f65b8-2a60-40e7-8749-343ec7632900
CURRENT_START_UTC=2026-08-21
PUSH_PERFORMED=NO

## Scope

This ledger covers only the handoff notification, truthful customer acknowledgement,
pending-versus-human ownership state, and customer conversation recovery defects. Media,
proactive messaging, language detection, product source, HMAC, trace/provider-ID contracts,
credentials, and unrelated workflows are out of scope.

## Starting runtime versions

| Role | Current candidate | Verified rollback |
|---|---|---|
| RF1 gateway | `RF1x7PyBvOOYTB6Z` / repaired draft `5f5c4233-a965-4c94-b831-bda50634614a` | `xMlUjN9d6G1YGAuj` / `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` |
| V2 sender | `V2mTqvY6wx57jKMg` / `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | `UauPWBGKfCHRD2SH` / `60c0bc9d-5e08-444a-b102-1b05abf6f185` |
| WA-03 | `0Nzkbi3rTdU4Tr6W` / `09153e30-73fc-4e6f-8caf-a8858b084bad` | `Mpjm0J2RnXZV1azn` / `68bc2079-0702-493c-95c4-476961998fa6` |
| Canary | `xwa1fKpl0oqvXOKL` / draft `a1a64e86-42c8-418a-b547-6de62e2d5ede`; inactive after proof | n/a |
| Media SUB-2 | inactive | n/a |

## Known-good reference

Historical executions `6655410`, `6655416`, `6655420`, `6655421`, `6655424`,
`6655425`, and `6655426` are no longer retained by live n8n. Repository evidence
records the former contract as separate customer and operator sends, provider/status
correlation, one queued case, and no active customer pause after notification.

## Proven root-cause matrix

| Symptom | Proven cause | Affected node/state | Minimal fix | Required proof |
|---|---|---|---|---|
| Operator is not reliably notified | Runtime destination is read from `wa_config_cache → __config_snapshot → domains.config.adminWaId`; it is unverified and collides with the acceptance customer, so RF1 skips `📣 Alert Admin` before V2 | `🧾 Extract & Clean` → `📣 Admin Configured?` | Preserve fail-closed collision/verification guard; distinguish collision, unverified destination, and provider failure; use one canonical verified destination | Distinct verified synthetic operator reaches V2/admin provider boundary; collision and unverified cases suppress safely |
| Customer is told the team was notified before an operator send is proven | `🧾 Restore Handoff Context` always emits the “sent to our team” acknowledgement before the separate alert branch executes | `🧾 Restore Handoff Context` and handoff acknowledgement surface | Use truthful neutral/failure wording unless provider submission is proven; never expose internal telemetry | Unverified, collision, and provider-failure fixtures produce no false notification claim |
| Unknown-product confirmation deadlocks later AI replies | `🛑 Flag Handoff` writes `pause_reason=handoff`; RF1 derives `handoff_active=true` from that reason even with an epoch pause; V2 then blocks ordinary customer sends | `🛑 Flag Handoff`, RF1 derived state, V2 `🧮 Prepare Send` | Keep queued confirmation separate from human ownership; do not set a customer AI veto for a notification-only case; preserve veto for approved human-active states | Unknown product → queued case + AI remains available; assigned/acknowledged human state → V2 blocks |
| Terminal handoff metadata can be reopened inconsistently | Existing handoff upsert reuses active queued rows and can retain old terminal metadata; resolve/resume updates handoff data without reliably clearing `wa_state` pause fields | `🧾 Prepare Handoff Case`, admin handoff lifecycle, `wa_state` | Make the smallest idempotent state transition consistent with existing schema; clear only matching customer pause on approved resume/resolve; do not invent expiry policy | repeated reconciliation idempotent; customer isolation; resolve/resume releases AI |
| Normal business handoff is confused with system failure | No WA-03 execution occurred for the live unknown-product case; business alert branch is distinct from error workflow | RF1 business branch vs WA-03 | Keep normal handoff out of WA-03 | unknown/human request does not invoke WA-03; typed system failure still does |

## Evidence captured

- Unknown-product RF1: `6961144`; customer acknowledgement V2: `6961153`.
- Later customer turn RF1: `6961179`; V2 ownership block: `6961186`.
- Current handoff row: redacted acceptance-customer fingerprint, `QUEUED`, alert suppressed by collision, no human assignment.
- Current operator destination: canonical config source above; collision with acceptance customer proven using redacted fingerprints only.
- Customer acknowledgement provider result was accepted; current operator alert was not attempted.
- Historical operator message IDs and current customer/provider IDs are not stored here; only sanitized fingerprints may be added below.

## Checklist

- [x] Four read-only investigations completed.
- [x] Current runtime graph and relevant RF1 handoff nodes inspected.
- [x] Root-cause matrix written before mutation.
- [x] Roll back active candidate to verified baseline before editing.
- [x] Apply one inactive handoff/operator lifecycle repair.
- [x] Validate and re-read affected workflows.
- [x] Run focused handoff tests without raw identities or real provider sends.
- [x] Run current protected regression suites.
- [x] Run side-effect-free runtime/canary proof.
- [x] Freeze one repaired candidate family and record exact versions.
- [x] Reconcile current handoff/evidence/state/release records.
- [ ] Perform final live acceptance only after a distinct verified operator destination exists.

## Files changed

- `tasks/HANDOFF-RECOVERY-FINAL-2026-08-21.md`
- `real-workflows/whatsapp-ai-agent/scripts/prompt4-candidate-stabilization.mjs`
- `real-workflows/whatsapp-ai-agent/scripts/test-handoff-recovery-final.mjs`
- `tasks/AUTOMATION-BUILD-READY-HANDOFF.md`
- `tasks/evidence/AUTOMATION-BUILD-READY-RECOVERY-2026-08-20.md`
- `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`
- `release-manifest.json`
- `real-workflows/whatsapp-ai-agent/TEST-PLAN.md`
- `real-workflows/whatsapp-ai-agent/CHANGELOG.md`

## Workflows changed

- RF1 candidate `RF1x7PyBvOOYTB6Z`: handoff state/ack/operator outcome repair; inactive.
- Canary `xwa1fKpl0oqvXOKL`: binding updated to repaired RF1 draft; inactive.
- V2 and WA-03 candidate logic unchanged.

## Test results

Focused handoff contract: `26/26` PASS.
Candidate stabilization: `31/31` PASS.
Protected suites: `176/176`, `21/21`, `4/4`, `31/31`, `35/35`, and `11/11` PASS.
The current protected behavior remains a gate: language fidelity, product price/stock,
injection grounding, context/trace continuity, telemetry isolation, rollback, canary,
and provider/status correlation.

The systemic suite passed on the canonical direct rerun (`31/31`). A separate
200-iteration diagnostic exposed a pre-existing nondeterministic fixture in its
random trace generator (11 false-negative runs caused by the existing
phone-like-digit rejection). No trace/provider workflow or contract was changed
because that is outside this handoff repair scope; this is recorded as a
pre-existing test-harness risk rather than claimed fixed.

Runtime canary: positive binding/context case PASS; malformed trace, provider-ID substitution,
and wrong-binding cases rejected; all cases reported no provider side effect, customer state
mutation, handoff creation, cap consumption, or production change. Canary restored inactive.

n8n-local candidate validation after the repair: RF1, V2, WA-03, and canary all
valid; zero errors and zero warnings; no invalid connections.

## Rollback state

ROLLBACK_USED=YES
ROLLBACK_VERIFIED=YES
ROLLBACK_READBACK=WA-01 f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e; SUB-1 60c0bc9d-5e08-444a-b102-1b05abf6f185; WA-03 68bc2079-0702-493c-95c4-476961998fa6
ROLLBACK_SAFETY=Candidate gateway/sender/support inactive; rollback gateway/sender/support active; canary and media inactive; proactive unchanged/disabled.

## Final acceptance state

FINAL_ACCEPTANCE_STATE=BLOCKED_UNTIL_DISTINCT_VERIFIED_OPERATOR_DESTINATION
READY_FOR_NEW_WORKFLOW_BUILDING=NO

EXTERNAL_GATE=The live canonical operator destination currently collides with the acceptance customer and has no independent verification flag. Collision suppression is correct; no safe provider proof can be performed until the merchant config contains one distinct verified operator destination.

## Local commits

Bounded local commit: `fix(wa): repair handoff notification and ownership
recovery` (final hash is the repository `HEAD` at handoff). Git push is not
authorized and was not performed.

## Final bounded-session decision

`FINAL_VERDICT=` `HANDOFF_RECOVERY_NOT_ACCEPTED`
`FIRST_FAILED_TEST=` `LIVE_OPERATOR_DESTINATION_PRECHECK`
`FIRST_FAILED_BOUNDARY=` `RF1 Extract & Clean → 📣 Admin Configured?`
`PROVEN_ROOT_CAUSE=` `Canonical runtime adminWaId is unverified and collides with the acceptance customer; the fail-closed guard correctly suppresses the operator alert.`
`WHAT_WAS_FIXED=` `Notification-only handoff no longer pauses AI, customer acknowledgement is truthful, handoff outcomes are explicit, and admin ownership transitions synchronize the existing state model.`
`WHAT_REMAINS=` `One distinct verified operator destination and one bounded live customer/operator acceptance.`
`ROLLBACK_VERIFIED=` `YES`
`EXTERNAL_ACTION_REQUIRED=` `Configure one distinct verified operator destination in the canonical merchant configuration and propagate the existing verification flag.`
`NEXT_SINGLE_ACTION=` `After that owner-controlled configuration change, rerun one final bounded acceptance; do not change workflow logic first.`
`PUSH_PERFORMED=` `NO`
