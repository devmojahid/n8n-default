# Messenger production-readiness review — 2026-10-09

**Decision: NO-GO for production acceptance or a v1.0.2 cutover.** The system has a substantial implementation, but structural validation masks reproducible business-logic defects. One complete operational workflow is feasible; the current v1.0.2 package is not that result.

This is an audit evidence artifact, not a replacement continuity tracker. The canonical tracker remains [tasks/MESSENGER-AUTOMATION-PLAN.md](../../../tasks/MESSENGER-AUTOMATION-PLAN.md). Existing historical plans remain useful only where consistent with current evidence and this review.

## Scope and evidence boundaries

Three parallel specialists examined implementation, configuration/Sheets coverage, and current vendor guidance. The root agent inspected the actual target through **n8n-local**, including health, saved/published workflows, validation, execution metadata, Data Tables, credential-read availability and built-in audit availability. Also used: **n8n-docs**, **Context7**, graphify, official documentation, web search, public n8n community and Reddit results. Public X/Facebook searches yielded no usable source; private groups were not accessed. This is targeted deep research, not a claim to have read the entire internet.

Inspected repository instructions, sanitized MCP configuration, CLAUDE historical guidance, canonical Messenger tracker, relevant lessons/incidents, versioned Messenger artifacts, remediation plans, and protected WhatsApp shared-state references. Existing unrelated and uncommitted work was preserved.

Evidence labels:

- **LIVE_STRUCTURE**: retrieved saved/published configuration, not proof it executed successfully.
- **PERSISTED_RUNTIME**: current Data Table rows retaining evidence of earlier executions.
- **OFFLINE_FIXTURE**: exported Code body executed with synthetic n8n inputs; no provider calls.
- **STATIC**: inspected code, expressions, connections or documentation.
- **OFFICIAL_DOC**: documented vendor behavior; deployment compatibility still requires testing.
- **UNKNOWN**: no sufficient fresh evidence.

No n8n workflow, production configuration, credential, Sheet, Page subscription, or customer state was changed. No external messages were sent. Repository changes are audit artifacts, reusable probes, continuity notes and redaction of one historical plaintext verification token.

## Exact current state

Instance: `https://vibeacademy.cloud`, reached through local MCP `http://127.0.0.1:17321/mcp`.

| Artifact | ID | Current state | Graph | Runtime-profile validation |
|---|---|---|---|---|
| Messenger v1.0.1 | `Y2PjUf1n7qsvk8VW` | Active/published; draft matches published nodes and connections | 111 nodes / 135 connections | Valid; 0 errors, 4 execute-once warnings |
| Messenger v1.0.2 | `ZSKPOlm1YpkAw9Sn` | Inactive; no published version | 121 / 146 | Valid; 0 errors, 4 execute-once warnings |
| FB-01 error handler | `ovcmZmLn9xQrb6Jd` | Inactive; referenced by v1.0.2 | 8 / 7 | Valid; 0 errors, 1 execute-once warning |
| FB-02 config sync | `CNgxCQuHjFc65e5X` | Inactive; main does not consume its cache | 14 / 13 | Valid; 0 errors, 4 execute-once warnings |
| Protected WhatsApp | `2pCu0eK2LPUGQngX` | Active; read only | 171 nodes | Not changed or release-reviewed here |

v1.0.1 saved/published version: `2251e989-d5e3-4bf2-b6d7-dfcd5593127a`.
v1.0.2 draft version: `b500c61b-7ccc-464e-8bbb-02e6d01512b6`.

Canonical comparison hashes of every node's parameters, Code body and credential references, plus connections/settings, matched the local v1.0.1 and v1.0.2 exports to current saved state. The older report of corrupt v1.0.1 AI connections is historical; those connections now match live. This was a drift comparison, not a cryptographic integrity attestation.

Important observations:

- Current Messenger execution listing returned **zero retained executions**. This does not prove it never ran or never sent a message.
- Messenger-filtered provider-context lookup returned **zero rows**. There is no retained provider-acceptance proof from that query.
- Messenger-scoped config-cache lookup returned **zero rows**. In addition to being unconsumed, the proposed cache was not populated in this readback.
- `wa_errors` rows **160** and **161** retain `PAGE_ID_NOT_ALLOWLISTED` from **2026-08-30** and **2026-09-16**, associated with executions `7474036` and `8437015`.
- The screenshots and September evidence show a wrong Page ID, `messengerOn=false`, and missing operator configuration. **The current private Sheet values were not independently reread in this audit.** Do not assert that these historical values still hold.
- Credential references are present, including `Messenger App Secret`, `messenger-mybiz-bot`, `Google Sheets account`, and `OpenAI account 156`. Credential list returned **HTTP 403 / NOT_SUPPORTED**. Binding is not proof of validity, permission, token lifetime, or model compatibility.
- Built-in instance audit returned **HTTP 403**. Its report nevertheless displayed zero findings and “no remediation needed.” Those summaries are invalid as security assurance because the scan failed.
- Health reports **MCP 2.69.0**, with an available MCP update. This is **not the n8n runtime version**. Actual runtime version, deployment mode and patch status remain unknown.

An inactive Error Trigger workflow is not automatically broken: n8n does not require error workflows to be published. The relevant problems are the live main workflow's missing error-workflow attachment and the candidate handler's dependent alert path. [Official Error Trigger behavior](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger).

## What is already built

The current graph contains raw-body HMAC verification, GET verification, POST acknowledgement, Page allowlisting, event expansion, deterministic product/FAQ replies, AI/model/parser/memory connections, opt-in/out handling, customer state, admin/handoff branches, buffering/debounce, lease logic, final send gates, sender actions, provider-response classification, status storage, conversation logging and lead append.

v1.0.2 additionally contains bounded handoff pauses, standby classification, owner-echo handling, fallback model and fallback logging, send caps, unmatched-status logging, and an attached error workflow. These are implementation facts, not blanket runtime acceptance.

The August chained-Sheets amplification fix is retained: `13a`–`13d` use `executeOnce=true`. The four validator warnings are intentional notices, not four remaining failures.

Positive fresh probes verify a valid provider response is accepted; a missing message ID and mismatched recipient are rejected; and a late delivery state does not downgrade an already-read message.

## Gap register: 24 grouped open findings

These are **24 remediation groups**, not 24 independently proven runtime incidents or a percentage score. Eight are release blockers, ten are reliability/completeness gaps, and six are operational/maintainability gaps. Some groups contain related symptoms; unknowns are explicitly identified.

### Release blockers

| ID | Finding and evidence | Required closure |
|---|---|---|
| G01 | **Identity/config acceptance unresolved.** PERSISTED_RUNTIME proves historical Page rejection; current Sheet values and provider permissions are UNKNOWN. | Confirm intended Page, text-preserved IDs, switches, operator destination and credential access; observe a valid signed inbound event reach the intended reply path. |
| G02 | **Concurrent ownership is unsafe.** OFFLINE_FIXTURE: nodes 70/77 reuse the winning buffered event's trace as lease owner, so a second execution admits itself against the first's active lease. STATIC: dedupe is read/write and buffer rows are marked processed before ownership/work succeeds. | Distinct claim ownership per execution, atomic claim/uniqueness or measured serialized fallback, and recoverable processing states. Test overlapping drains, identical mids and lease expiry. |
| G03 | **ACK precedes durable recoverable intake.** STATIC: 200 is returned before a durable inbox/replay contract; a crash or downstream outage can lose acknowledged work. | Verify signature, durably accept the event quickly, then ACK; drain/process asynchronously with recovery. If storage cannot accept the event, do not report successful acceptance. |
| G04 | **Candidate can overwrite WhatsApp's global counter.** LIVE_STRUCTURE: candidate 90b/55b and published WhatsApp use `wa_state` table `xu57AN4YfBMPqKLo`, key `__global__`. | Messenger/Page-qualified key or isolated state. Prove no shared WhatsApp rows change under Messenger tests. |
| G05 | **Default admin prefix is broken.** OFFLINE_FIXTURE: node 22 removes `#` before checking the prefix; authorized `#pause CUSTOMER` routes to AI. | Parse command syntax from unmodified trimmed text before natural-language normalization; positive/negative authorization tests. |
| G06 | **Delivery/read receipt handling is incorrect.** OFFLINE_FIXTURE plus OFFICIAL_DOC: node 14 reverses PSID/Page direction; read timestamps are treated as exact message IDs. | Correct identity direction; reconcile conversation-scoped cumulative watermarks; support optional delivery mids; preserve monotonic status. |
| G07 | **Sensitive config can propagate into execution data/cache.** STATIC: `verifyToken` is not excluded by the generic sensitive-key filter; FB-02 copies Config wholesale. A historical plaintext token was found in the plan and redacted locally. | Allowlist public config, keep secrets in approved credentials, inspect current Sheet/execution exposure privately and decide whether controlled rotation is needed. Redaction alone is not incident closure. |
| G08 | **No current end-to-end acceptance evidence.** UNKNOWN: signed message → correct business reply → provider acceptance → actual customer receipt on the intended release. | Complete bounded acceptance on the exact candidate/version, including failure paths and rollback. Historical green executions do not satisfy this. |

### Reliability and completeness gaps

| ID | Finding and evidence | Required closure |
|---|---|---|
| G09 | **Caps use conflicting dates and non-atomic increments.** STATIC: gate uses UTC date; persistence uses Asia/Dhaka `$now`. Concurrent sends can exceed read/modify/write limits. | One configured timezone and defined counting semantics; atomic reservation/reconciliation or explicit bounded pilot limitation. Test local midnight and simultaneous customers. |
| G10 | **Blind send retries conflict with attempt evidence.** STATIC: sends allow three attempts but envelope/classifier records one. Timeout-after-acceptance can duplicate messages. | Separate retryable rejection from unknown submission outcome; durable attempts/outcomes; no automatic replay of ambiguous sends without a reconciliation policy. |
| G11 | **Sheets remains on the message path.** LIVE_STRUCTURE: four business-content reads per POST execution; FB-02 is inactive and unconsumed, cache empty. | Inline scheduled refresh and make intake/processing consume a validated snapshot; measure shared account quota usage. |
| G12 | **Cache producer has unsafe semantics.** STATIC: legitimate empty sheets stop refresh and retain obsolete records; truncating serialized JSON can produce invalid cache; separate writes lack a committed-generation reader contract. | Distinguish failure from successful emptiness; validate size/parse/schema; publish one coherent generation only after successful reads. |
| G13 | **Feature switches have inconsistent consumers.** OFFLINE_FIXTURE: `quickRepliesOn=false` is bypassed by node 74. STATIC: AI handoff can bypass `escalationOn`. | One authoritative interpretation of each switch shared by all paths; table-driven enabled/disabled tests. |
| G14 | **AI grounding disagrees with deterministic grounding.** OFFLINE_FIXTURE: inactive Products/Knowledge enter system prompt; STATIC: first-40-row truncation limits coverage. | Consistent active-row filtering, deterministic catalog facts and explicit retrieval/size policy; tests for disabled rows, larger catalogs and prompt injection. |
| G15 | **Handoff can still leave customers without service.** STATIC: pause precedes confirmed operator notification; existing `ai_enabled=false` rows are not repaired by the new bounded-pause logic. | Explicit handoff lifecycle, notification outcome/fallback, timed ownership and reviewed migration of legacy states. No blind state reset. |
| G16 | **Error alerts share failing dependencies.** STATIC: FB-01 needs the same Sheets read before alerting and suppresses alert when channel switch is off. Handled/continued errors do not necessarily trigger workflow error handling. | Independent alert configuration/delivery where possible; explicit soft-failure reporting; automatic error-trigger test and external health monitoring. |
| G17 | **Requested spreadsheet feature coverage is incomplete.** STATIC: no Customers/OptOuts sheet synchronization, Followups processing, Analytics_Log or Daily_Analytics. | Define ownership and implement each promised tab, or clearly label unsupported scope. STOP/START state already exists in Data Tables; that is not the same as Sheet synchronization. |
| G18 | **Media capabilities are not implemented here.** STATIC: this main candidate does not provide the full image/voice understanding and voice/image reply paths implied by broad product/config expectations. | Implement and separately test supported formats, binary handling, MIME/size limits, URL safety, provider fallback and text fallback; make unsupported-media text truthful. |

### Operations and maintainability gaps

| ID | Finding and evidence | Required closure |
|---|---|---|
| G19 | **Configuration contract is ambiguous.** STATIC: copied WhatsApp-only keys have no Messenger consumers; `sheetId` is overridden; `messengerWebhookPath` does not control actual trigger path; language/tone coverage is partial. | Typed Messenger-specific registry: key, default, bounds, secret/public classification, owner, consumer, test and restart/publish effect. |
| G20 | **Business logs are incomplete/misleading.** STATIC: conversation log is accepted outbound only; some deterministic replies are marked AI; lead capture depends on send success. | Distinguish inbound, generated, accepted, delivered/read, failed and blocked outcomes; idempotent event IDs and independent lead-capture decision. |
| G21 | **Retention and cleanup are unproven.** LIVE_STRUCTURE: shared maintenance workflow is inactive and both main versions save successful/error executions. UNKNOWN: instance pruning/backups/restore policy. | Bounded Messenger-only cleanup, privacy-aware retention, capacity alerts and demonstrated recovery; avoid deleting shared WhatsApp state. |
| G22 | **Docs and acceptance tests drift.** STATIC: stale node counts, inactive-state descriptions, wrong pause key, cache-outage expectations before cache consumption, and contradictory receipt tests. | Update acceptance around actual contracts. This audit adds retained defect probes, but a full runtime regression suite remains outstanding. |
| G23 | **Scale and memory isolation are not proven.** STATIC/OFFICIAL_DOC: Simple Memory cannot support queue-mode workers; sub-node expressions resolve from the first input item. Multi-customer batching requires dedicated isolation testing. | One customer context per AI invocation, persistent partitioned memory before distributed workers, measured capacity/load tests. Current execution mode is UNKNOWN. |
| G24 | **Runtime security/version posture is unknown.** Credential reads and built-in audit are forbidden; public settings probe did not expose runtime version. MCP version cannot answer runtime patch status. | Obtain least-privilege deployment/version evidence, assess relevant official advisories, run authorized audit, verify backups and credential scopes. |

Node-level configuration evidence and all 11 Sheet tabs are detailed in [CONFIG-COVERAGE.md](CONFIG-COVERAGE.md).

## Reproducible offline evidence

Run from repository root:

```sh
node real-workflows/messenger-ai-agent/audit/readiness-probes.mjs
```

The script also accepts a workflow JSON path. Synthetic inputs only; no network, credentials, writes or real customer payloads.

Current v1.0.2 result:

- **35/35 Code bodies compile.** README's 34-Code-node statement is stale.
- **4 safety probes pass:** provider response accepted, missing-ID rejected, wrong recipient rejected, late status cannot regress read.
- **6 safety probes fail:** admin routing, duplicate lease admission, delivery direction, read direction, cumulative read correlation, shared counter namespace.
- Expected exit status for this current defective candidate: **1**. It is deliberately not a green test suite.
- Additional specialist synthetic probes reproduced Quick Replies switch bypass and inactive product/knowledge inclusion. Their evidence is recorded in CONFIG-COVERAGE; the retained script currently covers the ten probes listed above.

These probes do not emulate the whole n8n scheduler, Data Table node output, item lineage, credentials or provider semantics. Passing them after fixes will be necessary, not sufficient.

## One complete workflow: recommended structure

Preserve the main workflow and its useful behavior. Refine the existing inactive candidate rather than creating more top-level Messenger workflows. Consolidate separate lanes on one canvas:

```mermaid
flowchart TD
  Webhook[GET and POST webhook] --> Verify[Challenge or raw signature validation]
  Verify --> Inbox[Durable validated inbox]
  Inbox --> Ack[Fast HTTP acknowledgement]
  Inbox --> Process[Claim one customer turn]
  Schedule[Scheduled maintenance lane] --> Snapshot[Validated config and business snapshot]
  Snapshot --> Process
  Process --> Route[Consent, ownership, deterministic answer or AI]
  Route --> Gate[Final window, switch, cap and ownership checks]
  Gate --> Outbox[Durable outbound intent and outcome]
  Outbox --> Send[Messenger Send API]
  Send --> Projection[Logs, leads, customers and analytics projections]
  Schedule --> Recovery[Recover due work and ambiguous outcomes]
  Schedule --> Followups[Policy-eligible follow-ups]
  Followups --> Gate
  Schedule --> Cleanup[Bounded cleanup and health checks]
  Error[Automatic Error Trigger and explicit soft failures] --> Observe[Redacted errors and operator alerts]
```

GET verification should take its challenge response path rather than entering the message inbox. The diagram summarizes the POST processing path and does not specify the final n8n wiring.

One workflow can contain Webhook, Schedule and Error Trigger entry points. n8n documents same-workflow error handling, but the consolidated path must be tested on automatic executions. Remove the separate error-workflow reference only after replacement coverage works. Do not delete old helpers as part of an unreviewed consolidation. [Error Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger).

**One workflow does not require one unsafe storage mechanism.** The original no-external-database constraint permits a bounded low-volume Data Table design with explicitly limited guarantees. Strong multi-worker claims need an atomic durable state mechanism and persistent memory; moving to that architecture is a separate infrastructure decision. Merely adding nodes, delays or worker concurrency cannot produce exactly-once delivery.

No official Messenger Send API idempotency-key guarantee was established in this research. Preserve ambiguous provider outcomes and reconcile them; never promise that all external sends can be made exactly once.

## Current documentation implications

1. **Receipt contract:** sender is the customer PSID and recipient is the Page. Read/delivery watermarks are cumulative timestamps; delivery message IDs can be absent. This directly supports G06. [Delivery reference](https://developers.facebook.com/documentation/business-messaging/messenger-platform/reference/webhook-events/message-deliveries), [read reference](https://developers.facebook.com/documentation/business-messaging/messenger-platform/reference/webhook-events/message-reads).
2. **Fast intake:** official webhook material retrieved through Context7 specifies five seconds for acknowledgement, while a Meta FAQ separately mentions a 20-second timeout. Engineer for the stricter bound; use a much lower internal latency target. Persist before ACK without doing Sheets/AI work first. Raw-byte HMAC must include the original encoding. [Webhooks](https://developers.facebook.com/documentation/business-messaging/messenger-platform/webhooks), [FAQ](https://developers.facebook.com/documentation/business-messaging/messenger-platform/faq).
3. **Follow-ups:** ordinary automated replies must respect the standard messaging window. HUMAN_AGENT is for eligible human replies, not an AI workaround. Current changelog deprecates three historical message tags as of April 27, 2026 and points to eligible Messenger Utility Templates/Marketing Messages alternatives. WhatsApp template keys do not implement those contracts. Verify the actual Page's permissions/consent before enabling out-of-window activity. [Policy](https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy), [changelog](https://developers.facebook.com/documentation/business-messaging/messenger-platform/changelog).
4. **Sheets capacity:** documented default read/write quotas are 60 per minute per user/project and 300 per minute per project. Four tab reads alone imply about 15 POST executions/minute against a 60-read allowance before other users, pagination, metadata calls, GET verification or refresh overhead. This is illustrative arithmetic, not a measured capacity guarantee. Use snapshots, batching and bounded backoff. Do not repeat the historical README's exact “40% loss at 100 concurrent writes” as a verified target-specific fact. [Google Sheets limits](https://developers.google.com/workspace/sheets/api/limits).
5. **State capacity:** current Data Table documentation describes light/moderate storage with an instance-wide default limit; historical documents disagree on the numeric default across versions. Check this deployment's version and settings before sizing. No inspected documentation establishes transactional guarantees for this workflow's multi-request lease/dedupe sequences. [Data Tables](https://docs.n8n.io/build/work-with-data/data-tables).
6. **Distributed operation:** official queue-mode guidance uses shared database/Redis infrastructure. Simple Memory is expressly unsuitable for queue-mode production, and first-item sub-node expression behavior requires attention to batch isolation. [Queue mode](https://docs.n8n.io/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode), [Simple Memory](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.memorybufferwindow/).
7. **Patch currency:** n8n's October 1 bulletin lists fixes in 1.123.83, stable 2.41.4 and beta 2.42.1. These are advisory baselines, not a claim that they remain the newest releases. Check the actual runtime/branch before assessing exposure. Do not upgrade production, pick a Graph API version, or claim patch compliance from an MCP version string. The official Graph version table was not successfully retrieved; version support remains a release gate. [Official bulletin](https://community.n8n.io/t/security-update-01-october-2026/318054?tl=de), [n8n advisories](https://github.com/n8n-io/n8n/security/advisories), [Meta version table](https://developers.facebook.com/docs/graph-api/changelog/versions/).

Community research supplied failure scenarios, not implementation authority: GET success with disconnected POST routing, duplicate events and human/bot attribution problems. Examples: [n8n webhook discussion](https://community.n8n.io/t/webhook-not-receive-data-from-post-method/307486), [Messenger builder discussion](https://www.reddit.com/r/n8n/comments/1k4u0c4/i_built_a_comprehensive_instagram_messenger/). Direct Meta web fetches were rate-limited, so current Meta findings rely on Context7-indexed official pages; review again at release time.

## Bounded remediation sequence

1. **Correct the existing inactive candidate's proven defects:** admin parsing, receipt identity/watermarks, counter namespace/day semantics, switch consistency, active-content filtering, distinct lease ownership, truthful attempt policy and public-config allowlist. Retain rollback references and run the defect probes after each class of change.
2. **Finish the single-workflow reliability lanes:** coherent cached snapshot, durable intake/work state, recovery, guarded send outcomes, independent error reporting and safe cleanup. Keep legacy helpers as rollback references until replacement coverage is demonstrated.
3. **Complete the promised business surface:** define Customers/OptOuts authority, inbound/outbound event projection, idempotent leads, analytics aggregates, policy-eligible follow-ups and explicitly supported media. Every exposed config key needs a consumer and acceptance case; remove/label obsolete WhatsApp keys.
4. **Establish deployment readiness:** inspect actual n8n version/mode, scopes, backup/restore, retention, memory isolation and measured throughput. Select a bounded pilot capacity before claiming scalability.
5. **Run authorized acceptance and then promote:** test exact candidate version and approved recipients. Publication, live webhook changes, real messages, credential rotation and production state migration remain protected actions under AGENTS.md. This review did not perform them.

## Required acceptance evidence

| Area | Required cases and proof |
|---|---|
| Ingress | Correct/wrong verify token; signed/unsigned/tampered raw payload; Bangla/emoji bytes; batched entries; unsupported/standby events; fast ACK after durable acceptance |
| Identity | Intended Page only, text-preserved IDs, cross-Page/customer isolation, default admin prefix and unauthorized admin attempts |
| State | Sequential and simultaneous duplicate mids; burst messages; two customers; overlapping leases; worker crash/restart; expired lease recovery; no unrelated WhatsApp writes |
| Config | Each public switch on/off; malformed values; missing/empty tabs; inactive products; larger catalog; stale snapshot; Sheets outage; last-good snapshot; hard switch before send |
| Replies | Deterministic product/FAQ; grounded AI; Bangla/Banglish; model timeout/fallback; prompt injection; media per supported format |
| Policy | STOP while paused; START; owner takeover and expiry; handoff with success/failure/no operator; quiet hours where applicable; messaging-window expiry immediately before send |
| Delivery | Provider accepted response and actual receipt; terminal/rate-limit errors; ambiguous timeout; optional mids; cumulative reads; out-of-order status; attempt accounting |
| Business records | Inbound/outbound IDs, exactly-once logical projection under retries, leads independent of projection failures, Customers/OptOuts authority, analytics dates |
| Operations | Automatic Error Trigger, explicit handled failures, independent alert, snapshot/queue-age alarms, bounded retention, restore and rollback |
| Performance | Measured p95 ACK and reply latency, burst/steady load, quota headroom, customer ordering, failure recovery time and storage growth |

A release record must identify the saved and published versions, execution IDs, provider message IDs where appropriate, customer-visible result, test time and remaining exceptions. No production-ready, zero-loss, unlimited-scale or error-free claim is justified until the relevant evidence exists.
