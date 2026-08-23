# Final Release Completion State

Project: WhatsApp AI Automation  
Migration: Multi Workflow → Golden Control Plane  
Target: `https://vibeacademy.cloud`  
Release attempt: 2026-08-22 (Asia/Dhaka)

Read this file first for any future Golden release continuation, then read:

- `tasks/FINAL-WORKFLOW-CONSOLIDATION-STATE.md`
- `tasks/HANDOFF-RECOVERY-FINAL-2026-08-21.md`
- `tasks/FINAL-AUTOMATION-RECOVERY-RUN.md`
- `real-workflows/whatsapp-ai-agent/TEST-PLAN.md`

## Status

- [x] Audit complete
- [x] Golden workflow created
- [x] Structural validation complete
- [ ] Regression complete
- [ ] Live acceptance complete
- [x] Dependency promotion complete
- [x] Golden workflow published
- [x] Rollback verified
- [x] Final documentation complete for this blocked attempt

`RELEASE_STATUS=LIVE_ACCEPTANCE_PENDING`

## Dependency shutdown recovery — 2026-08-22

The owner manually unpublished every supporting workflow while leaving Golden published. Runtime executions `7044103` and `7044145` prove that Golden received and classified both human requests, but `📨 Send AI Reply` and `📣 Alert Admin` returned `Workflow is not active and cannot be executed.` because the selected sender subworkflow was unavailable. This was an operational dependency outage, not an AI-model, credential, Meta webhook, or routing failure.

Recovery completed with the minimum production change: republished the exact validated Golden sender, async projection, and error-handler versions. Fresh n8n-local readback shows only four active workflows: Golden and those three required dependencies. All legacy entry workflows remain inactive. Post-restoration signed inbound proved sender transport, then exposed a separate duplicate-handoff lease-liveness defect described below.

## Release Result

Golden Workflow: `WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`  
ID: `2pCu0eK2LPUGQngX`  
Draft version: `70136b15-813b-4ab5-8a57-dfa714eb42a3`  
Published version: `70136b15-813b-4ab5-8a57-dfa714eb42a3`  
State: active/published  
Executions: `7042959`, `7042967` (negative webhook controls); `7043196`, `7043224` (live greeting/product); `7043277`, `7043319`, `7043339` (pre-repair handoff/pause failure evidence)

Fresh post-repair n8n-local readback confirms Golden active/published at `70136b15-813b-4ab5-8a57-dfa714eb42a3` and the old gateway inactive/unpublished. Runtime-profile instance validation passed with 0 errors, 0 warnings, 0 invalid connections, and 277 validated expressions.

## Intermittent silence / human-handoff recovery

- Execution `7044614` and sender child `7044621` proved that Golden and the restored sender could deliver a normal reply.
- Execution `7044646` acquired the customer lease, but `Restore Handoff Context` returned zero items for an already-queued handoff; required lease cleanup was skipped.
- Executions `7044715` and `7044750` then observed `LEASE_BUSY` and silently entered the lease DLQ.
- Golden version `413af4eb-11bd-4dd2-a341-5369849595fd` returned localized existing-case acknowledgements, suppressed duplicate admin alerts, and continued to the common lease-release path.
- Executions `7045405`, `7045437`, `7045478`, and `7045524` prove repeated live turns released their leases. Sender children were provider-accepted, and correlated sent/delivered/read callbacks were recorded.
- Execution `7045478` revealed that a valid approved catalog-count answer was being rejected because it had no single `product_match`. Version `70136b15-813b-4ab5-8a57-dfa714eb42a3` derives catalog counts from the approved Products snapshot.
- Focused regression: `33/33 PASS`. Live runtime proof for the new catalog-count branch and the operator claim/resolve/resume lifecycle remain pending.

## Handoff failure and bounded repair — 2026-08-22

- Golden execution `7043277` correctly detected `needs_human=true` but emitted no customer acknowledgement or operator alert.
- The persisted row was internally terminal (`resolved_at=2026-08-21T15:37:09Z`, `alert_status=RESOLVED`) while retaining legacy `status=QUEUED`.
- `Prepare Handoff Case` used the legacy active status alone and emitted `handoff_ack_needed=false`, `handoff_alert_allowed=false`, `alert_status=DEDUPED_ACTIVE_CASE`.
- The production attempt was rolled back immediately: Golden unpublished and old gateway republished.
- A minimum inactive repair now treats terminal status or non-empty `resolved_at` as terminal evidence, so a stale legacy active status cannot suppress a new handoff.
- Focused recovery suite passes `31/31`, including `T32-STALE-QUEUED-RESOLVED-ROW-REOPENS`.
- Golden was republished only after validation/readback; the old gateway is inactive again.
- No post-repair signed human-request execution has arrived yet. Customer acknowledgement, operator submission/delivery, claim, resolve, and AI-resume acceptance remain pending.

## Required Tool Precheck

- n8n-local connection and management capability: PASS
- workflow read: PASS
- workflow export: PASS
- workflow validation: PASS
- workflow structure/dependency inspection: PASS
- credential references in exports: PASS (names/types/IDs only; no values)
- direct credential list: LIMITED — n8n public API returned `403 NOT_SUPPORTED`
- n8n Docs MCP: PASS
- Context7 MCP: PASS (`/n8n-io/n8n-docs`)

n8n Docs and Context7 both confirm that drafts do not become production behavior until publication and production executions use the published version. The Golden workflow calls database sub-workflows by ID, so dependency publication must precede Golden publication.

## Fresh Dependency Readback

Golden calls:

- sender `V2mTqvY6wx57jKMg` — active/published at `9316351a-e4d4-45e3-a3bd-243499f5d8e0`
- async projection `GUK5cNasnlD1OUpS` — active/published
- error workflow `0Nzkbi3rTdU4Tr6W` — active/published at `09153e30-73fc-4e6f-8caf-a8858b084bad`

The `cachedResultName` display text on two sender call nodes contains a stale Prompt-4 label, but the bound workflow ID is consistently `V2mTqvY6wx57jKMg`. No functional edit was authorized or made in this blocked release attempt.

## Acceptance Preflight

Command: `node real-workflows/whatsapp-ai-agent/scripts/prompt4-acceptance-preflight.mjs`

- `pass=false`
- `reason=ACCEPTANCE_WINDOW_NOT_SET`
- `identity_binding=PENDING_FIRST_SIGNED_INBOUND`
- `operator_identity_source=wa_config_cache/__config_snapshot.domains.config.adminWaId`
- `operator_destination=PENDING_RUNTIME_READ`
- `customer_operator_collision=PENDING`
- `window=CLOSED`
- compatibility overrides used: no

This was the first mandatory release-gate failure. Per the release-acceptance protocol, all external side effects stopped here.

## Validation Matrix

| Test | Result | Execution ID | Reason |
|---|---|---|---|
| 01 Greeting | BLOCKED / NOT RUN | none | acceptance window and signed test identity unavailable |
| 02 Product query | BLOCKED / NOT RUN | none | same gate |
| 03 Unknown product | BLOCKED / NOT RUN | none | same gate |
| 04 Human handoff | BLOCKED / NOT RUN | none | distinct verified operator plus provider/status/claim/resolve evidence required |
| 05 Duplicate message | BLOCKED / NOT RUN | none | no authorized signed replay facility in the closed window |
| 06 Error path | BLOCKED / NOT RUN | none | no production candidate execution after gate failure |

Inherited offline evidence remains valid for the unchanged functional candidate family, but is not live Golden acceptance: handoff `30/30`, controls `176/176`, stabilization `31/31`, continuity `21/21`, context runtime `4/4`, current behavior `35/35`, identity `11/11`, and systemic trace/provider `32/32` as recorded in the current recovery/test ledgers.

Passed this attempt: tool precheck, fresh inventory/readback, export, structural validation, dependency resolution, rollback readback, backup creation.  
Failed mandatory gate: acceptance preflight.  
Live tests passed: 0.  
Live tests failed: 0 (not run after the gate failure).

## Rollback

Rollback status: VERIFIED ACTIVE/PUBLISHED and unchanged.

- Gateway: `xMlUjN9d6G1YGAuj @ f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
- Sender: `UauPWBGKfCHRD2SH @ 60c0bc9d-5e08-444a-b102-1b05abf6f185`
- Error handler: `Mpjm0J2RnXZV1azn @ 68bc2079-0702-493c-95c4-476961998fa6`
- Config sync: `9nj2rDvOxQkRP0IO @ 7c69bebf-0748-4cd8-8529-122c3eba9c7e`
- Maintenance: `SFTYrhPr2xQKvFuf @ 18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0`
- Async projection: `GUK5cNasnlD1OUpS @ 1ff4350a-a9c4-4745-a911-12032f368089`

The repaired Golden workflow, candidate sender, and candidate error handler are published at their exact versions. The old gateway is preserved inactive/unpublished. The old sender and old error handler remain published as rollback components until live handoff acceptance passes. No workflow, credential, execution, Data Table, Google Sheet, or evidence artifact was deleted.

## Authorized cutover — 2026-08-22

- Acceptance window opened for `2026-08-22T11:00:00Z`–`2026-08-22T12:00:00Z`; the canonical preflight passed with the expected `IDENTITY_BINDING_PENDING_FIRST_SIGNED_INBOUND` state.
- Current configuration snapshot is valid; the operator destination is present and `operatorAlertDestinationVerified=true` without exposing identity values.
- Published candidate WA-03 `0Nzkbi3rTdU4Tr6W @ 09153e30-73fc-4e6f-8caf-a8858b084bad`.
- Published candidate sender `V2mTqvY6wx57jKMg @ 9316351a-e4d4-45e3-a3bd-243499f5d8e0`.
- Unpublished old gateway `xMlUjN9d6G1YGAuj`; published Golden `2pCu0eK2LPUGQngX @ e89e3de8-7830-41ff-a444-396da8295215` as the sole `whatsapp-inbound` owner.
- Golden execution `7042959` proved invalid GET verification is rejected with `403`.
- Golden execution `7042967` proved invalid POST HMAC is rejected with `401`.
- Fresh signed customer traffic and provider-correlated delivery now exist for greeting, identity, Banglish, and customer handoff acknowledgements. Operator alert, claim, resolve, AI-resume, and the newly repaired catalog-count branch remain pending and are not claimed.

## Backup

- Fresh Golden export: `tasks/backups/final-release/2pCu0eK2LPUGQngX-e89e3de8-7830-41ff-a444-396da8295215-WA-Customer-Automation-Control-Plane-v1.0.0-CANDIDATE.json`
- Checksum: `tasks/backups/final-release/SHA256SUMS`
- Exact rollback/dependency exports: `tasks/backups/final-workflow-before-change/`
- n8n workflow-version history re-read for Golden and the published core family

## Remaining Risks and Required Next Gate

1. Open one explicitly authorized bounded acceptance window in the actual Codex process.
2. Bind a fresh signed inbound from a dedicated test customer identity without exposing it.
3. Confirm the canonical operator destination is present, independently verified, and distinct from the test customer.
4. Run the six-row live matrix one row at a time and stop on the first mandatory failure.
5. For handoff, require separate customer acknowledgement, operator provider submission ID, delivery status, claim, resolve, and AI resume evidence.
6. Only after all evidence passes: publish candidate error/sender dependencies first, verify them, then perform the webhook-owner cutover and publish the Golden workflow.
7. Keep the old production family available until post-cutover production readback and rollback verification complete.

Additional known parity item: the source-only `binaryMode: separate` setting did not persist into the Golden draft through the API. The current Golden candidate has no active media branch; media remains outside this release acceptance unless separately authorized and revalidated.

Fresh read-only security scan: 22 workflows scanned; 0 critical, 5 high, 17 medium, and 1 low finding. The Golden candidate has the same two medium heuristic findings already recorded for its RF1 source: the scanner cannot recognize the established raw-body HMAC gate as webhook authentication, and `🧾 Reconcile Status` matches a phone-pattern heuristic. No auto-fix was applied because generic header authentication would change Meta's webhook contract and status-logic edits are outside this release scope. The built-in audit endpoint returned `403`; the custom scan completed.

## Mutation and Git Record

- Production mutation: NONE
- Customer/provider side effects: NONE
- Credential/Meta/Data Table/Google Sheets/customer-state changes: NONE
- Legacy rename/archive: NOT PERFORMED
- Local release commit: NOT CREATED because release completion gates did not pass
- Push: NO

## Earlier blocked cutover audit — 2026-08-22

The owner-provided screenshots were reconciled against fresh n8n-local evidence. The visible WhatsApp replies came through old gateway executions `7041110` through `7041267`; Golden still has zero executions. Manual publication failed because the old published gateway and Golden both register GET/POST `whatsapp-inbound`.

Fresh validation again passed for Golden, candidate sender, and candidate error handler with zero errors and zero warnings. A pre-cutover backup manifest and audit were added under `tasks/backups/pre-golden-cutover/` and `tasks/FINAL-CUTOVER-AUDIT.md`.

At that earlier checkpoint, the canonical preflight failed at `ACCEPTANCE_WINDOW_NOT_SET`, so no mutation occurred during that attempt. This historical result is superseded by the authorized cutover section above.
