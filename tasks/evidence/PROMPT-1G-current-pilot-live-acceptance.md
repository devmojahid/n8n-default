# Prompt 1G — Current supervised text-pilot live acceptance evidence

Captured: `2026-08-13T17:49:42Z` (continuation of the owner-approved live reconciliation)

Target: `https://vibeacademy.cloud` through the repository-approved `n8n-local`
route (`http://127.0.0.1:17321/mcp`). Branch: `main`.

This record continues Prompt 1 only. P0-11 and Prompt 2 were not started.
PostgreSQL, Redis, n8n queue mode, new credentials, Meta webhook settings, and
media activation were not introduced.

## Owner-approved current scope

```text
CURRENT_RELEASE_SCOPE = SUPERVISED_SMALL_BUSINESS_TEXT_PILOT
CURRENT_STORAGE = Google Sheets + existing n8n Data Tables
POSTGRESQL = DEFERRED_FUTURE_ACCEPTED_RISK
REDIS = DEFERRED_FUTURE
N8N_QUEUE_MODE = DEFERRED_FUTURE
P0_01_HMAC = OWNER_APPROVED
P0_04 = MANUAL_ADMIN_FALLBACK_ACCEPTED_FOR_PILOT
P0_07 = DEFERRED_FEATURE_OWNER_DECISION
P0_09 = ACCEPT_TECHNICAL_MINIMIZATION_WITH_KNOWN_LIMITATION
```

The isolated PostgreSQL result from Prompt 1B remains preserved future
architecture evidence only: **34/34** synthetic cases. It is not integrated
with n8n and does not prove current pilot no-loss, no-duplicate, ordering,
durable retry/DLQ, or arbitrary-concurrency guarantees.

## Read-only baseline and live parity

- Local n8n health: PASS; target identity matched the manifest.
- Installed n8n application version: UNKNOWN from the approved diagnostic; the
  MCP/control-plane value `2.69.0` was not used as an n8n version claim.
- Active WA-01: `xMlUjN9d6G1YGAuj`, active and draft version
  `d3c83768-9f9b-4b54-a378-f0a068ad5ebd`, 62 nodes, 43 connection keys.
- Active SUB-1: `UauPWBGKfCHRD2SH`.
- Active WA-03/WA-04/WA-05: `Mpjm0J2RnXZV1azn`, `9nj2rDvOxQkRP0IO`,
  `SFTYrhPr2xQKvFuf`.
- Phase-3 gateway, SUB-2, Products, provider harness, handoff candidate, and
  both HMAC test workflows remained inactive. The HMAC probe was temporarily
  activated only to sign isolated test requests and was inactive after every
  run.
- No unexpected manifest drift was observed before the active write or after
  the test runs.

## P0-01 — raw-byte HMAC migration and acceptance

The owner-approved active text-path change is recorded in the secret-free
contract artifact:

`real-workflows/whatsapp-ai-agent/staging/prompt1g-active-text-contract.json`

The active WA-01 POST branch now sends the Webhook binary `data` directly to
Crypto HMAC (`SHA256`, hex) before parsing. `Raw→Text` remains a separate
parser branch. The GET verification branch and signature gate were preserved.
The existing logical `WhatsApp App Secret` credential reference was reused;
no credential value was read or changed.

Relevant contract hashes:

- before: `17237c0d98290f1dbf000c1f981ccc7b8dd4737f17cbd1fd8d850dc8f7ae8b5b`
- after: `a6ce6380368fa8d2c3eea70be6c16d8b09beaa81c6a2eeebaaf7b54058ac8df4`

Live synthetic authentication evidence:

| Case | Execution | Result |
|---|---:|---|
| valid empty envelope / ASCII | `6558280`, `6558312` | HTTP 200; authenticated path continued |
| missing signature | `6558282` | HTTP 401; no config/parser side effect |
| wrong signature | `6558284` | HTTP 401; no config/parser side effect |
| Bangla, emoji, mixed Unicode, escaped Unicode | `6558315`, `6558318`, `6558320`, `6558322` | HTTP 200 |
| one-byte mutation with original signature | `6558325` | HTTP 401 |
| GET verification | `6558328` | HTTP 200; GET branch preserved |

The corrected Meta-shaped Bangla message also passed the active boundary and
text path: inbound `6559187`, provider status callback `6559192`. The outbound
quick reply returned `ok=true` and a provider message ID. The recipient was the
owner-authorized test number; no unapproved customer recipient was used.

The prior malformed Bangla harness input (`6558873`) is not counted: its
`messages[].text` shape omitted `body`, which correctly produced empty parsed
text. The corrected run used `messages[].text.body` and reached the Bangla
quick-reply path.

P0-01 disposition: `READY_FOR_APPROVAL` for the current supervised pilot;
the active raw-byte change is owner-approved and live synthetic/authorized
test-number evidence exists. A real Meta retry/redelivery event remains
unproven, so this is not a blanket production authenticity claim.

## Owner/admin control evidence

Automatic owner-echo detection remains unclaimed. The pilot uses the explicit
manual/admin fallback only:

```text
#pause <number> [minutes]
#resume <number>
#status
#off
#on
```

The active `🤖 Bot On?` gate was minimally corrected so an authorized admin
command can recover the bot after `#off`, while ordinary messages remain
blocked when the override is false.

Clean live sequence:

- `6559265`: `#off` wrote the false override and returned the admin reply.
- `6559273`: ordinary test message while off reached `⏭️ Skip`; no send path.
- `6559281`: `#on` cleared the override and returned the admin reply.
- Final cache state: override empty; the bot remained restored.

Additional owner-authorized state checks:

- `6558600`: customer-specific pause write.
- `6558612`: customer-specific resume write.
- `6558618`: opt-out confirmation/state.
- `6558625`: opt-in confirmation/state.

P0-04 disposition: `READY_FOR_APPROVAL` for the current pilot manual fallback,
with live admin/state evidence. Automatic owner echo and an atomic outbound
send veto remain future limitations because the current Data Table/direct
sender architecture is intentionally retained.

## Current text regression evidence

Only authorized synthetic/test-number traffic was used. Raw customer content,
phone numbers, tokens, and provider payloads are not stored in this record.

| Test | Evidence | Result |
|---|---|---|
| 1.5 dedupe | `6558658` first delivery; `6558670` exact replay | One `wa_dedupe` row; replay stopped at `🆔 New wamid?`; no second send path observed |
| 1.6 botOn/admin recovery | `6559265`, `6559273`, `6559281` | PASS; off skipped ordinary message, on restored override; final state restored |
| 1.7 cache → reply | `6558417`, status callback `6558426` | PASS for cache-driven quick reply and provider result; historical Sheet → cache sync `6015739` remains the Sheet-side evidence, so a new value-change sync was not re-run |
| 1.8 error handler | `6560013` | PASS in dedicated inactive harness `1F4PliSUWox7oY99` (artifact `real-workflows/whatsapp-ai-agent/staging/prompt1g-error-handler-harness.json`): the synthetic required failure reached WA-03, was written to `wa_errors`, and the configured admin-alert path completed; the harness was returned inactive |
| 2.2 burst | `6558704`, `6558705`, callback `6558715` | PASS; loser/winner election produced one downstream AI send path |
| 2.3 mid-merge | `6558732`, `6558738`, callback `6558748` | PASS; two buffer rows were processed and the later execution owned the reply |
| 2.4 AI + memory | `6558824`, callback `6558835` | PASS; follow-up path read prior conversational context and sent a bounded reply |
| 2.5 structured output | `6558774` | PASS for Output Schema → Extract & Clean → Send AI Reply; no raw malformed structured output reached the recipient |
| 2.6 admin controls | `6558483`, `6559265`, `6559281`, `6558600`, `6558612` | PASS for the documented manual controls and customer-specific pause/resume |
| 2.7 opt-out/in | `6558618`, `6558625` | PASS; suppression and re-subscription state restored |
| 2.8 Bangla | `6559187`, callback `6559192` | PASS for corrected Meta envelope; Bangla parsed, matched the Bangla quick reply, and provider send returned `ok=true` |
| 2.9 spam | `6558893` | PASS for the tested oversized synthetic request: no downstream reply/send path observed; normal state was not changed by this request |
| 2.10 global cap | `6559907`, `6559914`; SUB-1 children `6559910`, `6559917` | PASS for the reversible pilot cap check: the temporary cap allowed the first send, blocked the next with `error_code=cap`, advanced the global counter once, and the original cap was restored |
| 2.11 SUB-1 failure | `6559850`, `6559857`; SUB-1 children `6559854`, `6559861` | PASS for a natural isolated provider rejection: SUB-1 returned `ok=false`/`ERR_BAD_REQUEST`, recorded `wa_errors`, and no customer message was delivered; no retry storm was observed |

The active WA-01 strict validator currently reports 65 valid connections, 0
invalid connections, 109 expressions, 17 warnings, and one pre-existing error:
`⏳ Debounce.amount` is a dynamic string where the validator expects a number.
It was not hard-coded in production because doing so would change the existing
buffer policy. The inactive Phase-3 candidate retains the separate numeric
staging correction and its 0-error validation evidence.

## P0-06 business grounding

The live `wa_config_cache` still contains the explicit unconfigured business
placeholder, and the knowledge snapshot does not establish a complete
owner-approved catalog/policy source. The live grounding test `6558774`
answered the synthetic price question without inventing a price and followed
the safe unavailable-information path. This proves the guard behavior, not
factual business acceptance.

Required owner-approved data before factual business acceptance:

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
11. handoff/escalation contacts and rules.

P0-06 remains `BLOCKED_OWNER`; no business fact was invented.

## P0-07 media boundary

The Phase-3 gateway `c4ln9FOjjUP30MsP`, SUB-2 `6Ge4MJ3DgB9xKEYo`, Products
candidate `zmfxTteR1sTrjvvX`, and provider harness `GRGbbZQ8BNJbZqgt` remain
inactive. Existing Phase-3 offline evidence remains **62/62 PASS** and the
strict inactive-candidate validation remains 0 errors. Real voice, Bangla
voice, image, image-plus-caption, failure/fallback, and customer-visible media
acceptance are not claimed.

P0-07 disposition: `DEFERRED_FEATURE_OWNER_DECISION` / `READY_FOR_APPROVAL`,
not a current text-pilot blocker.

## P0-09 privacy/retention boundary

The owner accepted technical minimization with a known limitation. Current
controls remain: no raw customer content/media/secrets in Git or remediation
evidence, redacted evidence identifiers, minimized operational state, temporary
media cleanup in candidates, and credentials only in n8n's credential store.
The repository artifact scan remains 0 secret-like findings. No active
instance-wide retention setting was changed; effective pruning and legal
retention periods remain unknown and are not guessed.

P0-09 is accepted for the supervised pilot with this explicit limitation, but
the full production-hardening gate is not closed.

## Deferred future risks

P0-02, P0-03, P0-05 durable no-bypass policy enforcement, P0-08 durable
retry/DLQ, and P0-10 high-concurrency/backpressure guarantees remain
`DEFERRED_FUTURE_ACCEPTED_RISK`. Existing 34/34 PostgreSQL staging evidence is
preserved and not treated as current production proof.

Reopen the stronger data plane on materially higher volume, frequent
same-customer concurrency, duplicate/lost-event evidence, repeated Sheets/Data
Table quota or latency incidents, unattended paid production, multi-tenant
rollout, stronger SLA, meaningful backlog, or a business requirement for
stronger delivery/idempotency guarantees.

## Rollback and safety

- Primary rollback artifacts remain
  `real-workflows/whatsapp-ai-agent/v1.1.1/` and
  `real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/`.
- HMAC rollback: restore the recorded pre-change WA-01 version/export, then
  re-read both draft and active graphs and validate before any approved use.
- Admin-gate rollback: restore the prior `🤖 Bot On?` condition only if the
  owner explicitly decides to remove admin recovery; no rollback was needed.
- All HMAC test workflows were inactive after testing.
- No Meta callback URL/settings or credentials were changed. Authorized
  test-number messages were the only external test traffic.
- Push performed: **NO**.
- Prompt-1G local commit: `9d905eb`.

## Current classification

Because the live business source is still explicitly unconfigured and the
Sheet value-change sync remains unproven, the complete current text-pilot
acceptance gate is not yet proven:

```text
CURRENT TEXT PILOT SCOPE = NOT YET ACCEPTED
FULL PRODUCTION HARDENING = NOT COMPLETE / DEFERRED
```

The smallest remaining owner actions are: provide the approved business data;
complete a real Sheet value-change sync if that release row is required; and
decide whether the pre-existing Debounce validator error should be resolved in
a separate, behavior-preserving change. The 1.8, 2.10, and 2.11 pilot tests
are now recorded as passed. Do not start P0-11.
