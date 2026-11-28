# Messenger v2.0 Upgrade — Master Roadmap + Phase 0–1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Facebook Messenger bot into a production assistant that does everything the WhatsApp bot does — and more (images, voice, buttons/carousels, real human handoff, analytics) — without removing any existing behavior.

**Architecture:** Build `v2.0.0` as an **inactive copy** of the v1.0.3 draft (`ZSKPOlm1YpkAw9Sn`, which already has config cache, error lane, durable inbox, execution-scoped leases). Every change is an offline, idempotent `.mjs` transform over the workflow JSON with its own fixture test (existing repo pattern in `scripts/`), then pushed to the inactive copy, validated, and acceptance-tested on a separate webhook path before the Meta callback is switched. Live v1.0.1 (`Y2PjUf1n7qsvk8VW`) stays as the rollback.

**Tech Stack:** n8n (self-hosted, `vibeacademy.cloud`), n8n-mcp (local), Graph API **v26.0** Messenger Send API, OpenAI (`gpt-5.4-mini` chat / `gpt-5.4-nano` utility / vision + `whisper-1`), Google Sheets (workbook `1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac`), n8n Data Tables, Node 22 for offline tests.

**Spec / evidence (read with this plan):**
- Root-cause log of today's outage + live hotfixes: memory `messenger-page-id-gate`, backups in `audit/backups/`.
- Gap/bug audit (2026-10-22, from live executions + n8n source): summarized in §2 below.
- WhatsApp feature inventory (2026-10-22): summarized in §1 below.
- Messenger Platform v26 capability research (2026-10-22): summarized in §3 below.
- Prior docs: `audit/FEATURE-MATRIX.md`, `audit/CONFIG-COVERAGE.md`, `SETUP-AND-OPERATIONS.md`.

## Global Constraints

- **Never edit the live workflow** `Y2PjUf1n7qsvk8VW` during the upgrade (exception only: user-approved hotfixes, already done 2026-10-22). Build in a new inactive workflow.
- Graph API version comes from Config `messengerGraphApiVersion` (currently `v26.0`). **No `$env`, no `$vars`.**
- Secrets only via n8n credentials (`Messenger App Secret` crypto, `messenger-mybiz-bot` httpQueryAuth, `Google Sheets account`, OpenAI). Never in Sheets/Set/Code.
- Data Table **date columns accept ISO strings or `null` only** — never epoch-ms, never `''`.
- Any `$('Node').all()` on a node that may not have run must be guarded with `$('Node').isExecuted`.
- Every post-send side effect must be non-fatal (error output → `wa_errors`), and every path that acquires the customer lease must release it (success, veto, error lane).
- Webhook must ACK `200` in < 5 s (Meta unsubscribes the Page after ~1 h of failures).
- Messaging policy: reply freely within 24 h of the customer's last message; after that only `HUMAN_AGENT` tag (human-sent, ≤7 days, needs App Review) — **no automated promotional follow-ups after 24 h** (Bangladesh is not eligible for Marketing Messages; Recurring Notifications discontinued 2026-02-10).
- Page ID `1126406087214015` (text), App ID `920700863915655` (never in `messengerPageId`).
- Bot must answer within 30 s (Meta responsiveness policy); typing indicator re-sent if work > 15 s.
- Text replies < 2000 chars; quick replies ≤ 13 (title ≤ 20 chars); button template ≤ 3 buttons; carousel ≤ 10 cards.
- Customers write Bangla, Banglish and English — reply in the customer's language/script.

---

## 1. Feature matrix — WhatsApp (live) vs Messenger (live) vs v2 target

Key finding: **the WhatsApp bot is a text-only pilot**; most "features" in its Config are keys nothing reads. v2 must match its real features and exceed it.

| Feature | WhatsApp live | Messenger live (after 2026-10-22 hotfixes) | v2 target | Phase |
|---|---|---|---|---|
| Signed webhook + fast ACK | ✅ | ✅ | ✅ + durable inbox (v1.0.3) | 0 |
| Config cache (no Sheets read per message) | ✅ snapshot | ❌ 4 Sheets reads/msg | ✅ v1.0.3 snapshot | 0 |
| Dedupe | ✅ | ✅ | ✅ | — |
| Burst buffer → one reply | ✅ winner election | ✅ (hotfix: winner election) | ✅ | 0 |
| Lease / no double-replies | ⚠️ leaks | ✅ retry, ⚠️ leaks on crash | ✅ released on every path incl. error lane | 1 |
| Language detect (EN / Bangla / Banglish) + enforce | ✅ deterministic | ❌ always `UNKNOWN` | ✅ port WA detector + enforcement | 2 |
| Quick replies (sheet) | ✅ | ✅ exact match only | ✅ normalized match, language-aware | 2 |
| FAQ/Knowledge grounding | ✅ | ⚠️ substring matcher gives wrong answers | ✅ word-boundary, FAQ before product clarification | 2 |
| Product facts (price/stock) deterministic | ✅ | ⚠️ placeholder Products tab | ✅ real catalog, exact-match override | 2 |
| AI agent (structured output, confidence) | ✅ | ✅ (never runtime-proven) | ✅ + persistent memory of ALL replies, customer name, date/time, tone | 2 |
| Unsafe-output filter | ✅ | ⚠️ too broad ("whatsapp" → handoff) | ✅ narrowed | 2 |
| Image understanding (vision) | ❌ | ❌ | ✅ | 4 |
| Voice notes (transcription) | ❌ | ❌ | ✅ | 4 |
| Stickers/like/reactions | ❌ | ❌ ("unsupported" text) | ✅ friendly ack / ignore | 4 |
| Buttons / quick-reply chips | ❌ | ❌ | ✅ quick replies + button template | 3 |
| Product carousel with images | ❌ | ❌ | ✅ generic template from Products tab | 3 |
| Get Started / ice breakers / persistent menu | n/a | ❌ | ✅ Messenger Profile setup workflow | 3 |
| Typing / mark seen | ✅ combined | ⚠️ order wrong (never visible) | ✅ typing_on → delay → send, refresh > 15 s | 3 |
| Reply-to quote, reactions from Page | ❌ | ❌ | ✅ (react 👍 to "thanks") | 3 |
| Human handoff case + ack | ✅ | ✅ (hotfix: no crash, no permanent mute) | ✅ + Conversation Routing pass to Page Inbox | 5 |
| Operator alert | ⚠️ | ❌ admin PSID empty | ✅ Messenger alert + fallback channel (Telegram/email) | 5 |
| Owner manual-reply pause | ❌ (noOp) | ❌ | ✅ echo `app_id` ≠ ours → pause customer | 5 |
| Admin commands (#status #pause #resume #handoff #off/#on) | ✅ (reply bug) | ⚠️ unreachable | ✅ | 5 |
| STOP / START | ✅ | ✅ (hotfix: no crash) | ✅ + OptOuts tab sync | 6 |
| Daily caps | ✅ | ✅ v1.0.3 | ✅ | 0 |
| Lead capture | ✅ (no dedupe) | ✅ AI path only | ✅ dedupe + scoring + order intake (name/phone/address/product) | 6 |
| Conversations log | ✅ | ✅ outbound only | ✅ inbound + outbound, correct labels | 6 |
| Customers sheet sync | ❌ | ❌ | ✅ | 6 |
| Analytics_Log + Daily_Analytics | ❌ | ❌ | ✅ events + nightly aggregate | 6 |
| Follow-ups | ❌ | ❌ | ✅ **within 24 h only** (cart/lead nudge at ~20 h), opt-out aware, quiet hours | 6 |
| Delivery/read tracking | ✅ | ✅ (hotfix: direction) | ✅ watermark correlation (v1.0.3) | 0 |
| Error workflow / alerting | ✅ WA-03 | ❌ | ✅ v1.0.3 error lane + lease release | 1 |
| Go public (App Review) | n/a | Dev mode (testers only) | ✅ checklist, user-driven | 7 |

## 2. Known bugs to carry into v2 (status)

Fixed live 2026-10-22 and **must be ported into v2** (v1.0.3 has none of them): node-66 `event_timestamp`; epoch→ISO date writes (23/24/28/29/55/60/65); side-effect error routing → node 105; lease-busy retry 78a/b/c; 102 `isExecuted` guard; `''`→`null` date writes (23/24/28/30/85); 14 multi-line text + receipt direction; 70 winner election; 29 handoff honors `handoffPauseMinutes`.

Still open (fixed in v2 phases): H2 buffer drops `language_mode`, `msg_count_today`, `mid`, `event_id`, `business_scope_key`, `recipient_key`, `context_contract_version` (Phase 1) · H3 customer-visible setup text in fallbacks (Phase 1) · H5 lease release on crash + rows marked merged before lease (Phase 1; v1.0.3 partly) · H6 matcher wrong answers (Phase 2) · H7 contradictory business data (Phase 2, needs user data) · M1/M2 over-broad safety/handoff triggers (Phase 2) · M3 admin unreachable (Phase 5) · M4 reactions treated as messages (Phase 4) · M5 counter reset (v1.0.3) · M7 echo pause (Phase 5) · M8 typing order (Phase 3) · M9 prompt quality/memory (Phase 2) · M11 raw `verifyToken` in execution data (v1.0.3 allowlist).

## 3. Messenger Platform facts this build relies on (v26.0, researched 2026-10-22)

- Send: `POST https://graph.facebook.com/{ver}/{PAGE_ID}/messages`, `messaging_type: RESPONSE`, `message.metadata: "bot:<trace>"` (lets us recognize our own echoes).
- Inbound attachments: `message.attachments[].type` ∈ image/audio/video/file/sticker/fallback/…; `payload.url` is a short-lived CDN URL → **download in the same execution**. No location type.
- Echo: `message.is_echo:true`, `app_id`. Page Inbox app id `263902037430900`. Echo with foreign/missing `app_id` and no `bot:` metadata = human reply → pause bot for that customer.
- Handoff: `POST /{PAGE_ID}/pass_thread_control` `{recipient:{id}, target_app_id:263902037430900}`; webhook `messaging_handovers`; standby events when not owner.
- UX: quick replies (≤13, title ≤20), button template (≤3), generic carousel (≤10 cards, title/subtitle ≤80), image_grid (2–6), `sender_action` `typing_on|typing_off|mark_seen|react`, `reply_to:{mid}`.
- Profile: `POST /{ver}/me/messenger_profile` (`get_started`, `ice_breakers` ≤4, `persistent_menu` ≤20) — 10 calls / 10 min; only visible to app-role users until app is Live.
- User name: `GET /{PSID}?fields=first_name` needs "Business Asset User Profile Access" (App Review) → treat as optional.
- Window: 24 h standard; `HUMAN_AGENT` tag 7 days (human only, App Review); no compliant automated promo after 24 h for BD.
- Rate: 200 × engaged users / 24 h; audio/video sends 10/s.

## 4. Phases (master roadmap)

| Phase | Deliverable | Detailed plan |
|---|---|---|
| 0 | Inactive `v2.0.0 (BUILD)` = v1.0.3 + all 2026-10-22 hotfixes ported, test webhook path `fb-messenger-v2`, error data saved | **this document §5** |
| 1 | Reliability: lease always released (error lane), buffer carries every field, customer-safe fallback text | **this document §5** |
| 2 | Smart replies: language engine, matcher rewrite, real catalog, prompt + persistent full-history memory, narrowed safety | `plans/phase-2-smart-replies.md` (written before Phase 2 starts) |
| 3 | Rich UX: quick-reply chips, button template, product carousel, Get Started/ice breakers/menu, typing order, reactions | `plans/phase-3-rich-ux.md` |
| 4 | Media: image vision, voice transcription, sticker/like/reaction handling, honest video/file fallback | `plans/phase-4-media.md` |
| 5 | Human handoff: operator PSID, alert + fallback channel, echo pause, pass_thread_control, admin commands | `plans/phase-5-handoff-admin.md` |
| 6 | Business: leads dedupe/scoring, order intake, Customers/OptOuts sync, inbound log, analytics, 24 h-safe follow-ups | `plans/phase-6-business.md` |
| 7 | Acceptance suite, cutover (Meta callback → v2 path), rollback drill, App Review checklist | `plans/phase-7-acceptance.md` |

**User-provided inputs needed (bot keeps working without them; features stay off until provided):** real Products rows with `image_urls` (Phase 2/3), operator Messenger PSID (Phase 5 — obtained by the operator messaging the Page once), optional Telegram bot token/chat for fallback alerts (Phase 5), App Review submission (Phase 7).

---

## 5. Phase 0–1 Implementation Plan

### File structure

All paths relative to `real-workflows/messenger-ai-agent/`.

| File | Responsibility |
|---|---|
| `v2.0.0-build/FB-MESSENGER-CUSTOMER-AUTOMATION.json` | Source of truth for v2 (generated) |
| `scripts/lib/wf.mjs` | Shared helpers: load/save workflow JSON, `node(name)`, `patchCode(name, find, replace)` (exactly-once), `setColumn`, `connect`, `uuid` |
| `scripts/v2/port-hotfixes.mjs` | Phase 0: port all 2026-10-22 live hotfixes into v1.0.3-based JSON |
| `scripts/v2/test-port-hotfixes.mjs` | Fixture tests for the port |
| `scripts/v2/reliability.mjs` | Phase 1: field carry-over, lease release in error lane, safe fallback text |
| `scripts/v2/test-reliability.mjs` | Fixture tests for Phase 1 |
| `scripts/v2/build.mjs` | Runs all v2 transforms in order on `v1.0.3-candidate` JSON → writes `v2.0.0-build/…json` |
| `scripts/v2/harness.mjs` | Offline Code-node runner (`$`, `$input`, `isExecuted`, `$runIndex`) shared by tests |

### Task 0.1: Shared helpers + offline harness

**Files:** Create `scripts/lib/wf.mjs`, `scripts/v2/harness.mjs`, `scripts/v2/test-harness.mjs`

**Interfaces — Produces:**
- `load(path) → wf`, `save(path, wf)`
- `node(wf, name) → node` (throws if missing)
- `patchCode(wf, name, find, replace)` — throws unless `find` occurs exactly once
- `setColumn(wf, name, column, value)`
- `connect(wf, from, to, {output=0, input=0})`, `disconnect(wf, from, to, {output})`
- `runCode(src, {input, refs, runIndex=0}) → items` where `refs` maps node name → items; `$(n).isExecuted` true iff `n in refs`; `$(n).all()` throws `Node 'n' hasn't been executed` otherwise.

- [ ] **Step 1: Write failing test** `scripts/v2/test-harness.mjs`:

```js
import assert from 'node:assert/strict';
import { runCode } from './harness.mjs';
const out = runCode("return $('A').isExecuted ? $('A').all() : [{json:{none:true}}];", { input: [], refs: {} });
assert.deepEqual(out, [{ json: { none: true } }]);
assert.throws(() => runCode("return $('B').all();", { input: [], refs: {} }), /hasn't been executed/);
assert.equal(runCode('return [{json:{r:$runIndex}}];', { input: [], refs: {}, runIndex: 3 })[0].json.r, 3);
console.log('harness OK');
```

- [ ] **Step 2: Run** `node real-workflows/messenger-ai-agent/scripts/v2/test-harness.mjs` → FAIL (module not found).
- [ ] **Step 3: Implement** `scripts/v2/harness.mjs`:

```js
export function runCode(src, { input = [], refs = {}, runIndex = 0 } = {}) {
  const $ = (n) => ({
    get isExecuted() { return n in refs; },
    all() { if (!(n in refs)) throw new Error(`Node '${n}' hasn't been executed`); return refs[n]; },
    first() { return this.all()[0]; },
  });
  const fn = new Function('$input', '$', '$runIndex', '$execution', '$workflow', `return (()=>{${src}})()`);
  return fn({ all: () => input, first: () => input[0] }, $, runIndex, { id: 'test' }, { name: 'test' });
}
```

and `scripts/lib/wf.mjs` with the functions listed above (exactly-once guard: `if (code.split(find).length !== 2) throw new Error(...)`).
- [ ] **Step 4: Run** test → `harness OK`.
- [ ] **Step 5: Commit** `git add scripts/lib scripts/v2 && git commit -m "test(messenger): v2 offline harness and workflow helpers"`

### Task 0.2: Port the 2026-10-22 live hotfixes into the v1.0.3 base

**Files:** Create `scripts/v2/port-hotfixes.mjs`, `scripts/v2/test-port-hotfixes.mjs`; Read `v1.0.3-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json`, `audit/backups/*` (live after-state for reference).

**Interfaces — Consumes:** Task 0.1 helpers. **Produces:** `portHotfixes(wf) → wf` (idempotent).

Hotfix list (each must be located in v1.0.3 by **semantic anchor**, since v1.0.3 node names/code differ from v1.0.1; read the v1.0.3 node first, then patch):
1. Buffer prepare node carries `event_timestamp` in its content JSON.
2. Every Data Table write to a `date` column (`wa_state.last_inbound_at|paused_until`, `wa_message_status.event_timestamp`, `wa_handoffs.resolved_at`, `wa_admin_confirmations_p3.confirmed_at`) uses ISO via `DateTime.fromMillis(...)` or `null`.
3. Post-send side-effect Data Table/Sheets writes: `onError: continueErrorOutput` → shared `Log Side-Effect Failure` (wa_errors, itself `continueRegularOutput`).
4. Lease busy → retry budget (12 × 5 s) → wait → re-read lease; exhausted → log.
5. Handoff decide node: `isExecuted` guard on every cross-branch `$()` read.
6. Parser: `cleanText` for message text; receipt `page/psid` direction (only echoes come from the Page).
7. Winner+merge: no self-rebuild fallback; newest-message execution wins.
8. Handoff state: `ai_enabled:true`; `paused_until` = now + `handoffPauseMinutes` or `null`; reason `handoff_timed|handoff_requested`.

- [ ] **Step 1: Write failing tests** — for each hotfix, an assertion on the transformed JSON plus a behavioral `runCode` replay where it is a Code node. Reuse the proven fixtures from 2026-10-22 (`/tmp/.../scratchpad/test_hotfix2.mjs` logic): burst A stops / B merges `"Hi\nHey"`; keyword handoff with node 42 not executed builds a case; multi-line text survives; read receipt has `page_id === PAGE`, `psid === USER`. Static assertions: no Data Table date column value equals `''` or `"={{ $json.event_timestamp || ... }}"`; every side-effect node has `onError === 'continueErrorOutput'` and `main[1]` → `Log Side-Effect Failure`.
- [ ] **Step 2: Run** `node scripts/v2/test-port-hotfixes.mjs` → FAIL.
- [ ] **Step 3: Implement** `portHotfixes` using helpers; run on a deep copy of the v1.0.3 JSON.
- [ ] **Step 4: Run** tests → all PASS; run twice to prove idempotence (second run makes no change).
- [ ] **Step 5: Commit** `feat(messenger-v2): port 2026-10-22 live hotfixes into v1.0.3 base`

### Task 0.3: Build script + inactive v2 workflow on the instance

**Files:** Create `scripts/v2/build.mjs`; generate `v2.0.0-build/FB-MESSENGER-CUSTOMER-AUTOMATION.json`.

- [ ] **Step 1:** `build.mjs` = load v1.0.3 JSON → `portHotfixes` → rename workflow `FB Messenger · Customer Automation — v2.0.0 (BUILD, INACTIVE)` → webhook path `fb-messenger-v2` (verify the webhook node path) → settings `saveDataErrorExecution: "all"`, `saveDataSuccessExecution: "all"` during build (switch to `none` at cutover per v1.0.3 secrecy design) → write output.
- [ ] **Step 2:** Run all existing suites (`scripts/test-*.mjs`, `audit/readiness-probes.mjs` against the v2 JSON) + new v2 tests → all PASS.
- [ ] **Step 3:** `validate_workflow` (MCP) on the JSON → 0 errors.
- [ ] **Step 4:** `n8n_create_workflow` (inactive) from the JSON — **do not** reuse `ZSKPOlm1YpkAw9Sn`; record the new ID in this file and `SETUP-AND-OPERATIONS.md`.
- [ ] **Step 5:** `n8n_get_workflow` → diff node set + connections against the JSON (must be identical); `n8n_validate_workflow` → 0 errors.
- [ ] **Step 6: Commit** `feat(messenger-v2): inactive v2.0.0 build workflow`

### Task 1.1: Buffer carries every downstream field (H2)

**Files:** Create `scripts/v2/reliability.mjs`, `scripts/v2/test-reliability.mjs`.

- [ ] **Step 1: Failing test:** take node-22-equivalent output fixture with `language_mode:'BANGLISH_LATIN'`, `msg_count_today:4`, `mid:'m_1'`, `event_id:'e_1'`, `business_scope_key`, `recipient_key`, `context_contract_version`; run buffer-prepare → simulate Data Table row `{content: buffer_content_json}` → winner+merge; assert all seven fields equal the input on the merged item.
- [ ] **Step 2:** Run → FAIL (fields missing).
- [ ] **Step 3:** Patch buffer-prepare content JSON to include those fields; in winner+merge, recompute `language_mode` from the merged text only if absent.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `fix(messenger-v2): buffer carries language, counters and provider ids`

### Task 1.2: Lease always released — error lane (H5)

- [ ] **Step 1: Failing test (static + behavioral):** the v1.0.3 error lane (Error Trigger in same workflow) must contain a node that updates `wa_customer_leases_p3` to `state:'released', release_reason:'error_lane'` for the failed execution's `customer_key`/`lock_owner`; the lease row must also carry `execution_id` so the error lane can find it by `$json.execution.id`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement: acquire-lease writes `trace_id` = `<trace>:<executionId>` (v1.0.3 already execution-scopes the owner — reuse its field); error lane: Data Table `get` rows where `lock_owner` ends with `:<failedExecutionId>` → `update` released. Set Config `leaseSeconds` default 90 (crash ceiling) in the parser defaults.
- [ ] **Step 4:** Run → PASS. Instance check after Task 0.3 push: force an error on a test copy (disable credential on a post-lease node) → verify lease row `released` within one execution.
- [ ] **Step 5: Commit** `fix(messenger-v2): error lane releases customer lease`

### Task 1.3: Customer-safe fallback text (H3)

- [ ] **Step 1: Failing test:** with `messengerAdminPsid` empty and `needs_human:true`, the customer-visible `reply_text` must not contain `operator`, `configured`, `destination`, `PSID`, `admin`; must equal `handoffAckText` (Config) or the language-appropriate default; and **no pause** is written when no operator is configured.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Patch the AI-normalize/handoff-decide code: replace the internal message with `cfg.handoffAckText || DEFAULT_ACK[lang]`; gate pause on `cfg.messengerAdminPsid`.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5: Commit** `fix(messenger-v2): customer-safe handoff/fallback text`

### Task 1.4: Phase 0–1 acceptance on the inactive copy

- [ ] Push build (Task 0.3 Steps 3–5) with Phase 1 transforms included.
- [ ] Temporarily point Meta callback to `…/webhook/fb-messenger-v2` **only with the user's go-ahead** (it moves live traffic); otherwise run acceptance by activating v2 on its own path and sending signed test payloads is not possible without the App Secret → acceptance requires the callback switch. Record decision in this file.
- [ ] Acceptance messages (from an app-role account): `Hi`; `Hello` + newline + `price?`; `who are you`; `tomi ke`; two messages within 3 s (one merged reply); `STOP` then `START`; `talk to a human` (ack, bot keeps answering because `handoffPauseMinutes=0`).
- [ ] For each: execution trace shows send `provider_accepted:true`, lease `released`, no `wa_errors` rows except expected.
- [ ] Rollback: switch callback back to `fb-messenger-v1` (live v1.0.1 untouched).

---

## Status log

**2026-10-22**
- Live v1.0.1 hotfixes applied (user-approved): A/B/C + node-66 timestamp, then hotfix 2 (C1 handoff guard, C2 `''`→`null`, C3 multi-line text, M6 receipt direction, H1 winner election, H4 no permanent mute). Backups: `audit/backups/Y2PjUf1n7qsvk8VW-before-*.json`.
- Task 0.1 ✅ `scripts/lib/wf.mjs`, `scripts/v2/harness.mjs` (`node scripts/v2/test-harness.mjs`).
- Task 0.2 ✅ `scripts/v2/port-hotfixes.mjs` — 26 checks (`node scripts/v2/test-port-hotfixes.mjs`). Note: v1.0.3 already had receipt direction and bounded handoff pauses; winner election matches on `event_key` **or** `wamid` (buffer keys rows by `wamid || event_key`).
- Tasks 1.1–1.3 ✅ `scripts/v2/reliability.mjs` — 23 checks (`node scripts/v2/test-reliability.mjs`).
- Task 0.3 ✅ `node scripts/v2/build.mjs` (deterministic) → 160 nodes; existing safety probes 10/10 (`node audit/readiness-probes.mjs v2.0.0-build/FB-MESSENGER-CUSTOMER-AUTOMATION.json`).
  **v2 workflow on instance: `XdUtmM1YSfIRjoWW` (INACTIVE)**, webhook path `fb-messenger-v2`, errorWorkflow = itself, `n8n_validate_workflow` 0 errors, instance JSON == built JSON (nodes, params, credentials, connections).
- OpenAI credential `OpenAI account 156` proven with `gpt-5.4-mini` and `gpt-5.4-nano` (throwaway probe workflow, deleted).
- ⚠️ v1.0.3 `ZSKPOlm1YpkAw9Sn` uses the same path `fb-messenger-v2` — never activate both.
- Live evidence after hotfixes: execution 10479302 "Tomi ke" → AI reply accepted by Meta, lease released; 10479342 "কে তুমি" → accepted; echo + delivery/read events now arrive and process without errors. (Live replied to Banglish in Bangla script — fixed in v2 Phase 2.)
- **Phase 2 ✅** (`plans/phase-2-smart-replies.md`): `scripts/v2/snippets.mjs` (language engine + matcher, 41 checks), `scripts/v2/smart-replies.mjs` (nodes 22/74/19/42, memory 73b/73c/56c/56d, tone allowlists; 36 checks). New Data Table `messenger_turns` = `Yzi2QOKFb8zt5Yee`. Build 164 nodes pushed to `XdUtmM1YSfIRjoWW` (inactive), validate 0 errors, instance == build.
- **Phase 3 ✅** (`plans/phase-3-rich-ux.md`): `scripts/v2/rich-ux.mjs` (40 checks) — default chips (3 languages, `suggestionChipsOn`), product picture cards (`50b/50c`, real products with images only), AI `suggestions`/`show_products`, postback mapping (GET_STARTED / ORDER: / DETAILS:), early typing (`73d/73e`), typing_off bypassed, 👍 reaction to thanks (`50d/50e`, best-effort). Build 170 nodes pushed to `XdUtmM1YSfIRjoWW`, validate 0 errors, instance == build.
- `FB-03 · Messenger Profile Setup` = `9zmhlC834adV9lHm` (inactive, manual; owner runs once — changes the Page's Get Started / ice breakers / persistent menu). JSON: `v2.0.0-build/FB-03-MESSENGER-PROFILE-SETUP.json`.
- **Phase 4 ✅** (`plans/phase-4-media.md`): `scripts/v2/media.mjs` (34 checks) — photo vision, voice transcription (Bangla/English auto), like/sticker → AI with context, video/file/link honest notes, reactions ignored, CDN-only downloads, failure-safe. OpenAI transcribe + analyze proven via throwaway probe (deleted). Build 181 nodes pushed to `XdUtmM1YSfIRjoWW`, validate 0 errors, instance == build.
- **Phase 5 ✅** (`plans/phase-5-handoff-admin.md`): `scripts/v2/handoff-admin.mjs` (28 checks) — bot-tagged sends + echo app_id → no self-pause race; owner Page-inbox reply pauses customer; actionable operator alert; admin commands verified. Build 181 nodes pushed to `XdUtmM1YSfIRjoWW`, validate 0 errors, instance == build. Owner PSID = `26444707358529473`.
- **Phase 6 ✅** (`plans/phase-6-business.md`): leads (one row/customer, scored), orders + owner alert, customer profiles + hourly Customers sync, OptOuts + Analytics_Log, daily Daily_Analytics + owner summary, 24h-safe follow-ups (off until `followupsOn=TRUE`). 3 new Data Tables. 54 checks. Build 224 nodes pushed to `XdUtmM1YSfIRjoWW`, validate 0 errors, instance == build.
- **Phase 7 (in progress)** — `plans/phase-7-acceptance.md`: v2 activated 2026-10-22T17:02Z (owner-approved), Meta callback switched to `fb-messenger-v2` with a new verify token; 13-message acceptance passed end-to-end; four audits (execution, requirements, best practices, any-industry design); fixes `acceptance-fixes`, `audit-fixes`, `quality-fixes`, `runtime-fixes` deployed 2026-10-23 (235 nodes, 333 checks, validate 0 errors, published == build). Remaining gaps + owner actions listed there.
**2026-10-23 (Phase 8)**
- **Phase 7 ✅** fixes deployed (`plans/phase-7-acceptance.md`).
- **Phase 8 ✅** (`plans/phase-8-completion.md`): `scripts/v2/completion.mjs` (59 checks) + `sheet-doctor.mjs` (11) — Hindi, owner time zone, gpt-4o-transcribe voice, fixed media fallbacks, Config vision prompt, product photo sending, Customers-tab `ai_enabled` control + pause visibility, policy CRITICAL, nightly retention, every bot text/chip Sheet-editable, dead node 39 removed (MCP updates work again). Live 246 nodes, published == build, MCP validate 0 errors; 404 offline checks + 10/10 probes. FB-04 Sheet Doctor `l29loJ7VmSAXlFJJ` ran once (Config 61 → 127 rows). Guide: `SETUP-AND-OPERATIONS-V2.md`.
- **Phase 9 ✅** (`plans/phase-9-operations.md`): business hours, Orders tab + order-status answers + duplicate-order guard, setup-health warnings, gpt-6.1-sol / gpt-6-luna via Responses API. Live 254 nodes; 453 checks.
- Push tool: `python3 scripts/v2/push.py <label>` (backup → PUT → published == build).
- Next: owner re-test → errors-only execution saving → owner decisions on `plans/ANY-INDUSTRY-PRODUCT-DESIGN.md`. Task 1.4 / Phase 2 runtime acceptance still needs the user's go-ahead to point the Meta callback at `fb-messenger-v2`.

## Self-review

- Coverage: every row of §1 maps to a phase; every open bug in §2 maps to a phase/task.
- Phases 2–7 intentionally get their own detailed plans (separate subsystems per writing-plans scope rule); each must be written before its phase starts, with full test code.
- Constraint check: no `$env`/`$vars`; dates ISO/null; inactive build; v26.0 via Config.
