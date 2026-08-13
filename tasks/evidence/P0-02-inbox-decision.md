# P0-02 — Inbound idempotent claim decision

Status: `BLOCKED_DEPENDENCY`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Current boundary

The approved local `n8n-local` MCP reported the active production workflow as
`WA-01 · WhatsApp Gateway + Brain — v1.1.0 (Phase 2)` (`xMlUjN9d6G1YGAuj`).
The inspected nodes are:

1. `📨 Respond 200` acknowledges the request before config loading, event
   claiming, and business processing.
2. `🆔 New wamid?` performs a Data Table `rowNotExists` check against
   `wa_dedupe` (`SHdggh75LwZDTw49`).
3. `🆕 Record wamid` performs a separate write to the same table.
4. The claim output fans out to both the record node and `🤖 Bot On?`.

The current `wa_dedupe` schema contains only `wamid` and `ts`. No database,
transactional inbox, enforced unique constraint, lease worker, or recoverable
dead-letter path is currently present in the approved live inventory.

The reproducible static audit is:

```text
node real-workflows/whatsapp-ai-agent/scripts/audit-prompt1-inbox-boundary.mjs
```

It verifies the current split acknowledgement/check/insert topology and
returns `dataTableAtomicityProven: false`. It is an audit, not a runtime claim.

## Decision

P0-02 cannot be honestly closed by adding another Data Table read followed by
an insert. The required correctness property is an atomic claim under a unique
constraint (or an equivalent primitive) that survives concurrent deliveries,
worker restart, and retry.

The minimum coherent future implementation is a durable inbox with:

- a tenant/business/phone dimension;
- a stable event key and enforced uniqueness;
- authenticated/received timestamps;
- `PENDING`, `PROCESSING`, `PROCESSED`, `RETRY`, and recoverable dead-letter
  state;
- bounded lease/attempt metadata;
- a minimized payload reference rather than indefinite raw customer content.

That implementation requires an approved transactional staging primitive and
an operating/rollback decision. No such primitive is currently available in
the approved local environment, and no infrastructure change was authorized
by this prompt. Production and inactive workflows therefore remain unchanged.

## Evidence and limits

- Current live workflow and table were re-read through `n8n-local` on
  2026-08-13.
- The current table schema proves columns, not atomicity or uniqueness.
- No concurrent/restart runtime test was run; doing so without a transactional
  target would only demonstrate the limitation, not acceptance.
- No customer data, secrets, or raw execution payloads are stored here.

## Rollback

No runtime change was made. Rollback is the unchanged active workflow and the
existing golden baseline under
`real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/`.

## Required owner/platform action

Choose and provision a reversible, supported transactional staging primitive
(or explicitly accept a lower delivery guarantee). Then implement and test
the inbox claim before changing the production acknowledgement/processing
boundary. Do not treat this decision file as proof of atomic delivery.

## Prompt 1F current-pilot disposition — 2026-08-13

The owner intentionally defers PostgreSQL and any new transactional data
plane for the current `SUPERVISED_SMALL_BUSINESS_PILOT`. The current
Google Sheets/Data Table path remains in place for low-volume supervised use;
its separate check/insert is a known concurrency and acknowledged-work-loss
risk. This issue remains `TESTED_STAGING` / `STAGING_RUNTIME_PROVEN` for the
isolated contract, with release disposition
`DEFERRED_FUTURE_ACCEPTED_RISK`, not `CLOSED`.

The Prompt-1B 34/34 PostgreSQL cases remain preserved future evidence only;
no project PostgreSQL infrastructure was created or used in Prompt 1F. Reopen
when volume, same-customer concurrency, duplicate/lost-event evidence,
quota/latency incidents, unattended paid operation, multi-tenancy, SLA,
backlog, or stronger idempotency requirements justify the future data plane.
