# P2-ACT-007 — Live-drift reconciliation — 2026-08-15

Status: `VERIFIED`
Local closure commit: `66edcd3`

This record is the current closure evidence for the Prompt-2 live-parity
blocker. It preserves the earlier blocked read in
`tasks/evidence/P0-18-live-drift-2026-08-15.md`; that earlier record remains a
historical observation, not the current status.

## Scope, authority, and safety

- Target/API identity: `https://vibeacademy.cloud`
- Approved management route: `n8n-local`
- Fresh readback: health, workflow inventory, full workflow metadata, active
  graphs, recent executions, Data Table `__products` row, and validation.
- Owner approval used: only the known test-only Prompt-1K harness could be
  deactivated after identity/dependency proof; WA-04 was not changed.
- No customer message, Meta setting, credential, Google Sheet, production
  Data Table, webhook, or production workflow behavior was changed.

## Before reconciliation

The fresh pre-write inventory was 17 workflows, 8 active, 9 inactive, and no
archived workflows. Two parity differences were recorded:

1. WA-04 `9nj2rDvOxQkRP0IO` was saved/draft and published at
   `92594fa5-ad9e-4720-82af-11222a497668`, while the repository manifest and
   older approved pointer named `d444b20b-304c-49b1-bc54-6183f7a7ea30`.
2. TEST-P1K `6P4XzmzQNgRkcE9H` was active although its exact durable name and
   Prompt-1K evidence classify it as inactive test-only.

## WA-04 version semantics

For the current live workflow:

| Field | Verified value |
|---|---|
| Immutable workflow ID | `9nj2rDvOxQkRP0IO` |
| Saved/draft version | `92594fa5-ad9e-4720-82af-11222a497668` |
| Published version | `92594fa5-ad9e-4720-82af-11222a497668` |
| Execution version ID | Not exposed by the approved `n8n_executions` response |
| Latest successful execution | `6609638` |
| Last modified | `2026-08-14T18:28:03.329Z` |
| Active | `true` |
| Nodes / enabled nodes | 14 / 13 (the extra node is a sticky note) |
| Main connection count | 12 |
| Error workflow | `Mpjm0J2RnXZV1azn` |

n8n’s published-workflow semantics mean the latest scheduled execution ran
the currently published WA-04 graph. The execution API did not provide an
independent version ID, so no execution version ID is invented here.

## Semantic comparison

The current `92594fa5…` graph was compared with the approved product-source
artifact and with the immutable pre-product baseline.

### Current graph versus approved product-source artifact

- Nodes added: none.
- Nodes removed: none.
- Connections changed: none.
- Products Sheet read, normalization, malformed/duplicate handling, and
  `__products` cache upsert code: semantically identical.
- Credential references: unchanged; only names/IDs are represented in this
  record.
- Code body changes: none in the product normalization code. The live graph
  omits an explicit `runOnceForAllItems` parameter that the artifact declares;
  the current node behavior is the same default mode.
- Metadata-only differences: sticky-note text/position, product-node
  position, and the derived live `binaryMode` setting.
- Trigger/schedule, error behavior, retry behavior, and settings relevant to
  the sync path: unchanged.

### Current graph versus the immutable pre-product baseline

The only functional additions are the previously approved product promotion:
`Read Products`, `Pack Products Safely`, `Upsert Products`, plus the three
corresponding connections. No unrelated WA-04 behavior was found.

### Classification

`B. APPROVED/LEGITIMATE_CURRENT_PRODUCTION_STATE_MANIFEST_STALE`

The old `d444b20b…` pointer was a stale repository identity pointer, not a
reason to roll back the working product-source promotion. The manifest and
deployment lock were reconciled to the verified current `92594fa5…` state;
the old pointer remains recorded as historical evidence.

## TEST-P1K identity and controlled deactivation

- Immutable workflow ID: `6P4XzmzQNgRkcE9H`
- Exact name: `TEST-P1K · Products Source Contract (INACTIVE)`
- Purpose: Prompt-1K Products source-contract harness.
- Nodes: five; webhook/source read/normalization/summary/response only.
- Provider/customer side effects: no Meta send node, no production cache/table
  write, and no customer state mutation.
- Production callers/dependencies: none found in the active production
  workflow set.
- Current draft before/after: `cd921fb4-0f23-457b-abd8-cbc2e5917c78`.

The approved `deactivateWorkflow` operation was applied once. The workflow
was re-read with `active=false`; its published pointer is now null and its
logic was not modified. It was not deleted.

## After reconciliation

- Inventory: 17 total, 7 active, 10 inactive, 0 archived.
- Active production set unchanged: WA-01, SUB-1, WA-03, WA-04, and WA-05.
- WA-04 remained active and was not published, rolled back, or edited.
- TEST-P1K is inactive and classified `TEST_ONLY` in the manifest/lock.
- Latest WA-04 execution `6609638` succeeded. It read and upserted Config,
  Quick_Replies, Knowledge, and Products; each touched node returned expected
  output. Current `__products` contains active P001 (Sample T-Shirt (Red),
  450 BDT, stock 25) and inactive P002; no cache mutation was performed by
  this reconciliation.
- WA-04 validation: valid, 0 errors, 12 valid connections; two existing
  non-blocking execute-once warnings remain documented.
- TEST-P1K validation: valid, 0 errors, 4 valid connections.

## Hashes and rollback

- Historical approved WA-04 snapshot hash: `8f03109e1bde082c6763ae7e57b6ddce8ae7121fa81c12b52feb0b0761d5e79e`.
- Repository rollback export hash: `ab434e6c5643fa8986324c3bba6abd21ee2e5e3ce0e2522700623023abef772e`.
- Current live full-data hash: `afc90e86a47d599d85831db97fe908bf92e5c30e806a8cb5bd6b1a3c86834361`, calculated as `sha256(JSON.stringify(n8n_get_workflow(full).data, null, 2))`.

No rollback was needed. The WA-04 baseline and version-history references
remain available for an explicitly approved future rollback. TEST-P1K
deactivation is reversible only through a separately approved explicit
activation; it remains intentionally inactive.

## Final disposition

- P2-ACT-007: `VERIFIED`.
- P0-18: `CLOSED` for the current release; deployment lock is protected and
  passes against fresh parity.
- P0-20: `CLOSED` for the current bounded claims; future infrastructure,
  media, proactive, multi-tenant, scale, and enterprise claims remain
  excluded or deferred.
- Prompt-2 current-scope acceptance: complete.
- Full P0 hardening: not complete; intentionally deferred future guarantees
  remain visible.
- Push performed: `NO`.
