# Prompt 1D — Live Closure Evidence

Captured: 2026-08-13T14:10:15Z

Target: `https://vibeacademy.cloud`

Management route: repository-approved `n8n-local` at `http://127.0.0.1:17321/mcp`

Branch: `main`

## Scope and safety

This checkpoint remains inside Prompt 1. P0-11 and Prompt 2 were not started.
The active production text workflows were not edited, published, activated, or
deactivated. No Meta webhook setting, credential value, customer message, or
customer payload was changed or stored.

The pre-write manifest parity check passed for every manifest-tracked workflow:
IDs, active state, timestamps, node counts, connection-key counts, and
draft/published pointers matched. The connection count is the manifest's
connection-key count, not the number of expanded branch edges.

The local n8n diagnostic reported the target identity and API connectivity but
did not expose the installed n8n application version. Its `2.69.0` value is
recorded only as the MCP/control-plane version, never as the installed n8n
version.

## PostgreSQL gate

No dedicated, approved WhatsApp staging PostgreSQL target was available. The
local `ssb-postgres` and `operaon-pg` containers were not used because their
project identity and authorization were not established. The remote credential
and database-management reads returned HTTP 403. n8n's internal database was
not inspected or modified.

`PROMPT1_ACTION_REQUIRED_POSTGRES`

Required operator-provided infrastructure contract (secrets must not be sent
in chat, Git, or this file):

- Host: a dedicated staging PostgreSQL host reachable from `https://vibeacademy.cloud`.
- Port: the approved PostgreSQL listener, normally `5432` unless the operator documents another port.
- Database: a dedicated database for this WhatsApp remediation staging plane; not n8n's internal database and not another project's database.
- Schema: a dedicated schema such as `wa_prompt1_stage`.
- SSL: the server's required SSL mode and certificate/CA handling, verified from the target n8n network.
- Network allowlist: permit only the target n8n runtime to reach the staging host/port; no broad public exposure.
- Minimum privileges: scoped login with `CONNECT` on the database, `USAGE` on the schema, and only the table/sequence/function privileges required by `staging/prompt1-data-plane.sql`; no superuser, database owner, or schema-drop privilege.
- n8n credential fields: PostgreSQL credential type with host, database, user, password stored only in n8n's credential/secret store, port, and SSL options required by the server. Do not paste the password into a workflow export or repository file.
- Rollback/removal: stop inactive candidate use, revoke the scoped login, remove its schema/tables/functions, revoke network access, and retain a schema/export record sufficient to prove removal. Destructive cleanup requires approval and a verified backup.

Until this contract exists and is connection-tested from the target n8n
instance, P0-02, P0-03, P0-05, P0-08, and P0-10 cannot be promoted beyond
staging proof.

## P0-01 isolated n8n raw-byte gate

The following test-only workflows were created inactive and contain no provider,
AI, Google Sheets, database, or Execute Workflow side-effect path:

| Workflow | ID | Draft version | Export SHA-256 | Final state |
| --- | --- | --- | --- | --- |
| `TEST-P1D · Raw-byte HMAC probe (INACTIVE)` | `PKOZSMwI261FMAlj` | `36086f3c-5d95-4af0-8711-64e0d3d47c7e` | `8932a664629dc267f4a185d74365b2d81774a307d1890aab11397b9369a38476` | inactive |
| `TEST-P1D · Raw-byte HMAC gate (INACTIVE)` | `Up6ArQI8ZdUPB2UO` | `d38b62b0-4288-4227-8d99-0be0a6a26e41` | `cff783150479e407fc3510c57dd88e47b3c014d570337f1116ee234249cf59d2` | inactive |

The Crypto node used the current live schema: HMAC, SHA-256, hexadecimal
output, `binaryData=true`, and binary property `data`. It referenced the
existing logical `WhatsApp App Secret` credential by ID only; no credential was
created, changed, or exposed.

Runtime request evidence `P1D-HMAC-20260813-01..11`:

- 8 valid raw-byte cases returned HTTP 200: ASCII, Bangla, emoji, Bangla plus emoji, escaped Unicode, whitespace variation, CRLF body, and multi-entry body.
- Missing signature returned HTTP 401.
- Wrong signature returned HTTP 401.
- One-byte body mutation with the original signature returned HTTP 401.
- No customer/provider side-effect node existed in this runtime path.
- n8n returned no retained execution IDs because the test workflows saved neither successful nor failed execution data. No execution IDs were fabricated.

The probe and gate were briefly activated only to register their isolated test
webhooks, tested with synthetic bytes, and immediately returned to inactive.
The production WA-01 (`xMlUjN9d6G1YGAuj`) was not activated or changed.

P0-01 status: `READY_FOR_APPROVAL`; evidence: `STAGING_RUNTIME_PROVEN`.
Production promotion, live Meta delivery/retry behavior, and production GET
acceptance remain approval-gated.

## P0-07 inactive candidate validation

The inactive Phase-3 gateway candidate `c4ln9FOjjUP30MsP` was updated only to
replace its strict-validation-invalid dynamic `Wait.amount` string with the
numeric staging value `8`. Its final draft is inactive:

- Draft version: `2b233383-3dc8-4f65-a4e5-4b0d7b6e1bc5`
- Export: `real-workflows/whatsapp-ai-agent/v1.2.0-phase3/WA-01-gateway-brain-media-p0-01-raw-hmac.json`
- Export SHA-256: `ee2ef49900521acedb399ceb8ebaf5415ecaa7dd746f66aab38a734f1a5b4783`
- Strict validation: 0 errors, 30 warnings, 0 invalid connections
- Production behavior: unchanged

This is a staging validation correction, not a production debounce policy
decision; the previous dynamic buffer behavior must be resolved through a
schema-compatible design before production promotion.

The existing Phase-3 offline evidence remains valid: 62/62 synthetic checks
passed. Real voice, Bangla voice, image, image-plus-caption, failure/fallback,
cleanup, customer-visible, and text-regression acceptance remains unrun and
requires explicit canary approval.

## Remaining Prompt-1 gates

- P0-02/P0-03: PostgreSQL target and inactive n8n integration unavailable.
- P0-04: account mode/subscribed owner-echo capability and live outbox veto unavailable; manual state contract remains staging evidence.
- P0-05/P0-08/P0-10: shared durable data-plane integration and remote dependency/backpressure tests unavailable.
- P0-06: owner-approved products, pricing, stock/freshness, delivery, hours/timezone, returns/refunds, warranty, payment, service-area, and escalation data are incomplete; no facts were invented.
- P0-07: real media canary approval and customer-visible evidence unavailable.
- P0-09: effective instance pruning settings and owner/legal retention decisions are not available; no production retention setting was changed.
- P0-01: isolated staging gate is proven, but production promotion and live Meta acceptance remain approval-gated.

Therefore Prompt 1 is **NOT 100% COMPLETE**. The next safe action is to
provide the dedicated staging PostgreSQL contract above; do not begin P0-11.

## Prompt 1F scope correction — 2026-08-13

The later owner decision intentionally defers PostgreSQL and any new external
transactional data plane for the current supervised small-business pilot.
The `PROMPT1_ACTION_REQUIRED_POSTGRES` text above is preserved as historical
Prompt-1D evidence, but it is no longer an action required in the current
pilot scope. The existing 34/34 isolated PostgreSQL result remains future
architecture evidence only.

The isolated HMAC result remains current: 11/11 synthetic n8n HTTP cases
passed, both test workflows are inactive, and the active WA-01 workflow was
not changed. Production raw-byte migration and live Meta acceptance still
require explicit approval.
