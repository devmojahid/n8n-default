# Phase 0 Research Record — WhatsApp AI Customer Automation Agent

> Compiled 2026-07-22 from 6 local-exploration agents (entire reference library read) and
> 6 web-research agents (all claims verified against live pages that day, official Meta /
> OpenAI / Google / n8n sources preferred). This file is the citable baseline for every
> later phase. If a later phase contradicts this file, re-verify against the live source —
> Meta and OpenAI both moved fast in 2026.

---

## 1. Confirmed platform versions (as of 2026-07-22)

| Thing | Confirmed value | Source |
|---|---|---|
| Graph API latest | **v25.0** (Feb 18, 2026). v26.0 NOT shipped; expected ~Sept 2026 | developers.facebook.com/docs/graph-api/guides/versioning |
| n8n latest | **2.31.5** (released 2026-07-22). Instance runs v2 draft/publish model | github.com/n8n-io/n8n/releases |
| n8n WhatsApp send node | `n8n-nodes-base.whatsApp` typeVersion **1.1** | live get_node |
| n8n WhatsApp trigger | `n8n-nodes-base.whatsAppTrigger` typeVersion **1** | live get_node |
| OpenAI cheap tier | gpt-5.4-mini ($0.75/$4.50 per 1M), gpt-5.4-nano ($0.20/$1.25), legacy gpt-5-mini ($0.25/$2.00), gpt-5-nano ($0.05/$0.40) | developers.openai.com/api/docs/pricing |
| **gpt-4o-mini SHUTDOWN 2026-10-23** (deprecated 2026-04-22, replacement gpt-5.4-mini). Also gone same day: gpt-4o, gpt-4.1, gpt-4.1-mini/nano, o4-mini | ⚠️ live Messenger workflow G7nZckgyM88Y468I uses it — must migrate before Oct 23 | developers.openai.com/api/docs/deprecations |
| OpenAI STT | whisper-1 ($0.006/min, alive, no shutdown), gpt-4o-transcribe ($0.006/min), gpt-4o-mini-transcribe ($0.003/min, json-only response_format) | API ref |
| Bengali STT | **bn NOT in OpenAI's official supported list** (>50% WER cutoff). Hindi is. `language` param legal on all STT models (ISO-639-1) | docs/guides/speech-to-text |
| Gemini | 2.5-flash-lite $0.10/$0.40 cheapest; 3.5-flash-lite $0.30/$2.50 (Jul 21 2026); Gemini audio-in ≈ $0.0006–0.0019/min (cheaper STT than OpenAI); vision ~7× cheaper than OpenAI nano | ai.google.dev/gemini-api/docs/pricing |
| Bengali LLM evidence | Only flagship-tier published (GPT-5 MMLU-bn 0.850–0.892; AA Bangla board: Gemini 3.1 Pro / Claude Opus 4.6 top). **No cheap-tier Bengali benchmark exists** — must eval on own transcripts | artificialanalysis.ai/models/multilingual/bengali |

## 2. WhatsApp Cloud API facts that drive the design

### Webhook / inbound
- Envelope: `entry[].changes[].value` with `field: "messages"`. Message paths: `value.messages[0].type` ∈ text, image, audio, video, document, sticker, location, contacts, interactive (`button_reply`/`list_reply`), reaction, order. Sender = `value.contacts[0].wa_id`, name = `contacts[0].profile.name`, our number = `value.metadata.phone_number_id`.
- **`audio.voice: true`** distinguishes a real voice note from an audio file.
- `context: {from, id}` = reply-to; `referral` = Click-to-WhatsApp ad source (has `ctwa_clid`).
- Status callbacks arrive as `value.statuses[]`: sent, delivered, read, **played** (voice, since 2026-03-17), failed (with `errors[]`). `pricing.pricing_model: "PMP"`; `conversation` object omitted in v24+ except free-entry-point.
- **Meta retries webhooks for up to 36 hours; duplicates guaranteed possible → dedupe on `wamid` with ≥48 h retention.** Batching up to 1000 events per POST possible — parse ALL `entry[] × changes[] × messages[]`, never just `[0]`.
- Signature: `X-Hub-Signature-256: sha256=<hex>` = HMAC-SHA256(raw body, **App Secret**). Unchanged in 2026. mTLS optional (new Meta CA `meta-outbound-api-ca-2025-12.pem` if ever enabled).

### Typing / read (official, one endpoint)
```
POST /{v}/{PHONE_NUMBER_ID}/messages
{ "messaging_product":"whatsapp", "status":"read", "message_id":"<inbound wamid>",
  "typing_indicator": { "type":"text" } }
```
Marks read AND shows typing ≤25 s (dismissed when reply arrives). Mark-read-only = same body minus `typing_indicator`.

### Media
- Inbound: `GET /{v}/{media-id}` → `{url, mime_type, sha256, file_size}`; **URL expires in 5 minutes**; download the URL with `Authorization: Bearer` (same token). Webhook media downloadable **7 days**.
- Outbound upload: `POST /{v}/{phone_number_id}/media` multipart (`file`, `type`, `messaging_product=whatsapp`) → media id valid **30 days**.
- Limits: image 5 MB (JPEG/PNG); audio 16 MB (AAC/AMR/MP3/M4A/**OGG-Opus mono only**); video 16 MB (MP4/3GP, H.264+AAC); document 100 MB; sticker 100/500 KB.
- Voice note OUT: `"type":"audio","audio":{"id":X,"voice":true}` and file must be ogg/opus.
- Some accounts now receive a direct `url` inside webhook media objects (rollout since 2025-11-12) — do not rely on it.

### Owner-manual-reply detection (Module 3 constraint)
- Only official mechanism: **`smb_message_echoes` webhook field** — fires ONLY in coexistence mode (owner replies from WhatsApp Business App / companion device). Covered types: text, image, video, document, revoke, edit — **NOT voice/sticker/location**. Payload: `message_echoes[] = {from, to, id, timestamp, type, ...}`.
- **Business-Suite-inbox replies produce NO officially documented webhook.** Design consequence: echo-based auto-pause works only with coexistence; must ship a fallback (owner keyword commands + per-customer sheet toggle).
- Coexistence caps the number at 20 msg/s (fine).

### Pricing (per-message model, since 2025-07-01)
- **Service replies inside 24 h window: FREE. Utility templates inside an open window: FREE.** Marketing/auth templates: billed on delivery. Click-to-WhatsApp ad / FB CTA: **72 h fully-free window** (respond within 24 h).
- Window = 24 h from customer's LAST message (refreshes every message).
- Bangladesh: currently priced under Rest-of-Asia-Pacific card; **standalone LOWER utility/auth rates effective 2026-10-01** (rates publish by Sep 1).
- US marketing templates **still paused since 2025-04-01** (error 131049).
- Marketing-template per-user caps exist across all businesses (silent 131049 failures).

### Limits / throughput
- Messaging limits are **portfolio-level** now: 250 → **2,000** (business verification unlocks) → 10 K → 100 K → unlimited; auto-scale +1 tier within ~6 h when >50 % used over 7 days with high quality. Limits only count messages OUTSIDE the service window — **inbound replies are unlimited**.
- Throughput: 80 msg/s default per number (auto-upgrade to 1,000).
- **Pair rate limit: ~1 msg / 6 s per recipient** (burst allowance ~45, then throttle) → error **131056**. This is the number the pacing engine must respect.
- Key error codes: 131030 not-on-WhatsApp (no retry), 131047 window expired (send template), 131049 marketing cap/US pause (drop), 131050 marketing opt-out, 131056 pair limit (wait ≥60 s), 130429 throughput (backoff 4^x s), 132015 template paused (switch), 190 bad token, 100 param/media.

## 3. Anti-ban / policy (Module 9 basis)

- **2026-01-15 Business Solution Terms:** general-purpose AI assistants BANNED as primary functionality; **purpose-specific business AI (support, orders, bookings) explicitly allowed.** Also banned: using WhatsApp chat data to train AI models → run LLM in no-training/zero-retention API mode. Human-escalation path REQUIRED for automated conversations (policy since 2020).
- Enforcement ladder: warning → 1/3-day template block → 5/7/30-day full block → indefinite lock → permanent. 19 named violation categories delivered via `account_update` webhook.
- Quality rating = user blocks/reports over rolling **7 days** (recent weighted). Flagged 7 days without recovery → tier downgrade. Template quality auto-pause: 3 h → 6 h → permanently disabled (error 132015 during pause).
- Monitor via webhook fields (same single app webhook): `phone_number_quality_update`, `message_template_quality_update`, `message_template_status_update`, `account_update`, `account_alerts`, `business_capability_update`.
- Practitioner reality: #1 practical killer is block/report ratio from opt-in-less outbound; #2 fresh-number "unusual activity" bans (mitigate: business verification early, clean registration, quiet first week); #3 display-name/legal-entity mismatch.
- Inbound-reply bots need NO warm-up ritual (official model imposes none on service replies). Never use unofficial APIs (Baileys etc.) — permanent-ban class.
- Engineering checklist (14 controls) captured in the anti-ban agent report — implement in Phase 7: opt-in log, window discipline, opt-out keywords pre-AI, one consolidated reply per burst, pair-limit pacing, template honesty, verification, scoped AI + human path + automation disclosure, zero-retention LLM, guard-rail webhooks + kill switch on Red/Flagged, error-code-aware retry policy.

## 4. n8n integration decisions (researched, not guessed)

- **Trigger: generic Webhook node, NOT whatsAppTrigger.** Trigger node auto-registers Meta subscription + auto-verifies signature BUT silently drops on signature mismatch (`return {}`), and Meta's one-webhook-per-app collides with n8n v2 test/production URL switching (documented failure threads). Generic Webhook + Crypto-node HMAC + explicit hub.challenge = every failure visible. All event types (messages + quality/account) arrive at this ONE URL — route internally by `changes[].field`.
- **Send: HTTP Request + one `httpHeaderAuth` credential for ALL Graph calls.** Native send node still lacks interactive buttons/lists, mark-as-read, typing, reactions (verified against source July 2026). Native node MAY be used for template sends w/ components and media upload if convenient, but standardizing on HTTP keeps one credential + one version variable.
- **Buffering (broken messages): n8n Data Table debounce** — proven pattern = template #9192/#13081 (verified creator, Messenger): insert row (processed=FALSE) → Wait (config seconds) → get unprocessed for user → max-row-id winner election → merge texts → one AI call → mark processed → scheduled cleanup (no TTL in Data Tables). Same shape as local file `71 human like instagram bot`. All published alternatives use Redis (not allowed here).
- **Dedupe: Data Table `if-row-does-not-exist` on wamid** (+ 48 h retention cleanup). Not perfectly atomic (30–70 ms double-delivery window) — acceptable; belt-and-braces via buffer winner election which collapses dupes anyway.
- **Sheets quotas: 300 read + 300 write/min/project, 60/min/user.** At 3 reads+2 writes per message a single credential caps at ~20 msg/min → **Sheets must never be on the hot path.** Config/quick-replies/FAQ cached into Data Tables by a scheduled sync workflow; hot path reads only Data Tables; Sheets writes are logs (append-only, tolerant).
- Data Tables: 50 MB default cap (self-hosted: `N8N_DATA_TABLES_MAX_SIZE_BYTES`), equality-only filters, upsert + if-row-exists + dry-run, shared across workers in queue mode, no TTL (cleanup workflows required), no Code-node access.
- Simple Memory (memoryBufferWindow) is per-process: OK on current single instance; breaks in queue mode → upgrade path = Postgres Chat Memory (documented, not built now).
- Wait nodes <65 s hold a worker slot; ≥65 s offload to DB. Buffer window (5–15 s) holds slots — fine at current scale, noted for queue-mode scaling.

## 5. Reference library verdicts (local corpus)

- **Best mechanics to adapt:** `107 WhatsApp Voice Bot` (media URL fetch → authed download → transcribe → agent → TTS → upload → send-by-id; mimeType fix `audio/mp3`→`audio/mpeg` is load-bearing); zie619 File E (`whatsapp_Code_Extractfromfile…`) for mediaUrlGet + type routing + voice-in→voice-out gate + markdown-strip (**WhatsApp renders no markdown** — strip `[*_~]` etc.); zie619 File D (`Whatsapp_Stickynote…`) for 24 h-window check + template-reopen (`template: "name|locale"`); File `74/76/catalog` for interactive button/list/product_list/Flows bodies + status-callback drop filter + India-compliance endpoint; file 71 for Data-Table debounce + immediate-200-ack + echo guard.
- **Corpus-wide gaps our build must add ourselves:** wamid dedupe (nowhere), signature validation (nowhere), verify-token checks (some blindly echo hub.challenge), error handling (essentially none anywhere), single shared memory across modalities (107 splits it), respond-node on message branch (74/catalog time out → Meta retries → dupes).
- **zie619 "optimized" exports have corrupt connections + AI nodes stubbed to noOp** — patterns only, never import.
- Live tokens committed in corpus: `69 Facebook Prod Access.json` (Page token, still unrotated), rag file (Bitrix client secret). Do not copy patterns; rotate if those accounts matter.
- **Deployed Messenger workflow (G7nZckgyM88Y468I, 61 nodes) is NEWER than repo export `01-messenger-main.json` (40 nodes)** — the Sheets-driven config layer (`📖 Read Config → 🧩 Config → ⚙️ Settings`) exists only in the deployed copy. Pull config-layer pattern from live instance via n8n_get_workflow, then re-export repo copies.

## 6. Model defaults chosen (all sheet-overridable)

| Role | Default | Why |
|---|---|---|
| Brain | **gpt-5.4-mini** | Official gpt-4o-mini replacement; vision-capable; existing OpenAI credential; reasoning effort configurable (use low/none for chat latency) |
| Cheap utility (classifier, summaries) | **gpt-5.4-nano** | $0.20/$1.25; classification doesn't need brain-tier |
| STT | **whisper-1**, `language` from config (default `bn`, blankable to auto) | Alive, no shutdown, n8n-native, supports language+temperature; bn hint = single isolated change with voice test (lessons rule) |
| Vision | gpt-5.4-mini (same call as brain via image analyze) | One credential; Gemini flash-lite noted as 7× cheaper option if cost ever matters |
| Cost estimate | ~$1.35 / 1k exchanges (brain) — WhatsApp fees ≈ $0 for inbound service replies | verified pricing tables |

⚠️ Separate task (not this build): migrate Messenger workflow off gpt-4o-mini before 2026-10-23.

## 7. Architecture (proposed at Phase 0 — see final report for detail)

- **WF-1 Gateway+Brain** (webhook: verify GET, HMAC POST, ack-first, parse ALL entries, route messages/statuses/echoes/quality-events) → dedupe → gates (global on/off, per-customer AI, pause incl. config-veto rule, opt-out) → Data-Table buffer/debounce → media pipeline (voice STT / image vision) → token-free quick-reply layer → read+typing → single Agent (memory keyed wa_id, structured output) → pacing → send (HTTP) → state/lead/analytics writes → handover alerts.
- **WF-2 Follow-up Engine** (schedule): window-aware follow-ups/reminders/re-engagement; template-only outside 24 h; caps + quiet hours + opt-out respected.
- **WF-3 Error Handler** (Error Trigger → admin alert + log).
- **WF-4 Config Sync** (schedule 1–2 min): Sheets Config/Quick_Replies/Knowledge → Data Table cache, type-coerced (`"false"` string trap from lessons), blank=default.
- **WF-5 Quality Monitor** (routed from WF-1 events): quality/template/account webhooks → alert + automatic outbound kill switch.
- **SUB-1 Send-Message sub-workflow**: typed inputs; enforces pair rate limit, 131056/130429 backoff, logs failures; reused by WF-1/WF-2.
- **Sheets tabs (merchant-facing):** Config, Quick_Replies, Knowledge, Products, Conversations_Log, Leads, Followups, OptOuts, Analytics_Log, Daily_Analytics.
- **Data Tables (hot path):** wa_dedupe, wa_buffer, wa_state (per-customer session/pause/window timestamps), wa_config_cache.
