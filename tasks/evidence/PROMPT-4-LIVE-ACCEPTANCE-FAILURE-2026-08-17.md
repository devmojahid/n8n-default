# Prompt-4 Live Acceptance Failure and Candidate Repair — 2026-08-17

Evidence is sanitized. No raw phone number, WAMID, customer name, message,
provider payload, credential, token, or screenshot is stored here.

## Acceptance failure

- Target: `https://vibeacademy.cloud` through `n8n-local`.
- Window: `2026-08-17T03:27:37Z`–`2026-08-17T03:57:37Z`.
- Identity: `APPROVED_TEST_IDENTITY`.
- Candidate RF1: `b1b76232-b910-49d5-b057-b4522fba53dc`.
- Candidate V2: `792caef6-f3a9-4391-9442-634a3f13895e`.
- Failed RF1 executions: `6731334` and `6731387`.
- Related WA-03 executions: `6731343` and `6731389`.
- Customer matrix: stopped after the first mandatory failure; no further
  customer/provider tests were sent.

`Hi` and `Who are you?` entered RF1 but failed at `🏁 Winner + Merge` with
`P4_TURN_CONTEXT_INVALID_AT_WINNER`. V2 was not reached, so the expected
normal customer response was not produced.

## Evidence-backed causes

1. The inbound context contained a valid WAMID-derived `trace_id` ending in
   base64 padding (`=`). The RF1/V2 validators accepted the safe prefix and
   body but rejected the legal trailing padding. This was the primary RF1
   customer-path failure.
2. The global WA-03 error workflow classified the Winner failure as
   `HANDOFF_FAILURE` because it searched the RF1 workflow name, which contains
   `Handoff Queue`, rather than classifying from the actual failing node/error.
3. WA-03 dispatched its internal WhatsApp alert using generic admin config.
   Runtime correlation confirms `TEST_IDENTITY_COLLISION=true`: the approved
   test identity and configured admin destination were the same. The alert's
   provider status trail reached read. This is a confirmed operator-alert and
   global-error-handler recipient collision, not stale handoff state.

Classification: RF1 customer-path failure, Winner/Merge context-validation
failure, WA-03/global error-handler collision, operator-alert collision, and
workflow-name-based error classification are confirmed contributors. Stale
handoff state is not supported by the inspected executions.

## Rollback

- WA-01 active: `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`.
- SUB-1 active: `60c0bc9d-5e08-444a-b102-1b05abf6f185`.
- RF1/V2 candidates inactive and unpublished.
- Prompt-4 canary inactive.
- SUB-2 media inactive.
- Inventory: 21 workflows, 8 active, 13 inactive, 0 archived.
- No duplicate active gateway or sender was left behind.

No new customer/provider test was performed after rollback.

## Candidate-only repair

| Component | Before | New exact draft | Change |
|---|---|---|---|
| RF1 / WA-01 `RF1x7PyBvOOYTB6Z` | `b1b76232-b910-49d5-b057-b4522fba53dc` | `2c21de61-570f-4c17-a6e1-0b62cc2c1d4a` | All RF1 trace validators accept only bounded trailing WAMID padding; status trace sanitization preserves `=`; error workflow binding points to inactive hardened WA-03. |
| V2 / SUB-1 `V2mTqvY6wx57jKMg` | `792caef6-f3a9-4391-9442-634a3f13895e` | `10f768d0-c511-416f-a128-811cee458830` | Sender trace validator matches the repaired bounded grammar; error workflow binding points to inactive hardened WA-03. |
| WA-03 candidate `0Nzkbi3rTdU4Tr6W` | `a2385686-76eb-40eb-9846-5a5347b40628` | `498be2b3-3a1d-4ada-93ab-4c3a84f85dd5` | Classifies from node/error only; requires explicit verified `operatorAlertWaId` and `operatorAlertDestinationVerified=true`; otherwise records suppression and never prepares a WhatsApp alert. |
| Prompt-4 canary `xwa1fKpl0oqvXOKL` | `652d1333-d595-4f32-83b9-09ec259f1c35` | `953a378c-ec40-4952-935d-d53f80f1388f` | Rebound to the new RF1/V2 versions and accepts the same bounded trace grammar. |

SUB-2 remains `4039e693-e3ee-434e-a840-6294eb139461`, inactive and
unpromoted.

The customer surface rule is fail-closed: a global error workflow cannot
send internal telemetry to a customer when the original recipient is not
available as a trusted contract. A separately configured and independently
verified operator destination is required before WA-03 may send an alert.

## Candidate evidence

- Prompt-4 control suite: `176/176 PASS`, offline fixture, no side effects.
- Candidate stabilization suite: `31/31 PASS`, including collision-safe
  global-alert fixtures and padded-WAMID trace coverage.
- Context continuity suite: `21/21 PASS`, including padded-WAMID acceptance
  and all previous fail-closed replacement-boundary cases.
- Isolated n8n failure-surface harness: padded trace passed; colliding/admin-only
  config returned `dispatch=false`, `channel=NONE`, and
  `NO_VERIFIED_OPERATOR_DESTINATION`; distinct verified operator config was
  eligible without a provider call; `turn:unknown` failed closed.
- Rebound canary positive: `ok=true`, all required continuity fields true,
  exact new RF1/V2 fingerprints, no provider/customer/cap/handoff side effect.
- Rebound canary negative: `ok=false`, invalid trace rejected, no side effect.
- RF1, V2, WA-03 candidate, and canary runtime validation: zero errors and
  zero warnings; changed Code nodes syntax-compiled.
- Temporary harness was deactivated, deleted, and verified absent.

These are `TESTED_STAGING`/`INACTIVE_RUNTIME` evidence only. The new family
has not been promoted and has no new provider/customer acceptance evidence.

## Required state

`PROMPT 4 EXECUTION = COMPLETE`

`PROMPT 4 ACCEPTANCE = NOT_COMPLETE`

`P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`

`P1-21 EXECUTED = NO`

The next protected action is one fresh exact-version approval packet including
the WA-03 support candidate and promotion order `WA-03 → V2 → RF1`; no new
acceptance window is opened by this evidence.
