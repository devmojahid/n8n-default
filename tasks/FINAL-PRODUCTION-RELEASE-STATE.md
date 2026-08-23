# Final Production Release State

Project: WhatsApp AI Automation  
Target: `https://vibeacademy.cloud`  
Updated: 2026-08-22 (Asia/Dhaka)

## Status

- [x] Audit complete
- [x] Backup complete
- [x] Webhook migrated
- [x] Dependencies published
- [x] Golden published
- [ ] Live tests passed
- [x] Rollback verified

`STATUS=LIVE_ACCEPTANCE_PENDING`

## Manual dependency shutdown incident — 2026-08-22

- The owner manually unpublished all workflows except Golden.
- Golden remained the sole active webhook owner, but its called sender, async projection, and error-handler workflows became unavailable.
- Golden executions `7044103` and `7044145` received the signed human requests and prepared the handoff correctly. The customer and operator send calls returned `Workflow is not active and cannot be executed.` because sender `V2mTqvY6wx57jKMg` was unpublished.
- Exact recovery: republish only Golden dependencies `V2mTqvY6wx57jKMg`, `GUK5cNasnlD1OUpS`, and `0Nzkbi3rTdU4Tr6W`; keep every legacy gateway and unrelated workflow unpublished.
- Fresh readback: exactly four workflows are active—the Golden front door plus those three dependencies. Old gateway `xMlUjN9d6G1YGAuj` remains inactive.
- All four workflows validate with zero errors and zero warnings. No credential, Meta setting, webhook URL, Google Sheet, or Data Table row was changed during recovery.
- A fresh post-restoration signed inbound is still required for customer/provider acceptance.

## Production workflow

Name: `WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`  
ID: `2pCu0eK2LPUGQngX`  
Version: `70136b15-813b-4ab5-8a57-dfa714eb42a3`  
Webhook: `/webhook/whatsapp-inbound`  
State: active/published

## Golden workflow

Name: `WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`  
ID: `2pCu0eK2LPUGQngX`  
Draft: `70136b15-813b-4ab5-8a57-dfa714eb42a3`  
Published version: `70136b15-813b-4ab5-8a57-dfa714eb42a3`  
State: active/published

## Webhook ownership

Golden now owns the literal GET/POST path `whatsapp-inbound`. The old gateway `xMlUjN9d6G1YGAuj` is preserved inactive/unpublished as rollback. No webhook path or Meta configuration was changed.

## Dependency state

- Golden sender `V2mTqvY6wx57jKMg @ 9316351a-e4d4-45e3-a3bd-243499f5d8e0`: validated, published
- Golden error handler `0Nzkbi3rTdU4Tr6W @ 09153e30-73fc-4e6f-8caf-a8858b084bad`: validated, published
- Async projection `GUK5cNasnlD1OUpS`: published
- Config sync `9nj2rDvOxQkRP0IO`: published
- Maintenance `SFTYrhPr2xQKvFuf`: published

## Acceptance evidence

The later owner screenshots correlate with Golden executions `7043196` through `7043339`. Greeting and known-product routing produced customer replies. Human-request executions `7043277` and `7043319` exposed a stale-terminal-row defect before the repaired version was published.

Canonical preflight:

- `pass=false`
- `reason=ACCEPTANCE_WINDOW_NOT_SET`
- `window=CLOSED`
- `identity_binding=PENDING_FIRST_SIGNED_INBOUND`
- `operator_destination=PENDING_RUNTIME_READ`
- `customer_operator_collision=PENDING`

Golden production webhook negative-control evidence:

- Execution `7042959`: invalid GET verification token correctly returned `403`.
- Execution `7042967`: invalid POST HMAC correctly returned `401`.

A signed customer inbound reached Golden and proved greeting and known-product transport. The first human-request run failed mandatory acceptance because no acknowledgement or operator alert was sent. The exact cause was an old `wa_handoffs` row with `status=QUEUED` but non-empty `resolved_at`; the workflow incorrectly deduplicated it as active. The Golden draft was repaired while inactive so terminal evidence prevents a legacy active status from suppressing a new handoff. Focused regression is `31/31`, workflow validation is 0 errors/0 warnings, and repaired version `f32e02f6-02dd-42f6-ae39-a2444e594ead` is now active/published. A new signed post-repair `I need human` inbound has not yet arrived, so handoff/provider/lifecycle acceptance remains pending and is not claimed.

## Intermittent silence / lease liveness repair

Execution `7044646` acquired the customer lease and then the duplicate-handoff branch returned zero items from `Restore Handoff Context`. That bypassed `Release Customer Lease`. Executions `7044715` and `7044750` subsequently observed `LEASE_BUSY` and ended through the lease DLQ without a customer response. The active Golden workflow now emits a localized existing-case acknowledgement while suppressing only the duplicate operator alert, so the normal terminal path reaches lease release. Active version `413af4eb-11bd-4dd2-a341-5369849595fd` passed runtime-profile validation with 0 errors, 0 warnings, and 0 invalid connections; focused regression is `32/32 PASS`. Fresh signed post-fix runtime and provider acceptance are still pending.

Fresh executions `7045405`, `7045437`, `7045478`, and `7045524` prove consecutive turns now reach `state=RELEASED`; their sender executions were provider-accepted and the corresponding status events were correlated through sent/delivered/read. This closes the lease-liveness runtime gap. Execution `7045478` exposed a separate catalog-wide fact defect: the model correctly derived one approved product, but `Extract & Clean` required a single `product_match` and forced handoff. Active version `70136b15-813b-4ab5-8a57-dfa714eb42a3` now derives catalog counts directly from the approved Products snapshot. Validation remains 0 errors/0 warnings/0 invalid connections and focused regression is `33/33 PASS`. Runtime acceptance for the new catalog-count branch is pending.

The stale row remains preserved as evidence; no production Data Table row was edited or deleted.

## Rollback

Verified and unchanged:

- Gateway `xMlUjN9d6G1YGAuj @ f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
- Sender `UauPWBGKfCHRD2SH @ 60c0bc9d-5e08-444a-b102-1b05abf6f185`
- Error handler `Mpjm0J2RnXZV1azn @ 68bc2079-0702-493c-95c4-476961998fa6`

## Exact next gate

Send one fresh signed `I need human` inbound from the authorized test customer. Then verify separate customer acknowledgement and operator-alert provider IDs, delivery status, persisted handoff, claim, resolve, and AI resume. Do not retire rollback workflows before this gate passes.

## Mutation record

- Production workflow changes: Golden dependencies published; old gateway unpublished; Golden published; mandatory handoff failure rolled back; minimum stale-terminal-row repair applied inactive; repaired Golden republished
- Credentials/tokens: unchanged
- Meta settings/webhook URL: unchanged
- Data Tables/Google Sheets/customer state: unchanged
- Git commit: none because cutover did not pass
- Push: no
