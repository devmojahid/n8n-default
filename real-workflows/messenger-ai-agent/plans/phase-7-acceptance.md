# Phase 7 — Acceptance, Audit & Hardening (2026-10-22 → 2026-10-23)

## Activation (owner-approved 2026-10-22)
- v2 `XdUtmM1YSfIRjoWW` activated 2026-10-22T17:02Z (via n8n API; MCP refused because disabled node `39 · Messenger Memory` is unconnected — n8n itself allows it).
- Meta callback switched by owner to `https://vibeacademy.cloud/webhook/fb-messenger-v2` at ~17:19Z with a **new verify token** (old token unrecoverable by design; new HMAC digest written to Config `messengerVerifyTokenHmac`; old digest backed up). Live v1.0.1 `Y2PjUf1n7qsvk8VW` stays active on `fb-messenger-v1` as instant rollback (received nothing after the switch).

## Acceptance test (owner, 13 messages, 2026-10-22 17:21–17:30Z)
All 13 answered and accepted by Meta (HTTP 200), 13/13 leases released, 0 node crashes, error lane never fired, no self-pause on 14 echoes. Memory, profile (name learned from voice note), lead (HOT 75, Leads tab), hourly Customers sync, 899/899 cache runs, daily report to owner — all worked.

## Audits run (2026-10-23, four agents; reports summarized here)
1. **Execution audit** (1,115 executions) — runtime bugs: 👍 reaction never sent (`}}` in expression); Analytics_Log + Daily_Analytics never written (empty Sheets schema); replies 16–26 s; Bangla voice note garbled (English exact); "show products" promise with no cards (placeholder-only Products tab); Banglish chat got Bangla-script chips; known name/phone not given to AI; daily report counts other workflows' errors.
2. **Requirements audit** (WA + Messenger plans, CLAUDE.md, lessons.md) — admin `#pause/#resume/#handoff` re-subscribed opted-out customers; Sheets outage → silent after 5 min; 7 log nodes labelled v1.0.2; no AI disclosure; no non-Messenger alert channel; no retention; full execution data saved while live; docs stale (SETUP-AND-OPERATIONS.md still describes v1.0.3).
3. **Best-practice research** (n8n docs/forum/GitHub, Meta docs, OpenAI docs, arXiv) — confidence scores poorly calibrated; Meta unsubscribes Page after 1 h of webhook failures; error-code classes; 30-s responsiveness; 1-minute cron floods execution history; gpt-5.4-nano deprecated (shutdown 2027-04-01 → gpt-6-luna); Business Suite automated replies echo as Page Inbox.
4. **Any-industry product design** → `plans/ANY-INDUSTRY-PRODUCT-DESIGN.md`.
5. Own scan: **operator handoff alert body (`33`, `Error · Send Operator Alert`) contained `}}` → alerts to the owner could never be sent** (also in v1.0.3 and live v1.0.1).

## Fixes deployed (build 235 nodes, md5 f28d4ca0…, pushed 2026-10-23 ~08:24Z; published == build; validate 0 errors)
| Module | Fix | Tests |
|---|---|---|
| `acceptance-fixes.mjs` | AI chips must match customer script; no "showing products" claim without cards (text list instead) | 5 |
| `audit-fixes.mjs` | real Sheets schemas for P5b/P7b/F14/R3/D5; 28/29 never write `opt_out`; snapshot served up to 24 h through a Sheets outage; log rows use `$workflow.name`; honest AI disclosure | 15 |
| `quality-fixes.mjs` | no handoff on model confidence alone; agent ≤4 iterations, model timeout 20 s / 1 retry, max-iteration text → fallback; cache every 5 min; Meta error classifier (+CRITICAL marking); **hourly subscription watchdog** (W1–W7) re-subscribes the Page; chat style contract + fact-free language examples | in phase7 |
| `runtime-fixes.mjs` | brace-safe bodies for operator alerts + reaction; artificial delay only fills missing time (control replies instant); typing at intake (before burst wait); profile (name/phone/address/product) into prompt — no re-asking; daily report counts own errors only; inbound messages in Conversations_Log | 31 (test-phase7) |
Totals: 333 offline checks across 12 suites + 10/10 safety probes. Backup of the pre-fix live v2: `audit/backups/XdUtmM1YSfIRjoWW-before-phase7-fixes-2026-10-23.json`.
Live smoke after push: new verify token echoes challenge, wrong token 403, unsigned POST 401, new 5-minute cache trigger ran 08:25Z success.

## Not fixed yet (honest list)
- **Second alert channel** (Telegram/email) — needs owner credential; until then all owner alerts need the owner to have messaged the Page within 24 h.
- **Atomic dedupe/locks** — Data Tables have no transactions/unique constraints; needs Redis or Postgres.
- **Retention/pruning** of messenger_turns/events, inbox, dedupe, buffer; Data Table size watchdog (limit 50 MB vs 200 MiB — check instance).
- **Execution data**: still `saveDataSuccessExecution: all` (needed while testing); switch to `none` after acceptance (PII).
- **Bangla voice quality** — Whisper default; better: newer transcription model via HTTP with a hint prompt.
- Handoff pause written before the operator alert is confirmed (only matters when `handoffPauseMinutes > 0`).
- Eval harness (n8n Evaluations on a reply-core sub-workflow), latency alarm, policy-enforcement webhook alerting.
- `utilityModel` gpt-5.4-nano deprecation before 2027-04-01.
- Any-industry product (packs, booking, tools, multi-tenant) — design ready, needs owner decisions.

## Owner actions
1. Products tab: real products, `https` picture links in `image_urls`, `active=TRUE` (enables picture cards).
2. Config: `messengerWebhookPath` → `fb-messenger-v2` (informational); consider `bufferSeconds` 4; check `businessName` casing (mojarsoft vs MojarSoft); add Bangla opt-out keywords.
3. Meta Business Suite: turn off Instant Reply / Away messages (their echoes look like a human reply and would pause the bot).
4. Run `FB-03 · Messenger Profile Setup` once (Get Started, ice breakers, menu).
5. Message the Page daily (e.g. `#status`) so alerts can reach you, or provide a Telegram bot token for a second channel.
6. Re-test (list in chat) → then switch execution saving to errors-only.
