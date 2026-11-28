# Phase 5 — Human Handoff + Admin (implemented 2026-10-22)

**Goal:** a customer who needs a person reaches the owner; the bot steps aside when the owner replies; the owner controls the bot from their own Messenger.

**Kept from v1.0.3 (verified by tests, not rewritten):** admin commands `#status`, `#off` → `#confirm off`, `#on`, `#pause <PSID>`, `#resume <PSID>`, `#handoff <PSID> assign|ack|resolve|resume` (owner PSID + `#` prefix only); handoff case table `wa_handoffs`; operator alert send (`31→33→34→35`); bounded handoff pause (`handoffPauseMinutes`, only when an operator is configured).

**Changed (`scripts/v2/handoff-admin.mjs`, 28 checks):**
- **Self-pause race fixed:** every bot send (reply, product cards, operator alerts) carries `message.metadata = "bot:<trace>"`; parser exposes `echo_app_id` / `echo_metadata`; `61b` treats an echo as the bot's own if tagged, sent by our app (`messengerAppId`, default `920700863915655`) or already recorded — previously only the recorded-mid check existed, which loses the race when Meta's echo arrives before the provider-context write → bot paused itself for `ownerPauseMinutes`.
- Human replies (Page Inbox app `263902037430900`, or no app id) pause that customer for `ownerPauseMinutes` when `pauseOnOwnerReply=TRUE`.
- Operator alert text: customer ID, message, reason, pause status, copy-ready `#pause` / `#resume` / `#handoff … resolve`.

**Owner setup:** Config `messengerAdminPsid` = `26444707358529473` (owner's personal profile PSID from live executions; store as Plain text). After alerts are confirmed working, set `handoffPauseMinutes` (e.g. 60).

**Platform limit:** Meta only delivers the alert if the owner messaged the Page within the last 24 h (standard window). Owner should message the Page (e.g. `#status`) once a day. Fallback channel (Telegram/email) not built — needs owner-provided credentials.

**Not built (optional, later):** Conversation Routing `pass_thread_control` to Page Inbox (requires Page routing settings; current design pauses via state instead).
