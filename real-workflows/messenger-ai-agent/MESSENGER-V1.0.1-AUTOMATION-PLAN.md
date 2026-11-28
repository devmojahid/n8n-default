# Facebook Messenger Automation — v1.0.1 Parity Plan and Continuity Ledger

**Prepared:** 2026-08-27  
**Purpose:** Carry the complete known context into a new Codex session and provide one canonical execution tracker.  
**Execution state:** v1.0.1 parity work is planned, not yet claimed complete.

> This file is the single Messenger plan/ledger. The next Codex session must update this file in the repository at `tasks/MESSENGER-AUTOMATION-PLAN.md`; it must not create another Messenger tracker.

## 1. Mission

Build Facebook Messenger as the channel-adapted equivalent of the current WhatsApp customer-automation behavior:

- one operational Messenger workflow;
- the same applicable Google Sheet, AI agent/model, memory, structured output, business knowledge, product/FAQ, language, quick-reply, opt-out, admin, handoff, logging, provider-result, and customer-state behavior as WhatsApp;
- Messenger-native webhook, Page, PSID, `mid`, signature, Send API, delivery/read, and policy handling;
- clean existing visual structure preserved;
- no PostgreSQL, external database, queue, custom backend, or child workflow;
- versioned, inactive candidate first; local commit only; no push.

Behavioral parity is the goal. Node-count parity is not. Features that are inactive, deferred, or unproven in the current WhatsApp Golden must not be invented for Messenger.

## 2. Source-of-truth order

Use sources in this order when they conflict:

1. Live n8n readback through the repository’s `n8n-local` MCP.
2. Current n8n node schema/docs through `n8n-docs` and Context7 when applicable.
3. Current official Meta Messenger documentation/API collection.
4. Repository `AGENTS.md`, skill lock, current architecture, ledger, lessons, and release files.
5. Downloaded workflow exports, screenshots, prior reports, and assistant messages.

The uploaded WhatsApp JSON is known to be stale relative to a later live report: the export can show eight `Execute Workflow` nodes while the later live Golden report says `8 → 0` and 171 nodes. Never change WhatsApp because of this conflict. Record it once and use the live Golden for all current behavior decisions.

## 3. Current known baseline

### WhatsApp reference — read-only

| Field | Known latest report | Rule |
|---|---|---|
| Workflow | WhatsApp Golden | Read-only reference; never mutate |
| ID | `2pCu0eK2LPUGQngX` | Verify live before implementation |
| Latest reported state | Active | Verify live |
| Latest reported size | 171 nodes | Verify live; do not trust stale export |
| Latest reported child calls | 0 after consolidation | Verify live |
| PostgreSQL | 0 in the operational design | Must remain untouched |
| Business role | Golden behavioral reference | Messenger adapts channel transport only |

### Messenger v1.0.0 candidate — baseline to preserve

| Field | Known baseline | Required action |
|---|---|---|
| Name | `FB Messenger · Customer Automation Control Plane — v1.0.0 (CANDIDATE)` | Preserve as rollback/reference |
| ID | `egAVDlpmlUKA9Tjv` | Verify live |
| Draft version | `67223b7c-6606-4840-a604-1e67503346c0` | Verify live |
| State | Inactive, unpublished | Do not activate during build |
| Webhook path | `fb-messenger-v1` | Check collision before v1.0.1 |
| Nodes | 66 enabled | Verify live |
| Connections | 84 valid connections | Verify live |
| Expressions | 148 checked in prior validation | Verify live if available |
| Execute Workflow | 0 | Remain 0 |
| PostgreSQL | 0 | Remain 0 |
| Sticky notes | 0 | Preserve clean canvas |
| Prior validation | valid; 0 errors/warnings | Re-run on saved candidate |
| Prior offline fixtures | verification, HMAC, batching, identity isolation, Messenger envelope, provider failure, dedupe key, handoff collision | Reuse and extend finitely |
| Guarantee | `BEST_EFFORT_NOT_EXACTLY_ONCE` | Keep truthful under Sheet/Data Table constraints |

The v1.0.0 candidate already covers the Messenger-native foundation: GET verification, POST HMAC gate, event expansion, Page/PSID/event/trace identity, shared config/cache/Sheet/AI/memory/structured output references, quick-reply detection, opt-out, admin/handoff base routes, mark-seen/typing/send, provider classification, status/logging paths, and explicit failure/no-send outcomes.

The v1.0.0 candidate is not the final parity result because its feature inventory does not yet prove all behavior present in the current WhatsApp Golden.

## 4. What must remain unchanged

- WhatsApp Golden workflow `2pCu0eK2LPUGQngX` and its active state.
- WhatsApp credentials, business logic, Google Sheet contract, AI model, memory, handoff, and layout.
- Existing unrelated repository changes.
- Repository governance files unless a real missing rule is demonstrated.
- Existing Messenger v1.0.0 candidate as a rollback/reference record.

## 5. Initial WhatsApp plan inherited by Messenger

The original WhatsApp plan is the product checklist. Each module must receive a Messenger disposition in the parity matrix.

| Module | Inherited behavior | Messenger rule |
|---|---|---|
| 1. Conversation engine | Text understanding, rapid-message handling, memory, multi-step support, orders/service, leads, products, language | Implement/adapt when proven in live WhatsApp |
| 2. Media intelligence | Voice transcription, image understanding, combined caption+image, media response, single/multiple image send | Implement only if live WhatsApp is enabled/proven and Messenger contract supports it; otherwise explicit deferred/unsupported path |
| 3. Human handover | AI→human, owner-reply pause, customer-specific AI control, timed resume, no double replies | Must be complete for applicable current behavior |
| 4. Reply optimization | Token-free greetings, quick replies, typing, seen/read, bounded pacing, cheap route before LLM | Must be channel-adapted; no unnecessary AI |
| 5. Follow-up/engagement | Reminders, re-engagement, sales follow-up, window-safe continuation | Mirror only current proven WhatsApp behavior; no speculative scheduler/second workflow |
| 6. Automation controls | Global on/off, customer on/off, pause/resume, multi-session isolation, Sheet controls | Must be channel-qualified and admin-safe |
| 7. Business training | Knowledge, products/prices/variants, FAQs, brand voice, prompts/templates | Reuse same Sheet and compatible AI contract |
| 8. Setup/security | Webhook verification, subscription, signatures, credentials, clean architecture, setup guide | Messenger-native Meta contract; no raw secrets |
| 9. Account safety | Pacing, limits, policy/window safety, no unbounded retry, visible errors | Implement applicable safeguards; no anti-ban guesswork |
| 10. Storage/customization | Google-only merchant source, dynamic config, current runtime Data Tables | Reuse existing Sheet/Data Tables; no external DB |

## 6. Known parity gaps to close or disposition

The following are the concrete audit rows. A row cannot remain silently skipped.

| ID | Area | Current Messenger v1.0.0 observation | v1.0.1 required disposition |
|---|---|---|---|
| M-PAR-001 | Burst buffer/debounce | No confirmed buffer insert, bounded debounce, drain, winner, or merged marking | Inline proven WhatsApp behavior; use bounded best-effort ownership; no unbounded loop |
| M-PAR-002 | Customer lease/ownership | No confirmed per-customer lease and final last-moment ownership veto | Inline applicable lease/read-decide-acquire-release/DLQ and final veto using allowed existing state |
| M-PAR-003 | Deterministic routes | Quick-reply detection exists, but no proven full quick-match/product/FAQ quick-or-brain layer | Add the proven deterministic layer before AI; never invent business facts |
| M-PAR-004 | AI parity | AI Agent/model/memory/structured output base exists | Match live WhatsApp model, prompt, routing, current-turn priority, language, fallback, and no-invention behavior |
| M-PAR-005 | Admin controls | Basic admin route exists; full confirmation/audit behavior is not proven | Add applicable authorization, confirmation, consume, on/off/pause/resume, customer controls, and audit |
| M-PAR-006 | Handoff lifecycle | Basic handoff/alert path exists; complete case lifecycle/ownership sync is not proven | Add active-case, collision, pause, alert, resolve/resume, context restore, fallback, and final veto behavior |
| M-PAR-007 | Status | Delivery/read normalization exists; monotonic reconciliation is not proven | Correlate Messenger IDs and prevent late lower state from overwriting higher state |
| M-PAR-008 | Send experience/policy | Mark-seen/typing/send base exists; full current Messenger contract and typing-off/window behavior need verification | Use current Meta contract, PSID/Page token, current Graph version, bounded pacing, window guard, and truthful no-send |
| M-PAR-009 | Media | No active media implementation is proven in the current Messenger candidate | Compare live WhatsApp; implement only if enabled/proven, otherwise keep explicit deferred path |
| M-PAR-010 | Follow-up | No separate proactive worker is allowed; current WhatsApp proactive status must be checked | Mirror only current proven behavior inside one workflow; otherwise deferred/disabled |
| M-PAR-011 | State/config | Shared snapshot, Data Tables, Sheet, AI references exist | Verify every applicable config/key/header and channel-qualified state; prevent Page/customer bleed |
| M-PAR-012 | Failure/observability | Explicit failure/no-send nodes exist; parity of every critical path is not proven | Ensure signature/config/identity/ownership/AI/provider/persistence failures cannot appear successful |

Known Messenger node groups from the v1.0.0 export include: `01 Messenger Webhook`, `Verify HMAC`, `Read Verify Digest`, `Evaluate GET`, `Respond Challenge`, `Messenger POST HMAC`, `Evaluate POST Signature`, `Load Shared Config`, `Expand Messenger Events`, `Route Event Type`, event dedupe, customer state/action routing, admin/handoff, `Messenger AI Agent`, `Brain Model`, `Messenger Memory`, `Structured Output`, `Normalize AI`, `Human Delay`, `Messenger Mark Seen`, `Messenger Typing On`, `Send Messenger Reply`, provider classification, Data Tables, Google Sheets logging, and explicit status/unsupported/error routes. Preserve what is correct and add only what the parity audit demonstrates is needed.

## 7. Channel identity and storage contract

Every Messenger item must carry and preserve:

- `channel = messenger`;
- `page_id`;
- `psid`;
- Messenger `mid`/event ID;
- event timestamp and event kind;
- trace ID;
- customer key such as `messenger:<page_id>:<psid>`;
- event key such as `messenger:<page_id>:<mid>`.

The old storage columns named `wa_id` and `wamid` may be reused only for channel-qualified compatibility values. Messenger payloads must never be treated as WhatsApp payloads. All Data Table/Sheet reads and writes must preserve per-item identity; no `.first()` identity shortcut.

## 8. Target architecture

One inactive workflow, with clean left-to-right zones:

1. Messenger GET verification / POST intake.
2. Raw-body signature gate.
3. Page-event expansion and identity normalization.
4. Dedupe, bounded buffer, customer lease, and ownership checks.
5. Shared config and Google Sheet context.
6. Customer state, opt-out, admin, and handoff routing.
7. Deterministic greeting/quick/product/FAQ routes.
8. AI Agent, same compatible model/memory/structured-output setup.
9. Final ownership/window/policy check.
10. Messenger Send API, mark-seen, typing behavior.
11. Provider result and monotonic status reconciliation.
12. Sheet logging, lead/handoff persistence, and explicit failure paths.

The exact node count is not a success metric. The graph must have zero child-workflow calls, zero PostgreSQL nodes, zero hidden workers, and no accidental disconnected branches. Existing positions and visual clarity are first-class constraints.

## 9. Task ledger

The next session must update status, actual evidence path/node names, and commit hash as it works.

### Baseline and authority

| Task ID | Task | Status | Evidence/exit condition |
|---|---|---|---|
| M-BASE-001 | Read repository instructions, skill lock, current tracker, and lessons | NOT_STARTED | Source list in this file |
| M-BASE-002 | Health-check and verify `n8n-local`, `n8n-docs`, Context7 availability | NOT_STARTED | Actual tool names recorded once |
| M-BASE-003 | Read live WhatsApp Golden read-only | NOT_STARTED | ID/version/state/graph summary; no write |
| M-BASE-004 | Read live Messenger v1.0.0 and validate read-only | NOT_STARTED | Actual baseline metadata |
| M-BASE-005 | Save one v1.0.0 baseline export before any write | NOT_STARTED | `real-workflows/messenger-ai-agent/v1.0.0-baseline/` |
| M-BASE-006 | Confirm candidate name/path uniqueness and create v1.0.1 inactive copy | NOT_STARTED | New ID/version; v1.0.0 preserved |

### Parity implementation

| Task ID | Task | Status | Evidence/exit condition |
|---|---|---|---|
| M-PAR-001 | Burst buffer/debounce/drain/winner/merged behavior | NOT_STARTED | Nodes/code + finite burst fixture |
| M-PAR-002 | Customer lease and final ownership veto | NOT_STARTED | State path + owner/handoff collision fixture |
| M-PAR-003 | Deterministic quick/common/product/FAQ layer | NOT_STARTED | Routes + known/unknown product fixtures |
| M-PAR-004 | AI/model/memory/structured-output parity | NOT_STARTED | Live reference comparison + AI link readback |
| M-PAR-005 | Admin confirmation/auth/audit and controls | NOT_STARTED | Authorized/unauthorized/confirmation fixtures |
| M-PAR-006 | Handoff case lifecycle and operator/customer isolation | NOT_STARTED | Collision, pause, resolve/resume fixtures |
| M-PAR-007 | Messenger provider/status correlation and monotonic reconciliation | NOT_STARTED | Accepted/failure/delivery/read fixtures |
| M-PAR-008 | Send API, typing/seen, window/policy guard | NOT_STARTED | Current Meta contract + outbound shape fixture |
| M-PAR-009 | Media parity decision | NOT_STARTED | Enabled implementation or explicit deferred path |
| M-PAR-010 | Follow-up/proactive parity decision | NOT_STARTED | Current WA disposition; no second workflow |
| M-PAR-011 | Sheet/config/state/page isolation parity | NOT_STARTED | Header/config review + two-page/two-customer fixture |
| M-PAR-012 | Explicit failure and observability parity | NOT_STARTED | Critical failures stop/log; no false success |

### Validation, release, and continuity

| Task ID | Task | Status | Evidence/exit condition |
|---|---|---|---|
| M-VAL-001 | Static topology/schema/credential/secret review | NOT_STARTED | No child/PG/secrets/broken wires |
| M-VAL-002 | n8n workflow validation and saved readback | NOT_STARTED | Valid with no unaddressed errors/warnings |
| M-VAL-003 | Run existing relevant tests and compact fixture matrix | NOT_STARTED | Results in this tracker only |
| M-VAL-004 | Independent read-only release review | NOT_STARTED | One reviewer result; no full audit restart |
| M-DOC-001 | Write v1.0.1 JSON and concise README | NOT_STARTED | `real-workflows/messenger-ai-agent/v1.0.1-candidate/` |
| M-DOC-002 | Update this canonical tracker and next-session handoff | NOT_STARTED | This file is current |
| M-GIT-001 | One focused local commit, no push | NOT_STARTED | Subject + full hash; `NO_PUSH=true` |
| M-OWNER-001 | Bounded live acceptance setup | OWNER_ACTION_REQUIRED | Dedicated credential, Page config, callback/subscription, test PSID, approval |

## 10. Finite validation matrix

The next session must run the existing relevant checks plus these compact cases. Do not create a large test project or random evidence collection.

| Case | Expected result |
|---|---|
| Valid/invalid GET verification | Challenge only for valid token; invalid request rejected |
| Valid/invalid POST signature | Valid raw-body HMAC reaches processing; invalid signature stops |
| Multiple entries/events | Each item keeps its Page/PSID/mid/trace identity |
| Duplicate/redelivery | No extra logical send; best-effort guarantee recorded honestly |
| Rapid burst | Bounded consolidation/no unbounded loop |
| Two customers/pages | No state or event-key bleed |
| Greeting/common/quick reply | Deterministic response without unnecessary LLM |
| Product/FAQ/policy | Configured facts used; unknown/ambiguous facts are not invented |
| Language | Current configured/customer language behavior preserved |
| Opt-out/opt-in | Suppression precedence and restoration work |
| Admin | Authorization, confirmation, pause/resume/on/off, audit work |
| Human handoff | Active case suppresses AI; operator/customer collision is safe |
| Provider success/failure | Success requires accepted response identifiers; failure is visible |
| Delivery/read | Status is correlated and monotonic |
| Closed window | No-send outcome is explicit and truthful |
| Owner echo/system/unsupported | Not misrouted as a customer AI turn |
| Media/follow-up | Only tested if the parity disposition enables them; otherwise safe deferred path |

Live provider/customer acceptance is a separate owner-approved phase. Offline/structural completion must never be mislabeled as live production proof.

## 11. Owner setup after the inactive build

These are not reasons to stop the safe build:

1. Attach a dedicated Messenger App Secret credential to both signature nodes.
2. Configure the approved non-secret Messenger Page ID, webhook path, Graph version, and admin PSID.
3. Keep the raw verify token and Page access token in approved credential/secret locations only.
4. Verify the existing Messenger Page access-token credential reference.
5. Configure Meta callback verification and Page subscription for the final approved path.
6. Approve one bounded acceptance window and provide an approved test PSID.
7. Run live acceptance only after the candidate is structurally and offline validated; then activate/publish only through the owner-approved release step.

## 12. Guarantees and known limits

- Signature and configuration gates must fail closed.
- Batch and identity isolation must be structurally tested.
- Critical failures must not appear as successful customer replies.
- Existing Sheet/Data Table operations can support deterministic best-effort no-amplification but do not, by themselves, prove race-safe exactly-once delivery or atomic buffer ownership.
- The honest current guarantee under the requested no-database architecture is `BEST_EFFORT_NOT_EXACTLY_ONCE` unless a stronger mechanism is actually demonstrated by the allowed platform.
- No live Meta delivery, Page permission, credential validity, customer acceptance, or production readiness may be claimed until the bounded owner test passes.

## 13. Required final release statement

Use one of these exact forms:

`ALL_IN_SCOPE_TASKS_CLOSED — READY_FOR_BOUNDED_OWNER_ACCEPTANCE`

when the inactive v1.0.1 candidate is built, read back, structurally validated, and offline-tested, but owner-controlled Meta acceptance is still pending.

`ALL_IN_SCOPE_TASKS_CLOSED — PRODUCTION_ACCEPTANCE_VERIFIED`

only after the owner-approved live acceptance passes.

Never use `NO_CHANGE_BLOCKED` for missing optional owner setup, non-atomicity under the explicitly chosen architecture, or lack of live acceptance. Use it only for an actual unsafe/ambiguous target or unavailable write authority, and record the exact cause once.

## 14. Research references

- Meta Messenger Webhooks: <https://developers.facebook.com/documentation/business-messaging/messenger-platform/webhooks>
- Meta Messenger Send API: <https://developers.facebook.com/documentation/business-messaging/messenger-platform/send-messages>
- Official Meta Messenger API collection: <https://www.postman.com/meta/messenger-platform-api/documentation/iyp204x/messenger-platform-api>
- n8n Data Table row operations: <https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.datatable/rows>
- n8n Respond to Webhook: <https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.respondtowebhook>
- n8n MCP safety/tool reference: <https://github.com/czlonkowski/n8n-mcp>
- OpenAI Responses multi-agent guidance: <https://developers.openai.com/api/docs/guides/responses-multi-agent>
- Codex subagents: <https://learn.chatgpt.com/docs/agent-configuration/subagents>
- Claude prompting best practices: <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices>
- Claude prompting overview: <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview>

## 15. Next-session handoff

Start by reading this file and the master prompt. Then perform the finite multi-agent baseline phase, refresh all live IDs/counts, and execute the v1.0.1 parity build. Do not repeat the previous v1.0.0 Messenger build, do not touch WhatsApp, do not introduce PostgreSQL or child workflows, and do not create another tracker.

