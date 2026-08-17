# Prompt 4 Human Actions

One durable queue for P1-11 through P1-20. No secrets, raw phone numbers,
customer messages, media, or screenshots with PII belong here.

| Action ID | Issue/Wave | Status | Why agent cannot do it | Exact beginner steps | Secret/PII warning | Blocks | Proof required |
|---|---|---|---|---|---|---|---|
| P4-ACT-001 | P1-18/P1-11/P1-12/P1-13/P1-14/P1-19/P1-20 | READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL | Candidate stabilization is verified for the three observed regressions, but the prior authorization is superseded because RF1 changed. Production remains on the accepted rollback baseline; no promotion or provider/customer test is authorized under this row yet. | Review the exact frozen candidate family below. If acceptable, approve only these exact inactive drafts for the protected Prompt-4 acceptance procedure: RF1 `8d8da90b-b44a-46d4-b273-ee029509fae6`, V2 `73621ac7-d1c9-4d24-85b8-1066153fccd7`, canary `7cac3926-576b-49df-a74e-fcbbc143aea6`; keep SUB-2 `4039e693-e3ee-434e-a840-6294eb139461` inactive. Confirm the existing `APPROVED_TEST_IDENTITY` without writing its number anywhere, and define the protected test window only if promotion is intended. | Never paste tokens, credentials, customer text, phone numbers, media, temporary URLs, or provider secrets into the acceptance record. Do not include the approved test identity’s raw number. | Bounded Prompt-4 production acceptance only; P4-ACT-002/003/004 remain deferred | Fresh exact approval naming all candidate versions, approved test identity placeholder, test window, rollback baselines, rollout boundary, kill-switch procedure, provider/status fields, and explicit media/proactive/P1-21 exclusions |
| P4-ACT-002 | P1-16 | DEFERRED_OWNER | Legal/business retention periods and host-level n8n execution/binary/database/backup retention require owner-controlled policy and hosting access | When the owner has the policy and host access, record the approved retention periods and verify the host settings/readback. Until then, keep application-controlled cleanup and synthetic dry-run evidence separate from host claims. | Do not export execution payloads, raw conversations, media, or backup secrets | Full privacy lifecycle claim only; current synthetic/application work continues | Approved policy plus redacted host configuration/readback and deletion/retention audit |
| P4-ACT-003 | P1-15 | DEFERRED_OWNER | Media activation and any malware-scanning architecture are outside the current release scope | Keep all media workflows inactive. Reopen only if the owner explicitly changes scope; then approve the architecture checkpoint, test identity, limits, cleanup, and rollback before any provider/customer media test. | Never share media URLs, temporary download URLs, customer media, or API credentials | Media production acceptance only; inactive hardening continues | Explicit scope change, architecture decision, inactive-state readback, and authorized staging/provider evidence |
| P4-ACT-004 | P1-17 | DEFERRED_OWNER | Full multi-tenant guarantees require a scope change and architecture decision; current release is intentionally single-business | Keep the declared single-business binding. Reopen only after a documented multi-business trigger or explicit owner decision. Do not infer multi-tenant readiness from a defensive scope key. | Do not add real business/customer identifiers to fixtures or evidence | Full multi-tenant claim only; current defensive checks continue | Approved architecture decision, migration/rollback plan, cross-business isolation runtime evidence |

There are no Prompt-3 actions duplicated here. P3-ACT-002 and P3-ACT-003
remain in `tasks/PROMPT-3-HUMAN-ACTIONS.md` as historical/current owner
deferrals and are not Prompt-4 blockers.

## Latest P4-ACT-001 disposition — NEW_VERSION_APPROVAL_REQUIRED

The owner authorization was valid for the exact frozen RF1/V2/canary versions,
but the acceptance execution found RF1 execution `6715482` losing `trace_id`
after the buffer/Data Table write and `Winner + Merge` boundary. The exact
rollback baselines are active again and the candidate versions are inactive.
No provider/customer acceptance evidence was produced. Do not request a repeat
of the same test; a corrected candidate version must be created and approved
first. P1-21 is not started.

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
