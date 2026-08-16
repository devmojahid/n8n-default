# Prompt 4 Execution Plan — P1-11 through P1-20

Status is intentionally separated into process status and evidence level. A
passing local control fixture is not production proof. This file is the one
Prompt-4 operator plan; issue state remains additive in
`tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`.

## One-time Prompt-3 handoff

Reconciled once on 2026-08-16 Asia/Dhaka after a fresh `n8n-local` health,
inventory, workflow read, version-history read, validation, audit, and
manifest comparison.

- `PROMPT-3 HANDOFF = RECONCILED_ONCE`
- `PROMPT 3 EXECUTION = COMPLETE`
- `PROMPT 3 ACCEPTANCE = COMPLETE_BOUNDED_CURRENT_SCOPE`
- `CURRENT SUPERVISED TEXT/PRODUCT PILOT = ACCEPTED_WITH_BOUNDED_CLAIMS`
- `P3-ACT-004 = VERIFIED`; `P3-ACT-005 = VERIFIED`
- `P3-ACT-002 = DEFERRED_OWNER`; `P3-ACT-003 = DEFERRED_OWNER`
- No Prompt-3 action is currently `OPEN` or `READY_FOR_USER`.
- The current post-f63 evidence remains inherited for the tested P001 and
  handoff paths. It is not reused as proof for a changed Prompt-4 path.
- Current n8n target is the approved `n8n-local` route to
  `https://vibeacademy.cloud`; installed n8n server version is `UNKNOWN`.
- Fresh inventory is 21 workflows, 8 active, 0 archived. Media and test
  candidates remain inactive. The async Sheets support workflow is active as
  an intentional noncritical dependency despite stale inactive wording in its
  name; that is recorded as a metadata discrepancy, not silently changed.
- Current approved versions: WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`,
  SUB-1 `60c0bc9d-5e08-444a-b102-1b05abf6f185`, WA-03
  `68bc2079-0702-493c-95c4-476961998fa6`, WA-04
  `7c69bebf-0748-4cd8-8529-122c3eba9c7e`, WA-05
  `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0`, and async support
  `1ff4350a-a9c4-4745-a911-12032f368089`.
- No Prompt-4 production write, activation, customer/provider test,
  credential change, Data Table mutation, or external side effect has been
  performed by this plan so far.

## Prompt-4 continuation baseline — C0

Re-read on 2026-08-16 after the production-integration continuation prompt:

- `C0 = BASELINE_FROZEN` for the protected production branch.
- `n8n-local` is connected to `https://vibeacademy.cloud`; the installed n8n
  server version remains `UNKNOWN` and is not inferred from MCP `2.69.0`.
- Fresh inventory is **21 workflows, 8 active, 13 inactive, 0 archived**.
  The previous count of 20 is stale bookkeeping, not functional drift.
- The six WhatsApp production/support workflows match the deployment lock in
  active state and saved/published version. The Meta verify utility's
  draft/published difference remains the manifest-approved exception.
- `WA · Prompt 4 Contract Canary (INACTIVE)` remains inactive at draft
  version `95b38d70-004a-4971-9c36-1f8aaa9f4780` with no published version.
- Current audit: 0 critical, 5 high, 14 medium, 1 low across 21 workflows;
  built-in audit remains HTTP 403. No autofix was run.
- Credential and folder listing remain API-permission limited (403); no
  credential value was exposed. Data Table inspection was read-only.
- The 140/140 Prompt-4 fixture passed again. It remains `OFFLINE_FIXTURE`,
  not runtime/provider/customer acceptance.
- No exact P4-ACT-001 approval packet covering named candidate versions,
  rollout/test window, rollback, and evidence fields was found. Protected
  production integration remains gated.

## Prompt-4 commit reconciliation

The four SHAs omitted by the previous machine-state snapshot were verified in
current Git history and are direct Prompt-4 state/bookkeeping commits:

| Commit | Verified scope |
|---|---|
| `6406d9e` | Reconciled Prompt-4 state, 140-case references, and issue commit pointers |
| `a7ab47a` | Linked the Prompt-4 canary guard commit in state |
| `355003a` | Recorded Prompt-4 execution/final-reconciliation state |
| `f5d7b67` | Corrected the Prompt-3 handoff pointer and finalized state pointers |

They changed only `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`; no
unrelated work is being staged. The machine-state commit list will be
reconciled additively in the next bounded local state commit.

## Canonical scope

The current canonical remediation master plan and Prompt-4 require exactly
these ten issues and stop before P1-21:

| Issue | Canonical title |
|---|---|
| P1-11 | Retry budgets + exponential backoff + jitter + Retry-After + DLQ |
| P1-12 | Circuit breakers for Meta/OpenAI/Gemini/Sheets/media download |
| P1-13 | Semantic response assertions: no placeholder/invented price/language mismatch/etc. |
| P1-14 | Prompt-injection/instruction-conflict defenses around retrieved content |
| P1-15 | Media malware/zip-bomb/oversize/time-limit controls where appropriate |
| P1-16 | Retention/deletion workflows for customer data/transcripts/media/execution logs |
| P1-17 | Tenant-aware IDs/access checks everywhere |
| P1-18 | Correlation IDs across subworkflows |
| P1-19 | Synthetic canaries + production shadow tests |
| P1-20 | Feature flags + percentage rollout + instant kill switch |

`P1-21` is outside this plan and will not be executed.

## Dependency-aware execution order

1. P1-18 — correlation foundation
2. P1-11 — retry ownership and budgets
3. P1-12 — dependency-specific breaker behavior
4. P1-13 — deterministic semantic assertions
5. P1-14 — retrieved-content trust boundaries
6. P1-17 — defensive single-business scope
7. P1-16 — scoped retention/deletion controls
8. P1-15 — inactive media hardening
9. P1-20 — flags, deterministic rollout, final kill veto
10. P1-19 — isolated canary/shadow controls

This follows the canonical default order. The local control library is kept
dependency-light so the first staging evidence can cover all ten without
introducing PostgreSQL, Redis, queue mode, a new Data Table, an AV service, or
another monitoring platform.

## Issue scoreboard / operator queue

| Wave | Issue | Dependency | Reality | Required runtime change | Evidence invalidated | Test gate | Evidence level | Status | Commit | Human Action | Next action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P4-A | P1-18 | Prompt-3 `trace_id` | B — partial current production | Preserve one ingress trace and prove Data Table/Merge/Execute/no-wait/error/subworkflow continuity | P1-18 affected trace paths only; Prompt-3 content evidence inherited | TRACE-01..13 plus exact inactive candidate path | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb, 71e729a | P4-ACT-001 | Wire the smallest inactive candidate and re-read its return envelope |
| P4-B | P1-11 | P1-18 | B — partial current production | One retry owner, typed classification, bounded attempt/elapsed budgets, Retry-After, ambiguous Meta send reconciliation, terminal ledger | SUB-1 sender/failure evidence and directly shared status paths | RETRY-01..18 plus retry/failure envelope contract | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb, 71e729a | P4-ACT-001 | Integrate only after idempotency/ambiguous-send review; do not enable native resend blindly |
| P4-B | P1-12 | P1-11 | E for text dependencies; D/F for media/Gemini | Provider+operation+business breaker with safe degradation and bounded half-open behavior | Dependency failure evidence only; normal product/handoff evidence inherited | BREAKER-01..14 plus provider-specific staging fault injection | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-001 | Choose current Data Table state contract or record pilot limitation before live wiring |
| P4-C | P1-13 | P1-18, P1-11 | B — partial current production | Deterministic final semantic gate before SUB-1; source-backed price/stock, placeholder, language, policy, opt-out/handoff checks | Product/language/fallback/send paths if gate is wired | SEM-01..15 plus current product/source regression | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-001 | Add to inactive WA-01 candidate only after exact node contract review |
| P4-C | P1-14 | P1-13 | B/C — partial plus offline-only | T0/T1/T2 data envelope, deterministic action allowlist, delimited retrieved content, no privileged model control | AI prompt/output and injection paths only | INJECT-01..16 plus inactive media transcript cases | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-001 | Inspect prompt field allowlist and candidate graph before any integration |
| P4-D | P1-17 | P1-18 | B/F — defensive single-business scope; full multi-tenant deferred | Reuse current business/phone binding; fail closed on wrong scope for touched reads/writes | Scope-sensitive paths only; no broad historical migration | SCOPE-01..11 plus live candidate scope fixtures | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-004 | Preserve `SINGLE_BUSINESS`; do not claim multi-tenant readiness |
| P4-D | P1-16 | P1-17 | B/F — cleanup partial; host retention unknown | Synthetic-only dry-run and explicitly scoped deletion contract; preserve protected evidence; document host limits | No runtime evidence invalidated by dry-run-only work | RETENTION-01..12 plus WA-05 read-only audit | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-002 | Owner/legal retention decision and host access remain deferred; no real delete |
| P4-E | P1-15 | P1-14 | D/F — staging/inactive only | Byte/signature, size, archive, timeout, MIME and cleanup controls in inactive media candidate | Media candidate evidence only; text pilot inherited | MEDIA-SEC-01..14; candidate remains inactive | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-003 | Harden candidate only; no media activation or AV purchase |
| P4-F | P1-20 | P1-18, P1-17 | B — broad bot/admin controls partial | Safe-default feature decision, stable bucket, flag audit, final live kill veto before customer side effect | Only feature-controlled paths | FLAG-01..15 plus candidate final-boundary test | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-001 | Decide exact current feature scope; keep media/proactive flags disabled |
| P4-F | P1-19 | P1-20 | C/F — offline only; provider/customer canary deferred | Synthetic/no-side-effect shadow envelope with version fingerprint and deduped failure signal | Canary/shadow evidence only | CANARY-01..12; no customer/provider side effect | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb, 85c3526, 8b91698 | P4-ACT-001 | Add only a controlled inactive/deployment-time canary if justified |

The `806a6bb` local commit contains the first control seam and its durable
evidence. It does not imply any row is production-integrated.

## Current wave: P4-A / shared control seam

Added, side-effect-free staging artifacts:

- `real-workflows/whatsapp-ai-agent/scripts/prompt4-controls.mjs`
- `real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs`

The fixture currently passes 140 cases across TRACE, RETRY, BREAKER, SEM,
INJECT, MEDIA-SEC, RETENTION, SCOPE, FLAG, and CANARY families. It uses only
synthetic identifiers and no provider calls, customer data, credentials,
workflow writes, Data Table writes, or n8n executions.

An intentionally inactive n8n contract-canary candidate was also created for
the P1-19 isolation boundary: `WA · Prompt 4 Contract Canary (INACTIVE)`
(`xwa1fKpl0oqvXOKL`), version
`95b38d70-004a-4971-9c36-1f8aaa9f4780`. It has two nodes, one valid
connection, zero validation errors/warnings, and remains outside the
production deployment lock. The n8n test trigger correctly refused to run it
because activation would be required; no activation was performed, so this is
structural staging evidence only.
The candidate also has manual, successful-execution, and error-execution
payload retention disabled.

A fresh post-creation `n8n-local` inventory returned 21 workflows, 8 active,
and 0 archived. The added candidate is the only new inventory item; this is an
approved staging addition outside the production deployment lock, not a
production behavior change or unexplained functional drift.

## Prompt-4 Acceptance Continuation Checklist

This checklist is version/evidence-aware. A checked offline or staging item is
not production acceptance. `P4-ACT-001` remains the protected promotion gate;
P4-ACT-002/003/004 remain legitimate owner deferrals.

### P1-18 — Correlation IDs across subworkflows

- [x] baseline/current version, live gap, release disposition, candidate target, impact map, and relevant schemas verified
- [ ] version-bound WA-01/SUB-1 implementation completed and saved candidate re-read
- [x] static/offline TRACE tests passed in 140/140; [ ] inactive/runtime contract test passed
- [x] negative missing/invalid trace tests passed; [ ] restart/concurrency/stale runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as OFFLINE_FIXTURE; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-11 — Retry budgets, backoff, Retry-After, and terminal disposition

- [x] baseline/current version, live gap, release disposition, candidate target, impact map, and HTTP/Data Table schemas verified
- [ ] bounded retry owner integrated and saved candidate re-read
- [x] static/offline RETRY tests passed in 140/140; [ ] inactive/runtime failure test passed
- [x] permanent/ambiguous/exhaustion cases passed offline; [ ] restart/concurrency/duplicate runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as OFFLINE_FIXTURE; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-12 — Dependency-specific circuit breakers

- [x] baseline/current version, live gap, release disposition, candidate targets, impact map, and schemas verified
- [ ] current text-dependency breaker integrated and saved candidate re-read
- [x] static/offline BREAKER tests passed in 140/140; [ ] inactive fault-injection runtime test passed
- [x] policy/permanent exclusions passed offline; [ ] half-open/restart/stale-state runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as OFFLINE_FIXTURE; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-13 — Semantic response assertions

- [x] baseline/current version, active-path gap, release disposition, candidate target, impact map, and AI/parser schemas verified
- [ ] deterministic final send gate integrated and saved candidate re-read
- [x] static/offline SEM tests passed in 140/140; [ ] inactive/runtime semantic test passed
- [x] placeholder/unknown/invented-fact cases passed offline; [ ] provider/customer language/fallback evidence
- [ ] bounded repair/retry and stale-state runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as OFFLINE_FIXTURE; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-14 — Retrieved-content and prompt-injection boundaries

- [x] baseline/current version, trust gap, release disposition, candidate target, impact map, and AI/tool schemas verified
- [ ] runtime trust/action boundary integrated and saved candidate re-read
- [x] static/offline INJECT tests passed in 140/140; [ ] inactive/runtime adversarial test passed
- [x] malicious content/allowlist cases passed offline; [ ] runtime restart/stale-path test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as OFFLINE_FIXTURE; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-15 — Inactive media hardening

- [x] baseline/current version, media inactive state, current gap, release disposition, target, impact map, and binary/media schemas verified
- [ ] candidate hardening readback and saved candidate re-read completed
- [x] static/offline MEDIA tests passed in 140/140; [ ] inactive n8n media runtime test passed
- [x] malformed/oversize/archive/cleanup cases passed offline; [ ] timeout/restart runtime test passed
- [x] rollback is inactive-only; [x] P4-ACT-003 recorded DEFERRED_OWNER
- [ ] promoted media version or production/provider/customer media evidence (out of scope)
- [x] evidence reconciled as OFFLINE_FIXTURE/DEFERRED_OWNER; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-16 — Retention/deletion controls

- [x] baseline/current version, application/host gap, release disposition, targets, impact map, and storage paths verified
- [ ] destructive runtime workflow integrated (not currently authorized) or candidate readback after change
- [x] static dry-run/retention tests passed in 140/140; [ ] inactive n8n deletion runtime test passed
- [x] wildcard/legal-hold/protected-row cases passed offline; [ ] restart/recovery runtime test passed
- [x] rollback/no-live-delete recorded; [x] P4-ACT-002 recorded DEFERRED_OWNER
- [ ] production deletion/provider/customer evidence without explicit approval
- [x] evidence reconciled as OFFLINE_FIXTURE/DEFERRED_OWNER; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-17 — Defensive single-business scope

- [x] baseline/current version, current-scope gap, release disposition, targets, impact map, and Data Table schemas verified
- [ ] touched-boundary checks integrated and saved candidate re-read
- [x] static SCOPE tests passed in 140/140; [ ] inactive n8n wrong-scope runtime test passed
- [x] wrong-scope read/write cases passed offline; [ ] restart/stale scope runtime test passed
- [x] rollback/no-migration recorded; [x] P4-ACT-004 recorded DEFERRED_OWNER
- [ ] cross-business production/provider/customer evidence (full multi-tenant is deferred)
- [x] evidence reconciled as OFFLINE_FIXTURE/DEFERRED_OWNER; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-20 — Feature flags, deterministic rollout, and kill switch

- [x] baseline/current version, final-veto gap, release disposition, target, impact map, and schemas verified
- [ ] final veto integrated and saved candidate re-read
- [x] static/offline FLAG tests passed in 140/140; [ ] inactive n8n final-boundary runtime test passed
- [x] invalid/stable-bucket/precedence cases passed offline; [ ] restart/stale-config runtime test passed
- [x] rollback/current baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as OFFLINE_FIXTURE; [x] Human Action and staging commit recorded
- [ ] final bounded disposition

### P1-19 — Synthetic canary and shadow isolation

- [x] baseline/current version, runtime gap, release disposition, inactive target, impact map, and schemas verified
- [ ] version-bound runtime shadow integrated; [x] existing candidate saved/re-read
- [x] static/offline CANARY tests passed in 140/140; [x] candidate remains inactive with no published version
- [x] side-effect isolation cases passed offline; [ ] version-bound n8n canary execution passed
- [x] rollback is removal/inactive state; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] provider/customer canary or production shadow evidence; [ ] post-integration regression
- [x] evidence reconciled as OFFLINE_FIXTURE/INACTIVE_RUNTIME; [x] Human Action and staging commits recorded
- [ ] final bounded disposition

## Evidence inheritance and invalidation map

Inherited without invalidation:

- Prompt-3 post-f63 P001 and handoff provider/status correlation for the exact
  versions and paths already tested.
- HMAC, product-source, opt-out, admin authorization, handoff, status
  reconciliation, and async projection evidence where no Prompt-4 runtime
  path has changed.
- Prompt-3 regression incident records and rollback references as historical
  constraints.

Invalidated only if the corresponding runtime path is changed:

- P1-18: trace continuity and subworkflow return evidence.
- P1-11: sender retry, ambiguous outcome, terminal failure, and provider/status
  correlation evidence.
- P1-12: provider failure/degraded behavior and recovery evidence.
- P1-13/P1-14: AI output, prompt construction, semantic fallback, and
  injection-sensitive paths.
- P1-17/P1-16: scope-sensitive state and deletion/retention behavior.
- P1-15: inactive media candidate only; media pilot evidence remains out of
  scope.
- P1-20/P1-19: feature-gated/canary paths only.

Markdown, state, evidence, or changelog edits alone do not invalidate a valid
runtime proof. Before any production behavior change, this map must be
narrowed to exact workflow versions, nodes, interfaces, and retests.

## Boundaries and unresolved risks

- Current release remains `SUPERVISED_SMALL_BUSINESS_PILOT`.
- Google Sheets remains merchant control plane; n8n Data Tables remain the
  lightweight runtime/cache/state layer.
- No PostgreSQL, Redis, queue mode, new external broker, malware scanner,
  paid monitoring, or multi-tenant platform is introduced by the staging seam.
- Media, proactive messaging, enterprise HA/DR, arbitrary concurrency,
  exactly-once/zero-duplicate claims, automatic owner echo, and full host-level
  retention remain unclaimed/deferred.
- Native n8n retry settings cannot by themselves provide dynamic
  `Retry-After` behavior or safe ambiguous Meta resend semantics; any live
  integration must make the retry owner explicit.
- Installed n8n server version is still `UNKNOWN`.
- The stale async-support workflow name is a metadata parity item; its active
  state is intentional in the release manifest and was not changed.

## Wave gate

Before leaving staging:

1. review the exact inactive candidate graph and current node schemas;
2. define the cross-workflow field survival matrix;
3. run the relevant inactive/runtime failure tests;
4. re-read saved and published version identities;
5. check manifest parity and rollback;
6. update only invalidated evidence;
7. obtain protected promotion approval if a live behavior change is still
   required.

Do not start P1-21 from this file.

## Final reconciliation — 2026-08-16

The safe Prompt-4 staging execution is complete for this session. All ten
canonical issues were opened, classified, researched, exercised by the
140-case offline contract suite, and recorded in the machine state. The
inactive canary candidate was re-read at
`95b38d70-004a-4971-9c36-1f8aaa9f4780`, validated with zero errors/warnings,
and confirmed inactive; its two trigger attempts were refused without
activation and its execution/evaluation lists are empty.

Fresh `n8n-local` parity reads show the six approved production/support
workflow IDs and draft/published versions still match the deployment lock;
the only additional workflow is the deliberate inactive Prompt-4 candidate
outside that lock. The final audit scanned 21 workflows with 0 critical, 5
high, 14 medium, and 1 low finding; the candidate's expected unauthenticated
webhook warning is staging-only and was not auto-fixed.

Therefore:

- `PROMPT 4 EXECUTION = COMPLETE` for safe, bounded staging work;
- `PROMPT 4 ACCEPTANCE = NOT_COMPLETE` because no protected production
  integration/provider/customer acceptance was authorized or proven;
- current human action queue remains `P4-ACT-001` (`READY_FOR_USER`) plus the
  legitimate owner deferrals `P4-ACT-002` through `P4-ACT-004`;
- `P1-21` remains the next canonical issue, but must not be executed in this
  session.
