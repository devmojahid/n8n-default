# Facebook Messenger Automation — Canonical Build and Handoff Plan

Date: 2026-08-27
Canonical implementation prompt: real-workflows/messenger-ai-agent/MESSENGER-MASTER-BUILD-PROMPT.md
Canonical tracker: tasks/MESSENGER-AUTOMATION-PLAN.md

## 1. Mission and source of truth

Build exactly one inactive Facebook Messenger customer-automation workflow beside the protected WhatsApp Golden. Reuse the existing Google Sheet, config cache, Data Tables, compatible OpenAI Agent/model/memory/parser, business behavior, logging, opt-out, and handoff patterns. Adapt only Messenger transport, Page/PSID identity, event, signature, status, and messaging-window rules.

Live n8n-local state is authoritative. The protected WhatsApp Golden is workflow 2pCu0eK2LPUGQngX, named WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE). It was read and validated read-only and was not saved, renamed, activated, deactivated, published, archived, laid out, or otherwise mutated.

No Messenger child workflow, Execute Workflow node, PostgreSQL node, new database, queue, polling worker, second Sheet, or new backend is allowed.

## 2. Live baselines

### WhatsApp Golden

- ID: 2pCu0eK2LPUGQngX
- Live version: 89536f00-c9fb-49f4-8d6c-8ef348b2fb10
- active=true
- 171 canvas nodes; 165 enabled nodes
- 202 valid connections; 515 expressions checked
- Execute Workflow=0; PostgreSQL=0
- n8n-local validation: valid=true, errors=0, warnings=0
- This baseline remained unchanged after the Messenger work.
- A stale untracked export reported 98 nodes and 8 child calls. That conflict was recorded once; live n8n-local readback wins.

### Existing Messenger state

Historical Messenger workflows remain inactive and unchanged. One old workflow uses fb-messenger, so the new candidate uses fb-messenger-v1.

### Messenger candidate

- ID: egAVDlpmlUKA9Tjv
- Name: FB Messenger · Customer Automation Control Plane — v1.0.0 (CANDIDATE)
- Final live draft version readback: 67223b7c-6606-4840-a604-1e67503346c0
- active=false; not published; no live customer send or Page subscription was performed
- 66 enabled nodes; 84 valid connections; 148 expressions
- Validation: valid=true, errors=0, warnings=0
- Execute Workflow=0; PostgreSQL=0; sticky notes=0
- One multiple-method Webhook at fb-messenger-v1 with rawBody=true
- No errorWorkflow or child-workflow reference
- AI links are present: prompt to Agent, Brain Model to Agent, Memory to Agent, Structured Output to Agent, Schema Fixer Model to Structured Output

## 3. Research and inspected contracts

- n8n-local health check and live workflow/data-table readback passed.
- n8n-docs was used for Webhook, raw body, Respond to Webhook, Data Table, HTTP Request, Google Sheets, credentials, validation, and save behavior.
- Context7 resolved the current n8n docs library and was used for the same current node contracts.
- Official Meta-maintained Messenger Webhooks and Messenger Platform Postman documentation was used for HMAC-SHA256, Page/PSID, Page Send API, status events, permissions, retries, and the messaging window.
- Credential inventory returned NOT_SUPPORTED/403. No credential was created or guessed.
- Existing Messenger Page credential reference messenger-mybiz-bot is used by HTTP nodes by reference; its secret value was not read or printed.
- The candidate HMAC nodes intentionally have no credential reference. An initial placeholder auto-resolved to WhatsApp App Secret; that incorrect reference was removed with a partial update and re-read as null. The owner must attach a dedicated Messenger App Secret.

Existing approved storage only:

- wa_dedupe
- wa_state
- wa_provider_context_p4
- wa_errors
- wa_config_cache
- wa_handoffs
- wa_message_status

The existing Google Sheet tabs and headers inspected were Config, Quick_Replies, Knowledge, Products, and Conversations_Log, plus the existing lead/logging contracts. No source data was changed.

## 4. Parity and channel mapping

| Capability | Result | Classification |
|---|---|---|
| Greeting, language, business profile, tone | Shared Config and Quick_Replies behavior | PARITY_IMPLEMENTED |
| Knowledge/FAQ, delivery, hours, payment, policy | Shared config snapshot and Sheet source | PARITY_IMPLEMENTED |
| Products and stock/price policy | Shared Products snapshot; no invented facts | PARITY_IMPLEMENTED |
| AI Agent/model/parser/fallback | Same compatible OpenAI Agent pattern and structured output | PARITY_IMPLEMENTED |
| Memory | Window memory with messenger:<page_id>:<psid> session key | CHANNEL_ADAPTED |
| Customer/state keys | Existing state table with messenger:<page_id>:<psid> value | CHANNEL_ADAPTED |
| Conversation and lead logging | Existing Sheet schemas with namespaced Messenger identity | CHANNEL_ADAPTED |
| Quick replies | Existing active trigger/match/reply behavior | PARITY_IMPLEMENTED |
| Opt-out/opt-in | Same keywords, durable state, confirmation, suppression | PARITY_IMPLEMENTED |
| Admin commands | Messenger PSID plus raw prefix check; no punctuation-normalization bypass | CHANNEL_ADAPTED |
| Human handoff | Durable state/handoff, operator separation and collision veto | CHANNEL_ADAPTED |
| Operator alert | Messenger Page path and separate messengerAdminPsid | CHANNEL_ADAPTED |
| Provider send/status/errors | Page-ID Send API, PSID recipient, provider ID requirement | CHANNEL_ADAPTED |
| Media | Not enabled | DEFERRED; not proven in current reference |
| Proactive/follow-up sends | Not enabled | NOT_PROVEN_IN_REFERENCE |
| Race-safe exactly-once | Not claimed | DEFERRED; current Data Tables are best effort |

## 5. Workflow contract

### GET verification

- Webhook accepts GET and POST in one workflow at path fb-messenger-v1.
- GET HMACs the incoming verify token using the dedicated Messenger App Secret credential after owner setup.
- Only mode=subscribe, a nonempty challenge, and a matching lowercase hex digest produce the challenge response.
- Invalid verification produces HTTP 403.
- The raw verify token is never stored in workflow JSON, Git, logs, screenshots, or chat. Only a private derived digest is allowed in the approved cache/config source.

### POST intake and signature

- Webhook rawBody=true places the exact body representation on the binary path.
- Crypto HMAC-SHA256 uses binary property data and compares the computed digest with X-Hub-Signature-256.
- Invalid signatures route to HTTP 401 and do not reach business processing.
- Valid events are acknowledged with EVENT_RECEIVED before config, AI, provider, or storage work.
- object, entry[], messaging[], message IDs, sender PSIDs, Page IDs, timestamps, text, attachments, postback/quick-reply fields, delivery/read events, and trace IDs are handled per item.
- Unsupported system events are explicit terminal/logging outcomes.
- No .first() references exist in the candidate.

### Identity and dedupe

- Customer key: messenger:<page_id>:<psid>
- Event key: messenger:<page_id>:<mid>
- Existing legacy columns named wa_id and wamid carry only these channel-qualified values; Messenger payloads do not use WhatsApp messaging_product, phone-number send URLs, or WhatsApp templates.
- Existing separate rowExists/rowNotExists Data Table operations provide best-effort no-amplification only.
- A duplicate event is a no-op under the supported table behavior.
- No automatic generic provider resend is performed.
- Exact-once and race-free claims are prohibited; the recorded guarantee is BEST_EFFORT_NOT_EXACTLY_ONCE.

### Business and outbound

- Shared Config snapshot and existing Sheet/cache data feed deterministic gates and the AI prompt.
- Quick replies, FAQ/product context, opt-out, admin pause, handoff, conversation/lead/error/status/context writes, and model fallback are in the same graph.
- Messenger outbound URL is built from configured Graph API version and Page ID.
- Payload uses recipient.id=PSID, messaging_type=RESPONSE, and a text message.
- Send is blocked when identity/config/window/reply checks fail.
- Provider success requires HTTP 2xx and both provider message_id and recipient_id.
- Provider errors are explicit failed outcomes, not green success.
- Mark-seen and typing actions are optional side actions and cannot turn a failed customer send into success.
- Operator alerts reject a destination equal to the customer PSID and remain pending when messengerAdminPsid is missing.

## 6. Task ledger

| ID | Task | Status | Completion/evidence |
|---|---|---|---|
| MSG-000 | Read governance, skills, plans, lessons, and live reference | PASS | Root instructions, selected specialist skills, WhatsApp source/history, and live Golden read |
| MSG-001 | Lock WhatsApp protection and stale-export boundary | PASS | Golden baseline above; no WhatsApp write |
| MSG-002 | Run finite current Meta/n8n research | PASS | n8n-local, n8n-docs, Context7, official Meta sources |
| MSG-003 | Produce parity/channel mapping | PASS | Section 4 |
| MSG-004 | Inspect Sheet headers and Data Table schemas | PASS | Section 3; no new source of truth |
| MSG-005 | Resolve credential references safely | OWNER_ACTION_REQUIRED | Dedicated Messenger App Secret unavailable through current credential API; no WhatsApp secret shared |
| MSG-006 | Create one inactive Messenger workflow | PASS | egAVDlpmlUKA9Tjv, active=false |
| MSG-007 | Implement GET verification | IMPLEMENTED_OFFLINE | Digest comparison, challenge/403 branches, valid/invalid fixtures |
| MSG-008 | Implement POST signature and acknowledgement | IMPLEMENTED_OFFLINE | Raw-body HMAC, 200-before-business, valid/invalid fixtures |
| MSG-009 | Expand events and preserve identity | PASS | All entries/messaging arrays; zero .first() |
| MSG-010 | Implement dedupe/no-amplification | IMPLEMENTED_OFFLINE | Existing row-exists/row-not-exists gate; best effort stated |
| MSG-011 | Reuse shared config/Sheet/AI/memory/parser/routes | PASS | Existing cache/table/Sheet/OpenAI references |
| MSG-012 | Implement send/status/provider handling | IMPLEMENTED_OFFLINE | Page-ID/PSID envelope, window check, ID requirement, no retry |
| MSG-013 | Implement handoff/operator separation | IMPLEMENTED_OFFLINE | Durable writes, distinct operator guard, collision fixture |
| MSG-014 | Implement explicit failures/logging | PASS | Config, unsupported, no-send, provider failure, status/error paths |
| MSG-015 | Organize one readable graph | PASS | 66-node graph, zero sticky notes, zero approximate overlaps, all targets resolve |
| MSG-016 | Run finite structural/offline checks | PASS | Section 7 |
| MSG-017 | Re-read/validate Messenger and prove WhatsApp unchanged | PASS | Final readbacks and validations |
| MSG-018 | Bounded live owner acceptance | OWNER_ACTION_REQUIRED | No approval, credential setup, Page subscription, test recipient, or window |
| MSG-019 | Update export/README/tracker and commit | PASS | dfe39cf contains the build artifacts; 41d5567 records the final acceptance state; no push |

## 7. Finite checks completed

- Candidate live readback: PASS.
- Candidate n8n-local validation: PASS, valid=true, errors=0, warnings=0, 84 valid connections, 148 expressions.
- One candidate workflow with the intended name: PASS.
- Execute Workflow=0 and PostgreSQL=0: PASS.
- Connection target scan: PASS, no missing targets.
- Approximate layout overlap scan: PASS, 0 overlaps.
- .first() scan: PASS, 0 references.
- Webhook multipleMethods/rawBody contract: PASS.
- AI Agent/model/memory/parser/fixer links: PASS.
- GET valid challenge and invalid verification fixtures: PASS.
- POST valid and invalid signature fixtures: PASS.
- Two-entry/two-customer fixture: PASS; keys stayed separate.
- Messenger envelope fixture: PASS; Page-ID URL and recipient.id=PSID, no WhatsApp envelope.
- Provider success/failure fixtures: PASS; success requires both provider IDs and failure is failed.
- Redelivery key stability fixture: PASS.
- Operator separation and customer-collision fixtures: PASS.
- Real Meta/Page/customer acceptance: NOT RUN.
- Credential validity, Page permissions/subscription, provider delivery, customer acceptance: NOT PROVEN.
- Race-safe exactly-once: NOT PROVEN.

## 8. Owner actions

1. Attach a dedicated n8n Crypto credential named Messenger App Secret only to 02 · Messenger Verify HMAC and 08 · Messenger POST HMAC. Never attach WhatsApp App Secret.
2. Privately compute the lowercase hex HMAC-SHA256 digest of the approved verify token using that App Secret. Store only the 64-character digest as messengerVerifyTokenHmac in the approved Config/cache source. Never paste the raw token anywhere in this repository or chat.
3. Add and sync non-secret Messenger keys messengerOn, messengerPageId, messengerGraphApiVersion, messengerWebhookPath=fb-messenger-v1, and messengerAdminPsid in the existing Config source. Keep messengerOn=false until acceptance.
4. Verify messenger-mybiz-bot is the approved Page access-token credential and verify the Page’s current Messenger messaging task/permissions.
5. Configure Meta callback URL to the production n8n URL ending in /webhook/fb-messenger-v1, use the same private verify token, subscribe the Page to messages, and approve one bounded test Page/customer/time window.
6. Re-read the candidate after setup. Publish/activate only after explicit owner approval; do not change the WhatsApp Golden.

## 9. Guarantees and limits

- Status is built and structurally/offline validated, not production-verified.
- Dedupe is BEST_EFFORT_NOT_EXACTLY_ONCE because current Data Tables do not prove a race-safe atomic claim.
- One logical reply has one send attempt and no automatic generic-error retry.
- Provider success and customer delivery are different facts; green n8n execution is not customer acceptance.
- Existing inactive historical Messenger workflows are not deleted or modified.
- Media and proactive/follow-up behavior are deferred/not proven.
- No raw token, App Secret, Page token, phone number, PSID value, or other secret was added to local files, workflow JSON, Git, logs, screenshots, or the final report.

## 10. Final release state

MESSENGER_FINAL_STATUS: READY_FOR_BOUNDED_OWNER_ACCEPTANCE
MESSENGER_WORKFLOW_ID: egAVDlpmlUKA9Tjv
MESSENGER_VERSION_ID: 67223b7c-6606-4840-a604-1e67503346c0
MESSENGER_ACTIVE: false
EXECUTE_WORKFLOW_NODES: 0
POSTGRESQL_NODES: 0
WHATSAPP_GOLDEN: 2pCu0eK2LPUGQngX — unchanged: true
DEDUPE_GUARANTEE: BEST_EFFORT_NOT_EXACTLY_ONCE
LIVE_ACCEPTANCE: NOT_RUN
CREDENTIAL_SETUP: OWNER_ACTION_REQUIRED
COMMITS: dfe39cf feat(messenger): build single workflow beside WhatsApp Golden; 41d5567 docs(messenger): record final acceptance state
NO_PUSH: true

## 11. File and governance decision

- No AGENTS.md change required.
- The master prompt remains the complete reusable build prompt.
- The workflow export and README are under real-workflows/messenger-ai-agent/v1.0.0-candidate/.
- The project-directory plan is a pointer to this canonical tracker; no second evidence ledger is maintained.
- Graphify update completed after local files were finalized; generated output is current.
- Stage only Messenger files, this tracker, and scoped generated graph output. Preserve unrelated deleted prompts and the stale WhatsApp export.

## 12. Next-session handoff

Read this tracker first, then the master prompt, then current live Messenger and WhatsApp readbacks. The next action is owner credential/config/Page setup followed by one bounded acceptance. Keep the candidate inactive until approval. Do not create another Messenger workflow or plan file. Never touch workflow 2pCu0eK2LPUGQngX.
