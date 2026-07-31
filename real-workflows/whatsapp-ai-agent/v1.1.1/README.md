# WhatsApp AI Agent — v1.1.1 exports (live PUBLISHED state, 2026-07-28)

These five files are **verbatim exports of the live PUBLISHED workflows** from the
vibeacademy-cloud n8n instance, taken 2026-07-28 via `n8n_get_workflow` (read-only).
For every workflow, `versionId == activeVersionId` at export time — the draft and the
published version were identical, so these files ARE the running production state.

| File | Workflow ID | Name on instance | Nodes |
|---|---|---|---|
| `WA-01-gateway-brain.json` | `xMlUjN9d6G1YGAuj` | WA-01 · WhatsApp Gateway + Brain — v1.1.0 (Phase 2) | 62 |
| `SUB-1-send-message-paced.json` | `UauPWBGKfCHRD2SH` | WA: Send message (paced) — SUB-1 v1.0.0 | 15 |
| `WA-04-config-sync.json` | `9nj2rDvOxQkRP0IO` | WA-04 · Config Sync (Sheets → Cache) — v1.0.0 | 11 |
| `WA-03-error-handler.json` | `Mpjm0J2RnXZV1azn` | WA-03 · Error Handler — v1.0.0 | 9 |
| `WA-05-maintenance.json` | `SFTYrhPr2xQKvFuf` | WA-05 · Maintenance (Table Cleanup) — v1.0.0 | 5 |

## These are the FIRST exports taken AFTER all fixes

All fixes applied on 2026-07-25 and 2026-07-28 are contained in these files:

**2026-07-25**
- `$env` / `$vars` removal everywhere + webhook signature enforcement (the 3-day-outage fix)
- Google Sheets nodes: `columns.schema` populated (Log Quick / Log AI Chat / Save Lead)
- Touch State source fix (reads `wa_id` from ⚡ Quick Match, not a stale node)
- `errorWorkflow: Mpjm0J2RnXZV1azn` (WA-03) attached to WA-01, SUB-1, WA-04, WA-05
- WA-04: `executeOnce` on the Quick_Replies and Knowledge sheet reads

**2026-07-28**
- WA-04: Pack-node cache-erasure guards — a failed Sheets read now emits nothing
  instead of overwriting `__quick_replies` / `__knowledge` / config with empties
- WA-01 ✔️ Mark Merged: `id <= max_row_id` filter fix (a message arriving mid-merge
  keeps its own row and gets its own reply)
- WA-01 🧾 Extract & Clean: multi-item fix (one webhook batch with several customers
  no longer drops all but the first reply)
- WA-01 🛂 Signature Gate: unsigned-lane closed — unsigned POSTs now get **401**
  (previously they could reach the AI and even forge admin `#` commands)
- WA-01 🚻 Gatekeeper: spam heuristics (>1500 chars, 25+ repeated chars, >5 URLs)
- WA-01 `#status` admin command: real status report (bot state, business info,
  quick replies / FAQ counts, model, caps, filters)
- SUB-1: global daily send cap (`wa_state` row `wa_id='__global__'`, new
  `global_daily_cap` input, new 🌐 Update Global Count node — node count 14 → 15)
  + 7s retry gap on 📤 Send (clears the 1-msg/6s pair limit, error 131056)

## Recovery source — this folder SUPERSEDES everything older

**These files supersede both `../v1.0.0/*.json` and `../live-backup-2026-07-25/`
as the recovery source.**

⚠️ **NEVER restore `live-backup-2026-07-25/`.** It predates every 2026-07-28 fix
(and its WA-01 still contains the open unsigned-signature lane). Restoring it would
REINTRODUCE fixed bugs, including a security hole. If you ever need to roll back,
roll back to **this folder (v1.1.1)**.

## Credentials

The exports reference credential **IDs** only — **no secrets are contained** in
these files. To restore on the same instance the IDs resolve automatically; on a
fresh instance you must re-create and re-select:

| Credential (name on instance) | ID referenced | Used by |
|---|---|---|
| WhatsApp App Secret (Crypto) | `jnKP6PWu3U9WFcVF` | WA-01 🔐 HMAC |
| WhatsApp Token (Header Auth) | `eL36ihFfPyij7xSw` | SUB-1 sends, WA-03 alert |
| Google Sheets account (OAuth2) | `XajpUM4Odwj70KOy` | WA-01 logs/leads, WA-04 reads |
| OpenAI account 156 | `8hpfrNbT6MvdLawl` | WA-01 Brain + Fixer models |

Also note: this instance has **no `$env` / `$vars`** — config lives in the Google
Sheet, synced to the `wa_config_cache` Data Table by WA-04. Data Table IDs
(`wa_config_cache`, `wa_dedupe`, `wa_state`, `wa_buffer`, `wa_errors`) are embedded
in the node parameters and are instance-specific.
