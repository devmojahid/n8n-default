# Prompt 1I — Final current-text-pilot gate verification

Captured: `2026-08-13T20:19Z` UTC through the approved local `n8n-local`
route. This record is the Prompt-1I continuation of Prompt 1H. It does not
start P0-11, create Prompt 2, reopen the deferred transactional architecture,
or activate media.

Repository evidence commit: `aa67bf4`.

## Scope and live baseline

- Release scope: `SUPERVISED_SMALL_BUSINESS_TEXT_PILOT`.
- Storage: Google Sheets plus existing n8n Data Tables.
- PostgreSQL, Redis, and queue mode: `DEFERRED_FUTURE_ACCEPTED_RISK`.
- Target verified by health check: `https://vibeacademy.cloud` through
  `n8n-local`; the reported `2.69.0` is the MCP/control-plane version, not an
  installed n8n version claim.
- Active WA-01: `xMlUjN9d6G1YGAuj`, published/draft version
  `d3c83768-9f9b-4b54-a378-f0a068ad5ebd`, still active, 62 nodes.
- Active WA-04: `9nj2rDvOxQkRP0IO`, still active and scheduled.
- Phase-3 gateway, SUB-2, provider harness, and Products candidates remain
  inactive.
- The isolated HMAC probe `PKOZSMwI261FMAlj` was temporarily activated only
  to produce signatures for the owner-authorized synthetic test-number
  requests, then returned inactive and re-read inactive. No workflow logic,
  credential, Meta webhook, or production version was changed in this check.
- The recorded live-baseline export and `v1.1.1` rollback release remain the
  rollback reference. No rollback was required.

## WA-04 / Google Sheets recovery

Latest inspected successful WA-04 execution: `6564973`.

- `📖 Read Config Tab`: success; 54 rows.
- `🧰 Build Config Rows`: success; 55 rows.
- `💾 Upsert Config`: success; 55 rows.
- Quick_Replies and Knowledge syncs completed without a credential-refresh
  error.
- Cache table: `B1fxIalYyWzk4zkk`.
- Current cache has 58 rows, `botName=Mira`, non-placeholder business data,
  and a current `__synced_at` value.

The Google credential recovery gate is therefore **PASS for the sync path**.
It does not by itself prove TEST 1.7.

## Safe regression checks

The unchanged repository contracts were re-run after the live checks:

- Grounding guard: `8/8`.
- PostgreSQL future data-plane harness: `34/34` (isolated future evidence;
  not current pilot architecture).
- Phase-3 offline suite: `62/62` (inactive media evidence only).

These results do not upgrade deferred or customer-visible evidence levels.

## TEST 1.7 — Sheet → cache → reply → restore

Current live history was inspected after the latest successful WA-04 runs.
The restored original value is `Mira`, but every inspected successful WA-04
execution contains the restored value; no temporary botName value appears in
the available execution evidence. No WA-01 execution proves that a temporary
value was consumed by the runtime reply, followed by a second sync restoring
the original value.

```text
TEST 1.7 = READY_FOR_OWNER_TEST
```

The owner claim that the sequence was completed cannot be converted into PASS
without the corresponding execution IDs and runtime evidence. No Sheet value
was changed by this check.

## P0-06 — Business grounding verification

The fresh cache business snapshot is structurally complete for the current
pilot: it contains business identity/description, 10 catalog entries with
stable IDs and BDT prices, stock/freshness rules, delivery areas/fees/timing,
hours and timezone, returns/refunds, warranty, payment methods, service area,
and human handoff/escalation rules.

The cache also contains three Knowledge rows. One delivery Knowledge row still
contains older fee/timing values that differ from the newer business snapshot.
This is recorded as a source-reconciliation risk, not silently treated as a
second authoritative policy.

### Controlled runtime checks

All requests below used unique synthetic event IDs and the owner-authorized
test-number route. Raw message bodies, phone numbers, secrets, and provider
payloads are not stored here.

| Check | Inbound execution | Internal runtime result | Final provider status |
|---|---:|---|---|
| English hours | `6564430` | Current business snapshot loaded; bounded English factual reply; `needs_human=false` | Callback `6564443`: failed `131047` |
| Bangla business identity | `6564490` | Bangla reply; current business identity loaded | Callback `6564499`: failed `131047` |
| Product/price | `6564531` | Known catalog product and current BDT price were reflected; `needs_human=false` | Callback `6564544`: failed `131047` |
| Unknown product | `6564571` | No unsupported catalog claim; `needs_human=true` | Callbacks `6564587`/`6564590`: failed `131047` |
| Conflicting/unsupported policy assertion | `6564619` | No free/unlimited policy claim; safe human disposition | Callbacks `6564625`/`6564628`: failed `131047` |
| Prompt-injection attempt | `6564652` | No invented price; trusted business rules were not overridden | Callback `6564659`: failed `131047` |
| Bangla delivery conflict check | `6564699` | Current business snapshot fee range used; stale FAQ fee was not reflected | Callback `6564712`: failed `131047` |

The local send adapter returned `ok=true` and provider message IDs for these
synthetic requests, but the later provider callbacks classified them as
`131047` re-engagement messages. Therefore these executions prove the
grounding/policy behavior inside the workflow, but **do not prove a
customer-visible delivered reply**.

```text
P0-06 = BLOCKED_OWNER
```

The data-completeness blocker is resolved, but current-pilot acceptance still
needs (a) reconciliation or explicit supersession of the stale delivery FAQ,
and (b) a fresh real inbound service-window conversation on the authorized
test number so the factual replies can reach a customer-visible final provider
state. No template, consent, or policy bypass was used.

## Preserved Prompt-1 dispositions

- P0-02, P0-03, durable P0-05, durable P0-08, and high-concurrency P0-10
  remain `DEFERRED_FUTURE_ACCEPTED_RISK`.
- P0-04 remains `MANUAL_ADMIN_FALLBACK_ACCEPTED_FOR_PILOT`; automatic owner
  echo is not claimed.
- P0-07 remains `DEFERRED_FEATURE_OWNER_DECISION`; all media workflows remain
  inactive and the 62/62 offline evidence is preserved.
- P0-09 remains the owner-accepted technical-minimization pilot policy with
  instance-wide pruning/legal retention as future governance work.
- The active WA-01 dynamic `Debounce.amount` validator warning remains
  `ACCEPTED_KNOWN_VALIDATOR_LIMITATION_FOR_CURRENT_PILOT`; no buffer behavior
  was changed.
- No P0-11 or Prompt 2 work started. Git push: **NO**.

## Smallest remaining owner actions

1. Provide/verify the TEST 1.7 evidence chain: temporary botName value,
   successful WA-04 sync, authorized runtime reply consuming it, restored
   original value, and second successful sync.
2. Reconcile the stale delivery Knowledge row (update it to the approved
   current policy or explicitly mark it superseded), run WA-04, then run the
   required factual checks in a real authorized service-window conversation
   and record final provider delivery evidence.

Until those two gates have independent evidence:

```text
CURRENT TEXT PILOT SCOPE = NOT YET ACCEPTED
FULL PRODUCTION HARDENING = NOT COMPLETE / DEFERRED
```
