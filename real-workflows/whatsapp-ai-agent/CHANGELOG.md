# Changelog — WhatsApp AI Agent

## v1.1.0 — 2026-07-22 · Phase 2 (core engine) — built & validated, awaiting live test

- **SUB-1 · "WA: Send message (paced)"** (`UauPWBGKfCHRD2SH`, 14 nodes): the single door for
  ALL outbound — typed contract (to/kind/text/media/read_wamid/delay/daily_cap), per-customer
  daily-cap enforcement (wa_state counters), read+typing, human delay, 7s-retry send (clears
  the 1-msg/6s pair limit), failed sends logged to wa_errors, returns {ok, message_id, error, to}.
- **WA-01 rebuilt to v1.1.0 "Gateway + Brain"** (62 nodes, 86-op atomic update):
  - Pre-AI gates: opt-out/opt-in keywords (policy, before AI), admin `#` commands
    (#off/#on via cache override, #pause/#resume per customer, #status), per-customer
    ai_enabled + pause with config-veto, blocked-customer suppression.
  - **Debounce buffer**: wa_buffer insert → Wait(bufferSeconds) → drain → max-row-id winner
    election (losers exit silently) → merge into ONE reply; Mark-Merged only marks ids ≤ merged
    max so mid-merge arrivals keep their own reply.
  - **Token-free quick replies** from the sheet ({businessName}/{botName} substitution,
    exact/contains matching, normalized text).
  - **AI brain**: sheet-driven system prompt (grounding + banned phrases + bn/hi guard +
    4 few-shot language-mirroring pairs + placeholder self-defense + positive assertions),
    gpt-5.4-mini via cfg, ONE memory keyed by wa_id, structured output (manual JSON schema +
    autoFix with gpt-5.4-nano fixer), markdown stripped (WhatsApp renders none), maxReplyChars cap.
  - Handoff: needs_human/low-confidence/keyword → flag (pause 0 by default per lessons) +
    WhatsApp admin alert (if adminWaId set). Leads → Leads tab. Conversations → Conversations_Log
    (tier=FALLBACK rows = the P1 "agent produced nothing" alarm counter).
  - Config+Parse upgraded: sheetId + optInConfirmText keys, __quick_replies/__knowledge blobs
    parsed into cfg, admin __botOnOverride beats the sheet until cleared.
- Validation: WA-01 0 errors/0 warnings (109 expressions checked); SUB-1 0/0. Connections
  hand-audited: 11 multi-output nodes complete, 4 ai_* sub-node wires confirmed.
- Config.csv: added `sheetId`, `optInConfirmText`.
- Open: v1.1.0 repo JSON exports pending (instance version history covers recovery meanwhile);
  live Part-H test still blocked on the owner's manual setup (Phase 1 operational steps).

## v1.0.0 — 2026-07-22 · Phase 0 + Phase 1 (foundation)

### Phase 0 — research & architecture
- 6 local agents read the entire reference library (26 files, verbatim configs extracted);
  6 web agents verified everything against live official sources same-day.
- Confirmed: Graph API v25.0, n8n 2.31.5, native WhatsApp node gaps (no interactive/
  typing/read), per-message pricing (service replies free), pair rate limit 1/6s,
  Meta 36h webhook retries, `smb_message_echoes` coexistence-only, Jan-15-2026 AI terms
  (purpose-specific business AI allowed), gpt-4o-mini shutdown 2026-10-23.
- Full record: `PHASE-0-RESEARCH-2026-07-22.md`. Architecture: `ARCHITECTURE.md`.

### Phase 1 — deployed to vibeacademy-cloud (all INACTIVE, awaiting owner setup)
- **WA-01 Gateway** (`xMlUjN9d6G1YGAuj`): GET verification (sheet-driven token),
  raw-body HMAC-SHA256 signature gate with setup-grace lane, ack-first 200, batched-event
  parser (all entries × changes), event router (message/status/owner-echo/account),
  wamid dedupe, sheet master switch, read+typing call, Phase-1 test reply, state touch.
- **WA-04 Config Sync** (`9nj2rDvOxQkRP0IO`): Sheet Config/Quick_Replies/Knowledge →
  `wa_config_cache` every minute; blank=default; strings cached, consumers coerce types.
- **WA-03 Error Handler** (`Mpjm0J2RnXZV1azn`): Error Trigger → `wa_errors` log +
  best-effort WhatsApp admin alert. Registered as errorWorkflow on WA-01/WA-04/WA-05.
- **WA-05 Maintenance** (`SFTYrhPr2xQKvFuf`): hourly cleanup — dedupe 48h, buffer 1h,
  errors 30d (Data Tables have no TTL).
- **Data Tables created**: wa_config_cache, wa_dedupe, wa_buffer, wa_state, wa_errors.
- **Google Sheet template**: 11 tabs as CSVs + import README (`v1.0.0/sheets-template/`).
- **Docs**: SETUP-GUIDE.md (from-zero, verified July-2026 Meta console flow),
  DEPLOYMENT.md, TEST-PLAN.md, README.md (phase tracker), this changelog.
- Validation: all 4 workflows `validate_workflow` 0 errors / 0 warnings; connections
  audited by hand (all multi-output arrays complete).
- Fixes during build: dataTable `matchType` must be `allConditions` (validator caught
  `allFilters` on 7 nodes); WA-05 node names cleaned of accidental `&gt;` HTML entities.

### Known open items
- Owner manual steps pending (SETUP-GUIDE Parts A–H) — nothing has run live yet.
- WA-04 sheet ID placeholders; `WhatsApp Token` credential not yet created; `WA_APP_SECRET` unset.
- Separate task outside this project: migrate the live Messenger workflow off gpt-4o-mini
  before 2026-10-23; rotate the leaked Page token in `69 Facebook Prod Access.json`.
