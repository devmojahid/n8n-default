# Prompt 2 Execution Plan — WhatsApp Production Remediation

Status: PROMPT_2_EXECUTION_COMPLETE; ACCEPTANCE_OPEN_P2-ACT-002_P2-ACT-003_P2-ACT-006
Started: 2026-08-14
Repository: `/home/mojahid/dev/n8n`
Approved management route: `n8n-local`
Current release boundary: `SUPERVISED_SMALL_BUSINESS_PILOT`

This is the single durable Prompt-2 operator plan. It processes P0-11 through P0-20 exactly once, in dependency-aware waves, and stops before P1. It does not reopen Prompt 1 or the owner-deferred PostgreSQL, Redis, queue-mode, media, or multi-tenant architecture.

## Prompt-1 handoff reconciliation

The one bounded handoff pass was completed on 2026-08-14 from the repository, current `n8n-local` state, current Data Tables, and the latest Prompt-1 evidence. Historical records remain unchanged; the following is current truth:

| Area | Current status | Evidence / consequence |
|---|---|---|
| Text pilot | `CURRENT_LIMITATION` / not yet accepted as an unrestricted production claim | Current scope remains one supervised small-business text pilot; Prompt-1 deferred guarantees remain explicit. |
| Bot name / TEST 1.7 | `SUPERSEDED_OLD_BLOCKER` | Current live cache reads `Mira`; do not ask for the old `Mira-Test` restoration again. |
| Business source | `CURRENTLY_RECONCILED` with historical conflict preserved | Current cache `businessInfo` and `__knowledge` agree on the observed delivery/opening-hours values; historical disagreement remains evidence only. |
| Product source | `CUSTOMER_ACCEPTED` for the current text matrix | Active WA-04 feeds `__products`; current cache contains the promoted snapshot. PRODUCT-A through PRODUCT-F and mixed Bangla-English are now correlated through current WA-01/SUB-1 executions and Meta final statuses. |
| Media | `DEFERRED_OWNER` | Phase-3 gateway, SUB-2, provider harness, and product-media candidates remain inactive. Offline evidence is not customer acceptance. |
| Transactional architecture | `DEFERRED_FUTURE_ACCEPTED_RISK` | Google Sheets plus n8n Data Tables remain the current pilot strategy. PostgreSQL staging is preserved for future triggers; Redis and queue mode remain deferred. |
| Retention | `CURRENT_LIMITATION` | Technical minimization is accepted; effective instance pruning and legal/business retention decisions remain unverified. No live retention setting was changed. |
| Live parity | `ACCEPTED_CURRENT` | `n8n-local` health is healthy; current tracked production versions and candidate active states match the current manifest/evidence. Installed n8n server version remains `UNKNOWN`. |

## Canonical Prompt-2 scope

The current canonical master plan verifies these exact issue titles:

| ID | Canonical title |
|---|---|
| P0-11 | Recovery objective / restore / failover proof missing |
| P0-12 | Live load/order/cap/memory/retry proof missing |
| P0-13 | Consent evidence model missing/incomplete |
| P0-14 | Prompt-injection/security threat model incomplete |
| P0-15 | Tenant-isolation contract missing |
| P0-16 | Independent monitoring/SLO evidence missing |
| P0-17 | Full E2E language/media/malformed acceptance matrix missing |
| P0-18 | Machine-readable live/candidate manifest + deployment lock missing |
| P0-19 | Continuous Meta/API/model version verification missing |
| P0-20 | Product marketing claim exceeds proven phases |

## Dependency-aware execution scoreboard

| Wave | Issue | Dependency | Current evidence | Planned minimum work | Test gate | Status | Commit | Human Action | Next action |
|---|---|---|---|---|---|---|---|---|---|
| P2-A | P0-18 | Prompt-1 manifest/live parity | Existing manifest reconciled to current live version pointers; fresh parity captured | Add deterministic repository deployment lock and mismatch fixtures | Baseline pass plus wrong ID/hash/active candidate/missing rollback/target mismatch failures | `CLOSED` | `18fff71`, `c9baad1` | — | Keep fresh parity mandatory before protected writes |
| P2-A | P0-19 | P0-18 release identity | Current configured values; chat model runtime is current-path proven; installed n8n server version remains unknown | Maintain vendor/model register and non-mutating freshness/status checker | Supported, deprecated, unknown, runtime/public mismatch, stale fixtures | `TESTED_STAGING` | `18fff71`, `c9baad1` | P2-ACT-006 | Obtain non-secret installed server version or retain UNKNOWN |
| P2-A | P0-20 | All later issues for final closure | Claims lock and current matrix reconciled; wording remains bounded | Maintain current-release capability matrix without rewriting target vision | Claim scan and matrix consistency | `READY_FOR_APPROVAL` | `18fff71`, `0395ca0`, `c9baad1` | P2-ACT-002, P2-ACT-003, P2-ACT-006 | Verify remaining current-release gates; stop before P1 |
| P2-B | P0-13 | Current outbound inventory | Follow-ups disabled; suppression is in existing `wa_state` path; contract is offline evidence | Keep auditable consent contract and deterministic tests; keep proactive messaging disabled | Consent, withdrawal, category mismatch, retry suppression, active reply unaffected | `READY_FOR_APPROVAL` | `7a5820e`, `c9baad1` | — | Future proactive reopening requires P2-ACT-001 decision |
| P2-B | P0-14 | P0-13 suppression and P0-20 claims | Existing grounding/policy contracts; threat model/corpus is offline evidence; Product-E live guard separately accepted | Maintain trust-boundary model and synthetic adversarial corpus | No secret/config/product/tenant/suppression bypass | `READY_FOR_APPROVAL` | `7a5820e`, `c9baad1` | — | Retain media deferral and n8n audit limitation |
| P2-B | P0-15 | Current single-business scope | Current state has no tenant key; single-business boundary is explicit; offline A/B tests pass | Maintain single-business isolation contract and future multi-tenant requirements; no SaaS redesign | Synthetic A/B memory/state isolation and wrong-scope cases | `READY_FOR_APPROVAL` | `7a5820e`, `c9baad1` | — | Keep multi-tenant unclaimed |
| P2-C | P0-16 | Existing WA-03/WA-04/status observability | Signal contract and offline game-day simulator pass; independent alert proof absent | Inventory signals, define proposed SLOs, add safe simulator/runbook; no paid service | Stale config/provider timeout/malformed/send rejection detection | `READY_FOR_APPROVAL` | `17b8d55`, `c9baad1` | P2-ACT-002 | Owner approval for independent destination |
| P2-C | P0-11 | P0-18 lock and recovery artifacts | Recovery inventory, hashes, disposable metadata restore, and rollback checks are offline evidence; full backup/RPO/RTO proof incomplete | Maintain inventory, safe artifact restore/rollback harness, operator runbook | Artifact classification and hash/rollback verification | `READY_FOR_APPROVAL` | `17b8d55`, `c9baad1` | P2-ACT-003 | Verify secure backup custody and approve RPO/RTO |
| P2-D | P0-12 | P0-15 isolation and P0-16 signals | Synthetic capacity/order/cap/memory/retry envelope is offline evidence; live latency/lost-event measurement remains unknown | Maintain side-effect-free synthetic envelope and honest non-SLA boundary | Concurrency/order/memory/cap/retry failure cases | `READY_FOR_APPROVAL` | `17b8d55`, `c9baad1` | — | Do not invent a business SLA |
| P2-D | P0-17 | P0-13/P0-14 and Prompt-1 product evidence | 44-row matrix passes: 38 current text rows pass, 0 blocked, 6 media rows deferred; seven product/mixed rows are customer/provider correlated | Maintain one evidence-layered E2E matrix; media remains deferred | Matrix schema; malformed/security/text/product/deferred rows | `READY_FOR_APPROVAL` | `17b8d55`, `c9baad1` | — | Preserve current matrix; do not activate media |
| FINAL | P0-20 | P0-11..19 reconciliation | Claims matrix and current README remain within evidence; independent monitoring, recovery custody/RPO/RTO, and server-version gates remain open | Reconcile current claims and final status without scope manipulation | Current claims do not exceed evidence | `READY_FOR_APPROVAL` | `0395ca0`, `c9baad1` | P2-ACT-002, P2-ACT-003, P2-ACT-006 | Verify remaining actions; stop before P1 |

## Current wave

`FINAL — closure verification complete; Prompt-2 acceptance remains open only for P2-ACT-002, P2-ACT-003, and P2-ACT-006; stop before P1-01.`

## Guardrails and stop point

- No production workflow, credential, Meta setting, webhook, Data Table, or customer state has been changed by Prompt 2 at initialization.
- Any future n8n write requires a fresh health check, exact immutable workflow identity, parity check, rollback reference, and explicit approval where the change affects production.
- Repository-only artifacts and inactive/offline tests are allowed; they do not become runtime or customer proof automatically.
- Local commits are bounded and path-limited. Git push is forbidden.
- After P0-20 final reconciliation, stop. The next canonical issue, if applicable, is recorded but not started.

The checkpoint entries below are historical execution snapshots. The final acceptance-closure entry and the current state/manifest fields above are the current status authority; earlier pending-action wording is preserved history, not an additional open action.

## Checkpoint log

### 2026-08-14 — initialization / handoff

- Read current repository controls, Prompt-1 state/evidence, canonical master plan, current architecture, test plan, changelog, and target vision.
- Confirmed branch `main`; preserved pre-existing `.codex/config.toml` whitespace change and untracked user-supplied `MASTER-REMEDIATION-PROMPT-2.md`.
- Confirmed fresh `n8n-local` health against `https://vibeacademy.cloud`; control-plane version `2.69.0` is not used as installed n8n version.
- Listed current live inventory: 17 workflows, 7 active, 10 inactive, no archived workflows; production/candidate parity currently matches the manifest for tracked assets.
- Confirmed current cache facts without copying secrets or customer content: bot name `Mira`, bot enabled, follow-ups disabled, product cache promoted, media candidates inactive.

### 2026-08-14 — P2-A control-plane checkpoint

- P0-18: reconciled the stale Prompt-1 rollback version pointer to the current live WA-01 published/draft pointer while preserving the older value as historical evidence; added role classification and fail-closed deployment lock.
- P0-18 tests: protected baseline passed; wrong workflow ID, changed export hash, active candidate, missing rollback, wrong target, and stale parity fixtures failed; explicit manifest-only mode passed only as a weaker offline check.
- P0-19: added the 30-day vendor/model compatibility register and non-mutating checker. Unknown n8n server version, Graph API public support, account model access, and quota headroom remain explicit unknowns.
- P0-20: opened the claims lock, corrected the current README lead wording, and added the evidence-backed capability matrix. Final P0-20 closure is intentionally pending later-wave evidence.

### 2026-08-14 — P2-B policy/security/isolation checkpoint

- P0-13: consent contract and 12 deterministic synthetic cases pass. Current proactive messaging remains disabled; `P2-ACT-001` is the single owner/legal action.
- P0-14: threat model covers customer, multilingual, memory, Sheet, product, URL, media, model-output, admin, API, error, and parser boundaries. Nineteen-case corpus and six forbidden-action checks pass. The n8n built-in audit returned HTTP 403; custom findings are recorded without auto-fix.
- P0-15: single-business contract and nine synthetic isolation/scope cases pass. Current keys are not multi-tenant-safe; the future multi-tenant contract is documented and unclaimed.

### 2026-08-14 — P2-C/P2-D and final reconciliation checkpoint

- P0-16: 13 privacy-minimized signals, proposed SLO dimensions, and five safe game-day cases are documented; independent alerting and owner-approved numeric SLOs remain open under `P2-ACT-002`.
- P0-11: five current workflow recovery exports, manifest/rollback references, a disposable artifact restore, and inactive rollback checks pass. Full n8n database/credential restore, backup custody, RPO/RTO, and failover remain open under `P2-ACT-003`.
- P0-12: the side-effect-free synthetic envelope covers same-customer concurrency 2/5/10/20 and 100 synthetic customers. Cross-customer leaks and unbounded retries are absent in the harness; live throughput/latency and business SLA remain unmeasured under `P2-ACT-004`.
- P0-17: the 44-row evidence-layered matrix passes integrity checks. Five post-promotion product rows plus the mixed-language customer-visible row remain owner-blocked under `P2-ACT-005`; six media rows remain deferred by scope.
- P0-20: final claim reconciliation keeps the release at a supervised small-business text pilot, excludes media/proactive/multi-tenant/enterprise/million-user guarantees, and does not call the current release unrestricted production accepted.
- Final fresh `n8n-local` recheck at `2026-08-14T10:05:49Z` passed: 17 workflows (7 active, 10 inactive, 0 archived); WA-01 `8b585104-c136-401b-9cce-c1555202d3c0`, SUB-1 `45f21d13-2260-436a-a79b-070843ea9dfc`, WA-03 `de151873-2c30-40e3-bdd9-6973dfbacdd2`, WA-04 `d444b20b-304c-49b1-bc54-6183f7a7ea30`, and WA-05 `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` remain active; all eight tracked candidates remain inactive; no unexpected drift.
- Prompt-2 execution is complete for all ten issues; acceptance remains open only at the documented human/current-release evidence gates. No production workflow, credential, Meta setting, Data Table, customer state, or provider send was changed by Prompt 2.

### 2026-08-14 — final acceptance closure verification

- Fresh `n8n-local` health and live parity passed at the current closure read. The target remains `https://vibeacademy.cloud`; the MCP control-plane version is `2.69.0`, while the installed n8n server version remains `UNKNOWN`. Active WA-01, SUB-1, WA-03, WA-04, and WA-05 pointers match the manifest; tracked media/test candidates remain inactive; no unexpected drift was found.
- Current cache/source reconciliation supersedes the historical `Mira-Test` and opening-hours blockers: current bot name is `Mira`, and current `businessInfo`/`__knowledge` values agree. Historical records remain preserved.
- P2-ACT-005 is `VERIFIED`. Current PRODUCT-A through PRODUCT-F and MIXED-LANGUAGE rows correlate active WA-01 -> SUB-1 -> redacted provider reference -> final Meta status; P0-17 now records 44 rows, 38 pass, 0 blocked, and 6 media rows deferred by scope.
- P2-ACT-001 and P2-ACT-004 are `NOT_REQUIRED` for the current release because proactive producers and business SLA claims are disabled by scope. P2-ACT-002, P2-ACT-003, and P2-ACT-006 remain the only open current-release actions.
- P0-11 through P0-16 synthetic harnesses are classified as `OFFLINE_FIXTURE` where no inactive n8n runtime was exercised. The tested capacity result remains `TESTED_ENVELOPE — NOT BUSINESS SLA`.
- No production workflow, credential, Data Table, webhook, Meta setting, customer state, or provider send was changed by this closure. Push performed: `NO`.
- Closure documentation/state commit: `c9baad1` (local only; no push).

### 2026-08-15 — true final owner-gate recheck

- The supplied P2-ACT-002, P2-ACT-003, and P2-ACT-006 owner fields were
  bracketed examples/placeholders, not owner facts. No action was falsely
  promoted to `VERIFIED`; those three existing actions remain the only open
  current-release actions.
- Fresh read-only `n8n-local` health, inventory, and full reads passed against
  `https://vibeacademy.cloud`: 17 workflows, 7 active, 10 inactive, no
  unexpected manifest drift. WA-01, SUB-1, WA-03, WA-04, and WA-05 active
  version pointers match the manifest; all tracked candidates remain inactive.
- The diagnostic still exposes only MCP control-plane version `2.69.0`; the
  installed n8n server version remains `UNKNOWN`. No n8n write, publish,
  activation, customer message, credential operation, or Meta/Data Table
  mutation was performed.
- Existing offline Prompt-2 checks passed again. P0-12 remains
  `TESTED_ENVELOPE — NOT BUSINESS SLA`; P0-11 and P0-16 still lack full
  recovery/independent-alert proof. P0-17 product/mixed-language evidence was
  preserved and not repeated.
- Reconciled the machine summary counter from the ten current dispositions:
  `pending=0`, `in_progress=0`, `researched=0`, `tested_staging=1`,
  `ready_for_approval=8`, `blocked=0`, `deferred=0`, `closed=1`. The current
  TEST-PLAN 1.7 scoreboard is now explicitly `SUPERSEDED_CURRENT` for the old
  `Mira-Test` blocker; historical evidence remains unchanged.
- Evidence record: `tasks/evidence/P2-OWNER-GATE-VERIFICATION-2026-08-15.md`.
- True acceptance remains open; stop before P1-01. Push performed: `NO`.
