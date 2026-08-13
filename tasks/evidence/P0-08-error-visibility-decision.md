# P0-08 — Soft-failure and incident-visibility decision

Status: `BLOCKED_DEPENDENCY`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Current audit

The active live workflow inventory was re-read through the approved local
`n8n-local` MCP. The repository v1.1.1 exports were then audited with:

```text
node real-workflows/whatsapp-ai-agent/scripts/audit-prompt1-soft-failures.mjs
```

Current active settings and counts:

| Workflow | Continue regular | Continue error | Always output | Retry | Error workflow |
| --- | ---: | ---: | ---: | ---: | --- |
| WA-01 `xMlUjN9d6G1YGAuj` | 19 | 0 | 6 | 7 | WA-03 |
| SUB-1 `UauPWBGKfCHRD2SH` | 5 | 1 | 1 | 1 | WA-03 |
| WA-03 `Mpjm0J2RnXZV1azn` | 3 | 0 | 1 | 2 | none (it is the handler) |
| WA-04 `9nj2rDvOxQkRP0IO` | 3 | 0 | 3 | 6 | WA-03 |
| WA-05 `SFTYrhPr2xQKvFuf` | 3 | 0 | 3 | 3 | WA-03 |

The risk is not that every continuation is wrong. Typing indicators,
analytics, and other optional enrichments may degrade safely. The risk is that
the same setting is currently used around required integrity/state operations,
provider sends, config reads, and error logging without a shared typed
disposition. Examples include active WA-01 HMAC/record/state nodes, SUB-1
counter and failure-log nodes, and WA-04/WA-05 human-oriented storage paths.

WA-03 formats only workflow/node/error text, logs it to `wa_errors`, and makes
a best-effort WhatsApp alert. Its log and alert failures also continue. That
is observability, not a recoverable DLQ or proof that the customer-facing
business operation reached its intended final state.

## Safe work completed

The static audit also tests an eight-case safe error-envelope contract for:

- security/integrity failure;
- required state/send/idempotency operation;
- 429, timeout, and retry-after transient errors;
- permanent provider/input failure;
- optional enrichment degradation.

The contract exposes only timestamp, correlation ID, workflow/node, class,
provider, code, retryability, attempt, disposition, pseudonymous customer key,
and runbook category. It explicitly excludes raw message, raw payload, secret,
and unbounded error text.

## Why runtime remediation is blocked

P0-02/P0-03 have not provided the durable inbox/outbox/DLQ primitives needed to
classify and recover required business operations. Removing `continue` settings
now would risk disrupting the working text path without a replacement
destination; leaving them unchanged without this classification remains a
known risk. No workflow or production behavior was changed under P0-08.

No fault-injection execution was run against live workflows. No credentials,
customer payloads, or real external effects were used.

## Required owner/platform action

Implement the typed envelope at shared required-operation boundaries, route
retryable work to bounded retry/lease state, route exhausted work to a
recoverable DLQ and alert, and explicitly mark optional degradation. Then run
fault-injection tests for signature, auth, 4xx/5xx, 429, timeout, malformed
provider output, storage failure, and optional logging failure.

## Rollback

No runtime change was made. The unchanged active workflows and golden baseline
remain rollback state.

## Prompt 1F current-pilot disposition — 2026-08-13

The typed error contract and 34/34 isolated evidence are preserved, but the
owner intentionally defers the durable retry/DLQ data plane. The current
pilot keeps the attached WA-03 workflow, bounded local retries, Data Table
error logging, and supervised operator review as best-effort controls. It does
not claim durable recovery or that every critical failure cannot be silently
continued. Release disposition: `DEFERRED_FUTURE_ACCEPTED_RISK` for the
durable portion.
