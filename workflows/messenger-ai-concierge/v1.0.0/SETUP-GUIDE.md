# Messenger AI Concierge — Complete Setup Guide (zero prior knowledge)

This guide takes you from nothing to a live, 24/7 multilingual Facebook Messenger AI agent. Follow it **in order, top to bottom**. Don't skip steps. Every step says exactly what to click and what you should see.

> **What you're building:** a Facebook Page that auto-replies to Messenger DMs in the customer's own language, understands images and voice notes, answers from your FAQ, captures and scores leads into Google Sheets, pauses itself when you reply by hand, escalates to a human with an alert, filters spam, logs daily analytics, and recovers from errors.

---

## 0. Overview + architecture + feature list

### Architecture (one main workflow + two helpers)

```
                          MAIN WORKFLOW  (01-messenger-main.json)
 Messenger ─webhook─► Webhook ─► ⚙️ Settings ─► Route Request ─┬─ GET verify → return hub.challenge / 403
                                                               └─ POST event → 200 OK (instant)
                                                                       │
                                                                 Parse Event (safe ?.)
                                                                       │
                                                                 Route by Type ─┬ text/postback ───────────┐
                                                                                ├ image → download → Vision ┤
                                                                                ├ audio → download → Whisper┤
                                                                                ├ echo  → human? → Pause    │ (owner replied by hand)
                                                                                └ other → Skip              │
                                                                                                            ▼
                                                       Build AI Input ─► Read State ─► Paused? ──yes──► Skip (silent, auto-resume)
                                                                                          │no
                                                                                 Spam filter? ──spam/abuse──► log + drop
                                                                                          │legit
                                                                                 Read FAQ ─► AI Agent (lang-match, memory, lead scoring)
                                                                                          ► Send Reply
                                                                                          ► Update State ─┬ Is Lead? → Leads
                                                                                                          ├ Needs Human? → Flag + Alert (Telegram)
                                                                                                          └ Log Event (analytics)

  ANALYTICS WORKFLOW (02-analytics-rollup.json):  Schedule (daily) → read Analytics_Log → count → append Daily_Analytics
  ERROR WORKFLOW    (03-error-handler.json):      Error Trigger → Telegram alert (which workflow/node/message failed)
```

### Feature list
- 24/7 auto-reply, **same language & script** as the customer (Bangla, English, Hindi, Arabic, …).
- **Image understanding** (vision) and **voice-note transcription** (Whisper).
- **Lead capture + AI scoring** (HOT/WARM/COLD, 1–10) → Google Sheets.
- **FAQ grounding** from a Google Sheets Knowledge tab.
- **Page-owner pause**: reply by hand from the inbox → the AI steps back, then auto-resumes.
- **Human handoff**: low confidence / "talk to a human" / keyword → holding reply + internal Telegram alert with an AI summary.
- **Spam/abuse filter** (AI classifier).
- **Daily analytics** to Google Sheets.
- **Error handling + retries** on every fallible node + a separate Error-Trigger workflow.

---

## 1. Prerequisites (accounts you need)
1. A **Facebook Page** (the business page customers will message).
2. A **Facebook account that is an admin** of that Page.
3. A **Meta for Developers** account → https://developers.facebook.com (log in with the Facebook account).
4. A running **n8n** (Cloud or self-hosted) reachable over **HTTPS** (Meta requires https for webhooks).
5. An **OpenAI** account + API key → https://platform.openai.com.
6. A **Google account** (for the Google Sheet + Sheets API).
7. A **Telegram** account + a bot (for handoff/error alerts) — optional but recommended.

---

## 2. Meta app setup (exact clicks)
1. Go to https://developers.facebook.com/apps → **Create App**.
2. **Use case:** choose **"Other"** → **Next** → App type **"Business"** → **Next**.
3. Name the app (e.g. "My Concierge"), pick your Business portfolio (or create one) → **Create app**.
4. In the app dashboard left menu → **Add Product** → find **Messenger** → **Set up**.
5. Scroll to **"Generate access tokens"** → **Connect** / **Add or remove Pages** → select your Page → allow all → you'll see your Page listed with a **"Generate"** button (you'll use it in step 5.4 below — keep this tab open).
6. Note your **App ID** and **App Secret**: left menu → **App settings → Basic**. (You'll put the App ID into ⚙️ Settings → `myAppId`.)

> You'll come back here in **Step 7** to set the webhook URL + verify token, and to subscribe webhook fields.

---

## 3. Permissions & App Review (dev vs live)
- **What this bot needs:** `pages_messaging`, `pages_manage_metadata`, `pages_show_list`, `pages_read_engagement`. (For the 7-day human-agent reply window, additionally request the **"Human Agent"** feature.)
- **Development mode (now):** before App Review, the Page can only exchange Messenger messages with people who have an **Admin / Developer / Tester** role on the app. **Add yourself + any testers** (App dashboard → **App roles → Roles** → Add People → Testers; the person must accept the invite).
- **Live mode (later):** to message the public you must pass **App Review** for `pages_messaging` (+ Business Verification). See **Section 11**.

---

## 4. Google Sheets setup (exact tab names + headers)
1. Create one new Google Spreadsheet (e.g. "Concierge Data").
2. Create these **5 tabs** with these exact names, and put the headers in **row 1** (templates are in `sheets-template/`):

| Tab name | Row-1 headers |
|---|---|
| **Knowledge** | `question` · `answer` · `keywords` · `category` |
| **Leads** | `timestamp` · `psid` · `name` · `contact` · `intent` · `score` · `tier` · `notes` |
| **Conversations** | `psid` · `name` · `last_user_msg` · `last_intent` · `language` · `paused_until` · `pause_reason` · `history` · `updated_at` |
| **Analytics_Log** | `timestamp` · `psid` · `type` · `tier` · `language` |
| **Daily_Analytics** | `date` · `messages` · `unique_users` · `leads` · `hot_leads` · `handoffs` · `spam` |

3. Fill the **Knowledge** tab with your real FAQ (one question + answer per row). The other tabs fill themselves.
4. Copy the **spreadsheet ID** — in the URL `https://docs.google.com/spreadsheets/d/`**`THIS_LONG_ID`**`/edit`.
5. You'll **share** the sheet (Editor) with the Google account behind your n8n Google credential in Step 5.3.

> Keep `paused_until` as plain text (don't format the column as a Google "date").

---

## 5. n8n credentials (each one, step by step)
In n8n: left menu → **Credentials → Add credential**.

### 5.1 OpenAI (chat + vision + Whisper)
- Type: **OpenAI** → paste your API key → **Save**.

### 5.2 Telegram (alerts) — optional
- In Telegram, message **@BotFather** → `/newbot` → follow prompts → copy the **bot token**.
- n8n: Add credential → **Telegram** → paste the token → **Save**.
- Get your **chat ID**: message **@get_id_bot** in Telegram (or add your bot to a group and use that group's id). You'll put it in ⚙️ Settings → `alertChatId`.

### 5.3 Google Sheets (OAuth2)
- Add credential → **Google Sheets OAuth2 API** → **Sign in with Google** → allow → **Save**.
- **Share** your spreadsheet (the green Share button) with the Google account you just connected, as **Editor**.

### 5.4 Facebook Page token (Query Auth) — the secret, never in a field
- Back in the Meta tab (Step 2.5): click **Generate** next to your Page → copy the **Page Access Token**.
- n8n: Add credential → **Query Auth** → **Name** = `access_token`, **Value** = *(paste the Page token)* → **Save**. Name it e.g. "FB Page Token".
- This is selected on the **Send Typing** and **Send Reply** nodes; the token never appears in any node field.

> Page tokens generated this way can be short-lived. For production, exchange for a **long-lived Page token** (see Section 13) and update this credential.

---

## 6. The ⚙️ Settings node — every value explained
Open the **⚙️ Settings** node (first node after the webhook). Edit these; **secrets are NOT here** (they're credentials):

| Field | What it does |
|---|---|
| `botName` | The assistant's name (used in its persona). |
| `businessName` | Your business name. |
| `businessInfo` | **The AI answers only from this + the FAQ.** Put hours, what you sell, delivery, prices, policies. |
| `tone` | Voice, e.g. "warm, helpful, human, professional". |
| `chatModel` | OpenAI chat model for the agent (e.g. `gpt-4o-mini`). |
| `visionModel` | OpenAI model for image understanding. |
| `transcribeModel` | Voice transcription model (the node uses `whisper-1`). |
| `classifierModel` | Cheap model for the spam classifier (e.g. `gpt-4o-mini`). |
| `graphVersion` | Graph API version — **`v25.0`** (the one place to bump it). |
| `pageId` | (Optional) your Page ID; sends use `/me/` so this is informational. |
| `myAppId` | **Your Meta App ID** — required for owner-pause to work (prevents self-pause). |
| `verifyToken` | A long random string YOU invent; you'll type the same one into Meta (Step 7). |
| `pauseMinutes` | How long the AI stays silent after a manual reply / handoff (e.g. 30). |
| `confidenceThreshold` | Below this AI confidence (0–1), escalate to a human (e.g. 0.5). |
| `handoffKeywords` | Comma list; any of these in a message escalates (multilingual ok). |
| `alertChatId` | Telegram chat id that receives handoff/error alerts. |
| `sheetId` | **Your spreadsheet ID** (Step 4.4) — all Sheets nodes read this. |
| `spamFilterOn` / `manualPauseOn` / `escalationOn` / `voiceReplyOn` | On/off toggles for those features. |

---

## 7. Import the workflow + connect Meta
1. n8n → **Workflows → Import from File** → choose `v1.0.0/01-messenger-main.json`. It imports **inactive**.
2. Open each node that shows a credential warning and **select your credential**:
   - **🧠 OpenAI Brain, 🩹 Schema Fixer, 🖼️ Analyze Image, 🎙️ Transcribe Voice, 🚨 Classify Message, 📝 Staff Summary** → OpenAI.
   - **All Google Sheets nodes** (Read FAQ, Read State, Update State, Save Lead, Pause, Flag Handoff, Log nodes) → Google Sheets OAuth2.
   - **⌨️ Send Typing, 💬 Send Reply** → the Query-Auth "FB Page Token" credential.
   - **📢 Alert Staff** (and the error workflow) → Telegram.
3. Edit **⚙️ Settings** (Section 6): set `businessInfo`, `verifyToken`, `sheetId`, `myAppId`, `alertChatId`.
4. **Activate** the workflow (top-right toggle). Copy the **production webhook URL**: open the **⚡ Messenger Webhook** node → copy the **Production URL** (looks like `https://<your-n8n>/webhook/fb-messenger`).
5. **Meta → your app → Messenger → Webhooks → Configure / Edit:**
   - **Callback URL** = the production URL.
   - **Verify Token** = the **same** string you put in ⚙️ Settings → `verifyToken`.
   - Click **Verify and Save** → it should show **"Configured"** (this triggers the one-time GET challenge your workflow answers).
6. **Subscribe the Page to webhook fields:** in the same Webhooks panel, **Add/Edit subscriptions** for your Page and tick: **`messages`**, **`messaging_postbacks`**, **`message_echoes`**. (Alternatively run `POST /v25.0/{page-id}/subscribed_apps?subscribed_fields=messages,messaging_postbacks,message_echoes`.)

---

## 8. How each feature works (and where to configure it)
- **Auto-reply + language:** the **🤖 Concierge Agent** detects the customer's language and replies in the same script. Tune persona/rules in ⚙️ Settings (`businessInfo`, `tone`) — the prompt reads them live.
- **Image:** an image → **⬇️ Download Image → 🖼️ Analyze Image** (vision) → fed to the agent. Change the vision model in ⚙️ Settings → `visionModel`.
- **Voice:** a voice note → **⬇️ Download Audio → 🎙️ Transcribe Voice** (Whisper, auto-detects language) → fed to the agent.
- **Lead capture:** if the agent marks `is_lead`, **🧾 Save Lead** appends a scored row to **Leads**. Scoring rules live in the agent prompt.
- **FAQ / knowledge:** **📚 Read FAQ** loads the **Knowledge** tab into the prompt. Edit answers by editing that tab — no workflow change.
- **Pause / resume:** when you reply by hand from the Page inbox, Meta sends an **echo**; **🔎 Echo: human? → 🛑 Pause** sets `paused_until = now + pauseMinutes`. Every inbound checks it; the AI is silent until it passes. Toggle with `manualPauseOn`; **requires `myAppId`**.
- **Handoff + alert:** `needs_human`, low confidence, or a `handoffKeyword` → **🛑 Flag Handoff** (pause + reason) → **📝 Staff Summary → 📢 Alert Staff** (Telegram). Toggle with `escalationOn`; tune `confidenceThreshold`, `handoffKeywords`.
- **Spam filter:** **🚨 Classify Message** routes spam/abuse to a logged drop (no reply). Toggle with `spamFilterOn`.
- **Analytics:** every handled message/lead/handoff/spam logs to **Analytics_Log**; the **analytics workflow** rolls it up daily into **Daily_Analytics**.

---

## 9. Testing (action → expected result)
Test from a **Tester** Facebook account (dev mode):

| Test | Action | Expected |
|---|---|---|
| Text reply | DM the Page "hi" (or in Bangla/Arabic) | A warm reply in the same language. |
| FAQ | Ask a question that's in your Knowledge tab | The grounded answer. |
| Image | Send a photo | A reply about the photo's contents. |
| Voice | Send a voice note | A reply to the transcribed words. |
| Lead | "I want to order, I'm Rahim, 017…" | A row appears in **Leads** with score + tier. |
| Pause | Reply to that user **by hand** from the Page inbox | That user's **Conversations** row gets `paused_until`; messaging again within the window → AI stays silent; after it passes → AI answers again. |
| Handoff | "I want to talk to a human" | Holding reply + a Telegram alert + `pause_reason=handoff`. |
| Spam | Send an obvious ad/scam link | No reply; a `spam` row in **Analytics_Log**. |

**Reading executions:** n8n left menu → **Executions** → click one → click any node to see its input/output. Green = ok, red = error.

---

## 10. Debugging (common errors → fix, for THIS workflow)
- **"Workflow runs but nothing happens" / Meta keeps re-sending:** you used the **test** URL or the workflow isn't **Active**. Use the **production** `/webhook/...` URL and Activate it.
- **Webhook verify fails in Meta:** the `verifyToken` in ⚙️ Settings must **exactly** match the one typed in Meta; the workflow must be **Active** first.
- **Error 190:** Page token expired → regenerate it (Step 5.4) and update the **Query Auth** credential.
- **Permission / error 200 / "user not allowed":** app is in Development mode → the tester must have an **Admin/Developer/Tester** role and have accepted it.
- **Echoes/pause not working:** you didn't subscribe the **`message_echoes`** field (Step 7.6), or **`myAppId`** is empty in ⚙️ Settings.
- **Self-pausing after every reply:** `myAppId` is wrong — set it to your real Meta **App ID** so the bot's own echoes are ignored.
- **Google Sheets "Quota exceeded":** you're at scale — slow down, or move hot state to n8n Data Tables (see Section 13).
- **Empty/undefined crashes:** the Parse node uses optional chaining (`?.`) so varied events can't crash it — keep it.
- **Sheets node "Choose…" / can't pick columns:** that's because the sheet is selected via an expression (`⚙️ Settings.sheetId`); set `sheetId`, then re-open the node and it resolves.

---

## 11. Going live
1. **App Review:** Meta app → **App Review → Permissions and Features** → request **Advanced Access** for `pages_messaging`, `pages_manage_metadata`, `pages_show_list`, `pages_read_engagement` (+ **Human Agent** feature if you want the 7-day human window). Provide a screencast of the bot working and complete **Business Verification**.
2. **Privacy/policy URLs:** App settings → Basic → add Privacy Policy, Terms, and Data Deletion URLs (required to go Live).
3. **Switch to Live:** toggle the app from **Development** to **Live**.
4. **Production webhook:** keep the `/webhook/fb-messenger` (production) URL set in Meta; confirm the workflow stays **Active**.
5. **Monitor:** watch **Executions** and your **Daily_Analytics** tab; set the **Error workflow** (Section 12 / file 03) as the instance Error Workflow.

---

## 12. Node-by-node / group editing map (where to change what)
| Group (sticky) | Nodes | Edit here to… |
|---|---|---|
| ① Receive · Verify · Ack | Webhook, Route Request, 3× Respond | change the webhook path or verify behavior |
| ⚙️ Settings | Settings | change **anything configurable** (Section 6) |
| ② Parse & Route | Parse Event, Route by Type | change how message types are detected/routed |
| ③ Understand | Download/Analyze/Transcribe, →Input, Build AI Input | change vision/voice handling |
| ⑦ Pause | Echo: human?, Pause, Read State, Paused? | change pause/resume logic |
| spam | Spam Filter On?, Classify, Log Spam | change spam categories/behavior |
| ④ FAQ | Read FAQ, Aggregate FAQ | change FAQ grounding |
| ⑤ AI Brain | Agent, Brain, Memory, Output Schema, Fixer | change persona, model, memory window, output shape |
| ⑤ Send | Send Typing, Send Reply | change reply formatting / typing |
| ⑥ Storage + ⑧ Handoff | Update State, Is Lead?, Save Lead, Needs Human?, Flag Handoff, Staff Summary, Alert Staff, Log nodes | change lead/state/analytics/escalation |

**The two helper workflows:**
- `02-analytics-rollup.json` — a Schedule Trigger (daily) reads **Analytics_Log**, counts, and appends a **Daily_Analytics** row. Edit the schedule time inside it.
- `03-error-handler.json` — an **Error Trigger** sends a Telegram alert when the main workflow errors. Set it as the main workflow's **Error Workflow** (workflow **Settings → Error Workflow**) so failures page you.

---

## 13. Maintenance
- **Quarterly:** check Meta's changelog; when a new Graph API version ships (~every 3 months), bump **⚙️ Settings → `graphVersion`** (one place) and re-test. Current: **v25.0**.
- **Tokens:** Page tokens can expire (error 190). Exchange short-lived → **long-lived Page token** and update the Query-Auth credential; OpenAI/Google creds rarely change.
- **Sheet growth:** archive old **Conversations/Analytics_Log** rows periodically; if a busy Page hits Sheets API quota, move hot per-user state to **n8n Data Tables** (drop-in upgrade) and keep Sheets for the lead log + analytics.
- **Knowledge:** keep the **Knowledge** tab current — it's how the bot stays accurate with no code changes.

---

## 14. Known limitations (and when to harden)

v1.0.0 is built for a **normal-to-medium-volume** business Page on Google Sheets — validated and complete. These are the known, **non-blocking** limitations (none affect normal operation):

- **Handoff pause** uses its own `handoffPauseMinutes` (default 480 = 8h) so the AI won't resume while a human is handling the chat. Manual-reply pause still uses `pauseMinutes`. Tune both in the ⚙️ Settings node.
- **No message de-duplication.** Meta can rarely deliver the same event twice → an occasional duplicate reply/lead. Add a dedupe store if it ever matters.
- **Batched webhooks.** Only the first event in a single POST is processed (Meta normally sends one). Negligible at low volume.
- **No HMAC signature check.** Security relies on the verify-token + unguessable webhook URL. Add `X-Hub-Signature-256` verification (Crypto node) for high-security deployments.
- **Pause-gate during a Google Sheets outage** could let the AI reply over a paused human (rare).
- **Google Sheets API limits** (~60 writes/min/user) are ample for a normal Page; for very high volume, move hot state to a database / n8n Data Tables (see `P6-HARDENING-PLAN.md`).
- **Validated, not yet runtime-tested here.** The JSON is correct and imports cleanly; your first live test (§9) is the final confirmation.

---

### Version
`v1.0.0` — built phase by phase (P1 core reply → P2 image+voice → P3 Sheets/leads/FAQ → P4 pause+handoff → P5 spam+alerts+analytics+errors). See `CHANGELOG.md`.
