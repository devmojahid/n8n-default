# P0-10 — Sheets/Data Table hot-path and backpressure decision

Status: `BLOCKED_DEPENDENCY`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Current live topology

The approved local `n8n-local` MCP was health-checked and the current live
structures were re-read for WA-01 `xMlUjN9d6G1YGAuj`, SUB-1
`UauPWBGKfCHRD2SH`, WA-04 `9nj2rDvOxQkRP0IO`, and WA-05
`SFTYrhPr2xQKvFuf`. No workflow was written, activated, deactivated, or
published.

The corresponding versioned v1.1.1 exports are audited by:

```text
node real-workflows/whatsapp-ai-agent/scripts/audit-prompt1-hot-path.mjs
```

### WA-01 customer message path

```text
POST Webhook
  -> Raw→Text -> HMAC -> Signature Gate -> Respond 200
  -> Load Config -> Config + Parse Events -> New wamid? -> buffer/state/AI branches
```

The static export shows no Google Sheets node before `📨 Respond 200`. The
config read, dedupe check, Data Table state, AI branches, and Sheets logging or
lead paths are downstream of the acknowledgement. This is a useful latency
boundary, but it is not proof that the post-ack processing is durable: the
current `wa_dedupe`, `wa_buffer`, and `wa_state` Data Table operations remain
non-transactional for P0-02/P0-03 purposes.

### SUB-1 outbound path

```text
When Called -> Read Counter -> Prepare Send -> cap check
  -> optional typing -> Wait -> direct Graph HTTP send
  -> separate customer/global counter upserts or failure log
```

There is no durable outbound intent, lease, idempotency claim, provider
`wamid` reconciliation, or concurrency-safe cap reservation in this baseline.
The Wait node is pacing, not a distributed rate limiter.

### WA-04 and WA-05 support paths

WA-04 reads `Config`, `Quick_Replies`, and `Knowledge` from Google Sheets and
upserts the cached rows into Data Tables. WA-05 performs hourly cleanup of the
dedupe, buffer, and error tables. These are valuable control-plane/maintenance
functions, but they do not replace a transactional inbox/outbox or a worker
queue.

## External research used

The Google Sheets API documents per-minute project/user read and write quotas,
429 responses, and exponential backoff guidance. It also recommends keeping
requests small and gives additional per-spreadsheet pacing guidance. Current
references accessed 2026-08-13:

- <https://developers.google.com/workspace/sheets/api/limits>
- <https://developers.google.com/workspace/sheets/api/troubleshoot-api-errors>

These references inform bounded retry and asynchronous logging design. They do
not establish the project’s actual quota headroom, and no load test was run
against the live Sheet.

## Backpressure contract

The audit records a target contract for the shared P0-02/P0-03 data plane:

- Sheet 429/timeout: keep the last-known-good cached configuration for core
  processing, defer optional logging with bounded retry, alert, and preserve a
  durable inbound record.
- Config sync unavailable with a valid cache: use the versioned cache; do not
  replace good state with an empty/error result.
- Meta 429: retain the outbound intent and apply bounded provider-guided retry;
  do not create a duplicate send.
- Database/queue unavailable: fail closed before claiming work as processed;
  recover from a durable record rather than silently dropping the event.
- Queue depth high: bound admission/defer work and shed optional enrichment
  before required customer processing.

The pure contract checks pass, but the current workflows cannot satisfy the
durable-record portions because P0-02 and P0-03 have no approved transactional
inbox/outbox primitive yet.

## Acceptance decision

The static boundary is documented and confirms that Google Sheets is not on the
WA-01 pre-ack path. P0-10 cannot be accepted as a production correctness fix:
the current transactional data plane still depends on non-atomic Data Table
operations and direct sending. No high-volume or dependency-failure runtime
test was performed, and no customer message was sent.

## Rollback

No runtime state changed. The active workflow set and golden baseline remain
the rollback state. The audit script and this decision record are repository
evidence only.

## Prompt 1F current-pilot disposition — 2026-08-13

The owner intentionally keeps Google Sheets as the human control panel and
existing Data Tables as lightweight pilot state. The static audit still proves
no Sheet read occurs before the WA-01 acknowledgement, and bounded
last-known-good/retry behavior remains documented. Remote quota/load,
high-concurrency queue depth, and no-loss/no-duplicate guarantees are not
claimed. The isolated 34/34 transactional proof is future evidence only.
Release disposition: `DEFERRED_FUTURE_ACCEPTED_RISK`, not `CLOSED`.

Reopen when volume, quota/latency incidents, backlog, unattended paid use,
multi-tenancy, SLA, or stronger delivery guarantees justify a dedicated data
plane.
