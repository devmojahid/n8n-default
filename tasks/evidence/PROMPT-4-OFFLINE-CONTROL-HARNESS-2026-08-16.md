# Prompt 4 Offline Control Harness — 2026-08-16

## Evidence classification

- Evidence level: `OFFLINE_FIXTURE`
- Environment: local repository, Node.js 22.22.1
- n8n target: not called by the harness; approved route remains `n8n-local`
- Production behavior changed: `false`
- Provider/customer side effects: `false`
- Data Table/workflow/credential mutations: `false`
- Synthetic namespace: `synthetic:*`
- Raw customer content, phone numbers, media, secrets: none

## Artifacts

- `real-workflows/whatsapp-ai-agent/scripts/prompt4-controls.mjs`
- `real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs`
- Inactive n8n candidate `WA · Prompt 4 Contract Canary (INACTIVE)`
  (`xwa1fKpl0oqvXOKL`), current draft
  `b51b53ca-281b-46ed-909a-c91331d4e91d`, updated only for structural review.

Run command:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs
```

Result on 2026-08-16 Asia/Dhaka after the local retry-helper hardening:

```json
{
  "passed": 173,
  "failed": 0,
  "evidence_level": "OFFLINE_FIXTURE",
  "production_changed": false,
  "customer_side_effects": false
}
```

The 173 cases cover the ten Prompt-4 families: trace continuity, retry
classification/budgets, breaker transitions, semantic assertions, retrieved
content trust/action validation, media byte/type/size/time checks, scoped
retention planning, defensive business/customer scope, deterministic flags and
kill veto, and no-side-effect canary/shadow envelopes.

## Implemented control seam

The local seam provides:

- one canonical `trace_id` with explicit ingress generation and downstream
  continuity checks;
- typed retry classification, bounded exponential backoff, jitter,
  `Retry-After` floor, attempt/elapsed budgets, ambiguous Meta-send handling,
  and redacted terminal failure records;
- provider/operation/business breaker state with `CLOSED`, `OPEN`, and
  `HALF_OPEN`, failure-class filtering, bounded probe allowance, and safe
  recovery transitions;
- deterministic product-source/price/availability, placeholder, language,
  internal-marker, opt-out, and handoff assertions;
- T0/T1/T2 trust classification, data-only delimiters, privileged-action
  rejection, and allowlisted tool parameters;
- actual-byte media signature/MIME/size/archive/processing-time checks for
  inactive staging use;
- explicit scoped dry-run deletion plans with wildcard/empty-scope,
  authorization, legal-hold, protected-row, and raw-content safeguards;
- defensive single-business scope checks and pseudonymous scope keys;
- deterministic feature bucketing, safe defaults, final kill-switch veto, and
  opt-out/handoff/security precedence;
- version-fingerprinted synthetic shadow envelopes with explicit side-effect,
  customer-state, cap, and handoff isolation assertions;
- generic field/failure envelope helpers for future cross-workflow integration.

These are pure helpers. They do not prove that the current active WA-01,
SUB-1, WA-03, WA-04, WA-05, or async workflows consume them.

The inactive n8n candidate was re-read at version
`b51b53ca-281b-46ed-909a-c91331d4e91d` with two nodes and one connection and
validated with zero errors and zero warnings. The latest synthetic webhook
test (`P4-CONTRACT-SYNTHETIC-02`) was correctly refused by n8n because the
workflow is inactive. It was not activated, so there is no inactive-candidate
runtime execution to claim.

## Current live-path findings that constrain implementation

Fresh `n8n-local` filtered reads of the active Prompt-3 workflows found:

- WA-01 `🧩 Config + Parse Events` and `🧾 Extract & Clean` carry a trace field,
  but the current source derives ingress/status/turn fallbacks from provider
  message identifiers and still contains an unknown fallback. The new
  canonical seam is not wired into that active graph.
- SUB-1 `📤 Send` has a 10-second timeout, `retryOnFail=false`, and stored
  `maxTries=2`/`waitBetweenTries=7000` metadata. Its provider classifier has
  status/code branches, but no current `Retry-After` owner, elapsed retry
  budget, or safe ambiguous-send reconciliation loop. Existing `wa_errors`
  logging is not by itself a P1-11 DLQ/replay contract.
- WA-04 reads Sheets, upserts Data Tables, and publishes the existing config
  snapshot. The active workflow retains its two known `executeOnce` warnings;
  no Prompt-4 breaker has been wired into the config/projection path.
- WA-05 runs active hourly cleanup of dedupe, buffer, and error tables. Its
  current graph has no Prompt-4 dry-run, explicit customer/business scope,
  legal-hold, or destructive-delete authorization boundary, so P1-16 remains a
  partial current application control rather than a full privacy lifecycle.

These findings are why the Prompt-4 rows remain staging/offline and why no
active workflow was modified without the protected promotion gate.

## Current-source research used for design

Checked 2026-08-16 Asia/Dhaka / 2026-08-15 UTC where the source timestamp is
UTC:

1. n8n official error handling documents Error Trigger/error workflows and
   retry execution behavior. Consequence: an error workflow is an observation
   path, not a dynamic Retry-After-aware sender retry owner.
2. n8n official Data Tables documentation describes project-scoped tables and
   row operations. Consequence: current Data Tables remain a lightweight
   bounded pilot primitive, not a distributed transactional queue.
3. Google Sheets official usage limits document 429 responses, exponential
   backoff with jitter, bounded retries, and request timeouts. Consequence:
   Sheets projection remains noncritical/off-hot-path and retry must be capped.
4. OpenAI official rate-limit/data-control documentation describes rate-limit
   headers/request IDs and endpoint-specific storage behavior. Consequence:
   provider request IDs remain separate from trace identity and data-retention
   claims must not be generalized from one endpoint.
5. Google Gemini official troubleshooting/rate-limit guidance distinguishes
   retryable 429/5xx/network conditions from non-retryable 400/403 conditions
   and recommends bounded exponential backoff/jitter. Consequence: no broad
   retry of ordinary validation/auth failures.
6. Meta-maintained WhatsApp Business Platform collections show provider
   message status callbacks and caution that status order should be interpreted
   with timestamps. Consequence: HTTP acceptance/provider message ID and final
   delivery status remain separate evidence layers.
7. OWASP file-upload and LLM guidance supports actual signature/size and
   decompression controls, least privilege, separation of untrusted content,
   and adversarial testing. Consequence: media remains inactive and retrieved
   content cannot be treated as privileged instruction.

Community/forum/social discovery was used only to identify investigation leads;
it did not override official documentation or current live n8n behavior.

## What this evidence does not prove

- no live runtime integration or production publication;
- no provider/customer acceptance;
- no dynamic n8n Retry-After implementation;
- no durable DLQ/replay, exactly-once, or zero-duplicate guarantee;
- no atomic/distributed breaker guarantee or fleet-wide half-open probe;
- no perfect prompt-injection resistance;
- no malware scanning or media production acceptance;
- no legal retention period, host-level execution/binary/backup deletion, or
  provider-side deletion;
- no multi-tenant readiness;
- no production percentage rollout or final Meta-send kill-switch proof;
- no production canary/shadow execution.
- no activation of the new inactive contract candidate; its webhook test was
  intentionally not forced through activation.

## Fresh read-only n8n checkpoint

The same session performed a fresh read-only check after the fixture work and
inactive candidate correction:

- `n8n-local` health connected to `https://vibeacademy.cloud`; installed n8n
  version remains `UNKNOWN`; MCP/control-plane version reported `2.69.0`.
- The pre-candidate inventory was 20 workflows, 8 active, 0 archived. After
  the deliberate staging addition, the fresh inventory returned 21 workflows,
  8 active, 0 archived; the new `xwa1fKpl0oqvXOKL` candidate is inactive.
  WA-01, SUB-1, WA-03, WA-04, WA-05, and async projection retained the
  Prompt-3 approved identities; existing media/test candidates remained
  inactive.
- Data Table inventory returned 11 existing project-scoped tables. No rows
  were read or mutated by this checkpoint.
- Partial-update dry validation of WA-01 with zero operations returned valid
  and applied zero operations.
- Runtime validation returned zero errors for WA-01 (89 nodes/105
  connections), SUB-1 (18/19), WA-03 (13/12), WA-05 (4/3), and async support
  (4/3). WA-04 returned zero errors and its two known `executeOnce` warnings.
- The final read-only security scan returned 0 critical, 5 high, 14 medium,
  and 1 low finding across 21 workflows. The 5 high findings and the
  pre-existing medium findings are baseline webhook authentication,
  hardcoded-test-fixture, and error/retention observations; the one additional
  medium finding is the expected unauthenticated webhook warning on the new
  inactive Prompt-4 candidate. No finding was auto-fixed or broadened into a
  production change. The built-in audit endpoint itself returned HTTP 403, so
  no built-in audit proof is claimed.
- The new Prompt-4 candidate is a deliberate staging addition outside the
  production deployment lock: inactive, two nodes, one valid connection, and
  version-bound structural validation only. Its refused trigger is a safety
  observation, not a runtime defect.

These live observations confirm the target and boundaries; they do not upgrade
the local fixture to runtime or production evidence.

## Final Prompt-4 reconciliation

At the final read-only checkpoint, the six approved production/support
workflows remained active with draft and published IDs equal to the protected
manifest values: WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`, SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`, WA-03
`68bc2079-0702-493c-95c4-476961998fa6`, WA-04
`7c69bebf-0748-4cd8-8529-122c3eba9c7e`, WA-05
`18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0`, and async support
`1ff4350a-a9c4-4745-a911-12032f368089`. The Prompt-4 contract canary remained
inactive with draft version `b51b53ca-281b-46ed-909a-c91331d4e91d` and no
published version; the RF1/V2 integration candidates were also inactive and
unpublished at `96de294e-799d-4d65-a069-06903c460a42` and
`e9b7e99e-817c-4872-9b77-fb87c80a8760`.

The candidate's latest trigger attempt was `P4-CONTRACT-SYNTHETIC-02`; n8n
returned `Workflow must be active to trigger via this method`. This is not
counted as a runtime failure or pass. Candidate execution history and
evaluation runs are empty. No real provider/customer test was sent, no Data
Table row was mutated, no credential/Meta setting changed, and no active
workflow was edited.

The protected manifest is intentionally unchanged. The candidate is recorded
in the Prompt-4 state as `OUTSIDE_LOCK_STAGING_ONLY`. The only remaining
current-scope gate is protected approval for any live integration and the
corresponding version-bound provider/customer evidence; owner/legal/host,
media, and full multi-tenant decisions remain legitimate deferrals.

## Required next evidence

Before any live behavior change, map the exact inactive candidate nodes and
field survival matrix, write the branch-scoped evidence invalidation map,
validate/re-read saved versus published versions, run the affected inactive
tests, preserve rollback, and obtain the applicable protected approval. Keep
all media/test workflows inactive.
