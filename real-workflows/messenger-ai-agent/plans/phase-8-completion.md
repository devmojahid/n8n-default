# Phase 8 — Completion against the initial plan (2026-10-23)

Source compared: `real-workflows/whatsapp-ai-agent/initial-plan-Production-WhatsApp-Automation-Agent.txt` (Modules 1–10),
adapted to Messenger policy. Owner goals: every feature on, every text and switch editable from the Sheet, every tab filled.

## Pushed (live `XdUtmM1YSfIRjoWW`, 246 nodes, three pushes 08:5x–09:1xZ; published == build each time; MCP validate 0 errors)
Module `scripts/v2/completion.mjs` (+ `test-completion.mjs`, 59 checks), `sheet-doctor.mjs` (+ 11 checks), snippet/handoff changes.

| # | Change | Proof |
|---|---|---|
| 1 | Config allowlists: `timezone, transcribeModel, transcribePrompt, transcribeFailText, visionPrompt, retentionDays, productImagesOn, customerSheetControlOn, handoffOnLowConfidence` + every `text_<key>_<en\|bn\|banglish\|hi>` and `chips_<lang>` row reach the live turn and the cache snapshot; secret-looking keys still blocked | tests; live snapshot 116 keys (52 text, 4 chips), WA/secret keys absent |
| 2 | **Hindi** (Devanagari) detection, prompt contract, all built-in texts, chips, follow-ups | tests |
| 3 | Owner **time zone** for AI clock, quiet hours, daily-report day (invalid zone → Asia/Dhaka) | tests |
| 4 | **Voice → gpt-4o-transcribe** via OpenAI REST (multipart, stored `openAiApi` credential, context prompt, never `language`) — much better Bangla than whisper-1 | probe 2026-10-23: exact Bangla transcript; MCP shows published node |
| 5 | Fixed, owner-editable replies when a voice note can't be understood (`transcribeFail`) or media understanding is off (`unsupported`) — no AI call | tests |
| 6 | Vision prompt from Config (`visionPrompt`, default uses `businessName`; no hard-coded industry) | tests |
| 7 | **Product photo sending** (single `attachment` or `attachments[]` ≤10, https only, bot-tagged) from the instant product answer (`chobi/photo/ছবি/फोटो`) and from the AI (`send_images_of`); `productImagesOn` | tests; Meta docs (multiple images: `attachments` array, ≤30) |
| 8 | **Customers tab `ai_enabled`** controls the bot per customer (C1–C4 after every cache refresh; only `owner_sheet` pauses are resumed; opt-outs and WhatsApp rows untouched; unreadable sheet → no change); hourly sync no longer overwrites it | tests; live runs 08:55/09:00 (1 customer, no change); temp-table proof of upsert + boolean false |
| 9 | Customers tab **`paused_until` / `pause_reason`** filled hourly (R1b reads Messenger rows of `wa_state`) | tests; temp-table proof of `like messenger:%` |
| 10 | Meta **policy enforcement** → `CRITICAL` error rows; daily report shows a CRITICAL line | tests |
| 11 | **Retention**: nightly delete of messenger_events/turns (`ts`), messenger_inbox_v1 (`accepted_at`), closed follow-ups (`updated_at`, status ≠ pending) older than `retentionDays` (default 90, 0 = off, min 7) | tests; live temp-table proof (old rows deleted, pending kept) |
| 12 | `handoffOnLowConfidence` (default FALSE) | tests |
| 13 | All built-in texts honour Sheet overrides (stock labels, card buttons were hard-coded) | test scans every `say()` call |
| 14 | Default Banglish chip was 23 chars (Meta cut it) → `👤 Manush chai`; handoff phrases + any 👤 chip + Hindi route to a human | tests |
| 15 | Dead disabled node `39 · Messenger Memory` removed → n8n-local MCP can update the workflow again | `n8n_update_partial_workflow` validateOnly OK |

## Sheet
- `FB-04 · Messenger Sheet Doctor` (`l29loJ7VmSAXlFJJ`, manual, inactive) created and run once (temporary webhook copy, deleted):
  appended 66 rows (10 switches, 48 language texts seeded with the owner's existing wording where it matched, 4 follow-up templates, 4 chip sets),
  17 descriptions (WhatsApp-only keys marked), 2 planned value upgrades (`transcribeModel` whisper-1 → gpt-4o-transcribe,
  `messengerWebhookPath` → fb-messenger-v2). No other value changed. Config now 127 rows.
- All 11 tabs exist with headers matching every writer exactly. **Daily_Analytics** got its real 2026-10-22 row
  (12 conversations, 1 customer, 3 instant + 9 AI, 1 hot lead) via a temporary copy of the D lane (no message sent).
  Analytics_Log, OptOuts and Followups fill on their first event (no customer traffic since this morning's schema fix).

## Live checks after the last push
Wrong verify token → 403; unsigned / forged POST → 401; cache + C lane runs succeed every 5 min; MCP validate: 0 errors, 303 connections.
Offline: 404 checks across 14 suites + 10/10 safety probes.

## Initial-plan coverage (Messenger)
| Module | Status |
|---|---|
| 1 Core conversation (burst buffer, memory, multi-step orders, leads, product answers, EN/BN/Banglish/HI) | done |
| 2 Media (voice STT, image analysis, image+text via burst merge, media replies, single & multiple image sending) | done |
| 3 Handover (AI→human, admin takeover, owner-reply pause with auto-resume, per-customer control, no double replies) | done |
| 4 Cost (token-free Quick_Replies/FAQ/product answers, typing, seen, pacing, mini/nano routing) | done |
| 5 Follow-ups | done inside 24 h; **re-engagement after 24 h is impossible on Messenger** (message tags retired 2026) |
| 6 Control (master switch, Sheet-only management, per-customer on/off, many customers in parallel via leases) | done |
| 7 Business training (businessInfo, Knowledge, Products, brand tone, owner instructions) | done |
| 8 Setup & security (HMAC, verify-token digest, credentials only, guide) | done — `SETUP-AND-OPERATIONS-V2.md` |
| 9 Account safety (opt-out, caps, pacing, window, policy alerts, subscription watchdog) | done |
| 10 Sheet customisation (every text/switch/timer/model in Config) | done |

## Still open (needs owner input or new infrastructure)
- Second alert channel (Telegram/email) — needs a credential. Until then, alerts reach the owner only within 24 h of the owner's last message to the Page.
- Atomic locks (Redis/Postgres); eval harness; `utilityModel` gpt-5.4-nano retirement before 2027-04-01; handoff pause written before alert confirmation; sub-workflow split.
- Execution data still `all` until the re-test passes, then errors-only.
- Live proof of photo sending and gpt-4o-transcribe on a real customer voice note → owner re-test (guide §8).
