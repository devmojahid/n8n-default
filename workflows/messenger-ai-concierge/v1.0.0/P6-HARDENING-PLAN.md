# P6 — Production hardening plan (scale to millions)

Locked decision: **n8n Data Tables for hot per-user state + Postgres/Redis chat memory**; Google Sheets keeps **Leads + Analytics** only. This plan is execution-ready the moment the n8n-mcp quota resets (validate every change to 0 errors before saving).

## A. Storage migration (audit M1, M2, M5)

### A1. New n8n Data Tables (create via `n8n_manage_datatable`; columns are primitives only — string/number/boolean/date; `id/createdAt/updatedAt` are system-managed)
- **`conv_state`** — per-user state & pause. Columns: `psid` (string), `name` (string), `last_user_msg` (string), `last_intent` (string), `language` (string), `paused_until` (date), `pause_reason` (string).
- **`seen_msgs`** — dedupe. Columns: `mid` (string), `psid` (string). (Periodically prune old rows.)

### A2. Node swaps in `01-messenger-main.json` (googleSheets → dataTable)
| Current node | Becomes |
|---|---|
| 🔎 Read State (read Conversations) | **dataTable GET** `conv_state` filter `psid` (returns the row or none) |
| 🗂️ Update State (appendOrUpdate) | **dataTable upsert** `conv_state` on `psid` (map columns directly in the node — no Set node before it) |
| 🛑 Pause (Manual Reply) | **dataTable upsert** `conv_state` on `psid` (paused_until, pause_reason) |
| 🛑 Flag Handoff | **dataTable upsert** `conv_state` on `psid` (paused_until, pause_reason='handoff') |

`paused_until` as a **date** column → the Paused? gate compares dates natively (cleaner than the string compare).

### A3. Chat memory swap
- 💾 Conversation Memory: `memoryBufferWindow` → **`memoryPostgresChat`** (or `memoryRedisChat`), `sessionKey = psid`, `contextWindowLength` kept. Requires a **Postgres/Redis credential** (new by-hand step). This survives queue mode / multiple workers (audit M2).

### A4. Leads (audit M5)
- Keep `🧾 Save Lead` as **Sheets append** (append-only lead log is intended) **but** add a dedupe note, or switch to upsert-by-psid if one-row-per-lead is preferred. Decision: keep append; dedupe is for `seen_msgs`, not leads.

## B. Security — webhook signature (audit M3, CLAUDE.md pitfall 4.1)
On the POST/event path, before any processing:
1. **⚡ Webhook**: enable **Raw Body** (so the exact bytes are available for HMAC).
2. **🔐 Verify Signature** (`nodes-base.crypto`): action HMAC, algorithm SHA256, encoding hex, value = raw body, secret = **`FB_APP_SECRET`** (new credential/env — the one justified secret).
3. **IF** compare `=sha256={{ $json.hmacHex }}` to header `x-hub-signature-256`; mismatch → Respond 403 + stop. Match → continue.
Add `FB_APP_SECRET` to the credentials list in the guide.

## C. Idempotency — dedupe by `mid` (audit M4)
After 🧩 Parse Event (per event): **dataTable insert** into `seen_msgs` keyed on `mid` using insert-if-absent semantics; if the `mid` already existed, route to ⏭️ Skip. Prevents duplicate replies/leads/state writes from Meta's at-least-once delivery.

## D. Parsing — batched events (audit M6)
Rewrite 🧩 Parse Event to iterate **every `entry` × every `messaging`** element and return one n8n item per event (with `pairedItem: { item: 0 }`). The per-item pipeline + psid-keyed memory fan out correctly. (Single biggest silent-loss fix.)

## E. Cost/ordering (audit S8) + handoff window (S2)
- Move **🔎 Read State + ⏸️ Paused?** to run **before** media download/vision/whisper, so paused users don't incur paid model calls.
- Add `handoffPauseMinutes` (e.g. 480 = 8h) to ⚙️ Settings; 🛑 Flag Handoff uses it (a human rarely replies in 30 min). Request Meta's **Human Agent** feature for the 7-day window.

## F. Rate limits (audit S7)
- 💬 Send Reply: branch on Graph errors **80001 / 613** (rate limit) → backoff/queue; surface sustained throttling to the error alert.

## G. Already done in P5 (verify at validation)
- Agent fallback-on-failure (`onError: continueRegularOutput` + retry) so the customer always gets a reply.
- Sharper, phrase-based `handoffKeywords` (fewer false escalations).
- Spam Text Classifier gate (cuts OpenAI cost + prompt-injection exposure — audit S9), handoff Telegram alert + AI summary, analytics logging, error-handler workflow.

## Execution order at quota reset
1. `validate_workflow` the current **P5** (3 files) → 0 errors (baseline).
2. `get_node` dataTable / memoryPostgresChat / crypto; `n8n_manage_datatable` create `conv_state` + `seen_msgs`.
3. Apply A–F to `01-messenger-main.json`; re-validate to 0 errors; save.
4. Update SETUP-GUIDE (new credentials: Postgres/Redis, FB_APP_SECRET; Data Tables setup), CHANGELOG, README.
5. Final requirement-coverage check → confirm production-ready.
