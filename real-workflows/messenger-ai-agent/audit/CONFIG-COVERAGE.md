# Messenger configuration and Sheet coverage audit

Audit date: 2026-10-09. Scope: repository v1.0.2 candidate and its two supporting workflows. This audit changes no workflow or configuration. The parent audit separately confirmed the main repository graph matches current live state and the shared global counter collides with published WhatsApp state.

Evidence labels: **STATIC** means inspected workflow JSON/connections; **OFFLINE_FIXTURE** means executed the actual Code-node body locally with synthetic input and no external calls. Neither proves customer delivery.

Unless stated otherwise, node references below are in [main workflow](../v1.0.2-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json). JSON stores each Code body on one line, so node names accompany line references.

## Sheet coverage

| Tab | STATIC implementation | Evidence / limitation |
|---|---|---|
| Config | Read on verification GET and each POST | Nodes 03, 13a; lines 3483, 3567. No main-path cache consumption. |
| Products | Read; deterministic catalog/product/stock response and AI context | Nodes 13d, 74, 19; lines 3702, 2660, 478. AI includes inactive rows and only first 40 rows; no image output. |
| Knowledge | Read; deterministic FAQ and AI context | Nodes 13c, 74, 19; lines 3657, 2660, 478. AI includes inactive rows and only first 40 rows. |
| Quick_Replies | Read; two matchers | Nodes 13b, 22, 74; lines 3612, 534, 2660. Switch and language handling gaps below. |
| Customers | No Sheet integration | Customer state lives in `wa_state`. Editing this tab cannot control the current graph. |
| Leads | Conditional append after accepted send | Nodes 57/58; line 1630. AI `is_lead` drives selection; no customer synchronization. |
| Followups | No integration | No scheduler, eligibility evaluation, or proactive sender in main. |
| OptOuts | No Sheet integration | Nodes 23/24 persist STOP/START state in `wa_state`. |
| Conversations_Log | Accepted outbound messages only | Node 56; line 1454. No inbound log; deterministic product/FAQ responses are labeled `handled_by=ai`. |
| Analytics_Log | No integration | No reader/writer. |
| Daily_Analytics | No integration | No aggregation schedule or writer. |

Main has no Schedule Trigger. [FB-02](../v1.0.2-candidate/FB-02-MESSENGER-CONFIG-SYNC.json) has a one-minute schedule reading Config, Quick_Replies, Knowledge, and Products, but main does not consume its cached snapshots. Main references the separate FB-01 error handler via `settings.errorWorkflow` (line 5440). This is a three-workflow package without the requested follow-up/analytics lanes.

## Config consumers and defects

| Keys / contract | Evidence | Result |
|---|---|---|
| `adminCommandsOn`, `adminCommandPrefix`, `messengerAdminPsid` | STATIC node 22, line 534; OFFLINE_FIXTURE | Punctuation normalization removes default `#` before the prefix test. Configured admin `#status` routes to `ai`, not `admin`. |
| `quickRepliesOn` | STATIC nodes 22/74, lines 534/2660; OFFLINE_FIXTURE | Node 22 observes switch; node 74 ignores it. `false` still produces deterministic quick reply. |
| Products/Knowledge `active` | STATIC nodes 74/19, lines 2660/478; OFFLINE_FIXTURE | Deterministic path filters inactive rows; AI prompt includes them as authoritative information. |
| `maxMsgsPerCustomerPerDay`, `globalDailySendCap` | STATIC nodes 91, 55, 90b, 55b; lines 3082, 1414, 3785, 3816 | Caps exist. Global key is bare `__global__` in shared `wa_state` (3806/3836/3843), not Messenger-qualified. Parent confirmed collision with published WhatsApp. Counter reads/writes are non-atomic. |
| Daily counter dates | STATIC nodes 91/55/55b | Gate uses UTC `toISOString()`, persistence uses workflow-timezone `$now` in Asia/Dhaka. Dates disagree during the first six local hours. |
| `handoffPauseMinutes` | STATIC node 29, line 727 | Pause is persisted before alert success and gated only by configured destination/duration. A failed operator send can leave a paused customer. |
| `ownerPauseMinutes`, `pauseOnOwnerReply` | STATIC node 61b | These control owner-echo pause, not handoff pause. Existing persisted `ai_enabled=false` still blocks in nodes 22/91. |
| `escalationOn` | STATIC nodes 22/42, lines 534/1085 | Keyword handoff observes it; AI failure/confidence handoff ignores it. |
| `botOn`, `messengerOn` | STATIC nodes 22/25 | Both gate customer sends. Messenger override comes from `__messengerBotOnOverride`. |
| `messengerPageId`, `messengerGraphApiVersion` | STATIC nodes 14/25/26/31 | Consumed for allowlist, identity and API URL. Current configured correctness needs live evidence. |
| `messengerWebhookPath` | STATIC node 14, line 242 | Loaded/defaulted but does not update the actual Webhook path. |
| `sheetId` | STATIC node 14, line 242 | Ignored and overwritten with hardcoded Messenger workbook. Changing this Config key does not relocate Sheets. |
| `businessName`, `businessInfo`, `botName`, `chatModel`, `utilityModel`, `memoryWindow` | STATIC node 19, line 478 | Consumed by AI prompt/model context. No dedicated tone consumer found. |
| `defaultLanguage` | STATIC node 22 | Limited language classification fallback. Quick_Replies row `language` is ignored by both matchers. |
| `maxReplyChars`, `minReplyDelaySeconds`, `maxReplyDelaySeconds`, `typingIndicatorOn`, `markReadOn`, `messagingWindowHours` | STATIC nodes 19/25/42/74 | Consumers exist; behavior and boundary values still need focused acceptance. |
| `optOutKeywords`, `optInKeywords`, confirmation texts, `handoffKeywords`, `handoffAckText`, `unsupportedMediaText`, `spamFilterOn` | STATIC node 22 | Consumers exist; state is not synchronized with OptOuts/Customers tabs. |
| `confidenceThreshold`, `agentFallbackText` | STATIC node 42 | AI normalization/fallback consumers exist. |
| `bufferSeconds`, `leaseSeconds` | STATIC nodes 68/79 | Runtime debounce/lease consumers exist. |
| WhatsApp-only copied keys: `phoneNumberId`, `wabaId`, `adminWaId`, `followupTemplateName` | STATIC graph inspection | No Messenger consumers. Their presence does not implement those features. |
| Follow-up/analytics settings | STATIC graph inspection | No corresponding implementation in current main. |

## Supporting reliability findings

- **STATIC — Error alert dependency:** [FB-01](../v1.0.2-candidate/FB-01-MESSENGER-ERROR-HANDLER.json), `Read Messenger Config` (72) precedes `Build Operator Alert` (127). Google credential/quota failures can also prevent the external error alert. Local error logging precedes that read. Channel-off also suppresses the alert.
- **STATIC — Cache deletion semantics:** FB-02 `Pack Config`, `Pack Quick_Replies`, `Pack Knowledge`, `Pack Products` (88/187/286/385) return no items for legitimate empty sheets, retaining obsolete cache and stopping subsequent refresh/heartbeat. Distinguish successful emptiness from failure. `.slice(0,900000)` on serialized JSON can also save invalid truncated JSON.
- **STATIC — Retry contract:** main nodes 33/50 (869/1277) use three attempts, while node 25 (633) records `max_attempts=1`. A timeout after provider acceptance can lead to duplicate sends; recorded telemetry does not describe actual attempt policy.
- **STATIC — Secret handling:** node 14 (242) does not reject the key `verifyToken`, so it can propagate through `cfg` into execution data. FB-02 caches Config rows wholesale. The parent audit redacted a historical plaintext verification token from remediation-plan line 156 on 2026-10-09. No credential or token was rotated, and the current Sheet/execution-data exposure remains unverified. The runtime filtering defect remains open.

## Offline fixture results

Executed actual exported JavaScript with stubbed n8n accessors, no network and no file mutation:

1. Node 22: configured admin sends `#status` → actual `action=ai` (bug reproduced).
2. Node 74: active matching row with `quickRepliesOn=false` → actual `deterministic_reply=true` (bug reproduced).
3. Node 19: inactive Product and Knowledge rows → both appear in `system_prompt` (bug reproduced).

## Documentation conflicts

- README explicitly says FB-02 cache is not consumed; remediation acceptance C11 (plan line 362) nevertheless expects replies to continue from cache during Google credential failure.
- Acceptance C14a (365) expects status receipts to create no execution, despite B20 being deferred and receipt reconciliation remaining implemented.
- C7 references `ownerPauseMinutes` for handoff; node 29 uses `handoffPauseMinutes`.
- README claim that shared-table keys are namespaced is contradicted by `__global__`.
- Template tabs and Config keys must not be presented as implemented features without actual consumers and runtime evidence.

## Minimal one-workflow consolidation

Retain the main webhook/AI/state graph, correct the defects above, then inline a scheduled configuration-refresh lane. Main should consume one validated Messenger-scoped snapshot; publish only after all required reads succeed, preserve last successful snapshot after failure, and support legitimate empty tabs.

Add explicit scheduled follow-up, analytics and bounded cleanup lanes with policy gates, idempotency, and traceable outcomes. Define each tab's authority before synchronizing it: avoid independent competing state in Sheets and Data Tables. Customers/OptOuts require conflict rules; Followups needs a lifecycle; event logs need stable IDs; Daily_Analytics needs idempotent date-keyed updates.

For one-workflow errors, official n8n documentation allows an Error Trigger in the same workflow, with coverage applying to automatic executions: [Error Trigger documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger/). Parent research verified this contract; the consolidated automatic failure path still needs testing. Continued/handled node errors need explicit inline reporting. Decouple alert configuration from the failing Google read before removing FB-01.

None of these proposed changes were implemented by this audit. Customer delivery, every tab, scheduled behavior, configuration boundaries, failure recovery, and publish state remain separate acceptance checks.
