> # ⚠️ HISTORICAL RECORD (2026-07-22) — SUPERSEDED
> Almost every row below has changed. Current truth: all 5 workflows PUBLISHED; WA-01 is
> v1.1.0 (62 nodes) with the AI brain; SUB-1 exists (15 nodes) and holds the WhatsApp Token
> credential on its 2 HTTP nodes; the App Secret lives in the **WhatsApp App Secret** Crypto
> credential (`jnKP6PWu3U9WFcVF`) — the `WA_APP_SECRET` env-var instruction below is the
> root cause of the 2026-07-25 outage, NEVER follow it; errorWorkflow=WA-03 is set on
> WA-01/WA-04/WA-05/SUB-1. Current exports: `../v1.1.1/`. Current deployment truth:
> `../NEXT-STEPS-2026-07-25.md` + `../CHANGELOG.md`.

# Deployment Record — WhatsApp AI Agent v1.0.0 (Phase 1)

> What exists on the n8n instance `vibeacademy-cloud` as of 2026-07-22.
> The instance is the source of truth; these repo JSONs are the recovery source for
> node-by-node diffing (lesson: always diff deployed vs repo before hand-rebuilding).

## Workflows (both INACTIVE — do not publish until setup steps done)

| Workflow | Instance ID | File | Status |
|---|---|---|---|
| WA-01 · WhatsApp Gateway — v1.0.0 (Phase 1) | `xMlUjN9d6G1YGAuj` | `WA-01-gateway.json` | validate_workflow: 0 errors/0 warnings · connections audited by hand ✓ |
| WA-04 · Config Sync (Sheets → Cache) — v1.0.0 | `9nj2rDvOxQkRP0IO` | `WA-04-config-sync.json` | validate_workflow: 0 errors/0 warnings · connections audited by hand ✓ |
| WA-03 · Error Handler — v1.0.0 | `Mpjm0J2RnXZV1azn` | `WA-03-error-handler.json` | validate_workflow: 0 errors/0 warnings · connections audited ✓ · set as errorWorkflow on WA-01/WA-04/WA-05 |
| WA-05 · Maintenance (Table Cleanup) — v1.0.0 | `SFTYrhPr2xQKvFuf` | `WA-05-maintenance.json` | validate_workflow: 0 errors/0 warnings · connections audited ✓ |
| **WA-01 upgraded to v1.1.0 "Gateway + Brain" (Phase 2, 62 nodes)** | `xMlUjN9d6G1YGAuj` | repo export PENDING (instance version history = recovery until then) | 0 errors/0 warnings · 11 multi-output nodes + 4 ai_* wires hand-audited ✓ |
| WA: Send message (paced) — SUB-1 v1.0.0 | `UauPWBGKfCHRD2SH` | repo export PENDING | 0 errors/0 warnings · audited ✓ · called by WA-01 (3 gates + 2 reply paths + admin) |

⚠️ Phase-2 note: the two HTTP nodes needing the `WhatsApp Token` credential now live in
**SUB-1** (`⌨️ Read + Typing`, `📤 Send`) — select the credential there (plus WA-03's alert
node). WA-01 itself no longer calls Graph directly.

Webhook path (after publishing WA-01): `https://vibeacademy.cloud/webhook/whatsapp-inbound`
(remember: this instance runs draft/publish — the production URL 404s until Published).

## n8n Data Tables (created 2026-07-22)

| Table | ID | Purpose |
|---|---|---|
| `wa_config_cache` | `B1fxIalYyWzk4zkk` | Config/Quick_Replies/Knowledge cached from the Sheet every minute |
| `wa_dedupe` | `SHdggh75LwZDTw49` | seen wamids (Meta retries 36h; cleanup job comes in Phase 7) |
| `wa_buffer` | `vpH3FzH3Bsw7hbv7` | broken-message debounce buffer (wired in Phase 2) |
| `wa_state` | `xu57AN4YfBMPqKLo` | per-customer state: pause, AI toggle, counters (extended in Phase 4) |
| `wa_errors` | `l3Nl1jHAhkUGtrdF` | every workflow crash, logged by WA-03 (30-day retention via WA-05) |

## Credentials

| Credential | ID | Used by | Status |
|---|---|---|---|
| Google Sheets account (`googleSheetsOAuth2Api`) | `XajpUM4Odwj70KOy` | WA-04 sheet reads | already existed (Messenger project) — wired ✓ |
| OpenAI account 156 (`openAiApi`) | `8hpfrNbT6MvdLawl` | Phase 2 brain | already existed — not yet used |
| **WhatsApp Token (`httpHeaderAuth`) — MUST BE CREATED BY USER** | — | WA-01 `⌨️ Read + Typing`, `💬 Send Hello Reply` | ⚠️ NOT created. Name field must be exactly `Authorization`, value `Bearer <token>`. Until selected on those 2 nodes, WA-01 cannot be published. |

## Environment variable (user must set on the n8n host)

- `WA_APP_SECRET` = Meta App Secret (App Dashboard → App settings → Basic → App secret).
  Used by `🔐 HMAC (App Secret)` for X-Hub-Signature-256 validation. Until set, events
  pass through the `unverified` lane by design (setup grace) — set it before go-live.

## Placeholders that must be replaced before first run

1. WA-04: the three 📖 Google Sheets nodes have `documentId = REPLACE_WITH_YOUR_SHEET_ID`.
2. WA-01: the two HTTP nodes need the `WhatsApp Token` credential selected.
3. Config sheet: `verifyToken`, `phoneNumberId`, `wabaId` filled in.

## Known Phase-1 limitations (by design, resolved in later phases)

- Message path replies with a static connection-test text (AI brain = Phase 2).
- No buffering yet (Phase 2), no media understanding (Phase 3), no owner-pause (Phase 4),
  no follow-ups (Phase 5), no quality kill-switch (Phase 7).
- ~~No error-trigger workflow~~ → WA-03 built and wired 2026-07-22.
- ~~`wa_dedupe` grows unbounded~~ → WA-05 hourly cleanup built 2026-07-22.
- WA-03's WhatsApp alert also needs the `WhatsApp Token` credential selected on its
  `💬 Send WhatsApp Alert` node (same credential as WA-01) — errors are logged to
  `wa_errors` regardless.
