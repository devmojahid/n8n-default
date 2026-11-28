# Phase 6 — Business Features (implemented 2026-10-22)

**Modules:** `scripts/v2/business-code.mjs` (Code-node sources), `scripts/v2/business.mjs` (transform). Tests: `node scripts/v2/test-business.mjs` (54 checks).

**New Data Tables:** `messenger_customers` (`vNqnVDELqb99uKny`), `messenger_events` (`UrxsHcSozoKcDD5y`), `messenger_followups` (`RtFN44DBEBq6YOvO`).

**Per accepted turn (non-fatal, after the reply):** `P0` read profile → `P1 · Turn Business Facts` → `P2` profile upsert · `P3/P3b` events · `P4/P4b` follow-up upsert · `P5/P5b` Analytics_Log (lead/order/handoff/opt-out only) · `P6…P6d` order alert to owner · `P7/P7b` OptOuts tab · `57/58` Leads tab **append-or-update on `wa_id`** (one row per customer).
- Phone: BD mobile `01[3-9]XXXXXXXX`, `+880…`, Bangla digits, spaces/dashes; never matches timestamps/embedded digits. Email detected.
- Score: phone 40, address 25, buy intent 20, email 10, product interest 10, name 5 → COLD/WARM/HOT; complete order → ORDER. Tier never downgrades.
- Orders: AI keeps `order {product, quantity, customer_name, phone, address, ready}`; `ready` only accepted when product + valid phone + address exist. Never asks for PIN/OTP.

**Scheduled (only when the workflow is active; timezone Asia/Dhaka):**
- `F` every 15 min — follow-ups: only if Config `followupsOn=TRUE`; one nudge per silence episode; due at last message + `followupDelayHours` (max 23 h); never after 23.5 h; never in quiet hours (`quietHoursStart`–`quietHoursEnd`); max `maxFollowupsPerCustomer`; re-checks opt-out/pause at send time; `messaging_type: UPDATE`; recorded in memory, events and Followups tab.
- `R` hourly — changed customer profiles → Customers tab (append-or-update on `wa_id`).
- `D` 00:10 — yesterday's totals → Daily_Analytics; summary Messenger to owner (Config `dailyReportOn`, default on; owner must have messaged the Page in last 24 h).

**Sheet headers verified live (read-only probe, deleted):** Leads, Customers, OptOuts, Followups, Analytics_Log, Daily_Analytics, Conversations_Log.

**Known limits:** Data Tables grow (no pruning yet — add retention later); follow-up failure is not retried (status `failed`).
