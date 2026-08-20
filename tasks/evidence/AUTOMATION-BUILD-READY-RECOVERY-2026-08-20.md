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
