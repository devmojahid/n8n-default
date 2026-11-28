# FB Messenger · Customer Automation Control Plane — v1.0.2 (CANDIDATE)

**Built 2026-09-17.** Plan of record: `../MESSENGER-V1.0.2-PRODUCTION-REMEDIATION-PLAN.md`.

| | |
|---|---|
| Workflow ID | `ZSKPOlm1YpkAw9Sn` |
| State | **INACTIVE / not published** — owner cuts over (Stage D) |
| Nodes / connections | **121 / 146** (v1.0.1 was 111 / 135) |
| Webhook path | `fb-messenger-v2` — v1.0.1 still holds `fb-messenger-v1` |
| Error workflow | `ovcmZmLn9xQrb6Jd` (`FB-01 · Messenger Error Handler — v1.0.0`) |
| Config sync | `CNgxCQuHjFc65e5X` (`FB-02 · Messenger Config Sync`) — built, **not yet consumed** (see below) |
| Built from | the **LIVE** `Y2PjUf1n7qsvk8VW` readback, never the repo export (see M2-P0-06) |
| Validation | `valid: true`, 0 errors, 4 warnings (all the intentional `executeOnce` on `13a`–`13d`) |
| Connection audit | 0 wires lost vs v1.0.1; exactly 3 added |

## What changed

| Defect | Fix |
|---|---|
| M2-P0-03 permanent customer mute | `29 · Persist Handoff State` no longer writes `ai_enabled:false`, and `paused_until` is now time-bounded and **only set when an operator PSID is actually configured**. `91 · Decide Final Messenger Ownership` derives the pause from `paused_until > now` alone — `handoff_pending` is no longer an eternal pause reason. |
| M2-P0-05 no error workflow | New `FB-01` (Error Trigger → redact → `wa_errors` → read config → **fail-closed** operator alert). Attached via `settings.errorWorkflow`. |
| M2-P0-07 standby dropped | `14 · Expand Messenger Events` now iterates `entry[].standby[]` and classifies it `STANDBY_THREAD_NOT_OWNED` (logged, bot stays silent). |
| M2-P1-04 item misalignment | `52 · Classify Provider Result` now pairs against `94b · Restore Messenger Send Context` (the node that actually feeds the HTTP call) and `34 · Classify Operator Result` against `32 · Operator Route Allowed?` output 0 — same index space, so a vetoed item can no longer shift results onto the wrong customer. |
| M2-P1-02 no retries | `retryOnFail` (3 tries / 2s) on `50 · Send Messenger Reply` and `33 · Send Operator Alert`. Cosmetic sender actions (`47`/`49`/`94`) deliberately left without retry. |
| M2-P1-07 status dropped | `97` false branch → new `97b · Log Unmatched Status`. |
| M2-P1-08 Sheets write | `56 · Log Conversation` `columns.schema` populated (10 cols). `58 · Save Lead` was already correct live. |
| M2-P1-11 stranded lease | `81 · Log Messenger Lease Busy` → `82 · Release Messenger Lease`. |
| B6 webhook branch | `14` uses the explicit `.all(1)` (POST) that v1.0.0 had. |
| N5 agent fallback | `37` has `needsFallback: true` with new `38b · Fallback Model` on `ai_languageModel` index 1. |
| M2-P1-01 no send caps | `91` now enforces `maxMsgsPerCustomerPerDay` and `globalDailySendCap`, with new `90b · Read Global Send Count` and `55b · Update Global Send Count`. Opt-out acks, admin replies and handoff acks are exempt. **Also fixed a latent bug:** `msg_count_today` incremented forever and never reset, so once a cap existed every customer would have been permanently locked out. |
| M2-P1-06 owner reply ignored | `61 · Ignore Owner Echo` is no longer a dead end: `61a · Check Own Send` → `61b · Decide Owner Pause` → `61d` → `61c · Pause For Owner Reply`. An echo whose `mid` is already in `wa_provider_context_p4` is our own send and is ignored — without that check the bot would mute itself on every reply it sent. |
| M2-P1-09 typing order | Reply delay moved *inside* `typing_on … typing_off`, so the indicator is visible while the customer waits instead of flashing after the fact. Delay is now proportional to reply length (~50 ms/char), clamped to the configured min/max. |
| M2-P1-12 policy enforcement | `14` classifies Meta's `policy-enforcement` event — its advance warning before a block — instead of discarding it. |
| Lesson L4 alarm | `42a · Fallback Served?` → `42b · Log Fallback Served` writes a `wa_errors` row whenever the customer is served the AI fallback text. |

## Offline behavioural proof (not just validation)

`14 · Expand Messenger Events` was executed against the **real** webhook body from failing
execution `8437015`:

| Case | Result |
|---|---|
| Real `hi`, correct Page ID | `customer_message` ✅ |
| Real `hi`, old wrong Page ID | `unsupported / PAGE_ID_NOT_ALLOWLISTED` — reproduces today's bug exactly |
| `entry[].standby[]` event | `unsupported / STANDBY_THREAD_NOT_OWNED` (previously silently dropped) |
| Page-Inbox echo | `owner_echo` |

All 34 Code nodes pass `node --check`.

## ⚠️ STILL REQUIRED BEFORE THIS CAN GO LIVE

**This workflow will still not reply until the owner completes Stage A**, because the two
original blockers live in the Google Sheet, not in the workflow:
`messengerPageId` must become `1126406087214015` (**stored as text** — 16 digits, Sheets rounds
past 15 significant digits) and `messengerAdminPsid` must be filled.
`messengerOn` stays `false` until Stage D.

**B7 (config off the Sheets hot path) is deliberately half-done.** `FB-02` is built and will populate
`wa_config_cache` with `__messengerConfig` / `__messengerQuickReplies` / `__messengerKnowledge` /
`__messengerProducts` (plus a success-only `__messengerSyncedAt` heartbeat, and a guard that emits
*nothing* rather than overwriting good cache with `[]` when a Sheets read fails — WhatsApp defect D10).
`13a`–`13d` in v1.0.2 still read Sheets. Rewiring the config source on a path that has never once
completed end-to-end would add risk to an unproven flow, and the quota amplification that caused the
2026-08-30 outage was `executeOnce=false`, which is already fixed. **Sequence: pass Stage C, then rewire.**

**B20 (webhook `onlyRunIf`) is deferred on purpose** — it is evaluated for GET as well as POST, and a
body-based expression would silently break Meta's verification handshake. Reasoning and the safe form
are in the plan.

## Accepted risks (B22) — recorded, not solved

- **Dedupe is not atomic.** `16`/`18` on `wa_dedupe` is a read-then-write; two simultaneous
  deliveries of one `mid` can both pass. The debounce winner-election collapses most of it.
  Guarantee is `BEST_EFFORT_NOT_EXACTLY_ONCE`.
- **Google Sheets append is not atomic** and loses rows under concurrency (~40% loss at ~100
  concurrent writes, with every execution still reporting success). `56`/`58` are affected.
- **ACK-then-crash loses the message.** The 200 is returned before processing, so a crash after
  it is unrecoverable — Meta has already been acknowledged and will not retry. Detector: rows in
  `wa_dedupe` with no matching `wa_provider_context_p4` row after N minutes.
- **Data tables are shared with the live WhatsApp plane** (all 12 are `wa_*`). Keys are
  namespaced `messenger:<page>:<psid>`, so no key collisions, but `wa_config_cache` and
  `wa_errors` interleave, and `WA-05 Maintenance` is inactive so nothing is being pruned.
