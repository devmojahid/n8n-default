# Prompt 1F — Current supervised-pilot scope reconciliation

Captured: `2026-08-13T15:23:18Z`
Target route: repository-approved `n8n-local` → `https://vibeacademy.cloud`
Branch: `main`
Production behavior changed in this reconciliation: **NO**

## 1. Owner decision and release boundary

The owner intentionally scopes the current release as:

```text
CURRENT_RELEASE_SCOPE: SUPERVISED_SMALL_BUSINESS_PILOT
CURRENT_STORAGE_STRATEGY: Google Sheets + existing n8n Data Tables for
  lightweight configuration, knowledge, control data, and existing pilot state
FUTURE_SCALING_STRATEGY: Dedicated transactional PostgreSQL inbox/outbox/data
  plane; Redis or n8n queue mode only when traffic/reliability requirements
  justify the operating burden
```

Prompt 1F did not create PostgreSQL infrastructure, connect to another
project's database, modify n8n's internal database, create Redis/queue-mode
infrastructure, or modify the active workflows.

The Prompt-1B disposable PostgreSQL contract and **34/34** synthetic result are
preserved as future architecture evidence. They are not live-integrated and
are not a current no-loss, no-duplicate, ordering, retry/DLQ, or
high-concurrency production claim.

The current release must not be described as enterprise-ready,
millions-of-users-ready, fully idempotent under arbitrary concurrency,
guaranteed no-loss/no-duplicate, or fully disaster-recoverable.

## 2. Read-only baseline reconciliation

- Local n8n MCP health: **PASS**; target identity `https://vibeacademy.cloud`.
- Installed n8n API version: **UNKNOWN** through the approved diagnostic; the
  reported MCP/control-plane version is not treated as the installed version.
- Manifest-tracked workflow parity: **PASS** for 12 WhatsApp production,
  candidate, and test workflows using current `n8n-local` minimal metadata.
- Unexpected production drift: **NONE OBSERVED**.
- Git before this reconciliation: clean `main`, ahead of `origin/main`; no
  user changes were overwritten.
- Credential/database reads remain restricted by the target API; no credential
  value was exposed.
- No active workflow, credential, Data Table, Meta webhook, production
  setting, customer recipient, or external database was changed.

### Active production workflows

| Workflow | ID | State | Role |
|---|---|---|---|
| WA-01 Gateway + Brain v1.1.0 | `xMlUjN9d6G1YGAuj` | active | inbound/text gateway |
| SUB-1 Send message paced | `UauPWBGKfCHRD2SH` | active | direct outbound adapter |
| WA-03 Error Handler | `Mpjm0J2RnXZV1azn` | active | error workflow |
| WA-04 Config Sync | `9nj2rDvOxQkRP0IO` | active | Sheet → cache |
| WA-05 Maintenance | `SFTYrhPr2xQKvFuf` | active | Data Table cleanup |

### Inactive relevant candidates

| Workflow | ID | State | Role |
|---|---|---|---|
| Phase-3 WA-01 | `c4ln9FOjjUP30MsP` | inactive | media candidate; strict validation 0 errors/30 warnings |
| Phase-3 SUB-2 | `6Ge4MJ3DgB9xKEYo` | inactive | media understanding |
| Phase-3 Products | `zmfxTteR1sTrjvvX` | inactive | product sync candidate |
| Phase-3 provider harness | `GRGbbZQ8BNJbZqgt` | inactive | synthetic provider tests |
| Handoff candidate | `RF1x7PyBvOOYTB6Z` | inactive | handoff candidate |
| Prompt-1D HMAC probe | `PKOZSMwI261FMAlj` | inactive | no-provider test |
| Prompt-1D HMAC gate | `Up6ArQI8ZdUPB2UO` | inactive | isolated authentication test |

Current lightweight Data Tables remain: `wa_config_cache`
(`B1fxIalYyWzk4zkk`), `wa_dedupe` (`SHdggh75LwZDTw49`), `wa_buffer`
(`vpH3FzH3Bsw7hbv7`), `wa_state` (`xu57AN4YfBMPqKLo`), `wa_errors`
(`l3Nl1jHAhkUGtrdF`), `wa_handoffs` (`9XlNfTMvs52yHWPc`), and
`wa_message_status` (`qs196N0zzqGnFKGL4`).

## 3. P0-01 through P0-10 disposition

The machine-readable evidence/status labels remain in
`tasks/WHATSAPP-PRODUCTION-REMEDIATION-STATE.json`. The additional release
disposition below records the owner scope without falsely converting staging
evidence into production acceptance.

| Issue | Current status/evidence | Prompt-1F disposition | Current truth and remaining gate |
|---|---|---|---|
| P0-01 | `READY_FOR_APPROVAL` / `STAGING_RUNTIME_PROVEN` | `READY_FOR_PRODUCTION_APPROVAL` | Isolated n8n raw-byte HMAC passed 11/11; active WA-01 still uses the historical Raw→Text HMAC path. Explicit approval is required for inactive-to-production promotion, live Meta acceptance, and any webhook change. |
| P0-02 | `TESTED_STAGING` / `STAGING_RUNTIME_PROVEN` | `DEFERRED_FUTURE_ACCEPTED_RISK` | Current Data Table check/insert is not atomic. The 34/34 PostgreSQL proof is future-only. |
| P0-03 | `TESTED_STAGING` / `STAGING_RUNTIME_PROVEN` | `DEFERRED_FUTURE_ACCEPTED_RISK` | SUB-1 remains direct with bounded retry and non-transactional counters; no durable no-duplicate/order claim. |
| P0-04 | `BLOCKED_OWNER` / `STAGING_RUNTIME_PROVEN` | `MANUAL_ADMIN_FALLBACK_ACCEPTED_FOR_PILOT` | Owner echo/account-mode support is unproven; live Owner Echo is a no-op. Use explicit admin controls only. Atomic send veto is not claimed. |
| P0-05 | `TESTED_STAGING` / `STAGING_RUNTIME_PROVEN` | `DEFERRED_FUTURE_ACCEPTED_RISK` | The 10/10 deterministic contract is preserved, but the direct sender is not a centralized durable no-bypass gate. Follow-ups/re-engagement remain disabled. |
| P0-06 | `BLOCKED_OWNER` / `STATIC_PRESENT` | `BLOCKED_OWNER_DATA_REQUIRED` | The 8/8 fail-safe grounding contract passes, but the current business cache is incomplete and not owner-approved. |
| P0-07 | `READY_FOR_APPROVAL` / `STATIC_PRESENT` | `DEFERRED_FEATURE_OWNER_DECISION` | Media remains inactive. 62/62 offline and strict candidate evidence are preserved; real voice/image acceptance is not claimed. |
| P0-08 | `TESTED_STAGING` / `STAGING_RUNTIME_PROVEN` | `DEFERRED_FUTURE_ACCEPTED_RISK` | Current WA-03/bounded handling is best-effort; durable retry/DLQ is deferred. |
| P0-09 | `BLOCKED_OWNER` / `STATIC_PRESENT` | `TECHNICAL_MINIMIZATION_DOCUMENTED_OWNER_LEGAL_APPROVAL_REQUIRED` | No live setting changed. Effective instance pruning and owner/legal periods remain unknown. |
| P0-10 | `TESTED_STAGING` / `STAGING_RUNTIME_PROVEN` | `DEFERRED_FUTURE_ACCEPTED_RISK` | Sheets/Data Tables remain lightweight pilot storage; high-concurrency quota/backpressure and no-loss guarantees are not claimed. |

## 4. Non-PostgreSQL checks

The following safe checks were run or preserved without creating a current
PostgreSQL target:

- P0-01 fixture contract: **12/12**.
- P0-01 isolated n8n HMAC HTTP gate: **11/11**, preserved Prompt-1D evidence;
  both test workflows inactive after the test and no execution IDs fabricated.
- P0-04 owner state contract: **7/7**; runtime automatic owner echo remains
  unproven.
- P0-05 policy contract: **10/10**; live centralized enforcement remains
  deferred.
- P0-06 grounding contract: **8/8**; live owner data remains missing.
- P0-07 offline media suite: **62/62**; media workflows inactive.
- P0-09 retention/artifact scan: **0 secret-like findings** and no raw
  customer payloads stored by the scan.
- Static inbox, outbox, soft-failure, and hot-path audits: **PASS as baseline
  audits**, with their known limitations retained.
- Prompt-1B data-plane result: **34/34 preserved, not rerun in Prompt 1F**;
  it remains disposable isolated evidence only.

## 5. Owner-data checklist for P0-06

The owner must provide and approve only the following release-scope source
fields before factual business acceptance:

1. business identity and approved description;
2. products/services with stable IDs;
3. prices and currency;
4. stock and freshness rule;
5. delivery fees, areas, and timing;
6. business hours and timezone;
7. returns/refunds;
8. warranty;
9. payment policy;
10. service area;
11. handoff/escalation contacts and rules.

No value was invented or copied from the incomplete cache into this evidence.

## 6. Current manual human-control fallback

Until owner-echo support and a stronger send boundary are separately proven,
the pilot operator uses the authorized admin number:

```text
#pause <number> [minutes]
#resume <number>
#status
#off
#on
```

`#pause` and `#resume` target the specified customer state. `#off` and `#on`
are global override controls. This is an operator fallback, not proof of
automatic owner-echo detection or an atomic no-double-reply guarantee.

## 7. Privacy/retention pilot boundary

No active retention setting was changed. Active workflows report manual
execution saving enabled; effective instance-wide success/error pruning was
not exposed by the approved read-only route. Candidate media workflows use
minimized execution settings, but that is not production proof.

For the supervised pilot, do not place raw customer messages/media/secrets in
Git or evidence; keep only minimum operational state; strip media after
candidate processing; redact error rows and alerts; and select any legal or
business retention period with the owner/legal reviewer. A live retention
change requires an approved setting, stated debugging/recovery tradeoff, and
rollback plan.

## 8. Future PostgreSQL reopening triggers

Reopen the transactional architecture if any of the following occurs:

- materially higher customer/message volume;
- frequent simultaneous messages for one customer;
- duplicate or lost-event evidence;
- repeated Sheets/Data Table quota or latency incidents;
- unattended paid production requirement;
- multi-business or multi-tenant rollout;
- stronger SLA requirement;
- operationally meaningful queue/backlog;
- a business requirement for stronger delivery/idempotency guarantees.

These are future gates, not Prompt-1F implementation work. Redis and n8n queue
mode are also future decisions, not current infrastructure.

## 9. Current text test queue

`TEST-PLAN.md` now marks the still-missing customer-visible Phase-1/Phase-2
rows `READY_FOR_OWNER_TEST` and provides beginner-friendly steps. Codex did
not run those side-effecting tests. The rows include dedupe, `botOn`, Sheet →
cache → reply, error-handler observation, burst/mid-merge, AI/memory,
structured output, admin controls, opt-out/in, Bangla, spam, global cap, and
SUB-1 failure handling.

## 10. Rollback and safety

- Active rollback reference: `real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/`.
- Candidate HMAC/media changes remain inactive and can be discarded/restored
  from their recorded exports and version IDs.
- No production workflow activation/publish, Meta webhook change, credential
  mutation, database migration, or customer message occurred.
- P0-11 was not started and Prompt 2 was not created.

## P0-01 smallest safe promotion plan (approval-gated)

1. The owner confirms the active editor is closed or hard-refreshed and
   explicitly approves a text-only raw-byte HMAC change for
   `xMlUjN9d6G1YGAuj`.
2. Preserve the current active workflow/version and rollback export/hash before
   any write; do not promote the Phase-3 media candidate as a shortcut.
3. Apply only the verified binary HMAC boundary (`$binary.data` → Crypto HMAC)
   to an inactive text-compatible copy first; keep GET verification and the
   parser branch unchanged.
4. Re-read the saved draft, inspect all webhook outputs/connections and the
   200/401 branches, validate, and run the synthetic HMAC matrix.
5. With explicit production approval, publish/activate the smallest text-only
   change, run the authorized GET and controlled test-number POST checks, then
   verify no unauthenticated downstream side effect.
6. If any check fails, restore the recorded active version/baseline. No
   production promotion occurred in Prompt 1F.

Repository evidence commit: `c122e09`

## Final classification

```text
CURRENT TEXT PILOT SCOPE = NOT YET ACCEPTED
FULL PRODUCTION HARDENING = NOT COMPLETE / DEFERRED
```

The remaining non-deferred human actions are: approve or reject the P0-01
production migration plan; provide approved P0-06 business data; resolve
P0-09 technical/owner/legal retention decisions; confirm the P0-04 manual
fallback/owner-control policy; and run the authorized `READY_FOR_OWNER_TEST`
text regression rows. No PostgreSQL endpoint is requested for this current
scope.
