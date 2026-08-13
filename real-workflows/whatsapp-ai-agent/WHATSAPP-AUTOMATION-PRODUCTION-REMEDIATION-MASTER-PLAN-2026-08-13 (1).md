# WhatsApp Automation Production Remediation — Master One-by-One Plan

**Prepared:** 2026-08-13  
**Project:** n8n + Meta WhatsApp Cloud API + AI + Google Sheets / Data Tables + Phase-3 media candidates  
**Primary goal:** Preserve the currently working text bot, then remove production blockers in a controlled order without an uncontrolled rebuild.

---

## 1. What “100% complete” means for this project

Do **not** use “100% perfect forever” as the engineering target. Production systems change because Meta, n8n, AI models, credentials, quotas, business data, and traffic change.

Use this definition instead:

> **100% release-gate complete = every applicable P0 blocker is closed with live evidence, every mandatory production checklist item passes, every feature you advertise has an accepted test record, rollback is proven, and the exact deployed artifact matches the approved release manifest.**

P1 and P2 items are then closed according to the release scope. Enterprise/multi-tenant/million-user claims require their own later gates.

---

## 2. The most important decision: do NOT rebuild everything

Your bot already has a working text path. Preserve it.

**Safe strategy:**
1. Freeze the currently working production baseline.
2. Build and test changes on inactive/staging copies.
3. Change **one bounded issue at a time**.
4. Prove the issue with acceptance tests.
5. Run regression tests.
6. Canary the change.
7. Promote only with explicit human approval.
8. Keep instant rollback to the last proven release.

Never give Codex a prompt like: **“Fix everything and make it production ready.”**

---

## 3. Current honest project position

Based on the supplied README, TEST-PLAN, changelog, audits, and real-project verdict:

- **Phase 0 — Research/Preflight:** complete.
- **Phase 1 — Foundation:** built and partly runtime-proven; several live regressions still open.
- **Phase 2 — Core text engine:** built and the quick-reply/send path works; AI/Bangla/burst/memory/opt-out/handoff tests remain open.
- **Phase 3 — Media:** strong inactive candidate; offline/provider tests exist, but real WhatsApp customer acceptance and cutover are pending.
- **Phase 4 — Handover & Control:** not complete.
- **Phase 5 — Engagement:** not complete.
- **Phase 6 — Business Training:** not complete; `businessInfo` is still a major quality gap.
- **Phase 7 — Safety & Hardening:** not complete.
- **Phase 8 — Delivery:** not complete.

The live text bot working today is valuable. Treat it as the **golden baseline**, not something to rewrite casually.

---

# 4. Golden operating rules for EVERY Codex task

- [ ] Start **read-only**.
- [ ] Identify the exact n8n environment and base URL.
- [ ] Identify exact workflow ID, active state, published version, draft version, and current hash.
- [ ] Compare them with the release manifest.
- [ ] Close stale n8n editor browser tabs before management writes.
- [ ] Never expose/copy secrets or customer messages.
- [ ] Export/backup the exact current workflow before the first write.
- [ ] Make the change on an inactive/staging copy first.
- [ ] Change only the named issue; preserve unrelated logic.
- [ ] Use a feature flag / kill switch where possible.
- [ ] Validate structure, but never treat green validation as proof.
- [ ] Run customer-visible/runtime tests for the exact path changed.
- [ ] Run required regression tests.
- [ ] Record execution IDs and sanitized evidence.
- [ ] Test rollback before production promotion.
- [ ] Require explicit human approval before activation/publishing in production.
- [ ] Re-read/export/hash the final deployed workflow after promotion.
- [ ] Update release manifest, changelog, test plan, and issue status.
- [ ] If anything differs from the expected baseline, STOP instead of guessing.

---

# 5. FIRST 3 DAYS — do this before fixing big architecture issues

## Day 1 — Freeze and identify the exact live truth

**Do not change customer behavior.**

- [ ] Temporarily stop new feature development.
- [ ] Use live n8n/local MCP read-only tools to list the current workflow inventory.
- [ ] Create `release-manifest.json` with every current workflow:
  - workflow name
  - immutable workflow ID
  - active/inactive
  - published version ID
  - draft version ID
  - node count
  - n8n version
  - export SHA-256
  - dependencies/subworkflows
  - current model IDs
  - current Graph API version
  - current Data Table IDs/schema versions
  - config snapshot/version
  - last accepted execution IDs
  - rollback export path/hash
- [ ] Clearly label historical exports as historical.
- [ ] Clearly label all Phase-3 workflows: `INACTIVE CANDIDATE — DO NOT ACTIVATE`.
- [ ] Export exact active/published workflows.
- [ ] Back up Data Tables and business Sheet safely.
- [ ] Create a release folder for the golden baseline.

**Exit gate:** A fresh operator can identify and restore the exact current production baseline without guessing.

---

## Day 2 — Prove rollback and staging

- [ ] Create/use a non-production staging n8n environment.
- [ ] Import the golden baseline there.
- [ ] Verify IDs/credential references without copying secrets into files.
- [ ] Run basic structural validation.
- [ ] Prove rollback from a deliberately harmless test change.
- [ ] Create a promotion rule: `dev -> staging -> canary -> production`.
- [ ] Confirm Codex cannot silently write to production without approval.

**Exit gate:** One bad staging change can be reverted to the golden baseline quickly and predictably.

---

## Day 3 — Record the CURRENT text baseline before refactoring

Run the current TEST-PLAN against the existing working release and fill every result that can safely be tested now.

### Phase-1 baseline tests
- [ ] 1.1 Meta verification
- [ ] 1.2 valid signature path
- [ ] 1.3 unsigned -> 401
- [ ] 1.4 end-to-end text reply
- [ ] 1.5 dedupe drop
- [ ] 1.6 `botOn` master switch
- [ ] 1.7 Sheet -> cache -> reply
- [ ] 1.8 error handler
- [ ] 1.9 maintenance
- [ ] 1.10 cache-erasure guard

### Phase-2 baseline tests
- [ ] 2.1 quick reply / zero-token path
- [ ] 2.2 burst -> one reply
- [ ] 2.3 mid-merge arrival
- [ ] 2.4 AI + memory
- [ ] 2.5 structured output
- [ ] 2.6 admin commands
- [ ] 2.7 opt-out / opt-in
- [ ] 2.8 Bangla end-to-end
- [ ] 2.9 spam heuristic
- [ ] 2.10 global cap
- [ ] 2.11 SUB-1 failure path

**Important:** A failing test is not a disaster. It becomes a measured baseline issue. Do not “fix while testing”; finish evidence collection first unless customer safety is at risk.

**Exit gate:** You have a dated baseline report with customer-visible results + execution IDs.

---

# 6. MASTER EXECUTION ORDER

This is the order I recommend using for your one-by-one Codex prompts.

## WAVE 0 — Release identity, backup, rollback, and scope lock

**Why first:** If Codex edits the wrong version, every later fix can make the project worse.

- [ ] W0.01 Build the canonical current-live workflow manifest from live MCP truth.
- [ ] W0.02 Record exact active/inactive + published/draft versions.
- [ ] W0.03 Hash every production export.
- [ ] W0.04 Back up current Data Tables / Sheets schema.
- [ ] W0.05 Prove restore in staging.
- [ ] W0.06 Add deployment lock / production approval rule.
- [ ] W0.07 Mark all historical and inactive files explicitly.
- [ ] W0.08 Pin current Graph API + AI model IDs in the manifest.
- [ ] W0.09 Define the product claim for this release: **one-business text production first**.
- [ ] W0.10 Define issue states: `OPEN -> IMPLEMENTED-STAGING -> TESTED -> CANARY -> ACCEPTED -> CLOSED`.

**Exit gate:** One authoritative baseline is restorable.

---

## WAVE 1 — Prove the current text system and close easy regressions

- [ ] Complete every remaining Phase-1 test.
- [ ] Complete Phase-2 tests 2.2–2.11.
- [ ] Build signed fixtures for English, Bangla, mixed language, emoji, malformed payloads, multi-event payloads.
- [ ] Record expected vs actual behavior and execution IDs.
- [ ] Create the minimum regression pack.

### Minimum regression pack
After any **WA-01** change: 1.4 + 2.1 + 2.2 + 2.8.  
After any **SUB-1** change: 1.4 + 2.11.  
After any **WA-04** change: 1.6 + 1.7 + 1.10.

**Exit gate:** Current text behavior is reproducible and regression-protected.

---

## WAVE 2 — Make inbound WhatsApp delivery safe and durable

**Goal:** A valid inbound customer event is neither lost nor processed twice.

### W2.01 Exact-byte HMAC verification
- [ ] Verify HMAC against exact raw request bytes before parsing/normalization.
- [ ] Add Unicode/Bangla/emoji/whitespace/escaped-character fixtures.
- [ ] Invalid/missing signatures fail closed.

### W2.02 Request-edge validation
- [ ] Content type allowlist.
- [ ] Body size limits.
- [ ] Minimum schema validation.
- [ ] Fast invalid-request rejection.

### W2.03 Durable inbox-before-ACK
- [ ] Persist accepted inbound events before returning successful acknowledgement.
- [ ] Use a stable unique event key.
- [ ] Track state, attempts, timestamps, retry time.

### W2.04 Atomic deduplication
- [ ] Replace `check then insert` races with a unique constraint / atomic claim.
- [ ] Keep default dedupe horizon safely beyond Meta retry period; 8–10 days is the audit recommendation unless your policy dictates a different design.

### W2.05 Worker claim + retry + DLQ
- [ ] Atomic claim/lease.
- [ ] bounded retry.
- [ ] permanent failure state.
- [ ] dead-letter storage.
- [ ] idempotent replay.

### Required failure tests
- [ ] duplicate event arriving concurrently
- [ ] 2/5/20 concurrent same-phone messages
- [ ] n8n restart after inbound persistence
- [ ] crash after ACK boundary
- [ ] replay after several days
- [ ] batched webhook

**Exit gate:** No accepted test event is lost or processed twice.

---

## WAVE 3 — Make outbound delivery idempotent and ordered

**Goal:** Never double-send because of restart, timeout, race, or retry.

- [ ] W3.01 Durable outbound intent/outbox.
- [ ] W3.02 Unique idempotency key per outbound intent.
- [ ] W3.03 Atomic sender claim/lease.
- [ ] W3.04 Per-customer FIFO ordering / lock.
- [ ] W3.05 Transactional global/phone/customer/cost caps.
- [ ] W3.06 Retry policy: backoff + jitter + Retry-After + max attempts.
- [ ] W3.07 Circuit-breaker handling.
- [ ] W3.08 Link Graph `wamid` to exactly one outbox record.
- [ ] W3.09 Idempotent sent/delivered/read/failed status ledger.
- [ ] W3.10 Duplicate/out-of-order status tests.

**Exit gate:** Restart/timeout/concurrency tests cannot double-send, reorder a customer conversation, or silently exceed caps.

---

## WAVE 4 — Configuration, errors, monitoring, and recovery

- [ ] W4.01 Validated immutable config snapshots with checksum/version.
- [ ] W4.02 Atomic activation pointer + rollback.
- [ ] W4.03 Pin `config_version` per turn.
- [ ] W4.04 Config age/sync failure alerts.
- [ ] W4.05 Classify every continue-on-error path.
- [ ] W4.06 Typed soft-error envelopes and metrics.
- [ ] W4.07 Correlation IDs across workflows.
- [ ] W4.08 External/synthetic webhook canary.
- [ ] W4.09 Independent alert channel with severity/redaction/dedupe.
- [ ] W4.10 Metrics/dashboard: ingress, duplicate, queue age, latency, AI, sends, failures, handoffs, config age, DLQ.
- [ ] W4.11 Safe DLQ replay with preview/approval/idempotency.
- [ ] W4.12 Runbooks linked from alerts.

**Exit gate:** Every injected critical dependency failure is detected, retained, explainable, and recoverable.

---

## WAVE 5 — WhatsApp policy, consent, opt-out, templates, and human handoff

### Consent evidence
Store customer, purpose/category, source, proof reference, timestamp, locale, withdrawal, and template eligibility.

### Hard outbound policy gate
Before **every** outbound intent:
- [ ] opted out? -> block
- [ ] allowed purpose?
- [ ] 24-hour service window open?
- [ ] free-form permitted?
- [ ] otherwise approved template required
- [ ] correct template category/language
- [ ] quiet hours
- [ ] customer cap

### Closed-loop handoff state machine
`bot_active -> handoff_requested -> assigned -> human_active -> resolved -> bot_resumed`

- [ ] Store owner/reason/priority/SLA/timestamps.
- [ ] Verified human owner echo detection.
- [ ] Per-customer pause TTL.
- [ ] Explicit pause/resume.
- [ ] No AI double-reply while human active.
- [ ] Independent handoff alert.
- [ ] Account/quality event incident handling.

**Exit gate:** Full policy matrix passes + one complete handoff drill from request to resolution/resume.

---

## WAVE 6 — Business grounding and AI safety/quality

### Complete business data before activation
- [ ] business name/description
- [ ] location/service area
- [ ] hours/time zone
- [ ] contact/escalation path
- [ ] supported languages
- [ ] products/services
- [ ] pricing source rule
- [ ] returns/refunds
- [ ] delivery
- [ ] warranty
- [ ] privacy link
- [ ] prohibited claims
- [ ] handoff hours
- [ ] owner + review date per knowledge item

### No-invention contract
The AI must not invent price, stock, delivery promises, order state, refund/return commitments, warranty, or business policy. Unknown/stale/conflicting facts -> safe escalation.

### Prompt-injection defenses
Treat customer messages, media transcripts, Sheet cells, retrieved docs, URLs, catalog text, and web content as **untrusted data**.

- [ ] trusted instruction boundary
- [ ] action allowlist
- [ ] structured-output schema allowlist
- [ ] sensitive actions deterministic/tool-backed
- [ ] human approval when needed
- [ ] adversarial tests

### Shared conversation state
- [ ] tenant + phone number ID + customer ID key
- [ ] distributed lock/ordered queue
- [ ] bounded retention
- [ ] reset/delete behavior
- [ ] isolation/poisoning tests

### Evaluation corpus
English, Bangla, mixed Bangla-English, Hindi if advertised, emoji, long/ambiguous messages, unsupported questions, malicious instructions, hallucination probes, escalation cases.

**Exit gate:** Business-answer quality, hallucination, injection, language, and escalation thresholds pass.

---

## WAVE 7 — Rebase and release Phase-3 voice/image/products safely

**Do not activate the existing Phase-3 candidate directly. Rebase it on the corrected foundation first.**

- [ ] W7.01 Inherit new inbox/dedupe/outbox/status/config/error/privacy controls.
- [ ] W7.02 Preserve binary/MIME/codec/size validation.
- [ ] W7.03 Verify current provider/model IDs and account-level access in staging.
- [ ] W7.04 Verify quotas/cost/timeouts/data controls/fallback eligibility.
- [ ] W7.05 Real English voice note.
- [ ] W7.06 Real Bangla voice note.
- [ ] W7.07 Mixed-language voice.
- [ ] W7.08 OGG/Opus + corrupt + oversize audio.
- [ ] W7.09 Image no caption / native caption / separate text.
- [ ] W7.10 JPEG/PNG + corrupt/renamed/oversize.
- [ ] W7.11 Expired media URL behavior.
- [ ] W7.12 Multi-media/burst behavior.
- [ ] W7.13 Provider 429/timeout/5xx bounded fallback.
- [ ] W7.14 Permanent error no fallback loop.
- [ ] W7.15 Unsupported sticker/video/document routing.
- [ ] W7.16 Product schema/duplicates/inactive/out-of-stock/stale-price tests.
- [ ] W7.17 Product URL/domain/image validation.
- [ ] W7.18 Product download -> upload -> send -> status -> cleanup.
- [ ] W7.19 Unknown/hallucinated product ID blocked.
- [ ] W7.20 Temporary media + transcript deletion.
- [ ] W7.21 Canary internal -> tiny pilot -> gradual rollout.
- [ ] W7.22 Instant rollback to text-only.

**Exit gate:** Signed real-customer media acceptance report + owner approval.

---

## WAVE 8 — Engagement / follow-ups / reminders / re-engagement

Only after W5 policy engine + W3 outbox are proven.

- [ ] policy-safe scheduler
- [ ] consent purpose check
- [ ] opt-out suppression
- [ ] service-window calculation
- [ ] approved template outside 24h
- [ ] quiet hours
- [ ] max followups per customer
- [ ] marketing/quality limits where applicable
- [ ] campaign kill switch
- [ ] template lifecycle/rejection tracking
- [ ] schedule idempotency/cancellation/status reconciliation

**Exit gate:** No follow-up bypasses consent, opt-out, template, quiet-hours, or idempotency rules.

---

## WAVE 9 — Privacy, security, deletion, and tenant isolation

### Privacy/data governance
- [ ] data inventory
- [ ] purpose/access/retention/deletion for every stored field
- [ ] vendor/subprocessor register
- [ ] execution-data pruning/redaction
- [ ] customer data export/deletion
- [ ] do-not-contact suppression proof

### Secrets
- [ ] no secrets in Sheets/workflow JSON/Markdown/prompts/git/screenshots/logs
- [ ] separate dev/staging/prod credentials
- [ ] least privilege
- [ ] rotation procedure
- [ ] secret scanning

### Tenant isolation — required before multi-business launch
- [ ] tenant-aware IDs/queries/logs/prompts/metrics/storage
- [ ] tenant-specific credentials
- [ ] cross-tenant negative tests
- [ ] memory/catalog isolation
- [ ] tenant quotas/cost controls/audit events

### Threat model
- [ ] prompt injection
- [ ] webhook forgery/replay
- [ ] admin command abuse
- [ ] media abuse
- [ ] catalog poisoning
- [ ] credential theft
- [ ] data exfiltration
- [ ] replay/DLQ abuse
- [ ] cross-tenant access

**Exit gate:** Privacy/deletion/security/isolation tests pass for the release scope.

---

## WAVE 10 — Scale, load, backpressure, backup, and disaster recovery

Do this **after one-business correctness is proven**.

### Target data plane for serious scale
- PostgreSQL: inbox, outbox, status, state, consent, config versions, handoff, audit.
- Redis: distributed locks, debounce tokens, rate limits, queue coordination.
- n8n queue mode: worker scaling.
- Object storage: temporary encrypted media lifecycle.
- Sheets/admin UI: human config/approval, not transactional truth.

### Load/chaos tests
- [ ] average/peak/burst traffic
- [ ] 2–20 same-customer concurrency
- [ ] many-customer concurrency
- [ ] downstream latency
- [ ] 429/provider outage
- [ ] DB/Redis/worker restart
- [ ] queue backlog recovery

Measure throughput, p95/p99 latency, duplicate/loss, queue depth/age, utilization, provider errors, and cost.

### DR
- [ ] define RPO/RTO
- [ ] automated backups
- [ ] clean-instance restore drill
- [ ] rollback drill
- [ ] documented runbook

**Exit gate:** Capacity and recovery tests pass at the traffic level you actually plan to sell.

---

## WAVE 11 — Release engineering, onboarding, and delivery

- [ ] dev/staging/prod promotion chain
- [ ] CI JSON/schema/connection/expression tests
- [ ] diff highlighting triggers/credentials/code/schema/API changes
- [ ] production approval gate
- [ ] post-deploy export + hash comparison
- [ ] rollback package
- [ ] onboarding preflight
- [ ] credential/template/ID/timezone/business-hours checks
- [ ] token rotation / webhook re-verification / rollback runbooks
- [ ] SLOs + error budgets
- [ ] honest release notes
- [ ] operator training
- [ ] customer-facing AI disclosure + human escalation message

**Exit gate:** A new operator can deploy, test, operate, monitor, and roll back the system using documented procedures.

---

## WAVE 12 — P2 quality, maintainability, cost, and growth

- [ ] Canonicalize duplicate exports.
- [ ] Generate docs from manifest.
- [ ] JSON schemas for event/state/config/lead/media/error envelopes.
- [ ] Contract tests for every Execute Workflow input/output.
- [ ] Workflow lint: unconnected/no-op/untyped-continue/hardcoded business values.
- [ ] High-volume storage migration.
- [ ] Worker partitioning with per-phone ordering.
- [ ] Support dashboard.
- [ ] Safe replay tooling.
- [ ] DLQ review UI.
- [ ] Provider cost/latency comparison.
- [ ] Human-written brand/language examples.
- [ ] Prompt A/B evaluation.
- [ ] Price/inventory freshness timestamps.
- [ ] Template lifecycle/rejection tracking.
- [ ] Business-hours/holiday calendars.
- [ ] Timezone support where needed.
- [ ] Vendor rate-limit/quota telemetry.
- [ ] Chaos drills.
- [ ] Admin-setting audit log.
- [ ] Least-privilege/rotation reminders.
- [ ] Secret scanning + redacted export checks.
- [ ] Workflow import dry-run + rollback package.
- [ ] Customer data export/deletion UX.
- [ ] Health/readiness/liveness endpoints.
- [ ] Runbook links in alerts.
- [ ] Post-incident review template.
- [ ] Honest release notes.
- [ ] Pricing model by volume/provider cost.
- [ ] Safe sales-demo mode isolated from real customer data.

---

# 7. COMPLETE P0 MASTER BLOCKER MAP (20/20)

| P0 | Blocker | Execute in |
|---|---|---|
| P0-01 | Webhook authenticity/replay proof for Unicode/duplicate/retry fixtures | W1/W2 |
| P0-02 | Atomic inbound idempotent claim | W2 |
| P0-03 | Durable idempotent outbound outbox | W3 |
| P0-04 | Customer-specific owner pause/resume state machine | W5 |
| P0-05 | 24-hour window + approved-template hard gate | W5 |
| P0-06 | Placeholder business information / invention risk | W6 |
| P0-07 | Media workflows inactive; voice/image not yet accepted | W7 |
| P0-08 | Silent soft-error continuation / incident visibility | W4 |
| P0-09 | PII / execution retention unsafe or incomplete | W9 |
| P0-10 | Sheets/Data Tables hot-path quota/backpressure risk | W4/W10 |
| P0-11 | Recovery objective / restore / failover proof missing | W10 |
| P0-12 | Live load/order/cap/memory/retry proof missing | W10 |
| P0-13 | Consent evidence model missing/incomplete | W5/W9 |
| P0-14 | Prompt-injection/security threat model incomplete | W6/W9 |
| P0-15 | Tenant-isolation contract missing | W9 |
| P0-16 | Independent monitoring/SLO evidence missing | W4/W11 |
| P0-17 | Full E2E language/media/malformed acceptance matrix missing | W1/W7/W10 |
| P0-18 | Machine-readable live/candidate manifest + deployment lock missing | W0 |
| P0-19 | Continuous Meta/API/model version verification missing | W0 + ongoing |
| P0-20 | Product marketing claim exceeds proven phases | W0 + release gates |

---

# 8. COMPLETE P1 HIGH-PRIORITY MAP (31/31)

- [ ] P1-01 Atomic config snapshot + config_version per turn.
- [ ] P1-02 Asynchronous/queued Sheets writes off the hot path.
- [ ] P1-03 Per-customer FIFO queue/lock + timeout/DLQ.
- [ ] P1-04 Transactional and observable global/customer send caps.
- [ ] P1-05 Separate cosmetic typing/read errors from business send failures.
- [ ] P1-06 Status callback upsert/reconciliation.
- [ ] P1-07 Authenticated/authorized/audited admin commands + confirmations.
- [ ] P1-08 Owner echo detection + pause TTL state machine.
- [ ] P1-09 Handoff queue/SLA/assignment/ack/resume.
- [ ] P1-10 Independent alert channel + redaction/severity/dedupe/escalation.
- [ ] P1-11 Retry budgets + exponential backoff + jitter + Retry-After + DLQ.
- [ ] P1-12 Circuit breakers for Meta/OpenAI/Gemini/Sheets/media download.
- [ ] P1-13 Semantic response assertions: no placeholder/invented price/language mismatch/etc.
- [ ] P1-14 Prompt-injection/instruction-conflict defenses around retrieved content.
- [ ] P1-15 Media malware/zip-bomb/oversize/time-limit controls where appropriate.
- [ ] P1-16 Retention/deletion workflows for customer data/transcripts/media/execution logs.
- [ ] P1-17 Tenant-aware IDs/access checks everywhere.
- [ ] P1-18 Correlation IDs across subworkflows.
- [ ] P1-19 Synthetic canaries + production shadow tests.
- [ ] P1-20 Feature flags + percentage rollout + instant kill switch.
- [ ] P1-21 Onboarding preflight for IDs/columns/credentials/templates/timezone/hours.
- [ ] P1-22 Support runbook: token rotation/webhook reverification/rollback.
- [ ] P1-23 Versioned prompt/catalog review + regression snapshots.
- [ ] P1-24 Cost budget/per-customer quota/provider-spend alerts.
- [ ] P1-25 Data residency/privacy decision + vendor processor register.
- [ ] P1-26 Native Bangla/Hindi language-quality review if advertised.
- [ ] P1-27 Customer-facing AI disclosure + human escalation message.
- [ ] P1-28 Error fixtures: 401/403/404/409/429/5xx/timeout/malformed/partial provider output.
- [ ] P1-29 Race tests with 2–20 concurrent messages per phone.
- [ ] P1-30 Backup restore test on a clean n8n instance.
- [ ] P1-31 SLOs + error budgets before production-ready claim.

---

# 9. COMPLETE P2 IMPROVEMENT MAP (30/30)

- [ ] P2-01 One canonical ID per workflow / duplicate export cleanup.
- [ ] P2-02 Docs generated from manifest.
- [ ] P2-03 JSON schemas for canonical envelopes.
- [ ] P2-04 Execute Workflow contract tests.
- [ ] P2-05 Workflow lint rules.
- [ ] P2-06 High-volume event storage moved to durable DB/queue.
- [ ] P2-07 Worker partitioning while preserving ordering.
- [ ] P2-08 Customer support dashboard.
- [ ] P2-09 Safe redacted replay tooling.
- [ ] P2-10 DLQ review UI + max retry count.
- [ ] P2-11 Provider cost/latency comparison.
- [ ] P2-12 Human-written examples for each brand/language.
- [ ] P2-13 Prompt A/B evaluation with safety/conversion metrics.
- [ ] P2-14 Inventory/price freshness timestamp.
- [ ] P2-15 Template lifecycle/rejection tracking.
- [ ] P2-16 Business hours + holiday calendars.
- [ ] P2-17 Per-business/customer timezone where appropriate.
- [ ] P2-18 Rate-limit headers/vendor quota telemetry.
- [ ] P2-19 Chaos drills.
- [ ] P2-20 Audit log for admin setting changes.
- [ ] P2-21 Least-privilege credentials + rotation reminders.
- [ ] P2-22 Secret scanning + redacted export checks.
- [ ] P2-23 Workflow import dry-run + rollback package.
- [ ] P2-24 Customer data export/deletion request flow.
- [ ] P2-25 Health/readiness/liveness checks.
- [ ] P2-26 Runbook links in alerts.
- [ ] P2-27 Post-incident review template + lessons retention.
- [ ] P2-28 Release notes that clearly state unsupported features.
- [ ] P2-29 Pricing model by message/media/provider cost.
- [ ] P2-30 Sales demo mode isolated from real customer data.

---

# 10. How to handle the 75-feature and 210-feature audit without going crazy

Do **not** create 210 unrelated refactors immediately.

1. Keep the 75/210 ledger as the **acceptance coverage ledger**.
2. Map each feature to the infrastructure waves above.
3. Fix shared foundation problems once.
4. Re-test all features that depend on that foundation.
5. A feature becomes `ACCEPTED` only when it has:
   - happy path
   - negative/malformed path
   - retry/timeout path
   - duplicate/concurrency path when applicable
   - privacy/log evidence
   - rollback path
6. Only advertise features marked `ACCEPTED` for the exact release.

This prevents solving the same root cause 20 times under 20 feature names.

---

# 11. Definition of Done for ONE Codex issue

A Codex task is **not complete** until it returns:

- [ ] Audit issue ID.
- [ ] Exact environment.
- [ ] Exact workflow IDs/files changed.
- [ ] Before/after hashes.
- [ ] Plain-language behavior change.
- [ ] Security/privacy impact.
- [ ] Data/schema migration if any.
- [ ] Rollback steps.
- [ ] Static/automated tests.
- [ ] Runtime execution IDs.
- [ ] Customer-visible evidence where applicable.
- [ ] Negative/failure test.
- [ ] Duplicate/concurrency test where applicable.
- [ ] Regression results.
- [ ] Confirmation no secret/customer content was copied.
- [ ] Updated manifest/changelog/test-plan entry.
- [ ] PASS/FAIL against acceptance criteria.
- [ ] Explicit human approval before production activation.

---

# 12. Reusable one-issue Codex prompt template

```text
You are performing one surgical production-hardening task on my existing n8n WhatsApp automation.

TARGET ISSUE: [ISSUE_ID + TITLE]

PRIMARY GOAL:
Fix only this issue without changing unrelated behavior and without disrupting the currently working production text bot.

MANDATORY PRE-FLIGHT — READ ONLY FIRST:
1. Read the repository AGENTS/authoritative project instructions, current README, TEST-PLAN, CHANGELOG, architecture, current remediation plan, and the exact audit section for this issue.
2. Use the approved local n8n management MCP. Identify the exact target environment and n8n instance.
3. Identify the exact workflow IDs, active/inactive state, published version ID, draft version ID, node count, dependencies, and current export hash.
4. Compare live state with release-manifest.json. If anything does not match, STOP and report the discrepancy. Do not guess.
5. Do not reveal, copy, log, export, or commit credentials, tokens, secrets, customer phone numbers, or customer messages.

PRODUCTION SAFETY:
- Do not directly edit the active production workflow first.
- Preserve the exact current production export and rollback artifact.
- Implement on an inactive/staging copy.
- Make the smallest coherent change that fixes the root cause.
- Preserve all unrelated existing behavior and user changes.
- Do not activate/publish production without my explicit approval.
- If a schema/data migration is required, make it backward-compatible or provide a staged migration + rollback.
- Use feature flags/canary routing when applicable.

RESEARCH:
- Verify any n8n/Meta/OpenAI/Gemini/API behavior against current official vendor documentation before relying on it.
- Do not use old examples as version truth.

IMPLEMENTATION:
1. Explain the root cause with exact evidence.
2. Propose the minimum safe change.
3. State affected workflows/tables/config/schema.
4. Implement in staging/inactive copy only.
5. Re-read the changed workflow and validate it.

TESTING — DO NOT ACCEPT GREEN VALIDATION ALONE:
Create/run tests applicable to this issue for:
- happy path
- invalid/malformed input
- duplicate/idempotency
- concurrency/race
- timeout
- retryable provider error
- permanent provider error
- restart/crash boundary
- security/privacy
- rollback
- customer-visible result

REGRESSION:
Run the project TEST-PLAN regressions for every touched shared workflow. At minimum follow the documented WA-01 / SUB-1 / WA-04 regression rules.

EVIDENCE REQUIRED:
- before/after hashes
- runtime execution IDs
- expected vs actual result
- sanitized logs/metrics
- side-effect evidence
- rollback result
- release manifest/changelog/test-plan updates

FINAL RESPONSE FORMAT:
1. Issue
2. Root cause/evidence
3. What changed
4. Exact workflows/files/tables touched
5. Tests + execution IDs
6. Regression results
7. Security/privacy impact
8. Rollback procedure
9. PASS/FAIL against acceptance gate
10. Remaining risks/work
11. STOP and request my approval before any production activation
```

---

# 13. Your recommended FIRST Codex task

**Do not start by editing WA-01.**

Start with:

> **W0.01 / P0-18 — Build the canonical live release manifest and golden rollback baseline, read-only first.**

The first task should change **zero customer behavior**.

After it passes, run/complete the baseline tests, then begin W2 ingress hardening.

---

# 14. Production launch ladder

1. **Current:** supervised text pilot.
2. **Gate A:** golden manifest + rollback + full current text baseline.
3. **Gate B:** reliable one-business text production.
4. **Gate C:** media production after real WhatsApp canary.
5. **Gate D:** engagement/follow-up production.
6. **Gate E:** multi-business product after tenant isolation.
7. **Gate F:** higher-scale service after queue/load/DR evidence.
8. **Gate G:** enterprise claims only with defined SLO/HA/DR/security/privacy/support evidence.

---

# 15. Final stop condition

Declare the chosen release **Production Accepted** only when:

- [ ] every applicable P0 blocker is CLOSED with evidence;
- [ ] every mandatory security/reliability/WhatsApp/AI/privacy checklist item passes;
- [ ] all advertised capabilities are ACCEPTED in the 75/210 ledger;
- [ ] exact deployment matches release manifest hashes;
- [ ] rollback/restore works;
- [ ] monitoring/alerts/DLQ/replay/runbooks exist;
- [ ] owner approves the release;
- [ ] unsupported/future features are not marketed as complete.

Then keep vendor/model/API verification and operational monitoring as continuous maintenance.

---

## Project sources used

- `WHATSAPP-AUTOMATION-MASTER-AUDIT-V2-5000-LINES(1).md`
- `WHATSAPP-AUTOMATION-COMPLETE-AUDIT-AND-FIX-PLAN(1).md`
- `Pasted text(20260813-075224).txt`
- `TEST-PLAN(1).md`
- `README(1).md`
- `CHANGELOG(1).md`
- `NEXT-STEPS-2026-07-25(1).md`
- `ARCHITECTURE(1).md`
- `START-HERE(1).md`
- `PHASE-0-RESEARCH-2026-07-22(1).md`
- `AGENTS(4).md`
- initial production plan and MCP config supplied in this conversation

## External verification policy

For technical/version truth, prefer current **official** Meta/WhatsApp, n8n, Google, OpenAI, Gemini, OWASP, and MCP documentation. Community/forum posts can help discover failure modes but must not override current vendor documentation or live runtime evidence.
