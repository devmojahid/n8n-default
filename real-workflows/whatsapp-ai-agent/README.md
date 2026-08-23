# WhatsApp AI Customer Automation Agent

> **Current runtime authority (2026-08-23):** The single customer-facing
> Golden is `2pCu0eK2LPUGQngX`. Its current saved and published version is
> `70136b15-813b-4ab5-8a57-dfa714eb42a3`. Older WA-01/SUB-1/WA-03/WA-04
> activation tables and phase labels below are historical setup context, not
> current deployment instructions. Use
> `../../tasks/WHATSAPP-MASTER-READONLY-AUDIT-LEDGER.md` for the current release
> gate. Do not publish, activate, or restore from this README.

Supervised small-business WhatsApp text pilot for one business. The current release
boundary covers the active inbound text path, buffered replies, quick replies, AI/text
handling, opt-out controls, configuration cache, and manual human fallback. Media,
proactive follow-ups/re-engagement, automatic owner echo, multi-tenant operation,
enterprise scale, guaranteed delivery, and million-user capacity are not current
release claims. See `tasks/CURRENT-RELEASE-CAPABILITY-MATRIX.md` for evidence-backed
status and limits. Built on n8n (`vibeacademy-cloud`).

## Current release boundary — reconciled 2026-08-14

`CURRENT_RELEASE_SCOPE = SUPERVISED_SMALL_BUSINESS_PILOT` and the release is **not yet
accepted as an unrestricted production guarantee**. The current live product source
promotion is present in `__products`, while the post-promotion PRODUCT-A through
PRODUCT-F customer/provider matrix remains pending. Phase-3 media workflows remain
inactive by owner decision. The original plan is preserved as `TARGET VISION / NOT
CURRENT RELEASE EVIDENCE`.

The canonical Prompt-2 capability matrix is at
`../../tasks/CURRENT-RELEASE-CAPABILITY-MATRIX.md` from the repository root.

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

## Phase tracker (honest status — updated 2026-08-01)

| Phase | Scope | Status |
|---|---|---|
| 0 · Preflight & Research | 12-agent research sweep, confirmed versions, architecture | ✅ done 2026-07-22 (ARCHITECTURE.md corrected 2026-07-28) |
| 1 · Foundation | Gateway (verify/HMAC/ack/parse/dedupe), Config Sync, Error Handler, Maintenance, Sheet templates, setup guide | ✅ built · ✅ verify/HMAC/config-sync live-proven · ✅ unsigned 401 exec `6017047` · ✅ maintenance `6016218` · ✅ fresh signed inbound `6038991` · ⏳ remaining live regressions |
| 2 · Core Engine | SUB-1 paced sender, gates (opt-out/admin/pause/spam), debounce buffer, quick replies, AI brain + memory + structured output, handoff + admin alert, leads + logging, caps | ✅ built · ✅ fresh quick-reply regression `6038991`, SUB-1 send `6038998`, status callbacks `6039002`/`6039003`/`6039006` · ⏳ AI/Bangla/burst/memory/opt-out/handoff regressions still required |
| 3 · Media Intelligence | Voice→STT, image analysis, image+text, Products sync, deterministic product image sending, status persistence | 🟡 inactive live build complete: SUB-2 `6Ge4MJ3DgB9xKEYo`, WA-01 `c4ln9FOjjUP30MsP`, WA-04 `zmfxTteR1sTrjvvX` · ✅ 62/62 offline · ✅ isolated primary + fallback runtime: OpenAI OGG/Opus `6022041`/SUB-2 `6022043`, OpenAI vision `6022030`/SUB-2 `6022033`, Gemini audio `6022021`, Gemini vision `6022360`, forced STT fallback `6038198`, forced vision fallback `6038404` · ⛔ real-customer acceptance, Products data, regressions, and cutover pending |
| 4 · Handover & Control | Owner-reply pause + auto-resume, per-customer AI toggle UI, Customers-tab sync | ⛔ not started (admin `#` commands + pause veto already live from P2) |
| 5 · Engagement | Follow-ups, reminders, re-engagement (24h-window + template compliant) | ⛔ not started |
| 6 · Business Training | Knowledge base, products, FAQ, brand voice — all sheet-driven | ⛔ not started (data layer exists; `businessInfo` still placeholder — the current biggest quality gap) |
| 7 · Safety & Hardening | Quality-webhook kill switch, status-event processing, alert hardening, load | ⛔ not started |
| 8 · Delivery | Final exports, complete guide, full test-plan run, verification report | ⛔ not started |

**Gate rule (learned the hard way): a phase is "done" only when its TEST-PLAN section has
been run against the live bot and the results recorded — "built & validated" ≠ done.**

## Workflow naming

`WA-NN · Name — vX.Y.Z` on the instance ↔ `vX.Y.Z/WA-NN-name.json` in this folder.
Deployed copies are the source of truth; **`v1.1.1/` remains the production recovery source**.
Phase-3 inactive live workflows and their exact blockers are recorded in `v1.2.0-phase3/README.md`.
Never edit the live workflow with an n8n editor tab open elsewhere (last-write-wins
silently — see `tasks/lessons.md`). SUB-1 (`UauPWBGKfCHRD2SH`, 15 nodes) is the single
door for ALL outbound sends.
