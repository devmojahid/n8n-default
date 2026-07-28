# WhatsApp Business Cloud API + n8n AI Agent
## Complete Conversation and Technical Handover

**Prepared:** 2026-07-25  
**Target reader:** Claude Code or another engineer continuing the build  
**Instance:** `https://vibeacademy.cloud`  
**Primary Meta app:** `test-wa-01`

---

## 1. Export scope and accuracy

This is a project-specific export of the prior WhatsApp AI Agent conversations, uploaded setup guide, technical decisions, screenshots, assistant findings, and current implementation status.

The user’s current request to create this export is intentionally excluded.

This handover combines:

1. All project messages visible in the active conversation before the export request.
2. The uploaded `Pasted markdown.md` setup guide.
3. All 31 screenshots still available in the active workspace.
4. References to earlier uploaded screenshots whose bytes were later replaced by newer uploads with the same local filenames.
5. Retrieved summaries of earlier project conversations about workflow design, prompt comparison, production-readiness review, and visual architecture.
6. Official documentation sources consulted during troubleshooting.

### Important limitation

This is not a raw account-wide ChatGPT data export. Exact wording is preserved where it was available in the active conversation. Older conversations retrieved only as summaries are clearly marked as reconstructed summaries and linked to their source conversations when a link was available.

### Secret-handling rule

The screenshots contained a webhook verify token and masked access credentials. This handover does not transcribe secret values. Claude Code must never place access tokens, App Secrets, HMAC secrets, or API keys in workflow JSON, Set/Edit Fields nodes, logs, or Markdown.

---

## 2. Current executive status

The system is substantially configured but is not yet production-ready.

### Latest confirmed status

| Item | Status | Evidence |
|---|---:|---|
| Correct Meta app selected | Complete | `test-wa-01` screenshots |
| Production WhatsApp number connected | Complete | WhatsApp Manager screenshots |
| Google Sheet created with 11 tabs | Complete | Sheet screenshots and config cache |
| WA-04 Config Sync configured | Complete | Three Sheets node screenshots |
| WA-04 executed successfully | Complete | `wa_config_cache` has 57 rows |
| `botOn` | `true` | Cache row 1 |
| Phone Number ID and WABA ID cached | Complete | Cache rows 49 and 50 |
| WhatsApp Header Auth credential created | Complete | Credential screenshot |
| WhatsApp credential on `⌨️ Read + Typing` | Confirmed | Latest screenshot 04 |
| WhatsApp credential on `💬 Send WhatsApp Alert` | Confirmed | Latest screenshot 05 |
| WhatsApp credential on `📤 Send` | Not visually confirmed | Must inspect before phone test |
| WA-04 published | Complete | Workflow overview |
| SUB-1 published | Complete | Workflow overview |
| WA-03 published | Complete | Workflow overview |
| WA-05 published | Complete | Workflow overview |
| WA-01 published | Complete | Workflow overview |
| Meta callback verification GET | Successful | WA-01 execution at 20:12:29 |
| Meta `messages` webhook field | Subscribed | Meta subscriptions screenshot |
| Meta sample POST delivery | Reached n8n | Execution at 20:17:29 |
| HMAC Crypto credential | Working | `hmacHex` was generated |
| Signature Gate | Broken | `access to env vars denied` |
| `businessInfo` | Incomplete | Still starts with `NOT CONFIGURED` |
| Cached quick replies | Empty | `__quick_replies = []` |
| Cached knowledge | Empty | `__knowledge = []` |
| Meta app published/live | Not complete | Meta still shows `Unpublished` |
| Real inbound phone reply | Not working yet | User sent `hi`; no reply |
| Permanent System User token | Not confirmed | Treat as pending |
| Signature enforcement | Not safely enabled | Blocked by `$env` expression |

### Exact current blocker

The current n8n POST execution fails at:

```text
🛂 Signature Gate
access to env vars denied
```

The HMAC node itself works. It produced `hmacHex`. The failure occurs because the Signature Gate reads:

```javascript
$env.WA_APP_SECRET
```

The self-hosted n8n instance is configured to block environment-variable access inside workflow expressions.

---

## 3. Verified Meta assets

| Asset | Value |
|---|---|
| Meta app name | `test-wa-01` |
| Meta App ID | `1696960038170434` |
| Business Portfolio ID | `772058922214937` |
| WhatsApp business account display name | `Wa Test` |
| Selected production WABA ID | `3711248001500577` |
| Production Phone Number ID | `1163595223511668` |
| Connected production number | `+880 1826-311803` |
| Number status | Connected |
| Number quality | High |
| Graph API version used in config | `v25.0` |
| Correct webhook callback URL | `https://vibeacademy.cloud/webhook/whatsapp-inbound` |

Other WABAs visible in the account selector:

```text
1012460824654497
1532054161699546
```

Do not switch to those WABAs unless ownership and purpose are re-verified.

### Old incorrect callback that was found

The Meta configuration previously contained:

```text
https://n8n.starflowapp.me/webhook/a4859143-d569-4569-b276-368fa7e12290
```

That was an old installation/domain and was not the callback for the current WA-01 workflow.

---

## 4. n8n workflows and IDs

| Order | Workflow | ID | Responsibility |
|---:|---|---|---|
| 1 | WA-04 · Config Sync | `9nj2rDvOxQkRP0IO` | Google Sheets to n8n config cache |
| 2 | SUB-1 · WA: Send message (paced) | `UauPWBGKfCHRD2SH` | Outbound read, typing, delay, retry, cap, and send |
| 3 | WA-03 · Error Handler | `Mpjm0J2RnXZV1azn` | Error logging and WhatsApp admin alert |
| 4 | WA-05 · Maintenance | `SFTYrhPr2xQKvFuf` | Periodic table cleanup |
| 5 | WA-01 · Gateway + Brain | `xMlUjN9d6G1YGAuj` | Meta webhook, security gates, parsing, state, buffering, AI, and routing |

The required publish order was:

```text
WA-04 → SUB-1 → WA-03 → WA-05 → WA-01
```

The latest screenshots confirm that all five are now published.

### Older workflows still present

```text
Messenger AI Concierge — v1.0.0 (P5 Full)
STEP 1 — Meta Webhook Verify (start here)
Messenger AI Auto-Reply (INACTIVE)
```

Do not delete these during debugging. After the new WhatsApp workflow passes all tests, unpublish the obsolete `STEP 1 — Meta Webhook Verify` workflow to avoid confusion. Confirm no production traffic depends on it before changing anything.

---

## 5. n8n Data Tables

Five Data Tables were created:

```text
wa_config_cache
wa_dedupe
wa_buffer
wa_state
wa_errors
```

### Latest `wa_config_cache` state

The cache contains 57 rows.

Important confirmed values:

```text
botOn = true
botName = Mira
businessName = mojarsoft
businessInfo = NOT CONFIGURED...
brandTone = warm, helpful, human, professional
defaultLanguage = auto
chatModel = gpt-5.4-mini
utilityModel = gpt-5.4-nano
visionModel = gpt-5.4-mini
transcribeModel = whisper-1
voiceLang = bn
bufferSeconds = 8
memoryWindow = 12
maxReplyChars = 900
typingIndicatorOn = true
markReadOn = true
minReplyDelaySeconds = 2
maxReplyDelaySeconds = 6
quickRepliesOn = true
spamFilterOn = true
pauseOnOwnerReply = true
ownerPauseMinutes = 30
confidenceThreshold = 0.5
escalationOn = true
adminCommandsOn = true
adminCommandPrefix = #
followupsOn = false
timezone = Asia/Dhaka
graphApiVersion = v25.0
```

The following sensitive or identifying values exist in cache but are intentionally not repeated in full here:

```text
adminWaId
verifyToken
sheetId
```

Confirmed integration IDs:

```text
phoneNumberId = 1163595223511668
wabaId = 3711248001500577
```

### Current data-quality problems

```text
businessInfo = placeholder text
__quick_replies = []
__knowledge = []
```

Consequences:

1. The AI does not have real business facts.
2. `hi` cannot reliably use the intended Quick Replies greeting.
3. Knowledge-grounded answers cannot work.
4. A technically successful workflow may still give weak or fallback replies.

---

## 6. Google Sheet control panel

The spreadsheet is named:

```text
WhatsApp AI Agent
```

The required 11 tabs are:

```text
Config
Quick_Replies
Knowledge
Products
Customers
Leads
Followups
OptOuts
Conversations_Log
Analytics_Log
Daily_Analytics
```

### WA-04 Sheets nodes

The following nodes point to the same spreadsheet ID:

```text
📖 Read Config Tab       → Config
📖 Read Quick_Replies    → Quick_Replies
📖 Read Knowledge        → Knowledge
```

The selected document ID appeared correctly configured in all three screenshots.

### Required configuration values

The Config tab must contain valid values for:

```text
verifyToken
phoneNumberId
wabaId
sheetId
businessName
adminWaId
businessInfo
```

`businessInfo` remains unfinished and must be replaced with real services, prices, opening hours, delivery areas, payment methods, policies, and human-contact rules.

---

## 7. Credentials

### Existing credentials before setup

```text
Google Sheets account
OpenAI account 156
```

### WhatsApp token credential

Credential name:

```text
WhatsApp Token
```

Credential type:

```text
Header Auth
```

Required structure:

```text
Name: Authorization
Value: Bearer <META_ACCESS_TOKEN>
```

The actual token is not included in this handover.

Credential attachment requirements:

```text
SUB-1 → ⌨️ Read + Typing
SUB-1 → 📤 Send
WA-03 → 💬 Send WhatsApp Alert
```

Latest visual confirmation exists for the first and third nodes. The second node must still be inspected.

### HMAC Crypto credential

Credential name:

```text
WhatsApp App Secret
```

It is attached to:

```text
WA-01 → 🔐 HMAC (App Secret)
```

The latest execution confirms that this credential computed an HMAC hex digest. Therefore, the Crypto credential and HMAC node are no longer the immediate failure.

---

## 8. Intended system behavior

The broader build requirements collected from earlier conversations were:

1. WhatsApp Business Cloud API only.
2. 24/7 AI auto-reply.
3. Same-language reply for Bangla, English, Hindi, Arabic, and other customer languages.
4. Low-cost routing with token-free common replies before LLM use.
5. Text, image, and voice handling.
6. Voice-note transcription.
7. Image understanding.
8. Google Sheets knowledge and FAQ grounding.
9. Lead capture and simple lead scoring.
10. Owner manual-reply pause and automatic resume.
11. Human handoff on request or low confidence.
12. Admin alerts and short conversation summaries.
13. Spam/abuse filtering.
14. Opt-out and opt-in commands.
15. Lightweight analytics.
16. Error handling and retry.
17. Duplicate-event/idempotency protection.
18. Pacing, typing indicators, read status, daily caps, and anti-ban controls.
19. Follow-up automation as an optional controlled feature.
20. WooCommerce and order notifications as later phases, not a blocker for the core agent.

Explicit exclusions from the earlier project brief:

```text
Refund escalation
Payment escalation
Legal escalation
Complaint escalation
```

---

## 9. Original audit and initial state

The project began with a live-instance audit that reported:

```text
Executions on the whole instance: 0
All five WA workflows: unpublished
wa_config_cache: empty
WA-04 Sheets nodes: placeholder sheet ID
WhatsApp Token credential: missing
Google Sheets and OpenAI credentials: existing and attached
WA-01 and SUB-1 connections: complete
```

Three important gaps were identified:

1. `🔐 HMAC (App Secret)` had no Crypto credential.
2. WhatsApp Token needed to be created and attached to three specific outbound nodes.
3. `sheetId` needed to be populated in the Config tab.

The guide deliberately postponed signature enforcement until after the basic bot was proven.

---

## 10. Chronological conversation record

This section reconstructs the project conversation in chronological order. Repetition is retained when it changed the troubleshooting state.

### 10.1 Initial handover and audit

**User-provided context**

The user pasted a prior audit explaining that the workflow had been built but had never run. They requested a first-to-last beginner-friendly guide, current instructions, and visual support.

The pasted audit stated:

- Zero executions.
- All five WA workflows unpublished.
- Empty config cache.
- Missing WhatsApp credential.
- Placeholder Sheet IDs in WA-04.
- Google Sheets and OpenAI credentials already connected.
- Complete workflow wiring.
- Signature checking should remain off until the bot worked.
- The WhatsApp credential belongs on two SUB-1 nodes and one WA-03 node.
- Publish order must end with WA-01.
- A permanent token should replace the temporary token within 24 hours.

**Assistant output**

The assistant produced a complete setup guide and a Mermaid-based setup map.

### 10.2 Diagram rendering failure

**User**

The user reported:

```text
Invalid or unsupported diagram.
```

They asked for an image or another visual format.

**Outcome**

Mermaid should not be relied on for this handover. Use Markdown tables, screenshots, or a separately generated static image.

### 10.3 Identifying the correct Meta app

**User**

The user did not remember where the prior test number had been configured and suspected `test-wa-01`.

They provided screenshots of five Meta apps:

```text
MyBiz Messenger Bot
test-wa-01
My Appointment Bot
Test page hear app
Mozzu
```

**Assistant finding**

`test-wa-01` was identified as the correct app because its WhatsApp use case had already been added and customized.

The other apps only showed WhatsApp as an available product or related Messenger configurations.

### 10.4 Locating API Setup in the new Meta interface

**User**

The user asked where to find the older:

```text
API Setup
Getting Started
Start using the API
```

**Assistant finding**

The current Meta UI maps the older API Setup flow to:

```text
Use cases
→ Connect with customers through WhatsApp
→ Customize
→ Basic setup
→ Step 1. Try it out
```

The screenshots confirmed:

- Step 1 Try it out completed.
- Step 2 Production setup completed.
- Step 3 Business verification incomplete.
- Connected production number `+880 1826-311803`.
- Production Phone Number ID `1163595223511668`.
- Selected WABA ID `3711248001500577`.
- Missing payment method warning.

### 10.5 Creating the n8n WhatsApp credential

**User**

The user believed the n8n credential step was complete and provided a screenshot.

**Assistant finding**

The credential existed as Header Auth:

```text
Name: Authorization
Value: masked
```

Because the value was masked, the assistant could not verify whether it started with:

```text
Bearer 
```

The assistant instructed that the credential must be attached to:

```text
⌨️ Read + Typing
📤 Send
💬 Send WhatsApp Alert
```

WA-01 does not directly call Meta for outbound messages and therefore should not receive this credential.

### 10.6 First webhook troubleshooting

**User**

The user reported that Configure Webhooks was not working and asked for all completed and incomplete steps.

**Screenshot findings**

At that time:

- WA-04 had the correct Sheet ID on the three read nodes.
- WA-04 had not yet been proven by cache inspection.
- WA-04, WA-03, and SUB-1 were published.
- WA-05 and WA-01 were initially not confirmed as published.
- `🔐 HMAC (App Secret)` showed no credential.
- The Google Sheet had the required IDs.
- Meta still used the old `n8n.starflowapp.me` callback.
- Meta Verify Token field was blank.

**Assistant diagnosis**

The assistant identified multiple ordered blockers:

1. Execute WA-04 and confirm the config cache.
2. Attach WhatsApp Token to the three correct nodes.
3. Create the Crypto credential.
4. Publish all workflows in the required order.
5. Replace the old callback URL with:

```text
https://vibeacademy.cloud/webhook/whatsapp-inbound
```

6. Paste the exact Config-tab verify token into Meta.

### 10.7 Config cache success

**User screenshots**

The latest cache screenshots showed:

```text
Total rows: 57
botOn = true
phoneNumberId = 1163595223511668
wabaId = 3711248001500577
graphApiVersion = v25.0
verifyToken exists
sheetId exists
```

**Newly discovered problems**

```text
businessInfo is still a placeholder
__quick_replies = []
__knowledge = []
```

This proved WA-04 was operational while also proving content configuration remained incomplete.

### 10.8 Credential attachment progress

Screenshots confirmed:

```text
SUB-1 → ⌨️ Read + Typing → WhatsApp Token
WA-03 → 💬 Send WhatsApp Alert → WhatsApp Token
```

No screenshot confirmed:

```text
SUB-1 → 📤 Send → WhatsApp Token
```

### 10.9 All five workflows published

The latest workflow overview showed:

```text
WA-01 Published
WA-04 Published
WA-03 Published
SUB-1 Published
WA-05 Published
```

This completed the n8n publish sequence.

### 10.10 Meta webhook verification succeeded

WA-01 execution at:

```text
Jul 25, 20:12:29
```

succeeded in 29 ms.

The successful branch was the Meta GET challenge:

```text
WhatsApp Webhook
→ Get Verify Token
→ Verify OK?
→ Respond Challenge
```

Therefore:

- The callback URL was reachable.
- The webhook path was correct.
- WA-01 was published.
- The Verify Token matched the cached value.

### 10.11 Meta `messages` field subscribed

The Meta subscription screen showed `messages` subscribed on Graph API `v25.0`.

Other visible subscribed fields included:

```text
message_template_quality_update
message_template_status_update
phone_number_name_update
phone_number_quality_update
security
```

### 10.12 Meta sample event sent

The user opened the `messages` field sample modal:

```text
Sample type: Incoming Message
Username scenario: Not opted-in
```

They clicked:

```text
Send to server v25.0
```

Meta displayed:

```text
Successfully tested the messages v25.0 webhook field
```

### 10.13 n8n POST execution failed

The corresponding WA-01 execution at:

```text
Jul 25, 20:17:29
```

failed in 34 ms.

The red node was:

```text
🛂 Signature Gate
```

Error:

```text
access to env vars denied
```

The input proved that:

- The Meta sample payload reached the webhook.
- Raw body extraction worked.
- The HMAC node ran.
- `hmacHex` was produced.
- Failure occurred only when the Switch node evaluated `$env.WA_APP_SECRET`.

### 10.14 Real phone message produced no reply

The user sent:

```text
hi
```

from WhatsApp at approximately 8:21 PM.

No reply appeared.

This was expected while Signature Gate was failing. If no n8n execution appears after repairing Signature Gate, the next likely cause is Meta development mode or missing tester/test-recipient access.

### 10.15 Latest assistant recommendation

The assistant recommended preserving n8n’s environment-access security and replacing the `$env` enable/disable logic with a non-secret n8n Variable:

```text
WA_SIGNATURE_CHECK_ENABLED = false
```

The Meta App Secret remains only inside the Crypto credential.

Proposed Signature Gate Rule 1:

```javascript
={{ $vars.WA_SIGNATURE_CHECK_ENABLED === 'true' && ('sha256=' + $json.hmacHex) === (($('⚡ WhatsApp Webhook').item.json.headers['x-hub-signature-256'] || '')) }}
```

Proposed Signature Gate Rule 2:

```javascript
={{ $vars.WA_SIGNATURE_CHECK_ENABLED !== 'true' }}
```

After editing:

1. Save WA-01.
2. Publish WA-01.
3. Send the Meta `messages` sample again.
4. Confirm that `access to env vars denied` no longer occurs.
5. Fix only the next red node, if one appears.

---

## 11. Exact recommended next actions

### Action 1: Repair Signature Gate

Create:

```text
Variable key: WA_SIGNATURE_CHECK_ENABLED
Variable value: false
```

Replace all `$env.WA_APP_SECRET` references in `🛂 Signature Gate` with the two `$vars` expressions documented above.

Do not place the Meta App Secret in Variables.

### Action 2: Re-publish and re-test

```text
Save WA-01
Publish WA-01
Meta → messages → Test → Send to server v25.0
n8n → Executions → newest
```

Success condition:

```text
No “access to env vars denied” error
```

### Action 3: Complete business data

Replace the placeholder `businessInfo` with real business information.

Inspect `Quick_Replies` and `Knowledge`. They must contain rows under their existing headers. Do not invent or rename columns without first inspecting the sheet schema.

Run WA-04 manually and verify:

```text
__quick_replies is not []
__knowledge is not []
```

### Action 4: Confirm final outbound credential

Inspect:

```text
SUB-1 → 📤 Send
```

It must use:

```text
Generic Credential Type
Header Auth
WhatsApp Token
```

### Action 5: Test real inbound and outbound

Send `hi` from an allowed tester/test recipient.

If no new WA-01 execution appears:

1. Check Meta app role/test recipient access.
2. Check that the app remains in Development mode.
3. Complete Meta publishing requirements before expecting normal public production traffic.

### Action 6: Enable signature enforcement only after the bot replies

Change:

```text
WA_SIGNATURE_CHECK_ENABLED = true
```

Send one real message immediately.

If it fails with 401:

```text
Set variable back to false
Check Crypto credential App Secret
Check x-hub-signature-256 comparison
```

### Action 7: Replace temporary access token

Create a permanent Meta System User token with the required WhatsApp permissions and update only the `WhatsApp Token` credential value.

---

## 12. Test plan

| Test | Action | Expected result |
|---:|---|---|
| 1 | Meta `messages` sample | WA-01 receives POST and passes Signature Gate |
| 2 | Send `hi` | Quick Reply greeting, no OpenAI call |
| 3 | Ask a real business question | Grounded AI response |
| 4 | Send three short messages quickly | One combined reply after 8-second buffer |
| 5 | Ask follow-up question | Conversation memory used |
| 6 | Set `botOn=false`, sync, send message | No reply |
| 7 | Restore `botOn=true`, sync | Replies resume |
| 8 | Send `#status` from admin number | Bot status response |
| 9 | Send `STOP` | Opt-out confirmation and silence |
| 10 | Send `START` | Opt-in confirmation and replies resume |
| 11 | Inspect Google Sheet | Conversations and analytics rows written |
| 12 | Enable signature check and send real message | Valid Meta signature accepted |

Success must be judged by what arrives on the phone, not only by a green n8n execution. Several nodes intentionally continue after errors.

---

## 13. Known warnings and do-not-do list

1. Do not restore the old `n8n.starflowapp.me` callback.
2. Do not put the Verify Token in the Crypto credential.
3. Do not put the Meta App Secret in the Authorization credential.
4. Do not put the Meta access token in a workflow node or Markdown.
5. Do not disable n8n’s global environment-access security merely to fix one Switch expression.
6. Do not rename Google Sheet columns.
7. Do not judge success only by green nodes.
8. Do not delete old workflows before the new flow passes all tests.
9. Do not edit the same n8n workflow from multiple stale browser tabs.
10. Do not enable signature enforcement until the basic bot works.
11. Do not assume Meta’s “Successfully tested” toast means the entire n8n execution succeeded.
12. Do not expect useful AI answers while `businessInfo`, Quick Replies, and Knowledge remain empty.

---

## 14. Earlier production-readiness review

An earlier review of the larger WhatsApp workflow described it as:

```text
Strong beta / controlled pilot
Not ready for fully unattended production
Score: 6.4/10
```

The review highlighted:

1. Missing POST signature verification.
2. Batch-event and idempotency concerns.
3. Incomplete human handoff.
4. Durable-memory concerns.
5. Google Sheets functioning as a database.
6. Central error-handling requirements.
7. WhatsApp 24-hour messaging-window enforcement.
8. Secret hardening.

Later phases added dedicated Data Tables, central error handling, maintenance, pacing, dedupe, buffering, and a Crypto signature path, but the final signature Switch remains blocked by `$env` access and must be repaired.

Source conversation:

```text
Interactive Workflow Image Request
https://chatgpt.com/c/6a5cef7d-c9c4-83e8-8269-7454f8168dc9
```

---

## 15. Earlier prompt and build-governance decisions

An earlier prompt-comparison conversation concluded:

1. Use the stronger execution prompt as the base.
2. Keep detailed requirements in separate project documents.
3. Preserve the beginner setup checklist.
4. Preserve the complete Google Sheets tab structure.
5. Produce a Phase 0 pre-build report.
6. Include anti-ban controls and cost verification.
7. Read `CLAUDE.md`, `CLAUDE-previus.md`, and `META-API-MAP.md`.
8. Search templates before building.
9. Retrieve live n8n node schemas instead of trusting memory.
10. Validate individual nodes and complete workflows.
11. Deploy inactive copies during build work.
12. Keep secrets in credentials.
13. Use a separate `CHANGELOG.md` because JSON comments are invalid.
14. Build phase by phase instead of one large unvalidated change.

Source conversation:

```text
Prompt Comparison Verdict
https://chatgpt.com/c/6a60a6b3-1454-83ee-9a42-dc40e709b7c9
```

---

## 16. Screenshot catalog

The companion ZIP contains all locally available screenshots under `screenshots/`.

### Batch A: Initial interface and Meta app discovery

| Package filename | Original file | Description |
|---|---|---|
| `001-mermaid-invalid.png` | `image(1123).png` | Invalid or unsupported Mermaid diagram |
| `002-meta-apps-list.png` | `image(1126).png` | Five Meta apps, including `test-wa-01` |
| `003-test-wa-01-facebook-login-config.png` | `image(1127).png` | `test-wa-01` business-login configuration |
| `004-test-wa-01-dashboard.png` | `image(1128).png` | WhatsApp use case added |
| `005-mybiz-app-dashboard.png` | `image(1129).png` | MyBiz Messenger Bot comparison |
| `006-appointment-app-dashboard.png` | `image(1130).png` | My Appointment Bot comparison |
| `007-test-page-app-dashboard.png` | `image(1131).png` | Test page app comparison |

### Batch B: Current Meta WhatsApp navigation and assets

| Package filename | Original file | Description |
|---|---|---|
| `008-whatsapp-use-case-overview.png` | `image(1132).png` | Basic setup steps and production setup |
| `009-use-cases-list.png` | `image(1133).png` | WhatsApp use case selection |
| `010-whatsapp-tools-top.png` | `image(1134).png` | Configure App, payment warning, tools |
| `011-whatsapp-tools-bottom.png` | `image(1135).png` | Phone numbers and Webhooks cards |
| `012-whatsapp-manager-number-list.png` | `image(1136).png` | Connected production number |
| `013-whatsapp-number-details.png` | `image(1137).png` | Phone Number ID and insights |
| `014-waba-selector.png` | `image(1138).png` | Three visible WhatsApp Business Accounts |

### Batch C: n8n credential and initial workflow overview

| Package filename | Original file | Description |
|---|---|---|
| `015-whatsapp-token-credential.png` | `image(1139).png` | Header Auth credential |
| `016-workflow-overview-earlier.png` | `image(1140).png` | Initial workflow publish state |

### Batch D: Latest confirmed state

| Package filename | Original file | Description |
|---|---|---|
| `017-config-cache-page-1.png` | `01-image.png` | Cache rows 1–20 |
| `018-config-cache-page-2.png` | `02-image.png` | Cache rows 21–40 |
| `019-config-cache-page-3.png` | `03-image.png` | IDs, verify token, empty arrays |
| `020-read-typing-credential.png` | `04-image.png` | WhatsApp Token on Read + Typing |
| `021-error-alert-credential.png` | `05-image.png` | WhatsApp Token on WA-03 alert |
| `022-all-wa-workflows-published.png` | `06-image.png` | All five WA workflows published |
| `023-meta-permissions.png` | `07-image.png` | Meta permissions and features |
| `024-webhook-get-success.png` | `08-image.png` | Successful verification GET execution |
| `025-meta-subscriptions.png` | `09-image.png` | `messages` and other fields subscribed |
| `026-meta-message-sample.png` | `10-image.png` | Incoming Message sample before sending |
| `027-meta-test-success.png` | `11-image.png` | Meta success notification |
| `028-n8n-post-error.png` | `12-image.png` | POST execution failed at Signature Gate |
| `029-signature-gate-error-detail.png` | `13-image.png` | Exact `$env` access error |
| `030-meta-required-actions.png` | `14-image.png` | No required actions, app still unpublished |
| `031-whatsapp-no-reply.png` | `15-image.png` | User sent `hi`, no bot response |

### Earlier nine-image batch retained only by file reference

The local paths were reused by a later upload, so the earlier bytes are not present in the package. Their ChatGPT file references and observed contents are preserved here:

| File reference | Observed content |
|---|---|
| `file_00000000ce008230984988d287cec976` | WA-04 Sheets node/config evidence |
| `file_00000000f6d481fa8088b71c9370bfcb` | WA-04 Sheets node/config evidence |
| `file_000000008b1c8209892c73d24562d45f` | WA-04 Sheets node/config evidence |
| `file_00000000fa488209babaa805f0b9961a` | WA-04/workflow publishing evidence |
| `file_00000000645882098645546fafe9543f` | Workflow overview evidence |
| `file_0000000026bc820eb6fe2d01178b7840` | Missing HMAC credential evidence |
| `file_000000000c8c820794bd2ae684d4604f` | WA-05 publishing evidence |
| `file_000000000668820e8766c7213d03de16` | Google Sheet Config evidence |
| `file_00000000fb20820ead6a4ab957b291f3` | Old callback URL and blank Verify Token |

### Latest 15-image ChatGPT file references

```text
file_000000004aa0820bac094dc5dd9867db
file_00000000b98c820b82c9d57473cf9fa3
file_0000000019d0820ba03ae3512b737844
file_000000006538820bb4eb61cbdc857f62
file_00000000fb6c820b834d22f0b870b957
file_000000009dcc820b8b9cca187f8906b0
file_000000003ed4820b847d08edb2db3adf
file_0000000039bc820ba11b74e7249fa99a
file_0000000017e4820b86cea031bdc94c21
file_0000000010d8820b9b6a740ee90ce895
file_0000000033a0820b92b23ec03dbfe6b7
file_00000000022c820b9bd52cd9a2a53127
file_00000000f2fc820bac7963e1f744e421
file_00000000962481f8806688b3145a266e
file_000000008a2481f8a15ebde7b70ea86b
```

---

## 17. Source files and source conversations

### Uploaded source files

| Source | Reference |
|---|---|
| Original click-by-click setup guide | `Pasted markdown.md` |
| File ID | `file_000000004d688209a0e622be6d880ec2` |
| Earlier requirements file | `Pasted text.txt` |
| File ID | `file_0000000024e081fd8bfc97837143fca6` |
| Earlier research-source requirements | `Pasted text.txt` |
| File ID | `file_000000005ab881fdb62fb0c7729573c5` |
| Expanded build specification | `Pasted text (2).txt` |
| File ID | `file_00000000258881fd8f431cab9b1cd505` |

The full locally available `Pasted markdown.md` is included in the companion ZIP as:

```text
source_files/START-HERE-original.md
```

### Source conversations

| Conversation | URL |
|---|---|
| Step-by-step setup guide | https://chatgpt.com/c/6a6394ea-e2d4-83ee-9f43-d2c7ce7145d6 |
| Prompt Comparison Verdict | https://chatgpt.com/c/6a60a6b3-1454-83ee-9a42-dc40e709b7c9 |
| Interactive Workflow Image Request | https://chatgpt.com/c/6a5cef7d-c9c4-83e8-8269-7454f8168dc9 |

### Official technical sources used

| Topic | URL |
|---|---|
| n8n environment-access security | https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security |
| n8n custom Variables | https://docs.n8n.io/build/code-in-n8n/define-custom-variables |
| n8n expression reference | https://docs.n8n.io/build/work-with-data/transform-data/expression-reference |
| n8n Crypto node | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.crypto/ |
| n8n HTTP Request credentials | https://docs.n8n.io/integrations/builtin/credentials/httprequest/ |
| Meta Webhooks overview | https://developers.facebook.com/docs/graph-api/webhooks/ |
| WhatsApp Business Account webhooks | https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-whatsapp/ |
| Meta webhook endpoint setup | https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/create-webhook-endpoint/ |

---

## 18. Claude Code continuation instructions

Claude Code should begin with read-only inspection.

### Required first checks

1. Read this entire handover.
2. Read `source_files/START-HERE-original.md`.
3. Read project-root `CLAUDE.md`, `CLAUDE-previus.md`, and `META-API-MAP.md` if available.
4. Inspect the live WA-01 workflow version currently published.
5. Confirm the exact `🛂 Signature Gate` expressions before editing.
6. Confirm that no other nodes reference `$env.WA_APP_SECRET`.
7. Confirm the `WhatsApp App Secret` Crypto credential is attached without exposing its value.
8. Confirm `📤 Send` uses the `WhatsApp Token` credential.
9. Inspect `Quick_Replies` and `Knowledge` schemas before writing rows.
10. Make only the smallest change required to fix the current error.

### Current requested fix

Replace the Signature Gate’s environment-dependent enable/disable logic with:

```text
WA_SIGNATURE_CHECK_ENABLED
```

stored as a non-secret n8n Variable.

The Meta App Secret must remain in the Crypto credential.

### Validation sequence

```text
Validate changed node
Validate workflow
Confirm all connections
Publish updated WA-01
Send Meta messages sample
Inspect newest execution
Stop at first red node
```

Do not rebuild the entire workflow to solve this single error.

---

## 19. Final handover state

At the end of the exported conversation:

```text
Meta webhook GET verification: working
Meta messages subscription: working
Meta sample POST delivery: working
n8n config sync/cache: working
All five WA workflows: published
Outbound credentials: partly confirmed
HMAC computation: working
Signature Gate: failing because $env access is blocked
Business information: unfinished
Quick Replies: empty
Knowledge: empty
Meta app: unpublished
Real phone reply: not yet working
```

The next engineer should repair only Signature Gate first, re-test the Meta sample, and then proceed one failure at a time.

