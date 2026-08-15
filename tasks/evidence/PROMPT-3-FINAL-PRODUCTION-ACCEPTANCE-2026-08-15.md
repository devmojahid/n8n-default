# Prompt 3 — Final production promotion and acceptance evidence

Date checked: 2026-08-15 (UTC)

This is the final Prompt-3 evidence record for P1-01 through P1-10. It does
not reopen Prompt 1 or Prompt 2, does not start P1-11, and does not claim the
full P1 program is complete.

## Scope and approval boundary

P3-ACT-004 was conditionally approved for the minimum current-scope
promotion after isolated tests passed. The promotion did not authorize media,
proactive messaging, PostgreSQL, Redis, queue mode, multi-tenant behavior,
new paid infrastructure, credential rotation, Meta account changes, or Git
push.

The management route was `n8n-local`; the live API identity was the existing
project target. MCP/control-plane version was `2.69.0`; installed n8n server
version remains `UNKNOWN` because no host/container version proof was
available.

## Fresh live baseline and final state

Fresh health: PASS.

Fresh inventory after promotion: 20 workflows, 8 active, 0 archived. The
additional active workflow is the Prompt-3 async Sheets projection support
workflow; it is not a customer-facing trigger and remains bounded to
noncritical projection work.

| Workflow | ID | Active | Saved/published version | Nodes | Structure connections | Validator |
|---|---|---:|---|---:|---:|---|
| WA-01 | `xMlUjN9d6G1YGAuj` | yes | `b16e3dd6-66de-4a78-ab64-bf80afef192f` | 94 | 75 | 0 errors |
| SUB-1 | `UauPWBGKfCHRD2SH` | yes | `f66a13dd-c5e8-49ff-967f-81c794408c88` | 19 | 14 | 0 errors |
| WA-03 | `Mpjm0J2RnXZV1azn` | yes | `68bc2079-0702-493c-95c4-476961998fa6` | 14 | 11 | 0 errors |
| WA-04 | `9nj2rDvOxQkRP0IO` | yes | `7c69bebf-0748-4cd8-8529-122c3eba9c7e` | 16 | 14 | 0 errors; 2 existing warnings |
| WA-05 | `SFTYrhPr2xQKvFuf` | yes | `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` | 5 | 3 | 0 errors |
| Async Sheets projection | `GUK5cNasnlD1OUpS` | yes | `1ff4350a-a9c4-4745-a911-12032f368089` | 4 | 3 | 0 errors |

The known Prompt-3 candidate copies remain inactive: `zmfxTteR1sTrjvvX`,
`RF1x7PyBvOOYTB6Z`, `V2mTqvY6wx57jKMg`, and `0Nzkbi3rTdU4Tr6W`. Test-only
HMAC/error/Product workflows and all media workflows remain inactive.

The live async workflow name retains the historical `(INACTIVE)` suffix, but
its active state is deliberate and is recorded as production support in the
manifest. It is no longer listed under inactive candidates.

## Candidate challenge and semantic diff

The current production graphs were compared against their corresponding
candidate graphs after promotion using node type/version, parameters,
credential-reference identity, retry/error flags, node set, and connection
topology.

- WA-04: node set and connections equal. The approved Products path remains
  present, including safe product packing/upsert and combined snapshot build/
  publish nodes. No unrelated node or connection was removed.
- WA-01: node set and connections equal. The two expected logging nodes are
  Execute Sub-workflow calls with `waitForSubWorkflow=false`. During the
  post-promotion readback, four customer/admin send nodes were found pointing
  at the inactive SUB-1 candidate. The affected nodes were corrected in one
  bounded partial update to the active SUB-1 `UauPWBGKfCHRD2SH`, then saved and
  published as `b16e3dd6-66de-4a78-ab64-bf80afef192f`. The final live graph
  therefore intentionally differs from the inactive candidate at those
  dependency references, plus inherited Google credential metadata on the two
  Execute Workflow logging nodes; no unrelated node or connection drift was
  introduced.
- SUB-1: node set and connections equal; typed cosmetic/business/provider
  result behavior is the promoted graph.
- WA-03: node set and connections equal; structured alert ledger behavior is
  the promoted graph.
- Async logger: the exact candidate version is the active supporting version.

The raw-byte boundary was explicitly rechecked in active WA-01: the webhook
feeds both `Raw→Text` and `HMAC (App Secret)`, while `Raw→Text` does not feed
HMAC. This preserves the accepted exact-byte signature boundary.

## Promotion waves

Each wave had a fresh health check, current workflow identity/version read,
candidate validation, rollback source, immediate readback, and active-state
verification.

1. WA-03 alert candidate `0Nzkbi3rTdU4Tr6W` → production version
   `68bc2079-0702-493c-95c4-476961998fa6`; rollback source
   `de151873-2c30-40e3-bdd9-6973dfbacdd2`.
2. Async Sheets projection `GUK5cNasnlD1OUpS` activated at
   `1ff4350a-a9c4-4745-a911-12032f368089`; rollback is deactivation.
3. SUB-1 candidate `V2mTqvY6wx57jKMg` → production version
   `f66a13dd-c5e8-49ff-967f-81c794408c88`; rollback source
   `45f21d13-2260-436a-a79b-070843ea9dfc`.
4. WA-04 snapshot/Products candidate `zmfxTteR1sTrjvvX` → production version
   `7c69bebf-0748-4cd8-8529-122c3eba9c7e`; rollback source
   `8610b456-e3c2-4410-bf7d-656a4c412eb3`.
5. WA-01 integrated candidate `RF1x7PyBvOOYTB6Z` → production version
   `28787c36-42e5-443e-bb9d-0a76ac12a90b`; rollback source
   `8b585104-c136-401b-9cce-c1555202d3c0`.

   Post-promotion dependency readback found four send nodes still pointing at
   inactive candidate `V2mTqvY6wx57jKMg`; a four-operation partial update
   corrected them to active SUB-1 `UauPWBGKfCHRD2SH`. The resulting final
   active/published WA-01 version is
   `b16e3dd6-66de-4a78-ab64-bf80afef192f`; rollback remains the pre-promotion
   `8b585104-c136-401b-9cce-c1555202d3c0` version.

No rollback was required. No customer/provider message was sent by the
promotion writes.

## Safe isolated/runtime test completion

The tests below used inactive candidates, isolated temporary workflows, or
synthetic identities. Temporary workflows and test rows were cleaned up;
temporary test workflows are inactive or deleted.

- P1-01: successive snapshot versions, partial-source failure protection,
  valid/invalid snapshot parsing, and product/config parity passed. Actual
  production WA-04 execution `6630948` completed successfully through the
  product packing/upsert and config snapshot build/publish nodes.
- P1-02: actual no-wait parent/child runtime passed. Parent completion did not
  wait for the delayed child; child success and child failure remained
  separately observable. The official n8n documentation and Context7 mirror
  were checked for this behavior.
- P1-03: fresh lease, busy lease, stale lease recovery, same-customer burst,
  timeout visibility, and different-customer independence passed. This is
  `BEST_EFFORT_CURRENT_PILOT_SERIALIZATION`, not transactional FIFO.
- P1-04: cap boundary/block, customer/global typed decisions, fail-closed
  state handling, provider rejection/timeout/malformed response, and bounded
  failure behavior passed. Transactional reservation is not claimed.
- P1-05: cosmetic failure with successful business send, business send
  failure, logger failure, retryable/permanent/ambiguous provider outcomes,
  malformed success, and redaction passed.
- P1-06: sent/delivered/read ordering, duplicates, out-of-order older events,
  failed status, malformed status, and orphan status passed. No real
  post-promotion provider callback was fabricated.
- P1-07: non-admin rejection, unknown/malformed command handling,
  confirmation creation/acceptance/expiry/wrong-actor rejection, duplicate
  safety, and redacted audit output passed.
- P1-08: final manual/handoff/admin ownership veto, expiry, wrong-customer
  isolation, and AI-allowed paths passed. Automatic owner echo remains
  unproven and deferred.
- P1-09: case creation, duplicate-case protection, assignment preservation,
  acknowledgement, human-active, resolve, bot-resume, wrong-customer
  isolation, alert failure fallback, and UTC timestamp/null handling passed.
  No business SLA was invented.
- P1-10: cosmetic/business/security severity, dedupe, distinct incident
  dispatch, alert-channel failure without recursion, and redaction passed.
  No independent external destination exists or was inferred.

Representative sanitized isolated execution references include `6629569`,
`6629570`, `6629572`, `6629591`, `6629916`–`6629918`, `6629965`–`6629983`,
`6630007`–`6630017`, `6630341`–`6630382`, and `6630435`–`6630443`.

## State/storage readback

The Prompt-3 lease, confirmation, admin-audit, alert-event, handoff, and
message-status tables contain zero rows after cleanup. The configuration cache
contains current non-synthetic source/cache rows, including the active
snapshot and Products cache; values are intentionally not copied into this
evidence file.

## Regression and remaining evidence gate

The offline contract harness remains `17/17 PASS` and is labelled
`OFFLINE_FIXTURE`. Current product-source and supervised text-pilot evidence
from Prompt 2 is inherited for untouched behavior; it is not relabelled as
new Prompt-3 provider proof.

The remaining fresh evidence gate is one owner-controlled post-promotion
test batch (`P3-ACT-005`) using the already approved test identity. It is
needed to correlate a changed current production turn to WA-01, config
version, SUB-1 provider message ID, and final status callback without sending
to an arbitrary customer. No such post-promotion customer/provider test was
performed automatically.

## Deferred claims

The following remain explicitly unclaimed: strong transactional FIFO,
transactional cap reservation, automatic owner echo, truly independent
external alerting, independent VPS monitoring, PostgreSQL/Redis/queue mode,
multi-tenant guarantees, arbitrary scale, enterprise HA/DR, media activation,
and proactive messaging.

No secrets, access tokens, raw customer messages, raw media, or full customer
phone numbers are stored in this evidence record.

## Final readback checkpoint

At the final readback, `n8n-local` health was `ok`, the inventory was 20 total
/ 8 active / 0 archived, and all 18 manifest deployment-lock classes matched
live active/draft/published state with zero mismatches. Active WA-01,
SUB-1, WA-03, WA-04, and WA-05 validation returned zero errors; WA-04
retained two known `executeOnce` warnings. The async support workflow was
validated from its full saved graph with zero errors. All six Prompt-3
candidate/test copies were inactive, and all seven Prompt-3 state tables were
read back with no synthetic rows; `wa_config_cache` retained 60 current
non-synthetic rows.

The final WA-01 candidate comparison found no node additions/removals and no
connection changes. Its six parameter differences are limited to the four
send/admin dependency references corrected from inactive candidate SUB-1 to
active SUB-1, plus two inherited logging-node credential-metadata differences;
the parent logging nodes do not use that credential. This correction produced
the final live/published version `b16e3dd6-66de-4a78-ab64-bf80afef192f`.

Prompt 3 execution is complete. Prompt 3 acceptance remains pending the
single owner-controlled evidence gate. Stop before P1-11.

Repository reconciliation commit: `a2117c7` (local; no push).

## Superseding emergency regression record — 2026-08-15

The earlier checkpoint above is preserved as historical evidence. Subsequent
owner-provided traffic exposed a real customer-reply regression that was not
visible during the earlier read-only correlation. Fresh executions, exact
root cause, minimal repair, and current post-repair gate are recorded in
`tasks/evidence/PROMPT-3-P3-ACT-005-CUSTOMER-REPLY-REGRESSION-2026-08-15.md`.

Current active repair versions are WA-01
`9f327bd7-662a-4420-a868-74cf90f37140` and SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`. Prompt-3 acceptance remains
`NOT_COMPLETE_P3-ACT-005_POST_REPAIR_REAL_RETEST_REQUIRED`; the earlier
`USER_DONE_UNVERIFIED` interpretation must not be used as current closure
evidence.

Push performed: NO.

## P3-ACT-005 verification checkpoint — 2026-08-15T08:08:27Z

The owner reported completion of the approved four-action batch: `hi`,
`What is the price of P001?`, `I need a human`, and one `#status` from the
approved admin identity. Fresh read-only correlation against `n8n-local`
found no WA-01 or live SUB-1 execution after the promoted WA-01 version
`b16e3dd6-66de-4a78-ab64-bf80afef192f` (published at
`2026-08-15T06:22:37Z`). The newest available WA-01/SUB-1 records were from
`2026-08-14T14:14Z`, before promotion, and were not reused.

No current rows existed in `wa_message_status`, `wa_handoffs`, or
`wa_admin_audit_p3`; therefore there was no post-test handoff/pause/admin
state to restore and no cleanup mutation was made. The current configuration
cache contained 60 non-synthetic rows, including a valid active snapshot, and
the fresh health/inventory/validator/parity checks remained passing.

Disposition: `P3-ACT-005 = USER_DONE_UNVERIFIED`. This is a concrete failure
to locate the required post-promotion correlation, not proof that any one
reported customer action failed. Prompt 3 acceptance remains
`NOT_COMPLETE_P3-ACT-005_PROVIDER_CUSTOMER_CORRELATION_PENDING`; no manual
repeat is requested in this checkpoint, and no pre-promotion execution or
HTTP success is being treated as provider/customer acceptance.

## Superseding fresh owner batch correlation — 2026-08-15T09:39–09:43Z

The later owner-provided batch was located and correlated. This section
supersedes only the earlier “not located” conclusion; it does not rewrite the
historical evidence above.

- WA-01 executions: `6639516` greeting, `6639556` P001, `6639574` handoff,
  and `6639611` admin status.
- Live SUB-1 executions: `6639525`, `6639562`, `6639583`, `6639589` (handoff
  admin alert), and `6639612` (status reply).
- Async projection children: `6639533`, `6639568`, and `6639588`.
- Status callbacks: `6639534`/`6639536`, `6639569`/`6639570`,
  `6639590`–`6639593`, and `6639615`/`6639616`.

The owner-visible results were normal greeting, grounded active P001 price,
customer handoff acknowledgement plus admin notification, and authorized
`#status`. All five fresh outbound provider submissions returned provider
message identifiers and their corresponding status callbacks reconciled to
final `read` rows. The async Sheets children remained independent and their
projection failures were visible in `wa_errors` without suppressing the
customer/provider result.

The handoff case was created in `QUEUED` state with the matching source
execution, and one redacted admin audit row recorded the low-impact status
reply. The approved test identity had no active pause after the test, its
customer lease was `RELEASED` with `turn_complete`, and no confirmation row
remained. The queued handoff row was preserved as evidence. Alert routing was
verified `ADMIN_ALERT_CORRECT` by non-secret boolean comparison; the alert
text contains trace/config metadata but no raw customer message or customer
phone reference.

## P1-01 propagation gate found after batch — 2026-08-15

Although WA-01’s source/config nodes for the P001 and handoff turns carried a
valid `ACTIVE_SNAPSHOT` and config identity, the corresponding AI sender
results contained `config_version=legacy-unpinned` and `trace_id=turn:unknown`.
This is a real P1-01 caller-contract defect. It does not invalidate the
customer-visible result, but it prevents the required one-turn identity proof
from being accepted.

The smallest live fix added `config_version`, `config_snapshot_status`, and a
deterministic `trace_id` to the WA-01 `🧾 Extract & Clean` output. The current
WA-01 saved/published/active version is
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; rollback is the immediately previous
repaired version `9f327bd7-662a-4420-a868-74cf90f37140`. Readback and runtime
validation passed with zero errors and zero invalid connections. No unrelated
workflow, credential, Meta, media, proactive, or infrastructure change was
made.

Therefore `P3-ACT-005` is not marked `VERIFIED` yet. It is narrowed to one
targeted manual proof: repeat only the P001 question and the human-handoff
message after the fix. `hi` and `#status` must not be repeated. Prompt-3
execution remains `COMPLETE`, while Prompt-3 acceptance remains
`NOT_COMPLETE_P3-ACT-005_TARGETED_POST_FIX_CONFIG_PROPAGATION_RETEST_REQUIRED`.

## Final targeted correlation check — 2026-08-15T11:02:29Z

The owner reports completion of the two targeted P001 and human-handoff
actions. Fresh `n8n-local` reads found no WA-01/SUB-1/provider execution after
the live WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` publication at
`10:06:21Z`; the latest recorded sender executions are the earlier
`6639562`/`6639583` batch. The owner-visible results are not discarded, but
the required post-fix `config_version`/`trace_id` runtime proof cannot be
established from current live evidence. `P3-ACT-005` is recorded as
`USER_DONE_UNVERIFIED`; no new manual test action is created.

## Superseding final post-f63 correlation — 2026-08-15T17:05:14Z

The preceding pending conclusion is superseded by fresh post-f63 runtime
evidence. No old execution was reused as proof, and no raw customer content,
full phone number, raw webhook payload, secret, or full provider identifier is
stored here.

### P001 price turn

- WA-01: `6655390`; live SUB-1: `6655398`.
- The source/config path and downstream AI reply path retained
  `config_version=cfg-msum3syd-39fa744d` with `ACTIVE_SNAPSHOT` status.
- The trace contract was present and non-unknown at each inspected contract
  boundary.
- Product lookup used the approved `Google Sheets:Products` source. P001
  remained active and the grounded customer result was `450 BDT`.
- SUB-1 returned provider-accepted; status callbacks `6655403` and `6655404`
  correlated to the provider message and final `read` state.

### Human handoff turn

- WA-01: `6655410`; customer SUB-1: `6655416`; admin-alert SUB-1: `6655420`.
- The handoff path retained `config_version=cfg-msum5386-39fa744d` and a
  present, non-unknown trace through the inspected sender/alert contracts.
- One existing handoff case was upserted in `QUEUED` state with source
  execution `6655410`; the customer acknowledgement and admin notification
  were both provider-accepted. No duplicate AI customer reply was observed.
- Status callbacks `6655421`, `6655424`, `6655425`, and `6655426` correlated
  to the relevant provider messages and final `read` state. Alert routing was
  `ADMIN_ALERT_CORRECT` by non-secret boolean comparison.

### Cleanup and final gate

Async projection children `6655402` and `6655419` remained independently
observable; projection failure visibility did not redefine either customer
send. The approved test identity lease was `RELEASED` with `turn_complete`, no
active pause remained, and the queued handoff row was preserved as evidence.
Fresh health, inventory, saved/published parity, validation, candidate/test
inactivity, media inactivity, proactive-disabled state, stale-reference scan,
and raw-byte HMAC topology all passed. Inventory was 20 total / 8 active / 0
archived; validators had zero material errors, with WA-04 retaining two known
pre-existing `executeOnce` warnings.

Final disposition: `P1-01 = PRODUCTION_RUNTIME_PROVEN`,
`P3-ACT-005 = VERIFIED`, `PROMPT 3 EXECUTION = COMPLETE`, and
`PROMPT 3 ACCEPTANCE = COMPLETE` for the bounded current release. P3-ACT-002
and P3-ACT-003 remain legitimate owner deferrals. Stop before P1-11.
