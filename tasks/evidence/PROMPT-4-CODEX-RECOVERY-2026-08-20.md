# Prompt-4 Codex Recovery Evidence — 2026-08-20

This is a sanitized recovery/reconciliation record, not a production acceptance record.

## Run and scope

- Run: `P4-CODEX-RECOVERY-2026-08-20T075424Z`
- Target: `https://vibeacademy.cloud`
- Management route: `n8n-local`
- Scope: Prompt-4 P1-11 through P1-20 only; P1-21 was not executed.
- Agents: Wave 1 and Wave 2 read-only audits used `gpt-5.6-luna`, max reasoning, priority service tier.
- Production/provider/customer state changed: **NO**.

## Starting live condition

Fresh inventory returned 21 workflows: 8 active and 13 inactive. The active WhatsApp text baseline was:

| Workflow | ID | Active version |
|---|---|---|
| WA-01 | `xMlUjN9d6G1YGAuj` | `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` |
| SUB-1 | `UauPWBGKfCHRD2SH` | `60c0bc9d-5e08-444a-b102-1b05abf6f185` |
| WA-03 | `Mpjm0J2RnXZV1azn` | `68bc2079-0702-493c-95c4-476961998fa6` |
| WA-04 | `9nj2rDvOxQkRP0IO` | `7c69bebf-0748-4cd8-8529-122c3eba9c7e` |
| WA-05 | `SFTYrhPr2xQKvFuf` | `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` |

The async projection workflow `GUK5cNasnlD1OUpS` is named inactive but is active at
`1ff4350a-a9c4-4745-a911-12032f368089` and is referenced by the active gateway. No duplicate active
`whatsapp-inbound` webhook owner was found. No recent WA-01, SUB-1, WA-03, RF1, V2, or canary
executions were returned, so current customer health is **not verified**.

Read-only state showed four synthetic-marked unprocessed buffer rows, one expired acquired lease,
one queued handoff with pending alert, 36 status rows, and four alert-event rows. These were not
deleted or altered because their ownership and legal/customer significance cannot be inferred safely.

## Candidate revalidation

- RF1 `RF1x7PyBvOOYTB6Z`: inactive draft `356f315b-90af-4898-b755-70fc604af126`, version counter 42.
- RF1 history entry 854/revision 54 contains the pre-repair snapshot plus three exact patch operations
  changing the three unsafe references to `ctx.context_contract_version`. Applying that immutable
  history representation reproduces the current repaired draft code. The raw snapshot UUID
  `abfbc908-3970-4802-87ee-6225b5e7d59d` is retained as superseded history and was not promoted.
- V2 `V2mTqvY6wx57jKMg`: inactive draft `12c9511d-e8eb-46d2-974b-cf269b190ff7`.
- WA-03 candidate `0Nzkbi3rTdU4Tr6W`: inactive draft `09153e30-73fc-4e6f-8caf-a8858b084bad`.
- SUB-2 `6Ge4MJ3DgB9xKEYo`: inactive draft `4039e693-e3ee-434e-a840-6294eb139461`.
- Canary `xwa1fKpl0oqvXOKL`: one inactive-only binding patch changed the RF1 literal from superseded
  `abfbc…` to current RF1 draft `356f…`. Readback now shows version
  `0c9fdf96-454c-4bf2-802d-fd04895168c8`, history 855/revision 60, inactive and unpublished, bound
  to RF1 `356f…`, V2 `12c…`, and WA-03 `091…`.

The canary correction is a candidate-family change. Therefore prior P4-ACT-001 approval is invalidated;
no promotion or acceptance attempt was made.

## Verification

- RF1, V2, WA-03 candidate, canary, SUB-2, and active baseline validation: valid, zero reported issues.
- Prompt-4 controls: `176/176 PASS` — E1 offline fixture.
- Candidate stabilization: `31/31 PASS` — E1 offline fixture.
- Context continuity: `21/21 PASS` — E1 offline fixture.
- Context-contract runtime fixture: `4/4 PASS` — E1 offline fixture.
- Systemic trace/provider/error contract: `31/31 PASS` — E1 offline fixture.
- Acceptance preflight: failed closed with `CUSTOMER_TEST_IDENTITY_MISSING`.
- No E2 inactive runtime, E3 current production execution, E4 provider-correlated, or E5 customer-accepted evidence was created in this run.

## Current Prompt-4 dispositions

| Issue | Current disposition | Evidence | Limitation |
|---|---|---|---|
| P1-11 | Candidate-only retry/ambiguity controls | E1 | Active sender and provider reconciliation are not current-release proven; no durable replayable DLQ or exactly-once claim. |
| P1-12 | Text dependency breaker candidate only; media deferred | E1 | No current production breaker proof; media/Gemini remain inactive. |
| P1-13 | Candidate semantic assertions | E1 | No customer-visible acceptance of language/product/fallback behavior. |
| P1-14 | Candidate trust-boundary/injection controls | E1 | No current inactive-runtime or production adversarial execution. |
| P1-15 | Inactive media hardening; current release deferred | E0/E1 | No media activation, malware service, decoder isolation, or media acceptance claim. |
| P1-16 | Application cleanup foundation; legal/host retention deferred | E1 | No legal retention period or host/provider execution-log deletion proof. |
| P1-17 | Defensive single-business scope only | E1 | No unrestricted multi-tenant architecture or cross-business production proof. |
| P1-18 | Candidate canonical context contract | E1 | No current RF1→V2/status/error production correlation; status table lacks explicit trace/config columns. |
| P1-19 | Rebound inactive synthetic canary | E0/E1 | Canary remains inactive; no E2 execution, provider shadow, or customer canary. |
| P1-20 | Candidate final veto/kill controls | E1 | No approved percentage rollout or live kill-switch proof. |

## Blockers and required owner actions

1. `HUMAN_ACTION_REQUIRED_NON_OPERATOR_TEST_IDENTITY`: provide a separate test WhatsApp identity,
   distinct from the configured admin/operator destination. Supply it only through the approved secure
   environment mechanism; do not put the raw number in Git, Markdown, screenshots, or chat.
2. Provide fresh exact approval for the changed candidate family: RF1 current draft `356f…` plus
   immutable history representation 854, V2 `12c…`, WA-03 `091…`, canary `0c9f…`; keep SUB-2
   `4039…` inactive; retain the active rollback family listed above.
3. Before any protected promotion, persist one exact 30-minute UTC acceptance window and run the
   Boolean-only preflight. Then perform one signed smoke and inspect execution, provider message ID,
   status callbacks, and customer result. Stop at the first mandatory failure.

Final state for this record: `PROMPT_4_NEW_VERSION_APPROVAL_REQUIRED`. Production remains on the
verified rollback baseline; media and proactive messaging remain outside scope; P1-21 was not started.

## Wave-A current Aug-20 baseline addendum — 2026-08-20T09:40:50Z

This addendum supersedes the earlier “no recent execution” observation in this same recovery
record. It is a sanitized baseline correlation, not Prompt-4 candidate acceptance evidence.

- `LIVE_BASELINE_TRANSPORT=ALIVE`.
- `LIVE_BASELINE_BEHAVIOR=FAILING_PROMPT4_REGRESSIONS` on the legacy active family.
- WA-01 inbound executions in the search window: `6908793`, `6908818`, `6908833`, `6908864`,
  `6908884`, `6908903`, `6908927`, `6908950`, `6908973`.
- SUB-1 provider-send executions observed for the same sequence included `6908800`, `6908824`,
  `6908842`, `6908873`, `6908892`, `6908910`, `6908932`, `6908956`, `6908981`, `6908849`,
  `6908940`, and `6908985`.
- Async projection executions were observed; no WA-03 production/candidate execution was found in
  the inspected window. Status callbacks included sent/read records and no observed failed status.
- All nine observed inbound sender identities matched the configured admin/operator identity. The
  screenshot-visible internal handoff metadata is therefore classified as
  `ADMIN_OPERATOR_COLLISION`, not accepted as a distinct-customer telemetry test. The owner/admin
  guard was not weakened.
- Legacy baseline language findings: clear English identity/product/return-policy turns produced
  mixed or Bangla-script output; the Banglish Latin turn produced mixed/Bangla-script output; the
  English handoff turn produced Bangla-script acknowledgement. These are real baseline regressions
  and are not candidate acceptance evidence.
- The authoritative active product cache contains `Sample T-Shirt (Red)` and does not contain
  Havit H2002D Gaming Headset. Havit behavior must remain unknown/unconfirmed without invention.
- Provider acceptance/status evidence exists for the legacy sender path, but the accepted operator
  identity makes it ineligible for current customer matrix evidence. Direct trace-to-status joins
  remain limited because the status table does not expose an internal trace field.

## Current Wave-A disposition

- Exact user-approved candidate family remains unchanged and inactive:
  RF1 `356f315b…`, V2 `12c9511d…`, WA-03 `09153e30…`, canary `0c9fdf96…`; SUB-2 `4039e693…`
  remains inactive.
- Fresh owner approval is valid for that exact family, but the protected acceptance gate is
  `BLOCKED_EXTERNAL` until a distinct non-operator customer identity is configured through the
  approved secure runtime mechanism.
- No production activation, workflow/table mutation, provider send, acceptance window, destructive
  cleanup, or P1-21 execution occurred in this wave.

## B3 release/security challenge addendum — 2026-08-20T09:47:35Z

This is a read-only release/security challenge. It does not authorize or perform
activation, deactivation, promotion, credential, table, or state mutation.

- Exact active production readback still matches the verified rollback family.
- RF1 current draft `356f315b…` remains inactive; history 854/revision 54 is the
  base snapshot plus three scoped patch operations that reconstruct the repaired
  context-contract code. The older raw snapshot identifier is not treated as the
  current repaired draft.
- Canary `0c9fdf96…` remains inactive; history 855/revision 60 binds the current
  RF1/V2/WA-03 family and has no credentials, provider nodes, Data Table writes,
  or external side-effect nodes.
- Active/candidate HMAC and signature routing, opt-out routing, admin/owner
  routing, final ownership veto, and V2 final side-effect veto were structurally
  re-read. No literal secret value was printed.
- No duplicate active WhatsApp gateway or shared sender exists. SUB-2, canary,
  media, and proactive paths remain inactive.
- `release-manifest.json` still contains historical superseded acceptance fields;
  the current recovery overlay is the applicable record until reconciled.
- A pre-existing tracked Bearer credential pattern was detected at
  `opencode.json:31`; the value was not printed or changed. This requires a
  separate secure owner decision and is not silently rotated in Prompt 4.
- Protected promotion is not allowed: `CUSTOMER_TEST_WA_ID` and the required
  durable acceptance window are absent, and the Aug-20 sender is the configured
  admin/operator identity.
- Final read-only table counts: `wa_buffer` 13 rows (4 synthetic Prompt-4 rows,
  4 unprocessed), one expired lease, one queued handoff, and 49 status rows.
  No cleanup was performed because identity ownership is not safe to infer.

`B3_DISPOSITION=BLOCKED_EXTERNAL_OPERATOR_IDENTITY`
`P1_21_EXECUTED=NO`

## Final inactive repair freeze and approval invalidation — 2026-08-20T10:26:31Z

This is the current superseding continuation for the inactive candidate family. Historical evidence
above remains unchanged. No candidate was activated or published, and no provider/customer side
effect occurred.

### Exact current inactive readback

| Component | Workflow | Current version | History/revision | Active | Binding/notes |
|---|---|---|---:|---:|---|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `3b549fa3-5003-41d8-ab33-ea8cf3122edb` | 858 / 56 | no | Context-contract guards, semantic product safety, and status mapping candidate |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `0eacfedb-9a74-475c-b4af-d8eb392c77fb` | 862 / 45 | no | Opaque provider-ID validation and outbound context mapping candidate |
| WA-03 support | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` | current readback | no | Unchanged candidate |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `b84bfe9d-44f8-4fd6-b115-97a10d5439d9` | 863 / 63 | no | Bound to RF1 `3b549fa3…`, V2 `0eacfedb…`, WA-03 `09153e30…` |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | current readback | no | Must remain inactive |

The previously approved RF1 `356f315b…`/history 854, V2 `12c9511d…`, and canary `0c9fdf96…`/
history 855 are preserved historical pointers, but are superseded for this run because functional
candidate content changed.

### Inactive-only changes verified

- Created `wa_provider_context_p4` (`XrndhSPHLnpj98EJ`) with zero rows for durable opaque
  provider-message-ID to outbound-turn context mapping.
- V2 writes the exact provider ID and canonical turn context after provider acceptance.
- V2 validates provider IDs as bounded opaque strings and rejects empty, oversized, non-string, and
  actual control-character values. The over-escaped control-character regex found during final
  readback was corrected before freeze.
- RF1 status reconciliation requires exactly one valid mapping, restores the original internal
  trace/config/scope/turn context, rejects unmapped or ambiguous status events, and preserves
  terminal failure/order rules.
- RF1 product-question detection covers the observed unknown headset/earbuds class and retains
  source-authoritative safe fallback without inventing price or stock.
- Canary was rebound after the final V2 change and remains inactive.

### Verification

- n8n-local validation: RF1 `91` enabled nodes / `107` valid connections / `266` expressions / `0`
  errors / `0` warnings; V2 `30` enabled nodes / `32` valid connections / `105` expressions / `0`
  errors / `0` warnings; WA-03 `12` valid connections / `28` expressions / `0` errors / `0`
  warnings; canary `1` valid connection / `0` errors / `0` warnings.
- Offline suites: controls `176/176`, stabilization `31/31`, context continuity `21/21`,
  context-contract runtime `4/4`, systemic contract `31/31`, Aug-20 regressions `21/21`.
- Evidence level for these suites is E1 offline fixture. The new Aug-20 test file duplicates the
  relevant deterministic contract logic; it is not direct candidate runtime proof.
- No candidate execution, E3 production candidate proof, E4 candidate/provider correlation, or E5
  candidate customer acceptance exists.
- Production remains on the verified rollback family; the canary, media, proactive paths, and new
  provider-context table remain inactive/empty. Existing test-state rows were preserved because
  identity ownership is not safe to infer.

### Gate result

`P4_ACT_001=READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`

The previous approval is invalidated by functional candidate changes. The next required owner
action is one new exact approval for the versions above plus a securely configured distinct
non-operator customer identity. No raw number is requested or stored here. No acceptance window was
opened, no promotion was attempted, and `P1_21_EXECUTED=NO`.

The n8n-local synthetic webhook runner was also checked against the final canary. Both positive and
negative attempts were refused with `Workflow must be active to trigger via this method`; the
canary was not activated because the functional family requires new exact owner approval. Therefore
the current canary result is structural/readback only, not E2 runtime evidence.
