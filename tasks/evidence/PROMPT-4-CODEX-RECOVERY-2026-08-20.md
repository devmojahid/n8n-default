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
