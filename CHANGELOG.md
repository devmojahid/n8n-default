# Changelog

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
