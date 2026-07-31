> # ⛔ SUPERSEDED — DO NOT FOLLOW THIS GUIDE
> This Phase-1 guide is preserved as history only. Several steps are now WRONG and one is
> HARMFUL: **Part D3 (setting `WA_APP_SECRET` on the server) must never be done** — `$env`
> is blocked on this instance and this exact instruction caused a 3-day outage (see
> `../../tasks/lessons-2026-07-25-signature-gate-incident.md`). The nodes named in Part D2
> no longer exist in WA-01. The Part-H expected reply text no longer exists.
> **Current guide: `../START-HERE.md` · Current status/runbook: `../NEXT-STEPS-2026-07-25.md`.**

# WhatsApp AI Agent — Complete Beginner Setup Guide (Phase 1)

> **Who this is for:** someone with ZERO WhatsApp API experience.
> **What you get at the end:** message your WhatsApp number → the bot instantly marks it
> read, shows "typing…", and replies. That proves the whole pipe works before we add the
> AI brain (Phase 2).
> **Verified current as of July 22, 2026** against Meta's live documentation. Meta
> sometimes shows slightly different screens to different accounts — where that happens,
> both versions are described.

---

## Part A — Create your Meta developer account (10 min, one-time)

1. You need a normal **personal Facebook account**. If you have one, log in at facebook.com.
2. Go to **developers.facebook.com** and click **Get Started** (top right).
3. Click **Next** to accept the terms.
4. Verify your **phone number** (SMS code) and your **email** (code) when asked.
5. Pick the occupation option closest to you (Developer is fine). You now land in the
   **App Dashboard**. Done — you are a Meta developer.

## Part B — Create the app + WhatsApp test number (15 min)

1. In the App Dashboard, click **Create App**.
2. Enter an **app name** (e.g. `MyBusiness WhatsApp Bot`) and your contact email.
3. On the use-case screen choose **"Connect with customers through WhatsApp"** → **Next**.
   - *If your account shows the older wizard instead (a list of app types), choose
     **Other → Business**, then add the **WhatsApp** product manually after creation.*
4. When asked for a **business portfolio**, choose **Create a new business portfolio**
   (unless you already have one). Meta will auto-create a **WhatsApp Business Account
   (WABA)** for you with it.
5. Click **Create app** (re-enter your Facebook password if asked).
6. Click **Start using the API** — you land on **WhatsApp → API Setup**. Keep this page
   open; it is your control panel while testing.
7. On API Setup you can see:
   - **Test number** ("From") — a free US number Meta gives you. You can message up to
     **5 verified phone numbers** with it, free, forever. Perfect for building.
   - **Phone number ID** — copy it somewhere (goes in the Google Sheet later).
   - **WhatsApp Business Account ID** — copy it too.
8. Add YOUR own WhatsApp number as a test recipient: under **Send and receive messages**,
   next to **To**, click **Manage phone number list** → add your number → WhatsApp on
   your phone receives a code → type the code in. (Do this for the owner's phone too.)
9. Click **Generate access token** at the top. This is a **temporary token (~24 hours)** —
   good enough for today's test. (Part F creates the permanent one.)
10. Test that Meta itself works: with From = test number and To = your number, click
    **Send message**. You should receive the `hello_world` template on your phone.
    **Do not continue until this works.**

## Part C — Create the Google Sheet control panel (10 min)

Follow `sheets-template/README.md` in this folder: import the 11 CSV files as tabs,
name each tab exactly (Config, Quick_Replies, Knowledge, Products, Customers, Leads,
Followups, OptOuts, Conversations_Log, Analytics_Log, Daily_Analytics), then fill these
Config values now:

| key | what to put |
|---|---|
| `verifyToken` | Invent a long random string, e.g. run `openssl rand -hex 24` in a terminal, or type 40 random characters. You will paste the SAME string into Meta in Part G. |
| `phoneNumberId` | From Part B step 7 |
| `wabaId` | From Part B step 7 |
| `businessName` | Your business name |
| `adminWaId` | Your personal WhatsApp number, digits only with country code, e.g. `8801712345678` |

Copy the **spreadsheet ID** from the sheet URL (the long code between `/d/` and `/edit`).

## Part D — Wire n8n (10 min)

**D1. Create the WhatsApp token credential**
1. n8n → **Credentials** (left menu) → **Add credential** → search **Header Auth**.
2. Name the credential `WhatsApp Token`.
3. **Name** field: exactly `Authorization`
4. **Value** field: `Bearer ` followed by your access token from Part B step 9
   (that's the word Bearer, one space, then the token). Save.
   - ⚠️ The word "Bearer" + space is required. The Messenger project once lost hours to
     a similar field-name detail — copy carefully.

**D2. Point the workflows at your sheet and credential**
1. Open workflow **WA-04 · Config Sync** → in EACH of the three 📖 nodes (Read Config
   Tab / Read Quick_Replies / Read Knowledge), replace `REPLACE_WITH_YOUR_SHEET_ID`
   with your spreadsheet ID from Part C. Save.
2. Open workflow **WA-01 · WhatsApp Gateway** → open **⌨️ Read + Typing** → under
   Credentials pick `WhatsApp Token` → do the same on **💬 Send Hello Reply**. Save.
   - ⚠️ Close these editor tabs when done — an open stale tab silently overwrites
     later API edits (this burned the Messenger project twice).

**D3. Set the App Secret on the server (recommended now, required before go-live)**
1. Meta App Dashboard → **App settings → Basic** → click **Show** next to **App secret** → copy.
2. On the server that runs n8n, add to the n8n service environment:
   `WA_APP_SECRET=<paste the app secret>` and restart n8n
   (docker compose: add under `environment:`, then `docker compose up -d`).
3. Until this is set, the gateway accepts events without signature checking (it marks
   them "unverified" so setup never bricks). Set it before real customers.

## Part E — First sync + publish (5 min)

1. Open **WA-04 · Config Sync** → click **Execute workflow** (manual run). Every node
   should go green. This copies your sheet into n8n's cache — including `verifyToken`,
   which the webhook needs BEFORE Meta verification can succeed.
2. **Publish** WA-04 (top-right). It now re-syncs every minute forever.
3. Open **WA-01 · WhatsApp Gateway** → **Publish** it.
   - Why publish before Meta verification? This n8n runs draft/publish: the production
     URL `https://vibeacademy.cloud/webhook/whatsapp-inbound` only exists AFTER
     publishing. Meta's verification will 404 otherwise (learned the hard way).

## Part F — Permanent token (15 min — do this once the test loop works)

The Part B token dies after ~24h. Production uses a **System User token that never expires**:

1. Go to **business.facebook.com → Settings (Business Settings) → Users → System users**.
2. Click **Add** → name: `n8n-bot` → role: **Admin** → create.
3. Select the system user → **Assign Assets** → **Apps** → pick your app → enable
   **Manage app** → Save.
4. Click **Generate new token** → choose your app → **Token expiration: Never** →
   tick exactly these three permissions:
   `whatsapp_business_messaging`, `whatsapp_business_management`, `business_management`
   → Generate → **copy the token now** (shown once).
5. n8n → Credentials → open `WhatsApp Token` → replace the Value with
   `Bearer <new permanent token>` → Save. Nothing else changes.

## Part G — Connect the webhook to Meta (5 min)

1. Meta App Dashboard → **WhatsApp → Configuration**.
   - *If you don't see it: **Use cases → Customize → Configuration** (newer layout).*
2. In the **Webhook** box click **Edit**:
   - **Callback URL:** `https://vibeacademy.cloud/webhook/whatsapp-inbound`
   - **Verify token:** the EXACT string you put in the Config sheet (`verifyToken`)
3. Click **Verify and save**. ✅ It should turn green.
   - If it fails: (a) is WA-01 Published? (b) did WA-04 run at least once after you set
     `verifyToken` in the sheet? (c) exact same token string, no extra spaces?
4. Click **Manage** next to Webhook fields and **Subscribe** to:
   - **`messages`** (required — everything customer-related)
   - `message_template_status_update`, `message_template_quality_update`,
     `phone_number_quality_update`, `account_update`, `account_alerts` (the anti-ban
     monitoring in Phase 7 uses these — subscribing now costs nothing)
   - `smb_message_echoes` (only matters if you later use coexistence — safe to enable)

## Part H — THE TEST (2 min)

1. From your phone (a verified test recipient), send any text to the **test number**.
2. Expected within ~2 seconds: your message gets **blue ticks**, shows **typing…**, then:
   > ✅ Mira is connected! You sent: <your text> — the AI brain arrives in Phase 2.
3. Also verify in n8n → **Executions**: newest execution green; open it and confirm the
   path ran Webhook → Raw→Text → HMAC → Signature Gate → Respond 200 → Load Config →
   Config + Parse → Route → New wamid? → Record → Bot On? → Read+Typing → Send → Touch State.
4. Send the SAME message again quickly — you get a second reply (normal: different
   wamid). But if Meta *redelivers* an event (network flake), the dedupe drops it — you
   can see dropped duplicates end at **🆔 New wamid?** with no output.
5. Flip `botOn` to `false` in the Config sheet, wait ~1 minute, message again →
   **no reply** (execution ends at ⏭️ Skip). Flip back to `true`. This proves the
   sheet controls the bot with no n8n changes.

## Troubleshooting quick table

| Symptom | Cause | Fix |
|---|---|---|
| Meta says "callback URL couldn't be validated" | WA-01 not Published, or verifyToken mismatch, or WA-04 never ran | Part E + Part G step 3 |
| Test reply never arrives, execution shows 401/190 on Send | Token expired (24h temp token) or missing `Bearer ` prefix | Part F / Part D1 |
| Execution shows `(#131030)` error on Send | Your phone isn't in the test-recipient list | Part B step 8 |
| Everything green but no blue ticks/typing | `Read + Typing` failed silently (it never blocks) | open that node's output in the execution |
| Reply says "Bot is connected" but wrong botName | Config sheet not synced yet | run WA-04 manually, check its execution |

---

**What comes next (you do nothing yet):** Phase 2 replaces `💬 Send Hello Reply` with
the real engine — message buffering, token-free quick replies, the AI brain with memory,
and human-like pacing — all driven by the same Config sheet you just filled in.
