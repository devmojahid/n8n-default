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
| WA-01 Prompt-4 integration candidate | `RF1x7PyBvOOYTB6Z` | `797f75ec-1504-4afd-b10e-6899f91e48e3` | `false` | `null` | 0 errors, 0 warnings |
| SUB-1 Prompt-4 sender candidate | `V2mTqvY6wx57jKMg` | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | `false` | `null` | 0 runtime-profile errors/warnings after terminal-envelope correction; current inactive draft |
| Contract canary | `xwa1fKpl0oqvXOKL` | `a101495c-40e7-49c0-ba9c-c69048a99fc7` | `false` | `null` | 0 runtime-profile errors/warnings; rebound to RF1 `797f75ec…` and V2 `73621ac7…`; current inactive draft |
| SUB-2 inactive media candidate | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | `false` | `null` | 0 errors, 0 warnings |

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
- the candidate was re-read after the retry-node correction at draft version
  `4039e693-e3ee-434e-a840-6294eb139461`, remains inactive and unpublished;
  prior candidate draft `2f5c253f-cd41-43e3-8b9c-825e3fa17032` is the immediate
  candidate rollback point, while original draft `d0fcdb01-92a2-4902-984c-15fb94345d1d`
  remains the broader rollback baseline; read-only n8n history exposes entry
  `714`/version 2 and prior entry `698`/version 1;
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
  `4c75e8e3-615b-4bc9-bcef-774a301952f6`.
- `n8n_validate_workflow` runtime profile passed for inactive SUB-2:
  64 enabled nodes, 96 valid connections, 39 expressions, 0 errors, and 0
  warnings at draft `4039e693-e3ee-434e-a840-6294eb139461`.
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

## Latest inactive-only correction — 2026-08-16 13:40–13:47 UTC

The prior SUB-1/canary pointers in this record are superseded by this
correction wave. Official n8n HTTP Request documentation states that
“Include Response Headers and Status” returns the response body together with
headers and status; the body is therefore not guaranteed to be at the
top-level node item. Source:
[n8n HTTP Request](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest).

- Before: SUB-1 draft `e9b7e99e-817c-4872-9b77-fb87c80a8760`, where
  `🧾 Validate Provider Response` read `messages` only from the top-level
  item despite `📤 Send` requesting the full response envelope.
- After: SUB-1 draft `4c75e8e3-615b-4bc9-bcef-774a301952f6`, where the
  validator safely unwraps direct and nested error bodies, extracts the
  provider message ID/status/code, normalizes `Retry-After`, and emits only
  bounded non-secret response metadata.
- The same correction made both success and terminal failure envelopes safe
  when the optional `🧾 Classify Cosmetic Outcome` node is skipped. Success
  reads the already-executed provider validator; terminal failure reads its
  current input envelope and falls back to `COSMETIC_NOT_RUN`.
- The inactive canary was rebound from SUB-1 `e9b7e99e…` to
  `4c75e8e3-615b-4bc9-bcef-774a301952f6`; its current draft is
  `940afe8a-44b3-445c-9e95-2429a3c6cf17` and it remains inactive/unpublished.
- Isolated synthetic checks compiled the corrected Code node and exercised
  full-response success (`body.messages[0].id`), malformed success, and
  HTTP 429/error-body responses with `Retry-After`; no provider, customer,
  Data Table, or workflow execution side effect occurred.
- The correction invalidates only the superseded inactive SUB-1/canary
  structural readback. Active production evidence remains inherited because
  no active graph, published version, credential, or provider path changed.
- Candidate-only rollback is SUB-1 draft
  `e9b7e99e-817c-4872-9b77-fb87c80a8760`; canary draft
  `b51b53ca-281b-46ed-909a-c91331d4e91d`. No rollback was needed.

At that intermediate 13:47 checkpoint, the canary emitted the then-current
WA-01 candidate version `96de294e-799d-4d65-a069-06903c460a42` and SUB-1
candidate version `4c75e8e3-615b-4bc9-bcef-774a301952f6` as its binding. Its
Code node was re-read, syntax-checked, and validated with zero
errors/warnings. The webhook trigger remained correctly refused while
inactive; no execution was created. The later 14:12 semantic/canary
correction below supersedes that binding.

A read-only `wa_config_cache` key inventory found no temporary
`__p4_emergency_kill_switch` row and zero rows for
`__p4_breaker_meta_send_business:current`; values were suppressed. No temporary
rollout, breaker fault, retry fixture, credential, or customer state was
created by this continuation.

## Latest inactive semantic/canary correction — 2026-08-16 14:12 UTC

The inactive RF1 semantic gate was re-read against the current gap audit. Its
previous language assertion only failed for Bangla input and its unsupported
price check focused on currency-marked values. The candidate-only correction
adds deterministic Latin-script mismatch handling for English responses,
preserves mixed-language handling, blocks unsupported bare numeric price/stock
claims, and selects the language-appropriate safe fallback.

RF1 current draft: `797f75ec-1504-4afd-b10e-6899f91e48e3` (history entry
715/version 30), inactive/unpublished; 89 enabled nodes, 105 valid
connections, 241 expressions, 0 validation errors/warnings. Synthetic
execution covered unknown numeric price, English→Bangla mismatch,
Bangla→English mismatch, and mixed-language cases. No provider, customer,
Data Table, or workflow execution side effect occurred.

The inactive canary was rebound from `940afe8a-44b3-445c-9e95-2429a3c6cf17`
to `0a235767-91ad-482c-b237-a5a234d649b5` (history entry 716/version 11).
It now accepts canonical `business_scope_key` with a safe backward-compatible
`business_scope` fallback and binds RF1 `797f75ec…` plus SUB-1 `4c75e8e3…`.
Valid and missing-field synthetic runs proved the canary envelope and its
false side-effect fields. Both workflows remain inactive/unpublished. The
previous RF1 `96de294e…` and canary `940afe8a…` are immediate candidate
rollback points; production versions are unchanged.

## Latest inactive media retry correction — 2026-08-16 14:06 UTC

Read-only inspection found that `🔗 Resolve Media URL Retry` had an empty HTTP
Request `options` object while the primary media URL resolver already carried
the intended limits. Using the current `n8n-local` HTTP Request schema, the
retry node was updated only in inactive SUB-2 workflow
`6Ge4MJ3DgB9xKEYo` with a 5-second timeout, a three-hop redirect cap, and
`sendCredentialsOnCrossOriginRedirect=false`.

The new draft is
`4039e693-e3ee-434e-a840-6294eb139461` (history entry 714/version 2),
unpublished and inactive. The workflow re-read has 64 enabled nodes, 96 valid
connections, 39 expressions, and 0 validation errors/warnings. This
invalidates only the prior inactive media retry-node readback; the previous
candidate draft `2f5c253f-cd41-43e3-8b9c-825e3fa17032` remains the immediate
candidate rollback point. Media was not activated and no provider/customer
request was made.

## Final read-only acceptance-continuation readback — 2026-08-16 14:23 UTC

Fresh `n8n-local` reads after the final candidate corrections confirm health
`ok` for `https://vibeacademy.cloud`, 21 workflows, 8 active, 13 inactive,
and 0 archived. The approved active production/support versions are unchanged
(WA-01 `f63d7e34…`, SUB-1 `60c0bc9d…`, WA-03 `68bc2079…`, WA-04 `7c69bebf…`,
WA-05 `18a9d1d4…`, and async support `1ff4350a…`). The final RF1/V2/canary/SUB-2
drafts remain inactive and unpublished at `797f75ec…`, `4c75e8e3…`,
`0a235767…`, and `4039e693…`; all four validate with zero errors/warnings and
have zero execution and evaluation runs. The instance audit found 0 critical,
5 high, 14 medium, and 1 low findings; built-in audit and credential reads
remain HTTP 403. Eleven Data Tables were listed read-only and no row/table was
mutated. This remains `INACTIVE_RUNTIME` evidence, not provider/customer or
production acceptance. The final candidate/state/checker reconciliation is in
local commit `358e64e`; no push was performed.

## Fresh read-only re-audit — 2026-08-16 14:38 UTC

No runtime write occurred after the recorded candidate versions. Fresh
`n8n-local` health and inventory remain `ok`, 21 workflows total, 8 active,
13 inactive, and 0 archived. RF1, V2, the canary, and SUB-2 remain inactive
and unpublished; all four validate with zero errors/warnings and have zero
executions and evaluation runs. The audit remains 0 critical, 5 high, 14
medium, and 1 low; 11 Data Tables were listed read-only and no `__p4_`
temporary rows were found. P4-ACT-001 is still `READY_FOR_USER`, so this is
still staging evidence rather than production acceptance.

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

The repository-side checker was also exercised in `--manifest-only` mode. It
previously crashed on missing `export_file` values; the scoped checker fix now
fails closed with structured errors for the pre-existing GUK5cNasnlD1OUpS
classification/published mismatch and missing export paths on
GUK5cNasnlD1OUpS, V2mTqvY6wx57jKMg, and 0Nzkbi3rTdU4Tr6W. This improves
diagnostic behavior but does not make the manifest pass and does not alter any
workflow or production release pointer.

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

The final current inactive drafts are RF1 `797f75ec-1504-4afd-b10e-6899f91e48e3`,
SUB-1 `4c75e8e3-615b-4bc9-bcef-774a301952f6`, and canary
`0a235767-91ad-482c-b237-a5a234d649b5`; none has a published version. The
immediate candidate rollback points are RF1 `96de294e-799d-4d65-a069-06903c460a42`,
SUB-1 `e9b7e99e-817c-4872-9b77-fb87c80a8760`, canary
`940afe8a-44b3-445c-9e95-2429a3c6cf17`, and SUB-2
`2f5c253f-cd41-43e3-8b9c-825e3fa17032`; earlier drafts remain in n8n version
history. SUB-2's original draft `d0fcdb01-92a2-4902-984c-15fb94345d1d`
remains the broader rollback baseline for its inactive-only timeout/redirect
change; read-only n8n history also exposes entry `698`/version 1 for the prior
inactive snapshot.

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

## Fresh strict-profile audit and bounded inactive correction — 2026-08-16

The runtime validation profile still passes RF1, V2, the canary, and SUB-2
with zero errors and zero warnings. Strict validation reports one error on the
dynamic Wait `amount` expression in RF1 and one in V2 because the schema type
is numeric while the configured value is an n8n expression string. Current n8n
expression guidance supports dynamic node parameters, and the runtime profile
accepts these values. The dynamic debounce/pacing expressions are therefore
preserved; no constant-value workaround is being promoted.

Read-only review also found that the inactive V2 provider classifier could
classify an HTTP 5xx response containing a timeout/network marker as merely
retryable. That can obscure an ambiguous Meta send and incorrectly feed the
breaker. Before the inactive-only correction, the evidence invalidation map is:

- `INVALIDATED_RETEST_REQUIRED`: V2 P1-11/P1-12 provider classification,
  terminal disposition, breaker projection, and the version-bound canary;
- `UNCHANGED_AND_INHERITED`: all active production and Prompt-3 evidence;
- `NOT_APPLICABLE`: provider/customer acceptance and production rollout while
  P4-ACT-001 remains unapproved.

The correction is limited to marker precedence in the inactive V2 Code node:
timeout/network markers remain `AMBIGUOUS_SEND_OUTCOME` even when the numeric
HTTP status is 5xx. No automatic resend, Data Table mutation, provider call,
activation, or customer side effect is authorized by this correction.

## Latest inactive-only kill-switch correction — 2026-08-16 15:02–15:03 UTC

The previously identified fail-open case was corrected only in the inactive
SUB-1 candidate. The final veto now treats an absent
`__p4_emergency_kill_switch` row as the safe normal state, accepts only one
explicit boolean/string `true` or `false` row, and fails closed with a typed
`EMERGENCY_KILL_SWITCH_MALFORMED` reason for malformed or duplicate rows.
Data Table read failure remains a fail-closed
`EMERGENCY_KILL_SWITCH_READ_FAILED` result. The final veto still re-reads live
policy state so opt-out and human ownership remain stronger than the feature
path.

The pre-write evidence invalidation map was:

- `INVALIDATED_RETEST_REQUIRED`: V2 P1-20 final-veto behavior and its
  version-bound canary binding;
- `UNCHANGED_AND_INHERITED`: active production, Prompt-3, HMAC, product,
  opt-out, handoff, status, and async evidence because no active graph changed;
- `NOT_APPLICABLE`: production rollout, live kill-switch acceptance, and
  provider/customer evidence while P4-ACT-001 remains unapproved.

Post-write evidence:

- V2 `V2mTqvY6wx57jKMg` current draft is
  `35f9c9d2-9b33-4112-aa2e-e9ff9f8ff9ee`, version-history entry 720/version
  25, unpublished and inactive. Runtime validation reports 29 enabled nodes,
  31 valid connections, 80 expressions, 0 errors, and 0 warnings.
- The exact V2 Code node was read back and syntax-compiled. In-memory node
  fixtures passed for absent row (allow), single false (allow), single true
  (block), malformed value (block), duplicate rows (block), read failure
  (block), opt-out (block), and handoff (block). No Data Table row was
  written.
- Canary `xwa1fKpl0oqvXOKL` is now bound to RF1
  `797f75ec-1504-4afd-b10e-6899f91e48e3` and V2
  `35f9c9d2-9b33-4112-aa2e-e9ff9f8ff9ee`. Its current draft is
  `a26c9f7b-4326-498f-97c8-fc94b6779f22`, version-history entry 721/version
  13, unpublished and inactive. Runtime and strict validation report 0
  errors; strict has only the existing three non-blocking webhook/code
  warnings.
- V2 strict validation still reports the known dynamic `Wait.amount` schema
  type mismatch. Runtime validation accepts the n8n expression and the
  configured pacing behavior was preserved; no constant timing workaround was
  introduced.

Candidate rollback points are V2 draft
`dda987bb-b946-46ff-8844-8fc46086c551` and canary draft
`f1a3585e-1b93-42eb-a875-1d60fb17a9a5`. No production workflow, published
version, provider call, customer message, credential, Data Table row,
activation, rollout, or media/proactive behavior changed.

The inactive-only correction and durable evidence/state reconciliation are
committed locally in `174aef9`.

## P1-12 provider-scope challenge — 2026-08-16

An independent read-only challenge confirmed that the inactive Meta breaker
seam is bounded staging evidence, not a strong distributed breaker guarantee.
Its HALF_OPEN allowance is best-effort because the existing Data Table state
does not prove an atomic compare-and-set claim; concurrent probes, restart
durability, and real provider fault injection remain unproven.

No independently bounded breaker surrounds the current OpenAI LangChain model
subnodes. Adding one would require restructuring the AI-agent call boundary,
not a safe local node toggle. Google Sheets is either config synchronization
with existing last-known-good behavior or a noncritical asynchronous
projection kept off the customer hot path; no Sheets breaker was added without
a separate approved boundary/failure contract. Gemini and media remain
inactive/deferred.

Therefore the honest evidence label remains `IMPLEMENTED_STAGING` /
`INACTIVE_RUNTIME` for the current Meta seam only. Stronger OpenAI, Sheets,
distributed, restart, and all-provider breaker claims are current-pilot
limitations, not production acceptance.

## Superseded pending inactive kill-switch hardening — 2026-08-16

The current V2 final-veto readback shows that a present but malformed
`__p4_emergency_kill_switch` value is treated as false. Before the next
inactive-only correction, the evidence map is:

- `INVALIDATED_RETEST_REQUIRED`: V2 P1-20 final-veto and its version-bound
  canary evidence;
- `UNCHANGED_AND_INHERITED`: all active production, Prompt-3, product, HMAC,
  opt-out, handoff, and status evidence;
- `NOT_APPLICABLE`: production rollout, live kill-switch acceptance, and
  provider/customer evidence while P4-ACT-001 remains unapproved.

The minimum correction is to accept only explicit boolean `true`/`false`
values, fail closed on malformed or duplicate matching rows, preserve the
safe default for an absent row, and emit a typed malformed-state block reason.
No production path, Data Table row, provider call, activation, or customer
side effect is in scope.

## Temporary synthetic canary runtime proof — 2026-08-16 15:29–15:30 UTC

The version-bound canary `xwa1fKpl0oqvXOKL` was temporarily activated for two
synthetic webhook requests and immediately restored to inactive. It used
current candidate fingerprints RF1 `797f75ec-1504-4afd-b10e-6899f91e48e3` and
V2 `35f9c9d2-9b33-4112-aa2e-e9ff9f8ff9ee`.

`P4-CANARY-LIVE-A` passed with `ok: true`, preserving `trace_id`,
`config_version`, `business_scope_key`, and the synthetic recipient key.
`P4-CANARY-LIVE-BAD` returned `ok: false` and rejected `turn:unknown` with
`trace_id:invalid_or_missing`.

Both sanitized responses reported no provider side effect, customer-state
mutation, cap consumption, handoff creation, or production change. The
canary was then re-read with `active: false`, `activeVersionId: null`, and
runtime validation at 0 errors/0 warnings. Its success/error execution-data
retention is intentionally disabled, so no persisted execution ID exists;
the n8n-local HTTP responses are the exact staging evidence.

Evidence level for P1-19 is now `TESTED_STAGING`. This remains synthetic
canary evidence, not provider/customer acceptance or production shadow proof.

## Final re-audit — 2026-08-16 15:49 UTC

- Offline Prompt-4 control suite: `173/173 PASS`.
- n8n-local health and inventory: PASS; 21 workflows, 8 active, 13 inactive,
  0 archived; target `https://vibeacademy.cloud`; installed n8n version
  `UNKNOWN`.
- RF1, V2, the canary, and SUB-2 remained inactive and unpublished. Persisted
  execution lists for all four remained empty.
- State JSON parsing and `git diff --check` passed. The duplicate durable
  `latest_candidate_reaudit` key was removed.
- The strict Wait `amount` warning remains explicitly classified as a
  validator/profile discrepancy. n8n's current node schema and official docs
  support expression-driven parameters; runtime validation accepts the
  dynamic numeric result. The configured debounce/pacing expressions were not
  replaced with constants.
- No temporary Prompt-4 Data Table row, rollout, breaker fixture, retry
  fixture, credential, or customer state was created.

This is a bookkeeping and evidence re-audit only. It does not promote any
candidate or create provider/customer acceptance evidence.

## P1-18 evidence-layer correction — 2026-08-16 15:55 UTC

The durable issue record was corrected from `TESTED_STAGING` to
`INACTIVE_RUNTIME`. The full P1-18 cross-workflow path has not executed in the
candidate; the two-node canary only proves its own synthetic envelope and is
reported separately under P1-19. This correction makes the issue record,
Prompt-4 summary, operator table, and evidence layer consistent. It is bound
to local commit `97daecd`.

## Superseding current draft readback — 2026-08-16 17:59 UTC

Fresh full `n8n-local` reads supersede the earlier inactive-only candidate
versions in this historical evidence record:

| Candidate | Current draft | Published | Active | Current evidence |
|---|---|---|---|---|
| RF1 WA-01 | `797f75ec-1504-4afd-b10e-6899f91e48e3` | `null` | `false` | full snapshot and runtime validation retained |
| V2 SUB-1 | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | `null` | `false` | full snapshot and runtime validation retained |
| P1-19 canary | `a101495c-40e7-49c0-ba9c-c69048a99fc7` | `null` | `false` | full snapshot; previous temporary canary proof is invalidated by rebinding |
| SUB-2 media | `4039e693-e3ee-434e-a840-6294eb139461` | `null` | `false` | full snapshot and inactive hardening readback retained |

The fresh parity artifact is
`tasks/evidence/PROMPT-4-LIVE-PARITY-2026-08-16.json` and the repository
preflight now passes against it. No workflow was activated or published, no
provider/customer call was made, and no Data Table row was changed. The
previous canary runtime response evidence is preserved as historical staging
evidence but is not reused as proof for `a101495c-40e7-49c0-ba9c-c69048a99fc7`.

## Final read-only revalidation — 2026-08-16 18:17 UTC

- Local MCP health endpoint returned `status: ok`, control-plane `2.69.0`,
  target `https://vibeacademy.cloud`; installed n8n server version remains
  `UNKNOWN`.
- Fresh `n8n-local` inventory returned 21 workflows, 8 active, 13 inactive,
  and 0 archived.
- Sequential validation passed for active WA-01 and SUB-1 and for RF1, V2,
  the current canary, and inactive SUB-2; each returned 0 errors and 0
  warnings.
- RF1, V2, the current canary, and SUB-2 each returned zero persisted
  executions. This confirms candidate isolation; it is not a runtime success
  proof.
- Offline control suite remained `173/173 PASS`. Secret-pattern and
  WhatsApp phone-pattern scans passed for Prompt-4 continuation artifacts.
- A separate `n8n_local` health call exceeded the tool's 120-second timeout;
  the local health endpoint and all subsequent narrow reads succeeded. No
  workflow write, activation, publication, provider call, customer message,
  or Data Table mutation occurred.

## Final P4-ACT-001 authorization comparison — 2026-08-16T18:36:27Z

The authorization pasted for this continuation was compared with fresh
`n8n-local` workflow readback before any protected action:

| Candidate | Version named by pasted authorization | Fresh current draft | Match |
|---|---|---|---|
| RF1 WA-01 `RF1x7PyBvOOYTB6Z` | `797f75ec-1504-4afd-b10e-6899f91e48e3` | `797f75ec-1504-4afd-b10e-6899f91e48e3` | Yes |
| V2 SUB-1 `V2mTqvY6wx57jKMg` | `35f9c9d2-9b33-4112-aa2e-e9ff9f8ff9ee` | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | **No** |
| P1-19 canary `xwa1fKpl0oqvXOKL` | `a26c9f7b-4326-498f-97c8-fc94b6779f22` | `a101495c-40e7-49c0-ba9c-c69048a99fc7` | **No** |
| SUB-2 media `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | `4039e693-e3ee-434e-a840-6294eb139461` | Yes |

Because the approval is version-bound, the two mismatches invalidate the
protected authorization. The older V2 `35f9c9d2…` and canary `a26c9f7b…`
records remain historical/superseded evidence and are not reused for current
acceptance. RF1 and SUB-2 matching does not make the complete packet valid.

No production workflow was promoted, no candidate was activated, and no
provider/customer test or status correlation was performed. The sole current
action is a new exact `P4-ACT-001` approval packet for V2
`73621ac7-d1c9-4d24-85b8-1066153fccd7` and canary
`a101495c-40e7-49c0-ba9c-c69048a99fc7`, with the existing RF1/SUB-2 values,
rollback versions, test identity, UTC window, kill-switch procedure, and
evidence requirements re-stated. Until that occurs, this record remains
`INACTIVE_RUNTIME`/`IMPLEMENTED_STAGING` evidence only.

## Fresh final baseline revalidation — 2026-08-16T18:52:34Z

The protected acceptance gate was rechecked in a new read-only pass:

- `n8n-local` health: `ok`; target `https://vibeacademy.cloud`; MCP/control
  plane `2.69.0`; installed n8n server version remains `UNKNOWN`.
- Inventory: `21` workflows, `8` active, `13` inactive, `0` archived.
- Production active/published versions remain WA-01 `f63d7e34…`, SUB-1
  `60c0bc9d…`, WA-03 `68bc2079…`, WA-04 `7c69bebf…`, WA-05 `18a9d1d4…`, and
  async support `1ff4350a…`.
- Current candidates remain inactive with `activeVersionId = null`: RF1
  `797f75ec…`, V2 `73621ac7…`, canary `a101495c…`, and SUB-2 `4039e693…`.
- Runtime validation passed for production WA-01/SUB-1 and all four
  candidates with zero errors and zero invalid connections.
- Candidate execution lists returned zero persisted executions.
- Eleven Data Tables were listed read-only; a `__p4_` search returned zero
  matching rows in every table.
- Protected deployment preflight: `PASS_PROTECTED_PREFLIGHT`.
- Side-effect-free Prompt-4 suite: `173/173 PASS`; no provider/customer side
  effect.
- Fresh audit at `2026-08-16T18:52:25.590Z`: `0` critical, `5` high, `14`
  medium, `1` low; built-in audit still HTTP 403. Existing high-finding
  mapping remains applicable and no high finding is being silently cleared.

The exact authorization comparison remains unchanged and invalid for current
V2 `73621ac7…` and canary `a101495c…`. No production write, activation,
publication, provider request, customer test, or Data Table mutation occurred
in this revalidation.

## Bookkeeping revalidation — 2026-08-16T19:18:42Z

Git history was independently checked for the Prompt-4 commit-list discrepancy.
All 20 omitted SHAs exist on `main`, have Prompt-4 subjects, and modify only
Prompt-4 state, plan, evidence, release-manifest, or scoped control-script
paths. The durable Prompt-4 ledger now contains all 51 verified Prompt-4
commits through `a013776`. This record is bookkeeping evidence only: it does
not upgrade any runtime evidence, authorize promotion, or create
provider/customer acceptance.

## Current runtime readback after bookkeeping — 2026-08-16T19:27:01Z

The final read-only `n8n-local` readback returned health `ok` for
`https://vibeacademy.cloud`, inventory `21` workflows (`8` active, `13`
inactive, `0` archived), and unchanged production/support pointers. RF1
`797f75ec…`, V2 `73621ac7…`, canary `a101495c…`, and SUB-2 `4039e693…` were
read back inactive/unpublished with `activeVersionId = null`; runtime
validation returned `valid=true` for each candidate. The audit generated at
`2026-08-16T19:27:01.340Z` remains `0` critical, `5` high, `14` medium, and
`1` low, with built-in audit HTTP 403. No high finding was auto-fixed.

This readback made no workflow or data mutation and does not change the
invalidated P4-ACT-001 authorization or the absence of provider/customer
acceptance evidence.

## Replacement P4-ACT-001 packet — READY_FOR_USER — 2026-08-16T19:33:05Z

The pasted packet is invalid for the current V2 and canary drafts. The
following replacement packet is prepared for owner confirmation; it is not an
approval record until the owner confirms the exact versions, approved test
identity, and observation window.

| Item | Exact bounded value |
|---|---|
| WA-01 candidate | `RF1x7PyBvOOYTB6Z` draft `797f75ec-1504-4afd-b10e-6899f91e48e3` |
| SUB-1 candidate | `V2mTqvY6wx57jKMg` draft `73621ac7-d1c9-4d24-85b8-1066153fccd7` |
| Contract canary | `xwa1fKpl0oqvXOKL` draft `a101495c-40e7-49c0-ba9c-c69048a99fc7`, side-effect-free and inactive |
| Media candidate | `6Ge4MJ3DgB9xKEYo` draft `4039e693-e3ee-434e-a840-6294eb139461`, explicitly not approved for activation |
| Production rollback | WA-01 `f63d7e34…`; SUB-1 `60c0bc9d…`; support baselines unchanged |
| Test identity | `APPROVED_TEST_IDENTITY` — owner must confirm the existing authorized identity without exposing its phone number |
| Observation window | One owner-confirmed 30-minute UTC window, to be set immediately before any protected write |
| Exposure | Approved test identity only; no broad rollout and no 0%→100% change |
| Kill procedure | Final veto using the existing `__p4_emergency_kill_switch`; restore every temporary value |
| Exclusions | Media activation, proactive messaging, new infrastructure, multi-tenant rollout, and P1-21 |
| Required proof | Candidate/published versions, execution IDs, trace/config/scope/recipient fields, semantic/retry/breaker/kill decisions, provider message ID, status timestamps, final customer result, cleanup, and rollback readiness |

Current packet status is `READY_FOR_USER`, not `VERIFIED`. No production or
provider/customer action was performed while preparing it.

## Owner replacement approval and protected window — 2026-08-16T19:55:55Z

The owner replaced the stale version-mismatched authorization with an exact
approval for RF1 `797f75ec-1504-4afd-b10e-6899f91e48e3`, V2
`73621ac7-d1c9-4d24-85b8-1066153fccd7`, and the no-side-effect canary
`a101495c-40e7-49c0-ba9c-c69048a99fc7`. SUB-2
`4039e693-e3ee-434e-a840-6294eb139461` remains explicitly not approved for
activation or promotion.

Fresh preflight immediately before the protected write verified the exact
candidate/production version pointers, inactive/unpublished candidate state,
target `https://vibeacademy.cloud`, 21-workflow inventory (8 active, 13
inactive), runtime validation with zero errors and warnings, `173/173 PASS`
offline controls, clean artifact/secret scan, protected deployment preflight,
zero candidate executions, and no temporary `__p4_` rows. The accepted
Prompt-3 status/lease/handoff evidence resolves one existing
`APPROVED_TEST_IDENTITY`; no raw phone value is stored here.

`P4_ACCEPTANCE_WINDOW_START = 2026-08-16T19:55:55Z`

`P4_ACCEPTANCE_WINDOW_END = 2026-08-16T20:25:55Z`

The prior authorization is superseded as
`SUPERSEDED_BY_OWNER_P4_ACT_001_CURRENT_VERSION_APPROVAL`. This section
authorizes only the frozen RF1/V2 promotion and bounded acceptance sequence;
media, proactive messaging, broad rollout, new infrastructure, and P1-21
remain excluded.

## Protected acceptance attempt and authorized rollback — 2026-08-16

The replacement P4-ACT-001 authorization matched the frozen RF1, V2, and
canary versions exactly. The one authorized window was recorded as:

`P4_ACCEPTANCE_WINDOW_START = 2026-08-16T19:55:55Z`

`P4_ACCEPTANCE_WINDOW_END = 2026-08-16T20:25:55Z`

The exact RF1 and V2 candidates were activated for the bounded acceptance
attempt. The canary was temporarily activated for its version-bound positive
and negative no-side-effect contract requests and was restored inactive. The
media SUB-2 candidate remained inactive throughout.

The required signed inbound probe used the existing no-persistence P1D HMAC
harness at version `36086f3c-5d95-4af0-8711-64e0d3d47c7e` only to calculate a
raw-body signature for `APPROVED_TEST_IDENTITY`; the harness was restored
inactive immediately. The unsigned probe first produced execution `6715144`
and HTTP `401` at the RF1 signature gate, proving fail-closed behavior without
a sender/provider side effect.

The signed probe produced RF1 execution `6715482`
(`2026-08-16T20:11:49.597Z` to `2026-08-16T20:11:57.801Z`). It exposed a
genuine mandatory defect in the frozen RF1 candidate:

- `🚦 Route Events` carried a non-unknown `trace_id`, `config_version`, and
  business scope.
- `📥 Buffer Insert` returned a replacement Data Table row without the
  required trace/config/scope envelope.
- `🏁 Winner + Merge` retained `config_version` and scope but had no
  `trace_id`.
- No downstream sender, SUB-1 execution, provider message ID, status callback,
  or customer-visible result was produced.

This is a real P1-18 field-continuity failure at the buffer/Data Table/Merge
boundary and is unsafe to promote. The frozen candidate was not repaired under
the current authorization. The authorized rollback was performed in dependency
order: old SUB-1 `60c0bc9d-5e08-444a-b102-1b05abf6f185` was restored first, old
WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` was then restored, and RF1/V2 were
deactivated. Final readback at `2026-08-16T20:16:14.273Z` showed the old
production versions active, RF1/V2 inactive and unpublished, the canary
inactive, SUB-2 inactive, and inventory `21 total / 8 active / 13 inactive / 0
archived`.

The synthetic inbound marker left by the failed candidate path was removed from
the exact `wa_buffer` and `wa_dedupe` rows after dry-run confirmation. A fresh
read-only search across all 11 Data Tables found no remaining marker and no
temporary `__p4_` state. No provider/customer acceptance evidence exists: the
only signed request stopped before sender execution, and HTTP `200` from the
webhook is not delivery proof.

Targeted regressions after rollback passed: raw-byte HMAC `12/12`, product
source contract `9/9`, prompt-injection corpus `18` runtime/offline cases,
single-business isolation `9/9`, consent contract `12/12`, Prompt-3 offline
contract `17/17`, and Prompt-4 control suite `173/173`. These do not repair or
accept the frozen candidate. P4-ACT-001 is therefore exhausted for these
versions and the exact next gate is `NEW_VERSION_APPROVAL_REQUIRED` after a
minimal RF1 trace-continuity correction and fresh version-bound approval.

`PROMPT 4 ACCEPTANCE = NOT_COMPLETE`

`P1-21 EXECUTED = NO`

Durable acceptance-attempt and rollback evidence was committed locally in
`85e4930` (`docs(wa-p4): record blocked acceptance rollback`).

## Bounded candidate stabilization — 2026-08-17

This section supersedes only the inactive candidate pointers for the three
bounded repairs. It does not change the active production baseline and does
not authorize promotion, provider/customer traffic, media activation, or
P1-21.

### P4-REPAIR-A — trace continuity

Execution `6715482` was reconstructed before editing. The ingress/winner
failure was more specific than “Data Table erased the trace”: `📥 Buffer
Insert` returned a replacement row, while the original event envelope in
`content` still carried the trace. `🏁 Winner + Merge` then rejected the
date-bearing trace because its prior validator rejected a seven-or-more-digit
numeric fragment. Config identity and business scope survived; trace output
became empty and the sender was not reached.

The inactive RF1 candidate keeps the existing `wa_buffer` schema and decodes
the serialized envelope. Its new validator rejects phone-like 10–15 digit
runs and explicit phone/recipient labels, rejects `turn:unknown`, and allows
bounded timestamp-like fragments. It requires a valid `trace_id`,
`config_version`, business scope, and recipient before producing the winner
envelope.

Safe runtime evidence used a temporary inactive harness whose final draft
version was `c19b5fd9-f664-4c62-9bd0-354b292a006f`. The harness crossed actual
n8n Data Table Insert → Get → Winner/Merge nodes against `wa_buffer`:

- happy input returned a winner with trace/config/scope/recipient continuity
  and `language_mode=ENGLISH`;
- the `BADTRACE` input produced a workflow error at the repaired trace gate and
  no winner output (`success=false` from the test wrapper), matching the
  candidate’s `P4_TRACE_CONTRACT_INVALID` fail-safe path;
- two exact synthetic rows were dry-run checked, deleted, and verified absent;
- the temporary harness was deactivated and deleted.

This is `VERIFIED_CANDIDATE` evidence only. No RF1 production version changed.

### P4-REPAIR-B — customer language fidelity

The previous candidate relied on a generic same-language prompt and hard-coded
fallbacks. The repaired RF1 candidate now determines a current-turn mode with
explicit current-turn language/switch priority, uses recent mode only for
short neutral input, and applies the mode at quick, AI/product, unknown/fact,
semantic, injection, handoff, and safe-failure customer surfaces. A final
assertion blocks a clear mismatch and selects a bounded same-mode fallback.

The side-effect-free candidate stabilization harness returned **28/28 PASS**.
The language cases cover English, Bangla script, Banglish Latin script,
explicit language switches, mixed content, ambiguous short input with a
tie-breaker, and same-language fallback behavior. The existing Prompt-4
control suite returned **175/175 PASS**. These are offline/candidate tests,
not customer acceptance and not a claim for unsupported languages or media.

### P4-REPAIR-C — handoff surface integrity

The candidate’s prior `📣 Alert Admin` message was technical and could appear
in the same WhatsApp conversation during the approved test because the
approved test identity is also the configured admin destination. Runtime
configuration comparison classifies this as `TEST_IDENTITY_COLLISION`; it is
not sufficient evidence of a production recipient-routing defect. The
technical message surface was nevertheless unsafe and required correction.

The repaired candidate now:

- creates/retains the handoff case before acknowledging the customer;
- sends a concise same-language customer acknowledgement with no internal
  intent/config/trace/debug/provider fields;
- builds a separate redacted operator alert with a pseudonymous case reference,
  safe reason category, language mode, waiting status, timestamp, and current
  supported operator action;
- uses `admin:<business_scope>` as the operator recipient key;
- suppresses the operator alert on the test-identity collision rather than
  sending internal text to the customer identity;
- deduplicates acknowledgement/alert work while an active handoff case exists;
- preserves the existing manual ownership/handoff state machine.

Offline handoff tests in the 28-case stabilization harness pass, including
technical-field exclusion, recipient-key separation, collision suppression,
repeat-handoff dedupe, and English/Bangla/Banglish acknowledgement selection.
The operator destination was not changed and no real alert was sent; therefore
operator-provider delivery remains unproven and must not be claimed.

### Final inactive candidate family

| Candidate | Workflow ID | Exact draft version | Active | Published | Rollback |
|---|---|---|---:|---:|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `8d8da90b-b44a-46d4-b273-ee029509fae6` | no | no | prior inactive RF1 `797f75ec-1504-4afd-b10e-6899f91e48e3`; production `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | no | no | production `60c0bc9d-5e08-444a-b102-1b05abf6f185` |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `7cac3926-576b-49df-a74e-fcbbc143aea6` | no | no | prior canary `a101495c-40e7-49c0-ba9c-c69048a99fc7` |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no | no | inactive media baseline; never promoted |

The canary was temporarily activated only for a no-side-effect synthetic
version-bound check, then restored inactive with `activeVersionId=null`:

- positive: `ok=true`, embedded RF1 `8d8da90b…`, V2 `73621ac7…`, all side-effect
  fields false;
- negative: `ok=false`, `trace_id:invalid_or_missing`;
- canary workflow remained inactive after cleanup.

### Freeze / approval state

Functional editing is complete for this bounded stabilization. The active
production workflows remain on the accepted Prompt-3 rollback baseline; no
provider/customer acceptance evidence exists. The single durable action is
now `P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`. The previous
authorization is superseded by the new RF1 version. Fresh approval must name
the exact RF1/V2/canary/SUB-2 versions above, preserve the approved test
identity placeholder without raw PII, define any protected test window, and
keep media, proactive messaging, broad rollout, new infrastructure, and P1-21
out of scope.

## Final protected acceptance window — 2026-08-17

The current owner authorization supersedes the prior invalidated approval and
matches the frozen repaired family exactly. Fresh preflight resolved the
existing owner-approved test identity without recording its raw number. The
identity currently equals the configured admin destination, so this run records
`TEST_IDENTITY_COLLISION=true` and will verify collision suppression rather
than changing owner configuration.

`P4_FINAL_ACCEPTANCE_WINDOW_START = 2026-08-17T01:17:14Z`

`P4_FINAL_ACCEPTANCE_WINDOW_END = 2026-08-17T01:47:14Z`

Preflight evidence before any production-changing operation:

- target health: PASS for `https://vibeacademy.cloud`; installed n8n version
  remains `UNKNOWN`; MCP/control-plane version `2.69.0` is not treated as the
  installed server version;
- exact inactive/unpublished candidate versions matched the owner packet;
- active production remained on WA-01 `f63d7e34…` and SUB-1 `60c0bc9d…` with
  the recorded support baselines unchanged;
- Prompt-4 controls: `175/175 PASS` (`OFFLINE_FIXTURE`);
- candidate stabilization: `28/28 PASS` (`OFFLINE_FIXTURE`);
- candidate runtime validation: RF1, V2, canary, and SUB-2 valid with no
  blocking errors/warnings;
- protected deployment preflight: `PASS_PROTECTED_PREFLIGHT`;
- secret/PII scan: PASS;
- no temporary `__p4_` rows; media inactive; proactive messaging disabled.

This section records authorization and preflight only. It is not provider,
customer, or production acceptance evidence.

## Final protected acceptance attempt — mandatory failure and rollback — 2026-08-17

The exact owner-authorized candidate family was used without functional edits:

| Candidate | Workflow ID | Exact version | Acceptance result |
|---|---|---|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `8d8da90b-b44a-46d4-b273-ee029509fae6` | failed mandatory live contract gate |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | not reached |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `7cac3926-576b-49df-a74e-fcbbc143aea6` | synthetic positive/negative passed; restored inactive |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | not activated; remains inactive |

The protected window was `2026-08-17T01:17:14Z` through
`2026-08-17T01:47:14Z`. The first and only customer-facing test was the
approved English `Hi` case. RF1 execution `6726623` reached the repaired
buffer/Data Table and Winner/Merge boundary with a valid non-PII `trace_id`,
but stopped at `🧾 Extract & Clean` with `P4_FINAL_CONTRACT_INVALID`.

### Evidence-backed root cause

The first failing boundary was `💾 Acquire Customer Lease`. Its Data Table
write returned a replacement lease row rather than the original turn
envelope. The replacement retained the trace but dropped
`config_version`, `business_scope_key`, `recipient_key`, and the active
configuration snapshot. Downstream `🧠 Build Prompt` then used
`config_version=legacy-unpinned`, an empty product source, and no product
snapshot. The final deterministic contract gate rejected the result. This
is a live cross-workflow/state field-continuity defect in the exact RF1
candidate, not a validation-only warning.

The sender was not reached. There is no accepted V2/SUB-1 execution, provider
message ID, status callback, or customer-visible acceptance result for this
run. The protected customer matrix therefore stopped after this first
mandatory failure; no further real messages or kill-switch tests were sent.

### Rollback and cleanup

The repaired RF1 and V2 candidates were deactivated. The accepted production
baselines were restored and verified active: WA-01
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` and SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`. Support baselines were unchanged.
The canary and HMAC probe were inactive after cleanup; SUB-2 media remained
inactive; proactive messaging remained disabled. The scoped synthetic
dedupe/buffer rows were dry-run checked, deleted, and verified absent. The
temporary test lease was released with a redacted failure reason. The
pre-existing handoff record was preserved unchanged.

Final disposition:

`P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`

`PROMPT 4 EXECUTION = COMPLETE`

`PROMPT 4 ACCEPTANCE = NOT_COMPLETE`

A new RF1 candidate version and a fresh exact owner approval are required.
The failed candidate must not be re-promoted under the current authorization.
