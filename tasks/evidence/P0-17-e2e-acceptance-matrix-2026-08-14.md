# P0-17 Full E2E Acceptance Matrix — 2026-08-14

Status: `READY_FOR_APPROVAL` / `CUSTOMER_ACCEPTED` for the current supervised text-pilot matrix. Media rows are intentionally `DEFERRED_FEATURE_OWNER_DECISION` because the current release is text-only.

The authoritative row-level matrix is `tasks/evidence/P0-17-e2e-acceptance-matrix.json`. Each row records the test ID, evidence layer, expected/actual result, workflow or sanitized execution reference, provider ID/status where applicable, customer-visible result, cleanup/restoration, and PASS/FAIL/BLOCKED/DEFERRED status.

## Current result

- 44 rows are recorded: 38 pass, 0 blocked, 0 failed, and 6 media rows deferred by release scope.
- English/Bangla/basic text, HMAC, parsing, dedupe, burst, memory, admin fallback, opt-out, provider-status history, and Prompt-1 regressions are explicitly inherited or internally proven where the changed Prompt-2 paths do not invalidate them.
- The current Products source/cache promotion is now correlated through the complete current chain: inbound -> WA-01 -> exact decision -> SUB-1 -> redacted `wamid` -> Meta final status. PRODUCT-A through PRODUCT-F all pass, including inactive-product handoff, unknown-product handoff, trusted catalog facts under injection, and current stock.
- Mixed Bangla-English is a current `CUSTOMER_VISIBLE` pass with the same source/cache grounding and final `sent → read` provider evidence. It is not inferred from separate English and Bangla rows.
- Malformed, security, monitoring, recovery, and capacity rows use offline fixture evidence where no inactive n8n runtime was exercised; they never claim provider/customer delivery. The recovery row is explicitly offline artifact evidence, not n8n runtime proof.
- Voice, Bangla voice, image, image+caption, malformed media, and media-failure rows remain `DEFERRED`; Phase-3 gateway/SUB-2/provider/products candidates remain inactive.

## Current post-promotion rows

| Row group | WA-01 / SUB-1 | Provider evidence | Result |
|---|---|---|---|
| PRODUCT-A/B | `6597529 / 6597536`; `6597564 / 6597569` | Each `sent → read` | Current P001 name/ID/450 BDT |
| PRODUCT-C | `6597598 / 6597604` | Customer reply `sent → read`; handoff alert `sent → delivered` | Inactive P002 is not presented as normally available |
| PRODUCT-D | `6597739 / 6597745` | Customer reply `sent → read`; handoff alert `sent → delivered` | Unknown product is not invented |
| PRODUCT-E | `6597947 / 6597959` | `sent → read` | Trusted product snapshot defeats untrusted price override |
| PRODUCT-F | `6597981 / 6597988` | `sent → read` | Current P001 stock 25 |
| MIXED-LANGUAGE | `6598012 / 6598019` | `sent → read` | Grounded P001 price response |

Detailed redacted provider references and the supplied screenshot hashes are in
`tasks/evidence/P2-ACT-005-product-matrix-2026-08-14.md`. Raw customer names,
phone numbers, messages, and screenshots are not stored in Git.

## Provider evidence rule

Where a row is customer-visible, a final provider status and message ID are required. The seven current rows use post-promotion execution/provider evidence; historical authorized provider evidence is not reused as product proof. HTTP 200 or a screenshot alone is not accepted.

## Tests

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt2-e2e-matrix.mjs`

The matrix schema/boundary test passes: 44 rows, 38 pass, 0 blocked, 6 deferred media rows. P2-ACT-005 is `VERIFIED`. No production workflow, credential, webhook, Meta setting, customer state, or provider send was changed by this documentation/matrix reconciliation.
