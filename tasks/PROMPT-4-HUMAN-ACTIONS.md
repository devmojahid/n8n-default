# Prompt 4 Human Actions

One durable queue for P1-11 through P1-20. No secrets, raw phone numbers,
customer messages, media, or screenshots with PII belong here.

| Action ID | Issue/Wave | Status | Why agent cannot do it | Exact beginner steps | Secret/PII warning | Blocks | Proof required |
|---|---|---|---|---|---|---|---|
| P4-ACT-001 | P1-18/P1-11/P1-12/P1-13/P1-14/P1-19/P1-20 / P4-REPAIR-E | READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL | The prior protected acceptance exposed a WAMID/trace coupling failure and a WA-03 customer/operator alert leak. Production is rolled back. A new inactive candidate family now has the systemic internal-trace, typed-error, and alert-isolation repair and must receive fresh exact approval before promotion. | Approve only this exact family: WA-03 `0Nzkbi3rTdU4Tr6W` version `09153e30-73fc-4e6f-8caf-a8858b084bad`, V2 `V2mTqvY6wx57jKMg` version `12c9511d-e8eb-46d2-974b-cf269b190ff7`, RF1 `RF1x7PyBvOOYTB6Z` version `abfbc908-3970-4802-87ee-6225b5e7d59d`, and canary `xwa1fKpl0oqvXOKL` version `efcb7de2-f295-449c-9a73-bd59fae1d87f`. Keep SUB-2 `4039e693-e3ee-434e-a840-6294eb139461` inactive. Do not open an acceptance window until the owner supplies exact version approval. | Prompt-4 bounded acceptance only; P1-21 remains outside this repair step | No raw tokens, credentials, customer messages, phone numbers, media, temporary URLs, WAMIDs, screenshots, or provider secrets. Do not expose the approved identity’s raw number. | Exact owner approval naming all four candidate/support versions, promotion order, rollback baselines, test identity, and a new bounded acceptance window; then version-bound RF1/V2 executions, provider/status correlation, customer-visible matrix, cleanup, and final inventory |
| P4-ACT-002 | P1-16 | DEFERRED_OWNER | Legal/business retention periods and host-level n8n execution/binary/database/backup retention require owner-controlled policy and hosting access | When the owner has the policy and host access, record the approved retention periods and verify the host settings/readback. Until then, keep application-controlled cleanup and synthetic dry-run evidence separate from host claims. | Do not export execution payloads, raw conversations, media, or backup secrets | Full privacy lifecycle claim only; current synthetic/application work continues | Approved policy plus redacted host configuration/readback and deletion/retention audit |
| P4-ACT-003 | P1-15 | DEFERRED_OWNER | Media activation and any malware-scanning architecture are outside the current release scope | Keep all media workflows inactive. Reopen only if the owner explicitly changes scope; then approve the architecture checkpoint, test identity, limits, cleanup, and rollback before any provider/customer media test. | Never share media URLs, temporary download URLs, customer media, or API credentials | Media production acceptance only; inactive hardening continues | Explicit scope change, architecture decision, inactive-state readback, and authorized staging/provider evidence |
| P4-ACT-004 | P1-17 | DEFERRED_OWNER | Full multi-tenant guarantees require a scope change and architecture decision; current release is intentionally single-business | Keep the declared single-business binding. Reopen only after a documented multi-business trigger or explicit owner decision. Do not infer multi-tenant readiness from a defensive scope key. | Do not add real business/customer identifiers to fixtures or evidence | Full multi-tenant claim only; current defensive checks continue | Approved architecture decision, migration/rollback plan, cross-business isolation runtime evidence |

There are no Prompt-3 actions duplicated here. P3-ACT-002 and P3-ACT-003
remain in `tasks/PROMPT-3-HUMAN-ACTIONS.md` as historical/current owner
deferrals and are not Prompt-4 blockers.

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
