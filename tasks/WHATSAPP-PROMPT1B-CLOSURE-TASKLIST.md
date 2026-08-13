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

- [ ] P0-01: run the raw-byte HMAC candidate in an approved isolated n8n
  trigger, including GET/POST negative and no-side-effect checks.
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
