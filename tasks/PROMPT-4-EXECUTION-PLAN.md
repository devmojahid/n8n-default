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
- `WA · Prompt 4 Contract Canary (INACTIVE)` remains inactive at current draft
  version `a101495c-40e7-49c0-ba9c-c69048a99fc7` with no published version;
  its output is bound to current RF1 `797f75ec-1504-4afd-b10e-6899f91e48e3`
  and V2 `73621ac7-d1c9-4d24-85b8-1066153fccd7`. The earlier `a26c9f7b`
  proof is historical and invalidated by this rebinding.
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

## Superseded continuation readback — 2026-08-16 13:18 UTC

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
  Context7 resolved `/n8n-io/n8n-docs` and returned the current full-response
  body/headers/status, timeout, redirect, and cross-origin credential guidance.
  The local node schema and runtime validation were checked against the same
  HTTP Request assumptions.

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
| WA-01 Prompt-4 integration candidate | `RF1x7PyBvOOYTB6Z` | `797f75ec-1504-4afd-b10e-6899f91e48e3` | `null` | `false` | 89 enabled nodes, 105 valid connections, 241 expressions, 0 errors, 0 warnings |
| SUB-1 Prompt-4 sender candidate | `V2mTqvY6wx57jKMg` | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | `null` | `false` | 29 enabled runtime nodes, 31 valid connections, 0 runtime-profile errors/warnings after terminal-envelope correction; current inactive draft |
| Contract canary | `xwa1fKpl0oqvXOKL` | `a101495c-40e7-49c0-ba9c-c69048a99fc7` | `null` | `false` | 2 nodes, 1 valid connection, 0 runtime-profile errors/warnings; bound to RF1 `797f75ec…`/V2 `73621ac7…`; current inactive draft |
| SUB-2 inactive media candidate | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | `null` | `false` | 64 enabled runtime nodes, 96 valid connections, 39 expressions, 0 errors, 0 warnings |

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
| P4-A | P1-18 | Prompt-3 `trace_id` | B — partial current production | Preserve one ingress trace and prove Data Table/Merge/Execute/no-wait/error/subworkflow continuity in the inactive WA-01/SUB-1 seam | Candidate trace/config/scope/recipient paths; unchanged Prompt-3 content evidence inherited | TRACE-01..15, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, 71e729a, current RF1 `797f75ec`/V2 `73621ac7` | P4-ACT-001 | Freeze candidate packet; promotion and runtime correlation require exact approval |
| P4-B | P1-11 | P1-18 | B — partial current production | Keep one Meta attempt, typed classification, bounded terminal metadata, Retry-After header capture, and no blind ambiguous resend in inactive SUB-1 | Candidate sender/failure/terminal paths and directly shared status evidence | RETRY-01..27, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, current V2 `73621ac7` | P4-ACT-001 | Keep one-attempt behavior frozen; replay-safe DLQ and provider reconciliation remain unproven |
| P4-B | P1-12 | P1-11 | E for text dependencies; D/F for media/Gemini | Inactive SUB-1 Meta gate and scoped state projection using existing `wa_config_cache`; bounded best-effort half-open behavior | Candidate dependency failure/degraded/recovery evidence; normal product/handoff evidence inherited | BREAKER-01..14, schema/node validation, 0-row synthetic-state check; provider fault injection remains protected | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | a7cce5d, current V2 `73621ac7` | P4-ACT-001 | Production breaker/provider proof remains approval-gated; distributed atomicity/restart and media/Gemini guarantees remain unproven |
| P4-C | P1-13 | P1-18, P1-11 | B — partial current production | Deterministic final semantic envelope/fallback before the inactive sender; preserve source-backed product truth and language/opt-out/handoff precedence | Candidate AI output, semantic fallback, and sender intent paths | SEM-01..15, RETRY/trace fixture, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, current RF1 `797f75ec` | P4-ACT-001 | Freeze semantic candidate evidence; no production/provider proof yet |
| P4-C | P1-14 | P1-13 | B/C — partial plus offline-only | T0/T1/T2 prompt boundary and bounded output rejection for instruction/secret/privilege leakage in inactive WA-01 | Candidate prompt/output/injection paths only | INJECT-01..16, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, current RF1 `797f75ec` | P4-ACT-001 | Keep inactive; adversarial runtime evidence requires approved test packet |
| P4-D | P1-17 | P1-18 | B/F — defensive single-business scope; full multi-tenant deferred | Reuse current business/phone binding; fail closed on wrong scope for touched reads/writes | Scope-sensitive paths only; no broad historical migration | SCOPE-01..11 plus live candidate scope fixtures | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-004 | Preserve `SINGLE_BUSINESS`; do not claim multi-tenant readiness |
| P4-D | P1-16 | P1-17 | B/F — cleanup partial; host retention unknown | Synthetic-only dry-run and explicitly scoped deletion contract; preserve protected evidence; document host limits | No runtime evidence invalidated by dry-run-only work | RETENTION-01..12 plus WA-05 read-only audit | OFFLINE_FIXTURE | TESTED_STAGING | 806a6bb | P4-ACT-002 | Owner/legal retention decision and host access remain deferred; no real delete |
| P4-E | P1-15 | P1-14 | D/F — staging/inactive only | Existing byte/signature, MIME, size, archive-rejection and cleanup controls plus explicit 5s URL/15s download timeouts, three-hop redirect cap, and no cross-origin credential forwarding in inactive SUB-2 | Media candidate download/redirect/timeout evidence only; text pilot inherited | MEDIA-SEC-01..14; four HTTP node validations; inactive SUB-2 workflow validation/readback; candidate remains inactive | INACTIVE_RUNTIME | TESTED_STAGING | a7cce5d, b477a21; current draft 4039e693 | P4-ACT-003 | No native max-response-byte/pixel sandbox/malware/provider proof; no media activation |
| P4-F | P1-20 | P1-18, P1-17 | B — broad bot/admin controls partial | Carry kill-switch input and perform final live config-cache and `wa_state` reads/veto immediately before the inactive sender branch | Candidate final-veto path only; baseline HMAC/product/handoff evidence inherited | FLAG-01..15, syntax parse, candidate readback | INACTIVE_RUNTIME | IMPLEMENTED_STAGING | 806a6bb, current RF1 `797f75ec`/V2 `73621ac7` | P4-ACT-001 | Freeze final-veto packet; no real rollout or provider call without approval |
| P4-F | P1-19 | P1-20 | C/F — inactive-only; provider/customer canary deferred | Synthetic/no-side-effect shadow envelope with version fingerprint bound to RF1/V2 and deduped failure signal | Previous canary runtime proof invalidated by rebinding; current canary remains inactive and unpublished | CANARY-01..12, syntax parse, current full readback; no customer/provider side effect | IMPLEMENTED_STAGING | IMPLEMENTED_STAGING | 806a6bb, 85c3526, 8b91698, `a101495c` current readback; previous `ce196d4` is historical | P4-ACT-001 | Keep current canary inactive; any provider/customer canary requires exact approval |

The `806a6bb` local commit contains the first control seam and its durable
evidence. It does not imply any row is production-integrated.

## Historical wave record: P4-A / shared control seam (superseded by current parity below)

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
`0a235767-91ad-482c-b237-a5a234d649b5`. It has two nodes, one valid
connection, zero validation errors/warnings, and remains outside the
production deployment lock. The n8n test trigger correctly refused to run it
because activation would be required; no activation was performed, so this is
structural staging evidence only.
The candidate binds its synthetic output to WA-01 `797f75ec-1504-4afd-b10e-6899f91e48e3`
and SUB-1 `4c75e8e3-615b-4bc9-bcef-774a301952f6`, and has manual,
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
- [x] version-bound WA-01/SUB-1 inactive implementation completed and saved candidate re-read (`797f75ec`/`73621ac7`)
- [x] static/offline TRACE tests passed in 173/173; [ ] inactive/runtime contract execution not run because the path can reach external side effects
- [x] negative missing/invalid trace tests passed; [ ] restart/concurrency/stale runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: inactive correlation contract is staged; production proof remains approval-gated

### P1-11 — Retry budgets, backoff, Retry-After, and terminal disposition

- [x] baseline/current version, live gap, release disposition, candidate target, impact map, and HTTP/Data Table schemas verified
- [x] bounded single-attempt/terminal sender contract integrated in inactive candidate and re-read (`73621ac7`); response headers expose `Retry-After`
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
- [x] current text-dependency breaker integrated and saved candidate re-read (`73621ac7`; inactive, unpublished)
- [x] static/offline BREAKER tests passed in 173/173; [ ] inactive fault-injection runtime test passed
- [x] policy/permanent exclusions passed offline; [ ] half-open/restart/stale-state runtime test passed
- [x] rollback baseline recorded as prior inactive sender draft `82de89e1` (version history entry 697/version 17); [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME with explicit bounded Data Table limitation; [x] Human Action and staging commit pending bookkeeping
- [x] final bounded disposition: inactive Meta breaker seam is staged; distributed/restart/provider proof remains unproven

### P1-13 — Semantic response assertions

- [x] baseline/current version, active-path gap, release disposition, candidate target, impact map, and AI/parser schemas verified
- [x] bounded semantic envelope/fallback integrated into the inactive WA-01 candidate and saved/re-read (`797f75ec`)
- [x] static/offline SEM tests passed in 173/173; [ ] inactive/runtime semantic execution not run because the candidate can call model/provider paths
- [x] placeholder/unknown/invented-fact cases passed offline; [ ] provider/customer language/fallback evidence
- [ ] bounded repair/retry and stale-state runtime test passed
- [x] rollback baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: deterministic semantic fallback is staged; provider/customer acceptance remains unproven

### P1-14 — Retrieved-content and prompt-injection boundaries

- [x] baseline/current version, trust gap, release disposition, candidate target, impact map, and AI/tool schemas verified
- [x] T0/T1/T2 prompt boundary and bounded output rejection integrated into inactive WA-01 and saved/re-read (`797f75ec`)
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
- [x] candidate hardening readback and saved candidate re-read completed (`4039e693-e3ee-434e-a840-6294eb139461`; inactive, unpublished)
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
- [x] final veto integrated and saved/re-read in inactive WA-01/SUB-1 (`797f75ec`/`73621ac7`)
- [x] static/offline FLAG tests passed in 173/173; [ ] inactive n8n final-boundary execution not run because the candidate is intentionally inactive
- [x] invalid/stable-bucket/precedence cases passed offline; [ ] restart/stale-config runtime test passed
- [x] rollback/current baseline recorded; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] promoted version; [ ] production runtime/provider/customer evidence; [ ] post-integration regression
- [x] evidence reconciled as INACTIVE_RUNTIME; [x] Human Action and staging draft recorded
- [x] final bounded disposition: final emergency veto is staging-only and percentage rollout remains unapproved

### P1-19 — Synthetic canary and shadow isolation

- [x] baseline/current version, runtime gap, release disposition, inactive target, impact map, and schemas verified
- [x] version-bound runtime shadow integrated; [x] existing candidate saved/re-read
- [x] pre-write drift check found the canary still bound to a superseded candidate; only the inactive canary binding was invalidated, with no production evidence affected; the final current canary binds RF1/V2 drafts `797f75ec`/`73621ac7`
- [x] static/offline CANARY tests passed in 173/173; [x] candidate remains inactive with no published version
- [x] side-effect isolation cases passed offline; [ ] current-version n8n canary execution remains unrun because activation requires the protected approval/test packet (superseded `a26c9f7b` execution is historical only)
- [x] rollback is removal/inactive state; [x] P4-ACT-001 recorded READY_FOR_USER
- [ ] provider/customer canary or production shadow evidence; [ ] post-integration regression
- [x] evidence reconciled as IMPLEMENTED_STAGING/INACTIVE_RUNTIME; [x] Human Action and current inactive staging draft recorded
- [x] final bounded disposition: version-bound no-side-effect canary remains inactive; provider/customer canary requires approval

## Latest inactive-only correction — 2026-08-16 13:40–13:47 UTC

The previous inactive SUB-1/canary readback was not accepted as final after a
current n8n documentation check exposed a response-envelope mismatch. The
HTTP Request node's full-response mode returns the body together with headers
and status, so the candidate validator had to unwrap `body` before reading
Meta's `messages[0].id` and error code.

- SUB-1 `V2mTqvY6wx57jKMg` moved from draft
  `e9b7e99e-817c-4872-9b77-fb87c80a8760` to current draft
  `4c75e8e3-615b-4bc9-bcef-774a301952f6` (version history 712/version 22).
- `🧾 Validate Provider Response` now handles direct body, full-response
  body, nested error body, status/code, case-insensitive `Retry-After`, and
  malformed-success ambiguity without copying raw provider envelopes into
  the return contract.
- `🧾 Return OK` and `🧾 Terminal Send Result` no longer dereference the
  optional cosmetic-typing node on a branch where it did not execute.
  They use the executed validator/current input envelope and explicit
  `COSMETIC_NOT_RUN` fallback.
- Synthetic execution of the corrected Code node covered full-response
  success, malformed success, and HTTP 429/error-body plus `Retry-After`;
  all seven SUB-1 Code nodes compile, n8n runtime validation remains
  zero-error/zero-warning, and the candidate remains inactive/unpublished.
- The contract canary moved from draft
  `b51b53ca-281b-46ed-909a-c91331d4e91d` to current draft
  `940afe8a-44b3-445c-9e95-2429a3c6cf17` (version history 713/version 10)
  and now binds RF1 `96de294e-799d-4d65-a069-06903c460a42` plus the current
  SUB-1 draft `4c75e8e3-615b-4bc9-bcef-774a301952f6`.
- Invalidation is limited to the superseded inactive sender/canary
  structural evidence. No active/published workflow, manifest release,
  credential, Data Table row, provider call, or customer evidence changed.

Candidate-only rollback is SUB-1 draft `e9b7e99e-817c-4872-9b77-fb87c80a8760`
and canary draft `b51b53ca-281b-46ed-909a-c91331d4e91d`. P4-ACT-001 remains
`READY_FOR_USER`; this correction does not create production acceptance.

## Latest inactive semantic/canary correction — 2026-08-16 14:12 UTC

The inactive RF1 semantic gate was re-read against the current gap audit. Its
previous language assertion only failed for Bangla input and its unsupported
price check focused on currency-marked values. The smallest candidate-only
correction adds deterministic Latin-script mismatch handling for English
responses, preserves mixed-language handling, blocks unsupported bare numeric
price/stock claims, and selects the language-appropriate safe fallback. The
new RF1 draft is `797f75ec-1504-4afd-b10e-6899f91e48e3` (history entry 715,
version 30), inactive/unpublished, with 89 enabled nodes, 105 valid
connections, 241 expressions, and 0 validation errors/warnings. Synthetic
execution covered unknown numeric price, English→Bangla mismatch,
Bangla→English mismatch, and mixed-language cases; no external side effect
occurred.

The inactive canary was then rebound from draft `940afe8a-44b3-445c-9e95-2429a3c6cf17`
to `0a235767-91ad-482c-b237-a5a234d649b5` (history entry 716/version 11).
It now accepts the canonical `business_scope_key` while retaining a safe
backward-compatible `business_scope` fallback, and binds RF1 `797f75ec…` plus
SUB-1 `4c75e8e3…`. The canary re-read validates with 0 errors/warnings; a
synthetic valid/missing-field run proved the no-side-effect envelope. Both
workflows remain inactive and unpublished. Previous RF1 `96de294e…` and
canary `940afe8a…` are immediate candidate rollback points; production
versions are unchanged.

## Latest inactive media retry correction — 2026-08-16 14:06 UTC

Read-only inspection of the inactive SUB-2 media candidate found that
`🔗 Resolve Media URL Retry` had an empty HTTP Request `options` object while
the primary resolution node already had the intended limits. Using the current
HTTP Request schema, the retry node was updated only in inactive workflow
`6Ge4MJ3DgB9xKEYo` and re-read with the same 5-second timeout, three-hop
redirect cap, and disabled cross-origin credential forwarding. The resulting
draft is `4039e693-e3ee-434e-a840-6294eb139461` (version-history entry 714,
version 2), unpublished and inactive; runtime validation remains 0 errors and
0 warnings. This invalidates only the previous inactive media retry-node
readback. The prior candidate draft `2f5c253f-cd41-43e3-8b9c-825e3fa17032`
is retained as the immediate candidate rollback point, and the original
`d0fcdb01-92a2-4902-984c-15fb94345d1d`/history entry 698 remains the broader
rollback baseline. Media was not activated and no provider/customer request
was made.

## Deployment-lock preflight diagnostic hardening — 2026-08-16 14:04 UTC

The repository-side deployment checker was run in its explicitly offline
`--manifest-only` mode. Before this continuation it crashed while resolving
missing `export_file` values instead of returning a controlled result. The
smallest fail-closed correction is in
`real-workflows/whatsapp-ai-agent/scripts/check-prompt2-deployment-lock.mjs`:
missing export paths are now reported as validation errors. The rerun returns
`FAIL` with structured errors for the pre-existing manifest classification and
missing-artifact gaps (GUK5cNasnlD1OUpS, V2mTqvY6wx57jKMg, and
0Nzkbi3rTdU4Tr6W); it does not claim manifest-only parity or production
readiness. The manifest was not rewritten, no workflow was changed, and the
active production pointers remain unchanged. `node --check` and the 173-case
offline Prompt-4 suite pass after this tooling-only change.

## Final read-only acceptance-continuation readback — 2026-08-16 14:23 UTC

Fresh `n8n-local` reads after the last candidate correction confirm:

- health is `ok` for `https://vibeacademy.cloud`; MCP/control-plane version is
  `2.69.0`, while the installed n8n server version remains `UNKNOWN`;
- inventory is 21 workflows, 8 active, 13 inactive, and 0 archived;
- active production/support pointers are unchanged: WA-01 `f63d7e34…`, SUB-1
  `60c0bc9d…`, WA-03 `68bc2079…`, WA-04 `7c69bebf…`, WA-05 `18a9d1d4…`, and
  async support `1ff4350a…`;
- final inactive candidates are RF1 `797f75ec…`, V2 `4c75e8e3…`, canary
  `0a235767…`, and SUB-2 `4039e693…`; each is inactive, unpublished, and
  validates with zero errors/warnings;
- execution and evaluation lists are empty for all four candidates; the
  canary was not activated and no provider/customer side effect occurred;
- the instance audit reports 0 critical, 5 high, 14 medium, and 1 low
  finding across 21 workflows; built-in audit access remains HTTP 403 and
  credentials read access remains HTTP 403, with no secret values exposed;
- 11 Data Tables were listed read-only; no table or row was created, updated,
  deleted, or used as a fault fixture.

This is the final staging/readback evidence for the continuation. It does not
replace P4-ACT-001, provider/status correlation, customer-visible acceptance,
or production Prompt-4 acceptance. The bounded candidate/state/checker
reconciliation was committed locally as `358e64e`; no push was performed.

## Fresh read-only re-audit — 2026-08-16 14:38 UTC

No production or candidate write occurred after the prior checkpoint. A fresh
`n8n-local` health/inventory read remains `ok` at `https://vibeacademy.cloud`
with 21 workflows, 8 active, 13 inactive, and 0 archived. RF1, V2, the
contract canary, and SUB-2 remain inactive/unpublished at the recorded current
draft versions and all four validate with zero errors/warnings. Their execution
and evaluation lists remain empty. The instance audit remains 0 critical, 5
high, 14 medium, and 1 low; 11 Data Tables were listed read-only and the
`__p4_` temporary-row search returned zero rows. P4-ACT-001 remains
`READY_FOR_USER`; no new provider/customer evidence exists.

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

## Fresh strict-profile audit and bounded candidate correction — 2026-08-16

Fresh `n8n-local` validation was run with both the runtime and strict profiles.
The runtime profile remains valid with zero errors and zero warnings for RF1,
V2, the canary, and SUB-2. The strict profile reports one type error on each
RF1/V2 dynamic Wait `amount` expression because the schema describes the field
as a number while the n8n expression representation is a string. Current n8n
documentation explicitly supports expressions for dynamic node parameters, and
the runtime profile accepts these expressions; changing them to constants would
remove the configured dynamic debounce/pacing behavior. This is recorded as a
validator-profile discrepancy, not silently “fixed” by changing timing.

The same audit found one safe inactive-only reliability correction: V2's
provider classifier handled a 5xx response with a timeout/network marker as
merely retryable, even though the send outcome is ambiguous. Before the
candidate write, the impact map was recorded:

- `INVALIDATED_RETEST_REQUIRED`: V2 P1-11/P1-12 provider-classification,
  terminal-envelope, breaker-projection, and canary-binding evidence;
- `UNCHANGED_AND_INHERITED`: active production, Prompt-3, HMAC, product,
  opt-out, handoff, status, and async evidence because no active graph changes;
- `NOT_APPLICABLE`: media activation, provider/customer acceptance, and
  production rollout until P4-ACT-001 is approved.

The planned smallest correction is to give timeout/network markers precedence
over numeric 5xx retry classification in the inactive V2 Code node. Required
post-write checks are: saved readback, runtime/strict validation, Code-node
syntax/contract checks, the offline suite, and rebinding the inactive canary to
the new V2 draft. The current V2 draft remains the rollback point until the
write and canary rebinding are both re-read.

## Final reconciliation — 2026-08-16 continuation

The prior safe Prompt-4 staging execution was complete for its earlier
checkpoint. This continuation added and validated the inactive P1-12 Meta
breaker seam, added bounded inactive SUB-2 media download controls, corrected
the inactive canary's stale SUB-1 binding, and completed targeted
reconciliation.
All ten canonical issues were opened, classified, researched, exercised by
the post-hardening 173-case offline contract suite, and recorded in the
machine state. The inactive canary candidate was re-read at
  `0a235767-91ad-482c-b237-a5a234d649b5`, validated with zero errors/warnings,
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

## Latest inactive-only kill-switch correction — 2026-08-16 15:02–15:03 UTC

The previously identified fail-open case was corrected only in the inactive
SUB-1 candidate. The final veto now treats an absent
`__p4_emergency_kill_switch` row as the safe normal state, accepts only one
explicit boolean/string `true` or `false` row, and fails closed with a typed
`EMERGENCY_KILL_SWITCH_MALFORMED` reason for malformed or duplicate rows.
Data Table read failure remains a fail-closed
`EMERGENCY_KILL_SWITCH_READ_FAILED` result. The final veto still re-reads live
policy state so opt-out and human ownership remain stronger than the feature
path.

The pre-write impact map was recorded before this inactive edit:

- `INVALIDATED_RETEST_REQUIRED`: V2 P1-20 final-veto behavior and the
  version-bound canary binding;
- `UNCHANGED_AND_INHERITED`: active production, Prompt-3, HMAC, product,
  opt-out, handoff, status, and async evidence because no active graph changed;
- `NOT_APPLICABLE`: production rollout, live kill-switch acceptance, and
provider/customer evidence while P4-ACT-001 remains unapproved.

## Temporary synthetic canary runtime proof — 2026-08-16 15:29–15:30 UTC

The current canary `xwa1fKpl0oqvXOKL` was temporarily activated only for two
side-effect-free webhook tests, then immediately deactivated and re-read.
The canary draft remained version `a26c9f7b-4326-498f-97c8-fc94b6779f22` and
was inactive with `activeVersionId = null` after restoration.

- Positive test `P4-CANARY-LIVE-A` returned `ok: true` and preserved the
  current RF1/V2 fingerprints, non-PII `trace_id`, `config_version`,
  `business_scope_key`, and synthetic recipient key.
- Negative test `P4-CANARY-LIVE-BAD` returned `ok: false` and rejected
  `turn:unknown` as `trace_id:invalid_or_missing`.
- Both responses explicitly reported `provider_side_effect: false`,
  `customer_state_mutation: false`, `cap_consumed: false`,
  `handoff_created: false`, and `production_changed: false`.
- Runtime workflow validation after restoration: 2 nodes, 1 valid
  connection, 0 errors, 0 warnings. The canary's success/error execution
  payload retention is disabled by design, so the n8n execution list remains
  empty; the HTTP response is the retained sanitized test evidence.

This upgrades P1-19 from structural inactive readback to `TESTED_STAGING`.
It does not prove a provider/customer canary, production shadow, or Prompt-4
acceptance. No active production workflow or customer/provider path changed.

Post-write readback and validation:

- V2 `V2mTqvY6wx57jKMg` current draft
  `35f9c9d2-9b33-4112-aa2e-e9ff9f8ff9ee`, version-history entry 720/version
  25, unpublished and inactive; runtime profile: 29 enabled nodes, 31 valid
  connections, 80 expressions, 0 errors, 0 warnings.
- V2 Code-node syntax compilation passed. Actual in-memory node fixtures
  passed for absent row (allow), single false (allow), single true (block),
  malformed value (block), duplicate rows (block), read failure (block),
  opt-out (block), and handoff (block). No Data Table row was written.
- The canary `xwa1fKpl0oqvXOKL` was rebound to V2
  `35f9c9d2…` and current RF1 `797f75ec…`; current draft
  `a26c9f7b-4326-498f-97c8-fc94b6779f22`, version-history entry 721/version
  13, unpublished and inactive. Runtime and strict profiles are valid with
  0 errors; strict reports only its existing three non-blocking webhook/code
  warnings.
- The V2 strict profile still reports the known dynamic `Wait.amount`
  expression type mismatch. The runtime profile accepts the expression and
  the configured pacing behavior was preserved; no constant timing rewrite
  was made.

No production workflow, published version, provider call, customer message,
credential, Data Table row, activation, rollout, or media/proactive behavior
changed. Candidate rollback points are V2 draft
`dda987bb-b946-46ff-8844-8fc46086c551` and canary draft
`f1a3585e-1b93-42eb-a875-1d60fb17a9a5`.

The inactive-only correction and its durable evidence/state reconciliation are
committed locally in `174aef9`.

## P1-12 provider-scope challenge — 2026-08-16

An independent read-only challenge confirmed that the inactive Meta breaker
seam is bounded staging evidence, not a strong distributed breaker guarantee.
Its HALF_OPEN allowance is best-effort because the existing Data Table state
does not prove an atomic compare-and-set claim; concurrent probes, restart
durability, and real provider fault injection remain unproven.

The same challenge found no independently bounded breaker around the current
OpenAI LangChain model subnodes. Adding one would require restructuring the
current AI-agent call boundary rather than a safe local node toggle. The
Google Sheets surfaces are either config synchronization with existing
last-known-good behavior or noncritical asynchronous projection that is kept
off the customer hot path; no Sheets breaker was added without a separate
approved boundary/failure contract. Gemini and media remain inactive/deferred.

Accordingly P1-12 remains `IMPLEMENTED_STAGING` / `INACTIVE_RUNTIME` for the
current Meta seam, with the stronger OpenAI/Sheets/distributed-breaker claim
recorded as a current-pilot limitation rather than manufactured acceptance.
This is an explicit bounded disposition, not a claim that every canonical
provider breaker is production-proven.

## Final continuation re-audit — 2026-08-16 15:49 UTC

The final safe re-audit was completed after the temporary canary restoration.

- `test-prompt4-controls.mjs`: `173/173 PASS`; evidence remains
  `OFFLINE_FIXTURE` and reports no provider/customer side effect.
- `n8n-local` health: PASS; target `https://vibeacademy.cloud`; MCP/control
  plane `2.69.0`; installed n8n server version remains `UNKNOWN`.
- Fresh inventory: 21 workflows, 8 active, 13 inactive, 0 archived.
- RF1, V2, the canary, and SUB-2 remain inactive and unpublished; the canary
  has `activeVersionId = null`. Candidate execution lists remain empty.
- State JSON parsing and `git diff --check` pass. A duplicate
  `latest_candidate_reaudit` JSON key was removed so the durable state no
  longer relies on last-key-wins parser behavior.
- Strict validation still reports the dynamic Wait `amount` expression as a
  string-versus-number type mismatch on RF1 and V2. The current local node
  schema, official n8n documentation, Context7 result, and runtime validation
  support expression-valued numeric parameters. The dynamic debounce/pacing
  behavior was intentionally preserved; replacing it with a constant would be
  a behavioral regression, not a remediation.
- No `__p4_` temporary rows, rollout, breaker fault fixture, retry fixture,
  credential, or customer state was created.

This re-audit changes no production behavior and does not change the required
P4-ACT-001 approval/provider/customer evidence gate.

## Evidence-layer reconciliation — 2026-08-16 15:55 UTC

A fresh comparison of the issue records, scoreboard, and evidence files found
that P1-18 had been labeled `TESTED_STAGING` in one machine-state record even
though its proof consisted of offline contracts and inactive RF1/V2 readback.
The temporary two-node canary does not exercise the full WA-01/SUB-1
Data-Table/Merge/Execute/no-wait/error boundary. P1-18 is therefore corrected
to `IMPLEMENTED_STAGING` / `INACTIVE_RUNTIME`. The Prompt-4 summary counts and
operator table now agree; no runtime artifact changed. The correction is
committed locally in `97daecd`.

## Current parity and candidate supersession — 2026-08-16 17:59 UTC

Fresh full `n8n-local` reads supersede earlier inactive candidate pointers:

| Candidate | Current draft | Active | Published | Evidence |
|---|---|---:|---:|---|
| RF1 WA-01 | `797f75ec-1504-4afd-b10e-6899f91e48e3` | `false` | `null` | current full snapshot; runtime validation 0 errors/0 warnings |
| V2 SUB-1 | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | `false` | `null` | current full snapshot; runtime validation 0 errors/0 warnings |
| P1-19 canary | `a101495c-40e7-49c0-ba9c-c69048a99fc7` | `false` | `null` | current full snapshot; prior temporary runtime proof invalidated by rebinding |
| SUB-2 media | `4039e693-e3ee-434e-a840-6294eb139461` | `false` | `null` | current full snapshot; runtime validation 0 errors/0 warnings |

The new parity record is
`tasks/evidence/PROMPT-4-LIVE-PARITY-2026-08-16.json`. The repository
deployment preflight now passes in protected mode against the exact live
inventory (21 total, 8 active, 13 inactive, 0 archived), with the active
production/support versions unchanged. The intentional active async Sheets
support dependency is classified `PRODUCTION_SUPPORT`; the standalone Meta
verification utility and unrelated Messenger workflows remain outside the
WhatsApp release scope and are not auto-disabled.

The previous canary response proof at `a26c9f7b…` is retained as historical
staging evidence only. It is not reused for current canary `a101495c…`.
Current P1-19 therefore remains `IMPLEMENTED_STAGING`, not `TESTED_STAGING`,
until the current version is tested under an approved safe procedure. No
workflow was activated or published, no provider/customer call was made, and
no Data Table row was changed in this reconciliation.

## Final read-only revalidation — 2026-08-16 18:17 UTC

- Direct local MCP health endpoint: PASS; control-plane `2.69.0`; installed
  n8n server version remains `UNKNOWN`.
- Fresh `n8n-local` inventory: 21 workflows, 8 active, 13 inactive, 0
  archived; the six WhatsApp production/support identities and all Prompt-4
  candidates retain the parity states above.
- Sequential runtime validation: active WA-01 and SUB-1 valid; RF1, V2,
  current canary, and inactive SUB-2 valid with 0 errors and 0 warnings.
- Per-workflow execution lists for RF1, V2, current canary, and SUB-2 each
  returned zero persisted executions. This is isolation evidence, not a
  successful runtime execution.
- Offline suite remains `173/173 PASS`; secret and WhatsApp phone-pattern
  scans pass for the Prompt-4 continuation artifacts; `git diff --check`
  passes.
- The MCP health call itself exceeded its 120-second tool timeout during one
  retry. The local health endpoint and subsequent list/validation/execution
  calls succeeded; no production write was attempted.
- Durable reconciliation commit: `d4dc512`
  (`fix(wa-p4): reconcile protected staging parity`).

## Final P4-ACT-001 authorization audit — 2026-08-16T18:36:27Z

Fresh read-only workflow/version comparison invalidated the pasted protected
approval for the current drafts:

| Candidate | Authorized version | Current draft | Result |
|---|---|---|---|
| RF1 WA-01 `RF1x7PyBvOOYTB6Z` | `797f75ec…` | `797f75ec…` | Match |
| V2 SUB-1 `V2mTqvY6wx57jKMg` | `35f9c9d2…` | `73621ac7…` | Mismatch; invalidates packet |
| P1-19 canary `xwa1fKpl0oqvXOKL` | `a26c9f7b…` | `a101495c…` | Mismatch; invalidates packet |
| SUB-2 media `6Ge4MJ3DgB9xKEYo` | `4039e693…` | `4039e693…` | Match; remains inactive-only |

The current production versions and rollback pointers remain unchanged. The
protected branch is stopped: no promotion, activation, provider/customer
test, or status correlation was performed. Safe work is complete for this
continuation; P4-ACT-001 remains the only current actionable Prompt-4 item and
requires a new exact packet for the current V2/canary versions. P4-ACT-002,
P4-ACT-003, and P4-ACT-004 remain owner deferrals. P1-21 is outside this
session and was not started. This evidence/state update is committed locally
as `14de7bf` (`docs(wa-p4): record final approval invalidation`).

## Fresh final baseline revalidation — 2026-08-16T18:52:34Z

Fresh `n8n-local` health, inventory, full workflow reads, runtime validation,
execution listing, Data Table search, audit, protected preflight, and the
173-case suite were completed read-only. Production remains on the six
approved active/published versions; RF1 `797f75ec…`, V2 `73621ac7…`, canary
`a101495c…`, and SUB-2 `4039e693…` remain inactive/unpublished. All candidate
execution lists are empty, all runtime validations report zero errors, and no
`__p4_` rows exist in the eleven listed tables.

The pasted P4-ACT-001 packet is still invalid because its V2 and canary
versions are `35f9c9d2…` and `a26c9f7b…`. The current protected branch remains
stopped; no provider/customer action is authorized by that stale packet.

## Prompt-4 bookkeeping revalidation — 2026-08-16T19:18:42Z

This is a documentation/state reconciliation only; it is not a runtime
revalidation and it changes no n8n workflow, Data Table, credential, provider,
or customer state.

- Git history was checked for the prior Prompt-4 ledger discrepancy. All 20
  previously omitted SHAs exist on `main`, have Prompt-4 subjects, and touch
  only Prompt-4 state, plan, evidence, release-manifest, or scoped control
  scripts. The machine-state ledger is now ordered through all 51 verified
  Prompt-4 commits, including `a013776`.
- `TEST-PLAN.md` now points to current inactive RF1 `797f75ec…`, V2
  `73621ac7…`, canary `a101495c…`, and SUB-2 `4039e693…`; superseded V2
  `35f9c9d2…` and canary `a26c9f7b…` remain historical only.
- Current evidence remains `173/173 PASS` offline, inactive/unpublished
  candidates, no provider/customer evidence, and no production behavior
  change. P4-ACT-001 remains the single actionable item; P4-ACT-002 through
  P4-ACT-004 remain owner deferrals.

## Current runtime readback after bookkeeping — 2026-08-16T19:27:01Z

The final read-only `n8n-local` readback after the documentation commit
returned the same protected state:

- Health was `ok` for `https://vibeacademy.cloud`; MCP/control-plane version is
  `2.69.0`, installed n8n server version remains `UNKNOWN`, and the available
  MCP update was not applied.
- Inventory is 21 workflows, 8 active, 13 inactive, and 0 archived. The six
  production/support workflows retain the approved active versions; RF1,
  V2, the current canary, and SUB-2 retain their current inactive drafts.
- Full readback confirms RF1 `797f75ec…`, V2 `73621ac7…`, canary
  `a101495c…`, and SUB-2 `4039e693…`, all inactive/unpublished with
  `activeVersionId = null`. Runtime validation returned `valid=true` for all
  four candidates.
- The current audit generated at `2026-08-16T19:27:01.340Z` remains 0
  critical, 5 high, 14 medium, and 1 low; built-in audit remains HTTP 403.
  No high finding was silently cleared or auto-fixed.

No workflow write, activation, publication, Data Table mutation, credential
operation, provider request, or customer test occurred. The stale
version-bound P4-ACT-001 packet remains invalid.

## Replacement P4-ACT-001 packet prepared — 2026-08-16T19:33:05Z

The existing single `P4-ACT-001` Human Action now has an exact replacement
packet in the candidate evidence file for current RF1 `797f75ec…`, V2
`73621ac7…`, and canary `a101495c…`. It explicitly preserves the inactive
media boundary, current production rollback versions, test-identity-only
exposure, one 30-minute UTC window, final kill-switch procedure, and required
provider/status evidence. The approved test identity and window remain
unconfirmed, so the packet is `READY_FOR_USER`, not `VERIFIED`; no duplicate
Human Action was created and no protected action was taken.

## Protected P4-ACT-001 acceptance window opened — 2026-08-16T19:55:55Z

The owner supplied a replacement approval for the exact current candidate
versions. Fresh read-only preflight verified the target
`https://vibeacademy.cloud`, branch `main`, unrelated worktree preservation,
21 workflows (8 active, 13 inactive, 0 archived), all six current production
rollback pointers, exact RF1/V2/canary/SUB-2 draft versions, inactive and
unpublished candidate state, runtime validation with 0 errors/0 warnings,
173/173 Prompt-4 control fixtures, artifact/secret scan, protected deployment
preflight, no candidate executions, and zero temporary `__p4_` rows. The
previous stale authorization is recorded as
`SUPERSEDED_BY_OWNER_P4_ACT_001_CURRENT_VERSION_APPROVAL`.

The existing accepted status/lease/handoff records resolve exactly one
`APPROVED_TEST_IDENTITY`; its raw number is intentionally not emitted. The
authorized UTC window is:

`P4_ACCEPTANCE_WINDOW_START = 2026-08-16T19:55:55Z`

`P4_ACCEPTANCE_WINDOW_END = 2026-08-16T20:25:55Z`

Only the exact RF1/V2 candidates may be promoted. The canary is permitted for
its no-side-effect test and must return inactive afterward. SUB-2 remains
inactive. No media, proactive messaging, new infrastructure, broad rollout,
or P1-21 work is authorized.

## Protected acceptance attempt — blocked and rolled back — 2026-08-16

The owner replacement authorization matched RF1 `797f75ec-1504-4afd-b10e-6899f91e48e3`,
V2 `73621ac7-d1c9-4d24-85b8-1066153fccd7`, and canary
`a101495c-40e7-49c0-ba9c-c69048a99fc7`. The authorized window was
`2026-08-16T19:55:55Z` through `2026-08-16T20:25:55Z`.

The exact RF1/V2 candidates were briefly promoted. The version-bound canary
positive and negative tests passed with no side effects and the canary was
restored inactive. A signed acceptance inbound reached RF1 execution `6715482`
but exposed a mandatory cross-workflow defect: `📥 Buffer Insert` returned a
replacement Data Table row without the trace/config/scope envelope, and
`🏁 Winner + Merge` had `config_version` and scope but no `trace_id`. The path
did not reach SUB-1 or a provider call. This invalidates the frozen candidate
for current Prompt-4 acceptance; no candidate repair is permitted under the
current authorization.

The owner-authorized rollback was completed in dependency order. Old SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185` was restored first, old WA-01
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` was then restored, and RF1/V2 were
deactivated. The synthetic buffer/dedupe marker was dry-run checked and
deleted; final table search found no marker or temporary `__p4_` state.
Final runtime readback at `2026-08-16T20:16:14.273Z` was `21 total / 8 active /
13 inactive / 0 archived`, with media and canary inactive.

Current Prompt-4 acceptance disposition is `NOT_COMPLETE`. The single next
blocker is:

`NEW_VERSION_APPROVAL_REQUIRED — fix RF1 trace_id preservation across the buffer/Data Table and Winner + Merge boundary, create a new exact candidate version, and obtain fresh P4-ACT-001 approval before any further promotion or provider/customer test.`

Do not repeat the acceptance window or owner test for the unchanged frozen
candidate. Do not start P1-21.

## Durable reconciliation commit

The scoped acceptance evidence, rollback/parity records, machine state, and
Human Action update were committed locally in `85e4930`
(`docs(wa-p4): record blocked acceptance rollback`). Unrelated worktree
changes remain unstaged and untouched. No push was performed.

## Prompt-4 bounded candidate stabilization — 2026-08-17

This is a candidate-only continuation of the blocked protected acceptance. It
does not reopen Prompt 1/2/3, does not promote a workflow, and does not start
P1-21. The active production baseline remains WA-01 `f63d7e34…`, SUB-1
`60c0bc9d…`, WA-03 `68bc2079…`, WA-04 `7c69bebf…`, WA-05 `18a9d1d4…`, and
async support `1ff4350a…`.

### Evidence-backed defects and minimum repairs

| Repair | Evidence-backed root cause | Candidate-only repair | Evidence / disposition |
|---|---|---|---|
| `P4-REPAIR-A` — trace continuity | RF1 execution `6715482` showed the Data Table insert returned a replacement row; the serialized envelope still contained the trace, but `🏁 Winner + Merge` rejected the signed trace because its validator rejected a date-bearing numeric fragment. | Keep the existing `wa_buffer` schema; preserve the envelope and apply a non-PII trace validator that rejects phone-like/explicit recipient values while allowing bounded timestamp fragments. Require trace/config/scope/recipient before the winner returns. | Real temporary n8n runtime crossed Insert → Get → Winner/Merge: happy trace/config/scope/recipient survived; `BADTRACE` run stopped with `P4_TRACE_CONTRACT_INVALID`. Rows were deleted and harness removed. `VERIFIED_CANDIDATE`; production unchanged. |
| `P4-REPAIR-B` — language fidelity | The candidate prompt said “same language”, but final extraction/fallbacks were Bangla/English hard-coded and had no explicit current-turn mode or Banglish contract. | Detect current-turn mode before model output; give explicit switch/current script priority; use prior mode only for short neutral input; apply mode-aware quick, product, semantic, injection, and handoff fallback text plus a final output assertion. | Candidate harness `28/28 PASS`; 175-case Prompt-4 suite also passes. This is inactive candidate evidence, not customer acceptance. |
| `P4-REPAIR-C` — handoff surface integrity | `📣 Alert Admin` used a technical diagnostic string. The approved test identity also resolves to the configured admin destination, so the observed screenshot is a `TEST_IDENTITY_COLLISION` plus a surface-separation defect, not evidence for an unproven production customer-routing mismatch. | Separate customer acknowledgement from operator alert; redact operator text; use `admin:<business_scope>` as operator recipient key; suppress operator alert on test-identity collision; dedupe active handoff acknowledgement/alert; preserve handoff case/ownership state. | Offline handoff tests pass; customer surface has no intent/config/trace/debug fields; collision is fail-closed. No owner configuration was changed. `VERIFIED_CANDIDATE`; production unchanged. |

### Stabilized candidate field-survival contract

| Boundary | Required input | Required output | Failure behavior |
|---|---|---|---|
| Gatekeeper → Buffer Insert | `trace_id`, `config_version`, `business_scope_key`, `recipient_key`, event identity | Same fields serialized in existing `content` envelope | Do not write a competing table schema; missing trace is rejected at the winner |
| Buffer Insert → Drain Buffer | Existing `wa_buffer` row plus serialized envelope | Data Table replacement row is decoded from `content` | Invalid/missing envelope fields cannot silently become `turn:unknown` |
| Drain Buffer → Winner/Merge | One or more buffered rows | One winner with one canonical trace and preserved config/scope/recipient | `P4_TRACE_CONTRACT_INVALID` stops the path safely |
| Winner/Merge → RF1/V2 | Customer-visible intent plus trace/config/scope/recipient | Same fields in the sender envelope | No sender/provider call is claimed by this candidate-only run |
| Handoff case → customer/operator surfaces | Case state, language mode, collision flag | Customer ack and operator alert are separate message classes/recipient keys | Customer ack is safe and same-language; operator alert is redacted or suppressed |

### Current candidate freeze

| Candidate | Workflow ID | Exact draft version | Active / published | Changed in this stabilization |
|---|---|---|---|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `8d8da90b-b44a-46d4-b273-ee029509fae6` | `false / null` | Yes — trace, language, semantic/fallback, and handoff surfaces |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | `false / null` | No — retained as the compatible sender candidate |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `7cac3926-576b-49df-a74e-fcbbc143aea6` | `false / null` | Yes — rebound to RF1 `8d8da90b…`; V2 remains `73621ac7…` |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | `false / null` | No; media remains inactive and unapproved |

### Stabilization verification

- `node real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs`:
  **175/175 PASS**, `OFFLINE_FIXTURE`, no provider/customer side effects.
- `node real-workflows/whatsapp-ai-agent/scripts/prompt4-candidate-stabilization.mjs`:
  **28/28 PASS**, `OFFLINE_FIXTURE`, no side effects.
- RF1 runtime validation after final write: 89 enabled nodes, 105 valid
  connections, 241 expressions, 0 errors, 0 warnings; inactive/unpublished.
- Canary runtime validation after rebinding: 2 nodes, 1 valid connection,
  0 errors, 0 warnings; inactive/unpublished.
- Temporary Data Table harness version
  `c19b5fd9-f664-4c62-9bd0-354b292a006f` crossed the actual `wa_buffer`
  Insert/Get/Winner path. Happy output retained all required identity fields;
  invalid trace stopped with `P4_TRACE_CONTRACT_INVALID`. Two exact synthetic
  rows were dry-run checked, deleted, and verified absent; the temporary
  harness was deactivated and deleted.
- Rebound canary runtime test: positive `ok=true` with RF1 `8d8da90b…` and
  V2 `73621ac7…`; negative `turn:unknown` returned `ok=false` with
  `trace_id:invalid_or_missing`; canary restored inactive with
  `activeVersionId=null`.
- No production workflow, credential, provider, customer, media, proactive,
  or rollout state changed. No provider/customer acceptance evidence exists.
- Bounded stabilization files and evidence were committed locally in
  `0fc5a2a` (`fix(wa-p4): freeze stabilized trace language handoff
  candidates`).
- The final scan-only test-helper cleanup is committed locally in `f24ab90`;
  it changes no workflow behavior or production state.

### Fresh approval gate

The candidate family is frozen. Functional editing stops here. The existing
P4-ACT-001 row remains the single action and is updated to
`READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`. The fresh packet must name the
exact RF1 `8d8da90b…`, V2 `73621ac7…`, canary `7cac3926…`, inactive SUB-2
`4039e693…`, the active rollback baselines, the approved test identity
placeholder, the protected test scope, and the requirement that media and
proactive messaging remain disabled. Do not promote under the superseded
approval and do not run P1-21.

## Final protected acceptance window opened — 2026-08-17T01:17:14Z

The owner supplied a new exact P4-ACT-001 authorization for the repaired
candidate family. Fresh read-only preflight matched the exact RF1, V2, canary,
and inactive SUB-2 versions; production remained on the recorded rollback
baseline. The approved identity resolved uniquely without storing its raw
number. Its current collision with the configured admin destination remains
`TEST_IDENTITY_COLLISION=true`; owner configuration was not changed.

The bounded acceptance window is:

`P4_FINAL_ACCEPTANCE_WINDOW_START = 2026-08-17T01:17:14Z`

`P4_FINAL_ACCEPTANCE_WINDOW_END = 2026-08-17T01:47:14Z`

No production-changing operation occurred before the window was recorded.
The exact candidate versions are RF1 `8d8da90b…`, V2 `73621ac7…`, canary
`7cac3926…`, and inactive media SUB-2 `4039e693…`. The required preflight
results were: Prompt-4 controls `175/175 PASS`, candidate stabilization
`28/28 PASS`, protected deployment lock `PASS_PROTECTED_PREFLIGHT`, candidate
runtime validation clean, and secret/PII scan clean. Production promotion,
provider testing, and customer-visible acceptance remain pending at this
checkpoint.

## Final protected acceptance attempt — failed and rolled back — 2026-08-17

The exact owner-authorized RF1/V2/canary family was promoted only after the
recorded window opened. The version-bound canary passed its positive and
negative no-side-effect checks, including exact RF1/V2 fingerprints, valid
trace/config/scope/recipient continuity, and rejection of `turn:unknown`.
The canary was restored inactive before the customer test.

The first and only approved-identity customer test was the English `Hi`
case. RF1 execution `6726623` reached the repaired buffer/Data Table and
Winner/Merge path with `trace_id` present, but failed at `🧾 Extract & Clean`
with `P4_FINAL_CONTRACT_INVALID`. The evidence-backed first loss was the
`💾 Acquire Customer Lease` Data Table write returning a replacement lease
row without `config_version`, `business_scope_key`, `recipient_key`, and
the active configuration snapshot. Downstream `🧠 Build Prompt` therefore
defaulted to `legacy-unpinned` with no product snapshot, and the final
contract gate correctly stopped the path. RF1 did not reach V2/SUB-1; no
provider message, status callback, or customer acceptance evidence exists.

Per the protected failure rule, the customer matrix stopped immediately.
No speculative repair was made under the authorization, and no further
customer/provider or kill-switch tests were run.

Rollback was completed and freshly read back: repaired RF1 and V2 are
inactive; the canary, HMAC probe, and SUB-2 media candidate are inactive; the
accepted WA-01 and SUB-1 baseline versions are active again; the support
baseline remained unchanged. The synthetic dedupe/buffer rows were removed
after scoped dry-run checks, the temporary lease was released with a redacted
failure reason, and the existing handoff record was preserved unchanged.

Disposition:

- `P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`
- `PROMPT 4 EXECUTION = COMPLETE`
- `PROMPT 4 ACCEPTANCE = NOT_COMPLETE`
- no release-manifest promotion was recorded because production was rolled
  back;
- a new RF1 candidate must repair the lease/state field-continuity contract,
  receive a new exact version-bound owner approval, and be tested in a new
  protected window; do not repeat the failed candidate or start P1-21.

## Prompt-4 systemic context-continuity repair — P4-REPAIR-D — 2026-08-17

This candidate-only continuation starts from RF1 execution `6726623`. The
production rollback baseline remains active; no production workflow is being
activated, published, or provider-tested in this Goal.

### Evidence-backed failure

`💾 Acquire Customer Lease` is an `upsert` Data Table boundary. The live
candidate execution returned only the persisted lease row, so the next
`⚡ Quick Match` item no longer contained the immutable current-turn envelope.
`🧾 Final Ownership Veto` then derived `config_version` from the missing
configuration object and produced `legacy-unpinned`; `🧾 Extract & Clean`
failed closed before the sender. This is a replacement-item contract failure,
not a provider or model failure.

### Current-turn context invariant

The candidate contract uses one non-PII operational envelope. Required at the
final RF1 → V2 boundary:

`trace_id`, `config_version`, `config_snapshot_status`,
`business_scope_key`, `recipient_key`, `customer_key`/`wa_id`,
`phone_number_id`, `wamid`/turn identity, `language_mode`,
`handoff_active`/ownership disposition, `opt_out_active`, and the applicable
semantic/policy decision fields. The configuration snapshot itself remains in
the existing `cfg` object at RF1; the stable identity is its validated
`config_version` plus `config_snapshot_status`. Raw customer text is not copied
into the envelope solely for correlation.

At every item-shaping boundary, required context is either explicitly
reconstructed from the authoritative named source or the path fails closed.
No downstream critical path may use `turn:unknown`, `legacy-unpinned`, an empty
business scope, or a guessed recipient when the context should exist.

### Pre-write evidence invalidation map

| Existing evidence | Disposition | Reason / smallest retest |
|---|---|---|
| Prompt-3 accepted baseline content, HMAC, opt-out, and provider/status evidence | `UNCHANGED_AND_INHERITED` | No active workflow is changed; retain as regression baseline. |
| RF1 candidate trace/language/handoff evidence for `8d8da90b` | `INVALIDATED_RETEST_REQUIRED` | RF1 Code/boundary contract changes; rerun boundary, language, product, injection, and handoff candidate tests. |
| V2 candidate envelope evidence for `73621ac7` | `INVALIDATED_RETEST_REQUIRED` | RF1 → V2 context interface changes; rerun V2 contract and terminal envelope tests. |
| Canary evidence for `7cac3926` | `INVALIDATED_RETEST_REQUIRED` | Its bound RF1 fingerprint will change; rebind and rerun positive/negative checks. |
| Inactive media hardening evidence | `UNCHANGED_AND_INHERITED` | SUB-2 is not touched and remains inactive. |
| Historical `6726623` failure | `HISTORICAL_ONLY` | Preserved as the root-cause regression record, not reused as pass evidence. |

### Boundary inventory and repair strategy

The inventory covers config/state reads, dedupe, buffer insert/drain/mark,
Winner reconstruction, lease read/acquire/release, final state recheck,
handoff persistence/reload, status persistence, admin persistence, every RF1
Code/branch boundary, every RF1 Execute Workflow caller, and the V2 counter,
breaker, kill-switch, policy, provider, and terminal paths. Existing safe
boundaries that already use an authoritative named source remain unchanged;
the lease and final-state replacement boundaries receive explicit context
restoration/validation. The RF1 → V2 envelope is extended with the same
`turn_context` object and V2 fails closed if required context is absent or
inconsistent.

Required tests include happy and replacement-only rows, missing/malformed
trace/config/scope/recipient, stale lease, empty state read, optional branch,
handoff reload, multiple buffered synthetic turns, and the preserved
English/Bangla/Banglish, product, injection, opt-out, and handoff suites.

### Freeze rule

After the boundary matrix, inactive runtime harness, failure tests, and
regressions pass, functional editing stops. The exact new RF1/V2/canary draft
versions are recorded and a single fresh P4-ACT-001 approval packet is
prepared. Production remains on the rollback baseline and P1-21 is not
started.

## P4-REPAIR-D final systemic context candidate freeze — 2026-08-17

### Final current runtime readback

Fresh `n8n-local` readback superseded the earlier assumed V2 draft pointer:
the current V2 candidate is `792caef6-f3a9-4391-9442-634a3f13895e`. Its
`🧮 Prepare Send` node validates the same envelope and now emits the validated
configuration snapshot identity. The canary was rebound to this exact current
V2 version before the final canary run. No active production workflow changed.

| Candidate | Workflow ID | Exact current draft | Active / published | Runtime validation |
|---|---|---|---|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `b1b76232-b910-49d5-b057-b4522fba53dc` | no / no | 0 errors, 0 warnings; 107 valid connections; 249 expressions |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `792caef6-f3a9-4391-9442-634a3f13895e` | no / no | 0 errors, 0 warnings; 31 valid connections; 90 expressions |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `652d1333-d595-4f32-83b9-09ec259f1c35` | no / no | 0 errors, 0 warnings; 1 valid connection |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no / no | inactive and unpromoted |

### Boundary inventory result

The final RF1 graph was inspected as 30 Data Table boundaries and 43
Code/branch/Execute Workflow shaping boundaries. The complete V2 graph and
all terminal return branches were also inspected. There is no native Merge
node in RF1; `🏁 Winner + Merge` is the explicit Code reconstruction boundary.

Safe-by-authoritative-source boundaries include config/event parsing, dedupe
event routing, status reconciliation, admin event sourcing, opt-out/admin
caller mappings, logging projections, lease release, and handoff case reload
after the explicit restore. The repaired replacement boundaries are:

- `💾 Acquire Customer Lease` → `🧾 Restore Turn Context After Lease`;
- `📖 Final State Recheck` → `🧾 Restore Turn Context After State Recheck`;
- `📥 Buffer Insert` plus `🏁 Winner + Merge` snapshot/identity envelope;
- `🧾 Decide Customer Lease`, `⚡ Quick Match`, `🧠 Build Prompt`,
  `🧾 Extract & Clean`, and `🧾 Final Ownership Veto` fail-closed guards;
- `🚻 Gatekeeper` and `🛠️ Admin Command` ingress context construction;
- RF1 Execute Workflow mappings carrying `turn_context` into every current
  sender/admin/confirmation/logging boundary;
- V2 `▶️ When Called`, `🧮 Prepare Send`, and every terminal return envelope.

### Real inactive runtime harness

Temporary workflow `P4 · Turn Context Replacement Harness (INACTIVE)` and
temporary table `__p4_context_harness_20260817` were created only in the
current n8n project, activated for the isolated test, and then deleted.
The runtime path was Webhook → Code seed → Data Table insert → replacement-row
read → Code restoration. The persisted row intentionally contained only lease
columns, proving that snapshot/scope/recipient/phone/turn fields cannot be
obtained by accidental Data Table passthrough.

- Positive runtime invocation at `2026-08-17T02:16:47Z`: complete context
  restored; `provider_side_effect=false`, `customer_state_mutation=false`,
  `handoff_created=false`.
- Negative runtime invocations at `2026-08-17T02:16:56Z`–`02:16:57Z` for
  missing trace, legacy config, wrong scope, wrong recipient, and missing
  snapshot: all failed at the assertion boundary before any side effect.
- Temporary workflow and table were read back as absent after cleanup.

An additional full-path inactive harness then exercised real Data Table
`upsert` operations for lease, state, and handoff, buffer insert/read, Winner
reconstruction, and final handoff reload. Its positive result was
`VALIDATED_FINAL_HANDOFF_RELOAD`; four malformed-context cases failed closed.
The 12-node harness and all four temporary tables were deleted and verified
absent.

### Final candidate regression evidence

- Prompt-4 control suite: `175/175 PASS`, `OFFLINE_FIXTURE`.
- Candidate stabilization suite: `28/28 PASS`, `OFFLINE_FIXTURE`.
- Context continuity suite: `20/20 PASS`, `OFFLINE_FIXTURE`.
- Final canary at `2026-08-17T02:19:57Z`: positive version/field continuity
  `ok=true`; negative `turn:unknown` `ok=false`; no provider/customer/cap/
  handoff state; canary restored inactive.
- Product, injection, language, handoff, opt-out, and sender protections
  remain covered by the passed inherited stabilization suite. No customer or
  provider acceptance is claimed in this candidate-only Goal.

### Freeze and approval state

`P4-REPAIR-D = VERIFIED_CANDIDATE`.
Functional editing stops at this exact family. Production remains on the
accepted RF1 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` and SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185` baselines. A single fresh
`P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL` packet is required
for RF1 `b1b76232…`, V2 `792caef6…`, and canary `652d1333…`; SUB-2 remains
inactive and unapproved. Prompt-4 acceptance is still `NOT_COMPLETE` and
P1-21 is not started.

## Program-level protected acceptance attempt — 2026-08-17

The program-level owner authorization matched the frozen P4-REPAIR-D family
exactly. Read-only preflight passed at the target `https://vibeacademy.cloud`:
the 175/175 control suite, 28/28 stabilization suite, and 20/20 context
continuity suite passed; candidate validation returned zero errors and zero
warnings; the rollback versions were present; the approved test identity was
resolved without recording its raw value; and media/proactive behavior stayed
disabled. The authorized window was recorded as
`2026-08-17T02:50:49Z`–`2026-08-17T03:20:49Z`.

V2 `792caef6…` and RF1 `b1b76232…` were promoted/read back in dependency
order. The canary `652d1333…` passed its corrected direct-payload positive
check (exact RF1/V2 fingerprints and all continuity fields) and its negative
invalid-trace check, then was restored inactive. No RF1 execution from the
approved test identity arrived after promotion during the bounded observation
poll, so no customer/provider acceptance evidence exists. The unreconciled
customer matrix was not simulated or replaced with a fixture.

For safety, RF1 and V2 were deactivated and the accepted WA-01/SUB-1 baseline
versions were reactivated. Final readback was 21 workflows, 8 active, 13
inactive, 0 archived; RF1/V2/canary/media were inactive and the baseline
gateway/sender were active. No provider message, status callback, customer
state mutation, or handoff notification was created by this attempt.

Current disposition remains:

- `PROMPT 4 ACCEPTANCE = NOT_COMPLETE`;
- `P4-ACT-001 = READY_FOR_USER` for one newly opened exact 30-minute window;
- `P1-21 EXECUTED = NO`.

The only remaining protected gate is an owner-sent customer matrix from the
existing approved test identity. No candidate functional change is requested
and no P1-21 work may begin before that gate passes.

## Protected acceptance failure and systemic alert-surface repair — 2026-08-17

The second protected Prompt-4 acceptance window ran from
`2026-08-17T03:27:37Z` through `2026-08-17T03:57:37Z`. It failed on the first
customer-visible test and was rolled back immediately. RF1 executions
`6731334` and `6731387` failed at `🏁 Winner + Merge` with
`P4_TURN_CONTEXT_INVALID_AT_WINNER`; V2 was not reached. The trace contained
valid WAMID-derived base64 padding that the candidate grammar rejected.

The global WA-03 executions `6731343` and `6731389` independently prove the
surface leak: the workflow-name classifier called the error a
`HANDOFF_FAILURE`, and the generic admin destination matched the approved
test identity. The first internal alert was dispatched/read; the later
duplicate was suppressed. This was confirmed as RF1 path failure plus
Winner/Merge validation failure plus WA-03/operator-destination collision,
not stale handoff state.

### P4-REPAIR-D continuation

The inactive repair is now frozen at:

| Component | Exact version | Active/published |
|---|---|---|
| RF1 / WA-01 `RF1x7PyBvOOYTB6Z` | `2c21de61-570f-4c17-a6e1-0b62cc2c1d4a` | no / no |
| V2 / SUB-1 `V2mTqvY6wx57jKMg` | `10f768d0-c511-416f-a128-811cee458830` | no / no |
| WA-03 support `0Nzkbi3rTdU4Tr6W` | `498be2b3-3a1d-4ada-93ab-4c3a84f85dd5` | no / no |
| Prompt-4 canary `xwa1fKpl0oqvXOKL` | `953a378c-ec40-4952-935d-d53f80f1388f` | no / no |
| SUB-2 media `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no / no |

RF1 and V2 now point their error-workflow setting at the inactive hardened
WA-03 candidate. RF1/V2 validators accept only bounded trailing `=` padding;
WA-03 classifies from actual node/error evidence and suppresses WhatsApp
dispatch unless `operatorAlertDestinationVerified=true` and a separate
`operatorAlertWaId` are present. Current config has no verified operator
destination, so global operational alerts fail closed to internal logging.

Candidate-only evidence: Prompt-4 controls `176/176`, stabilization `31/31`,
context continuity `21/21`, isolated n8n failure-surface harness positive /
collision-suppression / distinct-operator / invalid-trace checks, and rebased
canary positive/negative checks. The temporary harness was deleted and the
canary restored inactive. Production remains on the accepted WA-01/SUB-1
baselines; no new provider/customer acceptance evidence exists.

### Fresh approval gate

`P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`.

Any future protected promotion must approve and activate the support route
first (`WA-03 → V2 → RF1`), then run the canary and customer matrix. The old
approval for `b1b76232…`/`792caef6…`/`652d1333…` does not cover this family.
Do not open another window or start P1-21 in this candidate-repair step.

## P4-REPAIR-E — Trace/provider decoupling and error-channel isolation — 2026-08-17

This section is the current overlay for the earlier P4-REPAIR-D candidate
records. Historical candidate versions and the failed acceptance evidence are
preserved above; the exact versions below are the only versions eligible for a
future fresh approval packet.

### Root cause and invariant

The live failures `6731334`/`6731387` proved that a provider WAMID-derived
value was being treated as the internal trace grammar. The value was rejected
at `🏁 Winner + Merge`, and WA-03 then misclassified the failure from the RF1
display name. The approved test identity was also the configured operator
destination, so the resulting operational alert entered the customer chat.

The current candidate contract is:

| Field class | Fields | Rule |
|---|---|---|
| Internal required turn context | `trace_id`, `context_contract_version`, `config_version`, `config_snapshot_status`, `config_snapshot_id`, `business_scope_key`, `recipient_key`, `customer_key`, `phone_number_id`, `inbound_message_id`, `current_turn_id`, `language_mode` | Generated once at ingress, carried unchanged, and validated against `P4-TURN-CONTEXT-1`; missing/mismatched fields fail closed before side effects |
| Internal optional context | `language_confidence`, `language_source`, `handoff_case_id`, `handoff_active`, `opt_out_active`, `ownership_veto`, `provider_message_id`, `status_message_id` | Preserved when present; never used to replace a required field |
| External opaque identifiers | `inbound_message_id`, `provider_message_id`, `status_message_id`, `wamid` | Exact provider value retained separately; only type/length/control-character bounds apply; no decode, re-encode, or business grammar |

The application-controlled internal trace format is
`trc_<base36-stamp>_<bounded-entropy>_<stable-token>`. Current inline n8n
validators use the same canonical expression because Code nodes cannot safely
import a repository module; the side-effect-free repository contract module
and lint tests are the source of that exact rule. Historical `inbound:<wamid>`
records remain readable as historical data and are not migrated or allowed to
overwrite a new canonical trace.

### Current boundary inventory

The current RF1 candidate graph and its caller/callee seams were re-read after
the final generator correction. The examined classes are:

| Boundary class | Current path coverage | Result |
|---|---|---|
| ingress/config parse and external-ID capture | `🧩 Config + Parse Events` | repaired: internal trace generated; WAMID preserved separately |
| signature/routing/dedupe/gatekeeper | `🚻 Gatekeeper`, dedupe, policy gates | safe under contract checks; no provider grammar |
| buffer insert/read/drain and Winner + Merge | `📥 Buffer Insert`, `🏁 Winner + Merge` | repaired and canary/runtime harness tested |
| lease/state read/write/reconstruction | acquire lease, state recheck, ownership veto | explicit source-envelope restoration; fail closed on mismatch |
| Code/Set/branch/fan-in boundaries | quick path, prompt path, semantic/fallback path | required context equality checked before send intent |
| handoff persistence/reload | prepare/upsert/restore handoff seam | envelope restored around a table without a trace column; no schema migration |
| RF1 → V2 Execute Sub-workflow | caller mapping and `🧮 Prepare Send` | contract/version/scope/recipient checks preserved |
| provider/status/error envelopes | V2 outcome/status and WA-03 typed error path | provider IDs opaque; typed error retained; no name-derived class |
| customer/operator/system surfaces | customer response, handoff alert, global operational alert | separate; collision/unverified destination suppresses WhatsApp alert |

No known current-candidate replacement boundary remains unclassified. The
remaining limitation is evidence layer, not a hidden candidate boundary:
production/provider/customer acceptance remains unproven until a fresh exact
P4-ACT-001 approval.

### Candidate implementation and versions

| Component | Workflow ID | Exact draft | Active/published | Change |
|---|---|---|---|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `ec2f484e-0b69-4328-b23b-9219d436d159` | no / none | internal trace generator, canonical context, typed Winner error, opaque provider IDs |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `a8109ab2-9693-41b7-a5e0-a537f25b2091` | no / none | version-bound sender envelope and final operator-side-effect veto |
| WA-03 support | `0Nzkbi3rTdU4Tr6W` | `9b031685-784e-4af4-ade9-a96a41743513` | no / none | typed error routing, unknown fallback, redacted/suppressed alerts |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `a56fb1fe-84bf-4635-9bcc-7b8fc967aaea` | no / none | rebound to exact RF1/V2/WA-03 family and canonical trace validation |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no / none | unchanged; media remains deferred |

### Evidence invalidation and tests

The P4-D trace/language/handoff candidate evidence was invalidated for the
new shared trace/error contract and retested. Prompt-3 HMAC/product/source,
opt-out, and accepted baseline evidence remains inherited because production
graphs were not changed. Historical WAMID-derived trace tests are historical
only, not current acceptance proof.

Current candidate-only results:

- Prompt-4 controls: `176/176 PASS`.
- Candidate stabilization: `31/31 PASS`.
- Context continuity: `21/21 PASS`.
- P4-REPAIR-E systemic contract (`TRACE-ARCH`, `ERROR-ENVELOPE`,
  `PROVIDER-ID-OPAQUE`, `ALERT-ISOLATION`, `LINT`): `28/28 PASS`.
- Inactive canary webhook: padded opaque-provider positive `PASS`; invalid
  provider-derived trace negative `PASS`; no provider/customer/cap/handoff
  side effect. The canary was restored inactive.
- Disposable real n8n Data Table replacement/error harness: valid context
  reconstruction `PASS`; typed error plus customer/operator collision
  suppression `PASS`; invalid internal trace fail-closed `PASS`; empty
  external provider ID fail-closed without trace fallback `PASS`. The temporary
  workflow/table were deleted after readback.
- RF1/V2/WA-03/canary runtime validation: zero errors and zero warnings.

Evidence level is `TESTED_STAGING` for the inactive n8n harness/canary and
`OFFLINE_FIXTURE` for local suites. No customer/provider acceptance is
claimed. Production remains WA-01
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` and SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`.

### P4-REPAIR-E disposition

`P4-REPAIR-E = VERIFIED_CANDIDATE`.

`PROMPT 4 EXECUTION = COMPLETE` remains the safe/staging execution state.
`PROMPT 4 ACCEPTANCE = NOT_COMPLETE` remains required because the new exact
functional family needs fresh owner approval before any protected promotion.
`P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`. Media is inactive,
proactive messaging is disabled, P1-21 was not executed, and push performed is
`NO`.

## P4-REPAIR-E final downstream contract closure — 2026-08-17T10:06:24Z

The final current-path readback completed the P4-REPAIR-E repair without a
production write. The exact inactive family is now frozen for a new approval:

| Component | Workflow ID | Exact draft | Active/published |
|---|---|---|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `abfbc908-3970-4802-87ee-6225b5e7d59d` | no / none | SUPERSEDED by P4-REPAIR-F (RF1 draft v54 / version id 854, 2026-08-17T16:30:20Z). Fresh approval must name v54, not this row. |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `12c9511d-e8eb-46d2-974b-cf269b190ff7` | no / none |
| WA-03 support | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` | no / none |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `efcb7de2-f295-449c-9a73-bd59fae1d87f` | no / none |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no / none |

The final RF1 boundary inventory covers 96 nodes (91 enabled) and the
current RF1→V2→WA-03 seams. Critical stateful/replacement/branch boundaries
require the same application-controlled internal trace and turn-context
contract; provider IDs remain separate opaque fields. Typed error routing and
the three-surface customer/operator/system alert separation remain in force.

Final evidence is `176/176` Prompt-4 controls, `31/31` stabilization,
`21/21` context continuity, and `31/31` P4-REPAIR-E systemic contract. The
inactive n8n canary positive/negative checks and disposable Data Table/error
harness passed and were cleaned up. Candidate validation is zero errors and
zero warnings. This remains staging/offline evidence; production is still on
the rollback baselines and no acceptance window is open.

Next action: obtain one fresh exact P4-ACT-001 approval for this family. Do not
promote, activate, or begin P1-21 under the current repair-only authorization.

## Fresh Codex recovery revalidation — 2026-08-20

Wave 1 and Wave 2 read-only audits were completed with `gpt-5.6-luna` max reasoning. The live
rollback baseline is unchanged and no recent WA-01/SUB-1/WA-03 execution was available, so current
customer health and provider correlation remain unverified. Four synthetic-marked unprocessed buffer
rows, one expired lease, and one queued handoff were preserved; no state cleanup was inferred safe.

The direct n8n-local RF1 readback is draft UUID `356f315b-90af-4898-b755-70fc604af126`, inactive.
History entry 854/revision 54 contains the pre-repair snapshot plus the three exact
`patchNodeField` operations that reconstruct the repaired `ctx.context_contract_version` checks.
The canary was then rebound, inactive-only, from superseded RF1 `abfbc…` to current RF1 draft
`356f…`; the canary now reads back inactive/unpublished at
`0c9fdf96-454c-4bf2-802d-fd04895168c8`, history 855/revision 60. Its runtime validation has zero
issues. This changed the candidate family and invalidated the previous exact approval.

Current offline evidence is `176/176` Prompt-4 controls, `31/31` stabilization, `21/21` context
continuity, `4/4` context-contract runtime, and `31/31` systemic contract. These results do not
close E2/E3/E4/E5 gates. The acceptance preflight fails closed because `CUSTOMER_TEST_WA_ID` is
missing. No production promotion, provider/customer action, media activation, proactive messaging,
or P1-21 execution is authorized by this run.

Next action: the latest owner packet supplies exact approval for the current RF1/V2/WA-03/canary
family. Obtain one distinct non-operator test identity and one durable 30-minute window. Then run
the signed smoke and protected matrix once; stop and roll back on the first mandatory failure.

## Current owner-authorized identity gate — 2026-08-20T09:47:35Z

Wave-A execution correlation confirms that the Aug-20 screenshots came from
the configured admin/operator identity. The screenshots are baseline
regression evidence, not customer acceptance evidence. Protected promotion is
not allowed until the secure non-operator identity gate passes; P1-21 remains
outside this run.

## Final inactive repair freeze — 2026-08-20T10:26:31Z

The inactive Prompt-4 family was re-read after the final bounded repairs. Current exact versions
are RF1 `3b549fa3-5003-41d8-ab33-ea8cf3122edb` (history 858/revision 56), V2
`0eacfedb-9a74-475c-b4af-d8eb392c77fb` (history 862/revision 45), WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary
`b84bfe9d-44f8-4fd6-b115-97a10d5439d9` (history 863/revision 63), with the canary bound to those
exact RF1/V2/WA-03 versions. SUB-2 `4039e693-e3ee-434e-a840-6294eb139461` remains inactive.

The final inactive corrections add a durable opaque provider-ID/context mapping table
`wa_provider_context_p4` (`XrndhSPHLnpj98EJ`), fail-closed RF1 status reconciliation, source-safe
unknown-product handling, and correct V2 control-character validation. The prior owner approval is
invalidated because functional candidate content changed. All candidates remain inactive and no
candidate runtime/provider/customer evidence exists.

Current suites pass: controls `176/176`, stabilization `31/31`, context `21/21`, context-runtime
`4/4`, systemic `31/31`, and Aug-20 regressions `21/21`. n8n-local validation reports zero errors
and warnings for RF1/V2/WA-03/canary. These are E0/E1 or inactive structural checks, not production
acceptance.

Current gate: `P4_ACT_001=READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`. The only remaining external
gate for a future protected attempt is one new exact approval for the final family plus a distinct
non-operator customer identity configured through the secure runtime mechanism. Do not open a
window, promote, or start P1-21 under this checkpoint.
