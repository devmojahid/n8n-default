# Prompt 4 — P4-REPAIR-D Systemic Context Candidate Evidence

Date: 2026-08-17
Environment: `n8n-local` targeting `https://vibeacademy.cloud`
Evidence scope: candidate-only; no production promotion; no provider/customer
acceptance.

## Failure and root cause

RF1 execution `6726623` failed at `🧾 Extract & Clean` with
`P4_FINAL_CONTRACT_INVALID`. The first required-context loss was the
`💾 Acquire Customer Lease` upsert: the Data Table node returned its persisted
lease row instead of passing the full incoming item. The replacement row did
not contain the configuration snapshot, `config_version`, business scope, or
recipient. The downstream path therefore reached `legacy-unpinned` and
failed closed before V2/provider execution. This is a systemic replacement
item contract failure, distinct from the historical `6715482` Buffer/Winner
loss.

## Required context contract

Required current-turn fields at the RF1 → V2 boundary:

`trace_id`, `config_version`, `config_snapshot_status`,
`config_snapshot_id`, `business_scope_key`, `recipient_key`,
`customer_key`/`wa_id`, `phone_number_id`, `current_turn_id`/`wamid`, and
`language_mode` where customer-visible language is used.

Conditional fields remain optional unless their path requires them:
`inbound_message_id`, language confidence/source, handoff case/ownership,
opt-out state, and policy/semantic disposition. The full configuration object
is not duplicated into every row; its validated immutable identity is carried
by `config_version`, `config_snapshot_status`, and `config_snapshot_id`.
Raw customer content is not copied for correlation.

## Candidate changes

- Added explicit restoration and validation after `💾 Acquire Customer Lease`.
- Added explicit restoration and validation after `📖 Final State Recheck`.
- Persisted snapshot identity, phone/sender identity, turn identity, and
  language metadata in the buffer envelope.
- Hardened `🏁 Winner + Merge`, lease decision, quick match, prompt build,
  extraction, final ownership veto, handoff construction/reload, ingress,
  and admin context paths.
- Carried `turn_context` through RF1 Execute Workflow mappings and declared
  it in V2’s input contract.
- V2 validates the envelope before any provider-capable branch and returns it
  through all terminal dispositions.
- Rebound the canary to the fresh RF1/V2 exact drafts.

## Boundary inventory

RF1 readback examined 30 Data Table boundaries and 43 Code/branch/Execute
Workflow shaping boundaries across quick, AI, product, fallback, handoff,
opt-out, buffered, status, admin, and error paths. V2’s complete 30-node
candidate was read back with its input, preparation, counter, breaker,
kill-switch, policy, provider, and terminal paths. RF1 has no native Merge
node; the Code node `🏁 Winner + Merge` is the explicit merge/reconstruction
boundary.

Boundaries already using authoritative named sources were retained. The
lease and final-state replacement boundaries were repaired; all changed
critical boundaries now either reconstruct from an authoritative source or
fail closed before an external side effect.

## Runtime evidence

### Real inactive n8n replacement harness

Temporary workflow ID: `sImiDoUibixzlsbU`
Temporary Data Table ID: `xGi1ELGrT6AmoAD6`
Both were deleted and verified absent after testing.

Path: Webhook → Code seed → Data Table insert → replacement-row read → Code
restore/assert.

- `2026-08-17T02:16:47Z`: positive case returned `context_survived=true`
  with trace/config/snapshot/scope/recipient/customer/phone/turn fields
  restored from the authoritative named source; no provider, customer-state,
  or handoff side effect.
- `2026-08-17T02:16:56Z`–`02:16:57Z`: missing trace, legacy config, wrong
  scope, wrong recipient, and missing snapshot each failed at the assertion
  node. The harness has no provider-capable node.
- The persisted replacement row contained only lease columns, proving the
  required envelope was not relying on Data Table passthrough.

### Full current-path boundary harness

To exercise the exact replacement operation class from `6726623`, a second
temporary inactive workflow used real n8n Data Table `upsert` nodes for lease,
state, and handoff rows, plus buffer insert/read and Code-based Winner
reconstruction. The final Code node validated the envelope after handoff
reload. Temporary workflow ID was `4PMiZ72psL5cRxO7`; temporary table IDs were
`PpU9YDEfI64Q92BM`, `nmcw5Dob3GG4N7v4`, `QtQB7o66z9r1jIHN`, and
`rWpzgpVlDqdO8HNw`. All were deleted and read back as not found.

- Positive runtime invocation at `2026-08-17T02:31:33Z` returned
  `VALIDATED_FINAL_HANDOFF_RELOAD`, preserved all required fields, and
  reported `provider_side_effect=false`, `customer_state_mutation=false`,
  and `handoff_notification_sent=false`.
- Four full-path negative invocations (missing trace, wrong scope, missing
  snapshot, and wrong recipient) failed before the final side-effect boundary.
  The earlier lease harness additionally covered legacy config and confirmed
  the same fail-closed behavior.
- The full harness validation was clean: 12 nodes, 11 valid connections,
  18 expressions, 0 errors, and 0 warnings.

### Offline and canary checks

- `test-prompt4-controls.mjs`: `175/175 PASS`.
- `prompt4-candidate-stabilization.mjs`: `28/28 PASS`.
- `prompt4-context-continuity.mjs`: `20/20 PASS`.
- `2026-08-17T02:19:57Z`: canary positive `ok=true` with exact RF1
  `b1b76232-b910-49d5-b057-b4522fba53dc` and V2
  `792caef6-f3a9-4391-9442-634a3f13895e`; negative `turn:unknown` returned
  `ok=false`; all side-effect flags were false. Canary was restored inactive.

The canary/harness workflows were configured with success/error execution
data disabled, so no durable execution IDs were retained. The runtime result
payloads and exact timestamps above are the retained sanitized evidence.

## Final frozen family

| Candidate | Workflow ID | Draft version | Active |
|---|---|---|---:|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `b1b76232-b910-49d5-b057-b4522fba53dc` | no |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `792caef6-f3a9-4391-9442-634a3f13895e` | no |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `652d1333-d595-4f32-83b9-09ec259f1c35` | no |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no |

Production remains on the accepted rollback baselines. No release-manifest
promotion is recorded. Fresh exact `P4-ACT-001` approval is required.

## Status

`P4-REPAIR-D = VERIFIED_CANDIDATE`
`PROMPT 4 EXECUTION = COMPLETE`
`PROMPT 4 ACCEPTANCE = NOT_COMPLETE`
`P4-ACT-001 = READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`
`P1-21 EXECUTED = NO`
