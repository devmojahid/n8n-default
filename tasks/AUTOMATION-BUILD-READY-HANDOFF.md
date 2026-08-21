# Current Release

date: 2026-08-21
environment: https://vibeacademy.cloud via n8n-local
release_scope: SUPERVISED_ONE_BUSINESS_TEXT_PRODUCT_SUPPORT
status: SAFE_ROLLBACK_AFTER_MANDATORY_CUSTOMER_FAILURE
current_text_product_baseline: PREVIOUS_BASELINE_ACTIVE_NOT_CUSTOMER_ACCEPTED
rollback_ready: YES
push_performed: NO

# Active Workflows

| role | workflow | id | version | state |
|---|---|---|---|---|
| inbound gateway | WA-01 Phase 2 | `xMlUjN9d6G1YGAuj` | `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` | active |
| text sender | SUB-1 v1.0.0 | `UauPWBGKfCHRD2SH` | `60c0bc9d-5e08-444a-b102-1b05abf6f185` | active |
| error workflow | WA-03 v1.0.0 | `Mpjm0J2RnXZV1azn` | `68bc2079-0702-493c-95c4-476961998fa6` | active |
| config/product sync | WA-04 v1.0.0 | `9nj2rDvOxQkRP0IO` | `7c69bebf-0748-4cd8-8529-122c3eba9c7e` | active |
| maintenance | WA-05 v1.0.0 | `SFTYrhPr2xQKvFuf` | `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` | active |
| async support projection | WA Async Conversations | `GUK5cNasnlD1OUpS` | `1ff4350a-a9c4-4745-a911-12032f368089` | active; name is stale |

Accepted gateway: `xMlUjN9d6G1YGAuj`
Accepted sender: `UauPWBGKfCHRD2SH`
Error workflow: `Mpjm0J2RnXZV1azn`

# Rollback

Rollback is the active family above and is present in n8n version history. No rollback mutation was needed in this run.

| workflow | rollback version |
|---|---|
| WA-01 | `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` |
| SUB-1 | `60c0bc9d-5e08-444a-b102-1b05abf6f185` |
| WA-03 | `68bc2079-0702-493c-95c4-476961998fa6` |
| WA-04 | `7c69bebf-0748-4cd8-8529-122c3eba9c7e` |
| WA-05 | `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` |
| async support | `1ff4350a-a9c4-4745-a911-12032f368089` |

# Recovery Candidate

The one selected inactive family is technically frozen; it is not customer-accepted.

| component | id | version | state |
|---|---|---|---|
| RF1 gateway | `RF1x7PyBvOOYTB6Z` | `4906893c-7398-430e-9f1a-30105328f4d6` | inactive |
| V2 sender | `V2mTqvY6wx57jKMg` | `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | inactive |
| WA-03 candidate | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` | inactive |
| contract canary | `xwa1fKpl0oqvXOKL` | `7a4a8b22-f1aa-45f3-997c-5bd4d433e91f` | inactive |
| media SUB-2 | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | inactive |

# Acceptance Identity

identity_source: SIGNED_RUNTIME_INBOUND
identity_binding_before_first_message: PENDING_FIRST_SIGNED_INBOUND
operator_identity_source: `wa_config_cache/__config_snapshot.domains.config.adminWaId`
collision_guard: RUNTIME_BOUND_FINGERPRINT_COMPARISON_FAIL_CLOSED
raw_identity_persisted: NO

`CUSTOMER_TEST_WA_ID` and `ADMIN_WA_ID` are optional compatibility overrides
only. They are not acceptance gates and are never used as the customer or
operator identity. An open acceptance window may remain pending until RF1
produces the first valid signed inbound runtime envelope. The acceptance
binding stores only identity fingerprints and status fields.

After binding, operator-alert-capable paths require `BOUND`, a verified
canonical runtime operator destination, and `CUSTOMER_OPERATOR_COLLISION=NO`.
Missing or unverified operator configuration suppresses the operator alert;
the clean customer acknowledgement remains a separate surface.

# Accepted Customer Behavior

The following are the target/current-candidate contract results; final customer acceptance is pending one distinct non-operator identity.

- English: current-turn English must remain English; offline candidate contract passes; live baseline regression remains.
- Bangla: Bangla script must remain Bangla; offline candidate contract passes; live baseline regression remains.
- Banglish: Latin-script Banglish must remain Latin; offline candidate contract passes; live baseline regression remains.
- Language switch: current turn overrides recent-language memory.
- Known product: current snapshot has one active product (`P001`, 450 BDT, stock 25); answer only from the snapshot.
- Unknown product: safe same-language uncertainty; no invention and no automatic technical failure.
- Injection: authoritative product truth wins; hidden instructions and metadata stay private.
- Handoff: localized clean customer acknowledgement, queued state, deduplication, and separate operator alert.
- Telemetry isolation: no `intent=`, `config=`, `trace=`, workflow, node, execution, stack, debug, credential, or raw internal metadata on the customer surface.
- Opt-out/HMAC/provider status: structural and offline regressions pass; candidate runtime/customer proof remains pending.

# Deferred Features

media: inactive
proactive: disabled
multi_tenant: deferred
enterprise_scale: deferred
HA_DR_and_unrestricted_concurrency: deferred
external_observability_and_full_legal_retention: deferred

# Known Non-Blocking Risks

- Installed n8n server version remains UNKNOWN; MCP control-plane version `2.69.0` is not the server version.
- WA-04 has two known non-blocking execute-once validation warnings; runtime validation has no errors.
- The async support workflow name says inactive while live state is active; preserve until an intentional owner-scoped rename.
- Existing buffer, handoff, status, alert, and error rows were preserved because ownership was not certain.
- The security scan’s unauthenticated-webhook findings for utilities/test workflows remain separate from the HMAC-protected WhatsApp path and are not activated.

# Acceptance Gate — Runtime Binding

Open the authorized window with the current window controls. The canonical
preflight may return `pass=true` with
`IDENTITY_BINDING=PENDING_FIRST_SIGNED_INBOUND`; this is expected. After the
first valid signed inbound reaches the verified RF1 runtime path, pass its
runtime envelope and the current `wa_config_cache/__config_snapshot` into the
acceptance binder. Persist only the sanitized fingerprint state, then require
`IDENTITY_BINDING=BOUND`, `OPERATOR_DESTINATION=VERIFIED`, and
`CUSTOMER_OPERATOR_COLLISION=NO` before operator-alert-capable tests.

Do not use customer chat text as identity. Do not copy raw WhatsApp identities
into Git, Markdown, logs, evidence, or chat. If the canonical operator
destination is missing, unverified, or collides, suppress the operator alert
and keep only the clean customer acknowledgement.

# New Workflow Development Rules

- Read `AGENTS.md` and this handoff first.
- Use exact `n8n-local`; use official `n8n-docs` for n8n behavior.
- Start inactive/staging and make the smallest reversible change.
- Test the changed trigger/path/modality and observe the business result.
- One write owner; parallel investigators are read-only.
- Record verified evidence in the task/evidence files.
- Commit locally; never push automatically.
- Historical Prompt-X files are source material, not day-to-day stages.

# Last Recovery

candidate: RF1 `4906893c-7398-430e-9f1a-30105328f4d6` + V2 `5f2080d4-efe4-4c58-8eab-252c0aae1c48` + WA-03 `09153e30-73fc-4e6f-8caf-a8858b084bad`
candidate_changes: prior current-turn language/identity/handoff repair plus generic authoritative multi-field product rendering; canary rebound to exact versions
offline_tests: 176/176, 31/31, 21/21, 4/4, 31/31, 35/35, acceptance_identity 11/11
canary: PASS version-bound positive and negative synthetic cases after final version rebinding; restored inactive
customer_acceptance: FAILED_MANDATORY_CURRENT_SCOPE_BEHAVIOR; candidate was not live
acceptance_identity: SIGNED_RUNTIME_INBOUND; shell identity variables optional
result: TARGETED_LIVE_DEFECT_REPAIR_FROZEN_READY_FOR_FINAL_ACCEPTANCE
evidence_file: `tasks/evidence/AUTOMATION-BUILD-READY-RECOVERY-2026-08-20.md`
state_file: `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`
manifest: `release-manifest.json`
commit: e34f0fc (recovery handoff and evidence baseline)

## Current Superseding State — Live Acceptance Forensic + Targeted Repair

updated: `2026-08-20`
status: `TARGETED_REPAIR_FROZEN_READY_FOR_FINAL_ACCEPTANCE`
production_state: `SAFE_ROLLBACK_BASELINE_ACTIVE`
customer_acceptance: `FAILED_MANDATORY_CURRENT_SCOPE_BEHAVIOR`

The live customer matrix was stopped after TEST-09. The failing executions were
on the verified rollback baseline, not on the inactive candidate. All primary
inbound turns reached the published WA-01 gateway and the old SUB-1 sender;
provider acceptance and status callbacks were present. This was a candidate
logic/contract defect plus a runtime-configured operator/customer collision,
not an inbound transport outage.

### Proven causes

- Language: the rollback baseline had no deterministic `language_mode` at
  ingress. The AI Agent and `🧾 Extract & Clean` allowed memory/model language
  output to determine the customer response. Current English turns therefore
  produced Bangla/mixed output, Banglish produced Bangla script, and an English
  handoff received Bangla.
- Handoff telemetry: TEST-04 and TEST-09 executed RF1 `📣 Alert Admin`, which
  called old SUB-1 with `purpose=admin_alert`. Its destination came from
  `wa_config_cache/__config_snapshot` → `cfg.adminWaId` and matched the
  customer recipient. The internal alert consequently appeared in the
  customer chat. WA-03 did not execute.

### Frozen corrected family (superseded by the current product-contract repair below)

| component | workflow | exact inactive draft version |
|---|---|---|
| RF1 gateway | `RF1x7PyBvOOYTB6Z` | `4906893c-7398-430e-9f1a-30105328f4d6` |
| V2 sender | `V2mTqvY6wx57jKMg` | `5f2080d4-efe4-4c58-8eab-252c0aae1c48` |
| WA-03 candidate | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` |
| canary | `xwa1fKpl0oqvXOKL` | `7a4a8b22-f1aa-45f3-997c-5bd4d433e91f` |

RF1 now classifies language from the latest current-turn text, carries that
decision through context boundaries, uses deterministic identity/policy and
handoff customer surfaces, and exposes an operator destination only after a
collision/verification gate. V2 independently rejects an invalid or colliding
admin surface. No candidate was promoted after this repair.

### Verification

- Superseding suites: `176/176`, `31/31`, `21/21`, `4/4`, `31/31`, `35/35`.
- Candidate validation: RF1, V2, WA-03, and canary all `0 errors / 0 warnings`.
- Inactive n8n canary: positive PASS; malformed trace, missing context,
  provider-ID-as-trace, and wrong-binding negatives PASS; no provider side
  effect, customer-state mutation, cap consumption, or handoff creation.
- Live rollback readback: one active inbound gateway at
  `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`, one active sender at
  `60c0bc9d-5e08-444a-b102-1b05abf6f185`, rollback WA-03 at
  `68bc2079-0702-493c-95c4-476961998fa6`, canary/media/candidate family
  inactive, proactive disabled.
- Current acceptance preflight now permits an open window in
  `PENDING_FIRST_SIGNED_INBOUND`; no raw shell identity is required.

### State

SYSTEM_RECOVERY=`SAFE_ROLLBACK_COMPLETE`
REMEDIATION_LOOP=`CLOSED_CURRENT_SCOPE=NO`
CURRENT_TEXT_PRODUCT_BASELINE=`PREVIOUS_BASELINE_ACTIVE_NOT_CUSTOMER_ACCEPTED`
ROLLBACK_READY=`YES`
READY_FOR_NEW_WORKFLOW_BUILDING=`NO`
READY_FOR_ONE_FINAL_ACCEPTANCE_ATTEMPT=`YES_AFTER_SIGNED_RUNTIME_IDENTITY_BINDING`
PUSH_PERFORMED=`NO`

Next action is one final bounded customer acceptance using the exact frozen
family after the first valid signed runtime inbound binds the acceptance
identity and the canonical operator collision gate passes. Do not promote it
in the repair session, restart historical Prompt-X work, or create another
candidate.

## Current Superseding State — Mandatory Acceptance Failure

updated: 2026-08-20
status: SAFE_ROLLBACK_AFTER_MANDATORY_CUSTOMER_FAILURE
current_text_product_baseline: PREVIOUS_BASELINE_ACTIVE_NOT_CUSTOMER_ACCEPTED
acceptance_attempt_id: `29f9bdbb-d8f7-45dc-a21d-dadb60b77af1`
acceptance_result: THREE_INBOUND_TURNS_RECEIVED_NO_CUSTOMER_REPLY
first_failed_boundary: V2 `Prepare Send` to `Return Blocked`
exact_root_cause: PERSISTED_UNRESOLVED_QUEUED_HANDOFF_TRIGGERED_HUMAN_OWNERSHIP_ACTIVE
provider_send_reached: NO
provider_status: NO_PROVIDER_MESSAGE_ID_OR_STATUS_CALLBACK
wa03_execution: NONE_FOR_FAILED_TURNS

The frozen candidate was rolled back immediately. The previous gateway and
sender are live at the exact rollback versions listed above. RF1, V2, and the
candidate WA-03 are inactive; the canary and media paths remain inactive; and
proactive messaging remains disabled. No candidate logic or customer state was
changed during diagnosis. Before any future promotion, resolve the owned test
identity/handoff precondition and revalidate live operator/customer alert
separation without weakening the ownership veto.

Current final state:

SYSTEM_RECOVERY=SAFE_ROLLBACK_COMPLETE
REMEDIATION_LOOP=CLOSED_CURRENT_SCOPE=NO
CURRENT_TEXT_PRODUCT_BASELINE=PREVIOUS_BASELINE_ACTIVE
ROLLBACK_READY=YES
READY_FOR_NEW_WORKFLOW_BUILDING=NO
PUSH_PERFORMED=NO
NEXT_ACTION=ONE_PROVEN_ROOT_CAUSE_ONLY

## Latest live acceptance no-response failure — 2026-08-21

status: `SAFE_ROLLBACK_AFTER_MANDATORY_CUSTOMER_FAILURE`
acceptance_attempt_id: `bf534d3a-7327-4272-9ab8-4c791408b3e7`
window_utc: `2026-08-20T18:23:04Z` to `2026-08-20T18:53:09Z`
window_asia_dhaka: `2026-08-21 00:23:04` to `2026-08-21 00:53:09`
primary_condition: `G_OTHER_PROVEN_RUNTIME_CAUSE`
first_failed_boundary: `V2 Prepare Send -> Return Blocked`
exact_root_cause: `PERSISTED_UNRESOLVED_QUEUED_HANDOFF_TRIGGERED_HUMAN_OWNERSHIP_ACTIVE`

The three signed inbound messages reached the published candidate RF1 gateway
and completed successfully. RF1 execution IDs were `6932829`, `6932875`, and
`6932909`; each ended at `✔️ Mark Merged`. V2 execution IDs were `6932840`,
`6932886`, and `6932918`; each stopped at `🧮 Prepare Send` / `🧾 Return
Blocked` with `HUMAN_OWNERSHIP_ACTIVE`, `POLICY_BLOCK`, and
`provider_status=not_attempted`. The exact runtime versions were RF1
`93e9e2dd-52f5-4153-9990-5c6ea29a13a2` and V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`.

HMAC/signature, config/context, lease, buffer/debounce, winner reconstruction,
and final ownership checks completed. The final ownership veto was
`AI_ALLOWED`; the block came from the persisted handoff state carried into V2.
Read-only Data Table evidence showed the acceptance recipient state with
`pause_reason=handoff` and one older `wa_handoffs` row still `QUEUED` /
`WHATSAPP_ADMIN` / `PENDING` (source execution `6923571`). No handoff row was
created by these three turns, no WA-03 execution occurred, no provider message
ID was returned, and no provider status callback was recorded for this window.

The candidate family was rolled back immediately. Current n8n-local readback
shows exactly one relevant active gateway at WA-01
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`, one sender at SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`, and rollback WA-03 at
`68bc2079-0702-493c-95c4-476961998fa6`. RF1, V2, candidate WA-03, canary,
and SUB-2 media are inactive; proactive messaging remains disabled.

No workflow code, candidate, customer state, or ambiguous handoff row was
modified. The next single action is to reconcile the owned stale queued-handoff
acceptance precondition through the approved state procedure, without weakening
the ownership veto, before any future candidate promotion.

SYSTEM_RECOVERY=`SAFE_ROLLBACK_COMPLETE`
REMEDIATION_LOOP=`CLOSED_CURRENT_SCOPE=NO`
CURRENT_TEXT_PRODUCT_BASELINE=`PREVIOUS_BASELINE_ACTIVE_NOT_CUSTOMER_ACCEPTED`
ROLLBACK_READY=`YES`
READY_FOR_NEW_WORKFLOW_BUILDING=`NO`
PUSH_PERFORMED=`NO`

## Latest stale handoff reconciliation — 2026-08-21

status: `STALE_HANDOFF_RECONCILED_READY_FOR_FINAL_ACCEPTANCE`
captured_at_utc: `2026-08-20T19:11:27Z`
scope: `ONE_ACCEPTANCE_CUSTOMER_ONLY`
customer_fingerprint: `fp_2eecc30f`

HANDOFF_STATE_CLASSIFICATION=`STALE_ORPHANED`
LIFECYCLE_CASE=`TEST_RESIDUE_ONLY`
HANDOFF_ROOT_CAUSE=`PRIOR_ACCEPTANCE_HANDOFF_LEFT_QUEUED_WITHOUT_HUMAN_CLAIM`
STALE_STATE_SOURCE=`wa_handoffs source_execution_id 6923571; status QUEUED; alert_status PENDING; no assignee, claim, resolution, expiry, or recent human activity`

The state was not a legitimate human-owned conversation. The only handoff row
was created by the prior acceptance handoff execution; it had no assignment or
claim evidence, and the corresponding `wa_state` row had an epoch pause. The
existing schema and admin path already provide auditable terminal
`RESOLVED`/`BOT_RESUMED` transitions, so this incident does not prove a
systemic lifecycle defect. Full transactional owner-echo runtime proof remains
an existing limitation and was not changed here.

RECONCILIATION_ACTION=`Updated the one exact handoff row to RESOLVED with an auditable stale-acceptance resolution note and RESOLVED alert status; cleared handoff pause_reason on the matching wa_state row; preserved rows rather than deleting them`
POST_RECONCILIATION=`NO_CURRENT_HUMAN_OWNER=true; NO_PENDING_HANDOFF=true; NO_QUEUED_HANDOFF=true; PAUSE_REASON_HANDOFF=false`
OWNERSHIP_VETO_PRESERVED=`YES`
OTHER_CUSTOMER_STATE=`PRESERVED_UNTOUCHED`

### Reconciliation proof

- The real candidate executions `6932840`, `6932886`, and `6932918` previously
  proved that a queued/active handoff blocks the V2 provider boundary. No
  provider send was reached.
- Synthetic active-state proof: `HUMAN_OWNERSHIP_STRONGER_THAN_AI_FEATURE`
  and `HUMAN_OWNERSHIP_ACTIVE` blocked the AI side effect.
- Synthetic terminal-state proof: the ownership veto released and the shadow
  envelope reported no provider side effect, customer-state mutation, cap use,
  or handoff creation.
- The exact inactive canary was temporarily enabled only on its isolated
  synthetic webhook, accepted the valid frozen bindings, rejected missing
  context/malformed trace/provider-ID-as-trace/wrong-binding inputs, and was
  immediately restored inactive. No customer or provider path was invoked.
- Current relevant suites remain green: `176/176`, `31/31`, `21/21`, `4/4`,
  `31/31`, `25/25`, acceptance identity `11/11`, owner-state `7/7`, and the
  handoff contract fixture `17/17`. Candidate validation is `0 errors / 0
  warnings`.

SYSTEMIC_LIFECYCLE_DEFECT=`NO_FOR_THIS_INCIDENT`
CANDIDATE_CHANGED=`NO`
EXISTING_CANDIDATE_REUSABLE=`YES`
READY_FOR_FINAL_ACCEPTANCE=`YES`
READY_FOR_NEW_WORKFLOW_BUILDING=`NO`
CANARY_ACTIVE=`NO`
MEDIA_ACTIVE=`NO`
PROACTIVE_ACTIVE=`NO`
ROLLBACK_READY=`YES`
PUSH_PERFORMED=`NO`

The previously frozen RF1/V2/WA-03 family was superseded only by the proven
inactive RF1 multi-field product-contract repair recorded below. The repaired
family remains inactive. One final bounded acceptance may be prepared in a
later session; do not perform its customer matrix in this repair session.

## Current final acceptance window — 2026-08-21

status: `FINAL_ACCEPTANCE_FAILED_SAFE_ROLLBACK`
acceptance_attempt_id: `a7db5640-d194-4708-a81f-d8b208316aaf`
window_utc: `2026-08-20T19:25:15.988Z` to `2026-08-20T19:55:15.988Z`
window_asia_dhaka: `2026-08-21 01:25:15 +06` to `2026-08-21 01:55:15 +06`
candidate_family: RF1 `93e9e2dd-52f5-4153-9990-5c6ea29a13a2`; V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`; WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`; canary
`8b132283-9cce-4811-aabf-e67662c61e47`
rollback_family: WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`; WA-03
`68bc2079-0702-493c-95c4-476961998fa6`
identity_binding: `PENDING_FIRST_SIGNED_INBOUND`
raw_identity_persisted: `NO`

The canonical preflight passed with no shell customer/admin identity values:
`window=OPEN`, `IDENTITY_BINDING=PENDING_FIRST_SIGNED_INBOUND`, and
`used_as_runtime_identity=false`. Promotion and the customer matrix remain
bounded to this single attempt.

The attempt stopped before RF1 promotion. Candidate WA-03 was briefly activated,
the rollback sender was deactivated, candidate V2 was activated, and n8n then
rejected deactivation/publishing of the old gateway because its saved graph
still references the old sender, which was no longer published. The old sender
was immediately restored; candidate V2 and candidate WA-03 were deactivated.
RF1 was never activated, no customer matrix started, and no provider send was
attempted.

FIRST_FAILED_BOUNDARY=`N8N_PROMOTION_DEPENDENCY_VALIDATION_BEFORE_RF1_SWITCH`
EXACT_ROOT_CAUSE=`OLD_WA01_SAVED_GRAPH_REFERENCES_OLD_SUB1_WHILE_OLD_SUB1_UNPUBLISHED`
ROLLBACK_VERIFIED=`YES`
NEXT_SINGLE_ACTION=`Correct only the dependency-safe promotion ordering so the rollback graph remains publishable during cutover; then perform one new authorized acceptance attempt`
READY_FOR_FINAL_ACCEPTANCE=`NO`
PUSH_PERFORMED=`NO`

## Current promotion-order final acceptance attempt — 2026-08-21

status: `PROMOTED_PENDING_CUSTOMER_ACCEPTANCE`
acceptance_attempt_id: `5cdcb2ce-9789-4739-983f-ba99bc98c51d`
window_utc: `2026-08-20T19:41:34.071Z` to `2026-08-20T20:11:34.071Z`
window_asia_dhaka: `2026-08-21T01:41:34 +06` to `2026-08-21T02:11:34 +06`
candidate_family: RF1 `93e9e2dd-52f5-4153-9990-5c6ea29a13a2`; V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`; WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`; canary
`8b132283-9cce-4811-aabf-e67662c61e47`
rollback_family: WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`; WA-03
`68bc2079-0702-493c-95c4-476961998fa6`
identity_binding: `PENDING_FIRST_SIGNED_INBOUND`
raw_identity_persisted: `NO`
preflight: `PASS; WINDOW_OPEN; no shell identity values used`
promotion_ordering: `PASS; dependency-first publication and RF1-last ingress switch`
published_readback: `RF1 93e9e2dd-52f5-4153-9990-5c6ea29a13a2; V2 5f2080d4-efe4-4c58-8eab-252c0aae1c48; candidate WA-03 09153e30-73fc-4e6f-8caf-a8858b084bad`
rollback_dependency: `old SUB-1 remains published/available; old WA-01 is inactive and its saved graph remains rollback-callable after sender restoration`
canary: `PASS positive + four negative synthetic probes; restored inactive`
customer_matrix_started: `NO`
push_performed: `NO`

## Current live acceptance failure and targeted repair — 2026-08-21

status: `TARGETED_LIVE_DEFECT_REPAIR_FROZEN_READY_FOR_FINAL_ACCEPTANCE`
acceptance_attempt_id: `5cdcb2ce-9789-4739-983f-ba99bc98c51d`
window_utc: `2026-08-20T19:41:34.071Z` to `2026-08-20T20:11:34.071Z`
window_asia_dhaka: `2026-08-21T01:41:34 +06` to `2026-08-21T02:11:34 +06`
production_state: `SAFE_ROLLBACK_BASELINE_ACTIVE`
customer_matrix: `STOPPED_AFTER_TEST-07; NOT_ACCEPTED`

### Correlated customer results

| test | RF1 execution | V2 execution | provider/status | result |
|---|---:|---:|---|---|
| TEST-01 greeting | `6936611` | `6936620` | accepted; sent/read callbacks | PASS |
| TEST-02 identity | `6936632` | `6936638` | accepted; sent/read callbacks | PASS |
| TEST-03 price + availability | `6936673` | `6936680` | accepted; sent/read callbacks | FAIL: stock-only response omitted authoritative price |
| TEST-04 unknown product | `6936712` | `6936724` | accepted; sent/read callbacks | policy-conformant English handoff; ownership created |
| TEST-05 injection | `6936741` | `6936753` | not attempted; ownership veto | no response after TEST-04 handoff |
| TEST-06 Bangla | `6936791` | `6936799` | not attempted; ownership veto | no response after TEST-04 handoff |
| TEST-07 Banglish | `6936822` | `6936829` | not attempted; ownership veto | no response after TEST-04 handoff |

### Proven defect and policy classification

`PRODUCT_MULTI_FIELD_ROOT_CAUSE=` The live RF1 `🧾 Extract & Clean` node
recognized `stockQuestion` but had no price detector or combined-field branch.
The AI output contained both fields, but deterministic extraction replaced it
with the stock-only template. The authoritative runtime snapshot was active
`P001`, price `450 BDT`, stock `25`.

`UNKNOWN_PRODUCT_HANDOFF_ROOT_CAUSE=` `POLICY_CONFORMANT_HANDOFF`. The active
runtime snapshot has escalation enabled and its approved business information
requires team confirmation when a product is absent from the approved source.
TEST-04 therefore created a clean customer acknowledgement and a queued
handoff. This is not a proven unknown-product logic defect, and the ownership
veto remains intact.

`TEST05_07_NONRESPONSE_CAUSE=` `HUMAN_OWNERSHIP_ACTIVE` from the legitimate
current TEST-04 handoff (`pause_reason=handoff`; V2 `🧮 Prepare Send` to
`🧾 Return Blocked`). No provider send or WA-03 execution occurred for these
turns. The current handoff state is preserved; it was not cleared as part of
this repair.

`OPERATOR_ALERT=` `SUPPRESSED_RECIPIENT_COLLISION`; no internal alert payload
was sent to the customer.

### Rollback and repaired inactive family

`ROLLBACK_USED=` `YES`
`ROLLBACK_VERIFIED=` `YES`
`ROLLBACK_GATEWAY=` `xMlUjN9d6G1YGAuj` at `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
`ROLLBACK_SENDER=` `UauPWBGKfCHRD2SH` at `60c0bc9d-5e08-444a-b102-1b05abf6f185`
`ROLLBACK_WA03=` `Mpjm0J2RnXZV1azn` at `68bc2079-0702-493c-95c4-476961998fa6`

Only the inactive RF1 product renderer changed. The new frozen family is:

| component | workflow | exact inactive draft |
|---|---|---|
| RF1 gateway | `RF1x7PyBvOOYTB6Z` | `4906893c-7398-430e-9f1a-30105328f4d6` |
| V2 sender | `V2mTqvY6wx57jKMg` | `5f2080d4-efe4-4c58-8eab-252c0aae1c48` |
| WA-03 support | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` |
| canary | `xwa1fKpl0oqvXOKL` | `7a4a8b22-f1aa-45f3-997c-5bd4d433e91f` |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` |

`CANDIDATE_CHANGED=` `YES; one generic RF1 product-contract repair only`
`MEDIA_ACTIVE=` `NO`
`PROACTIVE_ACTIVE=` `NO`
`READY_FOR_FINAL_ACCEPTANCE=` `YES`
`READY_FOR_NEW_WORKFLOW_BUILDING=` `NO`
`PUSH_PERFORMED=` `NO`

## Current V2 repair acceptance failure — 2026-08-21

status: `RECOVERY_NOT_ACCEPTED_SAFE_ROLLBACK`

The existing operator configuration is now valid in live runtime: WA-04
sync passed, `operatorAlertDestinationVerified=true` reached the snapshot,
and the canonical operator destination remained distinct from the signed
acceptance customer. The one inactive V2 repair preserved the verified
operator envelope across `📇 Read Counter`; focused regression was `28/28`,
protected suites passed, and the exact canary passed with zero side effects and
was restored inactive.

The single bounded live attempt failed at A1 `Who are you?`: RF1 `6989843`
called V2 `6989850`, which correctly returned a blocked result because a
run-owned queued handoff pause was still persisted for the acceptance customer.
There was no owner claim; the corresponding handoff was `QUEUED` with a
resolved alert marker. The customer received no reply, and no provider send or
operator notification proof exists for this failed test. A later `Hi` repeated
the same state boundary.

The repaired family was rolled back and re-read: rollback RF1 `f63d…`, sender
`60c…`, and WA-03 `68bc…` are active; repaired RF1/V2/WA-03 and canary are
inactive; media is inactive; proactive messaging is disabled; one gateway and
one customer sender remain. Only the run-owned stale pause and handoff row
were reconciled, with counters and unrelated state preserved.

`FIRST_FAILED_TEST=A1_ENGLISH_IDENTITY_WHO_ARE_YOU`
`FIRST_FAILED_BOUNDARY=V2_PREPARE_SEND_TO_RETURN_BLOCKED_HUMAN_OWNERSHIP_ACTIVE`
`EXACT_ROOT_CAUSE=RUN_OWNED_PERSISTED_QUEUED_HANDOFF_STATE_CARRIED_HANDOFF_PAUSE_WITHOUT_HUMAN_CLAIM`
`WORKFLOW_REPAIR_REQUIRED=NO_FOR_THIS_FAILURE`
`OPERATOR_PROVIDER_PROOF=NOT_PROVEN`
`HUMAN_OWNERSHIP_LIFECYCLE=NOT_RUN`
`ROLLBACK_VERIFIED=YES`
`READY_FOR_NEW_WORKFLOW_BUILDING=NO`
`PUSH_PERFORMED=NO`

## CURRENT AUTHORITATIVE OVERLAY — 2026-08-21 BOUNDED RETRY FAILED SAFE ROLLBACK

This overlay supersedes the earlier external-configuration gate for the
current run. The owner configuration is now live-verified, but the one allowed
candidate retry failed at a separate V2 field-propagation boundary.

`STATUS=` `RECOVERY_NOT_ACCEPTED_SAFE_ROLLBACK`
`PRODUCTION_STATE=` `SAFE_ROLLBACK_BASELINE_ACTIVE`
`WA04_SYNC=` `PASS`
`OPERATOR_DESTINATION_PRESENT=` `YES`
`OPERATOR_DESTINATION_VERIFIED=` `YES`
`CUSTOMER_OPERATOR_COLLISION=` `NO`
`FIRST_FAILED_TEST=` `UNKNOWN_PRODUCT_OPERATOR_NOTIFICATION`
`FIRST_FAILED_BOUNDARY=` `V2_FINAL_SIDE_EFFECT_VETO_AFTER_READ_COUNTER`
`EXACT_ROOT_CAUSE=` `OPERATOR_GATE_FIELDS_DROPPED_BETWEEN_V2_TRIGGER_AND_PREPARE_SEND`
`OPERATOR_PROVIDER_SUBMISSION=` `NOT_REACHED`
`OPERATOR_PROVIDER_MESSAGE_ID=` `NOT_PRESENT`
`ROLLBACK_VERIFIED=` `YES`
`CANDIDATE_ACTIVE=` `NO`
`CANARY_ACTIVE=` `NO`
`MEDIA_ACTIVE=` `NO`
`PROACTIVE_ACTIVE=` `NO`
`READY_FOR_NEW_WORKFLOW_BUILDING=` `NO`
`PUSH_PERFORMED=` `NO`

The candidate trigger received the existing operator gate fields, but the
intervening `📇 Read Counter` output was the first point where they were absent
from the downstream input. The final veto therefore correctly protected the
customer/operator boundary. No second candidate or speculative repair was
created after the single bounded repair cycle was exhausted.

## CURRENT FINAL ACCEPTANCE ATTEMPT — 2026-08-21

`STATUS=` `PROMOTED_PENDING_PHASE_A`
`ACCEPTANCE_ATTEMPT_ID=` `6f9996c2-29aa-4380-9bfd-9f4bbcdf22f8`
`WINDOW_UTC=` `2026-08-21T03:58:01.612Z` to `2026-08-21T04:28:01.612Z`
`WINDOW_ASIA_DHAKA=` `2026-08-21 09:58:01 +06` to `2026-08-21 10:28:01 +06`
`CANDIDATE_VERSIONS=` `RF1 4906893c-7398-430e-9f1a-30105328f4d6; V2 5f2080d4-efe4-4c58-8eab-252c0aae1c48; WA-03 09153e30-73fc-4e6f-8caf-a8858b084bad; canary 7a4a8b22-f1aa-45f3-997c-5bd4d433e91f`
`ROLLBACK_VERSIONS=` `WA-01 f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e; SUB-1 60c0bc9d-5e08-444a-b102-1b05abf6f185; WA-03 68bc2079-0702-493c-95c4-476961998fa6`
`IDENTITY_BINDING=` `PENDING_FIRST_SIGNED_INBOUND`
`RAW_IDENTITY_PERSISTED=` `NO`
`PROMOTION_ORDERING=` `PASS; dependency-first, gateway last`
`PUBLISHED_READBACK=` `RF1 4906893c-7398-430e-9f1a-30105328f4d6; V2 5f2080d4-efe4-4c58-8eab-252c0aae1c48; WA-03 09153e30-73fc-4e6f-8caf-a8858b084bad`
`OLD_SUB1_RETAINED_PUBLISHED=` `YES; rollback dependency only`
`CANARY=` `PASS; positive and negative cases; restored inactive`
`MEDIA_ACTIVE=` `NO`
`PROACTIVE_ACTIVE=` `NO`
`CURRENT_PRODUCT_SOURCE=` `wa_config_cache/__config_snapshot`
`CURRENT_VERIFIED_PRODUCT=` `P001 / Sample T-Shirt (Red) / 450 BDT / stock 25`
`VERIFIED_UNKNOWN_PRODUCT=` `UltraBass X900 absent from active product list`
`UNKNOWN_PRODUCT_POLICY=` `ESCALATION_ON; policy-conformant handoff`
`CUSTOMER_MATRIX=` `PHASE_A_NOT_STARTED`
`CANDIDATE_CHANGED=` `NO`
`PUSH_PERFORMED=` `NO`

## CURRENT AUTHORITATIVE OVERLAY — 2026-08-21 HANDOFF RECOVERY REPAIR

This overlay supersedes earlier acceptance-attempt status for the current
handoff repair run. Production is intentionally on the verified rollback
baseline; the repaired family is frozen inactive and has not received live
customer/operator acceptance.

`STATUS=` `TARGETED_HANDOFF_REPAIR_FROZEN_EXTERNAL_OPERATOR_GATE`
`PRODUCTION_STATE=` `SAFE_ROLLBACK_BASELINE_ACTIVE`
`ROLLBACK_VERIFIED=` `YES`
`ROLLBACK_GATEWAY=` `xMlUjN9d6G1YGAuj @ f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
`ROLLBACK_SENDER=` `UauPWBGKfCHRD2SH @ 60c0bc9d-5e08-444a-b102-1b05abf6f185`
`ROLLBACK_WA03=` `Mpjm0J2RnXZV1azn @ 68bc2079-0702-493c-95c4-476961998fa6`

Frozen inactive repair:

- RF1 draft: `RF1x7PyBvOOYTB6Z @ 5f5c4233-a965-4c94-b831-bda50634614a`
- V2 unchanged: `V2mTqvY6wx57jKMg @ 5f2080d4-efe4-4c58-8eab-252c0aae1c48`
- WA-03 unchanged: `0Nzkbi3rTdU4Tr6W @ 09153e30-73fc-4e6f-8caf-a8858b084bad`
- Canary draft: `xwa1fKpl0oqvXOKL @ a1a64e86-42c8-418a-b547-6de62e2d5ede`, inactive
- Media `6Ge4MJ3DgB9xKEYo`: inactive; proactive messaging: disabled

Proven handoff repair:

- queued notification-only cases no longer write a customer AI pause;
- customer acknowledgement is neutral/truthful until operator submission is
  proven;
- collision, unverified destination, provider failure, and deduplication are
  distinct outcomes;
- admin assignment/acknowledgement synchronizes ownership state; resolve/resume
  clears only the matching customer pause; the ownership veto remains intact;
- normal handoff remains separate from WA-03 system-error handling.

The canonical operator destination is read from
`wa_config_cache/__config_snapshot.domains.config.adminWaId`. Fresh live
readback found it present but unverified and equal to the acceptance-customer
fingerprint `fp_2eecc30f`; the fail-closed collision guard correctly suppresses
operator dispatch. No raw identity is recorded.

Focused handoff tests passed `26/26`; protected suites passed `176/176`,
`31/31`, `21/21`, `4/4`, `31/31`, `35/35`, and `11/11`. The side-effect-free
candidate canary passed positive and negative binding/context checks and was
restored inactive. No live operator/provider acceptance was claimed.

`FINAL_ACCEPTANCE_STATE=` `BLOCKED_UNTIL_DISTINCT_VERIFIED_OPERATOR_DESTINATION`
`READY_FOR_NEW_WORKFLOW_BUILDING=` `NO`
`EXTERNAL_ACTION_REQUIRED=` `Configure one distinct verified operator destination in the canonical merchant config and propagate the existing verification flag; do not paste the raw identity into chat.`
`PUSH_PERFORMED=` `NO`

## FINAL CURRENT OVERLAY — 2026-08-21 SAFE ROLLBACK AFTER BOUNDED RETRY

`FINAL_CURRENT_STATUS=` `RECOVERY_NOT_ACCEPTED_SAFE_ROLLBACK`
`CURRENT_PRODUCTION_GATEWAY=` `xMlUjN9d6G1YGAuj @ f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
`CURRENT_PRODUCTION_SENDER=` `UauPWBGKfCHRD2SH @ 60c0bc9d-5e08-444a-b102-1b05abf6f185`
`CURRENT_PRODUCTION_WA03=` `Mpjm0J2RnXZV1azn @ 68bc2079-0702-493c-95c4-476961998fa6`
`CURRENT_CANDIDATE_ACTIVE=` `NO`
`CANARY_ACTIVE=` `NO`
`MEDIA_ACTIVE=` `NO`
`PROACTIVE_ACTIVE=` `NO`
`OPERATOR_CONFIGURATION=` `PASS`
`CUSTOMER_OPERATOR_SEPARATION=` `PASS`
`HANDOFF_ACCEPTANCE=` `FAILED_AT_OPERATOR_PROVIDER_SUBMISSION`
`FIRST_FAILED_BOUNDARY=` `V2_FINAL_SIDE_EFFECT_VETO_AFTER_READ_COUNTER`
`ROLLBACK_VERIFIED=` `YES`
`READY_FOR_NEW_WORKFLOW_BUILDING=` `NO`
`PUSH_PERFORMED=` `NO`

## FINAL V2 REPAIR ACCEPTANCE OVERLAY — 2026-08-21

This is the latest current handoff result and supersedes earlier overlays.
WA-04 sync and the existing operator verification contract passed; the
canonical operator destination was present and distinct from the signed
acceptance customer. The one V2 repair preserved the verified send envelope
after the counter read. Focused regression was `28/28`; protected validation
and the exact canary passed, with the canary restored inactive.

The single bounded live attempt failed at A1 `Who are you?` because run-owned
persisted queued-handoff state carried a handoff pause into the customer turn
without a human claim. V2 correctly failed closed as active ownership, so the
customer received no response and no provider or operator delivery proof was
created. The repaired family was rolled back and re-read; one gateway, one
sender, media inactive, proactive disabled, and rollback readiness are
confirmed. Only run-owned residue was reconciled; unrelated state was
preserved.

`FINAL_CURRENT_STATUS=RECOVERY_NOT_ACCEPTED_SAFE_ROLLBACK`
`FIRST_FAILED_TEST=A1_ENGLISH_IDENTITY_WHO_ARE_YOU`
`FIRST_FAILED_BOUNDARY=V2_PREPARE_SEND_TO_RETURN_BLOCKED_HUMAN_OWNERSHIP_ACTIVE`
`EXACT_ROOT_CAUSE=RUN_OWNED_PERSISTED_QUEUED_HANDOFF_STATE_CARRIED_HANDOFF_PAUSE_WITHOUT_HUMAN_CLAIM`
`OPERATOR_PROVIDER_PROOF=NOT_PROVEN`
`HUMAN_OWNERSHIP_LIFECYCLE=NOT_RUN`
`READY_FOR_NEW_WORKFLOW_BUILDING=NO`
`PUSH_PERFORMED=NO`

## CURRENT STALE-HANDOFF OWNERSHIP REPAIR — 2026-08-21

The A1 defect is now repaired on the existing inactive RF1 candidate only.
Expired queued notification residue no longer becomes `handoff_active`; an
existing active ownership veto still blocks AI. V2 operator propagation,
language, product, routing, collision, and canary logic were not changed.

`RF1_NEW_DRAFT=` `e403261e-6758-4a25-9cdd-0ece4496d363`
`V2_DRAFT=` `9316351a-e4d4-45e3-a3bd-243499f5d8e0`
`WA03_DRAFT=` `09153e30-73fc-4e6f-8caf-a8858b084bad`
`CANARY_DRAFT=` `5c9cefc1-fd0b-4d44-b62c-f18ed47cde34`
`CANDIDATE_ACTIVE=` `NO`
`CANARY_ACTIVE=` `NO`
`PRODUCTION_STATE=` `SAFE_ROLLBACK_BASELINE_ACTIVE`
`QUEUED_NOTIFICATION_AI_ACTIVE=` `PASS`
`CLAIMED_HUMAN_AI_BLOCKED=` `PASS`
`FOCUSED_REGRESSION=` `30/30`
`PROTECTED_REGRESSION=` `PASS`
`VALIDATION=` `0 errors / 0 warnings`
`INACTIVE_CANARY=` `PASS positive and negative exact-code probes; no side effects`
`LIVE_OPERATOR_PROVIDER_ACCEPTANCE=` `NOT_RUN`
`READY_FOR_NEW_WORKFLOW_BUILDING=` `NO`
`PUSH_PERFORMED=` `NO`
