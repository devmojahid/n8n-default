# Facebook Messenger Automation — Canonical Build and Handoff Tracker

> Current audit update: **2026-10-09 — NO-GO for production acceptance/cutover.** See section 18 and the linked audit report. Historical readiness labels below are not current release approval.

Last updated: 2026-08-28 15:49:09 +06
Branch: main
Pre-migration repository HEAD: f5acef5
Focused commit subject: fix(messenger): remove WhatsApp HMAC credential binding (`HEAD`)
NO_PUSH: true

This is the only canonical Messenger tracker. The project-directory plan pointer, the user-supplied v1.0.1 planning documents, and historical exports are comparison/context material; they are not additional ledgers or operational workflows.

## 1. Mission and source-of-truth hierarchy

Build one clean, inactive, production-oriented Facebook Messenger workflow beside the protected WhatsApp Golden. Preserve the v1.0.0 canvas language and add only the behavior needed for proven WhatsApp parity and the Messenger transport contract.

Authority for this work was applied in this order:

1. Current user scope and the Messenger mission.
2. Current live n8n-local readback for workflow structure, state, credentials-by-reference, and Data Tables.
3. Runtime evidence, where available; no live customer/provider evidence was authorized.
4. Live node schemas and current n8n-docs/Context7 references.
5. Official Meta Messenger documentation and Meta-maintained Postman collections.
6. Current repository plans, exports, lessons, and the supplied screenshot as comparison evidence.
7. Model memory only when the current sources did not answer a question.

Important conflicts were not merged silently:

- The live WhatsApp Golden readback is 171 graph nodes, 202 valid edges, and zero child/PostgreSQL nodes. A stale untracked WhatsApp export reported 98 nodes and eight child calls; the live readback wins and the stale export was not staged.
- The existing Messenger tracker and v1.0.0 README recorded a clean validation result. Fresh strict validation found the v1.0.0 delay-type error, so those old claims are superseded here.
- The supplied Facebook workbook is a separate source workbook from the WhatsApp workbook. Its screenshots show the workbook ID and tab IDs; the candidate now selects the named tabs from that Facebook workbook directly. The private workbook and complete headers still require owner confirmation through the n8n Google credential.
- The shared `wa_config_cache` remains WhatsApp-owned. Messenger reads only its explicitly scoped `__messengerBotOnOverride` row and does not consume or change the WhatsApp `sheetId` or `__botOnOverride` rows.
- Meta developer pages were rate-limited during research. The official Meta Messenger Webhooks and Messenger Platform Postman collections were used for the current contract; no community workaround overrode official behavior.
- Context7 resolved `/n8n-io/n8n-docs`. A Meta Context7 resolution was not relied on for vendor truth.

## 2. Tool, agent, and skill record

- Local management MCP: `n8n-local`, health/readback/validation/create/partial-update tools available; health succeeded against the configured n8n instance and reported `https://vibeacademy.cloud`.
- Official n8n documentation MCP: `n8n-docs` used for Webhook, Respond to Webhook, HTTP Request, Google Sheets, Data Table, credentials, error handling, settings, and save/publish behavior.
- Context7: used for current n8n node/documentation contract lookup.
- Multi-agent execution: available. Exactly three read-only specialists were requested with `gpt-5.6-luna` and maximum available effort. Specialist A timed out without a usable result; specialist B returned the Meta/n8n contract; specialist C returned an initial pre-build challenge report and its post-build follow-up did not finish within the bounded wait. No specialist wrote to the repo or n8n. The root post-build review was performed from a fresh local readback.
- Relevant skills read and applied: automation-bootstrap, graphify, mcp-evidence-router, n8n-mcp-tools-expert, n8n-node-configuration, n8n-expression-syntax, n8n-code-javascript, n8n-error-handling, n8n-validation-expert, n8n-workflow-patterns, n8n-agents, n8n-binary-and-data, n8n-subworkflows, n8n-multi-instance, whatsapp-cloud-api, safe-change-protocol, release-acceptance, incident-learning, and Context7 MCP guidance.
- Graphify: initial scoped query completed; `graphify update .` completed after the repository artifacts were written. Temporary fixture files were removed.

## 3. Protected WhatsApp Golden baseline

- ID: `2pCu0eK2LPUGQngX`
- Name: `WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`
- Active: `true`
- Active/live version: `89536f00-c9fb-49f4-8d6c-8ef348b2fb10`
- Full live graph: 171 nodes, all 171 enabled; 202 valid connections; 143 connection sources.
- Strict validator view: 165 executable nodes, 202 valid connections, 515 expressions; `valid=false` only because three existing Wait nodes use string `amount` values (`⏳ Debounce`, `⏳ Human Delay`, `🔔 Alert · ⏳ Human Delay`). This workflow was not repaired.
- Execute Workflow/child calls: 0.
- PostgreSQL nodes: 0.
- Webhook: `⚡ WhatsApp Webhook`, path `whatsapp-inbound`, raw body enabled, response-node mode.
- Read-only guarantee: no save, rename, activation, deactivation, publish, archive, delete, layout, credential change, or Data Table write was performed on WhatsApp.

## 4. Messenger baselines and candidate

### v1.0.0 rollback/reference baseline

- ID: `egAVDlpmlUKA9Tjv`
- Name: `FB Messenger · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`
- Active: `false`; active version: `null`; unpublished.
- Draft version: `67223b7c-6606-4840-a604-1e67503346c0`
- Full graph: 66 nodes, all enabled; 84 valid connections; 43 connection sources.
- Strict validation: `valid=false`, one existing error (`44 · Human Delay` string amount), 34 warnings, 148 expressions.
- Execute Workflow/child calls: 0; PostgreSQL nodes: 0.
- Webhook: multiple-method `01 · Messenger Webhook`, path `fb-messenger-v1`, raw body enabled.
- Preserved baseline export: [v1.0.0 baseline JSON](../real-workflows/messenger-ai-agent/v1.0.0-baseline/FB-MESSENGER-CUSTOMER-AUTOMATION.json)
- This workflow was not changed, called, deleted, or re-laid out.

### v1.0.1 operational candidate

- ID: `Y2PjUf1n7qsvk8VW` (new n8n-generated ID)
- Name: `FB Messenger · Customer Automation Control Plane — v1.0.1 (CANDIDATE)`
- Draft version: `06aeaed8-444d-418f-9244-7b8494fb4126`
- Active: `false`; active version: `null`; unpublished.
- Full graph: 111 nodes, all enabled; 135 valid connections; 91 connection sources.
- Execute Workflow/child calls: 0.
- PostgreSQL/database/queue/Redis nodes: 0.
- Webhook: multiple-method `01 · Messenger Webhook`, path `fb-messenger-v1`, raw body enabled, response-node mode.
- Strict n8n-local validation: `valid=true`, 0 errors, 135 valid connections, 225 expressions, 48 non-fatal recommendations.
- Runtime-profile validation: `valid=true`, 0 errors, 0 warnings.
- Versioned export: [v1.0.1 workflow JSON](../real-workflows/messenger-ai-agent/v1.0.1-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json)
- Candidate README: [v1.0.1 README](../real-workflows/messenger-ai-agent/v1.0.1-candidate/README.md)

The strict recommendations are dispositioned, not hidden: Code-node throw notices are expected validator guidance and the candidate has explicit guards plus 33/34 Code nodes with bounded `onError`; the webhook response notice is a heuristic reviewed against the explicit Respond-to-Webhook branches; Sheet locator/value-format notices concern dynamic resource metadata or UI hints; type-version, long-chain, missing AI tools, and maintainability suggestions are non-blocking for this no-child single-workflow scope. No strict validation error remains.

## 5. Shared contracts and storage

The candidate uses the supplied Facebook workbook for Messenger merchant configuration, knowledge/catalog context, and Messenger logging, while retaining the existing approved n8n Data Tables for lightweight runtime state. No new Sheet, database, queue, Redis store, custom API, or credential was created.

- Facebook workbook ID configured in all sheet-dependent nodes: `1qOmapCEO9DRzNXx8_SSGzdmnQSQK0kFpn_2y-QNdOac`.
- Direct Facebook workbook reads: `03 · Read Messenger Verify Config` and `13a`–`13d` for `Config`, `Quick_Replies`, `Knowledge`, and `Products`.
- Direct Facebook workbook writes: `56 · Log Conversation` to `Conversations_Log` and `58 · Save Lead` to `Leads`; both use explicit `USER_ENTERED` value input and `onError=stopWorkflow`.
- All five Facebook workbook reads (`03`, `13a`–`13d`) use `onError=stopWorkflow`; a missing/private sheet cannot silently become an empty successful context.
- The screenshots prove the workbook title, ID, and visible tabs/headers for the supplied workbook. Private credential access and every row-1 header must be confirmed by the owner before acceptance. The visible compatibility headers include `Config: key,value,description` and `Conversations_Log: timestamp,wa_id,name,direction,kind,content,intent,language,tier,handled_by`.
- Existing Data Tables reused: `wa_dedupe`, `wa_buffer`, `wa_state`, `wa_customer_leases_p3`, `wa_provider_context_p4`, `wa_errors`, `wa_config_cache`, `wa_handoffs`, `wa_message_status`, `wa_alert_events_p3`, `wa_admin_audit_p3`, and `wa_admin_confirmations_p3`.
- `wa_config_cache` is not redirected. Messenger reads only the scoped `__messengerBotOnOverride` row; WhatsApp `sheetId`, `__botOnOverride`, and other WhatsApp cache rows remain untouched.
- Existing compatible credential references remain by name only: `messenger-mybiz-bot`, `OpenAI account 156`, and `Google Sheets account`. The previously saved `WhatsApp App Secret` reference was removed from both Messenger HMAC nodes; no secret value was read or stored. The owner must bind a dedicated Messenger Crypto credential and grant the Google credential access to the separate Facebook workbook.
- AI wiring remains visible: Messenger prompt to AI Agent, OpenAI model links, memory link, structured-output parser, and parser utility model.
- Messenger keys are channel-qualified: `messenger:<page_id>:<psid>` for customers and `messenger:<page_id>:<mid>` for events/provider IDs. The Facebook workbook’s legacy `wa_id`/`wamid` headers carry only those qualified compatibility values, never WhatsApp phone identities.

## 6. Graph implementation zones

The existing v1.0.0 visual layout was preserved. New nodes are placed in bounded adjacent lanes rather than scattering or redesigning the canvas.

| Zone | Implemented nodes and behavior |
|---|---|
| 01–02 Webhook/verification | `01`, `02`, `04`–`06`: GET mode/token/digest/challenge gate and bounded invalid response |
| 02 Raw-body signature | `07`–`11`: binary raw-body HMAC-SHA256, header comparison, fast acknowledgement, invalid-signature stop |
| 03 Expansion/identity | `14`: every entry and messaging event expanded independently; customer, Page, status, echo, postback, attachment, and unsupported classification |
| 04 Dedupe/burst/lease | `16`–`18`, `20`, `66`–`73`, `76`–`82`: duplicate no-op, bounded buffer/debounce/drain/winner, channel-qualified lease and release |
| 05 Config/Sheet | `03`, `13a`–`13d`, `19`, `56`, `58`: direct Facebook workbook reads/logging; only the scoped Messenger override comes from the existing runtime table |
| 06 State/admin/handoff | `21`–`24`, `26`–`36`, `83`–`89`, `101`–`104`: state, opt-out, admin confirmation/audit, operator separation, collision checks, case lifecycle |
| 07 Deterministic layer | `74`, `75`: configured greetings/Quick Replies, product/list/price/stock, FAQ/policy, clarification before LLM |
| 08 AI | `37`, `42`, `43`: compatible Agent/model/memory/parser, current-turn prompt, output safety and human classification |
| 09 Final gate | `90`–`93`: final state/ownership/window/policy recheck and truthful no-send outcome |
| 10 Send experience | `44`, `46`–`50`, `94a`–`94b`: bounded delay, mark-seen, typing on/off, one Messenger send attempt |
| 11 Provider/status | `52`–`55`, `60`, `64`, `95`–`98`: ID-correlated accepted/failure handling and monotonic status reconciliation |
| 12 Observability | `59`, `61`–`65`, `81`, `88`, `93`, `98`: explicit unsupported/config/provider/state/status outcomes and approved logs |

## 7. Initial-plan parity matrix

| Module | Status | Evidence/disposition |
|---|---|---|
| Conversation engine | PARITY_IMPLEMENTED | Shared Sheet context, deterministic layer, AI Agent, memory, current-turn prompt, multi-item burst consolidation |
| Media intelligence | DEFERRED_BY_REFERENCE_SCOPE | No live WhatsApp proof plus no complete current Messenger media contract was available; attachments take an explicit unsupported path |
| Human handover | CHANNEL_ADAPTED | Messenger PSID/Page operator separation, active case/alert/resolve/resume paths, state pause, and final ownership veto |
| Reply optimization | CHANNEL_ADAPTED | Messenger Quick Replies, mark-seen, typing on/off, bounded delay, deterministic-before-AI, one logical send |
| Follow-up/engagement | DEFERRED_BY_REFERENCE_SCOPE | No proven live WhatsApp proactive behavior; no scheduler/polling/proactive sender added |
| Automation controls | CHANNEL_ADAPTED | Messenger-specific global/customer switches, opt-out, admin confirmation, pause/resume, state keys |
| Business training | CHANNEL_ADAPTED | Facebook workbook `Config`, `Quick_Replies`, `Knowledge`, and `Products` are read directly; business/tone/language values remain Sheet-driven |
| Setup/security/infrastructure | OWNER_ACTION_REQUIRED | GET/POST gates are built; dedicated Messenger App Secret, Page configuration, and Meta subscription remain owner setup |
| Account safety | CHANNEL_ADAPTED | Window/policy gate, bounded delay, no generic retry, provider ID checks, explicit failure paths |
| Storage/customization | CHANNEL_ADAPTED | Separate Facebook workbook is the Messenger merchant source; existing Data Tables/runtime AI references remain shared-compatible and channel-qualified; concurrency boundary explicitly recorded |

## 8. Known gap disposition

| Task | Status | Implementation/readback evidence |
|---|---|---|
| M-PAR-001 Burst buffer/debounce/drain/winner | IMPLEMENTED_AND_VALIDATED_OFFLINE | `66`–`73`; all buffer rows remain item-qualified; bounded wait and merge; 35-assertion replay passed |
| M-PAR-002 Lease/final ownership veto | IMPLEMENTED_AND_VALIDATED_OFFLINE | `76`–`82`, `90`–`93`; busy lease and final opt-out/owner veto replay passed |
| M-PAR-003 Deterministic Quick/Product/FAQ | IMPLEMENTED_AND_VALIDATED_OFFLINE | `74`, `75`, `25`; greeting, product, list, FAQ, ambiguity, unknown-product tests passed |
| M-PAR-004 AI parity/output safety | IMPLEMENTED_AND_VALIDATED_OFFLINE | `19`, `37`, `42`, `43`; AI links read back; safe fallback and no-bypass routing passed |
| M-PAR-005 Admin auth/confirmation/audit | IMPLEMENTED_AND_VALIDATED_OFFLINE | `22`, `26`, `83`–`89`; exact admin PSID, confirmation consumption, pause/route, unauthorized, audit paths tested |
| M-PAR-006 Handoff lifecycle | IMPLEMENTED_AND_VALIDATED_OFFLINE | `29`–`36`, `101`–`104`; new/duplicate/resolve/operator-collision/language fixtures passed |
| M-PAR-007 Provider/status reconciliation | IMPLEMENTED_AND_VALIDATED_OFFLINE | `52`–`60`, `64`, `95`–`98`; accepted/missing-ID/failure and monotonic status fixtures passed |
| M-PAR-008 Messenger send/policy guard | OWNER_ACTION_REQUIRED | `25`, `44`, `46`–`50`, `94`; current Page/PSID envelope, 24-hour/window guard, typing, one attempt built; live credentials/Meta acceptance remain |
| M-PAR-009 Media decision | DEFERRED_BY_REFERENCE_SCOPE | `14` explicit attachment/unsupported classification; no speculative download/send |
| M-PAR-010 Follow-up/proactive decision | DEFERRED_BY_REFERENCE_SCOPE | No scheduler, polling worker, or proactive sender; reference behavior not proven |
| M-PAR-011 State/config/Sheet parity | READY_FOR_BOUNDED_OWNER_ACCEPTANCE | `03`, `13a`–`13d`, `21`, `22`, `56`, `58`, `66`–`82`; direct Facebook workbook source/logging, scoped runtime override, qualified keys, and existing tables read back. Private credential access and full headers require owner confirmation. |
| M-PAR-012 Error/observability parity | IMPLEMENTED_AND_VALIDATED_OFFLINE | Explicit config/signature/unsupported/no-send/provider/status/error routes; errors stop or persist visibly; no error child workflow |

## 9. Messenger contract implemented

### GET verification

- Webhook accepts GET/POST at `fb-messenger-v1`.
- The incoming verify token is HMAC-checked against a configured private digest.
- Only `hub.mode=subscribe`, nonempty challenge, and matching lowercase hex digest return the exact challenge.
- Invalid verification follows an explicit non-success response.
- Raw verify token is not in workflow JSON, Git, logs, Sheets, screenshots, or chat.

### POST intake

- Raw body is retained before business parsing and checked against `X-Hub-Signature-256` with HMAC-SHA256.
- Invalid signature stops before business processing.
- Valid delivery is acknowledged before heavy work.
- All `entry[]` and `messaging[]` items are expanded independently.
- Customer messages, postbacks/quick replies, delivery, read, owner echoes, attachments, unsupported events, and config errors have explicit routes.
- No `.first()` identity selection exists.

### Identity and isolation

- Page/PSID direction is event-kind-specific; delivery/read/echo events are not treated as inbound customer messages.
- Carry fields include channel, Page ID, PSID, mid/event key, timestamp, event kind, customer key, trace ID, config snapshot ID/version, and context contract version.
- Page allowlist is fail-closed.
- Customer/operator collision is rejected.
- All Data Table compatibility keys are Messenger-qualified.

### Outbound and status

- URL is built from configured Graph version and Page ID: `https://graph.facebook.com/<version>/<page_id>/messages`.
- Recipient is `recipient.id=PSID`; payload uses Messenger `messaging_type=RESPONSE` and text/Quick Replies only.
- Quick Replies are bounded to the current supported shape and maximum 13.
- Mark-seen and typing actions are bounded and typing-off is explicit.
- Messaging-window guard records a truthful no-send outcome when closed or unconfigured.
- A provider result is accepted only with a 2xx response plus both expected message and recipient identifiers.
- Delivery/read events are separate from AI processing and use a monotonic accepted/sent/delivered/read/failed reconciliation rule.
- No generic provider retry is used; each logical send has `max_attempts=1`.

## 10. Finite validation evidence

### Structural/static

- Candidate full readback: PASS, 111/111 enabled, 135 valid edges, 91 connection sources, zero missing critical targets, zero duplicate names.
- Strict n8n-local validation: PASS, valid=true, errors=0; 48 non-fatal recommendations dispositioned in Section 4.
- Runtime-profile validation: PASS, valid=true, errors=0, warnings=0.
- Candidate has zero Execute Workflow/child references, zero PostgreSQL/database/queue/Redis nodes, zero `.first()` calls, no raw secret literal, no WhatsApp `phone_number_id`/`messaging_product` outbound fields, no critical orphans. All seven Google Sheets nodes point to the supplied Facebook workbook ID; no old WhatsApp sheet ID is present in the candidate export.
- AI model/memory/parser links and key branch destinations read back.
- Code syntax check: PASS, 34/34 candidate Code-node bodies passed `node --check`.
- Graphify update: PASS, completed after artifact writes.
- WhatsApp post-build readback: PASS, same protected ID/name/active/live version/171-node/202-edge metadata; no WhatsApp write.

### Offline contract fixtures

- Main contract harness: 35/35 assertions passed.
- Admin/handoff/language harness: 8/8 assertions passed.

Covered assertions include:

- valid/invalid GET verification;
- valid/invalid raw-byte POST HMAC;
- multiple Page entries and messaging events;
- Page/PSID isolation and channel-qualified keys;
- duplicate/redelivery no-amplification;
- bounded burst consolidation;
- two customer isolation;
- greeting/Quick Reply, product, product list, FAQ, ambiguous and unknown product behavior;
- opt-out route;
- Messenger send envelope, PSID recipient, no WhatsApp outbound fields, closed-window no-send;
- accepted provider response, missing-ID rejection, HTTP failure visibility, one attempt;
- delivery/read status normalization and monotonic reconciliation;
- final ownership veto;
- AI failure safe fallback;
- admin confirmation/consumption, target pause, unauthorized command, language inputs;
- handoff new/duplicate/resolve and operator collision;
- deferred media input handling.

No fixture called Meta, n8n provider HTTP side effects, Page subscriptions, or customer messages.

## 11. Task ledger

| ID | Status | Evidence |
|---|---|---|
| MSG-001 Source lock and protected WhatsApp read-only baseline | IMPLEMENTED_AND_VALIDATED_OFFLINE | Sections 1 and 3; live readbacks, no mutation |
| MSG-002 Read relevant plans, exports, lessons, skills, and screenshot comparison | IMPLEMENTED_AND_VALIDATED_OFFLINE | Source list and skill record above |
| MSG-003 Use n8n-local, n8n-docs, Context7, official Meta research | IMPLEMENTED_AND_VALIDATED_OFFLINE | Section 2 and official sources below |
| MSG-004 Preserve v1.0.0 baseline before write | IMPLEMENTED_AND_VALIDATED_OFFLINE | [v1.0.0 baseline JSON](../real-workflows/messenger-ai-agent/v1.0.0-baseline/FB-MESSENGER-CUSTOMER-AUTOMATION.json) |
| MSG-005 Create separate inactive v1.0.1 candidate | IMPLEMENTED_AND_VALIDATED_OFFLINE | Candidate ID/state/graph in Section 4 |
| MSG-006 Inline parity without child workflow/PostgreSQL | IMPLEMENTED_AND_VALIDATED_OFFLINE | Sections 6–8; zero forbidden nodes/references |
| MSG-007 Implement Messenger transport/identity/signature/window | IMPLEMENTED_AND_VALIDATED_OFFLINE | Section 9 and 35 contract assertions |
| MSG-008 Implement state/dedupe/burst/lease/admin/handoff | IMPLEMENTED_AND_VALIDATED_OFFLINE | Sections 6–8 and 8 admin/handoff assertions |
| MSG-009 Implement deterministic and AI parity | IMPLEMENTED_AND_VALIDATED_OFFLINE | Sections 6–8 and deterministic/AI fixture assertions |
| MSG-010 Implement provider/status/error paths | IMPLEMENTED_AND_VALIDATED_OFFLINE | Sections 6, 9, and provider/status assertions |
| MSG-011 Preserve UI clarity and update graph | IMPLEMENTED_AND_VALIDATED_OFFLINE | Existing positions preserved; graphify update completed |
| MSG-012 Candidate export and README | IMPLEMENTED_AND_VALIDATED_OFFLINE | [v1.0.1 JSON](../real-workflows/messenger-ai-agent/v1.0.1-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json), [README](../real-workflows/messenger-ai-agent/v1.0.1-candidate/README.md) |
| MSG-013 Independent post-build release review | IMPLEMENTED_AND_VALIDATED_OFFLINE | Fresh candidate/WhatsApp readback; all static critical checks pass; owner gates remain |
| MSG-014 Dedicated credential/Page/Meta acceptance | OWNER_ACTION_REQUIRED | Exact owner steps in Section 12 |
| MSG-015 Focused local commit/no push | IMPLEMENTED_AND_VALIDATED_OFFLINE | Focused Facebook-workbook migration plus candidate-only HMAC isolation are committed locally at `HEAD` with subject `fix(messenger): remove WhatsApp HMAC credential binding`; no push |
| MSG-016 Facebook workbook isolation migration | IMPLEMENTED_AND_VALIDATED_OFFLINE | `03`, `13a`–`13d`, `14`, `56`, `58`; all seven Google Sheets nodes read back with the supplied Facebook workbook ID, explicit `stopWorkflow`, and v1.0.1 diagnostics; candidate remains inactive |
| MSG-017 Facebook workbook access/header contract | OWNER_ACTION_REQUIRED | The private workbook could not be authenticated through the available probe/connector; owner must grant `Google Sheets account` access and confirm tabs/row-1 headers before acceptance |
| MSG-018 Messenger HMAC credential isolation repair | IMPLEMENTED_AND_VALIDATED_OFFLINE | Live filtered readback after candidate-only update confirms both `02 · Messenger Verify HMAC` and `08 · Messenger POST HMAC` have no WhatsApp credential reference; strict/runtime validation remain valid; owner must bind a dedicated Messenger Crypto credential |

## 12. Exact owner actions before bounded acceptance

1. Close or hard-refresh any stale n8n workflow-editor tab before opening the candidate. Do not let an old editor overwrite the API-saved draft.
2. Share the separate Facebook workbook with the Google account behind `Google Sheets account` with edit access. Confirm the tabs `Config`, `Quick_Replies`, `Knowledge`, `Products`, `Conversations_Log`, and `Leads` exist.
3. Confirm the row-1 headers before testing: `Config` = `key,value,description`; `Quick_Replies` = `id,trigger_phrases,match_type,reply_text,language,active`; `Knowledge` = `question,answer,keywords,category,active`; `Products` = `id,name,price,currency,description,image_urls,stock,category,active`; `Conversations_Log` = `timestamp,wa_id,name,direction,kind,content,intent,language,tier,handled_by`; `Leads` = `timestamp,wa_id,name,contact,intent,score,tier,notes`. Adapt only if the live contract proves a different header set and update the mappings together.
4. Remove any raw `verifyToken`, App Secret, Page access token, or other secret from the Facebook Config sheet. Keep only the approved verify-token digest/configuration key; never place raw secrets in the workflow, Sheet, logs, Git, screenshots, or chat.
5. Configure a dedicated Messenger App Secret through the approved current n8n credential/secret mechanism and bind it only to `02 · Messenger Verify HMAC` and `08 · Messenger POST HMAC`. Do not reuse the WhatsApp App Secret. The current credential-management endpoint was not available for safe creation, so no credential was guessed.
6. Privately derive the lowercase 64-character HMAC-SHA256 digest for the Meta verify token with that App Secret and store only the digest/configuration in the approved Facebook Config contract.
7. Configure the Facebook Config source with `messengerOn`, `messengerPageId`, `messengerGraphApiVersion`, `messengerWebhookPath=fb-messenger-v1`, `messengerAdminPsid`, and approved timing/window values. Keep `messengerOn=false` until acceptance.
8. Confirm `messenger-mybiz-bot` is the approved Page access-token credential, with the Page messaging task/permissions required by the current Meta contract. Do not paste or expose the token.
9. Confirm the current supported Graph API version at acceptance time; the candidate reads the configured value and does not silently assume a current version.
10. Confirm the callback URL in the n8n UI for path `fb-messenger-v1`. The health readback reported base `https://vibeacademy.cloud`; the expected URL is that verified base plus `/webhook/fb-messenger-v1`, subject to owner confirmation.
11. Complete Meta callback verification and subscribe the intended Page to the required Messenger webhook fields using the private verify token.
12. Provide one approved test PSID, bounded date/time window, operator destination, and owner approval for real sends. Test GET verification and POST event handling separately.
13. After setup, re-read the inactive candidate, validate again, and publish/activate only under explicit owner approval. Verify provider acceptance, delivery/read status, customer result, handoff, opt-out, and rollback behavior. Do not modify WhatsApp.

## 13. Guarantee and acceptance boundary

- Dedupe and lease sequences use existing n8n Data Tables. They are deterministic and bounded but not atomic transactions.
- The recorded guarantee is `BEST_EFFORT_NOT_EXACTLY_ONCE`. The workflow does not claim exactly-once delivery, zero loss, perfect concurrent ownership, or 100% production proof.
- Provider accepted, provider delivered/read, n8n green execution, and customer acceptance remain separate facts.
- Media and proactive/follow-up behavior are intentionally deferred by reference scope.
- No Messenger App Secret credential was created or read, and no live Page subscription, customer message, provider response, or customer acceptance was obtained in this session. The incorrect WhatsApp credential reference was removed from the Messenger candidate only.

## 14. Final release decision

ALL_IN_SCOPE_TASKS_CLOSED — READY_FOR_BOUNDED_OWNER_ACCEPTANCE

This means the safe repository work, single-workflow implementation, live structural readback, offline fixtures, exports, and tracker are complete. It does not mean production acceptance or customer delivery has been proven.

- Candidate: `Y2PjUf1n7qsvk8VW`
- Version: v1.0.1 candidate, draft `06aeaed8-444d-418f-9244-7b8494fb4126`
- State: inactive/unpublished
- Graph: 111 enabled nodes, 135 valid connections
- Commit: `fix(messenger): remove WhatsApp HMAC credential binding` (`HEAD`; exact hash is reported in the handoff)
- Push: none

## 15. Official/current sources consulted

- Meta Messenger Webhooks: https://developers.facebook.com/documentation/business-messaging/messenger-platform/webhooks
- Meta Messenger Send API: https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages
- Meta Messenger API collection: https://www.postman.com/meta/messenger-platform-api/documentation/iyp204x/messenger-platform-api
- Meta Messenger Webhooks collection: https://www.postman.com/meta/messenger-platform-api/folder/22794852-b5d97624-14d8-4e67-a2e4-529add49ca58
- n8n Webhook: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook
- n8n Respond to Webhook: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.respondtowebhook
- n8n HTTP Request: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest
- n8n Google Sheets: https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.googlesheets
- n8n Data Table rows: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.datatable/rows
- n8n error handling: https://docs.n8n.io/build/flow-logic/handle-errors-gracefully
- n8n save/publish: https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows
- n8n MCP reference: https://docs.n8n.io/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference
- Google Sheets API concepts and workbook/tab IDs: https://developers.google.com/workspace/sheets/api/guides/concepts
- Google Sheets value input options: https://developers.google.com/workspace/sheets/api/reference/rest/v4/ValueInputOption
- Google Sheets append values: https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/append
- Context7 library: `/n8n-io/n8n-docs`

## 16. Next-session handoff

Read this tracker first, then the v1.0.1 README/export and current live candidate. Confirm Facebook workbook access and headers, configure owner credentials/Config/Page setup, re-read and validate, then run one bounded approved acceptance. Keep the candidate inactive until approval. Do not create another Messenger workflow or tracker. Never touch `2pCu0eK2LPUGQngX`.

## 17. 2026-08-30 live Google Sheets quota incident and bounded repair

This section supersedes the historical inactive-state handoff above for current runtime state.

- Live target: `Y2PjUf1n7qsvk8VW`, active/published version
  `2251e989-d5e3-4bf2-b6d7-dfcd5593127a`; 111 enabled nodes and 135 valid
  connections. WhatsApp workflow `2pCu0eK2LPUGQngX` was not modified.
- Customer symptom: Messenger accepted inbound `Hi` events but sent no reply. Execution `7473384`
  failed at `13b · Read Messenger Quick Replies`; executions `7446850` and `7448112` failed at
  `13c · Read Messenger Knowledge`.
- Provider/runtime evidence: Google Sheets returned HTTP `429`, `RESOURCE_EXHAUSTED`, quota
  `ReadRequestsPerMinutePerUser`, limit 60 read requests per minute per user/project. This was not a
  Meta Messenger sending limit.
- Verified amplification: `13a` emitted 61 Config rows. With downstream Sheet nodes configured with
  `executeOnce=false`, `13b` ran against every input item and emitted 305 rows (`61 × 5`), after
  which `13c` attempted the next read against that multiplied input stream. One inbound message
  could therefore exhaust the minute quota by itself.
- Bounded repair: set `executeOnce=true` on `13a`, `13b`, `13c`, and `13d` only. Sheet IDs, tab
  names, credentials, parameters, node positions, connections, Messenger routing, and WhatsApp were
  unchanged. Pre-change rollback pointer: version-history entry `1050`; repair entry: `1051`.
- Verification: live readback shows all four nodes with `executeOnce=true`; active version changed
  from `2d9191d8-7826-41eb-b940-eafa9c003420` to
  `2251e989-d5e3-4bf2-b6d7-dfcd5593127a`. Runtime-profile validation is valid with 0 errors,
  135/135 valid connections, and four expected execute-once notices.
- Acceptance boundary: structural/live configuration repair is published. A fresh signed Meta
  customer-message execution and observed Messenger reply are still required for runtime and
  customer acceptance; no synthetic unsigned request can prove that path.
- Follow-up architecture: do not add short blind retries for this fixed fan-out. For higher traffic,
  move Config/Quick Replies/Knowledge/Products to a scheduled cached snapshot or Data Table-backed
  hot path so customer messages do not perform four live Sheet reads each.

## 18. 2026-10-09 — live readback and production-readiness audit

Current objective: understand completed behavior and gaps, retain one complete operational Messenger workflow, and protect the published Messenger/WhatsApp systems during review.

- Target verified through `n8n-local`: `https://vibeacademy.cloud`.
- v1.0.1 `Y2PjUf1n7qsvk8VW` remains active/published at `2251e989-d5e3-4bf2-b6d7-dfcd5593127a`, 111 nodes / 135 connections. Saved and published nodes/connections match.
- v1.0.2 `ZSKPOlm1YpkAw9Sn` remains inactive/unpublished at draft `b500c61b-7ccc-464e-8bbb-02e6d01512b6`, 121 nodes / 146 connections. Its error helper is `ovcmZmLn9xQrb6Jd`; config helper is `CNgxCQuHjFc65e5X`. Both are inactive; config producer remains unconsumed.
- Current local main exports match saved node parameters/code/credential references, connections and settings for both versions. Historical AI-edge corruption is not present in this comparison.
- Runtime-profile validation: both main workflows valid, zero errors, four intentional execute-once warnings each. Error/config helpers also validate, with one/four execute-once notices respectively.
- Fresh offline v1.0.2 harness: 35/35 Code bodies compile, **4 safety probes pass / 6 fail**. Failures reproduce default admin routing, duplicate lease admission, delivery/read direction, watermark correlation and reserved global-counter collision. These are not n8n/provider runtime tests.
- Published WhatsApp also uses `wa_state.__global__`, confirming the inactive candidate's counter namespace collision. WhatsApp was read only and not modified.
- Execution listing returned zero retained Messenger runs. Messenger provider-context lookup and Messenger config-cache lookup each returned zero rows. `wa_errors` retains Page-allowlist failures in rows 160/161 from Aug 30/Sep 16. Current private Sheet values were not reread; do not present historical switches/Page IDs as freshly verified.
- Credential-list and built-in audit requests returned HTTP 403. Credential references exist, but validity and instance security posture are unverified. The audit tool's zero-findings summary is not a clean audit because its scan failed. Actual n8n runtime version/mode remain unknown; MCP version is separate.
- Three specialist explorations used relevant skills, graphify, n8n-local, n8n-docs, Context7 and official/community web research. No production mutation, message send, Sheet write, credential change, activation/deactivation or Page change occurred.
- Repository improvements: retained offline defect probes, configuration/tab coverage, full review with **24 grouped findings** and single-workflow architecture/acceptance sequence; redacted one historical plaintext verification token from remediation-plan line 156. No token rotation occurred.
- `graphify update .` completed with AST-only extraction (no LLM/API cost), producing 9,018 nodes and 9,014 edges. Documentation semantic refresh was not performed; use the directly linked audit artifacts for these new findings.

Audit evidence (not replacement trackers):

- [Production-readiness review](../real-workflows/messenger-ai-agent/audit/PRODUCTION-READINESS-2026-10-09.md)
- [Configuration and all 11 Sheet tabs](../real-workflows/messenger-ai-agent/audit/CONFIG-COVERAGE.md)
- [Reproducible safety probes](../real-workflows/messenger-ai-agent/audit/readiness-probes.mjs)

Next implementation should refine the existing inactive candidate: fix proven routing/state/privacy defects, consolidate scheduled cache/error/maintenance lanes, complete promised Sheet/media/follow-up features, and run exact-version acceptance. Same-workflow Error Trigger is documented as supported; it must be tested using automatic errors. Current scope does not authorize production cutover or real-message tests. Preserve legacy helpers and rollback versions until replacement coverage is verified.

**Status: AUDIT_COMPLETE; REMEDIATION_AND_CONSOLIDATION_NOT_IMPLEMENTED; NOT_PRODUCTION_VERIFIED.**

---

## 2026-10-22 → 2026-10-23 — v2.0.0 built, activated, accepted, hardened

Plan of record: [MESSENGER-V2-UPGRADE-PLAN.md](../real-workflows/messenger-ai-agent/MESSENGER-V2-UPGRADE-PLAN.md) · [phase 7](../real-workflows/messenger-ai-agent/plans/phase-7-acceptance.md) · [any-industry design](../real-workflows/messenger-ai-agent/plans/ANY-INDUSTRY-PRODUCT-DESIGN.md)

- Live v1.0.1 `Y2PjUf1n7qsvk8VW`: owner-approved hotfixes 2026-10-22 (Page ID was the App ID; buffer timestamp; date types; lease lock-out; handoff crash; STOP crash; multi-line text; burst duplicates). Still active on `fb-messenger-v1` as rollback; receives no traffic since the callback switch.
- **v2.0.0 `XdUtmM1YSfIRjoWW`** (from v1.0.3 base via `scripts/v2/build.mjs`, 235 nodes): reliability, smart replies (Bangla/Banglish/English, persistent memory), rich UX (chips, product cards, typing, reactions), media (vision, voice), handoff/admin, business (leads, orders, customers, analytics, 24 h follow-ups), acceptance/audit/quality/runtime fixes. 333 offline checks + 10/10 probes; validate 0 errors; published == build.
- Activated 2026-10-22T17:02Z with owner approval; Meta callback → `fb-messenger-v2`, new verify token. 13-message owner acceptance passed (all accepted by Meta, leases released, no crashes).
- New Data Tables: `messenger_turns` Yzi2QOKFb8zt5Yee, `messenger_customers` vNqnVDELqb99uKny, `messenger_events` UrxsHcSozoKcDD5y, `messenger_followups` RtFN44DBEBq6YOvO. Manual setup workflow `FB-03` 9zmhlC834adV9lHm (not run).
- Open: second alert channel, atomic locks, retention, errors-only execution saving after re-test, Bangla voice quality, evals, any-industry roadmap (owner decisions).

**Status: V2_ACTIVE_ON_TEST_PAGE; ACCEPTANCE_PASSED; HARDENING_DEPLOYED; RE-TEST_PENDING.**

### 2026-10-23 — Phase 8: completion against the initial plan
- [phase 8](../real-workflows/messenger-ai-agent/plans/phase-8-completion.md) · guide [SETUP-AND-OPERATIONS-V2.md](../real-workflows/messenger-ai-agent/SETUP-AND-OPERATIONS-V2.md)
- Pushed to live v2 (246 nodes): Hindi, time zone, gpt-4o-transcribe, product photos, Customers-tab AI control + pause columns, policy CRITICAL, retention, all texts/chips in Config. FB-04 Sheet Doctor filled the Config tab (127 rows). Daily_Analytics backfilled for 2026-10-22.
- Open: owner re-test (guide §8), second alert channel (credential), atomic locks, evals, nano-model migration before 2027-04-01.

**Status: V2_ACTIVE; INITIAL_PLAN_FEATURES_DEPLOYED; RE-TEST_PENDING.**

### 2026-10-23 — Phase 9: operations
- [phase 9](../real-workflows/messenger-ai-agent/plans/phase-9-operations.md): business hours, Orders tab (`messenger_orders` ayybD2Wjp3P7R8HN), daily setup-health warnings, chat model gpt-6.1-sol + utility gpt-6-luna (Responses API). Live 254 nodes.
- Owner: guide §2a (Meta app Live + pages_messaging Advanced Access), §2b (publish Google OAuth app + reconnect). Waiting: Telegram token; comment replies need App Review.

**Status: V2_ACTIVE; PHASE_9_DEPLOYED; OWNER_CONSOLE_STEPS_PENDING.**

