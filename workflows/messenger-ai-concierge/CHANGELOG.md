# Changelog — Messenger AI Concierge

All notable changes to this workflow, newest first. Versions follow `MAJOR.MINOR.PATCH`.

---

## v1.0.0 — in progress (built phase by phase)

### Phase 5 — Spam + alerts + analytics + errors + full guide 🟡 (partial)

**Done now (no validation needed):**
- **`v1.0.0/SETUP-GUIDE.md`** — the complete, beginner-friendly setup guide (all 13 sections: overview/diagram, prerequisites, Meta app, permissions/App Review, Google Sheets, credentials, ⚙️ Settings, import, per-feature config, testing, debugging, going live, editing map, maintenance).

**Pending (blocked by the n8n-mcp daily quota — resets ~4h; will NOT ship unvalidated):**
- Main workflow additions: **🛡️ Spam Filter gate** (Text Classifier `legitimate/spam/abuse` + `other`, `enableAutoFixing` — config already validated ✓) → drop+log spam; **handoff alert** (📝 Staff Summary `chainLlm` → 📢 Alert Staff Telegram `sendMessage`); **analytics logging** (📊 Log Event / Log Handoff / 📉 Log Spam → Analytics_Log). New ⚙️ Settings: `classifierModel`, `alertChatId`.
- **`02-analytics-rollup.json`** — Schedule Trigger (daily) → read Analytics_Log → count → append Daily_Analytics.
- **`03-error-handler.json`** — Error Trigger → Telegram alert; set as the main workflow's Error Workflow.
- All of the above will be `validate_workflow`'d to **0 errors** before saving. The validated **P4** file remains the current `01-messenger-main.json` until then.

### Phase 4 — Page-owner pause / auto-resume + human handoff ✅ (validated, 0 errors)

**Changed** `v1.0.0/01-messenger-main.json` → 35 functional nodes (+9 sticky groups).

- **⚙️ Settings** — added `manualPauseOn` and `escalationOn` toggles.
- **Page-owner pause:** **🔀 Route by Type** gained an `echo` branch → **🔎 Echo: human?** (`if`) → **🛑 Pause (Manual Reply)**. Pauses **only** when `manualPauseOn` is on, `myAppId` is set, **and** the echo's `app_id ≠ my app id` — so the bot never pauses on its *own* sent-message echoes. Writes `paused_until = now + pauseMinutes`, `pause_reason = manual_reply`.
- **Pause gate:** after 🧥 Build AI Input → **🔎 Read State** (`googleSheets` read, Conversations, `filtersUI` on `psid`, `returnFirstMatch`, `alwaysOutputData` so a new user with no row isn't dropped) → **⏸️ Paused?** (`if`). If `paused_until` is in the future → **⏭️ Skip** (silent). Auto-resumes once the time passes — no manual un-pause.
- **Human handoff:** after the reply, **🗂️ Update State** → fan-out to **🎯 Is Lead?** (→ Leads) and **🚨 Needs Human?** (`if`). Escalation fires when `escalationOn` AND (`needs_human` OR `confidence < confidenceThreshold` OR a `handoffKeywords` match) → **🛑 Flag Handoff** writes `paused_until` + `pause_reason = handoff` (so the human can take over and P5 can alert).
- Send-Reply now flows **Send Reply → Update State → {Is Lead?, Needs Human?}** (Update State first so the handoff write never races the base-row write).

**Design notes**
- All three new IFs use **one self-contained boolean expression** each (no `?.` / `??`, which n8n expressions reject) — robust and easy to read.
- The pause is checked at the single convergence point (Build AI Input), so it covers text, image, voice and postback uniformly.
- **myAppId guard**: if `myAppId` is empty, manual-pause is disabled rather than risking a self-pause loop — set it for the feature to work.
- Validated → **0 errors**. New warnings are the same false positives (`columns.value` resourceLocator 50% confidence — wrong for Sheets; range `A:Z`; Switch/IF `main[1]`).

**⚠️ Additional by-hand steps for P4**
1. In **⚙️ Settings**, set **`myAppId`** to your Meta **App ID** (App Dashboard → App Settings → Basic). Without it, manual-pause stays off.
2. In Meta, **subscribe the Page to the `message_echoes` field** (in addition to `messages`, `messaging_postbacks`): App Dashboard → Messenger → Webhooks → tick `message_echoes`, **or** `POST /v25.0/{page-id}/subscribed_apps?subscribed_fields=messages,messaging_postbacks,message_echoes`.
3. Select the **Google Sheets** credential on the 3 new Sheets nodes too: **🔎 Read State**, **🛑 Pause (Manual Reply)**, **🛑 Flag Handoff**.
4. Test pause: from the Page **inbox**, reply manually to a test user → that user's `paused_until` is set; the user messages again within the window → the AI stays silent; after `pauseMinutes` → it answers again.
5. Test handoff: send "I want to talk to a human" → bot sends a holding reply, and the Conversations row gets `pause_reason = handoff` + `paused_until`.

### Phase 3 — Google Sheets: FAQ grounding + lead capture + state ✅ (validated, 0 errors)

**Changed** `v1.0.0/01-messenger-main.json` → 29 functional nodes (+7 sticky groups). **Added** `sheets-template/` (CSV headers for all tabs).

- **⚙️ Settings** — added `sheetId` (the one place you paste your spreadsheet ID; all Sheets nodes read it).
- **📚 Read FAQ** (`googleSheets` v4.7, `read`, Knowledge tab, `dataStructure: object`) → **🧰 Aggregate FAQ** (`aggregate` v1, collapses N rows → **one item** so the reply path never multiplies) → FAQ injected into the agent's system prompt (`KNOWLEDGE BASE` section). `onError: continue` + `alwaysOutputData`, so no FAQ sheet yet = empty grounding, never a crash.
- **🎯 Is Lead?** (`if` v2.3) — gates on the agent's structured `is_lead`; true → **🧾 Save Lead** (`googleSheets` append → Leads tab, with AI `score`/`tier`/`intent`).
- **🗂️ Update State** (`googleSheets` `appendOrUpdate`, match on **psid**) — upserts the Conversations row each turn (name, last msg, intent, language, updated_at). This is the row P4's pause logic extends.
- Lead capture + state write happen **after** Send Reply (fan-out from one output), so they never delay the customer. Both Sheets writes are `onError: continue` + retry.

**Design notes**
- All Sheets nodes target the spreadsheet by `⚙️ Settings.sheetId` (expression in `documentId`) and tabs by **name** (`sheetName` mode `name`), so one Settings field wires everything.
- A Sheets **read returns one item per row** → must be aggregated before the single-reply path (the 🧰 Aggregate node). This is the key non-obvious correctness point.
- Validated → **0 errors**. New warnings are false positives: `columns.value … should use resourceLocator` (50% confidence — wrong for Sheets mappings; wrapping would break them), and range `A:Z` notation.

**⚠️ Additional by-hand steps for P3**
1. Build the spreadsheet from `sheets-template/` (5 tabs, exact names + headers — see `sheets-template/README.md`).
2. Paste the **spreadsheet ID** into **⚙️ Settings → `sheetId`**.
3. Create a **Google Sheets (OAuth2)** credential and select it on **📚 Read FAQ**, **🧾 Save Lead**, **🗂️ Update State**. **Share** the sheet with that Google account (Editor).
4. Fill the **Knowledge** tab with your real FAQ.
5. Test: ask an FAQ question → grounded answer; say "I want to order, I'm Rahim, 01..." → a row appears in **Leads** with a score/tier; any message → your row in **Conversations** updates.

### Phase 2 — Image (vision) + Voice (transcription) ✅ (validated, 0 errors)

**Changed** `v1.0.0/01-messenger-main.json` → now 24 functional nodes (+6 sticky groups). Image and voice messages are understood and answered by the **same** agent.

- **🔀 Route by Type** — added `image` and `audio` rules (now: text / postback / image / audio / fallback `other`).
- **Image branch:** **⬇️ Download Image** (`httpRequest` v4.4, `responseFormat: file` → binary `data`) → **🖼️ Analyze Image** (`openAi` v2.3, `resource: image / analyze`, `inputType: binary`, model = `⚙️ Settings.visionModel`, `simplify`) → **🖼️ Image→Input** (normalises to `ai_text`).
- **Voice branch:** **⬇️ Download Audio** → **🎙️ Transcribe Voice** (`openAi` v2.3, `resource: audio / transcribe`, whisper-1, auto-detects language) → **🎙️ Voice→Input** (`ai_text`).
- **💬 Text→Input** — text/postback normalised to the same `ai_text` field.
- **🧥 Build AI Input** (`noOp`) — single convergence point for all four branches (mutually exclusive, so no Merge/combineAll trap). The agent now reads `$('🧥 Build AI Input').item.json.ai_text`.
- **Graceful degradation:** every media node uses `onError: continueRegularOutput` + `retryOnFail` ×2. If a short-lived Meta CDN link expires or transcription fails, the flow still reaches the agent with a "couldn't read it — ask them to resend" instruction, so the customer always gets a reply.
- Agent system prompt gained a **MEDIA** clause; `passthroughBinaryImages` already on.

**Design notes**
- Messenger attachment URLs are pre-signed CDN links — downloaded **immediately** in the same execution, **no Page token** needed for the download (validator's "URL missing http://" warning is a false positive; the URL is dynamic + https at runtime).
- The three `*→Input` Set nodes are the *legitimate* Set exception: per-branch shape normalisation before a convergence node (not single-consumer mapping).
- Validated → **0 errors**. New warnings (download URL protocol, "long linear chain") are confirmed false positives / optional refactor.

**⚠️ Additional by-hand step for P2**
- Select your **OpenAI credential** on the two new nodes: **🖼️ Analyze Image** and **🎙️ Transcribe Voice** (same key as the Brain/Fixer).
- No new Meta setting needed — the `messages` webhook subscription already delivers image & audio attachments.
- Test: send the Page an **image** (expect a reply about its contents) and a **voice note** (expect a reply to the transcribed words), in any language.

### Phase 1 — Core reply ✅ (validated, 0 errors)

**Added** `v1.0.0/01-messenger-main.json` (16 functional nodes + 5 sticky-note groups):

- **⚡ Messenger Webhook** (`webhook` v2.1) — one endpoint, GET+POST (`multipleMethods`), `responseMode: responseNode`, path `fb-messenger`.
- **⚙️ Settings** (`set` v3.4) — the single editable config node (business info, tone, model names, `graphVersion: v25.0`, `verifyToken`, `pauseMinutes`, `handoffKeywords`, toggles). Read everywhere via `$('⚙️ Settings')`.
- **🔀 Route Request** (`switch` v3.4) — `verifyOk` → return `hub.challenge` (200); `verifyBad` → **403**; fallback `event` → ack.
- **📨 Respond · 200 OK** — returns `EVENT_RECEIVED` **before** any AI runs (prevents Meta's re-trigger loop).
- **🧩 Parse Event** (`code` v2) — defensive parse with optional chaining on every path; classifies `text/image/audio/postback/echo/ignore`; extracts PSID (reversed correctly for echoes).
- **🔀 Route by Type** (`switch` v3.4) — `text` + `postback` → AI; everything else → Skip (fleshed out in P2/P4).
- **🤖 Concierge Agent** (`agent` v3.1) — multilingual persona (replies in the customer's language + script), `hasOutputParser`, `maxIterations: 10`, `passthroughBinaryImages` (ready for P2 vision).
  - **🧠 OpenAI Brain** (`lmChatOpenAi` v1.3) — model read from `⚙️ Settings.chatModel`.
  - **💾 Conversation Memory** (`memoryBufferWindow` v1.4) — `sessionKey` = PSID, `contextWindowLength: 12`.
  - **📐 Output Schema** (`outputParserStructured` v1.3, `autoFix: true`) — full-lifecycle JSON (`reply, language, intent, is_lead, lead_*, needs_human, confidence`); shape is stable across all phases.
  - **🩹 Schema Fixer** (`lmChatOpenAi` v1.3) — wired to the parser's `ai_languageModel` for autoFix.
- **⌨️ Send Typing…** (`httpRequest` v4.4) — `typing_on`, `onError: continueRegularOutput` (cosmetic, never blocks a reply).
- **💬 Send Reply** (`httpRequest` v4.4) — `POST /{graphVersion}/me/messages`, body `{recipient:{id}, messaging_type:'RESPONSE', message:{text}}`, reply truncated to 2000 chars, `retryOnFail` ×3, `alwaysOutputData` (captures Graph errors).

**Design decisions**
- Send via **HTTP Request + Query-Auth credential** (not the Facebook Graph API node) so the Page token stays in a credential **and** the Graph version comes from one `⚙️ Settings` field.
- Secrets via credentials only; `verifyToken` (non-secret handshake string) lives in `⚙️ Settings`.
- Validated with `validate_workflow` → **0 errors**. Remaining warnings are confirmed false positives (AI sub-nodes "unreachable" via `ai_*`; Switch `main[1]`; expression-based system message not detected by the validator) + optional LM error-handling suggestions.

**⚠️ What you must do by hand before P1 runs** (n8n-mcp is not connected to your instance, so import is manual — this *is* the "deploy to a copy" rule):

1. **Import** `v1.0.0/01-messenger-main.json` → it lands **inactive**.
2. **OpenAI credential:** Credentials → New → *OpenAI* → paste API key → select it on **🧠 OpenAI Brain** and **🩹 Schema Fixer**.
3. **Page-token credential:** Credentials → New → *Query Auth* → Name = `access_token`, Value = your **Page Access Token** → select it on **⌨️ Send Typing…** and **💬 Send Reply**.
4. **⚙️ Settings:** set `businessName`, `businessInfo`, `tone`; set `verifyToken` to a long random string; optionally change `chatModel`.
5. **Activate** the workflow → copy the **production** URL `https://<your-n8n>/webhook/fb-messenger`.
6. **Meta App** → Messenger → Webhooks: Callback URL = that URL, Verify Token = the **same** `verifyToken`, subscribe field **`messages`** (+ `messaging_postbacks`); connect your Page; generate the Page token and put it in the credential from step 3.
7. **Dev-mode reality:** before App Review only **Admin/Developer/Tester** accounts can message the Page. Add yourself as a Tester.
8. **Test:** message the Page from a Tester account → expect a same-language reply. Read **Executions** to inspect.

> Test vs prod webhook: the `/webhook-test/...` URL only listens while you click *Listen for test event*. Use the **`/webhook/...`** (production) URL in Meta, and only after the workflow is **Active**.
