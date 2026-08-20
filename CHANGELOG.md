# Changelog

## 2026-08-21 — Live product-contract failure rolled back; targeted repair frozen

- Correlated TEST-01 through TEST-07 on the published candidate family and
  confirmed transport/provider status for TEST-01 through TEST-04.
- Proved TEST-03 was truncated by RF1 `Extract & Clean`: a request for price
  and availability selected the stock-only renderer even though the approved
  product snapshot contained both fields.
- Preserved the approved unknown-product escalation policy and human-ownership
  veto; TEST-04 handoff was policy-conformant and caused later turns to stop.
- Rolled production back to the verified WA-01/SUB-1/WA-03 baseline. Added
  one inactive generic multi-field product renderer, rebound the inactive
  canary, and verified the focused suite at `35/35` plus the current suites.
- No media/proactive activation and no Git push.

## 2026-08-21 — Dependency-safe promotion order verified; customer acceptance pending

- Reused the frozen RF1/V2/WA-03 family without changing workflow content.
- Published candidate WA-03, published candidate V2, deactivated old WA-01
  while retaining old SUB-1 published, then activated candidate RF1 last.
- Readback confirms one active production WhatsApp inbound owner on RF1 and
  exact candidate bindings. Old SUB-1 remains available only as a
  non-triggering rollback dependency because old WA-01's saved graph references
  it.
- The exact canary passed one positive and four negative synthetic probes and
  was restored inactive. Real customer/provider acceptance is still pending;
  no Git push was performed.

## 2026-08-21 — Final acceptance blocked by n8n promotion dependency

- The single final acceptance window passed all offline/current prechecks and
  began the frozen-family cutover. n8n rejected the old gateway deactivation
  because its saved graph still referenced the old sender after that sender was
  temporarily unpublished.
- No RF1 switch, customer matrix, provider send, or candidate-content change
  occurred. The rollback gateway, sender, and WA-03 were restored at exact
  versions; candidate RF1/V2/WA-03, canary, and media remain inactive and
  proactive messaging remains disabled.
- Final verdict: `FINAL_ACCEPTANCE_FAILED_SAFE_ROLLBACK`. The only next action
  is a dependency-safe promotion-order correction; historical Prompt-X work
  remains closed and no push was performed.

## 2026-08-21 — Final acceptance no-response rollback

- The three signed acceptance messages reached the exact frozen RF1 candidate
  and completed the RF1 path, but all three V2 calls stopped at `Prepare Send`
  with `HUMAN_OWNERSHIP_ACTIVE` before the provider `Send` node.
- Read-only state evidence proved a pre-existing queued handoff plus
  `pause_reason=handoff` was carried into the acceptance customer state. No
  provider message IDs or status callbacks existed for these turns; WA-03 did
  not execute.
- Rolled back immediately to the exact verified WA-01/SUB-1/WA-03 baseline.
  Candidate, canary, and media remain inactive; proactive messaging remains
  disabled. No workflow code or ambiguous customer/handoff state was changed.
- Final verdict: `AUTOMATION_SAFE_ROLLBACK_NEEDS_ONE_TARGETED_FIX`.

## 2026-08-20 — Live customer acceptance failure and targeted repair freeze

- The real customer matrix reached the active rollback gateway/sender and
  provider status path, but failed mandatory current-turn language fidelity
  and customer/operator telemetry isolation. The runtime operator destination
  collided with the customer recipient; the repaired candidate was not live
  for these failures.
- Rolled back/kept live the verified baseline: one production gateway, one
  sender, rollback ready, canary/media inactive, and proactive messaging
  disabled. No speculative production repair or Git push was performed.
- Frozen one corrected inactive family for a future final acceptance attempt:
  RF1 `93e9e2dd-52f5-4153-9990-5c6ea29a13a2`, V2
  `5f2080d4-efe4-4c58-8eab-252c0aae1c48`, WA-03
  `09153e30-73fc-4e6f-8caf-a8858b084bad`, canary
  `8b132283-9cce-4811-aabf-e67662c61e47`.
- Deterministic regressions pass `25/25`; current suites pass
  `176/176`, `31/31`, `21/21`, `4/4`, and `31/31`; the no-side-effect
  canary passed. Current customer acceptance remains failed/not closed.

## 2026-08-20 — Current-scope recovery handoff

- Reconciled fresh `n8n-local` runtime truth: one active WhatsApp gateway and sender on the rollback family; the latest coherent RF1/V2/WA-03 recovery family remains inactive.
- Verified the current product snapshot, candidate bindings, rollback readback, runtime validation, six current offline suites, and a positive/five-negative side-effect-free canary.
- Preserved the active baseline because the distinct non-operator customer identity is unavailable; no protected customer acceptance attempt was opened and no provider/customer side effect was initiated.
- Externalized tracked MCP/provider credential literals in `opencode.json` without rotating credentials. Historical Prompt-X records remain preserved but are superseded for day-to-day development.
- Added `tasks/AUTOMATION-BUILD-READY-HANDOFF.md` and `tasks/evidence/AUTOMATION-BUILD-READY-RECOVERY-2026-08-20.md`; push remains prohibited.
- Repaired only the inactive candidate’s proven context/provider defects: exact inbound-ID reconstruction, validated RF1-to-V2 context-status propagation, and provider-error-aware acceptance/breaker classification. The candidate remains inactive pending the single distinct-identity gate.

## 2026-08-20 — Prompt-4 Wave-A/B3 gate reconciliation

- Correlated the real Aug-20 baseline executions: transport and provider status
  are alive, while the legacy active family still shows language-fidelity
  regressions. The visible internal handoff metadata is classified as an
  admin/operator identity collision, not accepted as a distinct-customer leak.
- Re-read the exact approved inactive family, rollback, HMAC/signature,
  ownership/opt-out vetoes, canary isolation, and duplicate-path state.
- Protected promotion remains blocked because no distinct non-operator customer
  identity or durable acceptance window is present. No n8n activation, provider
  send, or P1-21 work occurred.

## 2026-08-20 — Fresh Codex Prompt-4 recovery reconciliation

- Reconciled the live n8n-local inventory and confirmed production remains on the verified WA-01,
  SUB-1, WA-03, WA-04, and WA-05 rollback family; no production/provider/customer state changed.
- Re-ran the Prompt-4 offline suites: 176/176 controls, 31/31 stabilization, 21/21 context
  continuity, 4/4 context-contract runtime, and 31/31 systemic contract.
- Corrected one inactive Prompt-4 canary binding from superseded RF1 `abfbc…` to current repaired
  RF1 draft `356f…`; the canary now has inactive version `0c9fdf96-454c-4bf2-802d-fd04895168c8`.
- The candidate-family change invalidates the prior exact approval. Prompt-4 acceptance remains
  incomplete pending fresh exact approval, a distinct non-operator test identity, and a durable
  30-minute window. Media, proactive messaging, and P1-21 remain out of scope.

## 2026-08-17 — Prompt 4 P4-REPAIR-F (final pre-acceptance repair)

- Repaired a runtime `ReferenceError` defect class in RF1 (`WA-01 · WhatsApp Gateway + Brain`).
  `assertContext()` referenced the block-scoped bare `contextContractVersion` (defined only inside
  the sibling `makeContext()`), which is undefined in `assertContext`'s scope. The defect existed in
  THREE guard Code nodes: `🧾 Restore Turn Context After Lease` (`p4ctx-lease-20260817`),
  `🧾 Restore Turn Context After State Recheck` (`p4ctx-state-20260817`), and
  `🧾 Final Ownership Veto` (`p3owner-0002`). V2 `🧮 Prepare Send` was already correct.
- Fix: `contextContractVersion === 'P4-TURN-CONTEXT-1'` →
  `ctx.context_contract_version === 'P4-TURN-CONTEXT-1'` (the canonical value `makeContext` already
  returns on `ctx`). Applied via `patchNodeField` to all three RF1 nodes; validated and runtime-tested.
- Hardened acceptance preflight (operator-collision + durable window) as Boolean-only tooling that
  never logs raw wa_id values or tokens:
  `scripts/prompt4-acceptance-preflight.mjs`.
- Added runtime fixture `scripts/prompt4-context-contract-runtime.mjs` (4/4 PASS) that executes the
  exact node logic — the gap the offline suites missed.
- Repaired RF1 draft: version 54 (version id 854), unpublished, INACTIVE. Supersedes the approved
  `abfbc908-…` candidate. No promotion, no provider/customer action, no git push.
- Prompt-4 acceptance remains NOT_COMPLETE; P1-21 not started. Fresh exact P4-ACT-001 approval
  (naming RF1 v54) + a separate non-operator customer test identity + a synchronized window are
  required before any future promotion.
