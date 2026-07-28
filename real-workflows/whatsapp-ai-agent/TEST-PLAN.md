# Test & Verification Plan

> Rule (from hard experience): `validate_workflow` passing and a green execution prove
> NOTHING about correctness — most nodes deliberately continue on error so customers
> always get a reply. **The only proof is the customer-visible result plus the execution
> data of the specific path you touched.** After ANY change, test the surface that
> changed: text, image AND voice if a shared node moved.

## Phase 1 — Gateway foundation (run after SETUP-GUIDE Parts A–G)

| # | Test | How | Pass looks like |
|---|---|---|---|
| 1.1 | Meta verification | Meta Configuration → Verify and save | Green check in Meta; WA-01 execution shows GET → ✅ Respond Challenge |
| 1.2 | Signature validation | Send any message with `WA_APP_SECRET` set | Execution path goes through Signature Gate output **verified** (open the Gate node in the execution and check which branch carried data) |
| 1.3 | Bad-signature rejection | `curl -X POST https://vibeacademy.cloud/webhook/whatsapp-inbound -H 'Content-Type: application/json' -d '{"fake":1}'` | HTTP 401 "invalid signature"; no downstream nodes ran |
| 1.4 | End-to-end reply | Text the test number from a verified phone | Blue ticks → typing… → "✅ … is connected!" reply within ~2s |
| 1.5 | Dedupe | Watch executions during normal use | Any redelivered event stops at 🆔 New wamid? with zero output items |
| 1.6 | Sheet master switch | Config `botOn=false`, wait 1 min, message | No reply; execution ends at ⏭️ Skip. Set back `true` → replies resume |
| 1.7 | Config sync loop | Change `botName` in the sheet, wait 1 min, message | Reply uses the new name (proves Sheet → cache → runtime) |
| 1.8 | Error handler | Temporarily break a node in WA-04 (e.g. wrong sheet ID), run it | Row appears in `wa_errors` Data Table; WhatsApp alert to adminWaId IF admin messaged the bot in last 24h |
| 1.9 | Maintenance | Run WA-05 manually | All 3 delete nodes green (0 deletions is fine on a fresh system) |

## Phase 2 — Core engine (defined now, run when P2 ships)

- Burst test: send 4 messages within 5s → exactly ONE reply that addresses all 4.
- Quick replies: "hi" → instant template answer; confirm NO OpenAI call in the execution.
- Memory: two-turn conversation references earlier turn correctly (per customer, not shared).
- Structured output: malformed model output never reaches the customer raw.
- Pacing: reply delay falls within min–maxReplyDelaySeconds; typing shows first.
- Fallback alarm: if `agentFallbackText` is ever seen in chat, treat as P1 — check execution.

## Phase 3 — Media (defined now)

- Voice note (Bangla) → transcript in execution → contextual reply. Test bn AND English audio.
- Image with caption → reply reflects BOTH image content and caption.
- Unsupported type (sticker/video) → `unsupportedMediaText`, no crash.
- Change ONLY one transcription option at a time and re-test voice immediately (lesson: a
  "tidy" two-field change once killed voice entirely).

## Phase 4 — Handover & control (defined now)

- Owner replies from WhatsApp Business App (coexistence) → bot silent for that customer
  for `ownerPauseMinutes`, auto-resumes after.
- Admin `#pause <wa_id>` / `#resume <wa_id>` / `#off` / `#on` / `#status` from adminWaId.
- `ai_enabled=false` in Customers tab → that customer never gets AI replies; others do.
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
nodes. Minimum regression set after any WA-01 change: 1.4, 1.5, 1.6.
