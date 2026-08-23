# Final Workflow Consolidation State

Project: WhatsApp AI Automation  
Migration: Multi-workflow estate → one operational control-plane/front-door workflow  
Target: `https://vibeacademy.cloud`  
Started: 2026-08-22 (Asia/Dhaka)

Every future Codex session working on this consolidation must read this file first, then `tasks/FINAL-AUTOMATION-RECOVERY-RUN.md` and `tasks/HANDOFF-RECOVERY-FINAL-2026-08-21.md`.

## Status

- [x] Audit complete
- [x] Golden workflow created
- [x] Validation complete
- [ ] Regression complete
- [ ] Published
- [ ] Old workflows archived

## Golden candidate

- Name: `WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`
- ID: `2pCu0eK2LPUGQngX`
- Draft version: `e89e3de8-7830-41ff-a444-396da8295215`
- State: inactive/unpublished
- Nodes: 98 total; 92 functional and 6 documentation notes
- Source parity: 92/92 functional nodes identical; connections exact
- Validation: 0 errors, 0 warnings, 0 invalid connections
- Webhook path: unchanged candidate path `whatsapp-inbound`; inactive, so production ownership remains with the rollback gateway
- Dependencies: candidate sender `V2mTqvY6wx57jKMg`, candidate WA-03 `0Nzkbi3rTdU4Tr6W`, and published async projection `GUK5cNasnlD1OUpS`

The platform did not persist the source-only `binaryMode: separate` workflow setting through either partial or full API settings updates. Functional nodes and connections remain exact, and the current golden candidate has no active media branch. Treat this as an explicit pre-publish parity item if media enters scope.

## Current objective

Create one inactive golden front door from the exact latest RF1 candidate without modifying its business logic, existing workflows, credentials, Meta configuration, webhook path, Google Sheets, Data Tables, or stored evidence.

## Candidate source

- Gateway: `RF1x7PyBvOOYTB6Z @ e403261e-6758-4a25-9cdd-0ece4496d363`
- Sender dependency: `V2mTqvY6wx57jKMg @ 9316351a-e4d4-45e3-a3bd-243499f5d8e0`
- Error dependency: `0Nzkbi3rTdU4Tr6W @ 09153e30-73fc-4e6f-8caf-a8858b084bad`
- Async projection: `GUK5cNasnlD1OUpS @ 1ff4350a-a9c4-4745-a911-12032f368089`

## Production rollback

- Gateway: `xMlUjN9d6G1YGAuj @ f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
- Sender: `UauPWBGKfCHRD2SH @ 60c0bc9d-5e08-444a-b102-1b05abf6f185`
- Error workflow: `Mpjm0J2RnXZV1azn @ 68bc2079-0702-493c-95c4-476961998fa6`

## Safety locks

- Do not publish or activate the golden candidate before final live acceptance.
- Do not deactivate/unpublish the current production family during candidate construction.
- Do not delete or rename existing workflows.
- Do not modify credentials, Meta settings, webhook URLs, Google Sheets, Data Tables, or customer state.
- Do not claim that one control canvas removes sub-executions; n8n keeps linked parent/sub-execution records.
- Do not claim perfect or forever-working behavior.

## Current gate

`STATUS=INACTIVE_GOLDEN_CREATED_AND_STRUCTURALLY_VALIDATED`  
`PUBLISH_GATE=BLOCKED`  
`BLOCKER=LATEST_HANDOFF_FAMILY_HAS_NO_FINAL_LIVE_CUSTOMER_OPERATOR_PROVIDER_ACCEPTANCE_AND_REQUIRED_PRODUCTION_SUBWORKFLOWS_ARE_UNPUBLISHED`  
`PRODUCTION_MUTATION=NONE`

## Acceptance preflight — 2026-08-22

The repository preflight was run in the current Codex process and failed closed:

- `pass=false`
- `reason=ACCEPTANCE_WINDOW_NOT_SET`
- `identity_binding=PENDING_FIRST_SIGNED_INBOUND`
- `window=CLOSED`
- compatibility overrides were not used

No runtime regression, customer message, provider send, dependency publication, gateway cutover, legacy rename, or archival action was attempted after this first mandatory release-gate failure.

Fresh final live readback: 22 workflows total, 8 published/active, 14 inactive. The published rollback gateway/sender/error family remains unchanged; RF1/V2/candidate WA-03 and the new golden control-plane candidate remain inactive.

## Evidence pointers

- Audit: `tasks/FINAL-WORKFLOW-CONSOLIDATION-AUDIT.md`
- Pre-change exports: `tasks/backups/final-workflow-before-change/`
- Current recovery state: `tasks/FINAL-AUTOMATION-RECOVERY-RUN.md`
- Handoff recovery: `tasks/HANDOFF-RECOVERY-FINAL-2026-08-21.md`
