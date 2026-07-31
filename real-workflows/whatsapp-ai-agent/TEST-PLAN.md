# Test & Verification Plan — rewritten 2026-07-28 (matches the v1.1.1 deployed system)

> Rule (from hard experience): `validate_workflow` passing and a green execution prove
> NOTHING about correctness — most nodes deliberately continue on error so customers
> always get a reply. **The only proof is the customer-visible result plus the execution
> data of the specific path you touched.** After ANY change, test the surface that
> changed: text, image AND voice if a shared node moved.
>
> **Phase gate rule: a phase is "done" only when its section below has been run against
> the live bot and each row's Result column is filled in.** Record the date + execution ID.

## Scoreboard (update after every run)

| Test | Last run | Result |
|---|---|---|
| 1.1 Meta GET verification | 2026-07-25 | ✅ PASS (execution `5755445`) |
| 1.2 Signature verified lane | 2026-07-25 | ✅ PASS (exec `5755923`, HMAC == header byte-for-byte) |
| 1.3 Unsigned request → 401 | — | ⏳ not run since lane was closed 07-28 |
| 1.4 End-to-end reply | 2026-07-26 | ✅ 2 sends delivered (wa_state proof) — re-run after 07-28 fixes |
| 1.5 Dedupe drop | — | ⏳ never run |
| 1.6 botOn master switch | — | ⏳ never run |
| 1.7 Config sync loop | partial | Sheet→cache proven; cache→reply half not re-proven |
| 1.8 Error handler fires | — | ⏳ never run (was mis-wired until 07-25) |
| 1.9 Maintenance manual run | — | ⏳ never run |
| 2.1–2.8 Core engine | — | ⏳ never run |
| 3.x Media | — | Phase 3 not built |

## Phase 1 — Gateway foundation

| # | Test | How | Pass looks like |
|---|---|---|---|
| 1.1 | Meta verification | Meta Configuration → Verify and save | Green check in Meta; WA-01 execution shows GET → ✅ Respond Challenge |
| 1.2 | Signature validation | Send any real message from a phone | Execution path goes through Signature Gate output **verified** (open the Gate node in the execution and check which branch carried data) |
| 1.3 | Unsigned-request rejection | `curl -X POST https://vibeacademy.cloud/webhook/whatsapp-inbound -H 'Content-Type: application/json' -d '{"fake":1}'` | **HTTP 401**; execution ends at ⛔ Respond 401; NO downstream nodes ran. (Lane closed 2026-07-28 — before that this test would wrongly "fail" by processing.) |
| 1.4 | End-to-end reply | Text the business number from any phone | Blue ticks → typing… → quick-reply greeting within ~10–15s (8s buffer + human delay) |
| 1.5 | Dedupe | Watch executions during normal use | Any redelivered event stops at 🆔 New wamid? with zero output items |
| 1.6 | Sheet master switch | Config `botOn=false`, wait 1 min, message | No reply; execution ends at ⏭️ Skip. Set back `true` → replies resume. (Requires the Google credential to be alive.) |
| 1.7 | Config sync loop | Change `botName` in the sheet, wait 1 min, message | Reply uses the new name (proves Sheet → cache → runtime) |
| 1.8 | Error handler | Temporarily break a node in WA-04 (e.g. wrong sheet ID), run it manually | Row appears in `wa_errors`; WhatsApp alert to adminWaId IF admin messaged the bot in last 24h |
| 1.9 | Maintenance | Run WA-05 manually | All 3 delete nodes green (0 deletions is fine on a fresh system) |
| 1.10 | **Cache-erasure guard** (new 07-28) | While the Google credential is broken (or by pointing one 📖 node at a bad sheet ID temporarily), let WA-04 run once | `__quick_replies` / `__knowledge` keep their last good values; `__synced_at` STOPS updating (that's the outage signal) |

## Phase 2 — Core engine

| # | Test | How | Pass looks like |
|---|---|---|---|
| 2.1 | Quick reply, zero tokens | Send `hi` | Greeting from Quick_Replies tab; execution shows NO OpenAI call |
| 2.2 | Burst → one reply | Send 3 messages within 5s (`i want`, `a red shirt`, `size L`) | Exactly ONE reply addressing all three; loser executions end at Winner+Merge with no output |
| 2.3 | Mid-merge arrival (new 07-28, tests the Mark Merged fix) | Send 1 message; ~7s later (during the buffer wait) send another | BOTH get answered — the second message is not swallowed |
| 2.4 | AI + memory | Ask a question, then a follow-up that depends on it | Second reply references the first (memory keyed to your number) |
| 2.5 | Structured output | Normal AI chat | Reply is plain text, no markdown symbols, ≤ maxReplyChars; malformed model output never reaches the customer raw |
| 2.6 | Admin commands | From adminWaId: `#status`, `#off`, message from another phone, `#on` | `#status` returns the full live report (bot state, businessInfo status, counts); `#off` silences the bot for customers; `#on` restores |
| 2.7 | Opt-out/in | `STOP` then `START` | Confirmation, silence while opted out, re-subscribe works |
| 2.8 | **Bangla end-to-end** ⚠️ highest-risk untested surface | Send a message in Bangla (e.g. `আপনারা কী বিক্রি করেন?`) | Signature still verifies (execution reaches Respond 200), reply arrives in Bangla. If Bangla 401s while English works → the Raw→Text encoding guess is the cause; switch Crypto to binary mode (documented fix, do not improvise) |
| 2.9 | Spam heuristics (new 07-28) | Send a 2000-char message | No reply; execution routes `spam` → Skip. Normal messages unaffected |
| 2.10 | Global cap (new 07-28) | Set `globalDailySendCap=1` in sheet, sync, send 2 messages from 2 phones | Second send returns blocked; `wa_state` row `__global__` shows the count. Reset cap after |
| 2.11 | SUB-1 failure path | (Observational) any failed send | Row in `wa_errors` with the Graph error; SUB-1 returned `{ok:false, error, error_code}` |

## Phase 3 — Media (defined now, run when P3 ships)

- Voice note (Bangla) → transcript in execution → contextual reply. Test bn AND English audio.
- Image with caption → reply reflects BOTH image content and caption.
- Unsupported type (sticker/video) → `unsupportedMediaText`, no crash.
- Change ONLY one transcription option at a time and re-test voice immediately (lesson: a
  "tidy" two-field change once killed voice entirely).

## Phase 4 — Handover & control (defined now)

- Owner replies from WhatsApp Business App (coexistence) → bot silent for that customer
  for `ownerPauseMinutes`, auto-resumes after. (Requires `smb_message_echoes` subscription
  and the Owner Echo branch — currently a noOp.)
- Admin `#pause <wa_id>` / `#resume <wa_id>` from adminWaId.
- `ai_enabled=false` in wa_state → that customer never gets AI replies; others do.
- Handover flag → customer gets `handoffAckText`, admin gets alert, no double replies.
- Config-veto: set pause config to 0 → any stored pause releases immediately.

## Phase 5 — Engagement (defined now)

- Follow-up fires only inside quiet-hours rules and ≤ `maxFollowupsPerCustomer`.
- Outside 24h window → APPROVED template only (never free-form). Opted-out → never.

## Phase 7 — Safety (defined now)

- Simulated `phone_number_quality_update` (RED) event → outbound kill switch flips + alert.
- 131056 on send → per-customer backoff, no retry storm. 131047 → routed to template path.

## Regression rule

Before each phase is declared done: re-run ALL previous phases' tests that share touched
nodes. Minimum regression set after any WA-01 change: **1.4, 2.1, 2.2, 2.8**.
After any SUB-1 change: 1.4 + 2.11. After any WA-04 change: 1.6, 1.7, 1.10.
