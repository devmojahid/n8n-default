# Prompt 1K-P2 — live product-source promotion and acceptance

## Scope and approval

- Target: `https://vibeacademy.cloud` through the approved `n8n-local` route.
- Owner approval: minimum product-only promotion was explicitly approved.
- Scope was limited to the existing Google Sheets `Products` tab → existing
  `wa_config_cache` Data Table → active text workflow path.
- PostgreSQL, Redis, queue mode, media, Meta webhook settings, credentials,
  unrelated workflows, P0-11, Prompt 2, and Git push were not used.
- Existing unrelated worktree change `.codex/config.toml` was preserved and
  excluded from the remediation commit.

## Pre-write truth and semantic diff

Read-only checks through `n8n-local` confirmed the target and live IDs before
the write. The previous active state was:

| Workflow | Before published version | Before structure | Approved change |
| --- | --- | --- | --- |
| WA-04 `9nj2rDvOxQkRP0IO` | `b4a96a2d-7723-43b1-b584-a3855234f0b3` | 11 nodes; no Products node or `__products` path | Add only `Read Products`, `Pack Products Safely`, `Upsert Products`, and their three main connections after Knowledge upsert |
| WA-01 `xMlUjN9d6G1YGAuj` | `d3c83768-9f9b-4b54-a378-f0a068ad5ebd` | 62 nodes; 43 connection sources | Change only the existing `Config + Parse Events`, `Build Prompt`, and `Extract & Clean` Code-node bodies |

The WA-01 pre-write version-history snapshot `503` was retained and read
through `n8n-local`; its snapshot hash is
`112b430e39a13cc4b539fecb1a7fe5dcbbb6264257177863fb713b97ae7a9429`.
The WA-04 version-history endpoint returned no historical entries; its
readable rollback export remains the recorded baseline
`ab434e6c5643fa8986324c3bba6abd21ee2e5e3ce0e2522700623023abef772e`.

The inactive source artifacts were not published wholesale:

- WA-04 Products candidate `zmfxTteR1sTrjvvX`, repo hash
  `25379da54f7256d433b8d20c460ad0f33c6a36fbcd3cf1cf9643322f58bfed5b`.
- WA-01 text candidate `RF1x7PyBvOOYTB6Z`, repo hash
  `08bc704a001141391d3f21a5380943dfdca6aa7dc79183dfaa182872b2ce1e7b`.

## Production implementation

### WA-04

The six-operation atomic partial update added only the three reviewed product
nodes and three connections. Runtime validation was valid with zero errors and
two pre-existing warnings. The published/live version became
`d444b20b-304c-49b1-bc54-6183f7a7ea30`; the live MCP snapshot hash after the
write is:

`8f03109e1bde082c6763ae7e57b6ddce8ae7121fa81c12b52feb0b0761d5e79e`

The workflow remains active with 14 nodes. No media node was added.

### WA-01

The three-operation atomic partial update changed only the three existing
product-aware Code-node bodies. Runtime validation was valid with zero errors
and zero warnings. The published/live version became
`8b585104-c136-401b-9cce-c1555202d3c0`; the live MCP snapshot hash after the
write is:

`5abdad6ea166e0e55aedb8913abf598a5504ce3517ecbcc48bdc0982069cc472`

The workflow remains active with 62 nodes and 43 connection sources. No node,
connection, credential, webhook, or media path outside the approved Code-node
change was altered.

## Live WA-04 and cache proof

Latest inspected post-promotion execution:

- WA-04 execution: `6569166`
- Started: `2026-08-13T22:38:26.047Z`
- Stopped: `2026-08-13T22:38:29.604Z`
- Status: `success`
- `Read Products`: 2 rows returned
- `Pack Products Safely`: one normalized `__products` snapshot; 2 products,
  1 active, 1 inactive, 0 active out-of-stock
- `Upsert Products`: one successful upsert to `wa_config_cache`

The live cache row is in existing Data Table `B1fxIalYyWzk4zkk`:

| Field | Verified value |
| --- | --- |
| key | `__products` |
| schema/version | `wa_products` / `1` |
| source | `Google Sheets:Products` |
| snapshot freshness | `2026-08-14T04:38:29.588+06:00` |
| P001 | Sample T-Shirt (Red), 450 BDT, stock 25, `active=true` |
| P002 | Sample T-Shirt (Black), 450 BDT, stock 10, `active=false` |

Subsequent scheduled WA-04 executions `6569139` and `6569166` also completed
successfully. The cache currently contains the approved P001/P002 snapshot;
no new table was created.

## Static and offline regression evidence

The safe repository suite was rerun after promotion:

| Suite | Result | Evidence boundary |
| --- | --- | --- |
| Product source contract | 9/9 | Synthetic/inactive contract; not customer-visible |
| Raw-byte HMAC fixtures | 12/12 | Fixture proof; not a new real product message |
| Data-plane staging | 34/34 | Disposable future PostgreSQL evidence; not current production architecture |
| Owner state contract | 7/7 | Design contract; automatic owner echo remains unclaimed |
| Policy contract | 10/10 | Design contract; durable outbox gate remains deferred |
| Grounding contract | 8/8 | Synthetic deterministic guard |
| Phase-3 offline suite | 62/62 | Media remains inactive and deferred |

Existing text regressions remain preserved. WA-01 and WA-04 structural/runtime
validation passed after the live change. A fresh customer-visible regression
requires a new real inbound event after this promotion.

## Real WhatsApp acceptance boundary

The latest available real inbound WA-01 execution was `6567518`, which
predates this product promotion. It is retained as historical service-window
context only and is not used as product-source acceptance evidence. A 15-second
post-promotion observation found no new WA-01 inbound execution.

Therefore PRODUCT-A through PRODUCT-F were **not run after promotion**:

- exact-name P001 price;
- P001 ID price;
- inactive P002 handling;
- unknown product handling;
- prompt-injection price override;
- P001 stock response.

There are no post-promotion product inbound execution IDs, SUB-1 execution
IDs, provider message IDs, or final Meta sent/delivered/read/failed statuses to
claim. Prior provider statuses from before this promotion were not reused.

## Rollback and safety

- No rollback was invoked because validation and WA-04 cache synchronization
  passed and no customer-visible failure was observed.
- WA-01 rollback reference: version-history snapshot `503` and the readable
  baseline export under `real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/`.
- WA-04 rollback reference: the readable baseline export with recorded hash
  `ab434e6c5643fa8986324c3bba6abd21ee2e5e3ce0e2522700623023abef772e`.
- If rollback becomes necessary, restore only the matching baseline/version
  with explicit approval, re-read the saved and published graph, validate, and
  verify that the `__products` path is no longer active. No destructive rollback
  was run against a passing live release.
- All Phase-3/media workflows remain inactive.

## Verdict

The production product-source implementation is live and the cache integration
is proven. The current product-source acceptance gate is not yet closed because
the required post-promotion real WhatsApp customer-visible matrix and final
Meta delivery evidence are absent.

`CURRENT TEXT PILOT PRODUCT SOURCE = NOT YET ACCEPTED`

Smallest remaining action: from the authorized test number, send the six
PRODUCT-A through PRODUCT-F messages one at a time while the current service
window is open; then correlate each inbound, WA-01, SUB-1, provider message
ID, and final Meta status. Do not use a synthetic replay for this gate.

No Git push was performed. P0-11 and Prompt 2 were not started.

Local repository commit: `e4cbfd53fdc598f629baf3855323ebe12dcb515b` (no push).

## Final read-only live parity

After the bounded commits, `n8n-local` re-read both active workflows and the
existing `wa_config_cache` table. WA-01 remained active at published version
`8b585104-c136-401b-9cce-c1555202d3c0`; WA-04 remained active at published
version `d444b20b-304c-49b1-bc54-6183f7a7ea30`. Successful WA-04 execution
`6569552` stopped at `2026-08-13T22:51:29.836Z`, and the fresh `__products`
snapshot remained sourced from `Google Sheets:Products` with P001 active at
450 BDT/stock 25 and P002 inactive. `botName` remained restored to `Mira`.
All media workflows remained inactive and no unexpected drift was observed.

The follow-up documentation commit is recorded in the repository history
alongside the promotion commit.
