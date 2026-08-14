# Prompt 2 Execution Plan — WhatsApp Production Remediation

Status: PROMPT_2_EXECUTION_COMPLETE; CURRENT_SCOPE_ACCEPTANCE_COMPLETE; P2-ACT-007_VERIFIED
Started: 2026-08-14
Repository: `/home/mojahid/dev/n8n`
Approved management route: `n8n-local`
Current release boundary: `SUPERVISED_SMALL_BUSINESS_PILOT`

This is the single durable Prompt-2 operator plan. It processes P0-11 through P0-20 exactly once, in dependency-aware waves, and stops before P1. It does not reopen Prompt 1 or the owner-deferred PostgreSQL, Redis, queue-mode, media, or multi-tenant architecture.

## Prompt-1 handoff reconciliation

The one bounded handoff pass was completed on 2026-08-14 from the repository, current `n8n-local` state, current Data Tables, and the latest Prompt-1 evidence. Historical records remain unchanged; the following is current truth:

| Area | Current status | Evidence / consequence |
|---|---|---|
| Text pilot | `ACCEPTED_CURRENT_SCOPE` / bounded supervised pilot only | Current scope is one supervised small-business text pilot; Prompt-1 deferred guarantees remain explicit. |
| Bot name / TEST 1.7 | `SUPERSEDED_OLD_BLOCKER` | Current live cache reads `Mira`; do not ask for the old `Mira-Test` restoration again. |
| Business source | `CURRENTLY_RECONCILED` with historical conflict preserved | Current cache `businessInfo` and `__knowledge` agree on the observed delivery/opening-hours values; historical disagreement remains evidence only. |
| Product source | `CUSTOMER_ACCEPTED` for the current text matrix | Active WA-04 feeds `__products`; current cache contains the promoted snapshot. PRODUCT-A through PRODUCT-F and mixed Bangla-English are now correlated through current WA-01/SUB-1 executions and Meta final statuses. |
| Media | `DEFERRED_OWNER` | Phase-3 gateway, SUB-2, provider harness, and product-media candidates remain inactive. Offline evidence is not customer acceptance. |
| Transactional architecture | `DEFERRED_FUTURE_ACCEPTED_RISK` | Google Sheets plus n8n Data Tables remain the current pilot strategy. PostgreSQL staging is preserved for future triggers; Redis and queue mode remain deferred. |
| Retention | `CURRENT_LIMITATION` | Technical minimization is accepted; effective instance pruning and legal/business retention decisions remain unverified. No live retention setting was changed. |
| Live parity | `PASS_CURRENT_TRACKED_WORKFLOWS_AND_CANDIDATE_STATES_MATCH_RELEASE_LOCK` | Fresh `n8n-local` health/inventory/full reads prove WA-04 saved/published `92594fa5-...` is the approved product-source graph, the stale `d444b20b-...` pointer was reconciled, and TEST-P1K is inactive. Installed n8n server version remains `UNKNOWN`. See `tasks/evidence/P2-ACT-007-LIVE-DRIFT-RECONCILIATION-2026-08-15.md`. |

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
| P2-A | P0-18 | Prompt-1 manifest/live parity | Current WA-04 `92594fa5-...` is semantically the approved product-source promotion; TEST-P1K was conclusively identified as the known test-only harness and deactivated | Reconcile current manifest/lock to live truth; preserve historical `d444b20b-...` pointer and deactivate only TEST-P1K | Fresh live identity/state matches the reconciled release lock; protected preflight passes | `CLOSED` | `PENDING_P2_ACT_007_CLOSURE_COMMIT` | — | Stop after final parity; do not start P1 |
| P2-A | P0-19 | P0-18 release identity | Vendor/model register remains current enough for the bounded pilot; installed n8n server version is `UNKNOWN` | Keep non-mutating register and no-auto-upgrade policy | Unknown/version freshness fixtures; no version claim | `DEFERRED_FUTURE_ACCEPTED_RISK` | `18fff71`, `c9baad1` | — | Reopen only after owner-controlled VPS/container access |
| P2-A | P0-20 | All later issues for final closure | Claims are bounded to the proven supervised text pilot and current live identity is now reconciled | Keep capability matrix bounded; preserve future/deferred exclusions | Claim scan plus current live parity | `CLOSED` | `PENDING_P2_ACT_007_CLOSURE_COMMIT` | — | Stop before P1 |
| P2-B | P0-13 | Current outbound inventory | Support suppression contract is preserved; proactive producers are disabled by scope | Keep consent contract and deterministic tests; no campaigns | Offline consent/suppression cases; no proactive claim | `DEFERRED_FUTURE_ACCEPTED_RISK` | `7a5820e`, `c9baad1` | — | Reopen only if proactive scope changes |
| P2-B | P0-14 | P0-13 suppression and P0-20 claims | Threat model/corpus and current product guard support defense in depth; no perfect-security claim | Preserve trust boundaries and synthetic corpus | No secret/config/product/tenant/suppression bypass in corpus | `DEFERRED_FUTURE_ACCEPTED_RISK` | `7a5820e`, `c9baad1` | — | Keep media/tool threats deferred |
| P2-B | P0-15 | Current single-business scope | Single-business boundary and offline A/B isolation evidence are current; multi-tenant is unclaimed | Preserve single-business contract; no SaaS redesign | Synthetic A/B memory/state isolation | `DEFERRED_FUTURE_ACCEPTED_RISK` | `7a5820e`, `c9baad1` | — | Keep multi-tenant unclaimed |
| P2-C | P0-16 | Existing WA-03/WA-04/status observability | Manual readiness is available; independent monitoring cannot be configured/proven without owner-controlled hosting | Preserve signals/runbook; defer external monitor | Offline simulator plus manual readiness only | `DEFERRED_FUTURE_ACCEPTED_RISK` | `17b8d55`, `c9baad1` | — | Reopen after owner-controlled VPS or SLA requirement |
| P2-C | P0-11 | P0-18 lock and recovery artifacts | Repository rollback/inactive artifact proof is preserved; full VPS backup/key/RPO/RTO is inaccessible and deferred | Preserve runbook and rollback artifacts; no destructive restore | Offline artifact/hash checks only | `DEFERRED_FUTURE_ACCEPTED_RISK` | `17b8d55`, `c9baad1` | — | Reopen after owner-controlled VPS |
| P2-D | P0-12 | P0-15 isolation and P0-16 signals | Conservative synthetic envelope remains `TESTED_ENVELOPE — NOT BUSINESS SLA` | Preserve side-effect-free capacity evidence; do not load-test real WhatsApp | Offline order/memory/cap/retry cases | `DEFERRED_FUTURE_ACCEPTED_RISK` | `17b8d55`, `c9baad1` | — | Reopen on SLA/scaling trigger |
| P2-D | P0-17 | P0-13/P0-14 and Prompt-1 product evidence | 44-row matrix has 38 current text passes, 0 blocked, and 6 media rows deferred; product/mixed-language evidence is customer/provider correlated | Preserve one matrix; keep media inactive | Matrix schema and current customer/provider evidence | `DEFERRED_FUTURE_ACCEPTED_RISK` | `17b8d55`, `c9baad1` | — | No repeat product tests; do not activate media |
| FINAL | P0-20 | P0-11..19 reconciliation | Claims are bounded and P2-ACT-007 has reconciled current live identity | Reconcile current claims after P2-ACT-007 | Current claims do not exceed evidence and live parity passes | `CLOSED` | `PENDING_P2_ACT_007_CLOSURE_COMMIT` | — | Stop before P1 |

## Current wave

`FINAL — P2-ACT-007 verified; current live parity and deployment lock pass; Prompt-2 current-scope acceptance is complete. P2-ACT-002/P2-ACT-003/P2-ACT-006 remain deferred future infrastructure actions; full P0 hardening is not complete; stop before P1-01.`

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

### 2026-08-15 — current-pilot scope freeze and fresh parity challenge

- The owner explicitly deferred independent monitoring, full VPS/database/
  credential recovery and measured RPO/RTO, and host-level installed n8n
  version verification until owner-controlled VPS/hosting access exists. The
  three actions are now `NOT_REQUIRED` for the current pilot, remain
  unverified, and are tracked in `tasks/FUTURE-INFRASTRUCTURE-HARDENING.md`.
- Manual `https://vibeacademy.cloud/healthz/readiness` returned
  `{"status":"ok"}`. This is a manual readiness result only; it is not
  independent monitoring or infrastructure recovery proof.
- A fresh read-only `n8n-local` inventory found 17 workflows, 8 active, and 9
  inactive. WA-04 is active at `92594fa5-ad9e-4720-82af-11222a497668` rather
  than the approved `d444b20b-304c-49b1-bc54-6183f7a7ea30`; TEST-P1K
  `6P4XzmzQNgRkcE9H` is active at `cd921fb4-0f23-457b-abd8-cbc2e5917c78`
  although the manifest/evidence classify it inactive. This is
  `BLOCKED_LIVE_DRIFT`, not an approved promotion and not a proven business
  logic defect.
- P2-ACT-007 is the only open current action. No n8n write, deactivation,
  rollback, publish, customer message, credential operation, Meta setting,
  Data Table mutation, or product/mixed-language re-test was performed.
- Current issue state and `prompt2_issue_dispositions` now agree: eight
  future/deferred bounded issues and two live-blocked issues (P0-18/P0-20).
  Prompt-2 execution remains complete; current-pilot acceptance is not
  complete until the live drift is reconciled. Push performed: `NO`.

### 2026-08-15 — P2-ACT-007 live-drift reconciliation

- Fresh `n8n-local` health and full inventory/readback passed against
  `https://vibeacademy.cloud`: 17 workflows, 7 active, 10 inactive, and no
  archived workflows. WA-01, SUB-1, WA-03, WA-04, and WA-05 remain the five
  active production workflows; all candidates, including TEST-P1K, are
  inactive after the approved test-only deactivation.
- WA-04 saved/draft and published version are both
  `92594fa5-ad9e-4720-82af-11222a497668`; the approved
  `d444b20b-304c-49b1-bc54-6183f7a7ea30` pointer was stale. Semantic comparison
  found the approved Products read/normalization/cache path and no unknown
  production behavior, so classification is
  `APPROVED_LEGITIMATE_CURRENT_PRODUCTION_STATE_MANIFEST_STALE`; no WA-04
  rollback or write was performed.
- TEST-P1K `6P4XzmzQNgRkcE9H` was conclusively verified as the known Prompt-1K
  test-only source-contract harness with no production caller, Meta send, or
  production cache/table mutation. It was deactivated with one
  `deactivateWorkflow` operation and re-read inactive.
- Latest WA-04 execution `6609459` completed successfully and read/upserted Config,
  Quick_Replies, Knowledge, and Products. The current `__products` snapshot
  contains active P001 (450 BDT, stock 25) and inactive P002; no customer
  message was sent. Validation has zero errors; existing non-blocking warnings
  remain documented.
- P2-ACT-007 is `VERIFIED`; P0-18 and P0-20 are `CLOSED` for the current
  bounded release scope. Prompt-2 acceptance is complete for the current
  supervised pilot; future infrastructure/enterprise/media/scaling guarantees
  remain deferred and unclaimed. Push performed: `NO`.
