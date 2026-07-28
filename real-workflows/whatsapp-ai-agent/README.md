# WhatsApp AI Customer Automation Agent

Production WhatsApp Cloud API AI agent for a real business: text + image + voice in,
human-like buffered replies out, 100% configurable from one Google Sheet, with human
handover, follow-ups, and anti-ban safeguards. Built on n8n (`vibeacademy-cloud`).

## Read these in order

1. **`PHASE-0-RESEARCH-2026-07-22.md`** — every verified fact this system is built on
   (API versions, webhook shapes, pricing, anti-ban rules, n8n node verdicts). Re-verify
   against live sources if you touch this project after ~Oct 2026 (v26.0 lands then).
2. **`ARCHITECTURE.md`** — the full system design and the reasons behind every decision.
3. **`v1.0.0/SETUP-GUIDE.md`** — the from-zero beginner setup (Meta account → first reply).
4. **`v1.0.0/DEPLOYMENT.md`** — what is deployed where (IDs, credentials, placeholders).
5. **`TEST-PLAN.md`** — how to prove each module works before trusting it.
6. **`CHANGELOG.md`** — what changed, when, and why.

## Phase tracker

| Phase | Scope | Status |
|---|---|---|
| 0 · Preflight & Research | 12-agent research sweep, confirmed versions, architecture | ✅ done 2026-07-22 |
| 1 · Foundation | Gateway (verify/HMAC/ack/parse/dedupe), Config Sync, Error Handler, Maintenance, Sheet templates, setup guide | ✅ built & validated 2026-07-22 — ⏳ awaiting owner's manual setup + live Part-H test |
| 2 · Core Engine | SUB-1 paced sender, gates (opt-out/admin/pause), debounce buffer, quick replies, AI brain + memory + structured output, handoff flag + admin alert, leads + logging | ✅ built & validated 2026-07-22 (v1.1.0) — ⏳ live test blocked on the same Phase-1 manual setup |
| 3 · Media Intelligence | Voice→STT, image analysis, image+text, product image sending | ⛔ not started |
| 4 · Handover & Control | Owner-reply pause + auto-resume, admin commands, per-customer AI toggle | ⛔ not started |
| 5 · Engagement | Follow-ups, reminders, re-engagement (24h-window + template compliant) | ⛔ not started |
| 6 · Business Training | Knowledge base, products, FAQ, brand voice — all sheet-driven | ⛔ not started (data layer already exists in the Sheet) |
| 7 · Safety & Hardening | Quality-webhook kill switch, rate limiting, alert channel hardening, load | ⛔ not started |
| 8 · Delivery | Final exports, complete guide, test plan run, verification report | ⛔ not started |

## Workflow naming

`WA-NN · Name — vX.Y.Z` on the instance ↔ `vX.Y.Z/WA-NN-name.json` in this folder.
Deployed copies are the source of truth; repo JSONs are the diff/recovery source.
Never edit the live workflow with an n8n editor tab open elsewhere (last-write-wins
silently — see `tasks/lessons.md`).
