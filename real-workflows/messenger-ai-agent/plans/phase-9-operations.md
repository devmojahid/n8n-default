# Phase 9 — Operations: business hours, Orders, setup health, model upgrade (2026-10-23)

Owner request: build business hours (4) and Orders (5); automate items 1–2 as far as possible; use the best new GPT model.
Module `scripts/v2/operations.mjs` + `test-operations.mjs` (46 checks); Sheet Doctor extended (14 checks). Live push
2026-10-23 ~13:47Z: 254 nodes, published == build, MCP validate 0 errors / 314 connections. Total offline: 453 checks + 10/10 probes.

## Model choice (measured on the instance's OpenAI key, 2026-10-23)
Benchmarked Banglish price, Bangla COD/delivery, Hindi, and "unknown fact" questions with the real system prompt.
| Model | Latency | Result |
|---|---|---|
| gpt-5.4-mini (old) | 1.3–1.7 s | mixed English/Banglish into Bangla replies; answered a Hindi customer in Banglish |
| gpt-6-luna | 2–5 s | clean language, correct facts; `max` effort does not exist (API: unsupported) |
| **gpt-6.1-sol** | 3–9 s | most complete and natural, never invented facts, correct Hindi → **chat model** |
Prices (OpenAI pricing page, per 1M tokens in/out): gpt-6.1-sol $2/$10, gpt-6-luna $0.10/$0.50, gpt-5.4-mini $0.75/$4.50.
≈ $0.01 (≈1 BDT) per AI reply with the full catalog prompt; Sheet answers stay free.
**Drift found:** (1) n8n's Chat model node hides and silently drops `reasoningEffort` for gpt-6 model names (an invalid
value passed without error), so gpt-6.1-sol runs at its default effort, which matched "medium"/"high" answers in tests.
(2) gpt-6 models reject function tools on `/v1/chat/completions` ("use /v1/responses") — the agent's structured output
is a tool, so all three model nodes now use the **Responses API**. Proven on the real agent chain: gpt-6.1-sol 3/3,
gpt-6-luna as chat, gpt-5.4-mini still works, and with the main model forced down the gpt-6-luna fallback answered.
Config now: chatModel gpt-6.1-sol, utilityModel gpt-6-luna (replaces gpt-5.4-nano, retiring 2027-04-01), visionModel gpt-5.4-mini (equal quality, 2× faster).

## Business hours
Config `businessHoursOn/Start/End/DaysOff` (+ `timezone`), `text_offHoursHandoff_<lang>` with `{opens}`. Off-hours:
handoff reply says when the team is back (EN/BN/Banglish/HI, day names), the AI prompt gets TEAM AVAILABILITY, the
handoff never pauses the bot, the owner alert still goes out. Accepts `10:00`, `9 pm`, Sheets time cells, overnight hours.

## Orders
- Data table `messenger_orders` (`ayybD2Wjp3P7R8HN`), Sheet tab **Orders** (11 columns, status dropdown) — created live.
- Order complete → `P6a` id `ORD-YYMMDD-XXXX` → `P6e` table insert + `P6f` Orders row (RAW, phone keeps leading 0) + alert with id.
- `73b3` reads the customer's last 3 orders each turn → prompt CUSTOMER ORDERS → "where is my order?" answered in any language.
- P1: same product + phone while an order is open (7 days) is not a new order (fixes repeated alerts when the AI kept
  `order.ready=true`); no sales follow-up while an order is open.
- O lane every 5 min: Orders tab status / note_for_customer → table.
- Live proof on a temp table + temp tab: write path, read-back, owner edit "Shipped" + note → synced.

## Items 1–2 (owner consoles)
Meta has no API field for app mode (Graph API Application reference) and Google has none for OAuth publishing status,
so these stay owner steps (guide §2a/§2b). Automated detection added to the daily report: "settings not refreshed
for ≥2 h" (Google login) and "no customer other than you in 7 days" (app not Live).

## Not done
Telegram alert channel (waiting for token); Facebook comment → Messenger replies (needs permissions + App Review).
