# WhatsApp AI Customer Automation Agent

Production WhatsApp Cloud API AI agent for a real business: text + image + voice in,
human-like buffered replies out, 100% configurable from one Google Sheet, with human
handover, follow-ups, and anti-ban safeguards. Built on n8n (`vibeacademy-cloud`).

## Read these in order

1. **`NEXT-STEPS-2026-07-25.md`** — current status + the owner's runbook. **Start here.**
2. **`START-HERE.md`** — the setup guide (its Step 7 is the current signature-security truth).
3. **`CHANGELOG.md`** — what changed, when, and why (v1.1.1 = the 2026-07-28 fix round).
4. **`ARCHITECTURE.md`** — the system design and the reasons behind every decision.
5. **`TEST-PLAN.md`** — how to prove each module works before trusting it.
6. **`PHASE-0-RESEARCH-2026-07-22.md`** — the verified research baseline. Re-verify against
   live sources if you touch this project after ~Oct 2026 (v26.0 lands then).
7. `v1.1.1/` — **current** workflow exports (recovery source). `v1.0.0/` and
   `live-backup-2026-07-25/` are history — restoring them reintroduces fixed bugs.
8. `tasks/lessons.md` + `tasks/lessons-2026-07-25-signature-gate-incident.md` (repo root) —
   read before changing signature validation, `$env`/`$vars`, WA-04, or any Meta webhook.

## Phase tracker (honest status — updated 2026-07-28 after the full audit)

| Phase | Scope | Status |
|---|---|---|
| 0 · Preflight & Research | 12-agent research sweep, confirmed versions, architecture | ✅ done 2026-07-22 (ARCHITECTURE.md corrected 2026-07-28) |
| 1 · Foundation | Gateway (verify/HMAC/ack/parse/dedupe), Config Sync, Error Handler, Maintenance, Sheet templates, setup guide | ✅ built · ✅ verify+HMAC+config-sync **live-proven** · ⏳ tests 1.5/1.6/1.8/1.9 not yet run |
| 2 · Core Engine | SUB-1 paced sender, gates (opt-out/admin/pause/spam), debounce buffer, quick replies, AI brain + memory + structured output, handoff + admin alert, leads + logging, caps | ✅ built (14/14 features after v1.1.1) · **first 2 messages delivered 2026-07-26** · ⏳ full test plan not yet run — NOT "done" until it is |
| 3 · Media Intelligence | Voice→STT, image analysis, image+text, product image sending | ⛔ not started |
| 4 · Handover & Control | Owner-reply pause + auto-resume, per-customer AI toggle UI, Customers-tab sync | ⛔ not started (admin `#` commands + pause veto already live from P2) |
| 5 · Engagement | Follow-ups, reminders, re-engagement (24h-window + template compliant) | ⛔ not started |
| 6 · Business Training | Knowledge base, products, FAQ, brand voice — all sheet-driven | ⛔ not started (data layer exists; `businessInfo` still placeholder — the current biggest quality gap) |
| 7 · Safety & Hardening | Quality-webhook kill switch, status-event processing, alert hardening, load | ⛔ not started |
| 8 · Delivery | Final exports, complete guide, full test-plan run, verification report | ⛔ not started |

**Gate rule (learned the hard way): a phase is "done" only when its TEST-PLAN section has
been run against the live bot and the results recorded — "built & validated" ≠ done.**

## Workflow naming

`WA-NN · Name — vX.Y.Z` on the instance ↔ `vX.Y.Z/WA-NN-name.json` in this folder.
Deployed copies are the source of truth; **`v1.1.1/` is the current recovery source**.
Never edit the live workflow with an n8n editor tab open elsewhere (last-write-wins
silently — see `tasks/lessons.md`). SUB-1 (`UauPWBGKfCHRD2SH`, 15 nodes) is the single
door for ALL outbound sends.
