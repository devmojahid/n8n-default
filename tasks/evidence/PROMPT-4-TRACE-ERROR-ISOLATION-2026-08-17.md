# Prompt 4 — P4-REPAIR-E pre-change and candidate evidence

## Scope

`P4-REPAIR-E = TRACE_ID_PROVIDER_DECOUPLING_AND_ERROR_CHANNEL_ISOLATION`

Candidate-only repair. No production workflow is changed or activated by this
record. Current production remains on the accepted rollback baselines:

- WA-01: `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
- SUB-1: `60c0bc9d-5e08-444a-b102-1b05abf6f185`
- WA-03: `68bc2079-0702-493c-95c4-476961998fa6`

## Authoritative failure evidence

The retained live executions `6731334` and `6731387` failed in the inactive
Prompt-4 candidate family at `🏁 Winner + Merge` with
`P4_TURN_CONTEXT_INVALID_AT_WINNER`. The upstream Data Table row contained a
provider WAMID-derived value with trailing `=` padding. The error workflow
executions `6731343` and `6731389` then showed the separate routing defect:
WA-03 inferred `HANDOFF_FAILURE` from text containing “handoff” and the
operator destination was the approved test identity.

This is recorded as two coupled design failures, not as a request to widen a
provider-ID regex:

1. provider identifier grammar controlled internal trace validity;
2. untyped errors controlled operational routing, with no final
   customer/operator collision veto.

## Research conclusions used for this repair

- The Meta-maintained WhatsApp Messages Object reference documents the inbound
  message `id` as the message identifier and the send/status references use
  message IDs for provider correlation. The repair therefore preserves these
  values as opaque external identifiers and does not derive an application
  trace grammar from them: [Meta-maintained Messages Object reference](https://www.postman.com/meta/whatsapp-business-platform/folder/1dtuocp/messages-object).
- The Meta-maintained webhook reference keeps message and status identifiers
  in provider payload fields: [Meta-maintained Webhook Payload Reference](https://www.postman.com/meta/whatsapp-business-platform/folder/tduohwq/webhook-payload-reference).
- Current n8n Data Table row operations can return stored-row-shaped items;
  the current Data Table documentation therefore supports explicit envelope
  reconstruction after replacement operations: [n8n Data Table rows](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.datatable/rows).
- n8n item linking is not a substitute for an explicit contract after Code or
  storage reshaping; the current guidance documents explicit linked-item
  access: [n8n linked items](https://docs.n8n.io/build/work-with-data/reference-data/link-data-items/accessing-linked-items-in-the-code-node).
- Execute Sub-workflow output is the child workflow's emitted output, so the
  caller/callee envelope must be explicit: [n8n Execute Sub-workflow](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.executeworkflow).

## Pre-change impact / evidence invalidation map

| Evidence | Classification | Reason | Smallest post-change retest |
|---|---|---|---|
| Prompt-3 accepted HMAC/signature boundary | `UNCHANGED_AND_INHERITED` | No signature node or raw-byte input is changed | HMAC smoke regression |
| Prompt-3 product/source and opt-out evidence | `INVALIDATED_RETEST_REQUIRED` | RF1 envelope fields and downstream routing change | product, injection, opt-out, ownership checks |
| Prompt-4 language/handoff stabilization evidence | `INVALIDATED_RETEST_REQUIRED` | alert/error and context envelopes are shared with those surfaces | English, Bangla, Banglish, handoff/collision checks |
| Previous WAMID-derived trace acceptance cases | `HISTORICAL_ONLY` | They prove the failed grammar, not the new contract | provider-ID opaque corpus and canonical trace tests |
| Media activation evidence | `NOT_APPLICABLE` | Media remains inactive and out of current release | inactive-state check only |
| Production provider/customer acceptance | `NOT_APPLICABLE` | This task explicitly forbids promotion | no production acceptance claimed |

## Storage boundary finding

The current `wa_handoffs` Data Table schema contains no `trace_id` column and
its public schema is immutable. This candidate therefore does not perform a
destructive schema change. The repaired handoff path will explicitly preserve
the full in-memory turn envelope before and after the upsert, keep the opaque
provider ID in its existing field, and fail closed if the restored envelope is
not canonical. A future schema decision remains separate from this candidate
freeze.

## Required terminal state

The repaired family must remain inactive and end at:

```text
PROMPT 4 EXECUTION = COMPLETE
PROMPT 4 ACCEPTANCE = NOT_COMPLETE
P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL
P1-21 EXECUTED = NO
Push performed: NO
```

## P4-REPAIR-E candidate freeze — 2026-08-17T09:39:47Z

The systemic repair was implemented only on inactive candidate workflows. The
current production rollback baseline was not changed:

| Component | Workflow ID | Frozen draft | Active | Published |
|---|---|---|---|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `ec2f484e-0b69-4328-b23b-9219d436d159` | false | none |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `a8109ab2-9693-41b7-a5e0-a537f25b2091` | false | none |
| WA-03 support | `0Nzkbi3rTdU4Tr6W` | `9b031685-784e-4af4-ade9-a96a41743513` | false | none |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `a56fb1fe-84bf-4635-9bcc-7b8fc967aaea` | false | none |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | false | none |

### Contract result

- Internal `trace_id` is generated as an application-controlled `trc_...`
  value and validated only by the canonical P4-TURN-CONTEXT-1 contract.
- `inbound_message_id`, `provider_message_id`, `status_message_id`, and
  `wamid` remain separate opaque provider identifiers and are preserved
  exactly after defensive type/length/control-character checks.
- The RF1 generator now emits the same three-segment internal trace shape
  required by Winner + Merge and the canary. This was a mandatory candidate
  correction discovered during the final adversarial readback.
- Old `inbound:`, `status:`, `owner_echo:`, `account:`, and `error:` trace
  namespaces are no longer accepted as current internal traces. Historical
  values remain historical data and are not rewritten.
- WA-03 consumes typed error envelopes and no longer derives an error class
  from workflow display names. Untyped failures become
  `UNKNOWN_INTERNAL_ERROR` / `UNCLASSIFIED_INTERNAL_ERROR`.
- Customer response, handoff operator notification, and system operational
  alert are separate surfaces. An operator WhatsApp alert is suppressed when
  the destination is unverified, not explicitly allowed, or collides with the
  current customer identity. Customer-safe output contains no telemetry.

### Evidence and tests

| Evidence | Result | Layer |
|---|---:|---|
| Prompt-4 controls | 176/176 PASS | OFFLINE_FIXTURE |
| Candidate stabilization | 31/31 PASS | OFFLINE_FIXTURE |
| Context continuity | 21/21 PASS | OFFLINE_FIXTURE |
| P4-REPAIR-E systemic contract | 28/28 PASS | OFFLINE_FIXTURE |
| Canary padded opaque-provider positive | PASS; exact RF1/V2/WA-03 fingerprints and no side effects | TESTED_STAGING |
| Canary provider-derived trace negative | PASS; rejected before side effects | TESTED_STAGING |
| Real n8n Data Table replacement harness | 4 cases: valid reconstruction, typed error/collision suppression, invalid internal trace, empty provider ID | TESTED_STAGING |

The disposable Data Table harness used workflow `8bs1XIvSu9csP6NX` and table
`qVZrGiqsDVvlzzQ4`, both synthetic-only. It observed persisted-row replacement,
reconstructed the source envelope, exercised a typed error path, suppressed a
customer/operator collision, and was deactivated, deleted, and verified
cleaned up. No provider call, customer state mutation, cap consumption, or
handoff notification occurred.

The canary was temporarily activated only because n8n cannot trigger an
inactive webhook; it was immediately restored inactive. RF1, V2, WA-03, and
SUB-2 were never activated. The canary has no provider/customer side-effect
nodes and saves no execution payloads.

### Candidate-only disposition

`P4-REPAIR-E = VERIFIED_CANDIDATE`.

This is not production/provider/customer acceptance. `P4-ACT-001` remains
`READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`; the exact family above must not
be promoted under an older approval. Production remains on WA-01
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` and SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`. Media remains inactive, proactive
messaging remains disabled, P1-21 was not executed, and no push was performed.

## P4-REPAIR-E final downstream contract closure — 2026-08-17T10:06:24Z

The final adversarial readback tightened the remaining current-path RF1/V2/WA-03
boundaries without changing the production rollback baseline. The candidate
family was re-read after the final writes and remains inactive/unpublished:

| Component | Workflow ID | Exact draft | Active/published |
|---|---|---|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `abfbc908-3970-4802-87ee-6225b5e7d59d` | no / none |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `12c9511d-e8eb-46d2-974b-cf269b190ff7` | no / none |
| WA-03 support | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` | no / none |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `efcb7de2-f295-449c-9a73-bd59fae1d87f` | no / none |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no / none |

The RF1 candidate has 96 total nodes (91 enabled) re-examined across the
current path. The final checks require the canonical application-controlled
`trc_...` trace, current turn, contract version, config/scope/recipient
identity, and customer identity at each critical replacement/branch boundary;
invalid context fails closed before a customer/provider side effect. V2 and
WA-03 apply the same canonical trace/error-envelope contract at their final
boundaries. No WAMID/provider alphabet is used as the internal trace grammar.

Final candidate-only results:

- Prompt-4 controls: `176/176 PASS`.
- Candidate stabilization: `31/31 PASS`.
- Context continuity: `21/21 PASS`.
- P4-REPAIR-E systemic contract: `31/31 PASS`.
- Candidate validation: RF1, V2, WA-03, and canary each report zero errors and
  zero warnings.
- The side-effect-free canary positive and provider-derived-trace negative
  checks both passed; the canary was restored inactive.
- The disposable n8n Data Table replacement/error harness passed its synthetic
  cases and was deleted/read back absent.

This is `TESTED_STAGING`/`OFFLINE_FIXTURE` evidence only. No production,
provider, or customer acceptance is claimed. The new exact family requires a
fresh P4-ACT-001 approval packet; no acceptance window is open.
