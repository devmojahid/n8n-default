# Final Workflow Consolidation Audit

Audit date: 2026-08-22 (Asia/Dhaka)  
Target instance: `https://vibeacademy.cloud`  
Scope: WhatsApp AI Customer Automation only  
Change posture: read-only live audit completed before candidate creation

## Current state

- Total workflows: **21**
- Published/active: **8**
- Inactive/unpublished: **13**
- Archived: **0**
- WhatsApp production-core workflows currently published: **6**
- Unrelated published workflows preserved out of scope: **2** (`Messenger AI Concierge`; `STEP 1 — Meta Webhook Verify`)
- Data Tables: **12**
- Credential cards visible in the owner-provided UI: **7**
- Credential listing through the public API: **not supported (403)**; sanitized references were inspected through workflow exports instead.

## Authoritative production family

| Role | Workflow | ID | Published version | State |
|---|---|---|---|---|
| WhatsApp webhook/gateway/brain | WA-01 · WhatsApp Gateway + Brain — v1.1.0 (Phase 2) | `xMlUjN9d6G1YGAuj` | `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` | published |
| Pacing/provider sender | WA: Send message (paced) — SUB-1 v1.0.0 | `UauPWBGKfCHRD2SH` | `60c0bc9d-5e08-444a-b102-1b05abf6f185` | published |
| Error workflow | WA-03 · Error Handler — v1.0.0 | `Mpjm0J2RnXZV1azn` | `68bc2079-0702-493c-95c4-476961998fa6` | published |
| Configuration sync | WA-04 · Config Sync (Sheets → Cache) — v1.0.0 | `9nj2rDvOxQkRP0IO` | `7c69bebf-0748-4cd8-8529-122c3eba9c7e` | published |
| Maintenance | WA-05 · Maintenance (Table Cleanup) — v1.0.0 | `SFTYrhPr2xQKvFuf` | `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` | published |
| Async Sheets projection | WA: Async Conversations Sheets Projection — Prompt 3 Candidate (INACTIVE) | `GUK5cNasnlD1OUpS` | `1ff4350a-a9c4-4745-a911-12032f368089` | published despite stale name |

The production gateway calls the published sender and async projection, and assigns the published WA-03 workflow as its error workflow.

## Latest inactive candidate family

| Role | Workflow | ID | Draft version | State |
|---|---|---|---|---|
| Gateway/handoff repair | WA-01 · WhatsApp Gateway + Brain — v1.1.2 (Handoff Queue + Self-Alert Guard, INACTIVE) | `RF1x7PyBvOOYTB6Z` | `e403261e-6758-4a25-9cdd-0ece4496d363` | inactive |
| Sender repair | WA: Send message (paced) — SUB-1 Prompt 3 Candidate (INACTIVE) | `V2mTqvY6wx57jKMg` | `9316351a-e4d4-45e3-a3bd-243499f5d8e0` | inactive |
| Error-handler candidate | WA-03 · Error Handler — Prompt 3 Alert Candidate (INACTIVE) | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` | inactive |
| Contract canary | WA · Prompt 4 Contract Canary (INACTIVE) | `xwa1fKpl0oqvXOKL` | `5c9cefc1-fd0b-4d44-b62c-f18ed47cde34` | inactive |

All four validate with zero structural errors/warnings in the current recorded evidence. The latest gateway and sender drafts were also freshly validated by ID with zero errors, zero warnings, and zero invalid connections.

## Complete inventory

| ID | Workflow | Published | Nodes | Classification |
|---|---|---:|---:|---|
| `0Nzkbi3rTdU4Tr6W` | WA-03 · Error Handler — Prompt 3 Alert Candidate (INACTIVE) | no | 14 | latest candidate dependency |
| `1F4PliSUWox7oY99` | TEST-P1G · Error Handler Isolated Fault (INACTIVE) | no | 2 | test/evidence |
| `6Ge4MJ3DgB9xKEYo` | SUB-2 · WA: Understand Media — v1.2.0 (Phase 3, INACTIVE) | no | 65 | inactive media candidate |
| `6P4XzmzQNgRkcE9H` | TEST-P1K · Products Source Contract (INACTIVE) | no | 5 | test/evidence |
| `9nj2rDvOxQkRP0IO` | WA-04 · Config Sync (Sheets → Cache) — v1.0.0 | yes | 16 | production dependency |
| `c4ln9FOjjUP30MsP` | WA-01 · WhatsApp Gateway + Brain — v1.2.0 (Phase 3, INACTIVE) | no | 90 | historical media candidate |
| `G7nZckgyM88Y468I` | Messenger AI Concierge — v1.0.0 (P5 Full) | yes | 61 | unrelated; preserve |
| `GRGbbZQ8BNJbZqgt` | TEST-03 · Phase 3 Media Providers (INACTIVE) | no | 16 | test/evidence |
| `GUK5cNasnlD1OUpS` | WA: Async Conversations Sheets Projection — Prompt 3 Candidate (INACTIVE) | yes | 4 | production dependency; stale name |
| `Mpjm0J2RnXZV1azn` | WA-03 · Error Handler — v1.0.0 | yes | 14 | production dependency |
| `N3Yfiqgo6ZvjpS3A` | STEP 1 — Meta Webhook Verify (start here) | yes | 6 | unrelated/legacy Meta surface; preserve |
| `PKOZSMwI261FMAlj` | TEST-P1D · Raw-byte HMAC probe (INACTIVE) | no | 3 | test/evidence |
| `RF1x7PyBvOOYTB6Z` | WA-01 · WhatsApp Gateway + Brain — v1.1.2 (Handoff Queue + Self-Alert Guard, INACTIVE) | no | 97 | latest candidate source |
| `SFTYrhPr2xQKvFuf` | WA-05 · Maintenance (Table Cleanup) — v1.0.0 | yes | 5 | production dependency |
| `sVFcX9bcvO7x2qRo` | Messenger AI Auto-Reply (INACTIVE) | no | 9 | unrelated; preserve |
| `UauPWBGKfCHRD2SH` | WA: Send message (paced) — SUB-1 v1.0.0 | yes | 19 | production dependency |
| `Up6ArQI8ZdUPB2UO` | TEST-P1D · Raw-byte HMAC gate (INACTIVE) | no | 5 | test/evidence |
| `V2mTqvY6wx57jKMg` | WA: Send message (paced) — SUB-1 Prompt 3 Candidate (INACTIVE) | no | 31 | latest candidate dependency |
| `xMlUjN9d6G1YGAuj` | WA-01 · WhatsApp Gateway + Brain — v1.1.0 (Phase 2) | yes | 94 | production front door |
| `xwa1fKpl0oqvXOKL` | WA · Prompt 4 Contract Canary (INACTIVE) | no | 2 | test/evidence |
| `zmfxTteR1sTrjvvX` | WA-04 · Config Sync + Products — v1.2.0 (Phase 3, INACTIVE) | no | 16 | historical candidate |

## Dependencies

```text
Published front door xMlUjN9d6G1YGAuj
├── sender UauPWBGKfCHRD2SH
├── async projection GUK5cNasnlD1OUpS
└── error workflow Mpjm0J2RnXZV1azn

Latest inactive front door RF1x7PyBvOOYTB6Z
├── candidate sender V2mTqvY6wx57jKMg
├── async projection GUK5cNasnlD1OUpS
└── candidate error workflow 0Nzkbi3rTdU4Tr6W

Independent production schedules
├── config sync 9nj2rDvOxQkRP0IO (every minute)
└── maintenance SFTYrhPr2xQKvFuf (hourly)
```

Production sub-workflow calls require the called database workflows to have published versions. Therefore the golden front door cannot operate with every dependency unpublished. This is a platform constraint, not a naming preference.

## Credentials and external stores

Sanitized credential references in the WhatsApp families:

- `crypto`: WhatsApp App Secret
- `httpHeaderAuth`: WhatsApp Token
- `openAiApi`: OpenAI account 156
- `googleSheetsOAuth2Api`: Google Sheets account
- `googlePalmApi`: Google Gemini Phase 3 (inactive media only)

No credential values were read, copied, rotated, or changed.

Data Tables discovered: `wa_config_cache`, `wa_errors`, `wa_buffer`, `wa_dedupe`, `wa_message_status`, `wa_customer_leases_p3`, `wa_state`, `wa_handoffs`, `wa_provider_context_p4`, `wa_alert_events_p3`, `wa_admin_audit_p3`, and `wa_admin_confirmations_p3`.

Google Sheets usage remains through the existing Google Sheets credential and cached sheet/config contracts. Observed tabs include Config-related numeric sheet IDs, Products, Leads, Conversations_Log, and dynamic async projection tabs. No document ID, tab, or mapping was changed.

## Execution evidence

- Published gateway recent executions `6997374`–`6997400`: n8n status `success`; business acceptance must be evaluated separately.
- Published sender recent integrated executions include `6997397`; async projection includes `6997396`.
- Config sync continues every minute; recent executions through `7003146` were successful.
- Maintenance recent hourly execution `7002254` was successful.
- Latest inactive candidate history includes gateway `6989843`/`6989878`, sender `6989850`/`6989888`, and candidate error execution `6983458`.
- Those candidate executions are not acceptance proof: the canonical recovery ledger records a no-reply failure caused by stale handoff state, rollback, subsequent inactive repair, and no final live operator/provider acceptance.

## Validation and precheck

- n8n-local health/API management: PASS
- Workflow read/export: PASS
- Workflow validation: PASS
- Data Table inventory: PASS
- Execution read: PASS
- Credential-reference inspection through workflow exports: PASS
- Credential list endpoint: NOT SUPPORTED (`403 Forbidden`)
- Existing source workflows remain unchanged: PASS
- Pre-change sanitized exports: `tasks/backups/final-workflow-before-change/`

## Consolidation decision

The safe target is one **operational front door/control canvas**, not one physically self-contained workflow. Copying every sender, error, schedule, and media branch into a monolith would duplicate proven logic, destroy independent failure boundaries, and contradict the requirement to preserve business logic.

The candidate should be based on RF1 `e403261e-6758-4a25-9cdd-0ece4496d363`, preserve its exact node logic and credential references, keep the production webhook path, and retain static calls to the candidate sender and async projection. It must remain inactive until the existing operator/provider acceptance gate is satisfied.

## Protected cutover gates

1. Publish candidate error handler and candidate sender dependencies first.
2. Confirm the async projection remains published.
3. Run side-effect-free validation/canary and protected offline regressions.
4. Obtain a fresh signed live inbound and complete customer/operator/provider acceptance.
5. Only then unpublish the old gateway and publish the golden gateway on the unchanged webhook path.
6. Keep old sender/error versions published only as rollback dependencies until post-cutover verification is complete.
7. Never rename or archive dependencies merely to make the workflow list look smaller; use folders and clear descriptions after acceptance.

## Current verdict

`AUDIT_COMPLETE=YES`  
`SAFE_TO_CREATE_INACTIVE_GOLDEN_CANDIDATE=YES`  
`SAFE_TO_PUBLISH_OR_CUT_OVER=NO`  
`REASON=LATEST_HANDOFF_FAMILY_HAS_NO_FINAL_LIVE_OPERATOR_PROVIDER_ACCEPTANCE`

## Post-create read-only security scan

After the inactive candidate was created, the custom n8n security scan covered 22 workflows and reported 0 critical, 5 high, 17 medium, and 1 low finding. The built-in n8n audit endpoint itself returned `403`, so only the custom scan is usable evidence.

The golden candidate inherited two medium heuristic findings from the source RF1 graph:

- the Meta webhook is labeled unauthenticated by the scanner, although the workflow performs the established raw-body HMAC verification internally;
- `🧾 Reconcile Status` matched the scanner's phone-pattern heuristic and requires human review before treating it as hardcoded PII.

These findings were not auto-fixed. Adding generic webhook header authentication would change Meta's contract, and changing the status reconciliation logic would exceed consolidation scope. No new high or critical finding was introduced by the golden clone.
