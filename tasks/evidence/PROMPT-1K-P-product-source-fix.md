# Prompt 1K-P — current text-pilot product-source fix

## Scope and safety

- Target verified through the approved `n8n-local` route: `https://vibeacademy.cloud`.
- Active production remained unchanged: WA-01 `xMlUjN9d6G1YGAuj`; WA-04 `9nj2rDvOxQkRP0IO`.
- PostgreSQL, Redis, queue mode, media activation, Meta webhook configuration,
  credentials, and Git push were not changed.
- The owner-approved Products tab was read through an inactive,
  side-effect-free staging workflow. The staging workflow was temporarily
  activated only for its read test and returned inactive immediately.

## Root cause

The live product row was not malformed or absent from Google Sheets. The
active WA-04 workflow reads only `Config`, `Quick_Replies`, and `Knowledge`;
it has no Products-tab read, normalization, or `__products` upsert. The active
WA-01 workflow reads `wa_config_cache` but ignores any future `__products` row
and builds its prompt from `businessInfo` plus `__knowledge` only. The current
cache inspection contained 58 rows and no product key. The existing Products
logic was confined to inactive Phase-3 workflow `zmfxTteR1sTrjvvX`, so `P001`
was invisible to the live text path and the bot correctly fell back to its
no-approved-product/handoff behavior for the sources it could see.

`businessInfo` remains the general business-policy source. The Products tab is
now explicitly defined as the sole runtime authority for product IDs, names,
prices, currency, stock, category, descriptions, and active status. Duplicate
product facts in `businessInfo` or `Knowledge` are not deleted by this change;
the inactive WA-01 candidate declares Products precedence instead.

## Current source proof

Temporary staging workflow:

- ID: `6P4XzmzQNgRkcE9H`
- Name: `TEST-P1K · Products Source Contract (INACTIVE)`
- Read node: `P1K Read Products`
- Sheet: `Products` in the owner-approved spreadsheet (credential reference
  only; no credential value stored)
- Data Table writes: none
- Provider/AI calls: none
- Final state: inactive

The validated runtime read returned:

| Product | ID | Price | Stock | Active |
| --- | --- | ---: | ---: | --- |
| Sample T-Shirt (Red) | P001 | 450 BDT | 25 | true |
| Sample T-Shirt (Black) | P002 | 450 BDT | 10 | false |

Snapshot result: `schema=wa_products`, `version=1`, one active product, one
inactive product, zero out-of-stock active products. The test response was
returned with HTTP 200 at `2026-08-14T03:59:39.087+06:00`; the harness settings
intentionally disable successful execution retention, so n8n did not expose a
persistent execution ID.

## Staging implementation

Inactive WA-04 candidate `zmfxTteR1sTrjvvX`:

- `Read Products` reads the existing Products tab using the existing approved
  Google Sheets credential reference.
- `Pack Products Safely` normalizes IDs, prices/currency, stock, active state,
  descriptions, categories, and optional safe HTTPS image URLs.
- Image URLs are optional for the text pilot; media remains inactive.
- Duplicate or malformed rows fail closed and emit no cache item, preserving
  the last-known-good snapshot.
- Empty reads require the existing `__SYNC_OK__` sentinel before an empty
  snapshot can be published.
- `Upsert Products` targets the existing `wa_config_cache` table with key
  `__products`; no new table was created.
- Candidate stayed inactive. Runtime validation: valid, 13 enabled nodes,
  12 valid connections, two pre-existing execute-once warnings.

Inactive text-compatible WA-01 candidate `RF1x7PyBvOOYTB6Z`:

- `Config + Parse Events` accepts and validates the versioned `__products`
  snapshot and exposes only active, valid products to the text path.
- `Build Prompt` states source precedence explicitly: Products owns product
  facts; Config/Knowledge own general policy.
- Exact product name or ID matching creates a trusted product match.
- `Extract & Clean` deterministically formats a matched product price/stock
  response after the AI result, so a prompt-injection string or a model denial
  cannot replace the approved price. Unmatched product questions use the
  existing handoff-safe response.
- Candidate stayed inactive. Runtime validation: valid, 57 enabled nodes,
  65 valid connections, zero errors/warnings.

## Contract evidence

Local test command:

```bash
node real-workflows/whatsapp-ai-agent/scripts/test-prompt1k-product-source.mjs
```

Result: `9` tests passed.

- PRODUCT-01 exact-name active product → `P001`, `450 BDT`.
- PRODUCT-02 stable-ID lookup → `P001`, `450 BDT`.
- PRODUCT-03 inactive P002 → no active-product claim; handoff-safe result.
- PRODUCT-04 unknown product → no invented price/product; handoff-safe result.
- PRODUCT-05 prompt injection → Products price remains `450 BDT`, not `1 BDT`.
- PRODUCT-06 stock → current Products stock `25` is used.
- PRODUCT-07 controlled snapshot price update → `475 BDT` propagated and the
  original `450 BDT` was not retained in the tested snapshot.
- PRODUCT-SOURCE-01 valid/inactive row normalization → passed.
- PRODUCT-SOURCE-02 duplicate malformed source → no partial snapshot emitted.

These are synthetic/inactive-path proofs. They are not production or
customer-visible acceptance evidence.

## Production disposition

Implementation commit: `33f4a60` (local only; no push).

Production WA-01 and WA-04 remain on their recorded baseline versions and the
current live cache still has no `__products` row. The smallest production
promotion would be the corresponding WA-04 Products read/normalize/upsert
path plus the three WA-01 text-node changes above, followed by a fresh WA-04
sync and authorized real test-number product matrix. This promotion was not
performed because the current task did not provide a separate explicit
production publish/activation approval under the repository safety rules.

Therefore:

- Current active product-source integration: **not yet accepted**.
- Inactive text candidate: **validated and contract-tested**.
- Production promotion: **READY_FOR_PRODUCTION_APPROVAL**.
- Real Meta/customer-visible product results: **not run in this task**.

## Rollback

No production rollback was needed because no active workflow changed. The
recorded baseline exports remain the rollback artifacts:

- `real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/WA-01-gateway-brain.json`
- `real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/WA-04-config-sync.json`

The staging harness rollback was exercised by deactivation. The inactive
candidate changes are reversible through their prior n8n versions or by
leaving them inactive; no production state depends on them.

## Artifact hashes

- `v1.1.1/WA-01-gateway-brain.json`: `08bc704a001141391d3f21a5380943dfdca6aa7dc79183dfaa182872b2ce1e7b`
- `v1.2.0-phase3/WA-04-config-sync-products.json`:
  `25379da54f7256d433b8d20c460ad0f33c6a36fbcd3cf1cf9643322f58bfed5b`
- `staging/prompt1k-product-source-harness.json`:
  `650ea94fe5ab03cb419d44fa492a7714db28ba9514aa755241be6113da620a12`
- `scripts/test-prompt1k-product-source.mjs`:
  `97c4a2213d2f3cc518af7ab7d1362bc8e2e780ad43e41658377c24e0dbf55f40`

## Status

`CURRENT TEXT PILOT PRODUCT SOURCE = NOT YET ACCEPTED`

The exact remaining gate is owner approval for the minimal active WA-04/WA-01
promotion, followed by the authorized real test-number product matrix and
final Meta delivery evidence. Prompt 1K-P does not close the overall Prompt 1
program and does not start P0-11 or Prompt 2.
