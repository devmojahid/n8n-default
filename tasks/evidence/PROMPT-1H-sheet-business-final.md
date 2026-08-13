# Prompt 1H — Final Sheet and business-grounding closure record

Captured: `2026-08-13T19:32:56Z` UTC through the approved local `n8n-local`
route. This remains Prompt 1 only. P0-11 and Prompt 2 were not started.

## 1. Current scope and baseline

```text
CURRENT_RELEASE_SCOPE = SUPERVISED_SMALL_BUSINESS_TEXT_PILOT
CURRENT_STORAGE = Google Sheets + existing n8n Data Tables
POSTGRESQL / REDIS / N8N_QUEUE_MODE = DEFERRED_FUTURE
MEDIA = DEFERRED_FEATURE_OWNER_DECISION
FULL_PRODUCTION_HARDENING = NOT COMPLETE / DEFERRED
```

The target is `https://vibeacademy.cloud`; local n8n health is PASS. The
manifest-tracked active WhatsApp workflows and active WA-01 version remain
unchanged. All Phase-3, HMAC-test, and error-harness candidates remain
inactive. No workflow, credential, webhook setting, media path, or external
transactional data plane was changed in this reconciliation.

## 2. Google credential and WA-04 recovery

The existing Google Sheets credential is now operational as proven by runtime,
not merely by a credential-list screen.

Latest successful WA-04 executions include:

```text
6563445, 6563472, 6563506, 6563545, 6563575
```

Execution `6563575` proves:

| Node | Result |
|---|---|
| `📖 Read Config Tab` | PASS; 54 input rows returned; no credential error |
| `🧰 Build Config Rows` | PASS; 55 usable rows produced |
| `💾 Upsert Config` | PASS; 55 rows upserted |
| `📖 Read Quick_Replies` / pack / upsert | PASS |
| `📖 Read Knowledge` / pack / upsert | PASS; 3 knowledge rows read |

The fresh `wa_config_cache` table (`B1fxIalYyWzk4zkk`) contains 58 rows.
`__synced_at` and the refreshed configuration rows have current update times
around `2026-08-13T19:32Z`. The prior credential-refresh failure is closed.

## 3. TEST 1.7 — Sheet → cache → reply

The original runtime `botName` is `Mira`. The recent successful WA-04 history
shows the restored value `Mira` in every inspected successful run. No execution
in the inspected history contains the required temporary botName value, and
there is no recorded customer-visible reply proving that a temporary value was
used.

Therefore:

```text
TEST 1.7 = READY_FOR_OWNER_TEST
```

The successful Sheet read/build/upsert proves the synchronization mechanism,
but it does not prove the reversible value-change acceptance sequence. The
smallest remaining test is:

1. Change only `botName` to a harmless temporary value.
2. Wait for a successful WA-04 read/build/upsert and verify that value in
   `wa_config_cache`.
3. Send one authorized synthetic test-number message and record the visible
   updated-name result if that path exposes the bot name.
4. Restore `Mira`, wait for a second successful sync, and verify restoration.

No workflow or credential change is required for this test.

## 4. P0-06 business-grounding inspection

The refreshed cache now has non-placeholder owner data, including:

- business name present: `mojarsoft`;
- non-placeholder business description present;
- timezone present;
- three knowledge rows covering general/opening-hours, delivery, and payment
  questions.

The release-scope source is still incomplete. The exact missing or unproven
fields are:

1. products/services catalog with stable product/service IDs;
2. prices and currency;
3. stock and freshness rule;
4. delivery fees, delivery areas, and delivery timing;
5. returns/refunds policy;
6. warranty/guarantee policy;
7. service area;
8. human handoff/escalation rule and contact path.

The generic delivery and payment knowledge rows do not prove the required
fee, area, timing, or complete policy fields. No product or price fact was
invented.

```text
P0-06 = BLOCKED_OWNER
```

The English/Bangla factual semantic matrix was not run because the approved
business source is still incomplete. Running those tests now would not prove
the required known-fact acceptance.

## 5. Preserved Prompt-1 evidence and deferred dispositions

Existing HMAC, dedupe, botOn/admin, error-handler, burst, mid-merge,
AI/memory, structured-output, opt-out/in, Bangla, spam, global-cap,
SUB-1-failure, manual/admin handoff, and privacy/minimization evidence remains
valid and was not unnecessarily repeated.

The following remain intentionally deferred and are not marked CLOSED:

- P0-02 atomic inbox guarantee;
- P0-03 durable outbox guarantee;
- P0-05 durable no-bypass outbox enforcement;
- P0-07 real media acceptance;
- P0-08 durable retry/DLQ;
- P0-10 high-concurrency/backpressure guarantees.

## 6. Debounce validator classification

Strict WA-01 validation still reports one pre-existing error:
`⏳ Debounce.amount` is a dynamic string while the validator expects a number.
It was not hard-coded or changed. The authorized burst and mid-merge runtime
evidence remains valid, with no demonstrated customer-visible debounce defect.

```text
ACCEPTED_KNOWN_VALIDATOR_LIMITATION_FOR_CURRENT_PILOT
```

This is not a reason to redesign the buffer in Prompt 1H.

## 7. Rollback and final result

- HMAC rollback remains the recorded `v1.1.1` / live-baseline export path.
- No rollback was required.
- No production workflow or credential was changed in this reconciliation.
- Git push: **NO**.

Because Test 1.7 lacks the temporary-value/customer-visible proof and P0-06
still lacks mandatory catalog, price, stock, delivery-policy, return,
warranty, service-area, and handoff data:

```text
CURRENT TEXT PILOT SCOPE = NOT YET ACCEPTED
FULL PRODUCTION HARDENING = NOT COMPLETE / DEFERRED
```

Smallest remaining owner actions:

1. Complete the reversible `botName` test sequence above.
2. Supply and approve the eight missing business/catalog/policy groups, then
   run the controlled English/Bangla factual tests.

Do not start P0-11, Prompt 2, media activation, PostgreSQL, Redis, or queue
mode from this record.
