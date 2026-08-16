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
| WA-01 Prompt-4 integration candidate | `RF1x7PyBvOOYTB6Z` | `96de294e-799d-4d65-a069-06903c460a42` | `false` | `null` | 0 errors, 0 warnings |
| SUB-1 Prompt-4 sender candidate | `V2mTqvY6wx57jKMg` | `e9b7e99e-817c-4872-9b77-fb87c80a8760` | `false` | `null` | 0 errors, 0 warnings |
| Contract canary | `xwa1fKpl0oqvXOKL` | `b51b53ca-281b-46ed-909a-c91331d4e91d` | `false` | `null` | 0 errors, 0 warnings |
| SUB-2 inactive media candidate | `6Ge4MJ3DgB9xKEYo` | `2f5c253f-cd41-43e3-8b9c-825e3fa17032` | `false` | `null` | 0 errors, 0 warnings |

## Implemented candidate seams

### P1-18 — correlation continuity

- WA-01 candidate preserves `trace_id`, `config_version`,
  `business_scope_key`, and `recipient_key` through the winner/merge and
  AI/quick sender mappings.
- opt-in, opt-out, admin, alert, and async-log caller mappings no longer use
  `turn:unknown` fallbacks in the changed candidate paths.
- SUB-1 candidate rejects missing/invalid trace identity and rejects the
  legacy-unpinned config identity before the external-send branch.
- WA-01 event parsing skips message/status events with no usable provider ID;
  the old `inbound:` and `turn:unknown` fallbacks are not used in the changed
  candidate paths. The candidate carries explicit policy state into sender
  envelopes instead of relying on an absent optional branch.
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
- SUB-1 re-reads the existing config cache and the current `wa_state` policy
  row immediately before the send branch and returns a typed policy block
  without touching the provider when the emergency switch is enabled, the
  live customer is opted out, handoff owns the conversation, or either final
  read fails.
- invalid/missing trace/config/recipient identity also fails closed.
- stable percentage bucketing remains offline-only because no current release
  feature has been approved for percentage rollout.

### P1-12 — pilot-bounded Meta circuit-breaker seam

- the inactive SUB-1 candidate now reads a scoped breaker row from the existing
  `wa_config_cache` immediately after the human delay and before the final
  kill-switch read/provider branch;
- missing state defaults to `CLOSED`, `OPEN` suppresses the Meta call, expired
  `OPEN` becomes a bounded `HALF_OPEN` probe decision, and malformed/read-error
  state fails closed with a typed `DEPENDENCY_UNAVAILABLE` result;
- successful provider acceptance closes the scoped breaker; retryable/rate-limit
  dependency failures accumulate in a bounded window and open it at three
  failures; policy, permanent, semantic, and ambiguous outcomes do not trip it;
- the state projection is an isolated best-effort branch using the existing
  three-column cache (`key`, `value`, `updated_at`). It has no automatic resend,
  no new table/infrastructure, and makes no distributed atomicity/restart or
  exactly-once claim;
- `wa_config_cache` was read-only inspected after the write and contains zero
  rows for the synthetic current-business breaker key; no fixture state was
  created and the candidate remained inactive.

### P1-15 — inactive media download hardening

- the existing inactive SUB-2 candidate retains actual-byte/signature, MIME,
  size, codec, archive-rejection, and transcript-untrusted-data controls;
- all four media URL/download HTTP nodes now have explicit bounded timeouts:
  5 seconds for Graph media-URL resolution and 15 seconds for binary
  downloads/reacquisition;
- redirects are explicitly enabled only up to three hops and credentials are
  not forwarded across cross-origin redirects;
- the current HTTP Request schema exposes no native maximum response-byte
  option, so post-download byte validation remains necessary and memory
  exhaustion before validation is an unresolved inactive-candidate limitation;
- the candidate was re-read after the write at draft version
  `2f5c253f-cd41-43e3-8b9c-825e3fa17032`, remains inactive and unpublished, and
  its original draft `d0fcdb01-92a2-4902-984c-15fb94345d1d` is the local
  rollback baseline; read-only n8n history also exposes entry `698`/version 1
  for the prior inactive snapshot;
- no archive processor, pixel/dimension sandbox, malware scanner, real media
  download, provider call, or customer-visible media test was introduced.

## Verification performed

- both candidate workflows were re-read after every write.
- draft version IDs, inactive state, and null published version were re-read.
- `n8n_validate_workflow` runtime profile passed for both candidates:
  - WA-01: 89 enabled nodes, 105 valid connections, 241 expressions, 0 errors,
    0 warnings.
  - SUB-1: 29 enabled runtime nodes, 31 valid connections, 80 expressions,
    0 errors, 0 warnings at current draft
    `e9b7e99e-817c-4872-9b77-fb87c80a8760`.
- `n8n_validate_workflow` runtime profile passed for inactive SUB-2:
  64 enabled nodes, 96 valid connections, 39 expressions, 0 errors, and 0
  warnings at draft `2f5c253f-cd41-43e3-8b9c-825e3fa17032`.
- all four changed SUB-2 HTTP Request node configurations passed current
  `n8n-local` runtime node validation; filtered readback confirmed the exact
  timeout, redirect, and credential-forwarding settings.
- the active WA-05 maintenance workflow was independently re-read at version
  `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` and validated with 4 enabled runtime
  nodes, 3 valid connections, 3 expressions, and 0 errors/warnings. Its
  existing cleanup is limited to old dedupe rows, processed buffer rows, and
  old error rows; it is not a legal/host/provider retention proof and was not
  changed.
- active WA-01/WA-04 scope/state/status/handoff surfaces were re-inventoried
  read-only. The current release remains one business; no live cross-business
  tenant migration or destructive scope change was made.
- the six new/changed P1-12 nodes each passed `validate_node` runtime
  validation; all seven SUB-1 Code nodes parsed successfully through a local
  `new Function` syntax compilation check.
- every Code-node `jsCode` in both candidates parsed successfully through a
  local syntax check.
- the post-hardening 173-case side-effect-free Prompt-4 suite passed
  `173/173 PASS` at `OFFLINE_FIXTURE`; this is not provider/customer proof.
- no inactive candidate execution was forced because the candidate paths can
  reach Meta, OpenAI, Sheets, or customer state; activation/provider testing
  requires the protected P4-ACT-001 packet.

The inactive canary now emits the exact WA-01 candidate version
`96de294e-799d-4d65-a069-06903c460a42` and SUB-1 candidate version
`e9b7e99e-817c-4872-9b77-fb87c80a8760` as its binding. Its Code node was
re-read after the patch, contains no literal backslash-newline escaping, and
passes `node --check`; the binding correction is saved as canary draft
`b51b53ca-281b-46ed-909a-c91331d4e91d`. The canary remains inactive. Its
webhook trigger was refused without activation, so no execution was created.
The prior canary drafts are historical staging evidence only.

A read-only `wa_config_cache` key inventory found no temporary
`__p4_emergency_kill_switch` row and zero rows for
`__p4_breaker_meta_send_business:current`; values were suppressed. No temporary
rollout, breaker fault, retry fixture, credential, or customer state was
created by this continuation.

## Manifest/parity note

The production deployment lock remains unchanged and matches the six active
WhatsApp/support workflow IDs, active states, and approved published versions.
The manifest still points at the older inactive-candidate drafts (`528aa1de`
for RF1x and `c87aaddb` for V2). Because this continuation intentionally
created newer unpublished/inactive drafts without changing the release ID or
production pointers, this is classified as
`STAGING_CANDIDATE_POINTER_STALE`, not production functional drift. The
current draft IDs are recorded above and in the Prompt-4 machine state; the
manifest was not rewritten as a production release artifact.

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

The prior SUB-1 candidate draft `82de89e1-1f5f-45c0-a4ea-b05100fa8a60` remains in
n8n version history as the rollback point for this inactive-only change. The
current draft is `e9b7e99e-817c-4872-9b77-fb87c80a8760`; no published version
exists. The prior WA-01 candidate draft `57e18710-24c1-47e8-b091-f2b6c11ec8de`
and canary draft `9aa7f0bd-b2a5-40ea-b69e-174aeb7a5bab` are historical
staging references. SUB-2's original draft `d0fcdb01-92a2-4902-984c-15fb94345d1d` remains
the rollback baseline for its inactive-only timeout/redirect change; read-only
n8n history also exposes entry `698`/version 1 for the prior inactive snapshot.

Durable continuation bookkeeping for the breaker seam, inactive media
hardening, current canary binding, evidence invalidation, and owner packet is
recorded in local commits `a7cce5d` and `b477a21`. No production workflow was staged,
published, activated, or changed.

The final state/plan pointer reconciliation is recorded in local commit
`572f96f`; the current hardening/evidence binding is `b477a21`. These changes
are bookkeeping/local control artifacts only and do not invalidate the inactive
runtime readback above.

## Continuation readback supersession — 2026-08-16 13:18 UTC

The earlier candidate pointers in this record were superseded by a second
inactive-only correction wave. The current n8n draft identities are:

| Candidate | Workflow ID | Current draft | Published | Active | Version-history entry |
|---|---|---|---|---|---|
| WA-01/RF1 | `RF1x7PyBvOOYTB6Z` | `96de294e-799d-4d65-a069-06903c460a42` | `null` | `false` | 709 / version 29 |
| SUB-1/V2 | `V2mTqvY6wx57jKMg` | `e9b7e99e-817c-4872-9b77-fb87c80a8760` | `null` | `false` | 707 / version 20 |
| Contract canary | `xwa1fKpl0oqvXOKL` | `b51b53ca-281b-46ed-909a-c91331d4e91d` | `null` | `false` | 710 / version 9 |

The RF1 candidate now persists correlation metadata through its existing
buffer JSON envelope and redacted status metadata, restores that metadata in
the winner/status path, and performs a deterministic final semantic gate for
language mismatch, placeholder/internal/instruction output, unsupported
product pricing, and incomplete product facts. The V2 candidate now requires
the explicit current single-business scope key, preserves scope/recipient in
both success and blocked return envelopes, classifies the researched Meta
application-code families, and exposes full provider response headers so
`Retry-After` can be read when a protected test is eventually authorized.
It still makes one Meta attempt and never blindly resends an ambiguous send.

The canary was rebound after the V2 write. A no-side-effect webhook trigger
attempt was intentionally refused by n8n because the canary is inactive; no
activation was performed. Therefore the current evidence remains
`INACTIVE_RUNTIME`, not an execution or provider/customer acceptance claim.

After the readback, a local syntax compile caught an actual JavaScript string
literal defect in the RF1 winner/merge Code node. The inactive node was
replaced with the equivalent field-preserving implementation, then re-read at
RF1 draft `96de294e-799d-4d65-a069-06903c460a42` (version-history entry 709,
version 29). All 15 RF1 Code nodes compile locally, and the workflow again
validates with zero errors/warnings. The canary was rebound once more to this
latest RF1 draft and re-read at version-history entry 710. This correction
invalidated only the superseded inactive candidate/canary readback; no active
production evidence was affected.

The local side-effect-free control suite now passes `173/173` after adding
negative/oversized Retry-After handling, numeric-string elapsed-time support,
direct retry-delay clamping, and known-HTTP-4xx precedence over incidental
network words. These helper tests remain `OFFLINE_FIXTURE` evidence.

No production workflow, published version, Data Table row, credential,
provider, customer, media activation, proactive message, or rollout changed.
