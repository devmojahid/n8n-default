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
  version `b51b53ca-281b-46ed-909a-c91331d4e91d` with no published version;
  its output is bound to the exact RF1x/V2 candidate versions.
- Current audit: 0 critical, 5 high, 14 medium, 1 low across 21 workflows;
  built-in audit remains HTTP 403. No autofix was run.
- Credential and folder listing remain API-permission limited (403); no
  credential value was exposed. Data Table inspection was read-only.
- The post-hardening 173/173 Prompt-4 fixture passed again. It remains
  `OFFLINE_FIXTURE`,
  not runtime/provider/customer acceptance.
- No exact P4-ACT-001 approval packet covering named candidate versions,
  rollout/test window, rollback, and evidence fields was found. Protected
  production integration remains gated.

## Prompt-4 continuation gap audit and applied corrections

Fresh reads of the current inactive RF1/V2 graphs identified two bounded
integration gaps that are safe to correct without touching the active release:

| Gap | Affected candidate boundary | Existing evidence | Applied minimum correction | Invalidation |
|---|---|---|---|---|
| Correlation metadata was not persisted through the existing `wa_buffer` and `wa_message_status` row shapes | RF1 `📥 Buffer Insert` → `📤 Drain Buffer` → `🏁 Winner + Merge`; RF1 status capture/reconcile → `💾 Upsert Message Status` | 173 offline continuity cases; inactive structural readback | Kept the existing table schemas; added trace/config/scope/recipient metadata to the existing buffer JSON envelope and a redacted status metadata envelope; restored it at the winner/status boundary | Invalidated only RF1 candidate trace/buffer/status continuity evidence and the bound canary version; inherited active Prompt-3 evidence remains unchanged |
| Semantic helper coverage was stronger offline than the actual final RF1 send-intent gate | RF1 `🧾 Extract & Clean` → candidate V2 sender | 173 offline semantic/injection cases; inactive graph readback | Added deterministic language/placeholder/instruction/unsupported-price fail-safe checks at the final RF1 extraction boundary; kept source-backed product replacement and bounded handoff fallback | Invalidated only candidate semantic/injection/fallback evidence and the bound canary version; no active production evidence is invalidated |

The candidate edits remain `INACTIVE_RUNTIME` work. No production write,
activation, Data Table mutation, provider call, or customer test is authorized
by this gap audit.

## Current continuation readback — 2026-08-16 13:18 UTC

The bounded corrections were applied only to inactive drafts and re-read after
each write:

| Candidate | Workflow ID | Current draft version | Published | Active | Validation |
|---|---|---|---|---|---|
| WA-01/RF1 | `RF1x7PyBvOOYTB6Z` | `96de294e-799d-4d65-a069-06903c460a42` | `null` | `false` | 89 enabled nodes, 105 valid connections, 241 expressions, 0 errors, 0 warnings; all Code nodes syntax-checked |
| SUB-1/V2 | `V2mTqvY6wx57jKMg` | `e9b7e99e-817c-4872-9b77-fb87c80a8760` | `null` | `false` | 29 enabled runtime nodes, 31 valid connections, 80 expressions, 0 errors, 0 warnings |
| Contract canary | `xwa1fKpl0oqvXOKL` | `b51b53ca-281b-46ed-909a-c91331d4e91d` | `null` | `false` | 2 nodes, 1 valid connection, 0 errors, 0 warnings; bound to RF1 `96de294e…` and V2 `e9b7e99e…` |

The V2 candidate now exposes provider response headers through the current
HTTP Request response configuration so `Retry-After` can be classified when a
real approved test is later run; it still intentionally has no automatic
resend, because an ambiguous Meta send must first be reconciled by provider
message/status evidence. The RF1 candidate now performs a final deterministic
language/placeholder/instruction/unsupported-price check before the sender
intent. The canary was rebound after the V2 write and remains inactive.

The final local syntax pass then found and corrected a real JavaScript string
literal defect in the RF1 winner/merge Code node. The corrected node was
re-read at RF1 draft `96de294e-799d-4d65-a069-06903c460a42` (version-history
entry 709/version 29); all 15 RF1 Code nodes now compile locally. The canary
was rebound to this latest RF1 draft and re-read at version-history entry 710.
This invalidated only superseded inactive-candidate/canary readback, not any
active production evidence.

The inactive webhook trigger was deliberately not activated:
`n8n_test_workflow` refused execution because the workflow is inactive. This is
an honest structural/readback result, not a canary execution claim.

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
unrelated work is being staged. The continuation candidate/evidence record is
now committed locally in `6a1085f`, with pointer reconciliation in `3f929ef`
and final machine-state pointer bookkeeping in `1318691`.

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

## Targeted current research used for this continuation

Checked 2026-08-16. Only findings that changed a design or evidence decision
are recorded here:

- [n8n Data Table](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.datatable)
  documents row/table operations, including insert, retrieve, update, delete,
  and upsert. Consequence: the inactive RF1 candidate carries the required
  turn contract inside the existing row value and does not assume a row write
  returns the original item shape.
- [n8n Execute Sub-workflow](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.executeworkflow)
  and [sub-workflow guidance](https://docs.n8n.io/build/flow-logic/break-workflows-into-smaller-parts)
  describe explicit input modes and required sub-workflow inputs. Consequence:
  the candidate keeps explicit trace/config/scope/recipient envelopes and
  rejects missing required identity instead of silently regenerating it.
- [n8n error handling](https://docs.n8n.io/build/flow-logic/error-handling)
  and [execution data controls](https://docs.n8n.io/build/understand-workflows/understand-executions/customize-executions-data)
  were checked for failure/retention boundaries. Consequence: execution and
  host-level retention remain separate from application-controlled cleanup;
  no unsupported host-retention claim is made.
- [OWASP RAG Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html)
  and [OWASP LLM prompt injection guidance](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
  support the T0/T1/T2 separation, least privilege, deterministic tool/action
  validation, and the explicit statement that perfect immunity is not claimed.
- Official n8n documentation was retrieved through `n8n-docs` search/getPage;
  Context7 resolved `/n8n-io/n8n-docs` and the continuation query was quota
  limited after resolution. The earlier successful Context7 n8n documentation
  query remains supporting research; no design decision is based on the
  quota-limited response.

Community/forum/social discovery was used only to identify failure modes and
was not used as API/schema authority. Current live n8n-local readback and the
official sources above govern the candidate decisions.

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

## Prompt-4 inactive candidate integration — C1/C2/C3/C5

The protected production branch remains unchanged. The following inactive
candidates were built through `n8n-local`, written with validate-only
previews before each applied update, and re-read after every write:

| Candidate | Workflow ID | Draft version | Published | Active | Validation |
|---|---|---|---|---|---|
| WA-01 Prompt-4 integration candidate | `RF1x7PyBvOOYTB6Z` | `96de294e-799d-4d65-a069-06903c460a42` | `null` | `false` | 89 enabled nodes, 105 valid connections, 241 expressions, 0 errors, 0 warnings |
| SUB-1 Prompt-4 sender candidate | `V2mTqvY6wx57jKMg` | `e9b7e99e-817c-4872-9b77-fb87c80a8760` | `null` | `false` | 29 enabled runtime nodes, 31 valid connections, 80 expressions, 0 errors, 0 warnings |
| Contract canary | `xwa1fKpl0oqvXOKL` | `b51b53ca-281b-46ed-909a-c91331d4e91d` | `null` | `false` | 2 nodes, 1 valid connection, 0 errors, 0 warnings; bound to RF1 `96de294e…`/V2 `e9b7e99e…` |
| SUB-2 inactive media candidate | `6Ge4MJ3DgB9xKEYo` | `2f5c253f-cd41-43e3-8b9c-825e3fa17032` | `null` | `false` | 64 enabled runtime nodes, 96 valid connections, 39 expressions, 0 errors, 0 warnings |

The WA-01 candidate carries `trace_id`, `config_version`, business scope, and
recipient identity through the changed winner/merge and caller mappings. It
rejects missing provider IDs rather than generating `inbound:` fallbacks and
adds bounded semantic/trust envelopes without adding model tools. The SUB-1
candidate rejects invalid identity, keeps Meta sending single-attempt, records
redacted typed terminal metadata, and performs last-moment reads of both the
existing `wa_config_cache` kill-switch key and current `wa_state` policy before
the provider branch. A failed final read, live opt-out, or live handoff blocks
the side effect. No new Data Table, credential, provider, paid service, or
production workflow was added.

Every Code-node `jsCode` in both candidates was syntax-checked locally after
the final graph writes. These are `INACTIVE_RUNTIME` structural/readback
results only: no candidate execution, provider call, customer message, or
production acceptance is claimed. Evidence is recorded in
`tasks/evidence/PROMPT-4-CANDIDATE-INTEGRATION-2026-08-16.md`.

The production deployment lock remains parity-clean for the six active
WhatsApp/support workflows. The manifest's older inactive-candidate draft
pointers (`528aa1de` for RF1x and `c87aaddb` for V2) are intentionally not
treated as production drift: they predate this unapproved staging continuation
and are classified `STAGING_CANDIDATE_POINTER_STALE`. The
current candidate versions are recorded in the Prompt-4 state/evidence, while
the manifest release ID and all production pointers remain unchanged.

## Issue scoreboard / operator queue

| Wave | Issue | Dependency | Reality | Required runtime change | Evidence invalidated | Test gate | Evidence level | Status | Commit | Human Action | Next action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P4-A | P1-18 | Prompt-3 `trace_id` | B — partial current production | Preserve one ingress trace and prove Data Table/Merge/Execute/no-wait/error/subworkflow continuity in the inactive WA-01/SUB-1 seam | Candidate trace/config/scope/recipient paths; unchanged Prompt-3 content evidence inherited | TRACE-01..15, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, 71e729a, current RF1 `96de294e`/V2 `e9b7e99e` | P4-ACT-001 | Freeze candidate packet; promotion and runtime correlation require exact approval |
| P4-B | P1-11 | P1-18 | B — partial current production | Keep one Meta attempt, typed classification, bounded terminal metadata, Retry-After header capture, and no blind ambiguous resend in inactive SUB-1 | Candidate sender/failure/terminal paths and directly shared status evidence | RETRY-01..27, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, current V2 `e9b7e99e` | P4-ACT-001 | Keep one-attempt behavior frozen; replay-safe DLQ and provider reconciliation remain unproven |
| P4-B | P1-12 | P1-11 | E for text dependencies; D/F for media/Gemini | Inactive SUB-1 Meta gate and scoped state projection using existing `wa_config_cache`; bounded best-effort half-open behavior | Candidate dependency failure/degraded/recovery evidence; normal product/handoff evidence inherited | BREAKER-01..14, schema/node validation, 0-row synthetic-state check; provider fault injection remains protected | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | a7cce5d, current V2 `e9b7e99e` | P4-ACT-001 | Production breaker/provider proof remains approval-gated; distributed atomicity/restart and media/Gemini guarantees remain unproven |
| P4-C | P1-13 | P1-18, P1-11 | B — partial current production | Deterministic final semantic envelope/fallback before the inactive sender; preserve source-backed product truth and language/opt-out/handoff precedence | Candidate AI output, semantic fallback, and sender intent paths | SEM-01..15, RETRY/trace fixture, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, current RF1 `96de294e` | P4-ACT-001 | Freeze semantic candidate evidence; no production/provider proof yet |
| P4-C | P1-14 | P1-13 | B/C — partial plus offline-only | T0/T1/T2 prompt boundary and bounded output rejection for instruction/secret/privilege leakage in inactive WA-01 | Candidate prompt/output/injection paths only | INJECT-01..16, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, current RF1 `96de294e` | P4-ACT-001 | Keep inactive; adversarial runtime evidence requires approved test packet |
| P4-D | P1-17 | P1-18 | B/F — defensive single-business scope; full multi-tenant deferred | Reuse current business/phone binding; fail closed on wrong scope for touched reads/writes | Scope-sensitive paths only; no broad historical migration | SCOPE-01..11 plus live candidate scope fixtures | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-004 | Preserve `SINGLE_BUSINESS`; do not claim multi-tenant readiness |
| P4-D | P1-16 | P1-17 | B/F — cleanup partial; host retention unknown | Synthetic-only dry-run and explicitly scoped deletion contract; preserve protected evidence; document host limits | No runtime evidence invalidated by dry-run-only work | RETENTION-01..12 plus WA-05 read-only audit | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-002 | Owner/legal retention decision and host access remain deferred; no real delete |
| P4-E | P1-15 | P1-14 | D/F — staging/inactive only | Existing byte/signature, MIME, size, archive-rejection and cleanup controls plus explicit 5s URL/15s download timeouts, three-hop redirect cap, and no cross-origin credential forwarding in inactive SUB-2 | Media candidate download/redirect/timeout evidence only; text pilot inherited | MEDIA-SEC-01..14; four HTTP node validations; inactive SUB-2 workflow validation/readback; candidate remains inactive | INACTIVE_RUNTIME | TESTED_STAGING | a7cce5d | P4-ACT-003 | No native max-response-byte/pixel sandbox/malware/provider proof; no media activation |
| P4-F | P1-20 | P1-18, P1-17 | B — broad bot/admin controls partial | Carry kill-switch input and perform final live config-cache and `wa_state` reads/veto immediately before the inactive sender branch | Candidate final-veto path only; baseline HMAC/product/handoff evidence inherited | FLAG-01..15, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, current RF1 `96de294e`/V2 `e9b7e99e` | P4-ACT-001 | Freeze final-veto packet; no real rollout or provider call without approval |
| P4-F | P1-19 | P1-20 | C/F — inactive-only; provider/customer canary deferred | Synthetic/no-side-effect shadow envelope with version fingerprint bound to RF1/V2 and deduped failure signal | Canary/shadow evidence only; superseded binding evidence is historical | CANARY-01..12, syntax parse, inactive readback; inactive trigger refusal; no customer/provider side effect | INACTIVE_RUNTIME | TESTED_STAGING | 806a6bb, 85c3526, 8b91698, current canary `b51b53ca` | P4-ACT-001 | Keep inactive; any provider/customer canary requires exact approval |

The `806a6bb` local commit contains the first control seam and its durable
evidence. It does not imply any row is production-integrated.

## Current wave: P4-A / shared control seam

Added, side-effect-free staging artifacts:

- `real-workflows/whatsapp-ai-agent/scripts/prompt4-controls.mjs`
- `real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs`

The post-hardening fixture passes 173 cases across TRACE, RETRY, BREAKER, SEM,
INJECT, MEDIA-SEC, RETENTION, SCOPE, FLAG, and CANARY families. It uses only
synthetic identifiers and no provider calls, customer data, credentials,
workflow writes, Data Table writes, or n8n executions.

An intentionally inactive n8n contract-canary candidate was also created for
the P1-19 isolation boundary: `WA · Prompt 4 Contract Canary (INACTIVE)`
(`xwa1fKpl0oqvXOKL`), current draft
`b51b53ca-281b-46ed-909a-c91331d4e91d`. It has two nodes, one valid
connection, zero validation errors/warnings, and remains outside the
production deployment lock. The n8n test trigger correctly refused to run it
because activation would be required; no activation was performed, so this is
structural staging evidence only.
The candidate binds its synthetic output to WA-01 `96de294e-799d-4d65-a069-06903c460a42`
and SUB-1 `e9b7e99e-817c-4872-9b77-fb87c80a8760`, and has manual,
successful-execution, and error-execution payload retention disabled.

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
- [x] version-bound WA-01/SUB-1 inactive implementation completed and saved candidate re-read (`96de294e`/`e9b7e99e`)
- [x] static/offline TRACE tests passed in 173/173; [ ] inactive/runtime contract execution not run because the path can reach external side effects
- [x] negative missing/invalid trace tests passed; [ ] restart/concurrency/stale runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: inactive correlation contract is staged; production proof remains approval-gated

### P1-11 — Retry budgets, backoff, Retry-After, and terminal disposition

- [x] baseline/current version, live gap, release disposition, candidate target, impact map, and HTTP/Data Table schemas verified
- [x] bounded single-attempt/terminal sender contract integrated in inactive candidate and re-read (`e9b7e99e`); response headers expose `Retry-After`
- [x] static/offline RETRY tests passed in 173/173; [ ] inactive/runtime failure test not run because no safe provider stub is attached
- [x] permanent/ambiguous/exhaustion cases passed offline; [ ] restart/concurrency/duplicate runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: one-attempt ambiguous-send protection is staged; Retry-After-aware replay/DLQ and provider proof remain unproven

### P1-12 — Dependency-specific circuit breakers

- [x] baseline/current version, live gap, release disposition, candidate targets, impact map, and schemas verified
- [x] architecture checkpoint recorded: reuse the existing `wa_config_cache` only in the inactive SUB-1 candidate; add no table/infrastructure; claim only bounded best-effort single-business state because Data Table atomicity/distributed restart semantics are not proven
- [x] impact map recorded before the candidate edit: P1-12 dependency-failure/degraded-send evidence is invalidated and must be re-read; inherited product, HMAC, opt-out, handoff, status, and async evidence remains unchanged because the active graphs are untouched
- [x] current text-dependency breaker integrated and saved candidate re-read (`e9b7e99e`; inactive, unpublished)
- [x] static/offline BREAKER tests passed in 173/173; [ ] inactive fault-injection runtime test passed
- [x] policy/permanent exclusions passed offline; [ ] half-open/restart/stale-state runtime test passed
- [x] rollback baseline recorded as prior inactive sender draft `82de89e1` (version history entry 697/version 17); [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME with explicit bounded Data Table limitation; [x] Human Action and staging commit pending bookkeeping
- [x] final bounded disposition: inactive Meta breaker seam is staged; distributed/restart/provider proof remains unproven

### P1-13 — Semantic response assertions

- [x] baseline/current version, active-path gap, release disposition, candidate target, impact map, and AI/parser schemas verified
- [x] bounded semantic envelope/fallback integrated into the inactive WA-01 candidate and saved/re-read (`96de294e`)
- [x] static/offline SEM tests passed in 173/173; [ ] inactive/runtime semantic execution not run because the candidate can call model/provider paths
- [x] placeholder/unknown/invented-fact cases passed offline; [ ] provider/customer language/fallback evidence
- [ ] bounded repair/retry and stale-state runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: deterministic semantic fallback is staged; provider/customer acceptance remains unproven

### P1-14 — Retrieved-content and prompt-injection boundaries

- [x] baseline/current version, trust gap, release disposition, candidate target, impact map, and AI/tool schemas verified
- [x] T0/T1/T2 prompt boundary and bounded output rejection integrated into inactive WA-01 and saved/re-read (`96de294e`)
- [x] static/offline INJECT tests passed in 173/173; [ ] inactive/runtime adversarial execution not run because no isolated model stub is attached
- [x] malicious content/allowlist cases passed offline; [ ] runtime restart/stale-path test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: T0/T1/T2 trust boundary and bounded rejection are staged; isolated runtime adversarial proof remains unproven

### P1-15 — Inactive media hardening

- [x] baseline/current version, media inactive state, current gap, release disposition, target, impact map, and binary/media schemas verified
- [x] architecture checkpoint recorded: use the existing inactive SUB-2 candidate and native HTTP Request limits only; no activation, archive processor, AV service, or new infrastructure
- [x] impact map recorded before the candidate edit: only inactive media download/redirect/timeout evidence is invalidated; active text/product, consent, handoff, and provider evidence remains inherited
- [x] candidate hardening readback and saved candidate re-read completed (`2f5c253f-cd41-43e3-8b9c-825e3fa17032`; inactive, unpublished)
- [x] static/offline MEDIA tests passed in 173/173; [ ] inactive n8n media runtime test passed
- [x] malformed/oversize/archive/cleanup cases passed offline; [x] HTTP schema/node/workflow validation passed; [ ] timeout/restart runtime test passed
- [x] rollback is inactive-only to original SUB-2 draft `d0fcdb01-92a2-4902-984c-15fb94345d1d` or read-only version-history entry 698/version 1; [x] P4-ACT-003 recorded DEFERRED_OWNER
- [ ] promoted media version or production/provider/customer media evidence (out of scope)
- [x] evidence reconciled as INACTIVE_RUNTIME/DEFERRED_OWNER; [x] Human Action and staging commit pending bookkeeping
- [x] final bounded disposition: inactive media download limits are staged; activation, decoder/malware, and provider/customer proof remain deferred

### P1-16 — Retention/deletion controls

- [x] baseline/current version, application/host gap, release disposition, targets, impact map, and storage paths verified
- [ ] destructive runtime workflow integrated (not currently authorized) or candidate readback after change
- [x] static dry-run/retention tests passed in 173/173; [ ] inactive n8n deletion runtime test passed
- [x] wildcard/legal-hold/protected-row cases passed offline; [ ] restart/recovery runtime test passed
- [x] rollback/no-live-delete recorded; [x] P4-ACT-002 recorded DEFERRED_OWNER
- [ ] production deletion/provider/customer evidence without explicit approval
- [x] active WA-05 cleanup re-read and runtime-validated at `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0`; [x] evidence reconciled as OFFLINE_FIXTURE/DEFERRED_OWNER; [x] Human Action recorded
- [x] final bounded disposition: application cleanup remains current bounded behavior; legal, host, backup, provider, and destructive customer deletion remain owner-deferred

### P1-17 — Defensive single-business scope

- [x] baseline/current version, current-scope gap, release disposition, targets, impact map, and Data Table schemas verified
- [ ] touched-boundary checks integrated and saved candidate re-read
- [x] static SCOPE tests passed in 173/173; [ ] inactive n8n wrong-scope runtime test passed
- [x] wrong-scope read/write cases passed offline; [ ] restart/stale scope runtime test passed
- [x] rollback/no-migration recorded; [x] P4-ACT-004 recorded DEFERRED_OWNER
- [ ] cross-business production/provider/customer evidence (full multi-tenant is deferred)
- [x] active WA-01/WA-04 scope/state/status/handoff surfaces re-inventoried read-only; [x] evidence reconciled as OFFLINE_FIXTURE/DEFERRED_OWNER; [x] Human Action recorded
- [x] final bounded disposition: defensive single-business scoping only; full multi-tenant access/isolation remains deferred

### P1-20 — Feature flags, deterministic rollout, and kill switch

- [x] baseline/current version, final-veto gap, release disposition, target, impact map, and schemas verified
- [x] final veto integrated and saved/re-read in inactive WA-01/SUB-1 (`96de294e`/`e9b7e99e`)
- [x] static/offline FLAG tests passed in 173/173; [ ] inactive n8n final-boundary execution not run because the candidate is intentionally inactive
- [x] invalid/stable-bucket/precedence cases passed offline; [ ] restart/stale-config runtime test passed
- [x] rollback/current baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: final emergency veto is staging-only and percentage rollout remains unapproved

### P1-19 — Synthetic canary and shadow isolation

- [x] baseline/current version, runtime gap, release disposition, inactive target, impact map, and schemas verified
- [x] version-bound runtime shadow integrated; [x] existing candidate saved/re-read
- [x] pre-write drift check found the canary still bound to the superseded candidate; only the inactive canary binding is invalidated, with no production evidence affected; it now binds the current inactive RF1/V2 drafts `96de294e`/`e9b7e99e`
- [x] static/offline CANARY tests passed in 173/173; [x] candidate remains inactive with no published version
- [x] side-effect isolation cases passed offline; [ ] version-bound n8n canary execution passed
- [x] rollback is removal/inactive state; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] provider/customer canary or production shadow evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: version-bound no-side-effect canary remains inactive; provider/customer canary requires approval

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
- P1-12 staging now has a real inactive Meta breaker gate/state projection in
  SUB-1. It reuses `wa_config_cache` and does not claim Data Table atomicity,
  distributed concurrency, restart durability, or safe real-provider probes.
- P1-15 staging now has explicit native HTTP timeout/redirect controls in the
  inactive SUB-2 media candidate. The current HTTP node exposes no native
  maximum response-byte option; actual-byte validation, decoder limits,
  process-time limits, malware scanning, and media activation remain
  unproven/deferred.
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

## Final reconciliation — 2026-08-16 continuation

The prior safe Prompt-4 staging execution was complete for its earlier
checkpoint. This continuation added and validated the inactive P1-12 Meta
breaker seam, added bounded inactive SUB-2 media download controls, corrected
the inactive canary's stale SUB-1 binding, and completed targeted
reconciliation.
All ten canonical issues were opened, classified, researched, exercised by
the post-hardening 173-case offline contract suite, and recorded in the
machine state. The inactive canary candidate was re-read at
`b51b53ca-281b-46ed-909a-c91331d4e91d`, validated with zero errors/warnings,
syntax-checked, and confirmed inactive; its prior trigger attempts were
refused without activation and its execution/evaluation lists remain empty.

Fresh `n8n-local` parity reads show the six approved production/support
workflow IDs and draft/published versions still match the deployment lock;
the additional Prompt-4 integration candidates remain deliberately inactive
and outside that lock. The final audit scanned 21 workflows with 0 critical, 5
high, 14 medium, and 1 low finding; the candidate's expected unauthenticated
webhook warning is staging-only and was not auto-fixed.

Therefore, at the prior checkpoint:

- `PROMPT 4 EXECUTION = COMPLETE` for safe, bounded staging work;
- `PROMPT 4 ACCEPTANCE = NOT_COMPLETE` because no protected production
  integration/provider/customer acceptance was authorized or proven;
- current human action queue remains `P4-ACT-001` (`READY_FOR_USER`) plus the
  legitimate owner deferrals `P4-ACT-002` through `P4-ACT-004`;
- read-only config-cache inspection found no temporary Prompt-4 kill-switch
  row; no temporary rollout, breaker fault, retry fixture, credential, or
  customer state was created;
- `P1-21` remains the next canonical issue, but must not be executed in this
  session.

The bounded continuation bookkeeping commits are `a7cce5d`, `572f96f`, and
`b477a21` (the current inactive fail-closed hardening/evidence wave), with the
latest helper/evidence reconciliation committed locally as `a159648` and the
state/plan binding committed as `cbf5173`.
Push was not performed. Prompt-4 acceptance remains
approval/provider/customer-evidence gated; this file records no production
promotion.
