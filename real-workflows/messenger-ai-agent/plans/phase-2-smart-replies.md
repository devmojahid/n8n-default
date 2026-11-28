# Phase 2 — Smart Replies Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** The bot answers in the customer's language (Bangla script / Banglish / English), never gives a confident wrong canned answer, remembers the whole conversation (every reply kind, survives restarts), and uses the owner's tone settings.

**Architecture:** One offline transform `scripts/v2/smart-replies.mjs` (run by `build.mjs` after `portHotfixes` and `reliability`). Shared logic lives in `scripts/v2/snippets.mjs` as **source strings** injected into Code nodes (22, 74, 42, 73c) so behavior is identical everywhere and unit-testable offline. Memory is a new Data Table `messenger_turns` (`Yzi2QOKFb8zt5Yee`: customer_key, role, text, kind, language, trace_id, ts[date]).

**Spec:** `../MESSENGER-V2-UPGRADE-PLAN.md` §1 rows "Language", "Quick replies", "FAQ", "Product facts", "AI agent", "Unsafe filter"; bugs H6, H7 (partial), M1, M2, M9.

## Global Constraints
- All Global Constraints of the master plan apply (inactive build, ISO/null dates, `isExecuted` guards, side effects non-fatal).
- Sheet answers (FAQ/quick replies) are English or Bangla script; a deterministic answer is only sent when its script matches the customer's language mode — otherwise the AI answers (it has the same FAQ in its prompt).
- Placeholder products (`name` starts with "Sample" or `image_urls` on `example.com`) are ignored everywhere.
- Asking whether the bot is a human/bot is an identity question, never a handoff.

## Evidence (live data, 2026-10-22)
- Quick_Replies rows carry `language` = `en|bn`; "hello" exists in both languages.
- Knowledge keywords include generic words (`time`, `open`, `Dhaka`) → old substring matcher mis-answers ("delivery time" → opening hours).
- Products tab: only active row is "Sample T-Shirt (Red)" (placeholder); real catalog is in `businessInfo`.
- v1.0.3 language detector: `tomi ke` → ENGLISH. WhatsApp detector also misses `tomi`, `ke`, `kemon`, `bhai`.
- `brandTone` / `extraInstructions` are dropped by the config allowlists in node 14 and `Cache · Build Complete Snapshot`.
- Model `gpt-5.4-mini` replies correctly in Bangla script (probe 2026-10-22).

## Tasks

### Task 2.1 — Language engine (`snippets.mjs: LANGUAGE`)
`detectLanguage(text, prior) → 'BANGLA_SCRIPT'|'BANGLISH_LATIN'|'ENGLISH'|'MIXED'|'UNKNOWN'`, `langKey(mode) → 'bn'|'banglish'|'en'`, `say(key, mode, cfg)` canned texts in 3 languages (unsupported, fallback, noOperator, handoffAck, optOut, optIn, inStock, outOfStock).
- [ ] Tests: `tomi ke`→BANGLISH, `who are you`→ENGLISH, `dam koto`→BANGLISH, `price koto`→BANGLISH, `hi vai`→BANGLISH, `Hi`→ENGLISH, `আপনি কে`→BANGLA_SCRIPT, `ok` with prior BANGLISH→BANGLISH, `reply in bangla`→BANGLA_SCRIPT, `english e bolen`→ENGLISH; `say('fallback','BANGLISH_LATIN')` is Latin-only; `say('handoffAck','ENGLISH',cfg)` uses `cfg.handoffAckText`.

### Task 2.2 — Matcher (`snippets.mjs: MATCH`) used by nodes 22 and 74
`pickQuick(text, rows, mode)`: exact/contains on **word boundaries**; prefer row whose `language` matches mode (`en` for ENGLISH; `bn` for Bangla/MIXED/Banglish); no language match → `null` (AI answers). `pickFaq(text, rows, mode)`: boundary keyword hits, strong only if exact question, multi-word key, ≥2 hits, or ≤4-token message; ties → `null`; answer script must match mode. `pickProduct(text, products, mode)`: all name tokens on boundaries or exact id; placeholders ignored; reply templated per language.
- [ ] Tests: `hello`(EN)→EN greeting row; `হ্যালো`→bn row; `salam`→bn row; `thanks`→EN; `ধন্যবাদ`→null (no bn row → AI); `how much is delivery`→delivery FAQ; `is cod available`→payment FAQ; `delivery time`→null (tie); `promo code`→null (no `cod` substring hit); `what time do you open`→hours; Bangla question → null (answers are English); placeholder product never matched; product list never sent while only placeholders exist.

### Task 2.3 — Routing (node 22)
Replace `language()`/`quickMatch()` with snippets; language computed before quick match; handoff keywords on boundaries; regex requires request phrasing; identity questions excluded; `unsupported` reply via `say('unsupported')`; opt-out/opt-in confirmations via `say` for non-English.
- [ ] Tests (runCode on node 22 with fixture state): `are you human?`→ai; `talk to a human`→handoff; `ami manusher sathe kotha bolte chai`→handoff; `tomi ke`→ai + BANGLISH_LATIN; `Hi`→quick.

### Task 2.4 — Persistent conversation memory
Nodes: `73b · Read Conversation Memory` (get, `customer_key` eq, `orderBy createdAt DESC`, `limit 24`, alwaysOutputData, continueRegularOutput) → `73c · Attach Conversation Memory` (restores items from node 73, attaches chronological `conversation_history`, fills `UNKNOWN` language from last user turn) → 74. After accepted send: `56c · Build Memory Rows` (only `buffer_consolidated` turns; user + bot rows) → `56d · Remember Turn` (insert, side-effect routed). Disconnect + disable in-process `39 · Messenger Memory`.
- [ ] Tests: wiring; 73c ordering + window; language fill; 56c emits exactly 2 rows with ISO `ts`, skips control replies.

### Task 2.5 — Prompt (node 19)
Language contract per mode, Dhaka date/time, `brandTone`, `extraInstructions`, policy, FAQ, real products (no placeholders), conversation history, honesty + brevity + lead rules; customer text **not** duplicated into the system prompt. Allowlists (node 14 + cache snapshot) include `brandTone`, `extraInstructions`.
- [ ] Tests: prompt contains contract for BANGLISH, history lines, tone; excludes placeholder product and raw customer message line.

### Task 2.6 — Normalize AI (node 42)
Unsafe gate only for secrets/prompt leaks (not "WhatsApp"/"phone number"); script enforcement (Bangla ↔ Latin) → language-correct fallback **without** handoff; all fallbacks via `say`.
- [ ] Tests: reply mentioning WhatsApp passes; leaked `system prompt` blocked; Latin reply to BANGLA_SCRIPT → Bangla fallback, `needs_human=false`; no-operator handoff text in Banglish for Banglish customer.

### Task 2.7 — Build, push, verify
- [ ] `build.mjs` adds `smartReplies`; all suites green; readiness probes 10/10.
- [ ] Push to `XdUtmM1YSfIRjoWW` (update, still inactive); `n8n_validate_workflow` 0 errors; instance JSON == built JSON.
