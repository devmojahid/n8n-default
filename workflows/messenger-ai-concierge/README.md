# Messenger AI Concierge

A production-grade **Facebook Messenger AI agent** for n8n: 24/7 multilingual auto-reply, image + voice understanding, Google-Sheets lead capture + FAQ grounding, page-owner manual-reply pause/auto-resume, human handoff with alerts, spam filtering, analytics, and full error handling.

> Storage = **Google Sheets only**. Secrets = **n8n credential system only**. All editable settings live in **one ⚙️ Settings node**. Graph API pinned to **v25.0** via that node.

## Folder layout (versioned)

```
workflows/messenger-ai-concierge/
├── README.md            ← you are here (index + current status)
├── CHANGELOG.md         ← what changed in each version
└── v1.0.0/
    ├── 01-messenger-main.json     ← the main workflow (import this)
    ├── 02-analytics-rollup.json   ← scheduled daily analytics      (Phase 5)
    ├── 03-error-handler.json      ← Error Trigger → alert            (Phase 5)
    ├── SETUP-GUIDE.md             ← full beginner setup guide        (Phase 5)
    └── sheets-template/           ← column headers for the 4 tabs    (Phase 3)
```

Each future change ships as a new `vX.Y.Z/` folder; `CHANGELOG.md` tracks it. Never edit a released version in place — copy it forward.

## Build status (phased)

| Phase | Scope | Status |
|---|---|---|
| **P1** | Core reply: webhook verify + ack, ⚙️ Settings, safe-parse, multilingual AI reply (memory by PSID), structured output, send | ✅ built & validated (0 errors) |
| **P2** | Image (vision) + voice-note (transcription) understanding, converged into the same agent | ✅ built & validated (0 errors) |
| **P3** | Google Sheets: FAQ grounding, lead capture + AI scoring, per-PSID conversation state | ✅ built & validated (0 errors) |
| **P4** | Page-owner manual-reply pause / auto-resume + low-confidence/keyword human handoff | ✅ built & validated (0 errors) |
| **P5** | Spam filter + handoff alert (Telegram + AI summary) + analytics rollup + Error-Trigger workflow + full guide | ✅ built & validated (0 errors) |
| P6 | Data-Tables scale path | **not pursued** — staying Google Sheets per decision (kept `P6-HARDENING-PLAN.md` only as an optional reference if you ever hit very high volume) |

**v1.0.0 is COMPLETE on Google Sheets — all 3 workflows validated (0 errors). Storage = Google Sheets only, secrets via credentials, config in the ⚙️ Settings node.**

## Quick import (current P1)

1. n8n → **Workflows → Import from File** → `v1.0.0/01-messenger-main.json`. It imports **inactive** — leave it inactive while you wire credentials.
2. Add the two credentials and select them on the nodes (see **CHANGELOG → v1.0.0 / Phase 1 → "What you must do by hand"**).
3. Edit the **⚙️ Settings** node (business info, verify token, tone).
4. Activate → copy the production webhook URL → register it in the Meta App.

> The full, zero-prior-knowledge **SETUP-GUIDE.md** is assembled in Phase 5. Until then, the per-phase "by hand" steps in `CHANGELOG.md` are the source of truth.
