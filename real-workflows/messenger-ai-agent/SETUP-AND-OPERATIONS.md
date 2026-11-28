> **Superseded (2026-10-23):** this file describes the retired v1.0.3 draft. The live bot is v2 — use
> [SETUP-AND-OPERATIONS-V2.md](SETUP-AND-OPERATIONS-V2.md).

# Messenger setup and operations

Canonical setup guide for the consolidated v1.0.3 draft. Updated 2026-10-09. **The system is not production-accepted.** This guide distinguishes configuration, implementation, publication, and observed delivery.

## Current evidence and blockers

- Existing v1.0.1 (`Y2PjUf1n7qsvk8VW`) remains published. Candidate (`ZSKPOlm1YpkAw9Sn`) is inactive after isolated runtime testing; the final consolidated v1.0.3 draft is saved separately from production promotion. Candidate test callback uses `fb-messenger-v2`; old callback uses `fb-messenger-v1`.
- Google credential **Google Sheets account** (`XajpUM4Odwj70KOy`) requires reconnection. Cache execution **9672934** failed at `Cache · Read Config`; the same-workflow error lane recorded **wa_errors row 162**. This proves local automatic error logging for this failure, not external operator notification.
- A read-only Meta `/me` request using the existing Messenger credential returned HTTP 200 and Page **1126406087214015**, **Test page hear**. Config currently contains **920700863915655**, which does not match that credential identity.
- Authenticated Config inspection found `messengerOn=FALSE` and no `messengerAdminPsid`. Customer sends are disabled; admin authorization and operator delivery cannot work without an intended operator identity.
- See [feature matrix](audit/FEATURE-MATRIX.md) and [config coverage audit](audit/CONFIG-COVERAGE.md). The matrix's earlier pre-probe observations are superseded by the verified Page identity above.

## 1. Restore Google access

1. Open n8n Credentials and select **Google Sheets account**, matching the credential ID above. Reconnect/sign in through n8n's OAuth interface. Do not paste tokens into chat, workflow nodes, Sheets, or this repository.
2. Use the Google account intended to access the Messenger workbook. Share the workbook with that account if necessary, with edit access for logging and lead capture.
3. Confirm the workbook selected by the workflow is **Messenger AI Agent**, ID `1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac`. This is separate from WhatsApp. Do not redirect shared WhatsApp configuration.
4. Confirm exact tab names and headers below. A successful OAuth connection alone does not prove workbook access or correct headers.
5. A recurring authorization loss can occur if the Google OAuth app is External and remains in Testing: refresh tokens can expire after seven days. **The app's publishing status has not been verified here.** Reconnection restores access but does not establish whether this is the cause. The account owner can review consent-app publishing status and follow the official [n8n Google authorization guidance](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/#google-cloud-app-becoming-unauthorized) and [Google token-expiration guidance](https://developers.google.com/identity/protocols/oauth2#expiration).
6. In the candidate, run `Cache · Refresh Now` after reconnection. Confirm all four Sheet reads, complete-snapshot construction, and snapshot publication succeed. Record the execution ID. Manual execution failure does not prove Error Trigger coverage; that applies to automatic executions.

## 2. Resolve Page identity and transport credential

1. Decide whether the intended Page is the verified **1126406087214015** or a different Page. The current transport credential represents the verified Page. For that Page, set `messengerPageId` to **1126406087214015**.
2. Set the value cell's number format to **Plain text before entering the ID**. Read it back exactly; a 16-digit identifier must not be stored as a spreadsheet number.
3. If the intended Page is different, select/configure its approved Page credential through n8n and repeat a read-only identity check before changing the allowlist. Never combine one Page's credential with another Page's allowlist.
4. Confirm the credential has the intended Page's messaging permissions/subscription. HTTP 200 from `/me` proves identity access, not Send API acceptance or webhook subscription.
5. Keep `messengerOn=FALSE` during setup. `botOn=TRUE` alone does not enable Messenger. Check for a Messenger-only admin override in the runtime cache because it can override the Sheet switch.
6. `messengerGraphApiVersion` currently contains `v26.0`. This is a configured value, not a claim about the latest API version. Review official Meta compatibility before changing it.

## 3. Configure operator identity

1. Have the intended operator send a message to the verified Page from their own Messenger account.
2. Inspect the verified inbound event in n8n: confirm signature passed, recipient is the intended Page, and `sender.id` belongs to that operator. Use that Page-scoped sender ID as `messengerAdminPsid`, stored as plain text.
3. Do not copy an arbitrary customer's PSID, a Page ID, a phone number, or an ID from another Page. Do not place a customer in the administrator allowlist merely to make a test pass.
4. Run a new cache refresh. Test an informational admin command such as `#status` from the authorized operator. A different sender must not receive admin authority.
5. Operator alerts require an eligible operator response window; a customer's recent message does not establish the operator's window. Test an actual handoff alert and observe it in the intended operator's Messenger account.
6. Configure `handoffPauseMinutes` for handoff and `ownerPauseMinutes` plus `pauseOnOwnerReply` for manual Page-Inbox replies. These are different controls. Verify automatic resumption after expiry, and verify STOP is honored while paused.

## 4. Configure webhook HMAC and verification

1. Use the dedicated Messenger App Secret credential in n8n for both Messenger HMAC nodes. Confirm credential references by name/type; do not expose the secret or reuse a WhatsApp secret by assumption.
2. Privately choose the Meta callback verify token. Configure the exact same token in Meta. Compute its HMAC-SHA256 using the same Messenger App Secret, outside logs/chat, and put only the approved lowercase hex digest in `messengerVerifyTokenHmac`.
3. Remove raw `verifyToken` values from Config through an authorized change. This legacy key has no place in the public snapshot. If any exposed historical value was an actual access credential, follow credential-specific rotation procedures; deleting the Sheet cell does not revoke a credential.
4. Populate a fresh valid configuration snapshot before testing GET verification. The consolidated GET path reads only the digest from the snapshot.
5. Verify GET challenge handling and signed POST intake separately. Invalid verification must fail; unsigned POST must be rejected without customer processing. A callback verification success is not customer-delivery proof.
6. Keep actual webhook node path and Meta callback URL aligned. Changing the `messengerWebhookPath` Sheet key does not reconfigure the Webhook node.

## 5. Configure the workbook

| Tab | Required headers / supported use |
|---|---|
| Config | `key,value,description`; consumed keys listed below |
| Quick_Replies | `id,trigger_phrases,match_type,reply_text,language,active`; exact/contains matching, active rows only; language column is not a selector |
| Knowledge | `question,answer,keywords,category,active`; factual FAQ source |
| Products | `id,name,price,currency,description,image_urls,stock,category,active`; text product source; image URLs do not implement image sending |
| Conversations_Log | `timestamp,wa_id,name,direction,kind,content,intent,language,tier,handled_by`; accepted outbound records |
| Leads | `timestamp,wa_id,name,contact,intent,score,tier,notes`; conditional lead append |
| Customers / OptOuts | Not connected as Sheets; runtime customer and opt-out state uses Data Tables |
| Followups | Not connected; no proactive scheduling implementation |
| Analytics_Log / Daily_Analytics | Not connected; no event/aggregation writer |

Use Messenger-qualified compatibility identities in legacy `wa_id` columns. Never put WhatsApp phone identities into Messenger rows. Start with a small active catalog/FAQ set: AI context currently includes at most 40 active rows from each. Test known, unknown, ambiguous and inactive products. Keep secrets out of business text. Preserve existing log/history rows.

## 6. All 61 currently present Config keys

Inventory comes from the authenticated Config export. Only key names were used to generate this inventory; secret values are not included. “Consumed” means a code/config consumer exists, not that runtime acceptance passed. “Excluded” means filtered out of the consolidated public configuration. Additional optional consumer keys not present in the current Sheet are listed afterward.

| Key | Consumer / setup meaning |
|---|---|
| `botOn` | Consumed: master send switch; Messenger switch must also be on. |
| `botName` | Consumed: AI assistant name. |
| `businessName` | Consumed: prompt and quick-reply substitution. |
| `businessInfo` | Consumed: authoritative business policy in AI prompt. |
| `brandTone` | Excluded / no consumer; does not control current prompt. |
| `extraInstructions` | Excluded / no consumer. |
| `defaultLanguage` | Consumed: limited current-turn language fallback; not full multilingual routing. |
| `chatModel` | Consumed: main model selection; provider acceptance must be tested. |
| `utilityModel` | Consumed: parser/utility model selection; provider acceptance must be tested. |
| `visionModel` | Excluded / media intelligence absent. |
| `transcribeModel` | Excluded / transcription absent. |
| `voiceLang` | Excluded / voice output absent. |
| `bufferSeconds` | Consumed: burst debounce duration. |
| `memoryWindow` | Consumed: conversation memory window. |
| `maxReplyChars` | Consumed: reply/prompt text bounds. |
| `typingIndicatorOn` | Consumed: typing sender actions. |
| `markReadOn` | Consumed: mark-seen action. |
| `minReplyDelaySeconds` | Consumed: lower reply-delay bound. |
| `maxReplyDelaySeconds` | Consumed: upper reply-delay bound; test actual timing. |
| `quickRepliesOn` | Consumed in both matchers after hardening. |
| `spamFilterOn` | Consumed: simple long-message/link-count gate. |
| `pauseOnOwnerReply` | Consumed: owner-echo pause toggle. |
| `ownerPauseMinutes` | Consumed: owner-reply pause duration. |
| `handoffPauseMinutes` | Consumed: bounded handoff pause duration; separate from owner pause. |
| `handoffKeywords` | Consumed: deterministic human-request matching. |
| `confidenceThreshold` | Consumed: AI confidence fallback/escalation threshold. |
| `escalationOn` | Consumed: keyword/AI/operator escalation gates after hardening. |
| `adminWaId` | Excluded: WhatsApp-only key; use messengerAdminPsid. |
| `adminCommandsOn` | Consumed: authorized admin routing switch. |
| `adminCommandPrefix` | Consumed: command routing/parsing; default #. |
| `optOutKeywords` | Consumed: STOP-like matching. |
| `optOutConfirmText` | Consumed: opt-out acknowledgement text. |
| `optInKeywords` | Consumed: START-like matching. |
| `unsupportedMediaText` | Allowed in config but overridden by truthful text-only notice; cannot enable media. |
| `transcribeFailText` | Excluded: transcription absent. |
| `agentFallbackText` | Consumed: safe AI-failure fallback. |
| `handoffAckText` | Consumed: handoff acknowledgement; does not prove operator delivery. |
| `followupsOn` | Excluded / no scheduler consumer; current FALSE. |
| `followupTemplateName` | Excluded: WhatsApp template setting, not a Messenger implementation. |
| `followupTemplateLang` | Excluded: no Messenger template/follow-up consumer. |
| `followupDelayHours` | Excluded / no scheduled follow-up consumer. |
| `reengageDays` | Excluded / no re-engagement consumer. |
| `maxFollowupsPerCustomer` | Excluded / no follow-up consumer. |
| `quietHoursStart` | Excluded / no quiet-hours scheduling consumer. |
| `quietHoursEnd` | Excluded / no quiet-hours scheduling consumer. |
| `timezone` | Excluded from public config; workflow settings timezone (Asia/Dhaka) controls scheduling/counter dates. Sheet edits do not change it. |
| `maxMsgsPerCustomerPerDay` | Consumed: customer cap; non-atomic. |
| `globalDailySendCap` | Consumed: Page-scoped Messenger cap; non-atomic. |
| `phoneNumberId` | Excluded: WhatsApp-only. |
| `wabaId` | Excluded: WhatsApp-only. |
| `graphApiVersion` | Excluded: use messengerGraphApiVersion. |
| `verifyToken` | Excluded: raw secret must not be in public config; remove safely. |
| `sheetId` | Ignored/excluded: workbook locators are explicit workflow configuration. |
| `optInConfirmText` | Consumed: opt-in acknowledgement text. |
| `operatorAlertDestinationVerified` | Excluded / no consumer; does not verify destination. Use confirmed operator inbound identity. |
| `messengerOn` | Consumed: channel switch, possibly overridden by Messenger runtime override. |
| `messengerPageId` | Consumed: Page allowlist and transport identity; plain text required. |
| `messengerGraphApiVersion` | Consumed: Messenger request URLs. |
| `messengerWebhookPath` | Allowed but no runtime path consumer; set actual Webhook node/Meta URL together. |
| `messengerAdminPsid` | Consumed: operator destination/admin actor; currently missing. |
| `messengerVerifyTokenHmac` | Consumed only by GET verification snapshot path; excluded from business event config. |

Optional consumer keys currently absent include `leaseSeconds` and `messagingWindowHours`. Lease lifetime must cover expected processing; a configured messaging window must never exceed permitted provider behavior. Validate values before adding them. Configuration version metadata is implementation-owned, not a substitute for a fresh valid snapshot.

## 7. Cache, errors and routine operation

The consolidated design reads Config/Quick_Replies/Knowledge/Products once per scheduled refresh and publishes one complete snapshot only after successful reads. Successful empty business tabs are valid; failed reads must not clear good state. Oversized snapshots are rejected rather than truncated. GET/POST consumers fail closed when the snapshot is missing, duplicated, invalid or older than the configured freshness limit (currently five minutes). This is bounded outage tolerance, not indefinite offline operation.

Raw successful/failed execution payload retention and manual-execution saving are disabled in the final candidate (`saveDataSuccessExecution=none`, `saveDataErrorExecution=none`, `saveManualExecutions=false`) to avoid retaining raw Config secrets. Structured errors still go to `wa_errors`. Do not expect saved raw node payloads for routine diagnosis; use structured outcomes and bounded sanitized test evidence.

Monitor the cache schedule, snapshot timestamp, workflow errors and customer outcomes. Do not interpret a cached snapshot as proof the newest Sheet edit is live. Error reporting uses cached configuration and local `wa_errors`; external operator alerts remain dependent on configured identity, freshness and the operator response window. Same-workflow Error Trigger covers automatic execution failures, not every handled/continued error or a manual test.

Ambiguous provider sends use a single attempt and an `unknown` outcome; do not blindly replay after timeout. Reconcile provider/customer evidence first. Data Table dedupe/leases/counters are best effort, not atomic transactions. Buffer merge marking now occurs after confirmed lease claim; this does not make the claim atomic or add automatic recovery. ACK-before-processing can lose an event after a crash; no durable replay worker is implemented. Sheets appends and concurrent state updates require observed testing. Media, proactive follow-ups, customer/opt-out Sheet synchronization and analytics tabs remain outside implemented functionality.

## 8. Acceptance before cutover

Keep a rollback export/version and record workflow IDs. Run offline module tests and live saved-state validation/readback. Then obtain bounded customer/operator test evidence for:

1. Fresh successful cache refresh; controlled source failure preserves the prior snapshot and emits a visible error; stale cache fails closed.
2. Valid/invalid GET verification; signed/unsigned POST; correct Page and customer identity.
3. Text reply arrives in Messenger; product/FAQ grounding; inactive facts excluded; quick-reply switch; language and model failure behavior.
4. Duplicate event and burst messages; two customers do not share state or replies.
5. STOP/START; admin authorization; handoff alert actually delivered; owner reply pauses correctly; timed resumption works.
6. Customer/global caps using Messenger-only keys; no WhatsApp state mutation.
7. Accepted, rejected and unknown provider outcomes; real delivery/read receipts reconcile correctly; lease cleanup/final ownership behave correctly.
8. Actual Conversations_Log and Leads outputs contain correct identities/content and expected labels.

A green execution, HTTP 200 ACK, validation success, or `/me` identity response is not sufficient. Record execution ID plus expected business result per case. Do not deliberately break a shared Google credential to test resilience; use a candidate-only bounded fault fixture.

## 9. Cutover and rollback

Use one strategy deliberately:

- **Preserve existing production URL:** after acceptance and authorized cutover, deactivate old v1.0.1, change candidate Webhook node to `fb-messenger-v1`, publish/activate it, re-verify Meta callback and test real traffic. Do not activate two workflows competing for the same method/path.
- **Move Meta to v2:** publish the accepted candidate at its isolated `fb-messenger-v2` URL, update and verify Meta callback/subscription, confirm production traffic reaches the new workflow, then retire the old Messenger workflow.

Set `messengerOn=TRUE` only for the intended accepted cutover, refresh the snapshot, and account for any runtime override. Preserve recovery versions until observed customer delivery, operator behavior and error monitoring pass. The user authorized removing old Messenger workflows; remove only positively identified Messenger predecessors/helpers after dependency removal and successful cutover. Never delete or alter WhatsApp workflows, credentials, shared tables, or WhatsApp-owned rows.

Rollback restores the prior Messenger version/callback arrangement, with deliberate activation order and Meta re-verification where necessary. Do not delete the recoverable predecessor before the new runtime works. Never reset shared tables as a rollback shortcut.

## 10. Deployment record

Current final draft readback reported by the release owner:

- Export: [v1.0.3 candidate](v1.0.3-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json).
- Workflow `ZSKPOlm1YpkAw9Sn`; saved version `c2aa5585-73f4-40ad-ba69-e2193b318e7e`; **inactive**, `activeVersionId=null`.
- 153 nodes: 149 executable and four notes; 172 edges; 272 expressions. Validation: zero errors, four intentional execute-once notices.
- Three temporary probe nodes removed. New Messenger inbox table `veNa7qxabo60ABkc` is empty; creation alone proves no durable recovery behavior.
- Old v1.0.1 remains published. Production cutover and customer delivery have not been established by this record.

Release owner must append final workflow ID, saved and published versions, active state, callback URL/path, executed tests, unresolved failures, retired Messenger IDs, rollback reference, and observed customer outcome here. Until recorded, do not infer production cutover from this guide.
