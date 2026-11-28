# Messenger AI Agent v2 — Setup & Daily Operations (beginner guide)

Updated 2026-10-23 (Phase 9: business hours, Orders tab, gpt-6.1-sol). Covers the **live** bot `FB Messenger · Customer Automation — v2.0.0` (`XdUtmM1YSfIRjoWW`).
The older `SETUP-AND-OPERATIONS.md` describes the retired v1.0.3 draft and is kept only for history.

Everything the bot says and does is controlled from the Google Sheet **Messenger AI Agent**. You never need to open n8n
for normal changes. Changes reach the bot within **5 minutes** (the config cache refreshes every 5 minutes).

---

## 1. What is running

| Item | Value |
|---|---|
| Live workflow | `XdUtmM1YSfIRjoWW` (active) |
| Meta callback URL | `https://vibeacademy.cloud/webhook/fb-messenger-v2` |
| Rollback workflow | `Y2PjUf1n7qsvk8VW` v1.0.1 on `fb-messenger-v1` (active, receives nothing) |
| Never activate | `ZSKPOlm1YpkAw9Sn` v1.0.3 (old draft, same path as v2) |
| Helpers (manual, inactive) | `FB-03 · Messenger Profile Setup` (`9zmhlC834adV9lHm`), `FB-04 · Messenger Sheet Doctor` (`l29loJ7VmSAXlFJJ`) |
| Facebook Page | `1126406087214015` |
| Graph API version | Config `messengerGraphApiVersion` = `v26.0` |

Background jobs inside the same workflow:
- every 5 min: reload the Sheet into the cache, then apply the **Customers tab** `ai_enabled` switches
- every 15 min: send due follow-ups (only inside Meta's 24-hour window)
- every hour: copy customer profiles into the **Customers** tab; check that Meta still delivers messages (re-subscribes the Page if Meta unsubscribed it)
- daily 00:10 Asia/Dhaka (workflow setting; Config `timezone` decides which day is counted): write **Daily_Analytics**, send you the report on Messenger, delete data older than `retentionDays`

---

## 2. One-time steps you still need to do (in order)

### 2a. Meta app must be Live (otherwise only you get answers)
In Development mode Meta delivers messages only from people who have a role on the app. So far only you have ever
written to the bot. Meta has no API to read this setting, so the bot cannot check it for you; the daily report warns
you while no other customer has written for 7 days.
1. Open <https://developers.facebook.com/apps> → choose your app (App ID `920700863915655`).
2. **App settings → Basic**: fill *Privacy Policy URL*, *User data deletion* (a URL or instructions page), *App icon*
   and *Category*, then **Save**. Meta refuses Live mode without them.
3. At the top of the dashboard switch **App Mode** from *Development* to **Live**.
4. **App Review → Permissions and Features** → `pages_messaging` must show **Advanced Access**. If it shows *Standard*,
   click *Request advanced access*. Meta asks for Business Verification and a short screen recording of the bot
   answering a message on your Page. Approval usually takes a few days.
5. Test from a friend's Facebook account (someone with **no** role on the app): send `hi` to the Page.
   They should get the instant greeting. (Meta's dashboard labels change from time to time; the names above are the
   current ones.)

### 2b. Stop the Google login from expiring every 7 days
If the Google OAuth app is still in *Testing*, Google cancels n8n's access every 7 days. Your credential already had
to be reconnected once (2026-10-09). When that happens the bot keeps working from cached settings for 24 hours and then
stops. The daily report now warns you when settings have not refreshed for 2 hours.
1. Open <https://console.cloud.google.com> → choose the project that owns n8n's Google OAuth client.
2. **APIs & Services → OAuth consent screen** (newer screens: **Google Auth Platform → Audience**).
3. *Publishing status: Testing* → click **Publish app** → **Confirm**. You do not need Google verification for your own
   use; Google may show an "unverified app" notice during sign-in, which is fine.
4. In n8n: **Credentials → Google Sheets account → Sign in with Google** again. This step matters: the old login was
   issued while the app was in Testing and would still expire.
5. Check: n8n → Executions of the bot → the next `Cache · Every 5 Minutes` run is green.

### 2c. Other one-time steps

1. **Products tab** — replace the sample rows with your real products. Put public `https://` picture links in
   `image_urls` (several links separated by `|`) and set `active` to `TRUE`. This turns on picture cards and photo sending.
2. **Meta Business Suite → Inbox → Automations** — turn **off** Instant Reply and Away Message. Their messages look
   like a human reply, so the bot would pause itself for that customer.
3. **Run `FB-03 · Messenger Profile Setup` once** (open it in n8n → *Execute workflow*). It adds the *Get Started*
   button, ice-breaker questions and the menu.
4. **Message your own Page once a day** (for example `#status`). Meta only lets the bot message you for 24 hours after you
   last wrote to it, so this keeps handoff alerts and the daily report reaching you.
5. **Clear the `verifyToken` value** in the Config tab. It is an old WhatsApp secret; Messenger does not use it.
6. Do the **re-test** in section 8. When everything passes, ask for execution saving to be switched to *errors only*
   (it is still *all* for testing, so customer messages are visible in n8n history).

---

## 3. The Google Sheet tabs

| Tab | Who writes it | What it is for |
|---|---|---|
| **Config** | you | every setting and every bot text (section 4) |
| **Quick_Replies** | you | instant answers without AI: `trigger_phrases` (separate with `\|`), `match_type` `exact` or `contains`, `reply_text`, `language` (`en`, `bn`, `banglish`, `hi`), `active` |
| **Knowledge** | you | FAQ: `question`, `answer`, `keywords`, `category`, `active` |
| **Products** | you | catalog: `id`, `name`, `price`, `currency`, `description`, `image_urls`, `stock`, `category`, `active` |
| **Customers** | bot every hour + you | one row per customer. **You** may edit `ai_enabled` (TRUE/FALSE). The bot fills `name`, `notes`, `tags`, `opt_out`, `last_seen`, `paused_until`, `pause_reason` |
| **Conversations_Log** | bot | every customer message (inbound) and bot reply (outbound) |
| **Leads** | bot | customers who shared a phone/email/address, with score and tier (COLD/WARM/HOT/ORDER) |
| **Analytics_Log** | bot | notable events: leads, orders, handoffs, opt-outs |
| **OptOuts** | bot | customers who sent STOP (and how) |
| **Followups** | bot | every follow-up sent or closed |
| **Orders** | bot + you | one row per order. **You** change `status` (dropdown: new / confirmed / shipped / delivered / cancelled) and `note_for_customer` (e.g. courier + tracking). The bot answers "where is my order?" from it within 5 minutes |
| **Daily_Analytics** | bot, 00:10 Dhaka | one row per day: messages in/out, customers, instant vs AI answers, leads, handoffs, spam, errors |

Do not rename tabs or header cells. You can add rows freely. Empty bot tabs fill as soon as the matching event happens.

---

## 4. Config tab — every switch

Values: `TRUE`/`FALSE` for switches, numbers for limits. Leave a text cell **blank** to use the built-in wording.

### Main switches
| Key | Meaning |
|---|---|
| `botOn` / `messengerOn` | master switches (both must be TRUE) |
| `mediaUnderstandingOn` | TRUE = AI reads photos and voice notes; FALSE = replies with the *unsupported* text |
| `productImagesOn` | TRUE = sends product photos when a customer asks for pictures |
| `suggestionChipsOn` | TRUE = tap-to-answer buttons under replies |
| `quickRepliesOn` | TRUE = use the Quick_Replies tab (free, instant) |
| `customerSheetControlOn` | TRUE = Customers tab `ai_enabled=FALSE` pauses the bot for that customer |
| `escalationOn` | TRUE = the AI may hand a customer to a human |
| `handoffOnLowConfidence` | TRUE = also hand over whenever the AI is unsure. FALSE (recommended): only when needed |
| `followupsOn`, `dailyReportOn`, `typingIndicatorOn`, `markReadOn`, `spamFilterOn`, `adminCommandsOn`, `pauseOnOwnerReply` | as named |

### Business and AI
`businessName`, `botName`, `businessInfo` (policies, delivery, payment — the AI's main facts), `brandTone`,
`extraInstructions`, `defaultLanguage`, `chatModel` (gpt-5.4-mini), `utilityModel`, `visionModel`,
`visionPrompt` (blank = automatic), `transcribeModel` (`gpt-4o-transcribe` = best Bangla), `transcribePrompt`
(optional brand words customers say), `confidenceThreshold`, `maxReplyChars`, `memoryWindow`.

### Business hours
`businessHoursOn` (TRUE), `businessHoursStart` (`10:00`), `businessHoursEnd` (`22:00`, `02:00` = past midnight),
`businessDaysOff` (e.g. `Fri` or `Fri,Sat`; blank = every day). Outside these hours a customer who asks for a human is
told when the team is back (`text_offHoursHandoff_*`, `{opens}` becomes e.g. "tomorrow at 10:00 AM"); the bot keeps
helping them and you still get the alert.

### AI models
`chatModel` = `gpt-6.1-sol` (best answers; about 1 BDT per AI reply), `utilityModel` = `gpt-6-luna` (backup if the main
model fails, and JSON repair), `visionModel` = `gpt-5.4-mini` (photos). Instant answers from the sheet cost nothing.
Tested 2026-10-23 on Banglish, Bangla, Hindi, order-status and "unknown fact" questions. Changing a model here takes
effect in 5 minutes.

### Timing and limits
`timezone` (e.g. `Asia/Dhaka`), `bufferSeconds` (wait for a burst of messages), `minReplyDelaySeconds` /
`maxReplyDelaySeconds` (human-like pacing), `handoffPauseMinutes`, `ownerPauseMinutes` (bot stays quiet after **you**
reply in Page Inbox), `followupDelayHours`, `maxFollowupsPerCustomer`, `quietHoursStart` / `quietHoursEnd` (no
follow-ups at night), `maxMsgsPerCustomerPerDay`, `globalDailySendCap`, `retentionDays` (default 90, 0 = keep forever, minimum 7).

### Keywords
`optOutKeywords`, `optInKeywords`, `handoffKeywords`, `adminCommandPrefix` (default `#`). Separate with `|` or `,`.

### Every bot text, per language
Rows named `text_<what>_<language>` with language `en` (English), `bn` (Bangla script), `banglish`, `hi` (Hindi):

| `<what>` | When it is used |
|---|---|
| `handoffAck` | connecting the customer to a human |
| `offHoursHandoff` | same, outside business hours; `{opens}` = when the team is back |
| `noOperator` | a human was asked for but none is set up |
| `fallback` | the AI failed or was not sure |
| `optOut` / `optIn` | after STOP / START |
| `unsupported` | media understanding is off, or an attachment cannot be read |
| `transcribeFail` | a voice note could not be understood |
| `productIntro` | above product picture cards |
| `inStock` / `outOfStock` | stock labels |
| `btnOrder` / `btnDetails` | buttons on product cards (max 20 characters) |
| `followup` | follow-up message; may contain `{name}` and `{product}` (blank = built-in) |

`chips_en`, `chips_bn`, `chips_banglish`, `chips_hi` — the default buttons, separated by `|` (max 13, max 20 characters
each). A button starting with 👤 always connects to a human.

The older single-language keys (`handoffAckText`, `agentFallbackText`, `optOutConfirmText`, `optInConfirmText`,
`transcribeFailText`, `unsupportedMediaText`) still work, but the `text_*` rows take priority.

Rows marked *WhatsApp only* in their description are ignored by Messenger and can stay.

**Missing a row?** Run `FB-04 · Messenger Sheet Doctor` (n8n → open it → *Execute workflow*). It only **adds** missing
rows and descriptions; it never changes your values. Running it again is safe.

---

## 5. Daily operations

**Pause the bot for one customer:** in **Customers**, set `ai_enabled` to `FALSE` (within 5 minutes). Set `TRUE` (or
clear it) to give the customer back to the bot. The Customers tab wins over `#resume`.

**When you reply yourself in Page Inbox**, the bot stays quiet for that customer for `ownerPauseMinutes`, then resumes
automatically. The Customers tab shows `paused_until` and `pause_reason` (updated hourly).

**Admin commands** (send from your own Messenger account to the Page; only `messengerAdminPsid` is obeyed):

| Command | Effect |
|---|---|
| `#status` | channel / config / Page / operator status |
| `#off`, then `#confirm off` | turn the Messenger bot off (two steps on purpose) |
| `#on` | turn it back on |
| `#pause <PSID>` / `#resume <PSID>` | pause / resume one customer |
| `#handoff <PSID> assign\|ack\|resolve\|resume` | manage a handoff case |

**Orders:** when a customer finishes an order (product, phone, address), the bot adds a row to **Orders** with an id
like `ORD-261023-7K2Q`, saves it, and sends you an alert with that id. Call the customer, then change `status` in the
tab. Put courier and tracking details in `note_for_customer`. When the customer asks "where is my order?" (any language), the bot
answers from that row. The same order is never registered twice while it is still open, and no "would you like to
buy?" follow-up is sent to someone who already ordered.

**Language:** the bot answers in the language and script of the customer's current message — English, Bangla,
Banglish or Hindi. Writing "reply in Bangla" or "English please" switches it.

**Voice notes and photos:** voice notes are transcribed with `transcribeModel` and answered in text. Photos are
described with `visionModel` and compared with your Products. Videos and files get a polite request to describe them in text.

**Product photos:** when a customer asks for pictures of a product (photo, picture, chobi, ছবি, फोटो), the bot sends that
product's `image_urls` right after its reply (1 photo, or up to 10 in one message).

---

## 6. Rules Meta enforces (so the Page stays safe)

- The bot only messages a customer **within 24 hours** of that customer's last message. Message tags were retired by Meta
  in 2026, so re-engaging customers after 24 hours is not possible; follow-ups stop at the window edge automatically.
- STOP / opt-out words are honoured immediately and logged in **OptOuts**.
- Per-customer and global daily caps, human-like pacing, typing indicator, seen marks.
- Meta policy actions on the Page (block/unblock) are logged as **CRITICAL** and shown in the daily report.
- If Meta silently unsubscribes the Page, the hourly watchdog re-subscribes it.

---

## 7. If something looks wrong

| Symptom | Check |
|---|---|
| Bot silent for everyone | Config `botOn`/`messengerOn` TRUE? `#status` reply? Meta callback still `…/fb-messenger-v2`? |
| Bot silent for one customer | Customers tab `ai_enabled`, `paused_until`, `pause_reason`; did you reply yourself recently? |
| Sheet change not applied | wait 5 minutes; the row key must be spelled exactly (case matters) |
| No product cards or photos | Products rows need `active=TRUE` and `https://` links in `image_urls`; `productImagesOn` TRUE |
| Daily report shows ⚠️ Google Sheets | do step 2b |
| Daily report shows ℹ️ no customer other than you | do step 2a (or simply no customers yet) |
| No daily report | you must have messaged the Page in the last 24 hours; `messengerAdminPsid` set |
| Errors | n8n → executions of `XdUtmM1YSfIRjoWW`; error rows in the `wa_errors` data table |

**Rollback (emergency):** in Meta's webhook settings, change the callback URL back to
`https://vibeacademy.cloud/webhook/fb-messenger-v1` (v1.0.1 is still active). Never activate v1.0.3.

---

## 8. Re-test checklist (from a customer account, not the admin account)

1. `hi` → instant greeting with buttons in the right language.
2. A Banglish question (`delivery charge koto?`) → Banglish answer; a Bangla-script question → Bangla answer; a Hindi question → Hindi answer.
3. Ask for a product by name, then `chobi den` → answer plus product photos (after the Products tab has real pictures).
4. `show products` → picture cards with **Order** / **Details** buttons.
5. Send a Bangla voice note → correct transcription and answer.
6. Send a product photo → the bot recognises it or offers the closest match.
7. Order flow: give product, phone and address → summary + an order alert to you; row in **Leads**.
8. `talk to a human` (or tap 👤) → handoff message to the customer and an alert to you.
9. Reply yourself in Page Inbox → the bot stays quiet for that customer until `ownerPauseMinutes` ends.
10. Customers tab `ai_enabled=FALSE` for the test customer → after ≤5 minutes the bot stops answering them; `TRUE` → it answers again.
11. `STOP` → confirmation, row in **OptOuts**; `START` → subscribed again.
12. Complete an order → a row appears in **Orders**; set it to `shipped` with a note → after 5 minutes ask "where is my order?" → the bot quotes the status and note.
13. Outside business hours ask for a human → the reply says when the team is back.
14. Next day after 00:10 → a **Daily_Analytics** row and a report message.

---

## 9. How changes are made (for the developer)

Never edit v2 by hand in the n8n editor. Each change is a small, tested transform in `scripts/v2/*.mjs`:
1. edit or add the transform plus its `test-*.mjs`
2. run all suites: `for t in scripts/v2/test-*.mjs; do node $t | tail -1; done`
3. `node scripts/v2/build.mjs` and `node audit/readiness-probes.mjs v2.0.0-build/FB-MESSENGER-CUSTOMER-AUTOMATION.json`
4. `python3 scripts/v2/push.py <backup-label>` (backs up the live workflow to `audit/backups/`, publishes, proves published == build)
5. `n8n_validate_workflow` (n8n-local MCP) — must show 0 errors

Sheet keys: add new ones to `NEW_CONFIG_KEYS` in `completion.mjs` and `NEW_ROWS` in `sheet-doctor.mjs`, then run FB-04.
