# START HERE — Configure & Test the WhatsApp AI Agent (beginner, click-by-click)

> **STOP — historical setup guide.** As of 2026-08-23 the only
> customer-facing Golden is `2pCu0eK2LPUGQngX`, with saved/published version
> `70136b15-813b-4ab5-8a57-dfa714eb42a3`. The five-workflow publish table and
> activation sequence below do not describe the current runtime. Do not follow
> them for remediation or release. Current authority is
> `../../tasks/WHATSAPP-MASTER-READONLY-AUDIT-LEDGER.md`.

> **Status when this was written (2026-07-24, verified live against `vibeacademy-cloud`):**
> HISTORICAL header (2026-07-24). Reality as of 2026-07-28: all 5 workflows PUBLISHED, config
> cache populated, credentials created, Meta connected, first successful sends delivered
> 2026-07-26. See the update box below and `NEXT-STEPS-2026-07-25.md`.
> This file replaces `v1.0.0/SETUP-GUIDE.md` (that one was written for Phase 1 and now points
> at nodes that moved into another workflow during Phase 2).
>
> **Golden rule while doing this:** close every n8n editor browser tab when you are not
> actively in it. A stale open tab silently saves an old copy over new changes
> (`tasks/lessons.md`, 2026-07-19).

---

## ⚠️ UPDATE 2026-07-25 — read this before using the steps below

Steps 1–6 were **completed** by the owner on 2026-07-25. Meta is connected, all five workflows
are published, and the config cache is populated. The gateway then failed for three days on a
single bug (`access to env vars denied`), now fixed.

- **Step 7 has been rewritten** — the original version was harmful. See it below.
- **Do the remaining work from `NEXT-STEPS-2026-07-25.md`**, not from Steps 1–6 here.
- Full incident analysis: `tasks/lessons-2026-07-25-signature-gate-incident.md`.
- Pre-fix rollback copies of all 5 workflows: `live-backup-2026-07-25/`.

---

## What exists right now

| Workflow | ID | What it does | Publish? |
|---|---|---|---|
| WA-04 · Config Sync | `9nj2rDvOxQkRP0IO` | Every minute: Google Sheet → n8n cache. **Publish 1st** | yes |
| SUB-1 · WA: Send message (paced) | `UauPWBGKfCHRD2SH` | The only door for outbound messages (typing, delay, retry, daily cap) | yes |
| WA-01 · Gateway + Brain | `xMlUjN9d6G1YGAuj` | Receives everything from Meta, gates, buffers, AI replies | **publish last** |
| WA-03 · Error Handler | `Mpjm0J2RnXZV1azn` | Any crash → `wa_errors` table + WhatsApp alert to you | yes |
| WA-05 · Maintenance | `SFTYrhPr2xQKvFuf` | Hourly cleanup of the tables | yes |

5 Data Tables already exist: `wa_config_cache`, `wa_dedupe`, `wa_buffer`, `wa_state`, `wa_errors`.
Credentials that already exist and are already wired: **Google Sheets account**, **OpenAI account 156**.

---

## The 3 gaps found on 2026-07-24 (fix these or the test cannot pass)

> ✅ **ALL THREE GAPS BELOW WERE CLOSED (2026-07-25/26).** The HMAC credential exists and works;
> the WhatsApp Token credential exists on the right 3 nodes; sheetId is filled. Kept for history —
> do not act on them. Note gap 3's diagnosis was incomplete: the real logging blocker was empty
> `columns.schema`, fixed 2026-07-25.

1. **The signature check has no secret.** In this n8n version the Crypto node takes its HMAC
   secret from a **Crypto credential** (field: *Hmac Secret*), not from a node field or from an
   env var. `🔐 HMAC (App Secret)` in WA-01 has **no credential selected**, so it cannot compute
   a valid signature. `validate_workflow` reports this as fine — it cannot see missing
   credentials. → Handled in **Step 7** (we deliberately leave signature checking OFF until the
   bot is proven working, then switch it on as one isolated change).
2. **The `WhatsApp Token` credential does not exist**, and it must be selected on **3 nodes**
   (2 in SUB-1, 1 in WA-03) — *not* on WA-01 as the old guide says. → **Step 3**.
3. **`sheetId` must be filled in the Config tab.** The old guide's list of 5 values is missing it.
   Without it, the bot still replies but writes nothing to Conversations_Log / Leads. → **Step 2**.

---

# STEP 1 — Meta account, app, and free test number (≈25 min)

1. Log in to **facebook.com** with a normal personal Facebook account.
2. Go to **developers.facebook.com** → **Get Started** (top right) → **Next** → verify your phone
   (SMS code) and email → pick any occupation. You are now a Meta developer.
3. **Create App** → app name (e.g. `MyBusiness WhatsApp Bot`) + contact email.
4. Use-case screen → **"Connect with customers through WhatsApp"** → **Next**.
   *(Older layout: choose **Other → Business**, then add the **WhatsApp** product afterwards.)*
5. Business portfolio → **Create a new business portfolio**. Meta creates your WhatsApp Business
   Account (WABA) automatically. → **Create app**.
6. **Start using the API** → you land on **WhatsApp → API Setup**. Keep this tab open.
7. Copy these two values into a notepad — you need them in Step 2:
   - **Phone number ID** (under the test number)
   - **WhatsApp Business Account ID**
8. Under **Send and receive messages → To**, click **Manage phone number list** → add **your own
   WhatsApp number** → type in the code WhatsApp sends you. (Add a 2nd phone too if you have one.)
9. Click **Generate access token** (top). This token lasts ~24 hours — fine for today.
   **Copy it to the notepad.** Step 8 replaces it with a permanent one.
10. Still on that page, click **Send message**. The `hello_world` template must arrive on your
    phone. **Do not continue until this works** — it proves Meta's side is healthy.

---

# STEP 2 — Build your Google Sheet control panel (≈15 min)

The sheet is where you control the whole bot. n8n reads it; you never edit n8n.

1. sheets.google.com → **Blank spreadsheet** → name it `WhatsApp AI Agent`.
   ⚠️ Use the **same Google account** that owns the existing "Google Sheets account" credential in
   n8n (the one the Messenger bot uses). Then no sharing is needed.
2. For each `.csv` in `v1.0.0/sheets-template/`: **File → Import → Upload** → the file →
   Import location: **Insert new sheet(s)** → Import data.
3. Rename each new tab to exactly the file name without `.csv`:
   `Config`, `Quick_Replies`, `Knowledge`, `Products`, `Customers`, `Leads`, `Followups`,
   `OptOuts`, `Conversations_Log`, `Analytics_Log`, `Daily_Analytics`. Case matters.
4. Delete the empty `Sheet1`.
5. Copy the **spreadsheet ID** from the URL — the long code between `/d/` and `/edit`.
6. In the **Config** tab, fill these rows (column `value`):

| key | what to put | why |
|---|---|---|
| `verifyToken` | a long random string you invent (40+ characters, no spaces) | Meta and n8n must both hold the identical string |
| `phoneNumberId` | from Step 1.7 | which number sends |
| `wabaId` | from Step 1.7 | your WhatsApp account |
| `sheetId` | **this spreadsheet's own ID** (Step 2.5) | so the bot can write logs + leads |
| `businessName` | your business name | the AI states it |
| `adminWaId` | your WhatsApp number, digits only, e.g. `8801712345678` | admin alerts + `#` commands |
| `businessInfo` | **replace the "NOT CONFIGURED" text** with what you sell: products, prices, delivery areas, hours, payment methods, policies | this is the AI's entire knowledge — leave it and the bot will correctly say it doesn't know the business |

Leave everything else as shipped. **Blank = safe default.** Do not rename columns and never put
a space inside a header cell (a header like `" wa_id"` silently breaks logging).

---

# STEP 3 — Create the WhatsApp token credential in n8n (≈5 min)

1. n8n → **Credentials** → **Add credential** → search **Header Auth** → Continue.
2. Name it exactly: `WhatsApp Token`
3. **Name** field: `Authorization`   ← this exact word, nothing else
4. **Value** field: `Bearer ` + your token from Step 1.9
   (the word `Bearer`, ONE space, then the token). → **Save**.

Now attach it to the **3** nodes that call Meta:

5. Open **SUB-1 · WA: Send message (paced)** → click node **`⌨️ Read + Typing`** → *Credential for
   Header Auth* → pick `WhatsApp Token`. → Do the same on node **`📤 Send`**. → **Save**.
6. Open **WA-03 · Error Handler** → node **`💬 Send WhatsApp Alert`** → same credential. → **Save**.
7. Close both tabs.

---

# STEP 4 — Point Config Sync at your sheet (≈5 min)

1. Open **WA-04 · Config Sync**.
2. In each of the three 📖 nodes — **Read Config Tab**, **Read Quick_Replies**, **Read Knowledge** —
   replace `REPLACE_WITH_YOUR_SHEET_ID` with your spreadsheet ID from Step 2.5.
   (In the Document field switch the selector to **By ID** and paste.)
3. **Save**, then click **Execute workflow** once (manual run). All nodes must go green.
4. Verify the cache actually filled: n8n left menu → **Data Tables** → `wa_config_cache` →
   you should see ~55 rows including `verifyToken` with your string. **If this table is empty,
   stop here** — nothing downstream can work.
5. Close the tab.

---

# STEP 5 — Publish, in this order (≈3 min)

This n8n uses draft/publish: the real webhook URL only exists after **Publish**.

1. Publish **WA-04 · Config Sync**
2. Publish **SUB-1 · WA: Send message (paced)**
3. Publish **WA-03 · Error Handler**
4. Publish **WA-05 · Maintenance**
5. Publish **WA-01 · Gateway + Brain** ← last

**If n8n refuses to publish**, it shows a red toast naming a node. That name IS the answer —
n8n blocks publishing when *any* node is missing a credential or a required value, even on a
branch that would never run. Send me the node name and I'll fix it. Most likely candidates:
`🔐 HMAC (App Secret)` (Step 7 explains), or the Google Sheets logging nodes if `sheetId` is blank.

---

# STEP 6 — Connect Meta to n8n and run the first test (≈10 min)

1. Meta App Dashboard → **WhatsApp → Configuration**
   *(newer layout: **Use cases → Customize → Configuration**)*.
2. Webhook box → **Edit**:
   - **Callback URL:** `https://vibeacademy.cloud/webhook/whatsapp-inbound`
   - **Verify token:** the exact `verifyToken` string from your Config tab
   → **Verify and save** → must turn green ✅
   *If it fails: is WA-01 published? did WA-04 run and fill the cache? any stray space in the token?*
3. Click **Manage** next to Webhook fields → **Subscribe** to:
   `messages` (required), plus `message_template_status_update`,
   `message_template_quality_update`, `phone_number_quality_update`, `account_update`,
   `account_alerts`, `smb_message_echoes` (free, used by later phases).

### THE TEST — do these in order and note what happens

| # | Do this | Expected |
|---|---|---|
| 6.1 | From your phone, send `hi` to the Meta **test number** | Blue ticks, then a greeting from the Quick_Replies tab within a few seconds. **No OpenAI call** in the execution |
| 6.2 | Send a real question, e.g. *"what do you sell?"* | Typing… then an AI answer built only from your `businessInfo`/Knowledge |
| 6.3 | Send 3 short messages fast (`i want`, `a red shirt`, `size L`) | **ONE** reply that answers all three (the 8-second buffer working) |
| 6.4 | Ask a follow-up that depends on the previous message | The reply shows it remembers (memory keyed to your number) |
| 6.5 | In Config set `botOn` = `false`, wait 60s, message again | No reply at all. Set back to `true` → replies return |
| 6.6 | From your **admin** number send `#status` | The bot replies with its status |
| 6.7 | Send `STOP` | Opt-out confirmation, then silence. Send `START` to come back |
| 6.8 | Open the Google Sheet | New rows in `Conversations_Log` |

**After the test, send me:** which of 6.1–6.8 worked, the exact reply text you got, and — for
anything that failed — a screenshot of n8n → **Executions** → newest → the red/stopped node.

⚠️ Judge success by **what arrives on your phone**, not by the execution being green. Almost
every node is set to "continue on error" on purpose, so a broken bot still shows green.
If you ever see *"Sorry, I had a small hiccup"* — that is the AI producing nothing. Treat it as
a P1 alarm and tell me.

---

# STEP 7 — Signature security — ⚠️ REWRITTEN 2026-07-25

> **The original Step 7 was WRONG and would have broken your bot.** It told you to set an
> environment variable `WA_APP_SECRET`. Do **not** do that. Two reasons:
>
> 1. **`$env` does not work on this instance at all.** Since **n8n 2.0** the setting
>    `N8N_BLOCK_ENV_ACCESS_IN_NODE` defaults to `true`, so any expression reading `$env`
>    **throws** `access to env vars denied`. This is exactly what killed the gateway for 3 days.
> 2. **The secret was never read from the env var anyway** — it comes from the Crypto
>    credential. Setting the env var would have switched enforcement ON while the comparison
>    read a different source.
>
> `$vars` is also unavailable (Variables are Enterprise-only on self-hosted).
> **Never put `$env` or `$vars` in any expression in this project.**

**Signature checking is already ON and already correct** — verified 2026-07-25 against a real
Meta message: the computed HMAC matched Meta's `x-hub-signature-256` header byte for byte.

How it behaves now:

| Situation | Lane | Result |
|---|---|---|
| Real Meta message, signature matches | `verified` | processed normally |
| No signature header at all (your own curl/manual test) | `unverified` | processed |
| Signature header present but wrong (forgery, or wrong App Secret) | fallback | **401, dropped** |

**Kill switch, if signature checking ever locks you out:** n8n → Credentials →
`WhatsApp App Secret` → **clear the Hmac Secret field** → Save. The HMAC node then fails soft
and every message takes the `unverified` lane. No workflow edit, no republish. Put the secret
back to re-enable.

---

# STEP 8 — Permanent token (do within 24 hours)

The Step 1.9 token expires and the bot goes silent with a `190` error.

1. **business.facebook.com → Business Settings → Users → System users** → **Add** →
   name `n8n-bot` → role **Admin** → create.
2. **Assign Assets → Apps** → your app → enable **Manage app** → Save.
3. **Generate new token** → your app → **Expiration: Never** → tick exactly:
   `whatsapp_business_messaging`, `whatsapp_business_management`, `business_management`
   → Generate → **copy it now** (shown once).
4. n8n → Credentials → `WhatsApp Token` → replace Value with `Bearer <new token>` → Save.
   Nothing else changes; no republish needed.

---

## Troubleshooting

| Symptom | Most likely cause | Fix |
|---|---|---|
| Meta: "callback URL couldn't be validated" | WA-01 not published, or cache empty, or token mismatch | Steps 4.4, 5.5, 6.2 |
| n8n refuses to publish, names a node | that node lacks a credential or a required value | send me the node name |
| No reply, execution green, ends at `⏭️ Skip` | `botOn=false`, opted out, or paused | Config tab / send `START` |
| Execution shows 401 or error `190` on Send | token expired or missing `Bearer ` prefix | Step 8 / Step 3.4 |
| Error `(#131030)` on Send | your phone isn't in Meta's test-recipient list | Step 1.8 |
| Bot says it doesn't know the business | `businessInfo` still says NOT CONFIGURED | Step 2.6 — this is correct behaviour, not a bug |
| AI errors mentioning the model name | your OpenAI account has no access to `gpt-5.4-mini` | change `chatModel` in the Config tab, wait 60s |
| Everything worked, then died after ~24h | temporary token expired | Step 8 |

## What happens after this

Once Steps 1–7 pass, the next build phase is **Phase 3 — Media**: voice notes transcribed,
photos understood, product images sent. It only adds branches; everything you proved keeps working.
