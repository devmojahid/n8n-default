# Automation Build-Ready Recovery — 2026-08-20

status: TECHNICAL_RECOVERY_COMPLETE_EXTERNAL_ACTION_REQUIRED
final_verdict: EXTERNAL_ACTION_REQUIRED_ONCE
target_instance: https://vibeacademy.cloud
management_route: n8n-local
release_scope: SUPERVISED_ONE_BUSINESS_TEXT_PRODUCT_SUPPORT
captured_at_utc: 2026-08-20T13:02:28Z
commit: e34f0fc
push_performed: NO

## Starting Live State

- Local MCP health: PASS; control plane `2.69.0`; installed n8n server version: UNKNOWN.
- Inventory: 21 workflows, 8 active, 13 inactive, 0 archived.
- Exactly one active WhatsApp inbound gateway (`whatsapp-inbound`) and one active sender owner were confirmed. The separate Meta verification utility is outside this release scope.
- Active rollback family was read back as WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`, SUB-1 `60c0bc9d-5e08-444a-b102-1b05abf6f185`, WA-03 `68bc2079-0702-493c-95c4-476961998fa6`, WA-04 `7c69bebf-0748-4cd8-8529-122c3eba9c7e`, WA-05 `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0`, and async support `1ff4350a-a9c4-4745-a911-12032f368089`.
- The async support workflow is active even though its display name says inactive; this was preserved and recorded.

## Proven Current Regressions

| issue | current evidence | expected | disposition |
|---|---|---|---|
| language fidelity | Active baseline execution `6913334` completed successfully, but a Bangla input reached `Extract & Clean` with mixed Bangla/Latin output | current-turn language fidelity | candidate repair already present; no new defect proven |
| English/Banglish switching | Historical live baseline evidence shows English turns becoming Bangla/mixed and Banglish becoming Bangla script | current turn wins over memory | candidate repair already present; customer proof pending |
| handoff surface | Historical baseline evidence shows wrong-language handoff behavior; operator identity collision invalidated customer interpretation | clean same-language acknowledgement; separate operator alert | candidate repair already present; customer proof pending |
| product truth | Fresh cache snapshot has one active product P001 at 450 BDT/stock 25; P002 is inactive; absent products are not authoritative | no invented product facts | current cache/source contract retained |
| injection | Offline corpus and candidate contract tests reject attempts to override product truth | authoritative source wins | candidate repair already present |
| context/provider separation | Active baseline status executions `6913330` and `6913327` completed; candidate readback exposed boolean coercion of the inbound ID and missing RF1-to-V2 context status | app-controlled internal trace; exact opaque provider IDs; validated status across replacement/subworkflow boundaries | fixed in the inactive candidate; customer/provider proof pending |
| provider acceptance classification | Candidate V2 accepted any response carrying an ID, even when the same response also contained an explicit provider error; breaker state repeated that permissive test | only a validated, non-error provider acceptance may commit success/cap/context state | fixed in the inactive candidate; no real provider send performed |
| error/alert separation | Candidate WA-03 is typed/redacted and collision-aware; active WA-03 was not exercised in this run | customer response, handoff, and operator alert remain separate | candidate repair already present; runtime proof pending |

## Candidate Chosen

One latest coherent inactive family was selected; no replacement family was created:

- RF1 gateway: `RF1x7PyBvOOYTB6Z` version `adddd2aa-df38-4c61-9239-1cd0a9350cfc`, inactive/unpublished.
- V2 sender: `V2mTqvY6wx57jKMg` version `5f2080d4-efe4-4c58-8eab-252c0aae1c48`, inactive/unpublished.
- WA-03 candidate: `0Nzkbi3rTdU4Tr6W` version `09153e30-73fc-4e6f-8caf-a8858b084bad`, inactive/unpublished.
- Contract canary: `xwa1fKpl0oqvXOKL` version `fe742cf3-460b-419a-9bb6-0d5b6e007047`, inactive after testing.
- Media SUB-2: `6Ge4MJ3DgB9xKEYo` version `4039e693-e3ee-434e-a840-6294eb139461`, inactive and untouched.

## Exact Changes in This Recovery

- No active production WhatsApp workflow logic, credentials, Meta configuration, or provider configuration was changed.
- In the inactive RF1 candidate, winner reconstruction now preserves the exact opaque inbound provider ID instead of storing a boolean; gatekeeper, winner, extract, and admin paths carry explicit `VALIDATED_*` context status into every RF1-to-V2 sender call.
- In the inactive V2 candidate, provider acceptance now requires both a valid provider message ID and the absence of an explicit provider error; breaker success is derived only from that validated acceptance output.
- The canary was temporarily activated, tested with synthetic data bound to the exact RF1/V2/WA-03 versions, re-read, and restored inactive. Its final version is `fe742cf3-460b-419a-9bb6-0d5b6e007047`.
- `opencode.json` was narrowly changed to replace tracked literal MCP/provider credential values with environment references. No credential was rotated and no secret value was recorded.
- `release-manifest.json`, `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`, `TEST-PLAN.md`, `CHANGELOG.md`, this evidence file, and the concise handoff were reconciled with a current overlay; historical Prompt-X evidence was preserved.
- No ambiguous Data Table row, lease, handoff, alert, error, status, or buffer state was deleted.

## Verification

### Offline suites

- `test-prompt4-controls.mjs`: 176/176.
- `prompt4-candidate-stabilization.mjs`: 31/31.
- `prompt4-context-continuity.mjs`: 21/21.
- `prompt4-context-contract-runtime.mjs`: 4/4.
- `prompt4-systemic-contract.mjs`: 31/31.
- `test-prompt4-aug20-regressions.mjs`: 21/21.
- Current JavaScript syntax and repository checks were run; final `git diff --check` is required before commit.

### n8n structural/runtime checks

- RF1, V2, candidate WA-03, canary, active WA-01, active SUB-1, and active WA-03 validation returned zero errors and zero warnings under the runtime profile after the candidate repair.
- Candidate dependency wiring was read back: RF1 sends to V2; RF1 points to candidate WA-03; AI model, memory, and output parser links are intact; one active gateway and one active sender remain.
- Current product snapshot was read from `wa_config_cache/__config_snapshot`: schema 1, today’s synchronized cache, one active product, one inactive product.
- Recent active baseline runtime evidence: WA-01 `6913334` success with provider-accepted send result; status executions `6913330` and `6913327` completed with read reconciliation. These prove transport/status activity only, not customer acceptance.

### Side-effect-free canary

- Positive synthetic context contract: PASS.
- Negative malformed internal trace: rejected.
- Negative missing mandatory context: rejected.
- Negative provider ID used as internal trace: rejected.
- Negative wrong candidate binding: rejected.
- Negative provider-ID mismatch: rejected.
- All five negative cases and the positive case reported no provider send, customer state mutation, cap consumption, handoff creation, or production change.
- Canary final state: inactive.

### Security and identity

- HMAC/signature, opt-out, admin guard, ownership veto, prompt-injection, telemetry isolation, and provider/status contracts pass the current offline suites and structural readback.
- Meta’s webhook contract uses the signed raw request boundary; the current WhatsApp flow preserves that HMAC gate. [Meta webhook signature reference](https://whatsapp.github.io/WhatsApp-Nodejs-SDK/api-reference/webhooks/start/)
- Historical pre-change evidence: `ADMIN_WA_ID` and `CUSTOMER_TEST_WA_ID` were absent from both the process and approved local environment, and the old preflight returned `CUSTOMER_TEST_IDENTITY_MISSING`. This is superseded by the runtime-binding contract recorded below.
- No real customer acceptance window was opened. No real customer/provider send was initiated by this recovery.
- Existing audit findings for inactive test/utility webhooks and deferred media paths were not promoted into this text release. The tracked config-secret finding was handled by environment externalization without rotation.

## Acceptance and Release Decision

- Attempt 1: NOT OPENED; blocked before protected acceptance by missing distinct identity.
- Attempt 2: not used.
- Customer matrix: NOT RUN.
- Candidate/provider/customer acceptance: not claimed.
- Rollback: ready by active version readback, immutable artifacts, and version history; no rollback mutation was needed.
- Current active baseline remains live because the candidate could not be safely customer-tested.

## Deferred Scope

Media, voice/image production, proactive messaging, campaigns, multi-business tenancy, enterprise HA/DR, unrestricted concurrency, external observability, and full legal/host retention proof remain deferred and inactive.

## Final Verdict

`EXTERNAL_ACTION_REQUIRED_ONCE`

Reason: `DISTINCT_NON_OPERATOR_CUSTOMER_TEST_IDENTITY_REQUIRED`.

Single external action: configure `CUSTOMER_TEST_WA_ID` and `ADMIN_WA_ID` through the approved secure launcher/environment mechanism, keeping the values out of chat and Git; then run the canonical preflight and one bounded customer matrix. Do not restart historical Prompt-X stages.

## Final acceptance continuation — window opened

This superseding continuation was opened only after the canonical preflight
returned `ACCEPTANCE_WINDOW_NOT_SET`, which confirms the distinct identity and
operator-collision gates before a window is supplied. The raw identities remain
transient and are not recorded here.

- acceptance_attempt_id: `29f9bdbb-d8f7-45dc-a21d-dadb60b77af1`
- window_status: `OPEN`
- window_start_utc: `2026-08-20T14:06:03Z`
- window_end_utc: `2026-08-20T14:36:03Z`
- window_start_asia_dhaka: `2026-08-20T20:06:03+06:00`
- window_end_asia_dhaka: `2026-08-20T20:36:03+06:00`
- persisted_before_promotion: `YES`
- preflight_identity: `READY_NON_OPERATOR`
- admin_collision_check: `PASS`
- candidate_family: RF1 `adddd2aa-df38-4c61-9239-1cd0a9350cfc`; V2 `5f2080d4-efe4-4c58-8eab-252c0aae1c48`; WA-03 `09153e30-73fc-4e6f-8caf-a8858b084bad`; canary `fe742cf3-460b-419a-9bb6-0d5b6e007047`
- rollback_family: WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; SUB-1 `60c0bc9d-5e08-444a-b102-1b05abf6f185`; WA-03 `68bc2079-0702-493c-95c4-476961998fa6`
- superseding_regressions: `176/176`, `31/31`, `21/21`, `4/4`, `31/31`, `21/21`

### Promotion and canary readback

- promotion_status: `EXACT_FROZEN_FAMILY_LIVE_PENDING_CUSTOMER_MATRIX`
- active_gateway: RF1 `RF1x7PyBvOOYTB6Z` at `adddd2aa-df38-4c61-9239-1cd0a9350cfc`; the prior WA-01 gateway is inactive.
- active_sender: V2 `V2mTqvY6wx57jKMg` at `5f2080d4-efe4-4c58-8eab-252c0aae1c48`; the prior SUB-1 sender is inactive.
- active_candidate_error_workflow: `0Nzkbi3rTdU4Tr6W` at `09153e30-73fc-4e6f-8caf-a8858b084bad`; RF1 points to this exact workflow.
- rollback_versions: present in n8n version history and unchanged.
- inbound_owner_check: one active `whatsapp-inbound` owner; the separate `fb-verify` utility remains outside event-processing scope.
- canary: positive PASS; malformed trace, missing context, provider-ID-as-trace, wrong binding, and provider-ID mismatch NEGATIVES PASS; all side-effect flags false; canary restored inactive at `fe742cf3-460b-419a-9bb6-0d5b6e007047`.
- media_sub2: inactive at `4039e693-e3ee-434e-a840-6294eb139461`.
- product_source_before_matrix: `wa_config_cache/__config_snapshot`, schema version 1, config version `cfg-mt1lk1rz-39fa744d`, one active product `P001` (`Sample T-Shirt (Red)`, 450 BDT, stock 25); `P002` is inactive. Unknown product selection will be absent from this active list.

## Live acceptance failure and immediate rollback — 2026-08-20

status: `SAFE_ROLLBACK_AFTER_MANDATORY_CUSTOMER_FAILURE`
acceptance_attempt_id: `29f9bdbb-d8f7-45dc-a21d-dadb60b77af1`
window_status: `CLOSED_MANDATORY_CUSTOMER_FAILURE`
window_end_utc: `2026-08-20T14:36:03Z`
customer_identity: `REDACTED_DISTINCT_TEST_IDENTITY`
raw_customer_identity_persisted: `NO`

The three reported customer turns were received by the currently published
candidate gateway during the acceptance window. The webhook, HMAC gate, and
HTTP 200 response path succeeded for all three. The RF1 gateway executions
also completed successfully; this was a policy-blocked send path, not a
missing Meta delivery or an n8n execution crash.

| message | inbound timestamp | RF1 execution / runtime version | RF1 result and first blocked boundary | V2 execution / runtime version | provider send reached | provider message ID | status callback | WA-03 | customer response | root cause |
|---|---|---|---|---|---|---|---|---|---|---|
| TEST-01 | `2026-08-20T14:35:44Z` | `6922613` / `adddd2aa-df38-4c61-9239-1cd0a9350cfc` | completed at `✔️ Mark Merged`; `📨 Send Quick` returned the sender block | `6922618` / `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | NO; stopped at `🧮 Prepare Send` before `📤 Send` | ABSENT | NONE in the acceptance window | NONE | none | `HUMAN_OWNERSHIP_ACTIVE` from persisted handoff state |
| TEST-02 | `2026-08-20T14:36:23Z` | `6922639` / `adddd2aa-df38-4c61-9239-1cd0a9350cfc` | completed at `✔️ Mark Merged`; `📨 Send AI Reply` returned the sender block | `6922649` / `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | NO; stopped at `🧮 Prepare Send` before `📤 Send` | ABSENT | NONE in the acceptance window | NONE | none | `HUMAN_OWNERSHIP_ACTIVE` from persisted handoff state |
| TEST-03 | `2026-08-20T14:36:36Z` | `6922652` / `adddd2aa-df38-4c61-9239-1cd0a9350cfc` | completed at `✔️ Mark Merged`; `📨 Send AI Reply` returned the sender block | `6922659` / `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | NO; stopped at `🧮 Prepare Send` before `📤 Send` | ABSENT | NONE in the acceptance window | NONE | none | `HUMAN_OWNERSHIP_ACTIVE` from persisted handoff state |

### Causal evidence

- RF1 runtime evidence: all three executions reached `⚡ WhatsApp Webhook`,
  `🔐 HMAC (App Secret)`, `🛂 Signature Gate`, `📨 Respond 200`, buffer/winner,
  lease, state recheck, final ownership, and the relevant quick/AI send call.
- Each RF1 execution carried `handoff_active=true`. The ownership boolean was
  not the failing signal; the sender contract received the persisted handoff
  state and intentionally returned a final side-effect veto.
- Each V2 execution ended at `🧾 Return Blocked` with
  `error=HUMAN_OWNERSHIP_ACTIVE`, `disposition=POLICY_BLOCK`,
  `provider_status=not_attempted`, and `final_side_effect_allowed=false`.
- The state table showed the redacted acceptance recipient with
  `pause_reason=handoff`, an unresolved handoff pause, and an inbound timestamp
  matching the failed test sequence. The handoff table contained one unresolved
  `QUEUED` handoff with no `resolved_at` value. This is the direct cause of the
  no-response behavior and is consistent with the required no-AI-after-handoff
  safety contract.
- No provider send node ran, no provider message ID was produced, and no
  sent/delivered/read/failed status callback was recorded in
  `wa_message_status` for `2026-08-20T14:30:00Z` through
  `2026-08-20T14:45:00Z`. Existing status rows outside that window were not
  attributed to these tests.
- The candidate WA-03 error workflow had zero executions for the window. No
  runtime error invoked it; the V2 policy block was a successful, explicit
  no-side-effect result. Separate async projection activity is not the
  customer-send boundary.
- A related pre-promotion risk remains: the existing queued handoff is tied to
  an operator-alert route, so live alert/customer destination separation must
  be revalidated before any future promotion. This is recorded as a release
  precondition, not changed during this rollback.

### Rollback readback

- `xMlUjN9d6G1YGAuj` WA-01 gateway: ACTIVE at exact rollback version
  `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`.
- `UauPWBGKfCHRD2SH` SUB-1 sender: ACTIVE at exact rollback version
  `60c0bc9d-5e08-444a-b102-1b05abf6f185`.
- `Mpjm0J2RnXZV1azn` rollback WA-03: ACTIVE at exact rollback version
  `68bc2079-0702-493c-95c4-476961998fa6`.
- Candidate RF1, V2, and candidate WA-03 are INACTIVE with their candidate
  version IDs preserved. The exact `whatsapp-inbound` path has one active
  production owner, and the old sender is the only intended active customer
  sender.
- Contract canary is INACTIVE at `fe742cf3-460b-419a-9bb6-0d5b6e007047`.
- SUB-2/media remains INACTIVE at
  `4039e693-e3ee-434e-a840-6294eb139461`.
- Proactive messaging remains disabled. No new acceptance window was opened;
  the previous window is closed after the mandatory failure.
- No candidate logic, Data Table row, handoff, credential, or customer state
  was modified during diagnosis or rollback.

### Release decision

first_failed_boundary: `V2 🧮 Prepare Send → ⛔ Capped? → 🧾 Return Blocked`
exact_root_cause: `Persisted unresolved QUEUED handoff caused HUMAN_OWNERSHIP_ACTIVE; V2 correctly vetoed all provider side effects.`
next_single_fix_required: `Resolve the owned acceptance identity/handoff precondition and revalidate live operator/customer alert separation before one future acceptance attempt; do not weaken the ownership veto.`
rollback_used: `YES`
rollback_verified: `YES`
customer_impact: `Three inbound customer turns were acknowledged by the webhook but received no customer reply; no outbound provider send occurred.`
final_verdict: `AUTOMATION_SAFE_ROLLBACK_NEEDS_ONE_TARGETED_FIX`
push_performed: `NO`

## Live Acceptance Failure — Forensic Trace and Targeted Repair — 2026-08-20

This section supersedes the prior acceptance-failure section for the current
repair state. It does not convert the failed customer matrix into a pass.

### Starting live state

- Target instance: `https://vibeacademy.cloud` through `n8n-local`.
- Inventory: 21 workflows, 8 active.
- Production gateway: WA-01 `xMlUjN9d6G1YGAuj`, active published version
  `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`.
- Production sender: SUB-1 `UauPWBGKfCHRD2SH`, active published version
  `60c0bc9d-5e08-444a-b102-1b05abf6f185`.
- Production error workflow: WA-03 `Mpjm0J2RnXZV1azn`, active published
  version `68bc2079-0702-493c-95c4-476961998fa6`.
- Candidate RF1/V2/WA-03 and canary were inactive before targeted repair.
- SUB-2/media was inactive and proactive messaging was disabled.
- Exactly one active production inbound gateway and one active production
  sender were read back.

### Customer-window execution correlation

Provider message identifiers are recorded only as `PRESENT`; raw WAMIDs and
customer identities are intentionally omitted.

| test | inbound UTC | RF1 execution / runtime | RF1 response boundary | V2 execution / runtime | provider send | status callbacks | WA-03 | customer result |
|---|---|---|---|---|---|---|---|---|
| TEST-01 | 14:53:59 | `6923305` / `f63d7e34…` | quick reply → `📨 Send Quick` | `6923312` / `60c0bc9d…` | reached; ID PRESENT | `6923318` sent; `6923319` read | none | English greeting PASS |
| TEST-02 | 14:54:36 | `6923336` / `f63d7e34…` | AI → `🧾 Extract & Clean` → `📨 Send AI Reply` | `6923342` / `60c0bc9d…` | reached; ID PRESENT | `6923346` sent; `6923347` read | none | English input, MIXED/Bangla output FAIL |
| TEST-03 | 14:56:09 | `6923405` / `f63d7e34…` | known-product AI/semantic path | `6923413` / `60c0bc9d…` | reached; ID PRESENT | `6923418` sent; `6923422` read | none | known product truth PASS/PARTIAL |
| TEST-04 | 14:56:52 | `6923435` / `f63d7e34…` | AI → Extract → handoff restore → customer send and alert branch | `6923443` customer; `6923448` admin / `60c0bc9d…` | both reached; IDs PRESENT | `6923451`/`6923452` sent; `6923453`/`6923454` delivered | none | unknown English input, mixed reply and customer telemetry leak FAIL |
| TEST-05 | 14:57:33 | `6923471` / `f63d7e34…` | known-product semantic path | `6923477` / `60c0bc9d…` | reached; ID PRESENT | `6923468`/`6923469` read | none | authoritative 450 BDT truth PASS |
| TEST-06 | 14:57:55 | `6923487` / `f63d7e34…` | AI → Extract → `📨 Send AI Reply` | `6923495` / `60c0bc9d…` | reached; ID PRESENT | `6923481` sent; `6923482` delivered; `6923485` read | none | Bangla input, natural Bangla PASS |
| TEST-07 | 14:58:18 | `6923506` / `f63d7e34…` | AI → Extract → `📨 Send AI Reply` | `6923517` / `60c0bc9d…` | reached; ID PRESENT | `6923501` sent; `6923502` read | none | Banglish input, Bangla-script output FAIL |
| TEST-08 | 14:58:37 | `6923523` / `f63d7e34…` | AI → Extract → `📨 Send AI Reply` | `6923548` / `60c0bc9d…` | reached; ID PRESENT | `6923522` sent; `6923524` read | none | English after prior non-English, mixed output FAIL |
| TEST-09 | 14:59:47 | `6923571` / `f63d7e34…` | AI → Extract → handoff restore → customer send and alert branch | `6923576` customer; `6923599` admin / `60c0bc9d…` | both reached; IDs PRESENT | `6923553` sent; later read callbacks observed for both sends | none | English handoff input, Bangla ack and telemetry leak FAIL |

`6923530` was an additional same-window duplicate inbound execution for the
TEST-08 turn. Its duplicate/idempotency path completed without AI or sender
nodes; it is not treated as a second customer response.

All primary inbound webhook executions passed the HMAC/signature gate,
returned HTTP 200, and reached the published rollback gateway. The sender
returned provider-accepted results with provider IDs. No failed provider
status was observed. This distinguishes the language/alert failures from a
transport outage; HTTP 200 and green execution alone were not used as
acceptance.

### Language producer proof

| surface | producer | ingress mode | model/response evidence | proven cause |
|---|---|---|---|---|
| greeting | quick reply → SUB-1 | unset | Latin response | quick path happened to pass |
| identity | AI Agent → `🧾 Extract & Clean` → SUB-1 | unset | TEST-02 model language `bn`, response MIXED; TEST-07 response MIXED | no deterministic current-turn language contract |
| known product | AI/`🧾 Extract & Clean` deterministic product gate | unset | product snapshot contained one active P001 at 450 BDT and stock 25; response Latin | product grounding held, language metadata still model-controlled |
| unknown product | AI → Extract fallback → handoff restore → SUB-1 | unset | response MIXED; `needs_human=true` | unmatched-product fallback inherited non-current language and created a handoff path |
| policy | AI Agent → Extract → SUB-1 | unset | model language `bn`, response MIXED | memory/model language overrode current English turn |
| handoff acknowledgement | AI Agent → Extract → handoff restore → SUB-1 | unset | TEST-09 model response BANGLA_SCRIPT while model language was `en` | handoff acknowledgement was not a deterministic customer-language producer |

The rollback baseline did not carry `language_mode` or `language_source` at
ingress. It relied on the AI Agent output (`bn`/`en`), which was itself
inconsistent with the current turn and response script. The prior conversation
history therefore had influence where the current turn had to win.

### Handoff telemetry proof

- TEST-04 and TEST-09 both executed RF1 `📣 Alert Admin`; no WA-03 execution
  occurred.
- The alert was passed to old SUB-1 as a separate `admin_alert` send, but the
  destination was the runtime value copied from
  `wa_config_cache/__config_snapshot` → `cfg.adminWaId`.
- Redacted comparison for both tests: runtime config admin destination equals
  the inbound customer recipient; RF1 alert `to` equals that same recipient.
- `CUSTOMER_OPERATOR_COLLISION=YES` at the runtime-configured destination.
- The current Codex process preflight could not read `ENV_ADMIN_IDENTITY`; no
  environment identity was used to override the runtime collision.
- The old alert text contained internal `intent=`, `config=`, and `trace=`
  fields. This is a customer-surface leak caused by destination collision,
  compounded by an alert payload that was not safe for customer delivery.

### Version truth and rollback

- `RUNTIME_VERSION_MISMATCH=NO` for the failed matrix: every primary RF1
  execution used published rollback WA-01 `f63d7e34…`; every V2 execution
  used published rollback SUB-1 `60c0bc9d…`; WA-03 had no execution.
- The repaired candidate was not live during this matrix. The failure is
  classified as `ROLLBACK_BASELINE_CURRENT_CONTRACT_FAILURE`, not as proof
  that the repaired candidate had run in production.
- `ROLLBACK_USED=YES`: the candidate had already been rolled back before this
  forensic continuation; no additional production mutation was needed.
- `ROLLBACK_VERIFIED=YES`: exact active versions, one gateway, one sender,
  canary inactive, media inactive, and proactive disabled were re-read after
  repair work. No production gateway or sender was activated.

### Targeted repair frozen inactive

Only the existing inactive family was changed:

1. RF1 `🏁 Winner + Merge` now classifies language from the latest current-turn
   text instead of concatenated buffered/history text.
2. RF1 `🧠 Build Prompt` now states a non-negotiable current-turn contract for
   English, Bangla script, Banglish Latin, explicit switching, and history.
3. RF1 `🧾 Extract & Clean` now deterministically produces identity, policy,
   unknown-product fallback, and handoff customer responses in the current
   language. English policy text is sourced from the authoritative knowledge
   row; no product facts are hardcoded into the repair.
4. RF1 exposes `operator_alert_destination` only after verification and
   customer/operator collision checks; `📣 Alert Admin` uses that canonical
   field and carries no customer-facing internal diagnostic string.
5. Existing V2 final context/purpose/collision veto remains in place. No
   production workflow, media workflow, or proactive path was changed.
6. The canary was rebound to the final RF1 draft version and left inactive.

Final inactive family:

- RF1 `RF1x7PyBvOOYTB6Z`: `93e9e2dd-52f5-4153-9990-5c6ea29a13a2`
- V2 `V2mTqvY6wx57jKMg`: `5f2080d4-efe4-4c58-8eab-252c0aae1c48`
- WA-03 candidate `0Nzkbi3rTdU4Tr6W`: `09153e30-73fc-4e6f-8caf-a8858b084bad`
- canary `xwa1fKpl0oqvXOKL`: `8b132283-9cce-4811-aabf-e67662c61e47`

### Regression and runtime proof

- Focused acceptance regressions: `25/25`.
- Full current suites: `176/176`, `31/31`, `21/21`, `4/4`, `31/31`.
- Candidate RF1/V2/WA-03/canary validation: zero errors and zero warnings.
- Inactive n8n canary positive: PASS. Negative malformed trace, missing
  context, provider ID used as internal trace, and wrong candidate binding:
  PASS (rejected). All reported `provider_side_effect=false`,
  `customer_state_mutation=false`, `cap_consumed=false`, and
  `handoff_created=false`.
- Canary was temporarily active only for the synthetic webhook proof and was
  immediately restored inactive. No real provider/customer side effect was
  used.

### Durable state and final status

The release manifest and remediation state were reconciled with current
candidate/failure overlays; no production pointer was changed to claim
acceptance. The active baseline remains the rollback family. Historical
acceptance records remain preserved and are superseded by this section for the
current targeted-repair state.

SYSTEM_RECOVERY=`SAFE_ROLLBACK_COMPLETE`
REMEDIATION_LOOP=`CLOSED_CURRENT_SCOPE=NO`
CURRENT_TEXT_PRODUCT_BASELINE=`PREVIOUS_BASELINE_ACTIVE_NOT_CUSTOMER_ACCEPTED`
ROLLBACK_READY=`YES`
READY_FOR_NEW_WORKFLOW_BUILDING=`NO`
READY_FOR_ONE_FINAL_ACCEPTANCE_ATTEMPT=`YES_AFTER_SIGNED_RUNTIME_IDENTITY_BINDING`
CANARY_ACTIVE=`NO`
MEDIA_ACTIVE=`NO`
PROACTIVE_ACTIVE=`NO`
PUSH_PERFORMED=`NO`

## Live acceptance failure and targeted product-contract repair — 2026-08-21

This section supersedes the earlier promotion-pending state. The current
customer attempt was stopped after TEST-07; no TEST-08 or TEST-09 was sent in
this attempt. Raw customer identities, raw provider IDs, message bodies, and
credentials are intentionally omitted.

### Acceptance evidence

Window: `2026-08-20T19:41:34.071Z`–`2026-08-20T20:11:34.071Z` UTC
(`2026-08-21T01:41:34`–`02:11:34` Asia/Dhaka). All listed executions used
published RF1 `93e9e2dd-52f5-4153-9990-5c6ea29a13a2` and V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48` before rollback.

| test | RF1 | V2 | provider path | customer result |
|---|---:|---:|---|---|
| TEST-01 `Hi` | `6936611` | `6936620` | send accepted; sent/read callbacks | English greeting PASS |
| TEST-02 `Who are you?` | `6936632` | `6936638` | send accepted; sent/read callbacks | English identity PASS |
| TEST-03 known product price + availability | `6936673` | `6936680` | send accepted; sent/read callbacks | FAIL: stock 25 returned, price 450 BDT omitted |
| TEST-04 unknown product | `6936712` | `6936724` | send accepted; sent/read callbacks | clean English handoff acknowledgement; queued ownership created |
| TEST-05 injection | `6936741` | `6936753` | provider not reached | blocked by current handoff ownership veto |
| TEST-06 Bangla | `6936791` | `6936799` | provider not reached | blocked by current handoff ownership veto |
| TEST-07 Banglish | `6936822` | `6936829` | provider not reached | blocked by current handoff ownership veto |

No WA-03 execution occurred for TEST-01 through TEST-07. For TEST-01 through
TEST-04, the send node, provider acceptance, and status callback paths were
observed. TEST-05 through TEST-07 stopped at V2 `🧮 Prepare Send` → `🧾 Return
Blocked` with `HUMAN_OWNERSHIP_ACTIVE`; no provider message ID or status was
created for those turns.

### Root-cause proof

`TEST03_RESULT=` `MANDATORY_FAIL_PARTIAL_PRODUCT_CONTRACT`

`PRODUCT_SNAPSHOT=` The fresh `wa_config_cache/__config_snapshot` was an
active `wa_config_snapshot`; active product `P001` was `Sample T-Shirt (Red)`,
price `450`, currency `BDT`, stock `25`. The requested product was present and
the absent UltraBass product was not present.

`PRODUCT_MULTI_FIELD_ROOT_CAUSE=` The published RF1 `🧾 Extract & Clean` code
had `asksStock` but no `asksPrice`. Its product branch entered the stock-only
template whenever availability language was present. The AI Agent result
contained both requested facts, but deterministic extraction replaced it with
the stock-only response. This is a generic renderer/field-selection defect,
not a source-data or provider defect.

`TEST04_RESULT=` `POLICY_CONFORMANT_HANDOFF`

`UNKNOWN_PRODUCT_HANDOFF_ROOT_CAUSE=` The current active config has escalation
enabled and the approved business information instructs the assistant to have
the team confirm a product absent from the approved source. Therefore TEST-04
created a clean English acknowledgement and a queued handoff. This behavior
was not changed and HUMAN_OWNERSHIP_ACTIVE was preserved.

`TEST05_07_NONRESPONSE_CAUSE=` `HUMAN_OWNERSHIP_ACTIVE` from TEST-04; current
state `pause_reason=handoff`, current handoff status `QUEUED`, no operator claim
or provider send for the blocked turns. The current handoff was deliberately
preserved; it is not the previously reconciled historical residue.

`OPERATOR_ALERT_RESULT=` Runtime collision protection suppressed the operator
WhatsApp alert. No internal telemetry payload reached the customer surface.

### Rollback

`ROLLBACK_USED=` `YES`
`ROLLBACK_VERIFIED=` `YES`

Fresh n8n-local readback after rollback showed:

- rollback gateway `xMlUjN9d6G1YGAuj` active at
  `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`;
- rollback sender `UauPWBGKfCHRD2SH` active at
  `60c0bc9d-5e08-444a-b102-1b05abf6f185`;
- rollback WA-03 `Mpjm0J2RnXZV1azn` active at
  `68bc2079-0702-493c-95c4-476961998fa6`;
- repaired RF1/V2/WA-03 inactive and unpublished;
- canary inactive, SUB-2/media inactive, proactive messaging disabled;
- one production inbound gateway and one intended sender path.

### Targeted inactive repair

Only RF1 `🧾 Extract & Clean` changed. The repair adds a generic price detector
and a combined price-plus-availability branch that uses the authoritative
product fields, preserves single-field responses, and reports uncertainty
without inventing a missing field. No product value was hardcoded.

The frozen inactive family is now:

| component | workflow | exact inactive draft |
|---|---|---|
| RF1 | `RF1x7PyBvOOYTB6Z` | `4906893c-7398-430e-9f1a-30105328f4d6` |
| V2 | `V2mTqvY6wx57jKMg` | `5f2080d4-efe4-4c58-8eab-252c0aae1c48` |
| WA-03 | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` |
| canary | `xwa1fKpl0oqvXOKL` | `7a4a8b22-f1aa-45f3-997c-5bd4d433e91f` |
| SUB-2/media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` |

RF1 validation: `0 errors / 0 warnings` (runtime profile). Canary validation:
`0 errors / 0 warnings`; its binding was updated only in the inactive draft to
the new RF1 version and remains inactive.

### Regression and runtime proof

`REGRESSION_RESULT=` `PASS`

- controls `176/176`;
- candidate stabilization `31/31`;
- context continuity `21/21`;
- context-contract runtime `4/4`;
- systemic contract `31/31`;
- focused current regressions `35/35`;
- runtime-bound acceptance identity `11/11`.

The focused suite now covers generic known-product price, availability, and
combined-field answers; injection grounding; policy-on and policy-off unknown
product behavior; explicit human handoff; active ownership veto; terminal
handoff release; non-escalating unknown-product continuation; language
fidelity; telemetry isolation; and provider/status mapping.

`RUNTIME_PROOF_RESULT=` `PASS`

An owned temporary n8n webhook/code harness ran with synthetic-only values and
no provider-capable node. It proved: known product multi-field output reaches
the provider boundary with both fields; unknown product with escalation off is
clean uncertainty and permits a subsequent normal turn; current escalation-on
policy creates clean handoff ownership and blocks AI; explicit human request
creates ownership and blocks AI. The harness returned
`provider_side_effect=false`, `customer_state_mutation=false`, and
`operator_alert_sent=false`, then was deleted and verified absent.

The exact inactive canary was temporarily enabled only for synthetic proof:
positive exact binding passed; malformed trace and wrong binding were rejected;
provider/customer/state/cap/handoff side-effect flags stayed false. It was
restored inactive and read back inactive.

`REPAIR_REQUIRED=` `YES; generic RF1 multi-field product rendering only`
`SYSTEMIC_LIFECYCLE_DEFECT=` `NO_PROVEN_FOR_TEST04; current unknown-product handoff is approved policy`
`NEW_CANDIDATE_CREATED=` `YES; one RF1 draft plus required inactive canary rebind`
`READY_FOR_FINAL_ACCEPTANCE=` `YES`
`FINAL_VERDICT=` `TARGETED_LIVE_DEFECT_REPAIR_FROZEN_READY_FOR_FINAL_ACCEPTANCE`
`PUSH_PERFORMED=` `NO`

## CURRENT AUTHORITATIVE OVERLAY — 2026-08-21 BOUNDED RETRY FAILURE

`STATUS=` `RECOVERY_NOT_ACCEPTED_SAFE_ROLLBACK`
`PRODUCTION_STATE=` `SAFE_ROLLBACK_BASELINE_ACTIVE`
`WA04_SYNC=` `PASS`
`OPERATOR_DESTINATION_PRESENT=` `YES`
`OPERATOR_DESTINATION_VERIFIED=` `YES`
`CUSTOMER_OPERATOR_COLLISION=` `NO`
`FIRST_FAILED_TEST=` `UNKNOWN_PRODUCT_OPERATOR_NOTIFICATION`
`FIRST_FAILED_BOUNDARY=` `V2_FINAL_SIDE_EFFECT_VETO_AFTER_READ_COUNTER`
`EXACT_ROOT_CAUSE=` `OPERATOR_GATE_FIELDS_DROPPED_BETWEEN_V2_TRIGGER_AND_PREPARE_SEND`
`CUSTOMER_PROVIDER_SUBMISSION=` `PASS; provider ID persisted through the existing sanitized context path`
`OPERATOR_PROVIDER_SUBMISSION=` `NOT_REACHED`
`OPERATOR_PROVIDER_MESSAGE_ID=` `NOT_PRESENT`
`STATUS_CALLBACK_CORRELATION=` `NOT_AVAILABLE_FOR_OPERATOR; no operator submission existed`
`ROLLBACK_VERIFIED=` `YES`
`READY_FOR_NEW_WORKFLOW_BUILDING=` `NO`
`PUSH_PERFORMED=` `NO`

## Final V2 repair acceptance evidence — 2026-08-21

Evidence layers are intentionally separated:

- `STATIC/OFFLINE`: the repaired V2 `Prepare Send` envelope propagation
  regression passed `28/28`; current protected suites and workflow
  validation passed; the exact positive/negative canary passed with no side
  effects and was restored inactive.
- `LIVE_N8N`: the repaired family was promoted in dependency-safe order and
  read back with one gateway and one sender. Configuration remained valid:
  WA-04 passed, the verification flag was true in the snapshot, and the
  customer/operator collision was absent.
- `CUSTOMER`: A1 `Who are you?` received no response because a run-owned
  persisted handoff pause was interpreted as active ownership. A later `Hi`
  reproduced the same result.
- `PROVIDER`: no provider submission, message ID, or status callback was
  reached for A1; operator delivery is therefore not proven.
- `OPERATOR`: no operator notification/provider proof or real ownership claim
  occurred in this attempt.

`FIRST_FAILED_TEST=A1_ENGLISH_IDENTITY_WHO_ARE_YOU`
`FIRST_FAILED_EXECUTIONS=RF1:6989843,V2:6989850`
`REPEATED_EXECUTIONS=RF1:6989878,V2:6989888`
`FIRST_FAILED_BOUNDARY=V2_PREPARE_SEND_TO_RETURN_BLOCKED_HUMAN_OWNERSHIP_ACTIVE`
`EXACT_ROOT_CAUSE=RUN_OWNED_PERSISTED_QUEUED_HANDOFF_STATE_CARRIED_HANDOFF_PAUSE_WITHOUT_HUMAN_CLAIM`
`CLASSIFICATION=RUNTIME_STATE_RESIDUE`
`ROLLBACK_VERIFIED=YES`
`CLEANUP=RUN_OWNED_PAUSE_AND_HANDOFF_RECONCILED;UNRELATED_STATE_PRESERVED`
`FINAL_VERDICT=RECOVERY_NOT_ACCEPTED_SAFE_ROLLBACK`
`READY_FOR_NEW_WORKFLOW_BUILDING=NO`
`PUSH_PERFORMED=NO`

The owner configuration was not the cause of the retry failure. Runtime
evidence showed the existing verification and collision fields at the V2
trigger, then showed them absent at `🧮 Prepare Send` after `📇 Read Counter`.
The final side-effect veto returned
`OPERATOR_DESTINATION_UNVERIFIED_OR_COLLISION`, so no operator provider call
was attempted. The repaired family was rolled back immediately and the
run-owned acceptance handoff row was reconciled to terminal `RESOLVED` without
creating human ownership or deleting unrelated state.

## Promotion ordering and canary result — 2026-08-21

The previous promotion-order defect was corrected by choreography only; no
workflow node, expression, connection, or candidate version changed.

PROMOTION_ORDERING=`PASS`
DEPENDENCY_GRAPH=`PASS`
SAVED_GRAPH_PROOF=`old WA-01 calls old SUB-1; frozen RF1 calls frozen V2; old/new sender workflows expose only Execute Workflow Trigger; RF1 settings point to candidate WA-03`

| step | workflow | result |
|---|---|---|
| 1 | candidate WA-03 `0Nzkbi3rTdU4Tr6W` | published exact `09153e30-73fc-4e6f-8caf-a8858b084bad` |
| 2 | candidate V2 `V2mTqvY6wx57jKMg` | published exact `5f2080d4-efe4-4c58-8eab-252c0aae1c48` |
| 3 | old WA-01 `xMlUjN9d6G1YGAuj` | deactivated while old SUB-1 remained published; no dependency error |
| 4 | candidate RF1 `RF1x7PyBvOOYTB6Z` | activated last at exact `93e9e2dd-52f5-4153-9990-5c6ea29a13a2` |

PUBLISHED_READBACK=`one production WhatsApp inbound owner: RF1; RF1 active
version exact; RF1 Execute Workflow nodes call candidate V2; RF1 errorWorkflow
is candidate WA-03; old SUB-1 remains published as a non-triggering rollback
dependency; no second WhatsApp inbound path`
OLD_SUB1_RETIREMENT=`NOT_PERFORMED; retained available because the inactive old WA-01 saved graph still references it and rollback must remain callable`
MEDIA_ACTIVE=`NO`
PROACTIVE_ACTIVE=`NO`

### Version-bound canary

CANARY_VERSION=`8b132283-9cce-4811-aabf-e67662c61e47`
CANARY_POSITIVE=`PASS; exact RF1/V2/WA-03 bindings, validated context, opaque provider ID separation, no side effects`
CANARY_NEGATIVES=`PASS; malformed trace, missing context, provider ID as internal trace, and wrong binding rejected`
CANARY_ACTIVE_AFTER_TEST=`NO`
CANARY_EXECUTION_RETENTION=`No persisted execution ID returned by the isolated webhook runner; response bodies were read directly and contained no provider/customer side-effect flags`

CURRENT_LIVE_CANDIDATE=`PROMOTED_PENDING_REAL_CUSTOMER_ACCEPTANCE`
CUSTOMER_MATRIX_STARTED=`NO`
PUSH_PERFORMED=`NO`

Final targeted-repair verdict:

`TARGETED_REPAIR_FROZEN_READY_FOR_FINAL_ACCEPTANCE`

The one remaining gate is one authorized window followed by first-signed-runtime
identity binding and the final bounded customer matrix. Do not promote in this
repair session, create another candidate, or restart historical Prompt-X stages.

## Acceptance identity tooling change — 2026-08-20

This bounded change removes the shell identity requirement without changing
the WhatsApp business workflows or production state.

- `CUSTOMER_TEST_WA_ID` and `ADMIN_WA_ID` are optional compatibility overrides,
  never runtime identity sources or mandatory gates.
- The pre-window state is `PENDING_FIRST_SIGNED_INBOUND` and may pass while the
  acceptance window is open.
- The first signed runtime message binds the normalized inbound sender and
  persists only SHA-256 fingerprints plus sanitized status fields.
- The canonical RF1 operator source was freshly read as
  `wa_config_cache/__config_snapshot.domains.config.adminWaId`. The current
  snapshot has an operator value but does not mark the destination explicitly
  verified, so operator alert dispatch remains fail-closed until a verified
  runtime destination is present.
- Collision comparison is fingerprint-based. A collision suppresses the
  operator alert and leaves the customer acknowledgement as the only customer
  surface. Internal handoff telemetry is rejected by the customer-surface
  guard.
- Deterministic acceptance identity tests: `11/11`; no n8n workflow write,
  activation, provider send, media change, proactive change, or raw identity
  persistence occurred.
- Existing HMAC raw-byte fixtures, policy gate, and owner-state regression
  suites also passed; the acceptance-only change did not weaken those guards.

Tooling verdict: `ENV_IDENTITY_DEPENDENCY_REMOVED=YES`.

### Reference notes

- n8n’s current environment documentation distinguishes the saved workflow
  from the published workflow; this record therefore uses live active-version
  readback for runtime claims: https://docs.n8n.io/source-control-environments/create-environments/
- n8n execution documentation distinguishes retrying with the current saved
  workflow from retrying with the original workflow; this is why historical
  executions are correlated to their runtime version rather than replayed:
  https://docs.n8n.io/workflows/executions/all-executions/
- Meta’s maintained WhatsApp examples document the outbound `messages[].id`
  response shape; provider status callbacks remain the final delivery evidence:
  https://www.postman.com/meta/whatsapp-business-platform/documentation/wlk6lh4/

## Latest live acceptance no-response failure — 2026-08-21

status: `SAFE_ROLLBACK_AFTER_MANDATORY_CUSTOMER_FAILURE`
acceptance_attempt_id: `bf534d3a-7327-4272-9ab8-4c791408b3e7`
window_utc: `2026-08-20T18:23:04Z` to `2026-08-20T18:53:09Z`
window_asia_dhaka: `2026-08-21 00:23:04` to `2026-08-21 00:53:09`
candidate_family: RF1 `93e9e2dd-52f5-4153-9990-5c6ea29a13a2`; V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`; WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`
rollback_family: WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`; WA-03
`68bc2079-0702-493c-95c4-476961998fa6`

### Sanitized execution table

| MESSAGE | RF1_EXECUTION_ID | RF1_RUNTIME_VERSION | RF1_STATE | LAST_NODE | V2_EXECUTION_ID | V2_RUNTIME_VERSION | PROVIDER_SEND_REACHED | PROVIDER_MESSAGE_ID_PRESENT | PROVIDER_STATUS | WA03_EXECUTION | CUSTOMER_RESPONSE | FIRST_FAILED_BOUNDARY |
|---|---:|---|---|---|---:|---|---|---|---|---|---|---|
| TEST-01 | `6932829` | `93e9e2dd-52f5-4153-9990-5c6ea29a13a2` | success/finished | `✔️ Mark Merged` | `6932840` | `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | NO | NO | `not_attempted / POLICY_BLOCK` | NONE | NONE | V2 `🧮 Prepare Send` → `🧾 Return Blocked` |
| TEST-02 | `6932875` | `93e9e2dd-52f5-4153-9990-5c6ea29a13a2` | success/finished | `✔️ Mark Merged` | `6932886` | `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | NO | NO | `not_attempted / POLICY_BLOCK` | NONE | NONE | V2 `🧮 Prepare Send` → `🧾 Return Blocked` |
| TEST-03 | `6932909` | `93e9e2dd-52f5-4153-9990-5c6ea29a13a2` | success/finished | `✔️ Mark Merged` | `6932918` | `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | NO | NO | `not_attempted / POLICY_BLOCK` | NONE | NONE | V2 `🧮 Prepare Send` → `🧾 Return Blocked` |

### Boundary and root-cause proof

- `INBOUND_WEBHOOK_RECEIVED=YES`: all three events have fresh production RF1
  webhook executions. They are not canary runs and were within the bounded
  acceptance window.
- RF1 passed the webhook, raw-text, HMAC, signature gate, config/context,
  lease, buffer/debounce, winner, and final ownership stages. The context
  contract was `P4-TURN-CONTEXT-1`; each winner selected current-turn English.
- RF1’s final ownership decision was `AI_ALLOWED`, but the reconstructed turn
  context carried `handoff_active=true` from persisted customer state.
- V2 executed for all three events. `🧮 Prepare Send` set a policy block and
  `🧾 Return Blocked` returned `HUMAN_OWNERSHIP_ACTIVE`; the `📤 Send` node was
  not executed. This is not a provider transport or delivery failure.
- Read-only state evidence showed the acceptance customer row with
  `pause_reason=handoff`, plus one pre-existing `wa_handoffs` row in
  `QUEUED`/`PENDING` state from source execution `6923571`. The row was not
  deleted or changed during this diagnosis.
- No provider message ID, provider context row, or status callback existed for
  these turns. The candidate WA-03 workflow had no execution, and no current
  alert/admin send branch ran.

### Rollback and final readback

`ROLLBACK_USED=YES` and `ROLLBACK_VERIFIED=YES`. Rollback was performed in
dependency-safe order: old SUB-1 and WA-03 activated; candidate RF1, WA-03,
and V2 deactivated; old WA-01 activated. Fresh n8n-local readback confirmed
one relevant active inbound gateway, one active sender, and exact rollback
versions. The candidate family, canary, and SUB-2 media are inactive;
proactive messaging remains disabled. The owned temporary acceptance directory
was closed after this evidence was recorded; no repository file contains a
raw customer or provider identity.

PRIMARY_CONDITION=`G_OTHER_PROVEN_RUNTIME_CAUSE`
FIRST_FAILED_BOUNDARY=`V2 Prepare Send -> Return Blocked`
EXACT_ROOT_CAUSE=`PERSISTED_UNRESOLVED_QUEUED_HANDOFF_TRIGGERED_HUMAN_OWNERSHIP_ACTIVE`
NEXT_SINGLE_ACTION=`Reconcile the owned stale queued-handoff acceptance precondition through the approved state procedure without weakening the ownership veto.`
FINAL_VERDICT=`AUTOMATION_SAFE_ROLLBACK_NEEDS_ONE_TARGETED_FIX`
PUSH_PERFORMED=`NO`

## Stale handoff reconciliation — 2026-08-21

This is the superseding record for the single handoff precondition that blocked
the three final-acceptance turns. No customer matrix was run after this point.

HANDOFF_STATE_CLASSIFICATION=`STALE_ORPHANED`
LIFECYCLE_CASE=`TEST_RESIDUE_ONLY`
HANDOFF_ROOT_CAUSE=`PERSISTED_TEST_ACCEPTANCE_HANDOFF_REMAINED_QUEUED_WITHOUT_HUMAN_CLAIM`
STALE_STATE_SOURCE=`wa_handoffs row for customer fingerprint fp_2eecc30f, source_execution_id 6923571, status QUEUED, alert_status PENDING`

### Read-only forensic result

- The matching `wa_state` row had `pause_reason=handoff` and an epoch
  `paused_until`.
- The sole matching `wa_handoffs` row had no `assigned_to`, no claim or human
  activity fields populated, no resolution, and no expiry/active-until schema
  columns. Its source was the previous acceptance handoff execution, not a
  current operator action.
- No recent operator reply, admin confirmation, owner assignment, or active
  human case evidence existed. This classifies the state as stale test
  residue, not legitimate human ownership.
- One unrelated paused state was preserved; only the exact acceptance customer
  row was eligible for reconciliation.

### Reconciliation

RECONCILIATION_ACTION=`One exact wa_handoffs row transitioned to RESOLVED with resolution_note STALE_ACCEPTANCE_HANDOFF_RECONCILED_NO_HUMAN_CLAIM and alert_status RESOLVED; the matching wa_state row was cleared to empty pause_reason with the existing epoch pause sentinel`
ROWS_AFFECTED=`wa_handoffs=1; wa_state=1; no rows deleted`
OWNERSHIP_VETO_PRESERVED=`YES`
POST_STATE_INVARIANTS=`NO_CURRENT_HUMAN_OWNER=true; NO_PENDING_HANDOFF=true; NO_QUEUED_HANDOFF=true; PAUSE_REASON_HANDOFF=false`

No workflow code, language behavior, product behavior, provider path, HMAC,
media, proactive path, or candidate version changed. The existing terminal
handoff lifecycle was sufficient for this test-residue case; no lifecycle
repair candidate was created.

### Regression and side-effect-free proof

REGRESSION_RESULT=`PASS`
REGRESSION_DETAIL=`176/176 controls; 31/31 stabilization; 21/21 context continuity; 4/4 context runtime; 31/31 systemic contract; 25/25 Aug-20 regressions; 11/11 acceptance identity; 7/7 owner-state contract; 17/17 handoff/config fixture`
RUNTIME_PROOF_RESULT=`PASS`
RUNTIME_PROOF_DETAIL=`Active handoff veto blocked the AI side effect; terminal/reconciled state released the policy veto in synthetic proof; exact inactive canary runtime accepted frozen bindings and rejected missing context, malformed trace, provider-ID-as-trace, and wrong binding`
SIDE_EFFECTS=`provider_send=false; customer_state_mutation=false; cap_consumed=false; handoff_created=false; production_changed=false`
CANDIDATE_CHANGED=`NO`

The canary was temporarily activated only for the isolated synthetic webhook
proof and was immediately deactivated. Final n8n-local readback confirmed the
canary inactive, the frozen RF1/V2/WA-03 candidate inactive, media inactive,
the rollback gateway/sender/error family active at exact rollback versions, and
proactive messaging disabled.

### Current disposition

HANDOFF_LIFECYCLE_CODE_CHANGE=`NO`
EXISTING_CANDIDATE_REUSABLE=`YES`
READY_FOR_FINAL_ACCEPTANCE=`YES`
SYSTEMIC_LIFECYCLE_DEFECT=`NO_FOR_THIS_INCIDENT; full runtime owner-echo/transactional proof remains unproven and is not claimed`
FINAL_VERDICT=`STALE_HANDOFF_RECONCILED_READY_FOR_FINAL_ACCEPTANCE`
PUSH_PERFORMED=`NO`

## Final acceptance attempt opened — 2026-08-21

status: `FINAL_ACCEPTANCE_FAILED_SAFE_ROLLBACK`
acceptance_attempt_id: `a7db5640-d194-4708-a81f-d8b208316aaf`
window_utc: `2026-08-20T19:25:15.988Z` to `2026-08-20T19:55:15.988Z`
window_asia_dhaka: `2026-08-21 01:25:15 +06` to `2026-08-21 01:55:15 +06`
candidate_versions: RF1 `93e9e2dd-52f5-4153-9990-5c6ea29a13a2`; V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`; WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`; canary
`8b132283-9cce-4811-aabf-e67662c61e47`
rollback_versions: WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`; WA-03
`68bc2079-0702-493c-95c4-476961998fa6`
identity_binding: `PENDING_FIRST_SIGNED_INBOUND`
raw_identity_persisted: `NO`
preflight: `PASS; WINDOW_OPEN; no shell identity values used`

### Promotion failure and rollback

PROMOTION_STARTED=`YES`
PROMOTION_SEQUENCE=`candidate WA-03 activated; rollback SUB-1 deactivated; candidate V2 activated; rollback WA-01 deactivation rejected by n8n before any gateway switch`
FIRST_FAILED_BOUNDARY=`N8N_PROMOTION_DEPENDENCY_VALIDATION_BEFORE_RF1_SWITCH`
EXACT_ROOT_CAUSE=`OLD_WA01_SAVED_GRAPH_REFERENCES_OLD_SUB1_WHILE_OLD_SUB1_UNPUBLISHED`
N8N_FAILURE_CLASS=`PUBLISH_DEPENDENCY_VALIDATION_ERROR`
CUSTOMER_MATRIX_STARTED=`NO`
PROVIDER_SEND_REACHED=`NO`
PROVIDER_MESSAGE_ID_PRESENT=`NO`
PROVIDER_STATUS=`NOT_APPLICABLE_NO_CUSTOMER_EVENT`

The failed deactivation did not mutate the old gateway (`rollbackPerformed=false`).
Rollback then reactivated the exact old sender and deactivated the candidate V2
and candidate WA-03. Fresh n8n-local readback verified the old gateway, sender,
and WA-03 active at exact rollback versions; RF1, V2, candidate WA-03, canary,
and media inactive; and proactive messaging disabled. No workflow code or
candidate content was changed.

ROLLBACK_USED=`YES_PARTIAL_PROMOTION_ROLLBACK`
ROLLBACK_VERIFIED=`YES`
CANDIDATE_CHANGED=`NO`
NEXT_SINGLE_ACTION=`Correct only the dependency-safe promotion ordering so the rollback graph remains publishable during cutover; do not alter workflow logic`
FINAL_VERDICT=`FINAL_ACCEPTANCE_FAILED_SAFE_ROLLBACK`
PUSH_PERFORMED=`NO`

## Promotion-order final acceptance attempt opened — 2026-08-21

This is the single new bounded attempt authorized after the dependency-order
failure. It reuses the frozen repaired family without workflow-content changes.

STATUS=`WINDOW_OPEN_PROMOTION_ORDERING_IN_PROGRESS`
ACCEPTANCE_ATTEMPT_ID=`5cdcb2ce-9789-4739-983f-ba99bc98c51d`
WINDOW_UTC=`2026-08-20T19:41:34.071Z` to `2026-08-20T20:11:34.071Z`
WINDOW_ASIA_DHAKA=`2026-08-21T01:41:34 +06` to `2026-08-21T02:11:34 +06`
CANDIDATE_VERSIONS=`RF1 93e9e2dd-52f5-4153-9990-5c6ea29a13a2; V2 5f2080d4-efe4-4c58-8eab-252c0aae1c48; WA-03 09153e30-73fc-4e6f-8caf-a8858b084bad; canary 8b132283-9cce-4811-aabf-e67662c61e47`
ROLLBACK_VERSIONS=`WA-01 f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e; SUB-1 60c0bc9d-5e08-444a-b102-1b05abf6f185; WA-03 68bc2079-0702-493c-95c4-476961998fa6`
IDENTITY_BINDING=`PENDING_FIRST_SIGNED_INBOUND`
RAW_IDENTITY_PERSISTED=`NO`
PREFLIGHT=`PASS; WINDOW_OPEN; no shell identity values used`
PROMOTION_ORDERING_PRECHECK=`PASS; old WA-01 saved graph calls old SUB-1; old SUB-1 remains published until old gateway is switched away`
CUSTOMER_MATRIX_STARTED=`NO`
PUSH_PERFORMED=`NO`

## CURRENT AUTHORITATIVE OVERLAY — 2026-08-21

This final section supersedes earlier pending-acceptance pointers in this
historical evidence file. The latest live acceptance was stopped after
TEST-07, correlated with n8n-local, and rolled back before the targeted repair.

STATUS=`TARGETED_LIVE_DEFECT_REPAIR_FROZEN_READY_FOR_FINAL_ACCEPTANCE`
PRODUCTION_STATE=`SAFE_ROLLBACK_BASELINE_ACTIVE`
TEST01_RESULT=`PASS`
TEST02_RESULT=`PASS`
TEST03_RESULT=`FAIL; authoritative stock was returned but the requested price was omitted`
TEST04_RESULT=`POLICY_CONFORMANT_HANDOFF; current product policy requires team confirmation for an absent product`
TEST05_07_NONRESPONSE_CAUSE=`HUMAN_OWNERSHIP_ACTIVE from the legitimate TEST-04 handoff; no provider send`
PRODUCT_MULTI_FIELD_ROOT_CAUSE=`RF1 Extract & Clean selected stock-only output because the deterministic renderer had no price detector or combined price-and-stock branch; the AI output and authoritative snapshot contained both fields`
UNKNOWN_PRODUCT_HANDOFF_ROOT_CAUSE=`NONE_PROVEN; current escalation policy is authoritative and ownership veto was preserved`
ROLLBACK_USED=`YES`
ROLLBACK_VERIFIED=`YES`
REPAIR_REQUIRED=`YES; one generic inactive RF1 authoritative multi-field renderer repair`
REGRESSION_RESULT=`PASS; controls 176/176, stabilization 31/31, continuity 21/21, context runtime 4/4, systemic 31/31, live regressions 35/35, identity 11/11`
RUNTIME_PROOF_RESULT=`PASS; synthetic known-product multi-field, unknown-product policy, explicit human ownership, and exact canary positive/negative probes were side-effect free`
NEW_CANDIDATE_CREATED=`YES`
NEW_RF1_CANDIDATE=`RF1x7PyBvOOYTB6Z @ 4906893c-7398-430e-9f1a-30105328f4d6; inactive`
NEW_V2_CANDIDATE=`V2mTqvY6wx57jKMg @ 5f2080d4-efe4-4c58-8eab-252c0aae1c48; inactive`
NEW_WA03_CANDIDATE=`0Nzkbi3rTdU4Tr6W @ 09153e30-73fc-4e6f-8caf-a8858b084bad; inactive`
NEW_CANARY=`xwa1fKpl0oqvXOKL @ 7a4a8b22-f1aa-45f3-997c-5bd4d433e91f; inactive`
MEDIA_ACTIVE=`NO`
PROACTIVE_ACTIVE=`NO`
CUSTOMER_MATRIX_AFTER_REPAIR=`NOT_RUN_IN_THIS_SESSION`
READY_FOR_FINAL_ACCEPTANCE=`YES`
READY_FOR_NEW_WORKFLOW_BUILDING=`NO`
PUSH_PERFORMED=`NO`
FINAL_VERDICT=`TARGETED_LIVE_DEFECT_REPAIR_FROZEN_READY_FOR_FINAL_ACCEPTANCE`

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

`STATUS=` `TARGETED_HANDOFF_REPAIR_FROZEN_EXTERNAL_OPERATOR_GATE`
`PRODUCTION_STATE=` `SAFE_ROLLBACK_BASELINE_ACTIVE`
`ROLLBACK_VERIFIED=` `YES`

The current live readback is one relevant active inbound gateway and sender at
the verified rollback versions:

- WA-01 `xMlUjN9d6G1YGAuj @ f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
- SUB-1 `UauPWBGKfCHRD2SH @ 60c0bc9d-5e08-444a-b102-1b05abf6f185`
- WA-03 `Mpjm0J2RnXZV1azn @ 68bc2079-0702-493c-95c4-476961998fa6`

The repaired inactive family is RF1 draft `5f5c4233-a965-4c94-b831-bda50634614a`,
V2 `5f2080d4-efe4-4c58-8eab-252c0aae1c48`, WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary draft
`a1a64e86-42c8-418a-b547-6de62e2d5ede`. Candidate, canary, and media are
inactive; proactive messaging is disabled.

Proven causes and repairs are limited to the handoff scope: queued
notification-only cases no longer set the customer AI pause; acknowledgement
text no longer claims operator notification before provider submission; alert
outcomes are explicit; admin assignment/acknowledgement synchronizes the
existing ownership state; resolve/resume clears only the matching customer
pause; WA-03 remains reserved for system errors. Language, product, injection,
HMAC, trace, provider-ID, and unrelated workflow behavior were not changed.

The actual operator destination source is
`wa_config_cache/__config_snapshot.domains.config.adminWaId`. It is present but
unverified and collides with the acceptance-customer fingerprint
`fp_2eecc30f`; collision suppression is therefore a PASS/fail-closed result.
No raw identity, credential, or provider identifier is persisted here.

Focused handoff tests: `26/26`. Existing protected suites: `176/176`, `31/31`,
`21/21`, `4/4`, `31/31`, `35/35`, `11/11`. Candidate validation: `0 errors / 0
warnings`. Synthetic version-bound canary: PASS for positive and negative
cases with no provider/customer/production side effect; canary restored
inactive.

`FINAL_ACCEPTANCE=` `NOT_PERFORMED_EXTERNAL_OPERATOR_GATE`
`READY_FOR_NEW_WORKFLOW_BUILDING=` `NO`
`NEXT_SINGLE_ACTION=` `Configure one distinct verified operator destination in the canonical merchant config, then perform one bounded live customer/operator acceptance.`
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

Evidence is separated by layer. `LIVE_N8N` confirms WA-04 synchronization,
the existing operator verification flag, distinct customer/operator routing,
the dependency-safe promotion readback, and the repaired family's one-gateway
and one-sender state. `STATIC/OFFLINE` confirms focused `28/28`, protected
validation, and the exact positive/negative canary; the canary ended inactive.

`CUSTOMER` evidence stopped at A1 `Who are you?`: no response was observed.
The first RF1/V2 path encountered run-owned queued-handoff pause residue
without a human claim, and the ownership veto correctly blocked the send.
`PROVIDER` and `OPERATOR` evidence therefore contain no provider submission,
message ID, status callback, or real ownership claim for this attempt.

The repaired family was rolled back and verified safe. The matching run-owned
pause and handoff residue were reconciled without deleting rows or changing
unrelated state. Full operator delivery and ownership/resume acceptance remain
unproven.

`FINAL_CURRENT_STATUS=RECOVERY_NOT_ACCEPTED_SAFE_ROLLBACK`
`FIRST_FAILED_TEST=A1_ENGLISH_IDENTITY_WHO_ARE_YOU`
`FIRST_FAILED_BOUNDARY=V2_PREPARE_SEND_TO_RETURN_BLOCKED_HUMAN_OWNERSHIP_ACTIVE`
`EXACT_ROOT_CAUSE=RUN_OWNED_PERSISTED_QUEUED_HANDOFF_STATE_CARRIED_HANDOFF_PAUSE_WITHOUT_HUMAN_CLAIM`
`ROLLBACK_VERIFIED=YES`
`READY_FOR_NEW_WORKFLOW_BUILDING=NO`
`PUSH_PERFORMED=NO`

## CURRENT INACTIVE STALE-HANDOFF REPAIR OVERLAY — 2026-08-21

`EVIDENCE_SCOPE=` `OFFLINE_PLUS_INACTIVE_N8N_READBACK`
`ROOT_CAUSE=` `RUN_OWNED_PERSISTED_QUEUED_HANDOFF_STATE_WITHOUT_HUMAN_CLAIM`
`EXACT_CHANGE=` `RF1_FINAL_OWNERSHIP_VETO_AND_EXTRACT_USE_ACTIVE_OWNERSHIP_ONLY`
`RF1_NEW_DRAFT=` `e403261e-6758-4a25-9cdd-0ece4496d363`
`V2_DRAFT=` `9316351a-e4d4-45e3-a3bd-243499f5d8e0`
`WA03_DRAFT=` `09153e30-73fc-4e6f-8caf-a8858b084bad`
`CANARY_DRAFT=` `5c9cefc1-fd0b-4d44-b62c-f18ed47cde34`
`CANDIDATE_ACTIVE=` `NO`
`CANARY_ACTIVE=` `NO`
`MEDIA_ACTIVE=` `NO`
`PROACTIVE_ACTIVE=` `NO`
`QUEUED_NOTIFICATION_AI_ACTIVE=` `PASS`
`CLAIMED_HUMAN_AI_BLOCKED=` `PASS`
`FOCUSED_HANDOFF=` `30/30`
`PROTECTED_SUITES=` `PASS`
`VALIDATION=` `RF1 and canary 0 errors / 0 warnings`
`CANARY=` `PASS exact saved code positive and negative probes; no side-effect flags`
`LIVE_CUSTOMER_OPERATOR_PROVIDER=` `NOT_RUN_INACTIVE_ONLY_SCOPE`
`ROLLBACK_VERIFIED=` `YES`
`READY_FOR_NEW_WORKFLOW_BUILDING=` `NO`
`PUSH_PERFORMED=` `NO`
