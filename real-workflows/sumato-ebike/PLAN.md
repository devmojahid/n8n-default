# Sumato E-Bike Cumilla — Central Automation (plan v0.1, 2026-11-27)

Page: **Sumato E-Bike Cumilla `837233956149449`** (REAL page — nothing is sent to it until the owner flips `liveMode`).
n8n: `https://n8n.mojarsoft.com` (empty instance; 0 workflows, 0 credentials). One central workflow, deployed
**inactive**, mirrored as JSON in this folder.

## Audit facts (verified live 2026-11-27)
| Item | Finding | Impact |
|---|---|---|
| n8n-local / n8n-mojarsoft | healthy, same instance, empty | build from scratch; no preferences saved |
| Graph API version | Meta reports latest **v27.0** (CLAUDE.md pins v26.0) | Config `graphApiVersion=v27.0`; CLAUDE.md drift to fix |
| Meta apps | MyBiz Messenger Bot + Test page hear app → webhook to vibeacademy (old bots); My Appointment Bot → starflowapp; Mozzu = FB Login only; test-wa-01 = WhatsApp | **none reusable** without rerouting someone's live bot |
| Page permissions | no app has `pages_messaging` / `pages_manage_engagement` / `pages_read_user_content` use case configured | need a dedicated app + Page use cases; **App Review + Business Verification** before real customers' messages/comments arrive (dev mode = only people with an app role) |
| ChatGPT link | share page returns preview only | business facts must be pasted / typed into the KB sheet |

## Architecture — ONE workflow, 8 canvas sections (sticky-note groups)
```
[0 Config]      Every trigger → Read Config tab (Sheets) → flags: liveMode, aiEnabled, testerIds, model, threshold, graphApiVersion
[1 Publisher]   Schedule (every 15 min, Asia/Dhaka) → Posts rows Status=Scheduled & due<=now → Limit 1 → mark Processing (lock)
                → Drive download media → Graph POST /{page}/photos|feed (liveMode? else DRY-RUN) → Posted + fb_post_id | Failed + error → Telegram
[2 Meta In]     Facebook Trigger (object=page; fields: feed, messages, message_echoes) — native: verifies challenge + X-Hub-Signature via app secret
                → Switch: customer message | comment(add, not by page) | page echo (human replied → auto-pause AI) | other → ignore
                → Remove Duplicates (across executions, key = mid / comment_id)  ← no double replies
[3 Gate]        Handover tab lookup by customer id → open handover? → log + forward to Telegram, NO AI reply
                Test mode: only testerIds get processed
[4 Context]     Comment → Graph GET post text (+ Posts tab row).  Message → last 6 turns from Conversations tab
[5 AI Core]     AI Agent (OpenAI Chat Model, low temp, short max tokens) + tools: KB_Products (Sheets), KB_FAQ (Sheets),
                Business_Policies (Google Doc), Web search (OpenAI built-in, only when KB lacks it, flagged as external)
                → Structured output {reply, language, intent, confidence, needs_human, reason, lead{...}, kb_refs}
[6 Act]         IF confident & grounded → send (Messenger Send API / comment reply), else polite handover line + Telegram + Handover row
                Lead? → Leads tab appendOrUpdate (key = customer id)  ← no duplicate leads
[7 Log+Errors]  Conversations tab append (in + out); Error Trigger (workflow is its own error workflow) → Errors tab + Telegram
                Telegram Trigger: /resume <id>, /pause <id>, /status → updates Handover tab
```
Why this stays simple: Google Sheets is the only store (no Data Tables); native nodes first; Code only if a
Sheets/Graph shape can't be expressed (with `Why Code:` note). Provider swap = change the OpenAI credential's
Base URL (OpenRouter / 9Router / Gemini-compatible) + `model` in Config — no redesign.

## Google assets (created once, owner keeps editing)
- Drive folder **Sumato Posts/** — upload images/videos; reference file id in Posts tab.
- Sheet **Sumato Control** tabs: `Config` · `Posts` (post_id, title, caption, drive_file_id, date, time, status, posted_at, fb_post_id, error)
  · `KB_Products` (model, price_bdt, range_km, battery, motor, top_speed, charging_time, warranty, colors, stock, notes)
  · `KB_FAQ` (question_bn, question_en, answer_bn, answer_en, tags) · `Leads` · `Handover` · `Conversations` · `Errors`.
- Doc **Sumato Business Info** — address, hours, delivery, payment, warranty/return policy (free text).

## Token saving
Short system prompt; KB pulled by tools (only matching rows), last 6 turns not full history; `maxTokens` ~350;
small/cheap model for replies (exact model chosen from the live model list once the credential exists).

## Safety
- `liveMode=FALSE` default: replies are generated, logged and previewed in Telegram, **never sent** to Facebook.
- `testerIds` allowlist for the first live tests; publish only rows the owner set to `Scheduled`.
- Secrets only in n8n credentials. No edits to other apps, pages or the old vibeacademy workflows.

## Owner actions (I'll guide each)
1. Create dedicated Meta app (I can do it via meta-devtools with your OK) + add Page/Messenger use cases + Business Verification + App Review.
2. Sign in to Google (OAuth credential), create Telegram bot (BotFather) + group chat id, OpenAI API key.
3. Fill KB tabs + Doc with real facts. 4. Approve `liveMode=TRUE` after the dry-run checks pass.

## Build order
Google assets → credentials → sections 0→7 built and validated one at a time → `validate_workflow` + `n8n_get_workflow`
connections check → dry-run tests with pinned Meta payloads → local JSON export → owner review → live.
