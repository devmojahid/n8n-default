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
- `ADMIN_WA_ID` and `CUSTOMER_TEST_WA_ID` were absent from both the process and approved local environment. Canonical preflight result: `CUSTOMER_TEST_IDENTITY_MISSING`.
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
