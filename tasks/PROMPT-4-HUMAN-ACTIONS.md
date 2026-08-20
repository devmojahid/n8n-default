# Prompt 4 Human Actions

One durable queue for P1-11 through P1-20. No secrets, raw phone numbers,
customer messages, media, or screenshots with PII belong here.

| Action ID | Issue/Wave | Status | Why agent cannot do it | Exact beginner steps | Secret/PII warning | Blocks | Proof required |
|---|---|---|---|---|---|---|---|
| P4-ACT-001 | P1-18/P1-11/P1-12/P1-13/P1-14/P1-19/P1-20 / P4-REPAIR-E | OWNER_APPROVED_EXACT_VERSION_FAMILY | The prior protected acceptance exposed a WAMID/trace coupling failure and a WA-03 customer/operator alert leak. Production is rolled back. A new inactive candidate family now has the systemic internal-trace, typed-error, and alert-isolation repair and must receive fresh exact approval before promotion. | Approve only this exact family: WA-03 `0Nzkbi3rTdU4Tr6W` version `09153e30-73fc-4e6f-8caf-a8858b084bad`, V2 `V2mTqvY6wx57jKMg` version `12c9511d-e8eb-46d2-974b-cf269b190ff7`, RF1 `RF1x7PyBvOOYTB6Z` version `abfbc908-3970-4802-87ee-6225b5e7d59d`, and canary `xwa1fKpl0oqvXOKL` version `efcb7de2-f295-449c-9a73-bd59fae1d87f`. Keep SUB-2 `4039e693-e3ee-434e-a840-6294eb139461` inactive. Do not open an acceptance window until the owner supplies exact version approval. | Prompt-4 bounded acceptance only; P1-21 remains outside this repair step | No raw tokens, credentials, customer messages, phone numbers, media, temporary URLs, WAMIDs, screenshots, or provider secrets. Do not expose the approved identity’s raw number. | Exact owner approval naming all four candidate/support versions, promotion order, rollback baselines, test identity, and a new bounded acceptance window; then version-bound RF1/V2 executions, provider/status correlation, customer-visible matrix, cleanup, and final inventory |
| P4-ACT-002 | P1-16 | DEFERRED_OWNER | Legal/business retention periods and host-level n8n execution/binary/database/backup retention require owner-controlled policy and hosting access | When the owner has the policy and host access, record the approved retention periods and verify the host settings/readback. Until then, keep application-controlled cleanup and synthetic dry-run evidence separate from host claims. | Do not export execution payloads, raw conversations, media, or backup secrets | Full privacy lifecycle claim only; current synthetic/application work continues | Approved policy plus redacted host configuration/readback and deletion/retention audit |
| P4-ACT-003 | P1-15 | DEFERRED_OWNER | Media activation and any malware-scanning architecture are outside the current release scope | Keep all media workflows inactive. Reopen only if the owner explicitly changes scope; then approve the architecture checkpoint, test identity, limits, cleanup, and rollback before any provider/customer media test. | Never share media URLs, temporary download URLs, customer media, or API credentials | Media production acceptance only; inactive hardening continues | Explicit scope change, architecture decision, inactive-state readback, and authorized staging/provider evidence |
| P4-ACT-004 | P1-17 | DEFERRED_OWNER | Full multi-tenant guarantees require a scope change and architecture decision; current release is intentionally single-business | Keep the declared single-business binding. Reopen only after a documented multi-business trigger or explicit owner decision. Do not infer multi-tenant readiness from a defensive scope key. | Do not add real business/customer identifiers to fixtures or evidence | Full multi-tenant claim only; current defensive checks continue | Approved architecture decision, migration/rollback plan, cross-business isolation runtime evidence |

There are no Prompt-3 actions duplicated here. P3-ACT-002 and P3-ACT-003
remain in `tasks/PROMPT-3-HUMAN-ACTIONS.md` as historical/current owner
deferrals and are not Prompt-4 blockers.

## P4-ACT-001 disposition — OWNER_APPROVED_EXACT_VERSION_FAMILY (in-session, 2026-08-17)

Owner supplied explicit version-bound approval in this session for the P4-REPAIR-E family: RF1 `RF1x7PyBvOOYTB6Z` = `abfbc908-3970-4802-87ee-6225b5e7d59d`, V2 `V2mTqvY6wx57jKMg` = `12c9511d-e8eb-46d2-974b-cf269b190ff7`, WA-03 support `0Nzkbi3rTdU4Tr6W` = `09153e30-73fc-4e6f-8caf-a8858b084bad`, canary `xwa1fKpl0oqvXOKL` = `efcb7de2-f295-449c-9a73-bd59fae1d87f`. SUB-2 `6Ge4MJ3DgB9xKEYo` = `4039e693-…` REMAINS INACTIVE/FORBIDDEN. Rollback baselines re-verified live (WA-01 `f63d7e34-…`, SUB-1 `60c0bc9d-…`, WA-03 `68bc2079-…`). APPROVED_TEST_IDENTITY resolved securely (raw number never emitted). NOTE: the prior live acceptance failure (executions 6731334/6731387, `P4_TURN_CONTEXT_INVALID_AT_WINNER`) was on the SUPERSEDED P4-REPAIR-D family (`b1b76232-…`), NOT the approved P4-REPAIR-E (`abfbc908-…`). Promotion + bounded acceptance authorized to proceed.

## Latest P4-ACT-001 disposition — NEW_VERSION_APPROVAL_REQUIRED

The owner authorization was valid for the exact frozen RF1/V2/canary versions,
but the acceptance execution found RF1 execution `6726623` losing required
config/scope/recipient/config-snapshot context after `💾 Acquire Customer
Lease` returned a replacement Data Table row. The final contract gate stopped
the path before V2/SUB-1. The exact rollback baselines are active again and
the candidate versions are inactive. No provider/customer acceptance evidence
was produced. Do not request a repeat of the same test; a corrected candidate
version must be created and approved first. P1-21 is not started.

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

## Candidate stabilization freeze — 2026-08-17

The old P4-ACT-001 authorization is recorded as
`SUPERSEDED_BY_NEW_RF1_CANDIDATE_VERSION`. The repaired inactive candidate
family is now frozen and must not be functionally edited under this action:

- RF1 / WA-01: `RF1x7PyBvOOYTB6Z` —
  `8d8da90b-b44a-46d4-b273-ee029509fae6`
- V2 / SUB-1: `V2mTqvY6wx57jKMg` —
  `73621ac7-d1c9-4d24-85b8-1066153fccd7` (unchanged)
- Prompt-4 canary: `xwa1fKpl0oqvXOKL` —
  `7cac3926-576b-49df-a74e-fcbbc143aea6` (rebound to the new RF1)
- SUB-2 media: `6Ge4MJ3DgB9xKEYo` —
  `4039e693-e3ee-434e-a840-6294eb139461` (inactive; not approved)

The candidate tests are verified at `OFFLINE_FIXTURE` and isolated inactive
n8n runtime layers. Production behavior is unchanged, no provider/customer
acceptance evidence exists, and the action remains
`READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`. The owner approval must explicitly
name the exact versions above; approval of a prior RF1 version does not cover
this family.

## Current P4-REPAIR-D approval packet — 2026-08-17

The previous candidate family is not reusable. Fresh readback and the
systemic context-continuity repair produce this exact inactive family:

- RF1 / WA-01 `RF1x7PyBvOOYTB6Z` —
  `b1b76232-b910-49d5-b057-b4522fba53dc`;
- V2 / SUB-1 `V2mTqvY6wx57jKMg` —
  `792caef6-f3a9-4391-9442-634a3f13895e`;
- Prompt-4 canary `xwa1fKpl0oqvXOKL` —
  `652d1333-d595-4f32-83b9-09ec259f1c35`;
- SUB-2 media `6Ge4MJ3DgB9xKEYo` —
  `4039e693-e3ee-434e-a840-6294eb139461`, inactive and not approved.

The candidate-only runtime evidence is `175/175`, `28/28`, and `20/20`
offline passes, plus the isolated real n8n replacement-row harness and the
final positive/negative canary. Production remains on RF1 baseline
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` and V2 baseline
`60c0bc9d-5e08-444a-b102-1b05abf6f185`. The fresh owner packet must approve
only the four exact candidate versions above, retain the approved test
identity placeholder, and keep media/proactive behavior disabled. No
provider/customer test or production promotion is authorized by this record.

## Program-level protected acceptance attempt — 2026-08-17

The current owner authorization exactly matched RF1 `b1b76232…`, V2
`792caef6…`, and canary `652d1333…`. Preflight passed, and the recorded UTC
window was `2026-08-17T02:50:49Z` through `2026-08-17T03:20:49Z`.

V2 was promoted and read back on the approved version. RF1 required a
controlled baseline deactivation to release the shared webhook path, then was
promoted and read back on the approved version. The canary’s corrected direct
webhook payload passed its positive continuity check and its invalid-trace
negative check; it was restored inactive. No post-promotion RF1 execution
arrived during the observation poll, so no customer/provider acceptance
evidence exists. The candidate RF1 and V2 were deactivated, the approved
baseline WA-01/SUB-1 versions were reactivated, and the final inventory was
21 total / 8 active / 13 inactive / 0 archived.

Current disposition: `P4-ACT-001 = READY_FOR_USER`; Prompt 4 acceptance remains
`NOT_COMPLETE`. The next action is one fresh bounded window in which the owner
sends the approved matrix; no candidate functional change is requested.

## Live acceptance failure and repaired candidate freeze — 2026-08-17

The protected window `2026-08-17T03:27:37Z`–`2026-08-17T03:57:37Z` was closed
after the first mandatory customer failure. RF1 executions `6731334` and
`6731387` failed at `🏁 Winner + Merge` because the trace validator rejected
valid trailing WAMID padding. WA-03 executions `6731343` and `6731389` show
the separate global error route: the first alert was dispatched/read to the
colliding approved test identity, and the duplicate was later suppressed.

The failed candidates were rolled back immediately. The new inactive family
is recorded in `tasks/evidence/PROMPT-4-LIVE-ACCEPTANCE-FAILURE-2026-08-17.md`.
It has passed `176/176`, `31/31`, `21/21`, isolated failure-surface runtime
checks, and the rebased canary positive/negative checks. No new production
promotion or provider/customer test was performed. Fresh exact P4-ACT-001
approval is required for the new RF1/V2/WA-03/canary versions; the action
remains `READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`.

## P4-REPAIR-E promotion + canary (steps 1–7) — 2026-08-17T15:13–15:21Z

Owner in-session approval (line 17–19) executed. Dependency-safe promotion order
WA-03 support → SUB-1 → WA-01. Tool semantics note: `update_partial_workflow`
activate/deactivate ops act on the TOP-LEVEL id, not a per-op id; each workflow
got its own call.

- WA-03 support `0Nzkbi3rTdU4Tr6W` activated; `activeVersionId=09153e30-73fc-4e6f-8caf-a8858b084bad` ✓
- SUB-1 `V2mTqvY6wx57jKMg` activated; `activeVersionId=12c9511d-e8eb-46d2-974b-cf269b190ff7` ✓
- WA-01 swap: prod `xMlUjN9d6G1YGAuj` deactivated (confirmed inactive) → RF1 `RF1x7PyBvOOYTB6Z` activated; `activeVersionId=abfbc908-3970-4802-87ee-6225b5e7d59d` ✓
- RF1 webhook `whatsapp-inbound` / `4ac09f1e-…` now owned by RF1 (prod WA-01 released it). Meta Webhook `N3Yfiqgo6ZvjpS3A` is verify-only (no event forwarding).
- Rollback baselines left ACTIVE by design: WA-01 `xMlUjN9d6G1YGAuj`=`f63d7e34-…`, SUB-1 `UauPWBGKfCHRD2SH`=`60c0bc9d-…`, WA-03 `Mpjm0J2RnXZV1azn`=`68bc2079-…` (RF1 does not reference them).
- Config gate: `wa_config_cache.__config_snapshot` present & valid (`schema=wa_config_snapshot`, `schema_version=1`, `config_version=cfg-msxdqhfg-39fa744d`, `ACTIVE_SNAPSHOT`, synced 15:19Z). RF1 will process messages.
- Canary `xwa1fKpl0oqvXOKL` (`efcb7de2-…`): activated, triggered via synthetic `turn_context` → `ok=true`, `failures=[]`, all 12 contract fields valid, candidate_versions match approved UUIDs; restored INACTIVE. No provider/customer side effects.

Pending: Step 8 customer acceptance matrix requires the APPROVED_TEST_IDENTITY to originate 8 WhatsApp messages to the bot (agent cannot sign the inbound webhook or send as customer). Owner to send during a 30-min window; agent monitors `n8n_executions`. Then steps 9–14 (correlation, cleanup, final readback, durable update, git commit, P1-21).

## Customer matrix diagnosis + ROLLBACK — 2026-08-17T21:53–22:00 BDT (15:53–16:00Z)

Owner sent 7 matrix messages from the approved test identity. Agent read runtime evidence (no code changes).

- RF1 ran 7× in window: `6758818`(err), `6758872`(ok), `6758920`(ok), `6759037`(err), `6759055`(ok), `6759061`(ok), `6759071`(ok).
- SUB-1/V2 executions = **0**. Candidate WA-03 fired 2× (`6758826`, `6759040`) as error route.
- No provider message id, no customer delivery for any turn.

TWO independent root causes (both block customer replies):

(a) CANDIDATE CODE DEFECT — node "🧾 Restore Turn Context After Lease" throws
`ReferenceError: contextContractVersion is not defined` (line 41) on a fresh inbound
lease. Crashed `6758818` ("Hi") and `6759037`. This is a real bug in RF1 `abfbc908…`.

(b) TEST-IDENTITY / OPERATOR COLLISION — the matrix was sent from the OPERATOR's own
WhatsApp number. Inbound `wa_id` == config `adminWaId`, so RF1's owner/operator guard
(pause-on-owner-reply / ownership veto) suppresses the customer send branch for ALL turns;
SUB-1 never invoked even on the 5 "ok" runs. Customer-facing behavior cannot be tested from
the operator number. NOT a language failure (language_mode=UNKNOWN seen but not the cause).

WINDOW: declared open ~15:21Z after canary (15:20:48Z); 30-min bound → close ~15:51Z.
Matrix at 15:53–16:00Z is OUTSIDE the declared window (also true procedurally).

ROLLBACK PERFORMED: RF1/V2/candidate-WA-03 deactivated; prod WA-01/SUB-1/WA-03 reactivated.
Final state: prod WA-01 `xMlUjN9d6G1YGAuj` ACTIVE (owns webhook), prod SUB-1
`UauPWBGKfCHRD2SH` ACTIVE, prod WA-03 `Mpjm0J2RnXZV1azn` ACTIVE; candidates/canary/SUB-2
INACTIVE. No duplicate active gateway/sender.

PROMPT_4_ACCEPTANCE = NOT_COMPLETE (mandatory production failure; rolled back).
ACCEPTANCE_WINDOW_EXPIRED_BEFORE_MATRIX = also true.
P1-21 = NOT STARTED. No candidate code created/modified. No git push.

Next (owner decision, not agent): (1) fix code defect (a) in a new candidate version;
(2) use a SEPARATE non-operator customer test number for the matrix (not adminWaId);
(3) open a synchronized window with exact recorded start/end before re-running.

## P4-REPAIR-F — final pre-acceptance repair (2026-08-17T16:30Z)

Owner task: **do NOT promote production**. Repair the RF1 runtime defect class and harden the
acceptance preflight, then STOP for fresh owner approval + a non-operator customer identity + a
synchronized window.

### Root causes (reconstructed from executions 6758818 / 6759037 + code read)
- **A — CODE DEFECT (class, not one node).** RF1 `assertContext()` referenced the bare
  `contextContractVersion` identifier, which is block-scoped inside the sibling `makeContext()`.
  At runtime `assertContext` runs in a scope where that identifier is undefined →
  `ReferenceError: contextContractVersion is not defined` (the line `const contextContractValid =
  contextContractVersion === 'P4-TURN-CONTEXT-1' ...`). This existed in **three** RF1 Code nodes:
  `🧾 Restore Turn Context After Lease` (`p4ctx-lease-20260817`),
  `🧾 Restore Turn Context After State Recheck` (`p4ctx-state-20260817`),
  `🧾 Final Ownership Veto` (`p3owner-0002`). V2 `🧮 Prepare Send` is clean (declares it locally).
  Independent-challenger falsified the "single node" assumption; all three were fixed.
- **B — TEST-IDENTITY / OPERATOR COLLISION.** The owner-sent matrix used the operator's own
  WhatsApp number (`wa_id == config adminWaId`). RF1's owner/operator guard (pause-on-owner-reply /
  ownership veto) suppressed the customer send for every turn; SUB-1 never invoked. NOT a language
  failure. The guard is correct and must NOT be weakened. Fix = acceptance preflight + a separate
  non-operator customer test number.
- **C — WINDOW NOT DURABLY TIMESTAMPED.** The prior 30-min window was not persisted before
  promotion; the matrix arrived after the derived end. Fix = durable window contract (persist
  `window_start_utc`/`window_end_utc` before promotion; reject `OUT_OF_WINDOW`).

### Fix applied (candidate-only; INACTIVE)
All three RF1 guard nodes patched via `patchNodeField`: bare `contextContractVersion ===
'P4-TURN-CONTEXT-1'` → `ctx.context_contract_version === 'P4-TURN-CONTEXT-1'` (the canonical value
`makeContext` already returns on `ctx`). One-line, scope-correct, contract-preserving.

- RF1 `RF1x7PyBvOOYTB6Z` draft **version 54 (version id 854, 2026-08-17T16:30:20Z)**, unpublished,
  INACTIVE. This supersedes the approved `abfbc908-…` candidate for any future promotion.
- V2 `V2mTqvY6wx57jKMg`, WA-03 support `0Nzkbi3rTdU4Tr6W`, canary `xwa1fKpl0oqvXOKL` unchanged
  (rolled back to inactive; re-approve the same versions with the new RF1 v54).
- SUB-2 `6Ge4MJ3DgB9xKEYo` remains INACTIVE/FORBIDDEN.

### Verification (candidate-only)
- `n8n_validate_workflow` (runtime profile): **valid**, 0 errors, 0 invalid connections, 256
  expressions validated.
- Runtime fixture `real-workflows/whatsapp-ai-agent/scripts/prompt4-context-contract-runtime.mjs`:
  **4/4 PASS** (A valid turn no longer throws; B/C/D reject wrong/missing/legacy-unpinned context).
  This executes the EXACT `makeContext`+`assertContext` logic — the gap the offline suites missed.
- Production unchanged: prod WA-01 `xMlUjN9d6G1YGAuj`, SUB-1 `UauPWBGKfCHRD2SH`, WA-03
  `Mpjm0J2RnXZV1azn` remain ACTIVE; candidates/canary/SUB-2 INACTIVE. No promotion, no provider/
  customer action.

### Hardened acceptance preflight (durable tooling)
- `real-workflows/whatsapp-ai-agent/scripts/prompt4-acceptance-preflight.mjs`: Boolean-only gate.
  Reads `ADMIN_WA_ID` / `CUSTOMER_TEST_WA_ID` / `WINDOW_START_UTC` / `WINDOW_END_UTC` from the
  environment and prints ONLY `{"pass", "reason", "identity":"redacted", "window":"redacted"}`. It
  never prints the raw wa_id values or any token. Fails closed on
  `CUSTOMER_TEST_IDENTITY_INVALID_OPERATOR_COLLISION`, `CUSTOMER_TEST_IDENTITY_MISSING`, or
  `ACCEPTANCE_WINDOW_*`. Run this BEFORE `accept-prompt-4` / promotion.
- Durable window contract: record `window_start_utc`/`window_end_utc` (ISO) in this file BEFORE
  promotion; any matrix outside the window is `OUT_OF_WINDOW` and must not be used as evidence.

### Status
- `P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL` (must name RF1 v54 / id 854 + unchanged
  V2/WA-03/canary; non-operator customer identity; synchronized window).
- `PROMPT_4_ACCEPTANCE = NOT_COMPLETE`. `P1-21 = NOT STARTED`. No git push.

### Required owner input before any future promotion
1. A SEPARATE non-operator customer test WhatsApp number (not `adminWaId`) — the operator number
   cannot test customer-facing behavior.
2. Confirm the two identities are distinct (the preflight script enforces this).
3. Open a synchronized window with exact recorded `window_start_utc`/`window_end_utc`.
4. Fresh exact P4-ACT-001 approval naming RF1 draft v54 (id 854).

## Fresh Codex recovery — 2026-08-20

Read-only Wave 1 and Wave 2 reconciliation found the active rollback family unchanged and all
Prompt-4 candidates inactive. The current RF1 draft is `356f315b-90af-4898-b755-70fc604af126`;
history entry 854/revision 54 contains the immutable base-plus-three-patch representation of the
repair. The inactive canary was minimally rebound to that RF1 draft and now has version
`0c9fdf96-454c-4bf2-802d-fd04895168c8` (history 855/revision 60). Production was not changed.

The previous exact approval is invalidated by the canary-family change. Acceptance remains blocked
until the owner supplies all of the following once, through the approved secure path:

- `HUMAN_ACTION_REQUIRED_NON_OPERATOR_TEST_IDENTITY`: a distinct customer test WhatsApp identity,
  not the configured admin/operator identity. Do not place the raw number in Git, Markdown, logs, or chat.
- Fresh exact P4-ACT-001 approval naming RF1 draft `356f…` plus history representation 854, V2
  `12c…`, WA-03 `091…`, and canary `0c9f…`; keep SUB-2 `4039…` inactive.
- One durable 30-minute acceptance window persisted before any production-changing operation.

Current safe state: active rollback baseline unchanged; candidates and canary inactive; media and
proactive messaging inactive/out of scope; no provider/customer acceptance claimed; P1-21 not started.

## Current owner action — non-operator identity gate — 2026-08-20T09:47:35Z

`HUMAN_ACTION_REQUIRED_NON_OPERATOR_TEST_IDENTITY`

The Aug-20 signed inbound evidence is real, but every observed sender matched
the configured admin/operator identity. That identity is intentionally blocked
by the owner guard and cannot serve as the Prompt-4 customer acceptance
identity. The current protected preflight also has no `CUSTOMER_TEST_WA_ID`
or durable acceptance window.

Owner action, once only:

1. Configure one distinct non-operator customer test identity through the
   approved secure runtime/env mechanism consumed by
   `prompt4-acceptance-preflight.mjs`.
2. Do not paste the raw number into chat, Git, Markdown, screenshots, or logs.

After that secure configuration is present, Codex will re-run the Boolean-only
identity gate, persist one exact 30-minute window, and continue the already
approved current family if every other gate still matches. No customer matrix
should be sent until Codex explicitly opens that window.

## Current superseding gate — 2026-08-20T10:26:31Z

`P4-ACT-001_NEW_EXACT_VERSION_APPROVAL_AND_NON_OPERATOR_IDENTITY`

The earlier approval is no longer valid because the inactive functional candidate family changed.
Before any protected acceptance attempt, approve this exact inactive family through the owner’s
normal control path:

- RF1 / WA-01: `3b549fa3-5003-41d8-ab33-ea8cf3122edb`, history 858/revision 56;
- V2 / SUB-1: `0eacfedb-9a74-475c-b4af-d8eb392c77fb`, history 862/revision 45;
- WA-03 support: `09153e30-73fc-4e6f-8caf-a8858b084bad`;
- canary: `b84bfe9d-44f8-4fd6-b115-97a10d5439d9`, history 863/revision 63, bound to those exact
  versions;
- SUB-2 media: `4039e693-e3ee-434e-a840-6294eb139461`, must remain inactive.

The owner must also configure one distinct non-operator customer test identity through the secure
runtime/env mechanism. Do not share the raw number in chat, Git, Markdown, screenshots, or logs.
Do not open an acceptance window or send the matrix until the Boolean preflight passes. P1-21 is not
part of this action.
