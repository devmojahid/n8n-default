# System Architecture — WhatsApp AI Customer Automation Agent

> **Current runtime overlay (2026-08-23):** This document preserves the design
> history, but the current runtime authority is the single Golden workflow
> `2pCu0eK2LPUGQngX` at saved/published version
> `70136b15-813b-4ab5-8a57-dfa714eb42a3` plus its active dependencies recorded
> in `../../tasks/WHATSAPP-MASTER-READONLY-AUDIT-LEDGER.md`. Diagrams and IDs
> below that name the older WA-01 family are historical unless the ledger and a
> fresh `n8n-local` readback confirm them.

> Design as of v1.0.0 (2026-07-22). Every decision below is research-backed — sources in
> `PHASE-0-RESEARCH-2026-07-22.md`. When a later phase changes this document, update the
> phase tracker in `README.md` and the `CHANGELOG.md`.

## Prompt 3 current-pilot delta (2026-08-15)

The supervised text pilot now includes the following bounded runtime controls
on the live graphs:

- WA-04 validates and publishes one combined `__config_snapshot` with a
  checksum-derived `config_version`; WA-01 reads and carries one snapshot
  identity through a turn. The Data Table operation is not described as a
  cross-row transaction.
- Noncritical Conversations projections use the active async support workflow
  `GUK5cNasnlD1OUpS` through no-wait Execute Sub-workflow nodes. The child
  execution remains separately observable and uses bounded failure handling;
  this is not a durable queue.
- WA-01 has an expiring best-effort customer lease and last-moment manual /
  handoff / admin ownership veto. P1-03 does not claim transactional FIFO.
- SUB-1 returns typed cosmetic/business/provider outcomes and observable cap
  decisions. Counter reservation remains nontransactional and is not claimed
  exact-once.
- Status callbacks are captured and timestamp-reconciled into
  `wa_message_status` by provider message ID; HTTP success is not final
  delivery proof.
- Privileged commands use the existing authenticated webhook boundary plus
  allowlisted actions, actor-bound short-lived confirmation for `#off`, and
  redacted audit state. Handoff cases use `wa_handoffs` with explicit
  assignment/acknowledgement/human-active/resolve/resume transitions; no
  business SLA is configured.
- WA-03 emits redacted severity/fingerprint/dedupe/channel-state events while
  retaining WhatsApp admin alerting as a same-domain fallback. No independent
  external destination has been added.

These controls do not activate media or proactive messaging and do not add
PostgreSQL, Redis, n8n queue mode, multi-tenant guarantees, independent VPS
monitoring, or enterprise HA/DR.

## 1. The one-picture view

```
Meta Cloud API ──POST/GET──▶ WA-01 GATEWAY ──┬─ messages ──▶ dedupe ─▶ gates ─▶ [P2: buffer ─▶ quick-reply ─▶ AI brain ─▶ pacing] ─▶ send ─▶ state/logs
   ▲                    (verify+HMAC+ack+parse)├─ statuses ──▶ [P2: failed-send logging]
   │                                          ├─ owner echoes ─▶ [P4: per-customer pause]
   └── sends (HTTP, one credential) ◀─────────┴─ account/quality events ─▶ [P7: alerts + kill switch]

Google Sheet (merchant control panel) ──every minute──▶ WA-04 CONFIG SYNC ──▶ wa_config_cache (Data Table)
WA-03 ERROR HANDLER ◀── any WA workflow crash (errorWorkflow setting)
WA-05 MAINTENANCE ── hourly table cleanup
WA-02 FOLLOW-UP ENGINE [P5] ── schedule ─▶ window-aware follow-ups (templates outside 24h)
SUB-1 SEND MESSAGE [P2] ── shared sub-workflow: pacing + pair-rate-limit + error-code handling
```

## 2. Storage model (the two-layer rule)

**Layer 1 — Google Sheet = merchant-facing control panel.** Every text, prompt, toggle,
timer, model name, FAQ row, product and quick reply. The merchant edits ONLY this.
Never read on the message hot path: Google's quota (60 calls/min/user) caps a
sheets-on-hot-path bot at ~20 msgs/min — a real bottleneck at ~8–12k msgs/day.

**Layer 2 — n8n Data Tables = machine hot path.** Shared across workers, equality
filters, upsert, no external DB needed:

| Table | ID | Used for | Retention |
|---|---|---|---|
| `wa_config_cache` | B1fxIalYyWzk4zkk | Config keys + `__quick_replies` + `__knowledge` JSON blobs | overwritten every minute |
| `wa_dedupe` | SHdggh75LwZDTw49 | seen `wamid`s (Meta retries 36h) | 48h (WA-05) |
| `wa_buffer` | vpH3FzH3Bsw7hbv7 | broken-message debounce rows (P2) | processed rows 1h (WA-05) |
| `wa_state` | xu57AN4YfBMPqKLo | per-customer: pause, AI toggle, counters | permanent |
| `wa_errors` | l3Nl1jHAhkUGtrdF | every workflow crash | 30d (WA-05) |

Writes that the merchant should SEE (conversations log, leads, analytics) go to the
Sheet asynchronously — append-only, retry-tolerant, off the reply path (P2+).

## 3. Workflow inventory

| WF | Instance ID | Trigger | Job |
|---|---|---|---|
| WA-01 Gateway | xMlUjN9d6G1YGAuj | Webhook `whatsapp-inbound` (GET+POST) | Everything inbound. GET: hub.challenge verification against sheet-driven token. POST: HMAC-SHA256 of the raw body vs `x-hub-signature-256`, keyed from the **`WhatsApp App Secret` Crypto credential** (⛔ never `$env`/`$vars` — both are unusable on this instance and killed the gateway for 3 days, 2026-07-25) → **ack 200 early** (after 3 fast local nodes: Raw→Text, HMAC, Gate — all heavy work is after the ACK) → parse ALL `entry[]×changes[]` → route messages / statuses / owner echoes / account events → wamid dedupe (side branch) → gates → reply chain. Unsigned or wrong-signature requests → **401** (closed fail-open lane, 2026-07-28). |
| WA-04 Config Sync | 9nj2rDvOxQkRP0IO | Schedule 1 min | Sheet (Config, Quick_Replies, Knowledge) → `wa_config_cache`. Blank value = built-in default. Type coercion happens at the consumer (strings only in the cache). |
| WA-03 Error Handler | Mpjm0J2RnXZV1azn | Error Trigger | Log crash to `wa_errors` (always works) → read config cache → best-effort WhatsApp alert to `adminWaId`. Set as errorWorkflow on WA-01/WA-04/WA-05/SUB-1 (attached 2026-07-25 — it was NOT attached to WA-01/WA-04 originally, which made 7 crashes invisible). Blind spot: most nodes continue-on-error, so WA-03 only sees hard crashes — soft failures must be caught by reading `wa_errors` and the sheet logs. |
| WA-05 Maintenance | SFTYrhPr2xQKvFuf | Schedule 1h | Deletes: dedupe >48h, processed buffer >1h, errors >30d (Data Tables have no TTL). |
| WA-02 Follow-up [P5] | — | Schedule | Reads state + Followups tab; inside 24h window = free-form; outside = approved template only; respects opt-outs, caps, quiet hours. |
| SUB-1 Send [P2] | — | Execute Workflow | ALL outbound goes through it: pacing (pair limit ≈1 msg/6s/user), 131056/130429 backoff, per-day caps, failure logging. |

## 4. Key design decisions (and the reason each one exists)

1. **Generic Webhook, not the native WhatsApp Trigger.** The trigger silently drops
   messages on signature mismatch (`return {}` in source) and Meta's one-webhook-per-app
   rule collides with n8n v2 draft/publish URL switching. With a raw webhook, every
   failure is visible and the Meta callback is configured once, by hand, deliberately.
2. **HTTP Request + ONE `httpHeaderAuth` credential for every Graph call.** The native
   send node (v1.1, July 2026) still lacks interactive buttons/lists, mark-as-read,
   typing and reactions. One credential + `graphApiVersion` config key = one place to
   rotate the token and one place to bump the version.
3. **Ack-early webhook (corrected 2026-07-28 — this was documented as "ack-first" but never
   was).** The 200 ACK sits after exactly 3 fast local nodes (Raw→Text, HMAC, Signature
   Gate — no network calls) and before ALL heavy work (config load, parse, dedupe, AI,
   send). Meta retries non-200 WhatsApp deliveries for up to **7 days** with duplicates;
   dedupe catches redelivered events.
   **Accepted consequence — at-most-once delivery:** because we ACK before processing,
   a crash *after* the ACK loses that message permanently (Meta got its 200 and will not
   retry; there is no replay API). The compensations are: WA-03 alerts the admin on any
   crash, and send failures are logged to `wa_errors`. This is a deliberate trade against
   duplicate replies, stated here so nobody "fixes" it by accident.
4. **Signature check, fail-closed (hardened 2026-07-28).** HMAC-SHA256 of the raw body,
   keyed from the **`WhatsApp App Secret` Crypto credential** — n8n 2.7 moved the secret
   into a credential; there is no node field and **`$env`/`$vars` must never be used on
   this instance** (n8n 2.0 blocks `$env`; Variables are Enterprise-only — the 2026-07-25
   3-day outage). Verified → process; no signature header → 401; wrong signature → 401.
   Meta always signs, so unsigned = not Meta. The bot kill switch is `botOn=false` in the
   Config sheet — NOT blanking the credential (that now 401s everything).
5. **Parse ALL batched events.** `entry[]×changes[]×messages[]/statuses[]` fan-out in one
   Code node — the single biggest silent-loss bug in the Messenger project's P6 list.
6. **Dedupe on `wamid` via Data Table if-row-not-exists.** Not perfectly atomic
   (30–70 ms double-delivery window) — accepted, because the P2 buffer's winner-election
   collapses near-simultaneous duplicates anyway. Belt and braces.
7. **Config-veto over stored state** (P4, from lessons): a pause timer stored in
   `wa_state` is ignored if the config that created it is now 0. Live config always wins
   over stale persisted state.
8. **Models are config values.** Defaults: brain `gpt-5.4-mini`, utility `gpt-5.4-nano`,
   STT `whisper-1` (bn hint, blankable) — chosen because gpt-4o-mini shuts down
   2026-10-23. The merchant can change models in the Sheet without touching n8n.
9. **Owner-reply pause is dual-path** (P4): `smb_message_echoes` webhook when coexistence
   is on (only fires for App/companion replies; not voice/sticker), PLUS always-working
   fallbacks — admin `#pause <number>` commands and the per-customer `ai_enabled` column.
10. **Anti-ban is architecture, not a checklist** (P7 completes it): inbound-only replies
    are free and unlimited; ONE consolidated reply per burst (buffer); pair-rate pacing;
    opt-out keywords handled before the AI; template category honesty; quality webhooks →
    automatic outbound kill switch; zero-retention LLM calls; scoped business-only prompt
    with a human escalation path (Meta's Jan-15-2026 AI terms).

## 5. Message hot path (AS DEPLOYED, v1.1.1 — 2026-07-28)

```
POST → Raw→Text → HMAC(credential) → Signature Gate ─ verified ──▶ Respond 200 (ACK)
                                        ├ unverified(no header) ▶ Respond 401
                                        └ wrong signature ──────▶ Respond 401
ACK → Load Config(cache) → Config+Parse(ALL entries, cfg incl. quickReplies/knowledge)
→ Route Events(message/status/echo/account/skip) → New wamid? ─┬▶ Record wamid (side branch)
                                                               └▶ Bot On? → Read State
→ Gatekeeper(admin > opt-in > opt-out > blocked > ai_off > SPAM heuristics > paused w/veto)
→ Route Gate(proceed/opt-out/opt-in/admin/fallback→Skip)
→ INSERT wa_buffer → Wait bufferSeconds → drain → winner election (id ≤ max, losers exit)
→ quick-reply match? ─ YES ▶ SUB-1 send (zero tokens) ─▶ log → state
                     └ NO ▶ Build Prompt → AI Agent(memory=wa_id, structured out, autoFix)
→ Extract & Clean (per item; markdown strip; cap; fallback text) → SUB-1 send
→ log → handoff? → alert admin → lead? → save → Touch State
SUB-1: read counters(customer + __global__) → caps → read+typing → human delay
→ send (retry 7s clears pair limit) ─ ok ▶ update both counters → {ok,...}
                                    └ err ▶ wa_errors → {ok:false,...}
```

Phase 3 inserts a versioned event envelope into `wa_buffer` before any provider call. The
debounce winner orders burst members by Meta timestamp and row ID, sends image/audio items to
SUB-2, and reconstructs one normalized text-only turn for the existing Agent and shared wa_id
memory. SUB-2 resolves and immediately downloads temporary Meta media, validates actual bytes,
and returns normalized JSON without binary. Agent product IDs never control a send node:
WA-01 exact-matches them against guarded `__products`, downloads and validates the trusted
HTTPS image, uploads it to WhatsApp, then sends serially through SUB-1.

Provider policy in the inactive live SUB-2 is deterministic: OpenAI is primary;
only timeout, 429, selected 5xx, or a temporary empty response receives one bounded primary
retry. Only an eligible failure can reach the `gemini_configured` + `fallback_provider=gemini`
gate. Gemini then receives the already byte-validated literal `data` binary through n8n's
native audio/image operation, with one bounded transient retry, and its output is normalized
before binary is stripped. Primary STT is the current `gpt-transcribe`; routine vision uses
the cost-sensitive `gpt-5.6-luna`; fallback audio/image uses `gemini-3.6-flash`. The native
node uses Gemini Files API (provider-side automatic 48-hour deletion), so workflow execution
storage stays disabled and upload URLs/raw media are never copied into analytics. Isolated live
tests proved synthetic OGG/Opus and a non-customer JPEG through the real Meta media path:
OpenAI STT harness `6022041` / SUB-2 `6022043`, OpenAI vision harness `6022030` / SUB-2
`6022033`, direct Gemini audio `6022021`, and direct Gemini vision `6022360` with
`finishReason=STOP`. Controlled credential-free HTTP 503 injections also proved the complete
transient handoff: STT harness `6038198` returned Gemini output (child ref `6038202`), and
vision harness `6038404` returned Gemini output (child ref `6038407`). Actual customer WhatsApp
media and full regression evidence remain the cutover gate.

The Phase-3 candidate persists message statuses idempotently. `Owner Echo/Account Event`
remain noOp placeholders until Phases 4/7.

## 6. Prompt 1F current-pilot scope boundary

The current release is intentionally a **supervised small-business text
pilot**. Google Sheets remains the merchant-facing control panel and the
existing n8n Data Tables remain the lightweight cache/state layer already used
by the pilot. The current design is suitable only for supervised, low-volume
operation with bounded local retries, conservative caps, and operator review.

This scope does not claim enterprise readiness, arbitrary-concurrency
idempotency, guaranteed no-loss/no-duplicate delivery, or full disaster
recovery. The current Data Table dedupe path is a separate read/check and
write; SUB-1 remains a direct sender with post-send counters; error/DLQ and
high-concurrency backpressure guarantees are not transactional guarantees.
Proactive follow-ups/re-engagement remain disabled unless their policy gates
are separately accepted.

The isolated Prompt-1B transactional SQL/harness and its **34/34** synthetic
result are retained as future design evidence. They are not a production
migration, are not connected to n8n, and do not change the current storage
strategy.

Reopen a dedicated transactional PostgreSQL inbox/outbox/data plane when one
of the following is observed: materially higher volume; frequent
same-customer concurrency; duplicate/lost-event evidence; repeated Sheets or
Data Table quota/latency incidents; unattended paid production; multi-business
or multi-tenant rollout; a stronger SLA; a meaningful queue/backlog; or a
business requirement for stronger delivery/idempotency guarantees. Redis or
n8n queue mode are separate future decisions and are not introduced by Prompt
1F.

## 7. Scale posture

Current: single n8n instance — Simple Memory (per-process) is acceptable and the Wait
node (<65s) holding a worker slot is irrelevant. Documented upgrade path for queue mode:
Postgres Chat Memory swap, webhook-processor tier, and Sheets log writes batched. The
Data-Table layer already survives multi-worker (shared DB). Revisit at >5k msgs/day.
