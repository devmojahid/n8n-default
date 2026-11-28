# Facebook Messenger v1.0.1 Parity Completion — Master Codex Prompt

> Copy this entire file into a **new Codex session** opened at the n8n repository root. This is an execution prompt, not a request for another audit-only report.

<mission>

You are the lead engineer responsible for completing the Facebook Messenger version of our existing WhatsApp customer-automation system.

Build one clean, maintainable, production-oriented Messenger workflow whose applicable business behavior is the same as the current WhatsApp Golden workflow: the same Google Sheet source of truth, AI agent/model and memory style, structured output, language behavior, business/product/FAQ behavior, quick replies, opt-out, admin controls, human handoff, logging, provider-result handling, customer state, and operational safeguards. Adapt only the transport, identity, webhook, provider, and policy details that are inherently different for Facebook Messenger.

The current Messenger v1.0.0 candidate already has a good visual layout and a useful base. Preserve that clarity. Complete the missing behavior without destroying the existing design or touching WhatsApp.

Finish the safe implementation in this session. Do not stop after making a plan. Do not repeatedly re-run the same audit. Do not claim a feature is complete unless its implementation and the applicable validation are recorded in the canonical tracker.

</mission>

<authoritative_scope>

- **Reference only — never modify:** WhatsApp Golden workflow `2pCu0eK2LPUGQngX`.
- **Messenger baseline:** `FB Messenger · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`, expected ID `egAVDlpmlUKA9Tjv`, expected inactive/unpublished state, expected webhook path `fb-messenger-v1`, expected 66 enabled nodes, expected 84 valid connections, zero child-workflow calls, zero PostgreSQL nodes. Verify every value through live n8n readback; do not trust these numbers blindly.
- **Target result:** one new inactive Messenger candidate, named approximately `FB Messenger · Customer Automation Control Plane — v1.0.1 (CANDIDATE)`, with a new n8n-generated ID. It must contain the complete operational Messenger graph itself.
- The old v1.0.0 candidate is a rollback/reference snapshot. It must not be called by v1.0.1 and must not be deleted. Historical snapshots are not additional operational workflows.
- The uploaded JSON exports, screenshots, old reports, and previous assistant claims are comparison evidence only. Live n8n state is authoritative for workflow structure, version, activation, credentials-by-reference, and connections.
- The current live WhatsApp readback is authoritative for WhatsApp behavior. A downloaded WhatsApp export may be stale; if it conflicts with live readback, record the conflict once and use live readback.

</authoritative_scope>

<non_negotiable_constraints>

1. **Never mutate WhatsApp.** Do not update, save, rename, activate, deactivate, publish, archive, delete, or re-layout workflow `2pCu0eK2LPUGQngX`. Read-only inspection and validation are allowed.
2. **One operational Messenger workflow.** Inline all required behavior into v1.0.1. The Messenger graph must have zero `Execute Workflow`, `Execute Sub-workflow`, child-workflow reference, hidden worker, polling worker, queue worker, or second automation workflow.
3. **No PostgreSQL.** Do not add, request, connect, mention as an implementation dependency, or use PostgreSQL. Do not add another database, Redis, queue, custom API, external service, or mandatory backend. Reuse the existing Google Sheet, existing approved n8n Data Tables, existing compatible n8n credentials, and existing AI nodes/model references.
4. **No second source of truth.** Do not create a new business/config Google Sheet. Reuse the exact current sheet and compatible tabs/headers. If a Messenger-specific column is genuinely required, add it only after inspecting the existing contract and record the smallest additive change.
5. **Secrets stay in credentials.** Never put App Secret, Page access token, verify token, API token, or raw customer identifiers in JSON, Code nodes, Google Sheets, Git, logs, screenshots, prompts, or commit messages. Use n8n credential references and the established approved configuration convention.
6. **Do not copy WhatsApp transport fields.** Messenger uses Page ID, PSID, Messenger message ID (`mid`), Messenger webhook envelope, and Messenger Send API. Never use a WhatsApp phone number, `wa_id`, or `wamid` as a Messenger identity. Existing columns named `wa_id`/`wamid` may only hold explicitly channel-qualified compatibility values if the existing storage contract requires them.
7. **Preserve item identity.** Expand every Page entry and every messaging event without collapsing customers or events. Never use `.first()` to select a customer, event, row, sender, PSID, or message where multiple items can exist.
8. **No false guarantees.** Existing n8n Data Table row reads/writes are not automatically a race-safe transaction. Implement deterministic no-amplification and best-effort dedupe, but do not claim exactly-once delivery, zero loss, perfect concurrency protection, or 100% production proof unless it is actually proven. Record `BEST_EFFORT_NOT_EXACTLY_ONCE` where applicable; this is a known constraint, not a reason to loop or abandon the build.
9. **No live side effects without approval.** Do not send a live customer message, change Meta Page subscriptions, activate, publish, or perform destructive data changes unless this session contains explicit owner approval for a bounded acceptance window. Build and validate the inactive candidate now.
10. **No push.** Make focused local Git commit(s) only. Preserve unrelated work. Do not reset, checkout, force-push, or overwrite unrelated files.
11. **Do not edit repository governance casually.** Do not change `AGENTS.md`, `.skill-lock.json`, `.codex` configuration, or global instructions unless an actual required rule is missing and the change is separately justified. For this task, assume no such change is needed.
12. **No random evidence sprawl.** Maintain only the canonical Messenger tracker and the necessary versioned workflow export/README. Do not create repetitive screenshots, giant logs, or disposable reports.

</non_negotiable_constraints>

<anti_blocker_and_anti_loop_rules>

The prior failure mode was a remediation loop: the agent saw an impossible exactly-once requirement under a no-database architecture, returned `NO_CHANGE_BLOCKED`, made documentation-only commits, and repeated the same audit. Do not repeat that behavior.

- Complete every safe repository change, workflow build, structural validation, and offline fixture that can be completed now.
- If a live credential, Page permission, callback subscription, owner PSID, or production approval is absent, mark **only that live action** `OWNER_ACTION_REQUIRED`; continue all safe implementation and offline validation.
- If a feature cannot be made race-safe with the allowed Google Sheet/Data Table architecture, implement the strongest safe no-amplification behavior, document the exact limitation as `BEST_EFFORT_NOT_EXACTLY_ONCE`, and continue. Do not turn it into a blocker.
- If one optional feature is not present or proven in the live WhatsApp Golden, do not invent it. Mark it `DEFERRED_BY_REFERENCE_SCOPE` or `NOT_PROVEN_IN_REFERENCE`, keep it disabled, and continue the remaining parity work.
- If an n8n write tool is unavailable, complete the repository-side plan, parity matrix, candidate JSON design if safely possible, and tracker update; report `N8N_WRITE_UNAVAILABLE` once. Do not pretend that a live workflow was updated.
- If a write fails, diagnose it once, apply at most one focused repair, re-read the target, and either continue or record the exact cause. Never create repeated ledger-only commits.
- Use one baseline read, one parity inventory, one implementation pass, one validation pass, and one independent release review. Do not repeat a completed phase because a previous agent used different wording.
- Reserve `NO_CHANGE_BLOCKED` for a real safety/authority problem such as an ambiguous target, an unsafe write collision, or unavailable write access. Do not use it for optional owner setup, non-atomicity, or lack of live acceptance.

Use these tracker statuses:

`NOT_STARTED` · `IN_PROGRESS` · `IMPLEMENTED_AND_VALIDATED_OFFLINE` · `READY_FOR_BOUNDED_OWNER_ACCEPTANCE` · `OWNER_ACTION_REQUIRED` · `DEFERRED_BY_REFERENCE_SCOPE` · `NOT_APPLICABLE` · `NO_CHANGE_BLOCKED` (exception only).

</anti_blocker_and_anti_loop_rules>

<required_tools_skills_and_research>

Use the actual tools exposed in this session; do not hallucinate tools.

1. **Must attempt the local n8n MCP:** use `n8n-local` for live workflow readback, version/backup, candidate creation or update, validation, and saved readback. The repository’s local n8n MCP is the management source. Do not silently substitute a hosted `n8n-mcp` server.
2. **Must use n8n documentation:** use `n8n-docs` for current Webhook, Respond to Webhook, HTTP Request, Google Sheets, Data Table, credential, execution, error-handling, and save/publish behavior.
3. **Must use Context7 when available:** use Context7 for current package/API or node-specific documentation when a library or SDK detail is involved.
4. **Use official Meta sources:** verify the current Messenger Webhook, `X-Hub-Signature-256`, GET verification, Page/PSID identity, Page token, Send API, delivery/read events, permissions, messaging-window, and current Graph API version contract. Prefer the official Meta Messenger documentation and maintained official Meta Postman collection.
5. **Use relevant installed n8n skills:** read the skill lock and load the relevant installed skills for n8n agents/MCP tools, node configuration, expression syntax, JavaScript Code nodes, error handling, validation, workflow patterns, Google Sheets/Data Tables, credentials, and Messenger/Meta. Do not load irrelevant skills merely to inflate context. If a skill is listed but unavailable, record it once and continue safely.
6. **Finite web research only:** official documentation answers the contract. Consult community/forum/GitHub material only when an official source leaves a concrete ambiguity, and record the useful conclusion briefly. Do not spend the session searching social media indefinitely.

Useful starting references; re-check them at execution time and record the actual URLs/version consulted:

- Meta Messenger Webhooks: <https://developers.facebook.com/documentation/business-messaging/messenger-platform/webhooks>
- Meta Messenger Send API: <https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages>
- Meta Messenger API collection: <https://www.postman.com/meta/messenger-platform-api/documentation/iyp204x/messenger-platform-api>
- Meta Messenger Webhooks collection: <https://www.postman.com/meta/messenger-platform-api/folder/22794852-b5d97624-14d8-4e67-a2e4-529add49ca58>
- n8n Data Table rows: <https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.datatable/rows>
- n8n Respond to Webhook: <https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.respondtowebhook>
- n8n-mcp safety/tool reference: <https://github.com/czlonkowski/n8n-mcp>
- OpenAI Responses multi-agent guidance: <https://developers.openai.com/api/docs/guides/responses-multi-agent>
- OpenAI/Codex subagents: <https://learn.chatgpt.com/docs/agent-configuration/subagents>
- Claude prompting best practices: <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices>
- Claude prompting overview: <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview>

</required_tools_skills_and_research>

<bounded_multi_agent_execution>

If this Codex client exposes multi-agent execution, use it for this job. Use **no more than three parallel read-only specialists**, no nested agents, and exactly one root writer. Parallel read-heavy inspection is useful; concurrent workflow writes are forbidden.

Preferred behavior:

- Root/lead: the current configured `gpt-5.6-luna` with maximum available reasoning effort, if that model and setting are exposed. If unavailable, use the closest configured model and record the actual model name; do not stop.
- Specialists: the current configured `gpt-5.6-luna` with maximum available effort, or the closest available equivalent.
- Specialist A — **WhatsApp/repository mapper:** inspect live WhatsApp Golden read-only, current Messenger baseline, initial plan, current ledger, lessons, Sheet/config/AI references, and return a compact parity inventory and stale-export conflicts.
- Specialist B — **Meta/n8n contract researcher:** inspect current official Meta Messenger and n8n docs and return the exact webhook, signature, identity, Send API, status, window, and error rules.
- Specialist C — **failure/compatibility challenger:** inspect channel isolation, batch identity, dedupe/no-amplification, state ownership, handoff collision, provider failures, credentials, layout, no-child, no-PostgreSQL, and false-success risks.

Require each specialist to return only:

```json
{
  "agent": "A|B|C",
  "status": "PASS|PARTIAL|OWNER_ACTION_REQUIRED",
  "task_ids": [],
  "facts": [],
  "sources": [],
  "files_or_nodes": [],
  "risks": [],
  "recommendation": ""
}
```

The root agent must reconcile specialist claims against live n8n state and official docs. The root agent is the only writer. Then run one independent read-only release review; do not restart the full audit.

If multi-agent is not exposed, continue in one agent, record `MULTI_AGENT_UNAVAILABLE` once in the canonical tracker, and complete the work. Missing multi-agent is not a blocker.

</bounded_multi_agent_execution>

<context_to_read_before_writing>

Read repository instructions and the current source before any mutation. Use `rg --files` to resolve renamed files; do not fabricate missing paths.

At minimum read:

- `AGENTS.md`
- `.agents/.skill-lock.json` and relevant `.agents/skills/`
- active `.codex`/agent configuration
- current `tasks/MESSENGER-AUTOMATION-PLAN.md` if present
- current Messenger v1.0.0 export/README and any prior Messenger master prompt
- `tasks/lessons*` and the newest relevant lesson file
- the current WhatsApp initial plan, architecture, capability matrix, test plan, changelog, release manifest, and Golden audit/ledger
- the latest relevant WhatsApp workflow export only for comparison; live Golden readback remains authoritative
- current Google Sheet/config contract and current headers/tabs, without exposing secrets
- current live n8n metadata and full graph for WhatsApp Golden `2pCu0eK2LPUGQngX`
- current live n8n metadata and full graph for Messenger v1.0.0 `egAVDlpmlUKA9Tjv`, if it exists

Do not read every unrelated file simply because it exists. Read all files that can affect the Messenger contract and record a concise source list in the tracker.

</context_to_read_before_writing>

<phase_0_baseline_lock_and_versioning>

Before any workflow write:

1. Run `git status --short`, branch, recent commits, and a safe diff check. Preserve unrelated user changes.
2. Health-check the local n8n instance and confirm the actual MCP tool names and schemas.
3. Read the live WhatsApp Golden metadata and graph read-only. Validate read-only if the tool supports it. Record its active state, version, node count, Execute Workflow count, PostgreSQL count, credential references by name only, and relevant business/AI/Sheet behavior. Never save it.
4. Read the live Messenger v1.0.0 metadata and graph. Record the actual version, state, webhook path, node count, connections, child-call count, PostgreSQL count, credentials by reference, and validation result.
5. Export/read the exact current v1.0.0 Messenger JSON before changing anything. Store one necessary baseline at:
   `real-workflows/messenger-ai-agent/v1.0.0-baseline/FB-MESSENGER-CUSTOMER-AUTOMATION.json`
   Do not create multiple timestamped copies or random evidence.
6. If the baseline export already exists, compare hashes/content before replacing it. Never overwrite a non-identical baseline silently.
7. Snapshot only the WhatsApp metadata needed for comparison; do not create a second WhatsApp copy unless the repository already requires it.
8. Confirm that v1.0.1’s name and webhook path will not collide with an existing workflow. The inactive v1.0.0 baseline may retain `fb-messenger-v1`; use a versioned candidate path only if live n8n requires uniqueness, and record the eventual owner callback path.
9. Create v1.0.1 as a new inactive candidate or a version-safe copy using the supported local n8n tool. Do not overwrite v1.0.0. If the tool only supports version history rather than copying, export the baseline first and use the supported version mechanism; never guess.

The versioning result must be:

- v1.0.0 preserved as rollback/reference;
- v1.0.1 is the only new operational Messenger candidate;
- v1.0.1 is inactive/unpublished unless explicit owner approval says otherwise;
- no child workflow and no PostgreSQL node;
- one local focused commit, no push.

</phase_0_baseline_lock_and_versioning>

<phase_1_inherit_the_whatsapp_initial_plan>

Treat the original WhatsApp plan as the behavioral checklist, but treat the **current live WhatsApp Golden** as the proof boundary. Map each module below to Messenger and mark it `PARITY_IMPLEMENTED`, `CHANNEL_ADAPTED`, `NOT_PROVEN_IN_REFERENCE`, `DEFERRED_BY_REFERENCE_SCOPE`, or `OWNER_ACTION_REQUIRED`.

1. **Conversation engine:** text understanding, rapid-message/broken-message handling, conversation memory, multi-step conversation, order/service inquiry, support, lead capture, product details/catalog answers, natural language and current-customer-language replies.
2. **Media intelligence:** voice transcription, image understanding, combined image+caption understanding, media-aware response, single/multiple image sending. Implement only when the live WhatsApp Golden proves the behavior is enabled and the current Messenger/Meta contract supports it. Otherwise keep an explicit disabled/unsupported path; never pretend parity.
3. **Human handover:** AI-to-human transfer, owner-reply pause, per-customer AI enable/disable, clean state and no double reply, timed per-customer resume.
4. **Reply optimization:** token-free greetings/common replies, quick replies, typing indicators, seen/read behavior, human-like bounded pacing, cheap/fast routing before expensive AI, and no unnecessary AI call.
5. **Follow-up and engagement:** reminders, re-engagement, sales follow-up, conversation continuation, and policy/window-safe sending. Only mirror behavior that is present and proven in current WhatsApp. Do not add a scheduler or second workflow under the single-workflow constraint. If proactive behavior is deferred in WhatsApp, keep Messenger deferred and disabled.
6. **Automation controls:** global on/off, customer-specific AI on/off, pause/resume, admin control, multi-session/customer isolation, and sheet-driven management.
7. **Business training:** knowledge base, product/price/variant data, FAQs, brand voice, tone, language, reusable prompts/templates, and dynamic sheet configuration.
8. **Setup/security/infrastructure:** Messenger webhook verification, raw-body signature verification, secure credentials, clean architecture, explicit failure handling, versioned exports, and a beginner-readable setup/owner handoff.
9. **Account safety:** provider/window/pacing/rate safeguards, no spammy behavior, no unbounded retries, no policy-incompatible workaround, and visible failure/alert paths.
10. **Storage/customization:** the existing Google Sheet remains the merchant-visible source of truth; existing n8n Data Tables may remain the lightweight runtime state/dedupe layer. No external database. Every current WhatsApp-configurable value that applies to Messenger must remain configurable through the established contract; do not hardcode business copy, product facts, limits, timers, toggles, or model choices without a documented exception.

Parity is behavioral, not a node-count contest. If the live WhatsApp graph still references a child workflow, inspect that child’s behavior and inline the behavior into Messenger; do not create a child call in Messenger and do not modify WhatsApp.

</phase_1_inherit_the_whatsapp_initial_plan>

<phase_2_known_messenger_gap_backlog>

The current Messenger v1.0.0 candidate is a good 66-node transport/business base, but the known parity gaps below must be checked against live WhatsApp and either implemented or explicitly dispositioned. Do not skip a row merely because the old candidate validates structurally.

### M-PAR-001 — Burst buffer/debounce/drain/winner

Compare and, when applicable, inline the WhatsApp behavior for rapid customer messages: buffer insert, bounded debounce, drain, one winner/consolidated turn, and safe merged-row marking. Preserve customer/page isolation. Never add an unbounded loop or polling worker. If Data Tables cannot guarantee atomic ownership, use bounded no-amplification logic and record the limitation honestly.

### M-PAR-002 — Per-customer lease and final ownership veto

Compare and, when applicable, add the customer lease/read-decide-acquire-release/DLQ behavior, then re-check current state and ownership immediately before sending. A human owner’s active reply/handoff must veto AI sending. Prevent stale parallel branches from sending after opt-out, pause, takeover, or handoff. Use only allowed existing storage; no PostgreSQL.

### M-PAR-003 — Deterministic quick/common/product/FAQ layer

Implement the proven WhatsApp quick-match and quick-or-brain behavior: greetings, language acknowledgement, common questions, menu/product lookup, FAQ/policy lookup, and clarification. Use the current Sheet/catalog snapshot first. Do not call the LLM for deterministic replies when a valid configured answer exists. Do not invent products, prices, stock, delivery terms, policies, or capabilities. Unknown/ambiguous product questions must ask a useful clarification or hand off safely.

### M-PAR-004 — AI parity and output safety

Reuse the same compatible AI Agent, model, memory, structured-output/parser, model routing, and business prompt contract as WhatsApp. Preserve current-turn priority, language matching, brand tone, concise customer-facing output, no-invention rules, acknowledgment/fallback behavior, and explicit human-needed classification. Ensure the AI branch cannot bypass opt-out, pause, handoff, window, or ownership gates.

### M-PAR-005 — Admin confirmation, authorization, and audit

Compare live WhatsApp admin behavior and inline applicable logic: authorized Messenger admin PSID/Page identity, command capture, confirmation when destructive or high-impact, confirmation consumption, on/off/pause/resume/override, customer-specific AI control, audit record, and safe admin reply. Never authorize from an arbitrary sender or a display name. Never leak raw PSID/token in customer messages or logs. Preserve a fail-closed path when admin configuration is missing or colliding.

### M-PAR-006 — Complete human handoff case lifecycle

Implement applicable proven behavior for handoff detection, active-case lookup, collision-safe case creation, ownership sync, operator alert, customer acknowledgment, human-active pause, operator/customer separation, duplicate alert suppression, resolve/resume, context restoration, and fallback when the operator route is unavailable. Include a final ownership veto immediately before an AI send. Do not let an operator echo or owner message become an automatic customer reply unless the current contract proves it is safe.

### M-PAR-007 — Provider result and status reconciliation

Preserve a provider send as successful only when the current Messenger Send API response is an accepted 2xx with the expected message and recipient identifiers. Correlate outbound status using channel/page/PSID/message identifiers. Implement the proven monotonic status behavior for accepted/sent/delivered/read/failed; never let a late lower state overwrite a later state. Log provider errors and failed status visibly. Do not use generic automatic retries that amplify sends.

### M-PAR-008 — Messenger send experience and policy guard

Use the current Meta contract, not copied WhatsApp fields: Page ID, PSID recipient, Page access token credential, current Graph API version, Messenger message envelope, `messaging_type`/window rules, quick-reply shape, mark-seen, typing-on and typing-off where applicable, bounded human-like delay, and one logical reply attempt. Respect the current standard messaging window and any approved policy mechanism. Do not guess a version, permission, field, tag, or endpoint; re-check the official contract at build time.

### M-PAR-009 — Media decision

Inspect the live WhatsApp Golden, current capability matrix, and current Meta Messenger contract. If media is live/proven in WhatsApp and safe for Messenger, implement the channel-adapted media path inside the same workflow. If it is inactive/deferred/unproven, keep an explicit safe unsupported/deferred path and record it. Do not download, store, or send media speculatively; do not create binary complexity merely to increase node count.

### M-PAR-010 — Follow-up/proactive decision

Inspect the live WhatsApp status. If follow-up/reminder/re-engagement is live and proven, adapt only the applicable Messenger behavior within the current official policy/window and without a second workflow. If WhatsApp proactive behavior is currently disabled/deferred, keep Messenger disabled/deferred. Do not add a scheduler, polling path, or proactive sender just because the original vision mentioned it.

### M-PAR-011 — State, config, and sheet parity

Verify shared config snapshot freshness/validity, product and knowledge tabs, dynamic model/tone/language/timer/limit/toggle fields, per-customer state, opt-out, pause, handoff, lead, conversation, provider, and status records. Keep storage keys channel-qualified, for example `messenger:<page_id>:<psid>` and `messenger:<page_id>:<mid>`. Preserve page isolation and never let WhatsApp state bleed into Messenger.

### M-PAR-012 — Error/observability parity

Every meaningful failure must be visible in the execution and/or approved log/state path. Critical configuration, signature, identity, ownership, AI output, provider, and persistence failures must stop or route to an explicit failure branch; they must not become a green false-success. Do not add an error child workflow. Keep errors bounded and customer-safe.

</phase_2_known_messenger_gap_backlog>

<phase_3_single_workflow_design>

Keep the existing Messenger visual language and clean left-to-right organization. Do not redesign the whole canvas, add decorative sticky notes, or scatter unrelated nodes. Add only the nodes needed for the parity backlog, in clearly separated visual zones:

1. `01 · Messenger Webhook / Verify`
2. `02 · Raw Body + Signature Gate`
3. `03 · Page Event Expansion + Identity`
4. `04 · Dedupe / Buffer / Customer Lease`
5. `05 · Shared Config + Google Sheet Context`
6. `06 · State / Opt-Out / Admin / Handoff Routing`
7. `07 · Deterministic Quick + Product + FAQ`
8. `08 · AI Agent + Model + Memory + Structured Output`
9. `09 · Final Ownership / Policy / Window Guard`
10. `10 · Messenger Send / Seen / Typing`
11. `11 · Provider Result + Status Reconciliation`
12. `12 · Sheet Logging / Lead / Handoff / Explicit Failure`

The exact node count is not a goal. The final graph must be understandable and maintainable. Connect every multi-output branch deliberately, keep AI model/memory/parser links visible near the AI Agent, keep success and failure paths distinct, and read back every connection after saving. Do not assume `validate_workflow` catches every dropped wire.

The one workflow may have separate GET and POST Webhook trigger nodes if n8n requires that for method handling. Two triggers in one graph are still one operational workflow; an Execute Workflow node is not allowed.

</phase_3_single_workflow_design>

<phase_4_messenger_contract>

Implement and validate the channel contract using the current official Meta/n8n documentation:

### GET verification

- Receive the Meta verification request.
- Check the configured verify token through the approved secret/config convention.
- Return the exact `hub.challenge` only when the mode/token checks pass.
- Return a bounded non-success response for invalid verification.
- Do not expose the raw verify token in output, logs, JSON, or Sheet.

### POST event intake

- Preserve the raw request bytes/body needed for signature validation before parsing or re-serializing.
- Validate `X-Hub-Signature-256` with the dedicated Messenger App Secret according to the current Meta contract.
- Reject invalid signatures before business processing.
- Acknowledge valid webhook delivery quickly and process every expanded event item without losing Page/PSID/message identity.
- Handle multiple `entry[]` and `messaging[]` items independently.
- Route messages, postbacks/quick replies, delivery, read, owner echoes, unsupported events, and configuration errors explicitly.

### Identity and isolation

Carry at least `channel`, `page_id`, `psid`, `mid/event_id`, event timestamp, event kind, customer key, event key, and trace ID. Use channel-qualified keys. Validate the configured Page allowlist and prevent customer/operator or page collisions. Never assume a sender in a webhook is the customer without checking the event shape and current Page identity.

### Outbound

- Use the current Messenger Send API endpoint and Graph API version from the approved config/credential contract.
- Use the Page access token credential reference only; never embed the token.
- Send to the PSID, not a phone number.
- Build only a current-contract Messenger message: text, quick replies, or media only when its parity disposition is `PARITY_IMPLEMENTED`.
- Apply mark-seen/typing behavior only when valid for the event and current contract; turn typing off appropriately and avoid unnatural/unbounded waits.
- Enforce the current messaging window/policy guard. When sending is not allowed, write a truthful no-send outcome rather than silently pretending success.
- Classify provider success only with an accepted HTTP result and the expected response identifiers. Preserve error body/status in approved redacted logging.

### Status events

Normalize delivery/read/status events using Messenger identifiers and a monotonic reconciliation rule. Never overwrite a later status with an earlier one. Keep status events separate from customer-message AI processing.

</phase_4_messenger_contract>

<phase_5_business_behavior>

Preserve the existing business behavior, but make its precedence explicit:

1. Signature/config/Page/identity validity.
2. Event dedupe/no-amplification.
3. Owner echo/system/status suppression.
4. Customer state, opt-out, pause, active handoff, and global/customer switches.
5. Admin authorization and confirmation.
6. Deterministic greeting/language/common/product/FAQ/quick reply.
7. Buffer/lease/final ownership decision where applicable.
8. AI only when deterministic handling does not answer the turn.
9. Output normalization and structured safety checks.
10. Final state/ownership/window/policy recheck immediately before the one logical send attempt.
11. Provider result/status persistence and approved logs.

The AI must:

- use the same compatible OpenAI model/agent/memory/structured-output setup as the live WhatsApp contract;
- use the same existing Google Sheet knowledge/products/config source;
- answer in the customer’s current language and tone when that behavior is proven;
- prioritize the current message and current business data over stale memory;
- never invent a product, price, stock, delivery promise, policy, order state, or tool action;
- return a safe concise fallback or human handoff when confidence/data is insufficient;
- never bypass opt-out, pause, handoff, admin, window, dedupe, or ownership gates.

The deterministic layer must answer configured common/product/FAQ questions without unnecessary LLM use and must support the configured quick-reply payload shape. If an answer is not in the authoritative Sheet/config/product snapshot, ask for clarification or hand off; do not hallucinate.

</phase_5_business_behavior>

<phase_6_validation>

Run finite tests and the strongest available live structural checks. Do not send live customer messages.

### Static/workflow checks

- target is the new Messenger v1.0.1 candidate;
- inactive/unpublished unless approved;
- WhatsApp Golden metadata and graph are unchanged;
- zero `Execute Workflow`/child-workflow nodes and references;
- zero PostgreSQL/database/queue/custom-service nodes;
- one operational Messenger workflow;
- no hardcoded secrets or raw credentials;
- no accidental WhatsApp transport fields in Messenger outbound paths;
- all nodes have valid current schemas/configuration;
- every node has a deliberate success/failure behavior;
- every multi-output node’s destinations are present and intentional;
- all AI Agent/model/memory/parser links are intact;
- no unsafe `.first()` identity collapse;
- no static cycles, broken connections, duplicate node names, or orphaned critical outputs;
- `n8n_validate_workflow` passes with no unaddressed errors/warnings;
- saved workflow readback matches the intended graph.

### Finite offline fixtures

Run only the existing relevant tests plus a compact fixture matrix. Record pass/fail in the tracker, not a new evidence directory:

1. valid and invalid GET verification;
2. valid and invalid raw-body POST signature;
3. multiple Page entries and multiple messaging items;
4. duplicate/redelivered `mid` with no extra logical send;
5. rapid burst messages with bounded consolidation/no unbounded loop;
6. two simultaneous customers with strict key isolation;
7. greeting/common/quick-reply deterministic route with no unnecessary AI;
8. known product, product list, FAQ/policy, ambiguous product, and unknown product;
9. English/Bangla/Banglish/other configured language behavior and current-turn priority;
10. opt-out suppression and opt-in restoration;
11. admin authorization, confirmation, pause/resume, global/customer on/off, and audit;
12. active human handoff, duplicate handoff alert, owner/customer collision, resolve/resume, and final ownership veto;
13. provider accepted response, missing-ID response, HTTP failure, timeout/error path, and no generic send-amplifying retry;
14. delivery/read status monotonic reconciliation;
15. closed messaging window/no-send outcome;
16. owner echo/system/unsupported event handling;
17. media only if its parity decision is enabled and the current contract is fully mapped; otherwise verify safe deferred/unsupported behavior.

If a test cannot run because live credentials or a provider are unavailable, mark the test `READY_FOR_BOUNDED_OWNER_ACCEPTANCE` or `OWNER_ACTION_REQUIRED`, explain the exact reason, and continue. Never fake a provider result.

</phase_6_validation>

<phase_7_tracker_release_and_commit>

Maintain exactly one canonical tracker:

`tasks/MESSENGER-AUTOMATION-PLAN.md`

Update it at meaningful transitions, not after every command. It must contain:

- current date/time and actual branch/commit;
- source-of-truth hierarchy and source conflicts;
- WhatsApp Golden baseline metadata (read-only);
- Messenger v1.0.0 baseline metadata and saved baseline path;
- Messenger v1.0.1 candidate metadata, active state, version, path, node/connection counts, child count, PostgreSQL count, and validation result;
- multi-agent/tool/skill availability and actual model names once;
- the parity matrix for every initial-plan module and every `M-PAR-*` row;
- task ledger with task ID, status, implementation/readback evidence path or node names, and commit;
- finite validation results;
- exact owner setup steps still required: Messenger App Secret credential, verify-token digest/config, Page ID, Page access token credential, Graph version, callback URL, Page subscription, approved test PSID, and bounded acceptance window;
- guarantee boundary, including `BEST_EFFORT_NOT_EXACTLY_ONCE` when applicable;
- final go/no-go status that distinguishes offline completion from live production acceptance;
- one concise handoff for the next Codex session.

Use the existing tracker if it exists. Do not create a second plan, second ledger, or repeated evidence files. Update the README for the v1.0.1 candidate only if the repository’s current release convention requires it.

Save one versioned JSON export and one concise README in:

`real-workflows/messenger-ai-agent/v1.0.1-candidate/`

Use the repository’s existing naming convention. Do not include secrets.

After successful validation, create one focused local commit with a relevant subject, for example:

`feat(messenger): complete v1.0.1 WhatsApp parity in single workflow`

Do not push. Verify the worktree and the live Messenger readback after the commit. Verify WhatsApp remains unchanged. Do not make a documentation-only commit after claiming the implementation is finished.

</phase_7_tracker_release_and_commit>

<definition_of_done>

The job is complete only when all applicable tasks are closed or truthfully dispositioned:

- [ ] WhatsApp Golden was read-only and unchanged.
- [ ] v1.0.0 Messenger baseline was exported/preserved before any write.
- [ ] v1.0.1 is a separate inactive Messenger candidate or an explicitly version-safe copy.
- [ ] The candidate is one operational workflow with no child calls and no PostgreSQL.
- [ ] Existing Sheet/AI/model/memory/structured-output behavior is reused where compatible.
- [ ] Every current live-WhatsApp behavior has a Messenger parity disposition.
- [ ] Known gaps M-PAR-001 through M-PAR-012 were implemented, deferred by reference scope, or marked owner action with exact reason; none was silently skipped.
- [ ] Messenger GET/POST, raw-body signature, Page/PSID identity, batch expansion, dedupe/no-amplification, state, admin, handoff, deterministic routes, AI, final ownership, window, send, provider result, status, and logging paths are structurally complete.
- [ ] Offline fixtures and n8n validation pass to the extent available.
- [ ] No false-success critical failure path remains.
- [ ] The canonical tracker, versioned JSON, and README match the saved workflow.
- [ ] One focused local commit exists; `NO_PUSH=true`.
- [ ] Final report states exactly what is implemented, what is only offline-proven, what owner must do, and what is intentionally deferred. It must not call untested live behavior “100% production ready.”

Use this final status vocabulary:

`ALL_IN_SCOPE_TASKS_CLOSED — READY_FOR_BOUNDED_OWNER_ACCEPTANCE`

when the inactive candidate is fully built and offline/structurally validated but live Meta credentials/acceptance remain owner actions.

Use:

`ALL_IN_SCOPE_TASKS_CLOSED — PRODUCTION_ACCEPTANCE_VERIFIED`

only when the owner-approved bounded acceptance actually ran and passed. Otherwise do not use it.

The final response must lead with the result, include the exact workflow ID/version/state/node counts, list the remaining owner actions in a short list, name the commit, confirm no push, and link the canonical tracker and versioned export. Do not repeat the entire audit.

</definition_of_done>

