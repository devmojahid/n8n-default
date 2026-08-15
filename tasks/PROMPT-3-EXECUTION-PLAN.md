# MASTER REMEDIATION PROMPT 3 — Execution Plan

Status: `EXECUTION_COMPLETE; ACCEPTANCE_COMPLETE_BOUNDED_CURRENT_SCOPE`

Scope: canonical `P1-01` through `P1-10` only

Stop point: before `P1-11`

This is the single durable Prompt-3 operator plan. Machine-readable issue
state is maintained in `tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`.
Evidence files are proof records, not competing state trackers.

## Prompt-3 closure lock — 2026-08-15T17:41:46Z

The one-time Prompt-3 handoff reconciliation remains valid after a fresh
read-only `n8n-local` health/inventory/parity check:

- `PROMPT-3 HANDOFF = RECONCILED_ONCE`.
- `PROMPT 3 EXECUTION = COMPLETE`.
- `PROMPT 3 ACCEPTANCE = COMPLETE_BOUNDED_CURRENT_SCOPE`.
- `CURRENT SUPERVISED TEXT PILOT = ACCEPTED_WITH_BOUNDED_CLAIMS`.
- `P3-ACT-005 = VERIFIED` and `P1-01 = PRODUCTION_RUNTIME_PROVEN`.
- Prompt-3 current-scope blockers: `0`.
- Prompt-3 accepted behavior is inherited from the final post-f63 runtime
  evidence; no P001, handoff, greeting, or admin-status retest is required.
- Prompt-3 is not reopened and no new Prompt-3 closure task is created.

The current canonical remediation plan identifies the next issue as
`P1-11 — Retry budgets + exponential backoff + jitter + Retry-After + DLQ`.
No separately numbered Prompt-4 canonical artifact is present in the current
repository plan, so no Prompt-4 scope is invented here.

## One-time Prompt-2 handoff reconciliation

Completed once at the beginning of Prompt 3; Prompt 2 was not reopened.

- Repository: `/home/mojahid/dev/n8n`, branch `main`.
- Pre-existing user changes remain outside Prompt-3 ownership:
  `.codex/config.toml`, `MASTER-REMEDIATION-PROMPT-2.md`, and
  `MASTER-REMEDIATION-PROMPT-3.md`.
- Management route: `n8n-local`; live API identity is the existing project
  target. Health is PASS. MCP/control-plane version is `2.69.0`; installed
  n8n server version is `UNKNOWN`.
- Prompt-2 execution and current-scope acceptance remain complete. The
  supervised small-business text/product pilot remains accepted with bounded
  claims. P2-ACT-007 remains verified.
- Google Sheets remains the merchant control plane and n8n Data Tables remain
  the lightweight runtime/cache layer. PostgreSQL, Redis, queue mode,
  multi-worker/HA, independent infrastructure monitoring, full VPS recovery,
  media, proactive messaging, and enterprise-scale claims remain deferred.

## Verified canonical Prompt-3 scope

| ID | Canonical title |
|---|---|
| P1-01 | Atomic config snapshot + config_version per turn |
| P1-02 | Asynchronous/queued Sheets writes off the hot path |
| P1-03 | Per-customer FIFO queue/lock + timeout/DLQ |
| P1-04 | Transactional and observable global/customer send caps |
| P1-05 | Separate cosmetic typing/read errors from business send failures |
| P1-06 | Status callback upsert/reconciliation |
| P1-07 | Authenticated/authorized/audited admin commands + confirmations |
| P1-08 | Owner echo detection + pause TTL state machine |
| P1-09 | Handoff queue/SLA/assignment/ack/resume |
| P1-10 | Independent alert channel + redaction/severity/dedupe/escalation |

## Dependency-aware execution order

`P1-01 → P1-05 → P1-02 → P1-06 → P1-03 → P1-04 → P1-07 → P1-08 → P1-09 → P1-10`

The order was preserved because configuration identity feeds downstream
correlation, typed sender outcomes feed async logging/status/alerts, ordering
informs cap risk, and hardened operator control precedes handoff state.

## Issue scoreboard

| Wave | Issue | Dependency | Current truth / disposition | Required runtime change | Test gate | Evidence level | Status | Commit / live version | Human Action | Next action |
|---|---|---|---|---|---|---|---|---|---|---|
| P3-A | P1-01 | none | E; current release required; stronger cross-row transaction not claimed; the post-fix caller contract is now proven on the required turns | Combined validated snapshot, active `config_version`, turn pinning, last-known-good behavior, and propagation through the AI reply contract | CONFIG-01..08; WA-04 `6630948`; fresh post-f63 P001 `6655390`/`6655398` and handoff `6655410`/`6655416`/`6655420`, with status callbacks and final provider reads | PRODUCTION_RUNTIME_PROVEN | PRODUCTION_RUNTIME_PROVEN | n8n `7c69bebf…` / `f63d7e34…` | none | Stop Prompt 3; next canonical issue is P1-11 |
| P3-B | P1-05 | none | B; current release required | Typed cosmetic/business/provider outcomes, bounded retry, malformed-success rejection, redaction | ERROR-01..08; fresh sender executions `6655398`, `6655416`, `6655420` returned provider-accepted envelopes; failure-injection proof remains isolated | STAGING_RUNTIME_PROVEN plus current provider-accepted evidence | TESTED_STAGING | n8n `60c0bc9d…` | none | No further Prompt-3 action |
| P3-B | P1-02 | P1-05 | B/E; noncritical projection current-required, durable queue deferred | No-wait Execute Sub-workflow logging with bounded child failure visibility | SHEETS-HOT-01..07; fresh parent/child pairs `6639556→6639568` and `6639574→6639588`; child Sheets failures remained observable without suppressing provider sends | PRODUCTION_RUNTIME_PROVEN for no-wait/failure visibility; no durable queue claim | PRODUCTION_RUNTIME_PROVEN | n8n `f63d7e34…` + `1ff4350a…` | none | Preserve bounded projection; no further Prompt-3 action |
| P3-B | P1-06 | P1-05 | E; current status reconciliation required | Timestamp-aware idempotent status ledger and orphan handling | STATUS-01..10; fresh status callback pairs `6639534`/`6639536`, `6639569`/`6639570`, `6639590`–`6639593`, `6639615`/`6639616` reconciled to final `read` rows | PROVIDER_CORRELATED; callback evidence is current production evidence, not HTTP-only proof | PRODUCTION_RUNTIME_PROVEN | n8n `f63d7e34…` | none | Preserve timestamp-aware ledger; no resend from status callbacks |
| P3-C | P1-03 | P1-01 / buffer | B/F; bounded current-pilot control; strong FIFO deferred | Expiring best-effort customer lease, timeout/DLQ visibility | FIFO-01..10 | STAGING_RUNTIME_PROVEN | TESTED_STAGING; published, no transactional claim | n8n `f63d7e34…` | none for deferred guarantee | Keep supervised; reopen only on documented trigger |
| P3-C | P1-04 | P1-03 / P1-05 | B/F; observable caps; strong transactionality deferred | Typed customer/global cap decisions and fail-closed state behavior | CAP-01..10 | STAGING_RUNTIME_PROVEN | TESTED_STAGING; published, no transactional claim | n8n `f66a13dd…` → repaired `60c0bc9d…` | none for deferred guarantee | Do not claim exact-once reservation |
| P3-D | P1-07 | P1-05 | B/E; current privileged controls required | Allowlist, actor-bound confirmation, redacted audit, safe target handling | ADMIN-01..11; fresh `#status` WA-01 `6639611` and one redacted admin-audit row | PRODUCTION_RUNTIME_PROVEN for the authorized low-impact status path; high-impact confirmation remains isolated-tested | PRODUCTION_RUNTIME_PROVEN | n8n `f63d7e34…` | none | Do not repeat `#status`; retain confirmation boundary |
| P3-D | P1-08 | P1-07 / P1-09 | B/F; manual pause/veto promoted; automatic echo deferred | Final manual/handoff/admin ownership veto | OWNER-01..10 applicable manual tests | STAGING_RUNTIME_PROVEN | TESTED_STAGING; published, automatic echo deferred | n8n `f63d7e34…` | P3-ACT-002 deferred | Do not advertise automatic owner echo |
| P3-D | P1-09 | P1-07 / P1-08 / P1-10 | E; current handoff lifecycle required; no business SLA configured | Case create/queue/assign/ack/human-active/resolve/resume and safe fallback | HANDOFF-01..12; fresh post-f63 case source `6655410`, customer/admin send correlation, and preserved no-active-pause cleanup state | PRODUCTION_RUNTIME_PROVEN for the observed request/queue/ack/notification path; no business SLA claim | TESTED_STAGING; bounded current handoff path fresh-proven | n8n `f63d7e34…` | none | Preserve bounded handoff scope; no further Prompt-3 action |
| P3-E | P1-10 | P1-02 / P1-05 / P1-06 / P1-09 | B/F; internal alerts required; independent destination deferred | Redacted deterministic severity/fingerprint/dedupe/channel-failure ledger | ALERT-01..08; ALERT-09 deferred | STAGING_RUNTIME_PROVEN | TESTED_STAGING; published, external destination deferred | n8n `68bc2079…` | P3-ACT-003 deferred | Keep same-domain fallback; no independence claim |

`PRODUCTION_RUNTIME_PROVEN` records the bounded current paths with fresh
post-promotion evidence. The initial batch exposed a missing P1-01 config
identity in the AI caller contract; the surgical fix was subsequently proven
by the fresh post-f63 P001 and handoff turns recorded below. `TESTED_STAGING`
remains for paths whose stronger guarantee is intentionally deferred or was
not required for the bounded current release. This preserves the distinction
between publication, isolated runtime proof, and provider/customer evidence.

## Safe isolated test completion

All remaining safe tests were run before promotion using inactive candidates,
temporary isolated workflows, or synthetic identities. Temporary workflows
were deactivated/deleted and temporary table rows were cleaned.

- P1-01 snapshot A/B, partial source failure, invalid snapshot, product,
  business, quick-reply, and bot/admin parity: PASS. Production WA-04
  execution `6630948` successfully ran Products and snapshot publication.
- P1-02 no-wait parent/child timing and child failure visibility: PASS;
  parent and child executions remained separately observable.
- P1-03 lease freshness/busy/stale recovery, same-customer burst, timeout,
  failure release, restart boundary where safely testable, and cross-customer
  isolation: PASS; no transactional FIFO claim.
- P1-04 cap boundaries, customer/global competition, provider failure,
  ambiguous timeout, counter failure, restoration, and no-send-on-block: PASS;
  no transactional reservation claim.
- P1-05 cosmetic/read/typing, logger, retryable/permanent/ambiguous provider,
  malformed response, bounded retry, and redaction tests: PASS.
- P1-06 duplicate/out-of-order/failed/orphan/malformed status cases: PASS;
  no post-promotion provider callback was fabricated.
- P1-07 unauthorized, unknown, malformed, duplicate, confirmation expiry,
  wrong actor, audit redaction, and restoration cases: PASS.
- P1-08 final veto, expiry, wrong-customer isolation, and allowed path: PASS;
  automatic owner echo remains unproven.
- P1-09 duplicate case, assignment, acknowledgement, human-active, resolve,
  resume, stale/isolation, alert failure, restart, and truthful fallback: PASS.
- P1-10 severity, dedupe, distinct incident, alert-channel failure, recovery
  semantics, and redaction: PASS; external destination deferred.

The offline contract harness remains `17/17 PASS` and is labelled
`OFFLINE_FIXTURE`, not production proof.

## Promotion and rollback record

Waves executed under P3-ACT-004: WA-03 alert, async logger, SUB-1, WA-04,
then WA-01. Each wave was validated and reread. No rollback was required.
Rollback versions are recorded in the machine state and manifest:

- WA-03: old `de151873…`
- SUB-1: old `45f21d13…`
- WA-04: old `8610b456…`
- WA-01: old `8b585104…`
- Async logger: deactivate `GUK5cNasnlD1OUpS`

## Candidate challenge

The final candidate/live semantic check found no node-set or connection drift
for WA-04, SUB-1, or WA-03. WA-01 matched node set and topology. Its six
parameter differences are exactly four inactive-candidate SUB-1 references
replaced with the active production SUB-1 reference after the post-promotion
dependency check, plus inherited Google credential metadata on the two Execute
Workflow logging nodes. The active WA-01 HMAC edge is explicitly webhook→HMAC
and webhook→Raw→Text, with no Raw→Text→HMAC path.

## Current release boundaries

Strong transactional FIFO, strong transactional caps, automatic owner echo,
independent external alerting, independent VPS monitoring, PostgreSQL/Redis/
queue mode, multi-tenancy, arbitrary scale, enterprise HA/DR, media, and
proactive messaging remain unclaimed/deferred. The current supervised text /
product pilot remains accepted with bounded claims.

## Final reconciliation requirements

The final fresh inventory is 20 total / 8 active / 0 archived. All media and
test-only workflows are inactive; the async logger is the deliberate active
support dependency. The configuration and Prompt-3 state tables are read
without exposing values; synthetic rows are absent.

The final deployment-lock check covered 18 manifest workflow classes with zero
mismatches. Active core validators returned zero errors; WA-04 retained two
pre-existing `executeOnce` warnings. The corrected active WA-01 version is
`b16e3dd6…`, and no active production node references inactive SUB-1 candidate
`V2mTqvY6wx57jKMg`.

At this historical checkpoint the only remaining Prompt-3 human action was
the single batch `P3-ACT-005`, required for fresh post-promotion
provider/customer correlation. The later final post-f63 section verifies it;
P3-ACT-002 and P3-ACT-003 remain owner deferrals, not current-scope blockers.

## P3-ACT-005 verification checkpoint — 2026-08-15T08:08:27Z

The owner reported that the four approved actions were completed: `hi`,
`What is the price of P001?`, `I need a human`, and one `#status` from the
approved admin identity. A fresh read-only `n8n-local` correlation check could
not locate any WA-01 or live SUB-1 execution after the promoted WA-01 version
`b16e3dd6-66de-4a78-ab64-bf80afef192f` (published at `2026-08-15T06:22:37Z`).
The newest WA-01/SUB-1 records available were pre-promotion records from
`2026-08-14T14:14Z` and are not valid Prompt-3 acceptance evidence.

The current `wa_message_status`, `wa_handoffs`, and `wa_admin_audit_p3`
tables were empty; no post-test handoff/pause/admin state was present, so no
cleanup mutation was performed. Fresh health, inventory, candidate/test
state, saved/published versions, validators, HMAC topology, and current
config-cache integrity remained passing. The owner report is recorded as
`P3-ACT-005 = USER_DONE_UNVERIFIED`; Prompt-3 acceptance remains pending and
no manual repeat is requested by this checkpoint.

Prompt 3 execution is complete. Prompt 3 acceptance remains pending that
single evidence gate. Stop before P1-11.

Repository reconciliation commit: `a2117c7` (local; no push).

## P3-ACT-005 fresh batch and targeted P1-01 repair — 2026-08-15

The owner-provided customer-visible batch was correlated in the fresh
09:39–09:43 UTC window using only sanitized execution metadata. WA-01
executions were `6639516` (greeting), `6639556` (P001), `6639574` (handoff),
and `6639611` (admin status). The corresponding live SUB-1 executions were
`6639525`, `6639562`, `6639583`, `6639589` (handoff admin alert), and
`6639612` (status reply). Each provider submission returned an accepted
message identifier, and the fresh status callbacks reconciled to final
`read` rows; this is not an HTTP-200-only claim.

The greeting and admin-status paths carried the active config identity into
their sender result. The P001 and handoff AI sender results instead contained
`config_version=legacy-unpinned` and `trace_id=turn:unknown`, while their
WA-01 source/config nodes had a valid `ACTIVE_SNAPSHOT` identity. This is a
real P1-01 caller-contract defect, not a customer-visible send failure: the
P001 and handoff replies were visibly delivered, but the required per-turn
identity was not propagated to the AI sender/logging branches.

The smallest safe live correction was applied to WA-01 `🧾 Extract & Clean`
through `n8n-local`, adding the existing source/config `config_version`,
`config_snapshot_status`, and deterministic `trace_id` to its emitted reply
item. The current saved/published/active WA-01 version is now
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; the immediately previous repaired
version `9f327bd7-662a-4420-a868-74cf90f37140` remains the actionable rollback
source in n8n history. Readback and runtime validation returned zero errors,
zero invalid connections, and 209 checked expressions. No SUB-1, WA-03,
credential, Meta, media, proactive, or infrastructure change was made.

The same batch proved that async Sheets projection remained off the parent
reply path: child executions `6639533`, `6639568`, and `6639588` were
separately observable, including bounded projection failures, while the
provider send results remained successful. The handoff case was created in
`QUEUED` state and the authorized `#status` action produced one redacted audit
row without a state mutation. The approved test identity had no active pause
after the test (`paused_until` at the epoch), its lease was `RELEASED` with
`turn_complete`, and no confirmation row remained; the queued handoff row is
preserved as evidence rather than deleted.

P3-ACT-005 is therefore narrowed to one targeted post-fix manual proof:
retest only the P001 question and the human-handoff message. Do not repeat
`hi` or `#status`. Prompt-3 execution remains complete, but acceptance stays
open until both affected AI branches show the non-legacy config identity in
fresh post-fix sender and logging executions.

## Earlier emergency customer-reply regression repair — 2026-08-15T08:20–08:23Z

This earlier incident record is shown after the later correlation section only
because the current targeted gate was appended to this continuity file. The
later 09:39–09:43Z batch and the current WA-01 version are authoritative for
the present state.

The owner-provided customer observation at approximately 08:20–08:23 UTC
was correlated to fresh executions and confirmed a real post-promotion
regression. The earlier `P3-ACT-005 = USER_DONE_UNVERIFIED` interpretation is
superseded by the incident record
`tasks/evidence/PROMPT-3-P3-ACT-005-CUSTOMER-REPLY-REGRESSION-2026-08-15.md`.

Root cause: WA-01 `⚡ Quick Match` consumed lease-only Data Table output and
lost the preceding winner/config context; SUB-1 then received no usable
`phone_number_id`, and its `🧾 Return Failed`/`🧾 Return OK` envelopes directly
referenced an optional cosmetic node that was not always executed. The
primary classification is `R7 — MULTIPLE PROMPT-3 REGRESSIONS` with R3
context/contract contributors. WA-03 alert destination was independently
classified `ADMIN_ALERT_CORRECT`; no recipient change was required.

The smallest compatible live repair was applied and read back:

| Workflow | Before | Current active/saved/published |
|---|---|---|
| WA-01 `xMlUjN9d6G1YGAuj` | `b16e3dd6-66de-4a78-ab64-bf80afef192f` | `9f327bd7-662a-4420-a868-74cf90f37140` |
| SUB-1 `UauPWBGKfCHRD2SH` | `f66a13dd-c5e8-49ff-967f-81c794408c88` | `60c0bc9d-5e08-444a-b102-1b05abf6f185` |
| WA-03 `Mpjm0J2RnXZV1azn` | `68bc2079-0702-493c-95c4-476961998fa6` | unchanged |

WA-01 now restores the original turn context after lease acquisition. SUB-1
now resolves cosmetic disposition through safe nodes/fallbacks on both
success and failure paths. No rollback, credential change, Meta setting,
media activation, proactive messaging, or infrastructure change occurred.

At that historical checkpoint, machine checks after the repair passed: offline contract 17/17, repair
fixture 3/3, and live validation of WA-01/SUB-1/WA-03/WA-04/WA-05/async
support with zero errors and zero invalid connections. WA-04 retains two
known `executeOnce` warnings. At that time, post-repair provider/customer
proof was still pending; the later final post-f63 section supersedes that
temporary disposition. Local incident/reconciliation commit: `675d01c`.

## Final targeted correlation check — 2026-08-15T11:02:29Z

The owner reports that the two targeted post-fix actions were physically
completed. A fresh `n8n-local` execution inventory and correctly sorted runtime
table reads found no WA-01, SUB-1, status, or handoff records after the
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` publication at `10:06:21Z`. The latest
recorded P001/handoff sender executions remain `6639562`/`6639583` from the
earlier `09:39–09:43Z` batch, which predates the fix and cannot prove its
caller-contract result. `P3-ACT-005` is therefore `USER_DONE_UNVERIFIED` and
Prompt-3 acceptance remains pending this exact runtime-correlation gate. No
additional manual action or unrelated test is created.

## Final post-f63 targeted closure — 2026-08-15T17:05:14Z

This section supersedes the preceding pending conclusion without changing the
historical record. The two owner-sent tests after WA-01 version
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` were correlated in the fresh
`2026-08-15T16:51:10Z`–`16:51:51Z` UTC window.

- P001: WA-01 `6655390` → live SUB-1 `6655398`; pinned
  `config_version=cfg-msum3syd-39fa744d`; ACTIVE_SNAPSHOT; valid non-unknown
  trace; Google Sheets Products source; grounded P001 price `450 BDT`; provider
  status reconciled to final `read`.
- Human handoff: WA-01 `6655410` → customer SUB-1 `6655416` and admin-alert
  SUB-1 `6655420`; pinned `config_version=cfg-msum5386-39fa744d`; valid
  non-unknown traces; one `QUEUED` handoff case; acknowledgement and
  admin-only notification provider-correlated; no duplicate AI reply.
- Status callbacks `6655403`, `6655404`, `6655421`, `6655424`, `6655425`, and
  `6655426` reconciled to the corresponding provider message identities and
  final read state. Async children `6655402` and `6655419` remained separately
  observable; their projection failures did not redefine the sends.
- Cleanup: the test identity lease was `RELEASED` with `turn_complete`, no
  active pause remained, and the queued handoff evidence was preserved.

Disposition: `P1-01 = PRODUCTION_RUNTIME_PROVEN`, `P3-ACT-005 = VERIFIED`,
and `PROMPT 3 ACCEPTANCE = COMPLETE` for the bounded current release. No
Prompt-3 Human Action remains open. Legitimate owner deferrals remain
`P3-ACT-002` and `P3-ACT-003`; stop before `P1-11`.
