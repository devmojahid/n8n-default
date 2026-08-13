# Prompt 1B — shared transactional staging proof

## Scope

This evidence record covers the safe, repository-owned staging work for the
shared dependency behind P0-02, P0-03, P0-05, P0-08, and P0-10, plus the
customer-specific send veto exercised by P0-04.

It does not claim that the active n8n workflows were migrated. The approved
`n8n-local` management API targets `https://vibeacademy.cloud`; its credential
read and built-in database audit endpoints return HTTP 403. The locally visible
PostgreSQL containers belong to other projects and were not used. No project
PostgreSQL credential or remote staging endpoint was available to the agent.

## Staging implementation

- SQL contract: `real-workflows/whatsapp-ai-agent/staging/prompt1-data-plane.sql`
- Test harness: `real-workflows/whatsapp-ai-agent/scripts/test-prompt1-data-plane.mjs`
- Operator notes: `real-workflows/whatsapp-ai-agent/staging/README.md`
- Namespace: `wa_prompt1_stage`
- Database: disposable PostgreSQL 17 container, `--network none`, no published
  port, unique run-only name, removed in cleanup
- Storage: event and intent references/hashes only; no raw customer message,
  media, credential, token, or real phone identifier
- Exact artifact hashes captured before the evidence commit:
  - SQL: `71e85c3e6ee1210a5c96a7823d2bafdc2ae0567d3bba156e4b6bc6a00480ebe4`
  - harness: `fa4185a4d386f8d37630a4a7294ef4fe2d6350426a801ba1f07e6b0c23a6f8fc`
  - README: `76a12407620939b5488430c422ca06554ce511ca215e7f8c378729249d198533`

## Runtime result

Command:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-prompt1-data-plane.mjs
```

Run timestamp: `2026-08-13T11:59:07Z` (local UTC clock). Result: **34/34
synthetic staging tests passed**. There are no n8n execution IDs because this
was an isolated local database proof, not a remote n8n execution.

Covered evidence IDs:

- `DP-SCHEMA-01` — namespace loads with nine tables.
- `P0-02-INBOX-SEQ-01`, `CONC-01`, `MULTI-01`, `CLAIM-01`, `ACK-01`,
  `REPLAY-01`, `RESTART-01..02`, `RETRY-DLQ-01`, `PERM-01` — unique scoped
  event key, concurrent/sequential duplicate handling, multi-event rows,
  lease claim, restart recovery, bounded retry, dead-letter, and permanent
  malformed-event handling.
- `P0-03-OUTBOX-CONC-01`, `ORDER-01..04`, `AMBIG-01..03`, `RETRY-01`,
  `CAP-01` — deterministic intent dedupe, per-customer order, provider
  identity reconciliation, bounded retry/permanent failure, and atomic cap
  reservation.
- `P0-05-POLICY-01..04` — expired service window, approved template,
  template locale, and fail-closed policy decisions at the outbox claim.
- `P0-04-STATE-01..03` — customer-specific `HUMAN_OWNED` veto, explicit
  resume, and common send boundary.
- `P0-08-ERROR-01..02` — typed cap/optional-degradation dispositions without
  raw content.
- `P0-10-BACKPRESSURE-01..02`, `CONFIG-01` — bounded optional log queue,
  core inbound acceptance independent of log saturation, and last-known-good
  configuration snapshot.
- `DP-EVIDENCE-01` — final staging status rows are queryable without raw
  payloads.

## What this proves

The chosen PostgreSQL primitives are sufficient in isolation for the tested
Prompt-1 transactional semantics. The policy and human-state checks are
deterministic and run at the staging outbox claim/send boundary. Optional
logging has a concurrency-safe bounded admission lock and does not gate core
inbound acceptance.

## What this does not prove

- The remote n8n instance can reach this database.
- A project-approved scoped PostgreSQL credential exists on the remote n8n
  instance.
- WA-01 and SUB-1 consume these functions.
- Every active outbound producer is bypass-proof.
- Meta/WhatsApp provider behavior or a real customer-visible send.
- Owner-echo availability/account mode, owner-approved business data, or
  effective n8n execution pruning.

Therefore this record upgrades the shared issues to staging-runtime evidence,
but it does not close them or authorize a production migration. The active
workflow IDs and published versions remain the Prompt-1 golden baseline.

## Rollback

The staging database is disposable and was removed after the run. The SQL is
namespace-scoped and has no production migration side effect. Production
rollback remains the existing `live-baseline-2026-07-31T17-20-33Z/` artifact;
no workflow rollback was required or executed.
