# Prompt 1C — Live integration and owner-gate reconciliation

Status: `BLOCKED_LIVE` / `BLOCKED_OWNER` where indicated

Evidence classification: current read-only reconciliation; no production
promotion

Captured: `2026-08-13T12:33:25Z`

## Scope and safety boundary

This checkpoint continues Prompt 1 and does not start P0-11. It re-reads the
Prompt-1B state, manifest, evidence, staging contract, live workflow metadata,
Data Table schemas, and the approved local `n8n-local` runtime. No workflow,
credential, Data Table row/schema, webhook setting, Meta setting, database,
Google Sheet, or customer recipient was changed.

The repository was on `main` with no pre-existing working-tree changes before
the documentation update. No Git push was performed.

## Runtime and manifest reconciliation

- Approved MCP: `n8n-local` via `http://127.0.0.1:17321/mcp`.
- Target reported by health: `https://vibeacademy.cloud`.
- Health: `success=true`, API connected, MCP/control-plane version `2.69.0`.
- Installed n8n version: `UNKNOWN` from the current diagnostic; it was not
  inferred from the MCP version.
- Workflow inventory: 13 total; the five active production workflow IDs and
  five inactive candidate IDs match `release-manifest.json`.
- For all ten manifest-tracked WhatsApp workflows, active state, name,
  `updatedAt`, node count, and published/draft version pointer match the live
  `n8n-local` reads. No unexpected workflow drift was observed.
- Active production set remains:
  `xMlUjN9d6G1YGAuj`, `UauPWBGKfCHRD2SH`, `Mpjm0J2RnXZV1azn`,
  `9nj2rDvOxQkRP0IO`, `SFTYrhPr2xQKvFuf`.
- Inactive candidates remain:
  `c4ln9FOjjUP30MsP`, `6Ge4MJ3DgB9xKEYo`, `GRGbbZQ8BNJbZqgt`,
  `RF1x7PyBvOOYTB6Z`, `zmfxTteR1sTrjvvX`.
- Rollback remains readable `v1.1.1/` plus
  `live-baseline-2026-07-31T17-20-33Z/`; no rollback was required.

## Remote data-plane gate

The approved MCP credential list still returns `NOT_SUPPORTED` with HTTP 403.
The built-in database audit is also rejected with HTTP 403; the custom
retention scan can inspect workflow metadata but cannot provision or discover
an approved database endpoint.

The only visible PostgreSQL containers are not project-approved targets:

- `ssb-postgres` is the `themevo` Compose project on port 5433.
- `operaon-pg` is an unrelated/unverified `pgvector` container on port 5432.

Neither was inspected for customer data, connected to, modified, or used.
The Prompt-1B PostgreSQL container was disposable, network-isolated, had no
published port, and was removed after the proof; no staging target remains.
The repository contains no approved WhatsApp project Compose/endpoint
configuration. Therefore remote n8n integration is not safe or authorized in
this checkpoint.

The exact action required before P0-02/P0-03 integration is:

1. Approve a dedicated, reversible staging PostgreSQL target for this project:
   host, port, database, schema, and SSL requirement.
2. Provide a network route/allowlist from the target n8n instance to that
   staging target, without changing production infrastructure implicitly.
3. Create the scoped n8n credential through the approved n8n UI/secret
   manager. Do not put a password or connection secret in Git, chat, or a
   workflow field.
4. Grant only the minimum project-schema privileges needed for the tested
   inbox/outbox functions: connection, schema usage, table DML, and required
   function execution; no n8n-internal database access and no superuser.
5. Approve the rollback/removal procedure: inactive workflow integration is
   discarded or restored to its prior draft, the project schema/role is
   removed only after evidence review, and production is not migrated without
   separate approval.

## Current live boundaries

- P0-01: active WA-01 `xMlUjN9d6G1YGAuj` still has the historical
  `Raw→Text` then Crypto path. The corrected exact-byte candidate is inactive
  `c4ln9FOjjUP30MsP`; isolated n8n runtime proof was not run because the
  candidate retains external/provider paths and no isolated endpoint was
  approved.
- P0-02: active WA-01 still uses separate Data Table `rowNotExists` and record
  operations on `wa_dedupe` (`SHdggh75LwZDTw49`); no atomic inbox is integrated.
- P0-03: active SUB-1 `UauPWBGKfCHRD2SH` still performs direct Graph sending;
  no durable outbox/lease/status reconciliation is integrated.
- P0-04: active WA-01 routes the parsed owner-echo branch to the existing
  Phase-4 no-op. Account mode and subscribed owner-echo capability remain
  unverified; the manual/admin fallback remains the only proven control path.
- P0-05/P0-08/P0-10: the staging policy, typed disposition, DLQ, and
  backpressure contract are not consumed by live producers because the shared
  remote data plane is unavailable.
- P0-06: the current cache has non-empty business/knowledge text, but no
  owner-approval/readiness metadata or complete structured catalog/policy
  snapshot was established. The cache alone is not accepted factual source
  data.
- P0-09: active workflows report `saveManualExecutions: true` and do not
  expose explicit success/error execution-retention overrides in their
  workflow settings. Effective instance pruning remains unknown. The custom
  retention scan found one low-severity warning on the inactive provider
  harness and does not prove production retention safety.

## Safe proof re-run

These current repository/staging checks passed without customer or provider
side effects:

| Evidence | Result | Meaning |
| --- | --- | --- |
| `test-prompt1-data-plane.mjs` | 34/34 | Disposable PostgreSQL contract only; no n8n execution ID |
| `test-prompt1-auth-fixtures.mjs` | 12/12 fixture suite | Raw-byte fixture contract only |
| `test-prompt1-owner-state-machine.mjs` | 7/7 | Design contract; runtime integration unproven |
| `test-prompt1-policy-gate.mjs` | 10/10 | Design contract; live outbox integration unproven |
| `test-prompt1-grounding-guard.mjs` | 8/8 | Design contract; real business acceptance false |
| `test-phase3-offline.mjs` | 62/62 | Inactive media candidate offline contract |
| `audit-prompt1-retention-artifacts.mjs` | 0 secret-like findings | Repository artifact scan only |
| `audit-prompt1-inbox/outbox/soft-failures/hot-path.mjs` | PASS | Reproduces current static risks; does not close them |

No remote n8n execution, real WhatsApp message, real media canary, owner
message, credential mutation, or production migration was performed.

## Closure decision

Prompt 1 remains not 100% complete. The staging evidence is preserved and not
downgraded, but the remote data-plane gate, owner/account gate, business-data
gate, retention decision, isolated n8n HMAC runtime gate, and real media gate
remain open. P0-11 was not started.

## Rollback

No runtime change occurred. The active published versions remain the golden
baseline. The disposable staging database was removed by its harness. Any
future inactive integration must retain the same baseline and be discarded or
restored before production approval.
