# Prompt 1B staging data plane

This directory contains the smallest reversible transactional proof for the
Prompt-1 shared dependency. It is a staging contract, not a production
migration and not an n8n internal-database change.

`prompt1-data-plane.sql` provides one namespace-scoped PostgreSQL boundary for:

- unique, atomic inbound event acceptance and leased worker claims;
- bounded retry and recoverable dead-letter state;
- deterministic outbound idempotency, per-customer ordering, leases, caps,
  provider `wamid` reconciliation, and ambiguous-send handling;
- deterministic service-window/template policy decisions;
- customer-specific human ownership vetoes at the send boundary;
- typed safe error dispositions;
- last-known-good configuration snapshots and bounded optional logging.

The SQL stores synthetic payload references and hashes, not raw WhatsApp
messages, media, credentials, or customer identifiers. Policy and human-state
checks occur at outbox claim time, immediately before the provider adapter is
allowed to send. A future n8n adapter must make this claim function the only
send door; the current live `SUB-1` direct Graph path has not been changed by
Prompt 1B.

Run the proof with:

```bash
node real-workflows/whatsapp-ai-agent/scripts/test-prompt1-data-plane.mjs
```

The harness uses the cached `postgres:17-alpine` image, starts a uniquely named
container with `--network none` and no published port, creates a disposable
database, runs synthetic concurrency/restart/retry/policy/cap/backpressure
cases, prints sanitized test IDs, and removes only that container in a
`finally`/error cleanup path.

This proves the transactional contract in isolation. It does not prove that
the remote `vibeacademy.cloud` n8n instance can reach this database, that a
project-approved PostgreSQL credential exists, or that the active WA-01/SUB-1
workflows consume it. Those remain the live integration/approval gate and are
recorded in the Prompt-1 remediation state.
