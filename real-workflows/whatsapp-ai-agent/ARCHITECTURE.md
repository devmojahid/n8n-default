# System Architecture — WhatsApp AI Customer Automation Agent

> Design as of v1.0.0 (2026-07-22). Every decision below is research-backed — sources in
> `PHASE-0-RESEARCH-2026-07-22.md`. When a later phase changes this document, update the
> phase tracker in `README.md` and the `CHANGELOG.md`.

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
| WA-01 Gateway | xMlUjN9d6G1YGAuj | Webhook `whatsapp-inbound` (GET+POST) | Everything inbound. GET: hub.challenge verification against sheet-driven token. POST: HMAC-SHA256 raw-body signature (env `WA_APP_SECRET`) → **ack 200 first** → parse ALL `entry[]×changes[]` → route messages / statuses / owner echoes / account events → wamid dedupe → gates → reply chain. |
| WA-04 Config Sync | 9nj2rDvOxQkRP0IO | Schedule 1 min | Sheet (Config, Quick_Replies, Knowledge) → `wa_config_cache`. Blank value = built-in default. Type coercion happens at the consumer (strings only in the cache). |
| WA-03 Error Handler | Mpjm0J2RnXZV1azn | Error Trigger | Log crash to `wa_errors` (always works) + best-effort WhatsApp alert to `adminWaId`. Set as errorWorkflow on WA-01/WA-04/WA-05. |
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
3. **Ack-first webhook.** Meta retries non-200 deliveries for 36h with duplicates —
   the root cause of double replies in every reference workflow we audited. WA-01
   responds 200 before any processing; dedupe catches redelivered events anyway.
4. **Signature check with a setup-grace lane.** HMAC enforced when `WA_APP_SECRET` is
   set; before that, events pass tagged `unverified` so a beginner's setup never bricks.
   Fail-closed comes at go-live (set the env var; the `bad` lane always 401s).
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

## 5. Message hot path (target state, P2–P4)

```
message event → dedupe → opt-out keywords? → admin command? → per-customer ai_enabled?
→ paused? (with config veto) → daily caps → INSERT wa_buffer row → Wait bufferSeconds
→ drain unprocessed rows for wa_id → am I the newest row? (loser executions stop)
→ merge texts → media? (voice→download→transcribe / image→download→vision, caption merged)
→ quick-reply match? (exact/contains, from cache) → YES: templated reply, zero tokens
→ NO: mark-read+typing → AI Agent (memory keyed wa_id, structured output: reply, intent,
  language, needs_human, confidence, product_ids) → human delay (min–max s) → SUB-1 send
→ product images if product_ids → state upsert → leads/log/analytics appends (async)
```

## 6. Scale posture

Current: single n8n instance — Simple Memory (per-process) is acceptable and the Wait
node (<65s) holding a worker slot is irrelevant. Documented upgrade path for queue mode:
Postgres Chat Memory swap, webhook-processor tier, and Sheets log writes batched. The
Data-Table layer already survives multi-worker (shared DB). Revisit at >5k msgs/day.
