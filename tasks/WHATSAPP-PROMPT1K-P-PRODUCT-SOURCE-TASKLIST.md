# Prompt 1K-P — Product-source task list

Scope: diagnose and stage the minimum Products-tab integration for the
current supervised text pilot. This task does not promote production and does
not start P0-11 or Prompt 2.

## Completed

- [x] Re-verified `https://vibeacademy.cloud` through `n8n-local`.
- [x] Traced active WA-04 and active WA-01 and confirmed the live path had no
  Products read, `__products` cache row, or product prompt input.
- [x] Read the owner-approved Products tab in side-effect-free inactive
  harness `6P4XzmzQNgRkcE9H`.
- [x] Validated P001 active / 450 BDT / stock 25 and P002 inactive.
- [x] Hardened inactive Products candidate `zmfxTteR1sTrjvvX`.
- [x] Hardened inactive text candidate `RF1x7PyBvOOYTB6Z` with Products
  precedence and deterministic product output.
- [x] Passed 9/9 synthetic product-source contract tests.
- [x] Updated release manifest, remediation state, TEST-PLAN, CHANGELOG, and
  evidence without storing secrets or customer data.
- [x] Confirmed production WA-01/WA-04 and `wa_config_cache` were unchanged;
  no `__products` row exists in the active cache yet.

## Remaining approval-gated work

- [ ] Obtain explicit approval for the minimal active WA-04/WA-01 product
  promotion; preserve current active versions and browser-editor safety first.
- [ ] After approval, promote only the text Products source path; keep all
  Phase-3 media workflows inactive.
- [ ] Run a fresh WA-04 sync and verify `__products` in the existing cache.
- [ ] Run the authorized real Meta product matrix: P001 name/ID, inactive
  P002, unknown product, prompt injection, and stock/price behavior.
- [ ] Capture inbound, WA-01, SUB-1, provider message/status, and
  customer-visible evidence; roll back if approved acceptance fails.
- [ ] Record the final promotion commit and keep Git push = NO.

## Boundaries

PostgreSQL, Redis, queue mode, media activation, P0-11, Prompt 2, credential
changes, Meta webhook configuration, and unrelated workflow redesign remain
out of scope.
