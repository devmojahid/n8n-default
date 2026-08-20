# Current Release

date: 2026-08-20
environment: https://vibeacademy.cloud via n8n-local
release_scope: SUPERVISED_ONE_BUSINESS_TEXT_PRODUCT_SUPPORT
status: TECHNICAL_RECOVERY_COMPLETE_EXTERNAL_ACTION_REQUIRED
current_text_product_baseline: NOT_CUSTOMER_ACCEPTED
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
| RF1 gateway | `RF1x7PyBvOOYTB6Z` | `adddd2aa-df38-4c61-9239-1cd0a9350cfc` | inactive |
| V2 sender | `V2mTqvY6wx57jKMg` | `5f2080d4-efe4-4c58-8eab-252c0aae1c48` | inactive |
| WA-03 candidate | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` | inactive |
| contract canary | `xwa1fKpl0oqvXOKL` | `fe742cf3-460b-419a-9bb6-0d5b6e007047` | inactive |
| media SUB-2 | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | inactive |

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

# External Gate — One Action

`CUSTOMER_TEST_WA_ID` and `ADMIN_WA_ID` are absent from the process and approved local environment. The canonical preflight returns `CUSTOMER_TEST_IDENTITY_MISSING`. Configure one distinct non-operator customer identity through the approved secure launcher/environment mechanism; do not paste values into chat or the repository. Then run the preflight and only the bounded customer matrix.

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

candidate: RF1 `adddd2aa-df38-4c61-9239-1cd0a9350cfc` + V2 `5f2080d4-efe4-4c58-8eab-252c0aae1c48` + WA-03 `09153e30-73fc-4e6f-8caf-a8858b084bad`
candidate_changes: RF1 exact inbound ID reconstruction and validated context-status propagation; V2 rejects explicit provider errors even when an ID is present and derives breaker success only from validated acceptance; canary rebound to exact versions
offline_tests: 176/176, 31/31, 21/21, 4/4, 31/31, 21/21
canary: PASS positive and five negative synthetic cases; restored inactive
customer_acceptance: NOT_OPENED; distinct identity missing
result: EXTERNAL_ACTION_REQUIRED_ONCE
evidence_file: `tasks/evidence/AUTOMATION-BUILD-READY-RECOVERY-2026-08-20.md`
state_file: `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`
manifest: `release-manifest.json`
commit: e34f0fc (recovery handoff and evidence baseline)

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
