# Prompt 1G — Final current text-pilot acceptance checkpoint

Captured: `2026-08-13T18:43:17Z` UTC through the repository-approved
`n8n-local` route. This is the final Prompt-1G reconciliation record for the
current supervised text pilot. It does not start P0-11 or Prompt 2.

## 1. Scope and safety boundary

```text
CURRENT_RELEASE_SCOPE = SUPERVISED_SMALL_BUSINESS_TEXT_PILOT
CURRENT_STORAGE = Google Sheets + existing n8n Data Tables
POSTGRESQL = DEFERRED_FUTURE_ACCEPTED_RISK
REDIS = DEFERRED_FUTURE
N8N_QUEUE_MODE = DEFERRED_FUTURE
MEDIA_PRODUCTION_ACCEPTANCE = DEFERRED_FEATURE_OWNER_DECISION
FULL_PRODUCTION_HARDENING = NOT COMPLETE / DEFERRED
PUSH_PERFORMED = NO
P0_11_STARTED = NO
```

No PostgreSQL, Redis, queue mode, media workflow, Meta webhook setting, or
credential value was created or changed in this reconciliation. The only
unrelated working-tree change observed before documentation writes was a
pre-existing blank line in `.codex/config.toml`; it is preserved and excluded
from the remediation commit.

The deterministic revalidation run completed without changing live state:
HMAC fixtures **12/12**, owner-state contract **7/7**, policy contract
**10/10**, grounding contract **8/8**, Phase-3 offline suite **62/62**,
disposable future data-plane suite **34/34**, and retention artifact scan
**0 secret-like findings**. These remain offline/staging evidence where
identified below.

## 2. Read-only live baseline

- Repository: `/home/mojahid/dev/n8n`; branch: `main`.
- Local MCP health: PASS; target identity: `https://vibeacademy.cloud`.
- Installed n8n application version: UNKNOWN through the approved diagnostic;
  the MCP/control-plane version was not used as an n8n version claim.
- Manifest parity: PASS for the tracked WhatsApp workflow inventory; no
  unexpected production workflow drift was observed.
- Active text workflows: WA-01 `xMlUjN9d6G1YGAuj`, SUB-1
  `UauPWBGKfCHRD2SH`, WA-03 `Mpjm0J2RnXZV1azn`, WA-04
  `9nj2rDvOxQkRP0IO`, and WA-05 `SFTYrhPr2xQKvFuf`.
- Inactive candidate workflows include Phase-3 WA-01 `c4ln9FOjjUP30MsP`,
  SUB-2 `6Ge4MJ3DgB9xKEYo`, Products `zmfxTteR1sTrjvvX`, provider harness
  `GRGbbZQ8BNJbZqgt`, and the Prompt-1G error harness
  `1F4PliSUWox7oY99`.
- Active WA-01 remains on version
  `d3c83768-9f9b-4b54-a378-f0a068ad5ebd`; the rollback references remain
  `real-workflows/whatsapp-ai-agent/v1.1.1/` and
  `real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/`.

## 3. P0-01 through P0-10 disposition

| Issue | Current disposition | Evidence | Current-pilot interpretation |
|---|---|---|---|
| P0-01 | `READY_FOR_APPROVAL` | `PRODUCTION_RUNTIME_PROVEN`; active raw-byte HMAC matrix and isolated 11/11 evidence | Owner-approved HMAC boundary is live and controlled test-number cases passed. A natural Meta retry/redelivery event remains unobserved; no blanket authenticity claim is made. |
| P0-02 | `TESTED_STAGING` + `DEFERRED_FUTURE_ACCEPTED_RISK` | PostgreSQL staging 34/34 only | Current Data Tables do not provide the arbitrary-concurrency atomic inbox guarantee. |
| P0-03 | `TESTED_STAGING` + `DEFERRED_FUTURE_ACCEPTED_RISK` | PostgreSQL staging 34/34 only | Current SUB-1/direct-send path remains supervised and is not claimed to be a durable outbox. |
| P0-04 | `READY_FOR_APPROVAL` | Manual/admin live evidence | `#pause`, `#resume`, `#status`, `#off`, and `#on` are the accepted pilot control. Automatic owner echo is not claimed. |
| P0-05 | `TESTED_STAGING` + `DEFERRED_FUTURE_ACCEPTED_RISK` | Policy contract 10/10; current proactive messaging disabled | Durable no-bypass outbox enforcement is future work; campaigns/follow-ups remain disabled. |
| P0-06 | `BLOCKED_OWNER` | Grounding guard 8/8; live cache still has the explicit unconfigured placeholder | Factual business acceptance cannot close until approved source data is present and synced. |
| P0-07 | `READY_FOR_APPROVAL` / deferred feature | Phase-3 offline 62/62; candidates inactive | Voice/image production is intentionally outside the current text pilot. |
| P0-08 | `TESTED_STAGING` + `DEFERRED_FUTURE_ACCEPTED_RISK` | Isolated error path `6560013`; typed staging contract | Current error visibility is best-effort; durable retry/DLQ remains future architecture. |
| P0-09 | `READY_FOR_APPROVAL` | Technical minimization and artifact scan | Owner accepted the pilot limitation; effective instance pruning and legal retention are not claimed. |
| P0-10 | `TESTED_STAGING` + `DEFERRED_FUTURE_ACCEPTED_RISK` | Hot-path audit and staging contract | Sheets/Data Tables remain lightweight pilot storage; no arbitrary-concurrency or no-loss guarantee is claimed. |

The five transactional/high-concurrency dispositions preserve the existing
Prompt-1B PostgreSQL evidence but do not treat it as current production proof.

## 4. Current WA-04 Sheet-sync gate

The live WA-04 workflow `9nj2rDvOxQkRP0IO` is active and scheduled. Its latest
read-only executions `6562004`, `6561971`, `6561939`, `6561912`, and `6561885`
are marked technically successful, but the filtered execution data shows the
important business result:

1. `📖 Read Config Tab` returns the existing Google Sheets credential refresh
   error (`needs to be reconnected`).
2. The node's configured `continueRegularOutput`/`alwaysOutputData` behavior
   converts that failure into an output item containing an error.
3. `🧰 Build Config Rows` receives no usable config rows.
4. `💾 Upsert Config` does not execute; the cache is not refreshed.

The live `wa_config_cache` Data Table (`B1fxIalYyWzk4zkk`) has 58 rows. Its
`businessInfo` row remains the explicit unconfigured placeholder, and its
recorded update time is older than these sync attempts. This is why a green
WA-04 execution is not counted as a successful Sheet → cache sync.

Current result for TEST-PLAN row 1.7:

```text
READY_FOR_OWNER_TEST
```

The exact safe owner action is: reconnect the existing Google Sheets
credential in n8n without putting a secret in chat or Git; wait for one
successful WA-04 run that reaches the Config upsert; change only a harmless
display value such as `botName`; wait for the next sync; send one authorized
test-number message; then restore the original value and wait for a second
successful sync. No such credential or Sheet write was performed by this
session.

## 5. Business grounding gate — P0-06

The live cache is still not a complete owner-approved business source. The
guard behavior passed the synthetic no-invention test (`6558774`), but factual
business acceptance remains blocked. The following fields must be supplied
and approved, then synced and validated:

1. business identity and approved description;
2. products/services with stable IDs;
3. prices and currency;
4. stock and freshness rule;
5. delivery fees, areas, and timing;
6. business hours and timezone;
7. returns/refunds;
8. warranty;
9. payment policy;
10. service area;
11. human handoff/escalation contacts and rules.

No price, product, policy, stock, delivery, or other business fact was
invented. If the owner has already entered these values in the Sheet, the
credential reconnection and successful sync above are still required before
the runtime can accept them as current source truth.

## 6. Manual human control — P0-04

The current pilot accepts the documented manual/admin fallback:

```text
#pause <number> [minutes]
#resume <number>
#status
#off
#on
```

The owner-authorized live sequence `6559265` → `6559273` → `6559281` proved
off, ordinary-message silence, and on/recovery with the override restored.
Customer-specific pause/resume evidence is `6558600`/`6558612`. Automatic
owner-echo detection and a transactional outbound veto are not claimed.

## 7. Privacy and retention — P0-09

The owner-approved pilot policy remains in force:

- no raw customer messages/media/secrets in Git or remediation evidence;
- redacted operational evidence and minimized state;
- temporary media cleanup where the candidate path applies;
- credentials only in n8n's credential system;
- no destructive instance-wide retention change without separate approval.

The retention artifact scan remains clean with zero secret-like findings. The
effective n8n pruning configuration and legal/long-term retention period are
not asserted and are a future governance decision.

## 8. Text regression scoreboard

Previously recorded authorized test-number evidence remains valid because the
corresponding workflow artifacts were not changed in this reconciliation:

| Test | Result | Evidence |
|---|---|---|
| 1.5 dedupe | PASS, supervised replay | `6558658` / `6558670`; no second send path observed |
| 1.6 botOn | PASS | `6559265` / `6559273` / `6559281`; state restored |
| 1.7 Sheet → cache → reply | `READY_FOR_OWNER_TEST` | Historical sync `6015739` and cache reply `6558417` remain valid partial evidence; current WA-04 credential failure prevents fresh value-change proof |
| 1.8 error handler | PASS, isolated | Harness `1F4PliSUWox7oY99` → `6560013`; redacted `wa_errors` path completed |
| 2.2 burst | PASS | `6558704` / `6558705`, callback `6558715` |
| 2.3 mid-merge | PASS | `6558732` / `6558738`, callback `6558748` |
| 2.4 AI + memory | PASS | `6558824`, callback `6558835` |
| 2.5 structured output | PASS | `6558774` |
| 2.6 admin controls | PASS | `6558483`, `6559265` / `6559273` / `6559281` |
| 2.7 opt-out/in | PASS | `6558618` / `6558625`; state restored |
| 2.8 Bangla | PASS for corrected Meta envelope | `6559187`, callback `6559192` |
| 2.9 spam | PASS for synthetic oversized request | `6558893`; no downstream send path |
| 2.10 global cap | PASS, reversible | `6559907` allowed; `6559914` blocked; cap restored |
| 2.11 SUB-1 failure | PASS, natural isolated rejection | `6559850` / `6559857`, sender `6559854` / `6559861` |

The active WA-01 strict validator still reports the pre-existing dynamic
`Debounce.amount` type error. It was not hard-coded because that would alter
the existing buffer policy. The text workflow behavior was not otherwise
changed in this reconciliation.

## 9. Media and future architecture

All Phase-3 workflows remain inactive. Existing **62/62** offline evidence and
strict candidate validation are preserved. Real voice, Bangla voice, image,
image-plus-caption, fallback, and customer-visible media acceptance are not
claimed and do not block the text-only scope by owner decision.

Reopen the deferred transactional architecture only on the documented
triggers: materially higher volume, frequent same-customer concurrency,
duplicate/lost-event evidence, repeated Sheet/Data Table quota or latency
incidents, unattended paid production, multi-tenant rollout, stronger SLA,
meaningful backlog, or a business requirement for stronger delivery and
idempotency guarantees.

## 10. Rollback and final classification

- HMAC rollback artifact: `v1.1.1` / `live-baseline-2026-07-31T17-20-33Z`;
  restore the recorded pre-change version/export, re-read draft and active
  graphs, validate, and only then use it under approval.
- All temporary test harnesses and media candidates are inactive.
- No credential, Meta webhook setting, or customer recipient was changed by
  this final reconciliation.
- Local commits only; no push.

Because the current live config cannot complete the Sheet sync and the runtime
business source remains an explicit placeholder, the exact final result is:

```text
CURRENT TEXT PILOT SCOPE = NOT YET ACCEPTED
FULL PRODUCTION HARDENING = NOT COMPLETE / DEFERRED
```

Smallest remaining owner actions:

1. Reconnect the existing Google Sheets credential in n8n, then run the
   reversible botName sync test described above and restore the original value.
2. Ensure the eleven approved business/catalog/policy fields are populated
   with real owner data, then rerun the guarded English/Bangla factual tests.
3. Separately decide whether to resolve the pre-existing WA-01 debounce
   validator error; do not change the debounce value as a shortcut.

Do not start P0-11 or Prompt 2 from this record.
