# P0-17 Full E2E Acceptance Matrix — 2026-08-14

Status: `BLOCKED_OWNER` for full current-release acceptance because the post-promotion product/customer matrix and one mixed-language customer-visible row are not present. Media rows are intentionally `DEFERRED_FEATURE_OWNER_DECISION` because the current release is text-only.

The authoritative row-level matrix is `tasks/evidence/P0-17-e2e-acceptance-matrix.json`. Each row records the test ID, evidence layer, expected/actual result, workflow or sanitized execution reference, provider ID/status where applicable, customer-visible result, cleanup/restoration, and PASS/FAIL/BLOCKED/DEFERRED status.

## Current result

- 44 rows are recorded; no row is fabricated as a current customer-visible pass.
- English/Bangla/basic text, HMAC, parsing, dedupe, burst, memory, admin fallback, opt-out, provider-status history, and Prompt-1 regressions are explicitly inherited or internally proven where the changed Prompt-2 paths do not invalidate them.
- The current Products source/cache promotion is present, but PRODUCT-A through PRODUCT-F after promotion have no current authorized inbound -> WA-01 -> SUB-1 -> `wamid` -> final-status chain. `P2-ACT-005` is the one human action; no repeat request is made if current evidence later proves those rows were already run.
- Mixed Bangla-English remains `BLOCKED`/not run as a current customer-visible row; it is not silently inferred from separate English and Bangla rows.
- Malformed, security, monitoring, recovery, and capacity rows use offline/inactive evidence layers and never claim provider/customer delivery.
- Voice, Bangla voice, image, image+caption, malformed media, and media-failure rows remain `DEFERRED`; Phase-3 gateway/SUB-2/provider/products candidates remain inactive.

## Provider evidence rule

Where a row is customer-visible, a final provider status and message ID are required. Historical authorized provider evidence is labeled historical and is not reused as post-promotion product proof. HTTP 200 or a screenshot alone is not accepted.

## Tests

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt2-e2e-matrix.mjs`

The matrix schema/boundary test passes. No production workflow, credential, webhook, Meta setting, customer state, or provider send was changed by this matrix work.