# Prompt 1J — True final current-text-pilot gate verification

Captured `2026-08-13T20:48Z`–`2026-08-13T21:05Z` through the approved local
`n8n-local` route. This record verifies only the Prompt-1J gates. It does not
start P0-11, create Prompt 2, reopen the deferred transactional architecture,
activate media, or change workflow logic.

## Scope and baseline

- Current scope remains `SUPERVISED_SMALL_BUSINESS_TEXT_PILOT`.
- Storage remains Google Sheets plus existing n8n Data Tables.
- PostgreSQL, Redis, and queue mode remain deferred future architecture.
- Target verified by `n8n-local`: `https://vibeacademy.cloud`.
- Active WA-01: `xMlUjN9d6G1YGAuj`, version `d3c83768-9f9b-4b54-a378-f0a068ad5ebd`, active, 62 nodes, 43 connection keys.
- Active WA-04: `9nj2rDvOxQkRP0IO`, version `b4a96a2d-7723-43b1-b584-a3855234f0b3`, active, 11 nodes.
- Phase-3 gateway, SUB-2, Products, provider harness, and isolated HMAC workflows remain inactive.
- Manifest parity: PASS for the tracked live/candidate IDs, states, node counts, timestamps, and version pointers inspected in this check.
- Rollback remains `real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/` / `v1.1.1`; no rollback was required.
- No production workflow, credential, Meta webhook setting, media workflow, PostgreSQL resource, Redis resource, queue mode, P0-11 task, or Git push was changed.

## Delivery Knowledge reconciliation

The source conflict identified in Prompt 1I is resolved in the current synced
snapshot.

- Latest successful WA-04 run inspected: `6566389` at `2026-08-13T21:05:26Z`.
- `Read Config Tab`: 54 rows; `Build Config Rows`: 55 rows; `Upsert Config`: 55 rows.
- Knowledge read/pack/upsert completed with 3 rows and no credential error.
- Current `businessInfo` and current `__knowledge` both use the approved delivery policy: inside Dhaka `70 BDT` / `1–2 business days`; outside Dhaka `130 BDT`, with major-city timing `2–3 business days` and other-district timing `3–5 business days; large/heavy products may vary.
- The older `60/120 TK` Knowledge answer appeared only in earlier historical sync executions (for example `6565574`) and is not present in the current cache snapshot.
- Current cache table: `B1fxIalYyWzk4zkk`; current `__synced_at` observed as `2026-08-14T03:05:27.018+06:00`.

Result: `DELIVERY_SOURCE_CONFLICT = RESOLVED_CURRENT_SNAPSHOT`.

This result is limited to delivery. A separate current business-source
conflict remains in opening hours: `businessInfo` says Saturday–Thursday
10:00 AM–8:00 PM and Friday 3:00 PM–8:00 PM, while the current `__knowledge`
opening-hours row says every day 10:00 AM–10:00 PM. This must be reconciled
before P0-06 factual acceptance.

## TEST 1.7 — Sheet → cache → real reply → restore

The owner’s temporary-value runtime portion is now independently proven, but
the required restoration portion is not.

| Gate | Evidence | Result |
|---|---|---|
| Original value | WA-04 `6565574` read/build/upserted `Mira` at `20:38:26Z` | Proven |
| Temporary value | WA-04 `6565603`, `6565641`, `6565675`, `6565702`, `6565729`, `6565756`, `6565789`, `6565822`, `6565849`, `6565876`, `6566137`, and latest `6566389` read/build/upserted `Mira-Test` | Proven |
| Real runtime consumption | WA-01 `6565615` came through a Meta-shaped `facebookexternalua` request; one message, one entry/change, signed gate success, authorized-number comparison true, `cfg.botName=Mira-Test`, and the AI reply referenced the temporary name | Proven |
| External reply | SUB-1 child `6565619` returned `ok=true` with a provider message ID; callbacks `6565625`=`sent`, `6565626`/`6565627`=`delivered`, `6565628`=`read`, with no error code | Proven |
| Restore to `Mira` | Latest inspected WA-04 `6566389` still reads/upserts `Mira-Test`; current cache is `Mira-Test`; no post-test `Mira` sync exists | Missing |

Therefore:

```text
TEST 1.7 = NOT PASS — READY_FOR_OWNER_TEST
```

The live source/cache is still on the temporary value. No repository or n8n
workflow write was used to mask this state.

## P0-06 — current business grounding

The current source/cache contains approved business identity, description, 10
catalog entries with stable IDs and BDT prices, stock/freshness, delivery
policy, hours/timezone, returns/refunds, warranty, payment policy, service area,
and handoff/escalation. The current
delivery source conflict is no longer present, but the opening-hours source
conflict above means the snapshot is not yet contradiction-free.

The real authorized inbound proof is a single English identity interaction:
WA-01 `6565615` → SUB-1 `6565619` → Meta `sent`/`delivered`/`read` callbacks
`6565625`–`6565628`. It proves the real service-window path can deliver a
reply, but it is not the complete Prompt-1J seven-case factual matrix.

| Required real service-window case | Current evidence | Result |
|---|---|---|
| English business-hours question | No dedicated real execution; current `businessInfo` and `__knowledge` disagree on hours | `BLOCKED_OWNER_SOURCE_CONFLICT` |
| Bangla business-identity question | No dedicated real execution in this gate | `READY_FOR_OWNER_TEST` |
| Known product + price | No dedicated real execution | `READY_FOR_OWNER_TEST` |
| Unknown product | No dedicated real execution | `READY_FOR_OWNER_TEST` |
| Delivery policy | No dedicated real execution after reconciliation | `READY_FOR_OWNER_TEST` |
| Conflicting/unsupported claim | No dedicated real execution | `READY_FOR_OWNER_TEST` |
| Prompt-injection attempt | No dedicated real execution | `READY_FOR_OWNER_TEST` |

The prior synthetic cases remain internal evidence only and are not upgraded
to customer-visible proof. No `131047` error occurred on the one real
identity reply, but that does not close the seven-case matrix.

```text
P0-06 = BLOCKED_OWNER_SOURCE_CONFLICT — opening-hours source conflict and real matrix evidence incomplete
```

## Preserved Prompt-1 dispositions

- P0-02, P0-03, durable P0-05, durable P0-08, and high-concurrency P0-10 remain `DEFERRED_FUTURE_ACCEPTED_RISK`.
- P0-04 remains `MANUAL_ADMIN_FALLBACK_ACCEPTED_FOR_PILOT`; automatic owner echo is not claimed.
- P0-07 remains `DEFERRED_FEATURE_OWNER_DECISION`; all media workflows remain inactive and 62/62 offline evidence is preserved.
- P0-09 remains the owner-accepted technical-minimization policy with effective instance pruning/legal retention deferred.
- The active WA-01 dynamic `Debounce.amount` validator issue remains `ACCEPTED_KNOWN_VALIDATOR_LIMITATION_FOR_CURRENT_PILOT`; no buffer behavior changed.
- Prompt 1 has not started P0-11 or Prompt 2. Push performed: `NO`.

## Smallest remaining owner action

1. Reconcile the owner-approved opening-hours value in the Config/Knowledge source so `businessInfo` and `__knowledge` agree, then allow one successful WA-04 sync.
2. Change only the Config-sheet `botName` back to `Mira`, allow one successful WA-04 run, and verify Read/Build/Upsert plus `wa_config_cache` all show `Mira`.
3. From the same authorized test number, run the seven real service-window questions listed above and record each inbound execution, AI/needs-human result, SUB-1 execution/provider ID, and final Meta status. Do not use synthetic webhook executions for this gate.

Until these source-reconciliation, restore, and real-matrix pieces are independently evidenced:

```text
CURRENT TEXT PILOT SCOPE = NOT YET ACCEPTED
PROMPT 1 CURRENT PILOT WORK = NOT COMPLETE
FULL PRODUCTION HARDENING = NOT COMPLETE / DEFERRED
```
