# Sumato E-Bike Cumilla — Central Automation

One n8n workflow on `https://n8n.mojarsoft.com`: **Sumato E-Bike — Central Automation** (`AGEpieKptg33sFg3`).
Page **837233956149449** · Meta app **Sumato Automation 1123634143639838** · Graph **v27.0** (from Config).

## Files
| File | What |
|---|---|
| `sumato-central.json` | The workflow, exactly as deployed (generated — don't hand-edit) |
| `setup-once.json` | One-time setup that created the Drive folder, sheet and doc (already run 2026-11-27) |
| `build/*.mjs` | Source: `s1-publisher`, `s2-meta` (AI core), `s3-team-and-errors`, `lib` (helpers, credential/sheet IDs) |
| `build/build.mjs` → `build/push.mjs` | Rebuild JSON → back up live copy to `backups/` → PUT (refuses if the workflow is active) |
| `build/trace.mjs <execId>` | Node-by-node outcome of an execution |
| `PLAN.md` | Original plan and audit |

Change flow: edit `build/s*.mjs` → `node build/build.mjs` → `node build/push.mjs` → `n8n_validate_workflow` → pinned test.

## Google assets (owner edits these, never the workflow)
- Sheet **Sumato Control** `1JVCyHeiB9ZTa8WcsSLmljcTk2jxM34LRosLF_lO_ZPc` — tabs: Config (row1 keys / row2 values / row3 help),
  Posts, KB_Products, KB_FAQ, Leads, Handover, Conversations, Errors.
- Doc **Sumato Business Info** `1TE4SPRio4LNDNYM-77-k13ti_BYWtlsGlaN_T7qG0wc` — address, hours, delivery, payment, warranty, returns.
- Drive **Sumato E-Bike Automation/Posts** `1yImOlDfBKJlKz6q-sjVF1z3Is1HAB3q7` — post images/videos.

## Sections
| # | Trigger | Does |
|---|---|---|
| 1 Publisher | every 15 min | earliest due `Scheduled` row → `Processing` lock → photo/video/text post → `Posted` + fb_post_id, or `Failed`/`Needs Review` |
| 2 Meta | Facebook Trigger (feed, messages, echoes, postbacks; signature-checked) | dedupe → gate (aiEnabled, testerIds, handover) → AI Agent (KB tools; web only for general facts) → reply if confident, else handover → leads → logs |
| 3 Team | Telegram Trigger | `/chatid`, `/resume <id>`, `/pause <id>`, `/help` |
| 4 Errors | Error Trigger | Errors tab + Telegram |

Safety switches (Config): `liveMode` (FALSE = nothing is sent to Facebook; Telegram preview only), `aiEnabled`, `testerIds`,
`confidenceThreshold`. A human reply from the Page inbox auto-pauses the AI for that customer (`handoverReleaseHours`).

## Verified (2026-11-27, dry run, pinned events)
- Banglish price question, empty KB → Bengali reply drafted, **no invented prices**, handover + lead saved + logs.
- Batched webhook (comment + message) → two independent correct replies (public comment / Messenger), no leads.
- Fixed during testing: AI sub-node could not read `$('Event Type').item` (memory key empty) → event now travels in-item
  via *Build AI Input*; Telegram Markdown broke on `_` → HTML + escaping.

## Go-live checklist (in order)
1. Fill **KB_Products**, **KB_FAQ**, **Business Info** doc with real facts.
2. Telegram group ID → Config `telegramChatId`.
3. Re-issue the Page token selecting **only** Sumato (the first one was pasted in chat) → update credential *Sumato - FB Page Token*.
4. Owner approves: activate workflow (registers the app webhook), then subscribe the Page to the app:
   `POST /837233956149449/subscribed_apps?subscribed_fields=feed,messages,message_echoes,messaging_postbacks`.
5. Test with `testerIds` = your own PSID, `liveMode=FALSE` → check Telegram previews → `liveMode=TRUE` for testers only.
6. Set workflow Error Workflow = itself (`SET_ERROR_WF=1 node build/build.mjs && node build/push.mjs` — needs a published version).
7. Real customers: Business Verification + privacy policy URL + App Review for `pages_messaging`, `pages_manage_engagement`,
   `pages_read_user_content`, `pages_manage_posts`, `pages_read_engagement`, `pages_manage_metadata`. Then clear `testerIds`.
