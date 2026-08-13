# P0-03 — Outbound outbox decision

Status: `BLOCKED_DEPENDENCY`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Current boundary

The approved local `n8n-local` MCP reported the active sender as
`WA: Send message (paced) — SUB-1 v1.0.0` (`UauPWBGKfCHRD2SH`). The inspected
topology is:

1. `📇 Read Counter` reads `wa_state` for the customer and `__global__` rows.
2. `🧮 Prepare Send` computes caps and creates the Graph payload.
3. `⏳ Human Delay` waits for pacing.
4. `📤 Send` performs the external Graph POST with `retryOnFail`, two tries,
   and a seven-second retry interval.
5. The successful output updates customer and global counters through separate
   parallel `wa_state` upserts.
6. The error output writes to `wa_errors` and returns a failed result.

The sender has no durable outbound intent before the external call, no
idempotency key, no lease/claim, no per-customer ordering primitive, no
provider `wamid` reconciliation, and no safe resolution for a crash after
Meta accepts the request but before local finalization. A Wait node and a
read-then-upsert cap are not a distributed rate limiter or atomic reservation.

The reproducible static audit is:

```text
node real-workflows/whatsapp-ai-agent/scripts/audit-prompt1-outbox-boundary.mjs
```

It confirms the direct sender and records the missing outbox guarantees. It
does not call Meta or execute n8n.

## Decision

P0-03 cannot be honestly closed by adding retries or another counter write.
The minimum coherent design is one durable outbox shared with the P0-02
inbox foundation:

- deterministic idempotency key and tenant/business/phone/customer scope;
- payload reference with minimized retention;
- pending/claimed/sent/retry/permanent-failure state;
- lease and bounded attempts;
- ordering key for a logical customer/phone;
- policy check immediately before send;
- stored provider `wamid` and later status reconciliation;
- explicit handling for an ambiguous external-send result.

SUB-1 can remain the provider adapter/worker after that boundary exists. It
should not be deleted or rewritten merely to rename the architecture.

## Dependency and limits

P0-02 has already established that the approved environment has no verified
transactional inbox primitive. The same missing primitive prevents safe
outbox claims, cap reservation, and restart reconciliation. No database,
Redis instance, queue, credential, workflow, or live table was added or
changed by this issue.

No synthetic send was executed because a test recipient/provider path was not
approved. No real WhatsApp message was sent.

## Evidence and rollback

- Active workflow and all seven Data Tables were re-read through `n8n-local` on
  2026-08-13.
- The current `wa_state` and `wa_errors` schemas are control/error storage,
  not an outbox transaction boundary.
- No customer data, secrets, or raw provider payloads are stored here.
- No runtime change was made. The unchanged active sender and
  `live-baseline-2026-07-31T17-20-33Z/` exports remain rollback state.

## Required owner/platform action

Approve and provision a reversible transactional staging primitive together
with the P0-02 inbox decision. Then implement and load-test one shared inbox /
outbox data-plane boundary before changing SUB-1’s production call path.

## Prompt 1F current-pilot disposition — 2026-08-13

The owner intentionally defers PostgreSQL and a new outbox data plane for the
current supervised pilot. SUB-1 remains the existing direct provider adapter
with bounded local retry and non-transactional Data Table counters. The
isolated 34/34 transactional proof is preserved for a future scaling phase;
no durable no-duplicate, ordering, or arbitrary-concurrency guarantee is
claimed now. Release disposition:
`DEFERRED_FUTURE_ACCEPTED_RISK`, not `CLOSED`.

Reopen on higher volume, same-customer concurrency, duplicate-send evidence,
unattended paid production, multi-tenant rollout, stronger SLA, meaningful
backlog, or a business requirement for durable send idempotency/order. No
PostgreSQL infrastructure was created or used in Prompt 1F.
