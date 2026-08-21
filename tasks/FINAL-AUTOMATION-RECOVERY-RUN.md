# Final Automation Recovery Run

RUN_ID=FINAL-AUTOMATION-RECOVERY-20260821T091025Z
STARTED_AT_UTC=2026-08-21T09:10:25Z
CURRENT_PHASE=PHASE_2_OPERATOR_VERIFICATION_GATE
CURRENT_BLOCKER=EXISTING_OPERATOR_VERIFICATION_FIELD_NOT_VISIBLE_AT_WA04_SOURCE
CURRENT_PRODUCTION=SAFE_ROLLBACK_BASELINE_ACTIVE
CURRENT_CANDIDATE=FROZEN_INACTIVE_CANDIDATE_FAMILY
ROLLBACK_FAMILY=WA-01/SUB-1/WA-03_ACTIVE
CONFIG_SYNC_STATUS=PASS_REQUIRED_FIELD_ABSENT_AT_SOURCE
OPERATOR_DESTINATION_STATUS=PRESENT_UNVERIFIED
CUSTOMER_OPERATOR_COLLISION=NO
CANARY_STATUS=INACTIVE_NOT_RUN_THIS_CONTINUATION
LIVE_TEST_STATUS=NOT_STARTED
PROVIDER_EVIDENCE_STATUS=NOT_STARTED
HANDOFF_STATE_STATUS=STALE_PREVIOUS_SIGNED_INBOUND_RESIDUE_NOT_CURRENT_COLLISION
REGRESSION_STATUS=NOT_RUN_THIS_CONTINUATION
LOCAL_COMMITS=dc596bc; dc0046f; e163205; 5ba13b8; CURRENT_LEDGER_EVIDENCE_COMMITTED
PUSH_PERFORMED=NO
FINAL_VERDICT=EXTERNAL_ACTION_REQUIRED

## Checklist

- [x] Phase 1 baseline
- [ ] Phase 2 configuration
- [ ] Phase 3 candidate/release
- [ ] Phase 4 regression
- [ ] Phase 5 bounded promotion
- [ ] Phase 6 canary
- [ ] Phase 7 live customer/operator acceptance
- [ ] Phase 8 ownership/resume
- [ ] Phase 9 cleanup
- [ ] Phase 10 evidence/commit
- [ ] Final build-ready decision

## Sanitized evidence

- n8n-local health: OK; target API `https://vibeacademy.cloud`.
- Live inventory: 21 workflows, 8 active, 13 inactive, 0 archived.
- Production gateway/sender/error family remains active; frozen RF1/V2/WA-03 candidate and canary remain inactive.
- Git worktree preserved; pre-existing untracked `the-latest-plan-prompt.md` was not staged or changed.
- Latest WA-04 scheduled execution: `6975987` completed successfully after the owner credential reconnection.
- WA-04 read the merchant Config source, built the cache rows, built `__config_snapshot`, and published it; source → cache → snapshot admin fingerprints matched.
- The current snapshot has no `operatorAlertDestinationVerified` or alternate `operatorVerified` field, so RF1's existing verification contract remains unsatisfied.
- The current canonical operator fingerprint is distinct from the customer fingerprint bound by the valid signed inbound. The old `SUPPRESSED_RECIPIENT_COLLISION` handoff row is residue from the pre-sync execution and is not current proof of collision.
- No production mutation, workflow activation, customer message, provider send, canary execution, or Git push occurred in this continuation.

## Superseding operator-verification propagation check — 2026-08-21

- Fresh WA-04 execution `6975987` succeeded; the Google Sheets read node returned 54 rows.
- The source read contained `adminWaId`, `adminCommandsOn`, `adminCommandPrefix`, and `verifyToken`, but did not contain `operatorAlertDestinationVerified`.
- The generic row builder and cache upsert also did not contain `operatorAlertDestinationVerified`; the snapshot was published without that field. Current snapshot version: `cfg-mt2t2dje-d24cdac6`.
- Therefore the exact boundary is `Google Sheets Config read → WA-04 row builder`; the required key has not reached the runtime source input. This is not an RF1/V2/WA-03 software defect and no workflow repair is authorized.
- `adminWaId` remains present with fingerprint `fp_897b06d8`; the customer/operator comparison remains `NO_COLLISION` against the signed customer binding fingerprint `fp_2eecc30f`.
- Candidate/release promotion, canary, customer messaging, provider sends, and ownership tests were correctly not started.

## Current identity-gate recheck — 2026-08-21

- Latest WA-04 success: execution `6974995`; source → built rows → snapshot → cache parity is PASS.
- Current runtime snapshot config version: `cfg-mt2sgjma-d24cdac6`; canonical source remains `wa_config_cache/__config_snapshot.domains.config.adminWaId`.
- Current source, snapshot, and cache operator fingerprint: `fp_897b06d8`; verification keys: none.
- The valid signed inbound binding is sourced from RF1 execution `6961144` and has customer fingerprint `fp_2eecc30f`. That execution used the older snapshot/config version and correctly recorded the old collision; it predates the successful WA-04 sync.
- Fresh comparison is `fp_897b06d8 != fp_2eecc30f`: `CASE_E_NO_COLLISION`. The state table also contains unrelated historical/operator-side rows; those are not acceptance-customer bindings and were excluded from the comparison.
- Current RF1 `🧾 Extract & Clean` reads the existing `cfg.operatorAlertDestinationVerified` contract, `📣 Admin Configured?` requires `operator_alert_allowed=true`, and `📣 Alert Admin` carries the verification/collision gates. WA-04 maps the merchant Config rows generically and the current snapshot contains no verification field.
- The current acceptance identity contract test passed `11/11`, including canonical runtime source, signed-inbound binding, distinct-customer pass, collision suppression, and raw-identity protection.
- `OPERATOR_DESTINATION_PRESENT=YES`; `OPERATOR_DESTINATION_VERIFIED=NO`; `CUSTOMER_OPERATOR_COLLISION=NO`; `RAW_CUSTOMER_ID_EXPOSED=NO`; `RAW_OPERATOR_ID_EXPOSED=NO`.

## Required next action

Ensure the existing `operatorAlertDestinationVerified` key is present as a key/value row in the exact merchant `Config` tab read by WA-04, with value `true`; allow the approved WA-04 sync to complete and then reply `DONE`. Do not change `adminWaId` again, edit `.env`, or create a new field/workflow repair.
