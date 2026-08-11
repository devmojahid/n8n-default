> **UPDATE 2026-07-28:** Steps 1–3 and 6 were completed by the owner (first successful sends
> 2026-07-26). All remaining code defects from the 2026-07-28 audit are FIXED on the instance
> (see `CHANGELOG.md` v1.1.1). Outstanding: reconnect the Google Sheets credential (owner),
> re-run the full test plan (`TEST-PLAN.md`), fill `businessInfo`, rotate `verifyToken`.

> **UPDATE 2026-08-01:** Google Sheets and Gate 0 are live-proven. The inactive live Phase-3
> set now exists: SUB-2 `6Ge4MJ3DgB9xKEYo` (65 nodes), WA-01 `c4ln9FOjjUP30MsP` (90 nodes),
> and WA-04 Products `zmfxTteR1sTrjvvX` (14 nodes). The isolated harness proved current
> OpenAI/Gemini image handling and OGG/Opus transcription through real Meta upload/download.
> Production WA-01 was not changed and cutover did not occur. After the MCP reset, exact runtime
> evidence was recovered: OpenAI audio `6022041`/SUB-2 `6022043`, OpenAI image
> `6022030`/SUB-2 `6022033`, Gemini audio `6022021`, and Gemini image `6022360`. Exact live
> drafts were re-exported locally and all four Phase-3 workflows are inactive. Next, run one real
> customer test at a time. Owner prerequisites remain: replace the
> placeholder `businessInfo`, add valid active Products rows plus inactive `__SYNC_OK__`, and
> complete the Phase-1/2 and Phase-3 customer-visible regression matrix. See
> `v1.2.0-phase3/README.md`.

> **FALLBACK UPDATE 2026-08-01:** A pre-cutover review corrected retry/fallback binary MIME
> reattachment, then forced credential-free HTTP 503 failures proved Gemini STT (`6038198`) and
> Gemini vision (`6038404`) handoff. Real endpoints were restored; test workflows are inactive.

> **TEXT REGRESSION UPDATE 2026-08-01:** The pre-existing `Hi` Quick Reply still works. WA-01
> execution `6038991` used the verified signature and zero-token Quick Reply path; SUB-1 child
> execution `6038998` sent successfully. Signed `sent`, `read`, and `delivered` callbacks were
> parsed in `6039002`, `6039003`, and `6039006`. Continue with Bangla next; do not treat this
> single regression as completion of all Phase-1/2 tests.

# NEXT STEPS — 2026-07-25 (after the Signature Gate fix)

> **What I changed on your n8n, and exactly what you do now.**
> Everything below is small and in order. Do them one at a time and stop at the first thing
> that doesn't behave as described.

---

## What was broken (one sentence)

WA-01's `🛂 Signature Gate` read `$env.WA_APP_SECRET`, and **n8n 2.0 made `$env` throw instead
of returning empty** — so every real customer message crashed the workflow before it could
answer Meta. Nothing else was wrong. Your Meta setup, your App Secret, your credentials, your
sheet and your webhook were all correct the whole time.

Proof it was only this: execution `5755923` holds your real `hi`, and the HMAC it computed
(`sha256=2f180bdd…1248`) is **identical** to the header Meta sent.

---

## What I already did for you (no action needed)

| # | Workflow | Change |
|---|---|---|
| 1 | WA-01 `🛂 Signature Gate` | Removed both `$env` reads. Now compares the HMAC to Meta's header directly. |
| 2 | WA-01 `🔐 HMAC (App Secret)` | Set *On Error → Continue*, so a blank App Secret fails soft instead of killing the webhook. |
| 3 | WA-01 settings | **Error Workflow = WA-03.** It had none — that's why 7 crashes produced 0 alerts. |
| 4 | WA-04 settings | Error Workflow = WA-03. |
| 5 | WA-04 `📖 Read Quick_Replies` + `📖 Read Knowledge` | **Execute Once = on.** They were running ~55× per minute each. |
| 6 | WA-01 sticky note + node notes | Rewrote the instructions that told you to use `$env`. |

### Second fix, same day — the `⏭️ Skip` problem

After the first fix the webhook ran green in 85 ms but still sent nothing — it ended at `⏭️ Skip`.

**Cause:** `🆕 Record wamid` is a Data Table **insert**, and an insert *replaces* the item with the
row it just wrote. So `🤖 Bot On?` received `{wamid, ts, id, createdAt, updatedAt}` and read
`$json.cfg.botOn` → undefined → false → Skip. `📇 Read State` and `🚻 Gatekeeper` were broken the
same way.

**Fixed by** moving the dedupe-insert onto a side branch:

```
🆔 New wamid?  ──┬──▶  🆕 Record wamid   (records the id, ends there)
                 └──▶  🤖 Bot On?  ──▶  📇 Read State ──▶ 🚻 Gatekeeper ──▶ ...
```

and repointing the Gatekeeper's event source from `🆕 Record wamid` to `🆔 New wamid?`.
Dedupe still works exactly as before; the message just no longer gets overwritten.

Validation after the change: WA-01 **0 errors / 0 warnings**, 65 valid connections, 0 invalid,
108 expressions checked. WA-04 0 errors. All multi-output nodes hand-audited — every output wired.

Backups of the exact pre-fix state (all 5 workflows) are in `live-backup-2026-07-25/`, including
the graph that was actually serving traffic.

---

### Third round of fixes — after the pipeline ran end-to-end

Execution `5758639` ran the **whole** flow in 18.27 s and still sent nothing. Three more defects:

| # | Problem | Fixed how |
|---|---|---|
| 7 | All 3 Google Sheets nodes failed: `` `columns.schema` is required when `columns.mappingMode` is `defineBelow` `` — nothing was ever written to your sheet | Populated `schema[]` on `📊 Log Quick`, `📊 Log AI Chat`, `🧾 Save Lead` |
| 8 | `🗂️ Touch State` read `$json.wa_id` from the *failed* Log Quick item and upserted **`wa_id: null`** into `wa_state` | Now reads `$('⚡ Quick Match').first().json.wa_id`; deleted the junk row |
| 9 | **Meta error 190 on send** — the real blocker | **Only you can fix — Step 6 below** |

Proof the bot itself is correct — `⚡ Quick Match` produced:
`quick_hit: true`, `quick_text: "Hello! 👋 Welcome to mojarsoft. How can I help you today?"`.
The reply was composed correctly and only the final Graph API call failed.

---

# YOUR STEPS

## Step 1 — Close every n8n browser tab ⚠️ DO THIS FIRST

My changes are saved to the **draft**. If you have WA-01 open in any browser tab from earlier,
that tab holds an old copy, and the moment it saves it will **silently wipe my fix**. This has
already happened twice in this project.

Close every n8n tab. Then open n8n fresh.

## Step 2 — Publish WA-01 and WA-04

The changes are in the draft. Your n8n serves the **published** version, so nothing changes
until you publish.

1. Open **WA-01 · WhatsApp Gateway + Brain** → click **Publish**.
2. Open **WA-04 · Config Sync** → click **Publish**.

> There was already an unpublished edit sitting in WA-01's draft before I started (someone
> changed the Signature Gate's type-validation setting and never published). Publishing now
> ships that too — it's harmless.

If n8n refuses to publish, it shows a red message naming a node. **Send me that node name** —
that name is always the real answer.

## Step 3 — Send one message and tell me what happens

From your phone, send **`hi`** to your WhatsApp business number (`+880 1826-311803`).

**Expected:** blue ticks → typing… → a greeting from your Quick_Replies tab
(*"Hello! 👋 Welcome to mojarsoft. How can I help you today?"*).

Then check n8n → **Executions** → newest, and tell me which of these you got:

| What you see | What it means | Next |
|---|---|---|
| Reply arrives on your phone | ✅ Working | Go to Step 4 |
| Execution green, ends at `📨 Respond 200` → then nothing | signature lane issue | send me a screenshot of `🛂 Signature Gate` output |
| Execution reaches `📤 Send` and it's red with **131042** | **missing payment method** (see Step 5) | do Step 5, then retest |
| Execution red at `📤 Send` with **190** or **401** | access token expired | do Step 6 |
| No execution appears at all | Meta stopped delivering | tell me — I'll check the subscription |

⚠️ **Judge by what arrives on your phone, not by the execution being green.** Most nodes are
deliberately set to continue on error, so a broken bot still shows green.

## Step 4 — Then run the rest of the tests

Only after Step 3 gives you a reply. Do them in order and note what happens:

| # | Send this | Expected |
|---|---|---|
| 4.1 | `what do you sell?` | An AI reply. Right now it will honestly say it doesn't know your business — that is **correct**, see Step 7 |
| 4.2 | 3 fast messages: `i want`, `a red shirt`, `size L` | **ONE** reply covering all three (8-second buffer) |
| 4.3 | a follow-up referring to the previous message | reply shows it remembers |
| 4.4 | `#status` from your admin number (`8801773362693`) | bot replies with its status |
| 4.5 | `STOP`, then `START` | opt-out confirmation, silence, then re-subscribe |
| 4.6 | Set `botOn` = `false` in Config, wait 60s, message | no reply. Set back to `true` → replies return |
| 4.7 | **A message in Bangla** | reply in Bangla. ⚠️ **Important test** — see the note below |

> **Why 4.7 matters.** The body currently passes through `📦 Raw→Text`, which since n8n 1.73
> *guesses* the text encoding. ASCII (`hi`) is safe. A Bangla message is exactly the case where
> a wrong guess produces a mismatched signature → 401 → message silently dropped. If Bangla
> fails while English works, **that is the cause** — tell me and I'll switch the Crypto node to
> binary mode (a 2-minute change that removes the guess entirely).

## Step 5 — Add a payment method (likely required to send)

Your Meta dashboard shows **"Missing valid payment method"**. Replies inside the 24-hour window
are free, but Meta's error **131042 "Business eligibility payment issue"** is widely reported to
block **all** outbound messages, free ones included. Meta publishes no clear statement either way.

If Step 3 shows 131042 on `📤 Send`, do this:

1. Meta → **WhatsApp Manager → Payment configurations**.
2. Add a card **and assign it to WABA `3711248001500577`** — assigning it to the Business
   Portfolio only is not enough.
3. Fill in tax info, and check the WABA's timezone and currency.

## Step 6 — Replace the temporary access token

Your `WhatsApp Token` credential holds a token from Meta's setup page. Those expire in ~24 hours
and the bot then dies with error `190`.

1. **business.facebook.com → Business Settings → Users → System users** → **Add** → name
   `n8n-bot` → role **Admin**.
2. **Assign Assets → Apps** → your app `test-wa-01` → enable **Manage app** → Save.
3. **Generate new token** → app `test-wa-01` → **Expiration: Never** → tick exactly
   `whatsapp_business_messaging`, `whatsapp_business_management`, `business_management` →
   Generate → **copy it immediately** (shown once).
4. n8n → Credentials → `WhatsApp Token` → replace the Value with `Bearer <new token>` → Save.
   Nothing else changes, no republish needed.

## Step 7 — Fill in your real business information

This is now the biggest thing standing between you and a genuinely useful bot.

`businessInfo` in your Config tab still says *"NOT CONFIGURED. Owner: replace this cell…"*.
Until you replace it, the AI will correctly answer that it doesn't know your business — that is
designed behaviour, not a bug.

Replace that cell with real detail, written as if briefing a new employee:
what you sell, prices, delivery areas and costs, opening hours, payment methods, return policy,
and when to hand over to a human. Then wait ~1 minute for WA-04 to sync.

Also worth filling: the **Products** tab and more rows in **Knowledge** (you have 3 FAQ entries
and 4 quick replies, all still the shipped samples).

---

## Two smaller things, when you have time

**A. Your `verifyToken` looks like a token fragment.** It is currently
`EAAYHYExF70IBSPmzc8Hov3Div1AktxWV` — 33 characters starting with `EAA`, which is the prefix
shape of a Meta access token. It works, but it shouldn't be a piece of a credential. To change
it safely: put a new random string in the Config tab, wait for WA-04 to sync, **then** update
the Verify Token field in Meta and click Verify and save. Do it in that order or verification
will fail.

**B. ✅ DONE — `real-workflows/` is now tracked in git** (commit `013ee1b`, 32 files). ⚠️ That
commit put the `verifyToken` value and the business/admin phone numbers into permanent git
history — rotating `verifyToken` (item A above) is now MANDATORY.

---

## What I have NOT done (deliberately)

- **Not switched the Crypto node to binary mode.** That's the real fix for the Bangla encoding
  risk, but it's a second change and your own lessons file says: change one surface, test that
  surface. Test 4.7 first.
- **Not moved the 200-ACK earlier in the flow.** `ARCHITECTURE.md` claims WA-01 is "ack-first";
  it isn't — `📨 Respond 200` sits behind four nodes. Worth fixing, but it's a rewire, not a
  bug fix, and it can wait until the bot is proven working.
- **Not touched the Messenger workflow.** It's live, and Meta *does* auto-unsubscribe Page
  webhooks after ~1 hour of failures — that one is genuinely dangerous to experiment on.
