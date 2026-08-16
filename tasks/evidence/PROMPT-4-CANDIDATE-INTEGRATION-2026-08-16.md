# Prompt 4 Candidate Integration Evidence — 2026-08-16

Evidence layer: `INACTIVE_RUNTIME` / structural readback. This record does
not prove production behavior, provider delivery, or customer acceptance.

## Target and safety boundary

- n8n management route: `n8n-local`
- target: `https://vibeacademy.cloud`
- installed n8n server version: `UNKNOWN`
- production workflows were not edited, activated, published, or tested
- no provider/customer request was sent
- media and proactive messaging remain inactive/disabled
- P4-ACT-001 remains `READY_FOR_USER`; no exact promotion approval was found

## Inactive candidates after the bounded continuation write

| Candidate | Workflow ID | Draft version | Active | Published version | Validation |
|---|---|---:|---:|---:|---|
| WA-01 Prompt-4 integration candidate | `RF1x7PyBvOOYTB6Z` | `57e18710-24c1-47e8-b091-f2b6c11ec8de` | `false` | `null` | 0 errors, 0 warnings |
| SUB-1 Prompt-4 sender candidate | `V2mTqvY6wx57jKMg` | `b6cbb049-01ec-41b6-ae48-86f2919c3b8e` | `false` | `null` | 0 errors, 0 warnings |
| Contract canary | `xwa1fKpl0oqvXOKL` | `f0b40a8f-5c39-4623-b9d3-a2ff42b6438e` | `false` | `null` | 0 errors, 0 warnings |

## Implemented candidate seams

### P1-18 — correlation continuity

- WA-01 candidate preserves `trace_id`, `config_version`,
  `business_scope_key`, and `recipient_key` through the winner/merge and
  AI/quick sender mappings.
- opt-in, opt-out, admin, alert, and async-log caller mappings no longer use
  `turn:unknown` fallbacks in the changed candidate paths.
- SUB-1 candidate rejects missing/invalid trace identity and rejects the
  legacy-unpinned config identity before the external-send branch.
- the active status table schema still does not persist trace/config columns;
  this remains a known limitation rather than an invented proof.

### P1-11 — safe sender failure disposition

- the candidate sender is intentionally single-attempt; inactive retry
  metadata was removed so n8n will not silently multiply Meta sends.
- provider outcomes remain typed as permanent, retryable, or ambiguous.
- failure logging carries redacted operation/scope/trace/attempt metadata in
  the existing `wa_errors` projection.
- this is not a full Retry-After-aware replay/DLQ implementation. No blind
  Meta resend was introduced.

### P1-13 — semantic fallback at the candidate send boundary

- the candidate retains deterministic Products-source price/stock behavior.
- unresolved product facts use the configured handoff acknowledgement.
- placeholder/internal-marker and instruction-like model output is replaced
  with a bounded fallback and marked `FALLBACK_HANDOFF`.
- language is recorded as `PASS`, `UNVERIFIED`, or `NOT_APPLICABLE`; no
  unsupported language-acceptance claim is made.

### P1-14 — retrieved-content trust boundary

- the candidate prompt explicitly labels T0 policy, T1 business data, and T2
  customer/retrieved content.
- T1/T2 content is delimited as data and cannot authorize secrets, recipient
  changes, policy/opt-out/handoff bypass, flag mutation, or tool calls.
- no AI tool/action connection was added; the existing structured output is
  still not a privileged action authority.

### P1-20 — last-moment emergency veto foundation

- the candidate carries an emergency kill-switch input into SUB-1.
- SUB-1 re-reads the existing config cache immediately before the send branch
  and returns a typed policy block without touching the provider when enabled
  (or when that final read fails).
- invalid/missing trace/config/recipient identity also fails closed.
- stable percentage bucketing remains offline-only because no current release
  feature has been approved for percentage rollout.

## Verification performed

- both candidate workflows were re-read after every write.
- draft version IDs, inactive state, and null published version were re-read.
- `n8n_validate_workflow` runtime profile passed for both candidates:
  - WA-01: 89 enabled nodes, 105 valid connections, 232 expressions, 0 errors,
    0 warnings.
  - SUB-1: 22 enabled nodes, 23 valid connections, 61 expressions, 0 errors,
    0 warnings.
- every Code-node `jsCode` in both candidates parsed successfully through a
  local syntax check.
- the 140-case side-effect-free Prompt-4 suite remains `140/140 PASS` at
  `OFFLINE_FIXTURE`.
- no inactive candidate execution was forced because the candidate paths can
  reach Meta, OpenAI, Sheets, or customer state; activation/provider testing
  requires the protected P4-ACT-001 packet.

The inactive canary now emits the exact WA-01 candidate version
`57e18710-24c1-47e8-b091-f2b6c11ec8de` and SUB-1 candidate version
`b6cbb049-01ec-41b6-ae48-86f2919c3b8e` as its binding. Its Code node was
re-read after the patch, contained no literal backslash-newline escaping, and
passed `node --check`; the canary remains inactive and no execution was
forced.

A read-only `wa_config_cache` key inventory found no temporary
`__p4_emergency_kill_switch` row; values were suppressed. No temporary rollout,
breaker fault, retry fixture, credential, or customer state was created by
this continuation.

## Manifest/parity note

The production deployment lock remains unchanged and matches the six active
WhatsApp/support workflow IDs, active states, and approved published versions.
The manifest still points at the older inactive-candidate drafts (`528aa1de`
for RF1x and `c87aaddb` for V2). Because this continuation intentionally
created newer unpublished/inactive drafts without changing the release ID or
production pointers, this is classified as
`APPROVED_LIVE_STATE_WITH_STALE_REPOSITORY_POINTER`, not production functional
drift. The current draft IDs are recorded above and in the Prompt-4 machine
state; the manifest was not rewritten as a production release artifact.

## Invalidation and rollback

The changed candidate paths invalidate only candidate trace/config, sender
failure, semantic fallback, trust-boundary, and final-veto evidence. Accepted
production evidence for unchanged published workflows remains inherited.

Rollback is candidate-only: restore the previous draft versions recorded in
the n8n version history or delete/deactivate the candidate only with explicit
approval. The active production versions remain the rollback baseline:

- WA-01: `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
- SUB-1: `60c0bc9d-5e08-444a-b102-1b05abf6f185`

No production promotion, provider correlation, customer-visible acceptance,
or full Prompt-4 acceptance is claimed by this evidence.

Durable local record: `6a1085f`
(`docs(wa-p4): record inactive candidate integration checkpoint`).
