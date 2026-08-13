# WhatsApp Prompt 1B closure task list

The machine-readable source of truth remains
`tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`. This file is the operator
checklist for closing the remaining Prompt-1 gates; it is not a second status
ledger.

## Current checkpoint

- Target: local `n8n-local` MCP → `https://vibeacademy.cloud`.
- Production behavior changed: **NO**.
- Active workflow IDs remain `xMlUjN9d6G1YGAuj`, `UauPWBGKfCHRD2SH`,
  `Mpjm0J2RnXZV1azn`, `9nj2rDvOxQkRP0IO`, and `SFTYrhPr2xQKvFuf`.
- Isolated PostgreSQL staging contract: **34/34 synthetic tests passed**.
- Remote credential/database inspection: **HTTP 403**; no project PostgreSQL
  target was assumed or connected.
- Do not start P0-11.

## Remaining closure gates

- [x] P0-01 staging gate: isolated no-provider n8n raw-byte HMAC probe/gate
  passed 11/11 synthetic HTTP cases and returned inactive. Production GET/POST
  promotion and live Meta retry acceptance remain approval-gated.
- [ ] P0-02: obtain an approved reachable project PostgreSQL target/credential;
  integrate the staging inbox with an inactive n8n gateway and prove saved
  state, then seek approval before cutover.
- [ ] P0-03: place SUB-1 behind the inactive outbox adapter; prove provider
  status reconciliation and no-bypass producer routing without real-customer
  sends.
- [ ] P0-04: owner confirms account mode and subscribed owner-echo capability;
  preserve the explicit manual fallback if unavailable; then test the inactive
  state-veto integration.
- [ ] P0-05: verify the approved template source/status at the inactive send
  boundary and test status changes between queue and send.
- [ ] P0-06: owner supplies and approves business/catalog/policy data; validate
  snapshot readiness, conflicts, and freshness before factual acceptance.
- [ ] P0-07: obtain explicit media-canary approval and run real WhatsApp voice,
  Bangla voice if advertised, image, image+caption, failure, cleanup, and text
  regression tests. Keep candidates inactive until then.
- [ ] P0-08: integrate typed error/DLQ consumers into inactive n8n paths; run
  fault injection and verify final dispositions are visible.
- [ ] P0-09: owner/legal selects retention periods; owner approves effective n8n
  pruning/redaction settings; verify synthetic cleanup without production
  customer data.
- [ ] P0-10: run remote Sheets/provider slowdown and synthetic burst tests
  after P0-02/P0-03 integration; measure ACK latency, queue depth, duplicates,
  retries, and lost-event count.

## Working rules

1. Re-run `n8n_health_check` and list the exact workflow IDs before every n8n
   write; compare the manifest first and stop on unexpected drift.
2. Use only `n8n-local`; never substitute hosted MCP or an unrelated database.
3. Work on inactive/staging copies, re-read saved structure, validate, and
   inspect connections before any promotion.
4. Never log secrets, raw webhook bodies, customer text, media, or real phone
   numbers. Synthetic evidence uses references/hashes only.
5. Never publish, activate, alter webhook configuration/credentials, send to a
   real customer, migrate shared data, or push Git without the required
   approval. Local commits must remain bounded and reversible.
6. A green validation or synthetic execution is not production acceptance;
   record the exact evidence layer in the canonical state file.

## Prompt 1C live-gate recheck — 2026-08-13

- Manifest parity: **PASS**. All ten manifest-tracked WhatsApp workflow IDs,
  active states, node counts, timestamps, and draft/published pointers matched
  the current `n8n-local` reads.
- Remote data plane: **BLOCKED_LIVE**. Credential reads remain HTTP 403 and
  no approved project PostgreSQL endpoint exists. The visible PostgreSQL
  containers belong to unrelated projects and were not used.
- Safe evidence re-run: **PASS** for 34/34 transactional staging cases,
  12/12 HMAC fixtures, 7/7 owner contract cases, 10/10 policy cases, 8/8
  grounding cases, 62/62 media offline cases, and the artifact scan.
- Production behavior: **unchanged**. No credential, workflow, table,
  webhook, Meta setting, customer message, or production database changed.
- Continuation: provide the exact approved staging PostgreSQL/network/
  credential/rollback inputs listed in
  `tasks/evidence/PROMPT-1C-live-gate-reconciliation.md`; do not start P0-11.

## Prompt 1D live-closure checkpoint — 2026-08-13

- `PROMPT1_ACTION_REQUIRED_POSTGRES`: no dedicated approved WhatsApp staging
  PostgreSQL target or scoped credential is available. The required host,
  port, database, schema, SSL, network allowlist, least-privilege grants,
  n8n credential fields, and rollback/removal steps are recorded in
  `tasks/evidence/PROMPT-1D-live-closure.md`.
- P0-01: **READY_FOR_APPROVAL** / `STAGING_RUNTIME_PROVEN`. Test-only
  workflows `PKOZSMwI261FMAlj` and `Up6ArQI8ZdUPB2UO` were briefly enabled for
  synthetic HTTP testing and are now inactive. No execution IDs were retained
  because execution-data saving was disabled.
- P0-07: inactive Phase-3 gateway `c4ln9FOjjUP30MsP` now has 0 strict
  validation errors after the staging-only numeric debounce correction. The
  62/62 offline evidence remains valid; real media canary remains owner-gated.
- P0-02/P0-03/P0-05/P0-08/P0-10 remain blocked on the approved remote data
  plane. P0-04, P0-06, and P0-09 remain owner/live gated.
- Prompt 1 is **NOT 100% COMPLETE**. Do not start P0-11.

## Prompt 1F current-pilot scope reconciliation — 2026-08-13

This section is the latest operator interpretation of the earlier Prompt-1B
through Prompt-1D evidence. The machine-readable state file remains the
canonical status source.

### Owner release decision

- `CURRENT_RELEASE_SCOPE`: `SUPERVISED_SMALL_BUSINESS_PILOT`.
- Current storage: Google Sheets plus the existing n8n Data Tables for
  lightweight configuration, knowledge, control data, and pilot state.
- PostgreSQL, Redis, queue mode, and a new external transactional data plane
  are intentionally deferred. No PostgreSQL infrastructure was created or
  used in this reconciliation.
- The existing Prompt-1B **34/34** PostgreSQL staging result remains preserved
  future evidence only. It is not live integration and does not justify a
  current no-loss/no-duplicate claim.

### Deferred future accepted risks

The following retain their original evidence and status labels, but their
unresolved transactional/scale portions are explicitly accepted as pilot
scope risks rather than repeatedly requesting a PostgreSQL endpoint:

- P0-02 — current Data Table read-then-insert dedupe is not atomic.
- P0-03 — current SUB-1 direct send has no durable intent/lease or arbitrary
  concurrency duplicate guarantee.
- P0-05 — the deterministic policy contract is preserved, but the current
  direct sender is not a centralized durable no-bypass gate. Proactive
  follow-ups/re-engagement remain disabled.
- P0-08 — current WA-03/bounded retry visibility is best-effort; durable
  retry/DLQ is deferred.
- P0-10 — current Sheets/Data Table path is suitable only for the supervised
  low-volume pilot; high-concurrency quota/backpressure and no-loss behavior
  are not claimed.

Reopen those designs on materially higher volume, frequent same-customer
concurrency, duplicate/lost-event evidence, repeated Sheets/Data Table quota
or latency incidents, unattended paid production, multi-tenant rollout,
stronger SLA, meaningful backlog, or a business requirement for stronger
delivery/idempotency guarantees.

### Current non-PostgreSQL gates

- P0-01: isolated raw-byte HMAC gate remains **READY_FOR_APPROVAL**; active
  WA-01 is unchanged. No production promotion or Meta webhook change was
  made.
- P0-04: manual/admin pause-resume is the pilot fallback. Automatic
  owner-echo support is not proven; the live Owner Echo node remains a no-op.
- P0-06: grounding contract is 8/8, but owner-approved business data is
  incomplete. The owner-data checklist is in the Prompt-1F evidence.
- P0-07: media remains an inactive deferred feature; 62/62 offline evidence
  and strict candidate validation are preserved.
- P0-09: technical minimization is documented; no live retention setting was
  changed and owner/legal periods remain unresolved.

### Owner test queue

Customer-visible or live-setting rows in `TEST-PLAN.md` are marked
`READY_FOR_OWNER_TEST` with beginner-friendly steps. They are not PASS until
the owner runs them with an authorized test number and records the execution,
visible result, side effect, and restored setting. Do not deliberately break
active production dependencies.

`P0-11` remains outside this task list and Prompt 2 has not been started.
