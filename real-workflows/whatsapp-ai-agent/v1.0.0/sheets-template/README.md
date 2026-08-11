# Google Sheet Template — WhatsApp AI Agent (v1.0.0)

One Google Spreadsheet = the merchant's complete control panel. **Nothing is hardcoded in
n8n** — every text, prompt, toggle, timer and model name lives in the `Config` tab and can
be changed without touching n8n. Changes take effect within ~1 minute (the Config Sync
workflow caches the sheet into n8n Data Tables so heavy chat traffic never hits Google's
API limits).

## How to create the spreadsheet (5 minutes)

1. Go to sheets.google.com → **Blank spreadsheet**. Name it `WhatsApp AI Agent`.
2. For EACH `.csv` file in this folder: **File → Import → Upload** → choose the file →
   Import location: **Insert new sheet(s)** → Import data.
3. Rename each imported sheet tab to exactly the CSV filename without `.csv`
   (e.g. `Config`, `Quick_Replies`, `Knowledge` …). Tab names are case-sensitive.
4. Delete the default empty `Sheet1`.
5. Copy the spreadsheet ID from the URL — the long code between `/d/` and `/edit` — you
   will paste it into n8n once during setup.

⚠️ **Do not rename columns and do not add spaces inside header cells.** A header like
`" wa_id"` (leading space) silently breaks logging — this exact bug cost us hours on the
Messenger build.

## The tabs

| Tab | Who edits it | What it does |
|---|---|---|
| **Config** | YOU | Every setting, text and prompt. The whole system is driven from here. Blank value = safe built-in default. |
| **Quick_Replies** | YOU | Greetings/common phrases answered instantly WITHOUT the AI (zero token cost). `trigger_phrases` are separated by `|`. `match_type` = `exact` (message equals the phrase after cleanup) or `contains`. `{businessName}` and `{botName}` get substituted automatically. |
| **Knowledge** | YOU | Your FAQ. The AI answers from this + `businessInfo` + Products, and refuses to invent anything else. |
| **Products** | YOU | Phase-3 catalog candidate. `image_urls` are separated by `|`; the first trusted image is sent after deterministic ID/stock checks. Keep the inactive `__SYNC_OK__` row. Set a real product `active=true` only after its ID, stock, currency, and HTTPS JPEG/PNG URLs are correct. Production does not use this until Phase-3 cutover. |
| **Customers** | YOU + system | One row per customer. YOU may edit: `ai_enabled` (false = AI never replies to this person), `notes`, `tags`. The system writes: `last_seen`, `paused_until`, `pause_reason`, `opt_out`. **[NOT YET WIRED — per-customer state currently lives in the `wa_state` Data Table; this tab is not written until Phase 4.]** |
| **Leads** | system | Captured leads (name/contact/intent/score). Read-only for you. |
| **Followups** | system (YOU may add rows) | Scheduled follow-up queue. Status: `pending → sent / failed / cancelled`. **[NOT YET WIRED — Phase 5.]** |
| **OptOuts** | system | Everyone who said STOP. Never messaged again. Legal record — do not delete rows. **[NOT YET WIRED — opt-outs are currently recorded in the `wa_state` Data Table (`opt_out=true`), not in this tab. Do not treat this tab as the legal record yet.]** |
| **Conversations_Log** | system | Full message log (in + out) for audit and training. |
| **Analytics_Log** | system | One row per event (message/quick_reply/handoff/spam/error/skip). **[NOT YET WIRED.]** |
| **Daily_Analytics** | system | Daily rollup written by the analytics workflow. **[NOT YET WIRED — no analytics workflow exists yet.]** |

## Rules that keep you safe (do not fight these)

- `handoffPauseMinutes` stays **0** until `adminWaId` alerts are confirmed working —
  otherwise "waiting for a human" = customer gets silence and nobody is told.
- `followupsOn` stays **false** until your follow-up template is APPROVED in Meta.
- `optOutKeywords` handling happens BEFORE the AI and cannot be disabled — it is a
  WhatsApp policy requirement and the #1 ban protection.
- Setting a pause/timer config to `0` immediately releases any pauses already stored
  (live config vetoes stored state — by design).

## Products tab — beginner-safe rules

1. Never delete the `__SYNC_OK__` row and never set it active. It proves that an empty Products
   read is intentional, so a failed Google read cannot erase a valid cache.
2. Replace the sample rows or add your own. Use a stable ID such as `TSHIRT-RED-M`; IDs may use
   letters, numbers, dots, underscores, colons, and hyphens.
3. Use a three-letter currency such as `BDT`, a whole-number stock value, and one or more public
   `https://` image URLs separated by `|`.
4. The image itself must be JPEG or PNG and no larger than 5 MB. A URL ending in `.jpg` is not
   enough—the workflow checks the downloaded bytes.
5. Set `active=true` only when the row is ready. One invalid active row makes the whole Products
   sync stop safely; the previous valid cache remains.
