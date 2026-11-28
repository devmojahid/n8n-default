# MESSENGER v1.0.2 — PRODUCTION REMEDIATION PLAN

> **2026-10-09 audit addendum:** current live inspection and offline probes found additional defects in items historically marked `DONE_OFFLINE`. Read [the production-readiness review](audit/PRODUCTION-READINESS-2026-10-09.md) and canonical tracker section 18 before implementing or promoting. Current decision: **NO-GO**. Historical version, topology and research claims below must be checked against that evidence. One historical plaintext verification token was redacted from this file; no credential was rotated.

> **Status:** ACTIVE PLAN — supersedes `MESSENGER-V1.0.1-AUTOMATION-PLAN.md` and section 14 of
> `tasks/MESSENGER-AUTOMATION-PLAN.md` for all forward work.
> **Created:** 2026-09-16 · **Owner:** devmojahid · **Scope approved by owner:** P0 + P1
> **Deploy mode approved by owner:** build `v1.0.2` as a NEW INACTIVE workflow; owner cuts over.
> **Target Page approved by owner:** `1126406087214015` ONLY.

---

## 0. HOW TO USE THIS FILE (read first — for Claude, Codex, or any AI harness)

This file is written to be **self-contained**. A fresh session with no prior context can open this
file and continue the work without re-running the investigation.

**Session start protocol**

1. Read `CLAUDE.md`, `AGENTS.md`, `META-API-MAP.md`, and `tasks/lessons.md` (append-only memory).
2. Confirm n8n-mcp is live: `n8n_health_check`. `n8n_create_workflow` and `n8n_validate_workflow`
   MUST be present. If only doc tools appear → STOP and tell the owner.
3. Read section 2 (Ground Truth) of this file and **re-verify every ID against the live instance**
   before editing anything. IDs drift.
4. Find the first task in section 6 whose status is not `DONE`. Work top-down. Do not skip.
5. After each task: update its status line **in this file**, in the same commit as the change.

**Status vocabulary** (do not invent new ones)

`NOT_STARTED` · `IN_PROGRESS` · `DONE_OFFLINE` (built + validated, not live-proven) ·
`DONE_LIVE_PROVEN` (a real signed Meta event exercised it) · `OWNER_ACTION_REQUIRED` ·
`DEFERRED` (with a written reason) · `BLOCKED` (with the exact blocker)

**The single most important rule in this project**

> A green execution is not a working bot. `validate_workflow` returning 0 errors is not proof of
> anything except well-formed JSON. The only proof is **a message arriving in Messenger**.
> This has bitten this project at least five separate times (see `tasks/lessons.md`).

---

## 1. EXECUTIVE SUMMARY — why the Messenger bot has never replied

The Messenger workflow is **not broken code**. It is well-engineered code with **two wrong values
in a spreadsheet**, sitting on top of an architecture that dropped WhatsApp's three supporting
workflows.

**Blocker 1 — Page ID allowlist mismatch.** Node `14 · Expand Messenger Events` rejects every
event because the Page sending webhooks (`1126406087214015`) is not the Page in the config sheet
(`920700863915655`).

**Blocker 2 — `messengerOn = false`.** Even with Blocker 1 fixed, `25 · Build Send Envelope`
vetoes every send with `CHANNEL_OR_MASTER_SWITCH_OFF`.

**Why it looked mysterious:** the workflow returns HTTP 200, the execution is green, the HMAC
verifies, and `validate_workflow` reports `valid: true, 0 errors`. Every signal says healthy. The
failure is a silent data-driven route into a logging dead end.

**The deeper problem:** WhatsApp is four workflows (gateway + paced sender + error handler +
config sync). Messenger is one. It therefore has no error workflow, no send caps, no retries, and
reads Google Sheets five times per inbound message on the hot path.

---

## 2. GROUND TRUTH (verify before use — 2026-09-16)

### n8n

| Thing | Value |
|---|---|
| Instance | `https://vibeacademy.cloud` |
| MCP server | self-hosted Docker `ghcr.io/czlonkowski/n8n-mcp` on `127.0.0.1:17321` |
| MCP version | `2.69.0` (upgrade available: `2.85.0`) |
| n8n latest stable | `2.39.6`; **n8n 3.0 is due October 2026 (breaking)** — see section 4B/N1 |
| WhatsApp Golden — **READ ONLY, NEVER MUTATE** | `2pCu0eK2LPUGQngX`, ACTIVE, 171 nodes |
| Messenger v1.0.1 — current live | `Y2PjUf1n7qsvk8VW`, ACTIVE, 111 nodes |
| Messenger v1.0.0 — rollback reference | `egAVDlpmlUKA9Tjv`, inactive, 66 nodes |
| Messenger v1.0.2 — candidate | **`ZSKPOlm1YpkAw9Sn`**, INACTIVE, 113 nodes / 138 connections, path `fb-messenger-v2` |
| Messenger error handler | **`ovcmZmLn9xQrb6Jd`** (`FB-01 · Messenger Error Handler — v1.0.0`), INACTIVE, 8 nodes |
| Messenger config sync | **`CNgxCQuHjFc65e5X`** (`FB-02 · Messenger Config Sync (Sheets → Cache) — v1.0.0`), INACTIVE, 14 nodes |
| Webhook path (v1.0.1) | `fb-messenger-v1` → `https://vibeacademy.cloud/webhook/fb-messenger-v1` |
| WhatsApp error handler | `0Nzkbi3rTdU4Tr6W` (`WA-03`) — WhatsApp-specific, do NOT reuse for Messenger |

### Meta

| Thing | Value |
|---|---|
| **Production Page ID** | `1126406087214015` ("Test page hear") — **the only allowlisted Page** |
| Legacy/wrong Page ID in config | `920700863915655` — **remove** |
| Graph API version | **`v26.0`** — verified live 2026-09-16: v24/v25/v26 resolve, **v27.0 does not exist** |
| ⚠️ `CLAUDE.md` drift | `CLAUDE.md` still says `v25.0`. Update it. |

### Google Sheets

| Thing | Value |
|---|---|
| Messenger workbook | `1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac` ("Messenger AI Agent") |
| Tabs | `Config`, `Quick_Replies`, `Knowledge`, `Products`, `Conversations_Log`, `Leads` |
| Hardcoded in code | `MESSENGER_SHEET_ID` literal inside node `14` **and** all 7 Sheets nodes |

### Credentials

| Name | Type | Bound to |
|---|---|---|
| `messenger-mybiz-bot` | `httpQueryAuth` | nodes `33, 47, 49, 50, 94` — Page access token as `?access_token=` |
| `OpenAI account 156` | `openAiApi` | nodes `38, 41` |
| `Google Sheets account` | `googleSheetsOAuth2Api` | nodes `03, 13a, 13b, 13c, 13d, 56, 58` |
| Messenger App Secret | `crypto` (`hmacSecret`) | nodes `02, 08` — **bound live, MISSING from the committed JSON** |

### Data tables — all 12 are `wa_*` and SHARED with the live WhatsApp workflow

`wa_dedupe` `SHdggh75LwZDTw49` · `wa_state` `xu57AN4YfBMPqKLo` · `wa_buffer` `vpH3FzH3Bsw7hbv7` ·
`wa_customer_leases_p3` `Bq5Vas4SxaO8zii9` · `wa_config_cache` `B1fxIalYyWzk4zkk` ·
`wa_handoffs` `9XlNfTMvs52yHWPc` · `wa_errors` `l3Nl1jHAhkUGtrdF` ·
`wa_message_status` `qs196N0zzqGnFKGL` · `wa_provider_context_p4` `XrndhSPHLnpj98EJ` ·
`wa_admin_audit_p3` `CF5PRPIlzT3MOXR9` · `wa_admin_confirmations_p3` `EULmstSIgCGXIScM` ·
`wa_alert_events_p3` `omKylN8zipGfmlml`

Messenger namespaces its keys as `messenger:<page_id>:<psid>` so rows do not collide by key.
⚠️ `WA-05 Maintenance` (`SFTYrhPr2xQKvFuf`) is **INACTIVE**, so `wa_dedupe` and `wa_buffer` now
grow without bound for both channels.

---

## 3. EVIDENCE (do not re-investigate; this is settled)

**Execution `8437015` — 2026-09-16 15:55:19Z, status "success", 3.684s.** Customer sent `hi`.

```
01 · Messenger Webhook        OK   body.entry[0].id = 1126406087214015
                                   sender.id = 26444707358529473
                                   binary.data present (raw body preserved)
08 · Messenger POST HMAC      OK   hmacHex computed
09 · Evaluate POST Signature  OK   signature_valid: true          ← HMAC WORKS
11 · Respond POST 200         OK   ~0.5s ACK                      ← ACK TIMING IS FINE
13a · Read Messenger Config   OK   61 rows, 1422ms                ← SLOW, Sheets on hot path
14 · Expand Messenger Events  OK   event_kind: "unsupported"
                                   unsupported_reason: "PAGE_ID_NOT_ALLOWLISTED"
15 · Route Event Type         OK   → output 3
62 · Log Unsupported Event    OK   wa_errors row id=161           ← DEAD END, no reply
```

**Execution `8436819` — 2026-09-16 15:50:04Z, status "error".**
Died at `13a · Read Messenger Config`: `The credential "Google Sheets account" needs to be
reconnected.` No `errorWorkflow` is set → **no alert was raised**.

**`wa_errors` history for Messenger:** only two rows, `id=160` (2026-08-30) and `id=161`
(2026-09-16), both `PAGE_ID_NOT_ALLOWLISTED`. **The bot has never sent a customer reply.**

**Config sheet values proving the blockers** (read from execution `8437015`, node `13a`):

| row | key | value |
|---|---|---|
| 57 | `messengerOn` | `false` ← **BLOCKER 2** |
| 58 | `messengerPageId` | `920700863915655` ← **BLOCKER 1** |
| 59 | `messengerGraphApiVersion` | `v26.0` ← correct |
| 61 | `messengerAdminPsid` | *(empty)* ← breaks handoff + admin |
| 53 | `verifyToken` | [REDACTED 2026-10-09: historical plaintext verification token; do not store raw secrets in configuration/docs] |
| 54 | `sheetId` | `1KLmzTiAsWhPquoiJxo4BCD8arq2cxUTGngfwTIARi4A` ← the **WhatsApp** sheet |

The Config tab is a copy of the WhatsApp Config tab with six `messenger*` keys appended. It still
carries `phoneNumberId`, `wabaId`, `adminWaId`, `followupTemplateName`, and a `maxReplyChars`
description that says "WhatsApp reads best under 900 characters".

---

## 4. EXTERNAL PLATFORM CONSTRAINTS (2026) — these invalidate parts of the current design

Researched 2026-09-16. Items marked ⚠️ are secondary-sourced and **must be re-verified** before
being relied on in code.

| # | Constraint | Source quality | Consequence for this build |
|---|---|---|---|
| X1 | **Webhook must return 200 within 5 seconds** (not 20) | ✅ Meta Messenger Platform webhooks doc | Current ACK ≈ 0.5s — **compliant**. Never move work before the Respond node. |
| X2 | **15 min of failures → developer alert; 60 min → app UNSUBSCRIBED from the Page** | ✅ same doc | A sustained outage silently unsubscribes the Page. Owner must re-subscribe by hand. This makes an error workflow mandatory, not optional. |
| X3 | **Automated bots must respond within 30 seconds** or Meta may limit sending; 7-day fix window, notified to the Page Support Inbox | ✅ Messenger responsiveness policy | Current worst case: 8s buffer + lease + LLM + 2–6s human delay. **Tight.** Cap total turn latency at 20s and alarm above it. Consider declaring the app **hybrid** rather than **automated**. |
| X4 | **Message tags dead except `HUMAN_AGENT`.** Meta's official send-messages page, quoted verbatim: *"Effective April 27th, 2026, all API requests containing the Message Tags `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, and `POST_PURCHASE_UPDATE` will receive **error code 100**."* | ✅ **CONFIRMED** against developers.facebook.com | Any out-of-window strategy must use `HUMAN_AGENT` (7 days, human-written only, Messenger only). **VERIFY against Meta before building on it.** |
| X5 | **Handover Protocol renamed "Conversation Routing"**; old doc URLs 404 | ✅ Meta | `pass_thread_control` / `take_thread_control` still valid. Page Inbox app id `263902037430900`. |
| X6 | ⚠️ Page Inbox app id digit mismatch between Meta docs: `263902037430900` (15) vs `26390203743090` (14) | 🚩 unresolved | **Do not hardcode.** Read `app_id` off a live echo payload first. |
| X7 | **Rate limits:** 24h budget `200 × engaged users`; **300 calls/sec/Page** text; 10/sec audio-video; error **613** on breach | ✅ Meta | Each reply costs **3 calls** (mark_seen, typing_on, message) — budget accordingly. |
| X8 | **Error `551`** = user blocked the Page / deactivated / restricted. Not pre-checkable | ⚠️ | Track the 551 rate — it is your block-rate proxy and the leading indicator of account trouble. |
| X9 | **Error `10 / subcode 2018278`** = sent outside the allowed window | ⚠️ | Must be **zero**. Non-zero means the window gate is broken. |
| X10 | Subscribe to **`messaging_policy_enforcement`** webhook — Meta tells you before it blocks you | ✅ Meta | **Not currently subscribed or handled. Add it.** |
| X11 | **WhatsApp bans general-purpose AI assistants** on the Business Platform (existing accounts from 2026-01-15) | ⚠️ TechCrunch / respond.io | **This is the most likely cause of the owner's repeated WhatsApp restrictions.** Position the bot as a scoped business-task assistant, never a general assistant. |
| X12 | **EU AI Act Art. 50 enforceable 2026-08-02** — must disclose AI identity no later than the first message | ⚠️ | Only relevant if messaging EU users. Add a disclosure line to the system prompt if so. |
| X13 | Meta may deliver webhooks **out of order**; use the event `timestamp`, and dedupe by `mid` | ✅ Meta | Already handled via `wa_dedupe`. Keep. |
| X14 | **Meta batches up to 1000 events per POST** and explicitly says batching "cannot be guaranteed so be sure to adjust your servers to handle each Webhook individually". | ✅ Meta | `14 · Expand Messenger Events` already iterates `entry[] × messaging[]` correctly — **do not "simplify" it to `entry[0].messaging[0]`**, which is the near-universal n8n mistake. |
| X15 | **Graph retry horizon is ~36 hours**, then the notification is dropped. Delivery is **at-least-once**; "Your server should handle deduplication in these cases." | ✅ Meta | Dedupe TTL must exceed 36h. `WA-05 Maintenance` prunes `wa_dedupe` at 48h but **is currently INACTIVE** — so today nothing prunes, and after re-enabling, 48h is the correct floor. |
| X16 | **`HUMAN_AGENT` requires its own App Review**, gated behind Business Verification and a demo video. Meta actively detects and penalises using it for *bot* replies — it is for a human replying manually. | ⚠️ | Do not design an automated out-of-window path around it. It is a human-agent escape hatch only. |
| X17 | **Error taxonomy for the send path.** `10/2018278` outside allowed window · `100` deprecated tag or invalid param · `100/2018001` no matching user (PSID from wrong Page/app) · `200` `pages_messaging` unapproved or app in Development mode · `551` person not receiving messages (blocked/deactivated) · `613`/`2534040` rate limit · `80006` messenger BUC throttle · `190/463` token expired · `2018300` another app controls this thread · `2018321` thread controlled by a Messenger automated flow. | ⚠️ subcodes third-party — Meta's error-codes page returned HTTP 500 | Feeds B9. **Retry** 1, 2, 4, 17, 32, 613, 80006, 1200 with backoff+jitter. **Never retry** 551, 100/2018001, any window error, or any 190. |
| X18 | ⚠️ **Meta returns HTTP 400 for an expired token, not 401.** | ⚠️ | **Branch on `error.code` + `error_subcode`, never on HTTP status.** `52 · Classify Provider Result` must be checked against this. |
| X19 | **Rate limits:** 300 calls/sec/Page (text), 10/sec (audio/video), 2/sec Conversations API; 24h BUC budget `200 × engaged users`. Separately, a Page's inbox **stops functioning above ~40 messages/sec** — that product limit, not the API limit, is the real ceiling. `X-Business-Use-Case-Usage` carries `estimated_time_to_regain_access` **in minutes**. | ✅ Meta | Each reply costs 3–4 calls (mark_seen, typing_on, message, typing_off). Throttle at ~75% of `call_count`; cap outbound at 20–30 msg/sec/Page. |
| X20 | **The n8n `Facebook Graph API` node cannot send Messenger messages** — it has no JSON body field (serialises everything to the query string, so nested `recipient`/`message` is impossible → `(#100) The parameter recipient is required`), and its version dropdown structurally lags Meta (tops out at v25.0, no v26.0). | ✅ verified against live node schema | This build already uses **HTTP Request** on all 5 send nodes. ✅ **Correct as-is — never migrate these to the Graph API node.** |
| X21 | **`attachment_id` from `/{page-id}/message_attachments` expires after 90 days**; max 25 MB, images 8 MB for URL upload, video URL fetch times out at 75s. Messenger's attachment API is **not** WhatsApp's `/{phone-number-id}/media`. | ✅ Meta | Only relevant when media is un-deferred (M2-P2 / M-PAR-009). |
| X22 | **Use a Business Manager System User token**, not a user-derived Page token. A user-derived token dies when the person changes password, loses the Page role, or leaves. | ⚠️ | `messenger-mybiz-bot` should be re-issued from a System User before real client traffic. Added to Stage A as A10. |

**⚠️ CORRECTIONS — two research claims that are WRONG for this build. Do not act on them.**

1. **"The n8n Webhook node has no raw-body access, so HMAC cannot be verified in pure n8n."** — **False here.**
   This workflow sets `options.rawBody: true`, which delivers the exact bytes as base64 at `$binary.data`,
   and `08 · Messenger POST HMAC` (Crypto v2, `binaryData: true`, `binaryPropertyName: "data"`) hashes them
   directly. **Live proof:** execution `8437015` shows `signature_valid: true` on a real signed Meta POST.
   Do not move HMAC to a reverse proxy and do not weaken the gate to a query-token check.
2. **"Filter echoes with `sender.id !== recipient.id`."** — **A no-op.** In a Messenger echo, `sender.id` is the
   PAGE and `recipient.id` is the PSID, so they are *never* equal and the condition never filters anything.
   The widely-copied n8n community fix only appears to work because its companion `message.text` check does
   the real filtering. **Use `message.is_echo === true`** (which `14 · Expand Messenger Events` already does).


---

## 4B. n8n PLATFORM CONSTRAINTS (2026) — verified against live schema + docs

| # | Constraint | Confidence | Consequence |
|---|---|---|---|
| N1 | **n8n 3.0 ships October 2026 — breaking.** Removes: Function / Function Item / Item Lists / LangChain Code / AI Transform nodes, AI Agent v1 + legacy agent modes, Execute Workflow "run once for each item", `$getPairedItem`, `$evaluateExpression()`. Cuts `N8N_RUNNERS_TASK_TIMEOUT` **300s → 60s**. Self-hosted **requires Docker**. | ✅ n8n changelog | **Exposure check run 2026-09-16: Messenger v1.0.1 is CLEAN.** No removed node types, agent already `typeVersion 3.1`, 0 `executeWorkflow` nodes, 0 `$getPairedItem`, 0 `$evaluateExpression`. All 34 Code nodes are pure sync transforms (largest 9.4KB) — none approach 60s. **No migration work required.** Re-run the check before upgrading. |
| N2 | **Webhook v2.1 has `options.onlyRunIf`** — an expression evaluated against the raw request. Non-matching requests get **200 with NO execution created**. `$json` exposes `{body, headers, params, query}`. | ✅ live schema | **Currently unused (0 occurrences).** Today every delivery receipt, read receipt and echo creates a full execution. Use it to drop junk at the edge. ⚠️ **Fail-open**: if the expression errors the request passes through — never use it as the security gate. |
| N3 | **`onError: "continueErrorOutput"` (and `continueRegularOutput`) makes the execution SUCCEED — so the global error workflow NEVER fires.** | ✅ n8n course forum | Critical for task B2. Nodes `33, 37, 42, 47, 49, 50, 94` are `continueRegularOutput`; failures there will **not** reach the error workflow. Each error branch must alert explicitly or end in **Stop And Error**. |
| N4 | **Simple Memory does not work in queue mode** — "this node doesn't work in an active production workflow". From 2.4.6+ it silently disappears from the memory node list when queues are enabled. Default `contextWindowLength` is **5**. | ✅ n8n docs | Confirms M2-P1-10. Node `39` sets `contextWindowLength` from config (12), which is fine, but the backend is per-process. Decide in B16. |
| N5 | **AI Agent v3.1 has `needsFallback`** ("Enable Fallback Model", default **false**) — connect a second LLM used when the primary fails. | ✅ live schema | **Currently off (0 occurrences).** Highest-value reliability switch on the node. Turn it on. |
| N6 | **Google Sheets append is NOT atomic.** ~100 concurrent POSTs → only ~56–63 rows landed, **with every n8n execution reporting success**. Quotas: 60 reads/min/user, 300/min/project. | ✅ community, reproduced twice | `56 · Log Conversation` and `58 · Save Lead` will silently lose conversation rows under load. Sheets is disqualified as a system of record. |
| N7 | **Data Table atomicity is undocumented.** n8n docs say nothing about concurrency for `Upsert` / `If Row Does Not Exist`. | ❓ unverified | **Assume non-atomic.** The `16`/`18` dedupe pair is a read-then-write TOCTOU race. Acceptable at current volume (the debounce winner-election collapses most duplicates) but must be recorded as accepted risk, not claimed as a guarantee. |
| N8 | `rawBody` behaves differently on Test vs Production URLs; open bug #18281 (closed Stale) reports malformed raw body for form-encoded posts. | ⚠️ | Messenger sends `application/json` and HMAC verifies correctly in production (exec `8437015`), so this does not affect us. **Never debug HMAC against the Test URL.** |
| N9 | **One webhook per path+method, instance-wide.** | ✅ n8n docs | v1.0.2 cannot use `fb-messenger-v1` while v1.0.1 is active. See Stage B header. |
| N10 | Latest n8n stable **2.39.6**; n8n-mcp **2.69.0 → 2.85.0 available**. | ✅ | Record the instance version before upgrading anything. |

---

## 5. DEFECT REGISTER

IDs are stable. Reference them in commits.

### P0 — blocks production

| ID | Defect | Evidence | Fix owner |
|---|---|---|---|
| **M2-P0-01** | `messengerPageId` does not match the live Page → every event `PAGE_ID_NOT_ALLOWLISTED` | exec `8437015`; `wa_errors` 160/161 | OWNER (sheet) |
| **M2-P0-02** | `messengerOn = false` → every send vetoed `CHANNEL_OR_MASTER_SWITCH_OFF` | Config row 57; node `25` | OWNER (sheet) |
| **M2-P0-03** | **Permanent customer mute.** `29 · Persist Handoff State` writes `ai_enabled:false`, `pause_reason:"handoff_pending"`, `paused_until:""` (no expiry). `91` treats `handoff_pending` as an active pause forever. The only node that restores `ai_enabled:true` is `28 · Write Admin State` (admin `#resume`), which cannot run because `messengerAdminPsid` is empty. Any customer typing "human"/"agent" is silenced permanently. | node `29`, `91`, `22`, `28` | BUILD |
| **M2-P0-04** | `messengerAdminPsid` empty → `operator_alert_allowed:false` → handoff alerts go nowhere, admin commands impossible. Customer is told "connecting you with our team" and **no human is notified**. Exact repeat of lesson L10. | node `22`, `32`, `36` | OWNER + BUILD |
| **M2-P0-06** | **The committed repo JSON is NOT a deployable artifact — building v1.0.2 from it would introduce three fresh outages.** Verified live-vs-repo 2026-09-17: (a) all four AI sub-node connections (`38 Brain Model`, `39 Messenger Memory`, `40 Structured Output`, `41 Schema Fixer Model`) are mistyped as `"type": "main"` instead of `ai_languageModel` / `ai_memory` / `ai_outputParser` → the agent would run with **no model, no memory, no output parser**; (b) nodes `02`/`08` are missing the `crypto` credential `Messenger App Secret` (`shnsOPgdclKpQgeN`) → **every POST would 401**; (c) `58 · Save Lead` has `schema: []` where live has 8 columns. **All 34 Code nodes and all 91 connection sources are otherwise identical; the only other differences are the API omitting default-valued params.** → **Stage B MUST build from the LIVE readback, never from the repo file.** | live-vs-repo diff | BUILD |
| **M2-P0-07** | **`standby` events are silently dropped.** `14 · Expand Messenger Events` iterates only `entry[].messaging[]`. Meta delivers events on **`entry[].standby[]`** whenever another app (e.g. Page Inbox) owns the thread. The moment handover is used — which B11 introduces — every customer message during a human takeover vanishes with no log. | Meta standby webhook reference | BUILD |
| **M2-P0-05** | No `settings.errorWorkflow`. Every main-path node is `onError: stopWorkflow`. Exec `8436819` died silently. Per X2 this can end in Page unsubscription. | workflow settings | BUILD |

### P1 — required for real business traffic

| ID | Defect | Evidence | Fix owner |
|---|---|---|---|
| **M2-P1-01** | **No send caps.** `maxMsgsPerCustomerPerDay` / `globalDailySendCap` exist in config with **zero implementing nodes** (grep: 0 hits). WhatsApp `SUB-1` enforces both. Primary anti-ban control, absent. | grep | BUILD |
| **M2-P1-02** | `retryOnFail:false` on all 5 Graph HTTP nodes → one transient 5xx permanently loses the reply. No outbox. | nodes `33,47,49,50,94` | BUILD |
| **M2-P1-03** | **Sheets on the hot path** — 5 sequential reads per message (`13`,`13a`–`13d`), `13a` alone 1422ms. Caused the 2026-08-30 `429 RESOURCE_EXHAUSTED` outage. WhatsApp solves this with `WA-04 Config Sync` → `wa_config_cache`. | exec `8437015`; lessons L24 | BUILD |
| **M2-P1-04** | **Item misalignment.** `52 · Classify Provider Result` and `34 · Classify Operator Result` pair results positionally (`bases[i]`) with `$('25 · Build Send Envelope').all()` across the IF filter `92 · Final Messenger Send?`. Any vetoed item shifts every index → send results attributed to the **wrong customer**; `55 · Touch Customer State` and `56 · Log Conversation` then write against the wrong `wa_id`. | code read | BUILD |
| **M2-P1-05** | `$('25 · Build Send Envelope').all()` reads **run 0 only**, but node `25` has **11 incoming connections** and therefore multiple runs. Same class in `70`, `67a`, `94b`. | connections + code | BUILD |
| **M2-P1-06** | **Owner-reply pause unimplemented.** `61 · Ignore Owner Echo` is a terminal dead end. `pauseOnOwnerReply` / `ownerPauseMinutes` are absent from the workflow (grep: 0). Bot talks over the owner in Page Inbox. This is requirement **F3.2** of the original plan. | connections; grep | BUILD |
| **M2-P1-07** | `97 · Messenger Status Correlated?` has no false branch → `UNMATCHED_PROVIDER_STATUS` computed then silently discarded. | connections | BUILD |
| **M2-P1-08** | **Sheets-write failure — `56 · Log Conversation` only.** Verified against LIVE on 2026-09-17: `58 · Save Lead` **already has a populated 8-column `schema` live** (`timestamp, wa_id, name, contact, intent, score, tier, notes`) and is fine. `56 · Log Conversation` has `schema: []` **live** and will fail at runtime with ``"columns.schema" is required when "columns.mappingMode" is "defineBelow"`` — the exact pattern that silently broke all three WhatsApp logging nodes (defect D7). `validate_node` reports it **valid** (confirmed). Never exercised because nothing reaches it yet. | live readback | BUILD |
| **M2-P1-09** | **Typing order is wrong.** Current: `44 Human Delay → 47 Mark Seen → 49 Typing On → 94 Typing Off → 50 Send`. Seen+typing fire after the LLM already finished, so the indicator conveys nothing. Meta guidance: `mark_seen` on receipt, `typing_on` when you know you will reply. | connections; Meta sender-actions doc | BUILD |
| **M2-P1-10** | **Simple Memory** (`memoryBufferWindow`) is per-process: conversation memory is lost on every n8n restart and breaks under queue mode. | node `39` | BUILD / DEFER w/ reason |
| **M2-P1-11** | `82 · Release Messenger Lease` is not reached from `81 · Log Messenger Lease Busy`, `62`, or `63` → leases can strand. Exact class as lesson L21 (exec `7044646`). | connections | BUILD |
| **M2-P1-12** | No `messaging_policy_enforcement` subscription or handler (X10) — Meta's advance warning before a block is being discarded. | absent | BUILD + OWNER |

### P2 — hygiene (out of approved scope; recorded so it is not lost)

| ID | Defect |
|---|---|
| M2-P2-01 | Plaintext `verifyToken` secret in the Config sheet (row 53); node `14` copies the whole `cfg` into every event item → propagates into execution logs. |
| M2-P2-02 | All 12 data tables are `wa_*` and shared live with WhatsApp; `wa_config_cache` and `wa_errors` genuinely interleave. |
| M2-P2-03 | `WA-05 Maintenance` inactive → `wa_dedupe` / `wa_buffer` grow unbounded. Meta retries up to 7 days; dedupe horizon should be ≥ 8 days. |
| M2-P2-04 | Repo ≠ live: committed JSON has `active:false` and no crypto credential; WhatsApp repo file is 98 nodes vs 171 live. |
| M2-P2-05 | `saveDataSuccessExecution: "all"` at ~57KB/execution. |
| M2-P2-06 | `MESSENGER_SHEET_ID` hardcoded in node `14` and all 7 Sheets nodes (WhatsApp parameterises it). |
| M2-P2-07 | Zero sticky notes; WhatsApp Golden has 6. |
| M2-P2-08 | Config tab still carries WhatsApp-only keys and WhatsApp-worded descriptions. |

---

## 6. EXECUTION PLAN

### STAGE A — Owner actions (unblocks everything; ~10 minutes)

> Nothing in Stage B can be live-proven until Stage A is done.

| # | Action | Status |
|---|---|---|
| A1 | **Close every open n8n editor browser tab.** A stale tab silently overwrites API changes — this has happened twice in this project (lesson L3). | `NOT_STARTED` |
| A2 | In the Messenger workbook `Config` tab, set `messengerPageId` = `1126406087214015`. ⚠️ **Format the cell as plain text** (or prefix with `'`). It is 16 digits; Google Sheets rounds numbers past 15 significant digits and will silently corrupt it to `1126406087214020`. | `NOT_STARTED` |
| A3 | ⛔ **DO NOT DO THIS YET.** Set `messengerOn` = `true` **only after B3 + B4 are DONE**. M2-P0-03 means any customer who types "human" or "agent" today is muted *permanently* with no recovery path and no operator alert. Enabling the channel before that fix starts silently destroying real customer conversations. Turning it on is a **Stage D** action, not Stage A. | `BLOCKED — gated on B3, B4` |
| A4 | Set `messengerAdminPsid` to the owner's own PSID for this Page. To obtain it: message the Page from the owner's personal account, then read `sender.id` from the resulting n8n execution. | `NOT_STARTED` |
| A5 | Confirm `Google Sheets account` credential is reconnected (it failed in exec `8436819`) and has edit access to `1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac`. | `NOT_STARTED` |
| A6 | Confirm all 6 tabs exist with exact row-1 headers (section 2). ⚠️ **No leading/trailing spaces in header cells** — `" wa_id"` silently breaks writes (lesson L2). | `NOT_STARTED` |
| A7 | In Meta App Dashboard → Messenger → Webhooks, confirm Page `1126406087214015` is subscribed to: `messages`, `messaging_postbacks`, `message_deliveries`, `message_reads`, `message_echoes`, `messaging_handover`, **`messaging_policy_enforcement`**. | `NOT_STARTED` |
| A8 | Delete the `verifyToken` plaintext value from Config row 53 (M2-P2-01). Only `messengerVerifyTokenHmac` is needed. | `NOT_STARTED` |
| A9 | Rotate the Page access token if `verifyToken` ever held a real `EAA…` token. | `NOT_STARTED` |
| A10 | Re-issue `messenger-mybiz-bot` as a **Business Manager System User token** (X22). A user-derived Page token dies on password change / role loss / staff departure. Also consider switching the credential from `httpQueryAuth` (token in the URL, logged everywhere) to `httpHeaderAuth` with `Authorization: Bearer`. | `NOT_STARTED` |

**Verification gate for Stage A:** with `messengerOn` still `false`, send `hi` from a test account.
Expected: an execution where node `14` emits `event_kind: "customer_message"` (NOT `unsupported`)
and node `25` vetoes the send with `CHANNEL_OR_MASTER_SWITCH_OFF`. **That veto is the success
signal** — it proves the Page ID gate now passes and the only thing stopping a reply is the
master switch you are deliberately holding off. No reply is expected yet.

---

### STAGE B — Build `v1.0.2` (inactive copy)

**Method:** `n8n_get_workflow(Y2PjUf1n7qsvk8VW, mode:"full")` → mutate JSON offline →
`n8n_create_workflow` as a NEW inactive workflow named
`FB Messenger · Customer Automation Control Plane — v1.0.2 (CANDIDATE)`.

⚠️ **Build from the LIVE readback ONLY.** The committed repo JSON is corrupt in three ways (M2-P0-06) and using it as the base would ship an agent with no model/memory/parser and a webhook that 401s everything. Fetch live with the public API to a scratch file (`GET /api/v1/workflows/<id>` with the key from `~/.local/share/n8n-mcp/.env`) rather than pulling 240KB through the model context.

⚠️ **Do not mutate `Y2PjUf1n7qsvk8VW` or `2pCu0eK2LPUGQngX`.**
⚠️ The new workflow will need a **different webhook path** (e.g. `fb-messenger-v2`) while v1.0.1
is still active, because two active workflows cannot share a path. At cutover the owner either
switches the Meta callback URL, or deactivates v1.0.1 and renames v1.0.2's path to
`fb-messenger-v1`. **Record which was chosen.**

| # | Task | Defects closed | Status |
|---|---|---|---|
| B1 | Create `v1.0.2` from a full readback of `Y2PjUf1n7qsvk8VW`. Record the new ID in section 2. | — | `DONE_OFFLINE` — `ZSKPOlm1YpkAw9Sn` |
| B2 | Build a **Messenger error handler** workflow (`FB-01 · Messenger Error Handler`): `Error Trigger` → format → insert into `wa_errors` → operator alert via Send API to `messengerAdminPsid` (fail closed if empty/colliding with the customer PSID). Set `settings.errorWorkflow` on `v1.0.2` to its ID. | M2-P0-05 | `DONE_OFFLINE` — `ovcmZmLn9xQrb6Jd`, attached |
| B3 | **Fix the permanent mute.** In `29 · Persist Handoff State` write `paused_until = now + ownerPauseMinutes` (new config key, default **30**, `0` = do not pause) instead of `""`. In `91 · Decide Final Messenger Ownership` remove `handoff_pending` from the unconditional `pauseActive` list — pause must be driven by `paused_until > now` only. **Gate the pause on an operator being configured**: if `messengerAdminPsid` is empty, do not pause at all (lesson L10). | M2-P0-03 | `DONE_OFFLINE` |
| B4 | **Add an auto-resume path.** New config keys `ownerPauseMinutes` (30) and `handoffPauseMinutes` (0). Ensure some node restores `ai_enabled:true` when the pause elapses — cleanest is to stop writing `ai_enabled:false` for handoff at all and rely solely on `paused_until`. | M2-P0-03 | `DONE_OFFLINE` |
| B5 | **Key-based pairing.** Replace positional `bases[i]` in `52 · Classify Provider Result` and `34 · Classify Operator Result` with a `Map` keyed on `event_key`, falling back to `trace_id`. Copy the pattern already used correctly in `36 · Handoff Pending` and `94a`. | M2-P1-04 | `DONE_OFFLINE` |
| B6 | **Explicit run indices.** Audit every `$('...').all()` against the node's incoming-connection count; where a node has >1 incoming connection, iterate all runs or pair by key. Affected: `25` (11 incoming), `89` (6), `101` (3), `82` (3), `36`/`48`/`62`/`66`/`94a`/`100` (2 each). Also restore the explicit `.all(1)` in `14 · Expand Messenger Events` that v1.0.0 had — it works today but the implicit form is undefined behaviour. | M2-P1-05 | `DONE_OFFLINE` |
| B7 | **Config off the hot path.** Build `FB-02 · Messenger Config Sync` (schedule, 1 min): read `Config`/`Quick_Replies`/`Knowledge`/`Products` → upsert into `wa_config_cache` under `__messenger*` keys. Replace `13a`–`13d` in `v1.0.2` with ONE `wa_config_cache` read. Keep `executeOnce:true` semantics. **Guard against cache erasure**: if a Sheets read fails or returns empty, emit NOTHING (do not overwrite the cache with `[]`) — this is WhatsApp defect D10. | M2-P1-03 | **`PARTIAL`** — producer built (`FB-02`, `CNgxCQuHjFc65e5X`, inactive, with the D10 cache-erosion guard and a success-only heartbeat). **Consumer rewiring of `13a`–`13d` and node 14 is deliberately NOT done yet.** Reason: the quota amplification that caused the 2026-08-30 outage was `executeOnce=false`, which is already fixed, so B7 is now a latency/resilience improvement rather than a blocker — and rewiring the config source on a path that has never once completed end-to-end would add risk to an unproven flow. **Sequence: pass Stage C first, then rewire and re-run C3/C4/C7/C13.** |
| B8 | **Send caps.** Before `50 · Send Messenger Reply`, read `wa_state` for the customer and the `__global__` row; block when `msg_count_today >= maxMsgsPerCustomerPerDay` or the global count `>= globalDailySendCap`; increment both **after** a 2xx. Exempt opt-out confirmations, admin replies, and handoff acks. Mirror WhatsApp `SUB-1`. | M2-P1-01 | `DONE_OFFLINE` — caps + daily-reset bug fixed, 9/9 offline cases pass |
| B9 | **Retries.** Set `retryOnFail:true`, `maxTries:3`, `waitBetweenTries:2000` on `50` and `33`. Leave `47`/`49`/`94` (cosmetic sender actions) at no-retry — a failed typing indicator must never block or fail a reply. Classify `613` (rate limit) for backoff and `551` / `10-2018278` as terminal-no-retry. | M2-P1-02 | `DONE_OFFLINE` |
| B10 | **Typing order.** Rewire to: `mark_seen` immediately after dedupe/gates → `typing_on` before the AI Agent → `typing_off` immediately before `50 · Send`. Keep `44 · Human Delay` but compute it as `clamp(len(reply) * 50ms, 1200, 6000)` and subtract the LLM elapsed time so total turn latency stays under ~20s (X3). Meta requires `typing_on` and `typing_off` in **separate requests** — already true. | M2-P1-09 | `DONE_OFFLINE` — delay moved inside typing_on..typing_off |
| B11 | **Owner-echo pause.** Wire `61 · Ignore Owner Echo` to a real branch: maintain a short-TTL registry of `mid`s this workflow sent; on an echo whose `mid` is NOT in the registry (i.e. a human replied from Page Inbox), upsert `wa_state` with `paused_until = now + ownerPauseMinutes`, `pause_reason = "manual_reply"`. ⚠️ Read `app_id` from a live echo payload before comparing against the Page Inbox app id — the documented value has a digit discrepancy (X6). | M2-P1-06 | `DONE_OFFLINE` — 61→61a→61b→61d→61c, 4/4 offline cases pass |
| B12 | **Wire the status false branch.** `97 · Messenger Status Correlated?` output 1 → log `UNMATCHED_PROVIDER_STATUS` to `wa_errors`. | M2-P1-07 | `DONE_OFFLINE` |
| B13 | **Lease release on every terminal path.** Route `81 · Log Messenger Lease Busy`, `62`, `63` to `82 · Release Messenger Lease`. Never return zero items before cleanup (lesson L21). | M2-P1-11 | `DONE_OFFLINE` |
| B14 | **Populate `columns.schema`** on `56 · Log Conversation` and `58 · Save Lead` with the real column definitions. `validate_node` cannot catch this — verify by a live append. | M2-P1-08 | `DONE_OFFLINE` |
| B15 | **`messaging_policy_enforcement` handler.** Add an `event_kind` for it in node `14`, route it to a high-severity alert + log. This is Meta warning you before a block. | M2-P1-12 | `DONE_OFFLINE` |
| B16 | **Memory.** Decide: keep `memoryBufferWindow` (acceptable on a single non-queue instance, matching WhatsApp) or move to Postgres/Redis chat memory. If kept, record the decision and the trigger to revisit (queue mode, or >5k msgs/day). | M2-P1-10 | **`DONE_OFFLINE` (decision recorded)** — keep `memoryBufferWindow`. It matches the WhatsApp Golden, and this is a single non-queue instance. ⚠️ **Revisit trigger:** the moment queue mode is enabled, this node stops working in production (n8n docs are explicit) and silently vanishes from the UI on 2.4.6+; also revisit above ~5k msgs/day. Replacement is Postgres Chat Memory with the same namespaced `customKey` sessionId (`messenger:<page>:<psid>`), which node 19 already builds. |
| B19 | **Enable AI Agent fallback.** Set `needsFallback: true` on `37 · Messenger AI Agent` and connect a second `lmChatOpenAi` (use the cheap utility model) as the fallback. Also set `options.maxIterations` explicitly to 8. | N5 | `DONE_OFFLINE` |
| B20 | **Edge-filter junk events.** Set Webhook `options.onlyRunIf` to drop echoes and events this workflow does not act on, so they never create an execution. ⚠️ It is fail-open — it is a cost/noise control, NOT the security gate; the HMAC check stays exactly where it is. Keep `delivery`/`read` flowing if status reconciliation is still wanted. | N2 | **`DEFERRED` — with reason.** `options.onlyRunIf` is evaluated on the webhook node, which serves **both** GET and POST. A GET verification handshake has no `body`, so a body-based expression returns false and Meta's verification would be answered 200-with-no-challenge — silently breaking re-verification. The benefit (dropping non-`page` posts Meta never sends) does not justify that risk. If execution volume later needs cutting, the real lever is dropping delivery/read receipts, which costs status reconciliation — a product decision. Safe form if ever adopted: `={{ $json.query && $json.query['hub.mode'] ? true : ($json.body && $json.body.object === 'page') }}`. |
| B21 | **Make soft failures loud.** Because `continueRegularOutput` prevents the error workflow from firing (N3), every error branch on nodes `33, 37, 42, 47, 49, 50, 94` must either send its own operator alert or terminate in a **Stop And Error** node. Audit all 9 `continueRegularOutput` nodes. | N3, M2-P0-05 | `DONE_OFFLINE` — fallback-served alarm branch |
| B22 | **Record accepted risks explicitly** in the v1.0.2 README: Data Table dedupe is non-atomic (N7); Sheets logging can silently lose rows under concurrency (N6); ACK-then-crash loses the message with no Meta retry. Add a reconciliation query (events in `wa_dedupe` with no matching `wa_provider_context_p4` row after N minutes) as the detector for the last one. | N6, N7 | `DONE_OFFLINE` |
| B23 | **Repair the committed v1.0.1 export** by re-exporting from live, so the repo stops carrying a non-deployable artifact: restores the four `ai_*` connection types, the `crypto` credential on `02`/`08`, and `58 · Save Lead`'s 8-column schema. | M2-P0-06 | `DONE_OFFLINE` |
| B24 | **Handle `standby`.** Extend `14 · Expand Messenger Events` to iterate `entry[].standby[]` as well as `entry[].messaging[]`, classifying those events as `event_kind: "standby"` → log + keep the bot silent (another app owns the thread). ⚠️ Postbacks arriving on standby **omit `payload`** — do not route them as commands. | M2-P0-07 | `DONE_OFFLINE` |
| B17 | `n8n_validate_workflow` (profile `runtime` then `strict`) until clean, then `n8n_get_workflow` and **hand-read the `connections` object**. Validation does not catch dropped wires (lesson L1). | — | `DONE_OFFLINE` — valid/0 errors; 0 wires lost, 3 added |
| B18 | Export `v1.0.2` to `real-workflows/messenger-ai-agent/v1.0.2-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json` + `README.md`. Also re-export the LIVE `v1.0.1` and the LIVE WhatsApp Golden to fix M2-P2-04. | M2-P2-04 | `DONE_OFFLINE` |

---

### STAGE C — Acceptance (nothing is "done" until this passes)

Run in order. Record execution ID + customer-visible result for each. **Never mark a row PASS on
a green execution alone.**

| # | Test | Pass criterion | Status |
|---|---|---|---|
| C1 | Meta GET verification against the v1.0.2 URL | Meta shows verified; execution ends at `06 · Respond Challenge` | `NOT_STARTED` |
| C2 | Unsigned POST (`curl -X POST … -d '{"fake":1}'`) | HTTP **401**, ends at `12 · Respond POST 401`, no downstream nodes ran | `NOT_STARTED` |
| C3 | Send `hi` from the test account | **A reply arrives in Messenger.** Node `14` → `customer_message`. ACK < 2s. | `NOT_STARTED` |
| C4 | Send 3 messages in 5 seconds | Exactly ONE consolidated reply | `NOT_STARTED` |
| C5 | Redeliver the same `mid` | Stops at the dedupe branch, zero extra sends | `NOT_STARTED` |
| C6 | Ask a product question | Answer grounded in the `Products` tab; no invented price/stock | `NOT_STARTED` |
| C7 | Say "I want to talk to a human" | Customer gets the ack, **operator PSID receives the alert**, and after `ownerPauseMinutes` the bot **automatically resumes**. Then send another message and confirm a reply. ← closes M2-P0-03 | `NOT_STARTED` |
| C8 | Owner replies by hand from Page Inbox | Bot goes quiet for that customer for `ownerPauseMinutes`, then resumes | `NOT_STARTED` |
| C9 | Send `STOP`, then `START` | Opt-out confirmation then silence; opt-in restores | `NOT_STARTED` |
| C10 | Set `globalDailySendCap = 1`, message from two accounts | Second is blocked; `wa_state.__global__` shows the count | `NOT_STARTED` |
| C11 | Break the Google Sheets credential deliberately | Bot keeps replying from `wa_config_cache`; error workflow alerts; cache is NOT overwritten with empties | `NOT_STARTED` |
| C12 | Force a Send API failure | Retries per B9, failure logged to `wa_errors`, operator alerted, lease released | `NOT_STARTED` |
| C13 | Bangla message end-to-end | Signature still verifies (reaches 200) **and** the reply is in Bangla. If Bangla 401s while English passes → raw-body encoding issue; switch Crypto to binary mode (do not improvise) | `NOT_STARTED` |
| C14a | Send a delivery receipt / read receipt | With B20 in place: **no execution row is created**, Meta still gets 200 | `NOT_STARTED` |
| C14 | Measure total turn latency across 10 turns | p95 under 20s (X3 requires < 30s) | `NOT_STARTED` |

**Regression rule:** after ANY change to `v1.0.2`, re-run at minimum **C3, C4, C7, C13**.

---

### STAGE D — Cutover

| # | Action | Status |
|---|---|---|
| D1 | Owner approves cutover in writing. | `NOT_STARTED` |
| D2 | Deactivate `v1.0.1` (`Y2PjUf1n7qsvk8VW`). Keep it — do not delete. | `NOT_STARTED` |
| D3 | Set `v1.0.2` webhook path to `fb-messenger-v1` (or update the Meta callback URL to the v2 path — record which). | `NOT_STARTED` |
| D4 | Publish/activate `v1.0.2`. Re-verify the callback in Meta. | `NOT_STARTED` |
| D5 | Re-run C1, C3, C7 against the production URL. | `NOT_STARTED` |
| D6 | Watch `wa_errors` and executions for 60 minutes. Per X2, 60 minutes of failures unsubscribes the Page. | `NOT_STARTED` |
| D7 | Update `tasks/MESSENGER-AUTOMATION-PLAN.md` §17 to point at this file and record the outcome. | `NOT_STARTED` |

**Rollback:** deactivate `v1.0.2`, reactivate `v1.0.1`, restore its webhook path, re-verify in
Meta. `v1.0.0` (`egAVDlpmlUKA9Tjv`) remains the deeper fallback.

---

## 7. INVARIANTS — never violate these

Carried forward from `tasks/lessons.md` and the original plan. Every one was learned from a real
outage in this project.

1. **Never use `$env` or `$vars`.** `$env` throws `access to env vars denied` since n8n 2.0
   (`N8N_BLOCK_ENV_ACCESS_IN_NODE` defaults true); `$vars` is Enterprise-only. Cost: a 3-day outage.
2. **Never mutate the WhatsApp Golden `2pCu0eK2LPUGQngX`.**
3. **Deploy to an inactive copy. Never edit the live workflow directly.**
4. **Close every n8n editor tab before and after API edits.** Last write wins, silently.
5. **A Data Table insert/upsert REPLACES the current item.** Put writes on a side branch or restore
   context after. This bug class has recurred three times (D6, D23, D26).
6. **Never `.first()` / `.item` on a node with more than one output.** Use `.all(branchIndex)`.
7. **Treat Google Sheets `columns.schema: []` as an error** even though `validate_node` passes it.
8. **`executeOnce: true` on every chained independent external read**, or aggregate to one item
   first. 61 items × 5 = 305 calls = Google 429 (lesson L24).
9. **A transform that writes to a store must emit NOTHING when its source read failed.**
   Skip beats overwrite.
10. **A heartbeat must only beat on real success**, so its silence is the alarm.
11. **Never implement a customer-level no-op by returning zero items before cleanup** (lease release).
12. **A "pause for a human" is only safe if a human is actually notified.** Gate the pause on the
    alert channel being configured, or do not pause.
13. **Live config vetoes stale persisted state.** A pause whose configured duration is now 0 must
    release immediately.
14. **Opt-out is handled before the AI and outside the pause gate.** A `STOP` typed during a
    human-agent pause must still be honoured.
15. **Never let an LLM decide whether a send is permitted.** Policy is deterministic code.
16. **Secrets only in n8n credentials.** Never in node fields, Code nodes, Sheets, git, or logs.
17. **Graph API version is one config value.** Currently `v26.0`. Never guess it; verify against
    Meta's changelog.
18. **Under `executionOrder: v1`, canvas position is a scheduling input.** A cross-branch reader
    must sit below its producer. A position-excluded checksum proves structure, not behaviour.
19. **Never claim a feature works without a live execution ID and a customer-visible result.**

---

## 8. OPEN QUESTIONS FOR THE OWNER

| # | Question | Why it matters |
|---|---|---|
| Q1 | Is `920700863915655` a real Page you intend to serve later? | If yes, B-stage should build a comma-separated multi-page allowlist now rather than later. Owner chose single-page for this pass. |
| Q2 | Do you message anyone in the EU? | Triggers the EU AI Act first-message AI disclosure (X12). |
| Q3 | Declare the Meta app as **automated** or **hybrid**? | "Hybrid" relaxes the 30-second responsiveness rule (X3) and is honest for an LLM + human-handoff product. |
| Q4 | Is n8n running in queue mode, or single-instance? | Decides B16 (Simple Memory vs Postgres/Redis chat memory). |
| Q5 | For the WhatsApp restrictions: how was the bot positioned in the Meta app description? | X11 — general-purpose AI assistants are banned on the WhatsApp Business Platform since 2026-01-15 and this is the highest-probability cause. |

---

## 9. CHANGE LOG FOR THIS FILE

| Date | Change |
|---|---|
| 2026-09-17 | **Stage B passes 2–3 complete.** Added send caps (+ fixed a latent bug where `msg_count_today` never reset daily, which would have permanently capped every customer), `messaging_policy_enforcement` handling, owner-reply pause, typing-indicator ordering, and a fallback-served alarm. Built `FB-02` config sync. 121 nodes / 146 connections, valid, 0 errors. Node 91 and node 61b behaviourally tested offline (9/9 and 4/4). |
| 2026-09-17 | **Stage B pass 1 complete.** Built `v1.0.2` (`ZSKPOlm1YpkAw9Sn`, inactive) from the LIVE readback + `FB-01` error handler (`ovcmZmLn9xQrb6Jd`). Closed M2-P0-03/05/06/07 and M2-P1-02/04/07/08/11. Added M2-P0-06 (repo export is not deployable) and M2-P0-07 (standby dropped) after a live-vs-repo diff. Folded in the Meta + n8n platform research (sections 4/4B). Node 14 behaviourally tested offline against the real payload from exec `8437015`. |
| 2026-09-16 | Created. Root cause identified from live executions `8437015` / `8436819`. Owner approved: Page `1126406087214015` only; build v1.0.2 as inactive copy; scope P0+P1. |
