# WhatsApp Master Read-Only Audit Ledger

## Current authority

- Master workflow ID: `2pCu0eK2LPUGQngX`
- Master workflow name: `WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`
- Target instance: `https://vibeacademy.cloud`
- Audit date: `2026-08-23` (`Asia/Dhaka`)
- Audit run ID: `WA-MASTER-AUDIT-20260823-2007-BDT`
- Current runtime version: `70136b15-813b-4ab5-8a57-dfa714eb42a3` (draft and published are identical)
- Current scope: read-only forensic audit of the single master and its runtime dependencies
- Current audit status: `BLOCKED`
- Pre-audit Git HEAD: `97970bf3c1581a7a537e18bc9fc69f2aac09be1a`
- Audit commit: recorded by the Git commit containing this ledger; an exact commit hash cannot be embedded in the same commit because that would change the hash recursively. The authoritative hash is in `git log` and the audit handoff.

## Safety lock

- Read-only n8n: `PASS`
- No provider sends: `PASS`
- No customer mutation: `PASS`
- No credential mutation: `PASS`
- No webhook mutation: `PASS`
- No workflow activation/publish: `PASS`
- No push: `PASS`
- No workflow execution triggered: `PASS`
- No Data Table or Google Sheets row mutation: `PASS`
- Secret or raw phone-number disclosure: `PASS` (none disclosed)

## Task scoreboard

| Task ID | Area | Status | Evidence | Issue IDs | Last checked |
|---|---|---|---|---|---|
| AUD-001 | Source and runtime truth | `PASS` | Exact `n8n-local` target healthy; current master and 22-workflow inventory read | `AUD-EVIDENCE-001` | 2026-08-23 |
| AUD-002 | Single master identity and topology | `PASS` | Only active Webhook owner is `2pCu0eK2LPUGQngX`; three active support dependencies | `AUD-DOC-001` | 2026-08-23 |
| AUD-003 | Full graph and reachability | `PARTIAL` | 98 nodes, 108 connections, no cycle/orphan after AI links; unsafe cross-item expressions exist | `AUD-HANDOFF-001`, `AUD-TOPOLOGY-001`, `AUD-TOPOLOGY-002` | 2026-08-23 |
| AUD-004 | Webhook and HMAC | `PARTIAL` | Current raw-byte credential HMAC is structurally correct; negative executions are historical-only | `P0-01`, `P0-02` | 2026-08-23 |
| AUD-005 | Event parsing and batching | `BLOCKED` | Parser loops all entries/changes/messages, but downstream `.first()` breaks multi-customer isolation | `AUD-HANDOFF-001` | 2026-08-23 |
| AUD-006 | Configuration and cache | `BLOCKED` | Master consumes cache; scheduled sync is inactive; no freshness enforcement | `AUD-CONFIG-001` | 2026-08-23 |
| AUD-007 | Products, knowledge, and business source precedence | `BLOCKED` | Product snapshot guard exists; non-English policy is hardcoded; business content approval missing | `AUD-AI-001`, `AUD-CONFIG-002` | 2026-08-23 |
| AUD-008 | Maintenance and retention | `BLOCKED` | Maintenance schedule is inactive; coverage and effective retention are incomplete/unknown | `P0-09` | 2026-08-23 |
| AUD-009 | Data plane and concurrency | `BLOCKED` | ACK precedes persistence; dedupe/lease/caps non-atomic; no durable inbox/outbox | `P0-02`, `P0-03`, `P1-03` | 2026-08-23 |
| AUD-010 | Outbound provider and delivery | `BLOCKED` | Direct sender; soft-failure parent paths; no durable retry/DLQ/template fallback | `P0-03`, `AUD-TOPOLOGY-001`, `AUD-HANDOFF-004` | 2026-08-23 |
| AUD-011 | AI grounding and business quality | `BLOCKED` | Structured prompt/parser present; non-English policy contradiction and current model execution proof missing | `AUD-AI-001`, `AUD-EVIDENCE-001` | 2026-08-23 |
| AUD-012 | Human handoff and owner control | `BLOCKED` | Batch isolation, ownership veto, reply path, and notification contract fail current structural checks | `AUD-HANDOFF-001`–`AUD-HANDOFF-004` | 2026-08-23 |
| AUD-013 | Media scope | `DEFERRED` | Media not implemented in current master; inactive candidate evidence only | `AUD-MEDIA-002` | 2026-08-23 |
| AUD-014 | Monitoring and error handling | `PARTIAL` | Error workflow attached; soft failures bypass it; async projection points to inactive old handler | `P0-08`, `AUD-ERROR-001` | 2026-08-23 |
| AUD-015 | Security and privacy | `PARTIAL` | Current HMAC/secret structure passed; credential inventory and built-in audit returned 403 | `AUD-SEC-001`, `AUD-HANDOFF-001` | 2026-08-23 |
| AUD-016 | Test and acceptance evidence | `BLOCKED` | One current execution metadata row exists but detail is pruned; historical IDs not retrievable | `AUD-EVIDENCE-001` | 2026-08-23 |
| AUD-017 | Cutover and rollback | `BLOCKED` | Master already published; repository backup/checksum is for older version | `AUD-RECOVERY-001` | 2026-08-23 |
| AUD-018 | Future feature gates | `COMPLETE` | Gates classified; no future feature authorized or started | — | 2026-08-23 |

## Summary counts

- Total tasks: `18`
- Completed/inspected: `18` (area touched; this does not mean evidence-complete)
- Evidence-complete tasks: `13/18` (`72.2%`)
- Passed tasks: `2`
- Confirmed issue roots: `15`
- Fixed with current live evidence: `0`
- Offline-only check families: `3`
- Blocked tasks: `10`
- Inconclusive/partial tasks: `4`
- Historical evidence families: `6`
- Deferred task areas: `1` (with multiple future features)
- Duplicate findings merged: `4`
- Missing sources: `1` (`real-workflows/whatsapp-ai-agent/AGENTS.md`)
- Unavailable/permission-blocked tool capabilities: `2` (credential inventory; built-in instance security audit)
- `AUDIT_COVERAGE`: all 18 defined areas inspected; `13/18` were evidence-complete
- `SYSTEM_COMPLETION`: `NOT_100_PERCENT_PROVEN`
- Current release scope: supervised, single-business, low-volume text only
- Unsupported claims: no-loss, exact-once, arbitrary-concurrency FIFO, full handoff, media, follow-up, scaling, enterprise, disaster recovery

## Current major issues

### `AUD-HANDOFF-001` — Cross-customer batch context leakage

- Severity: `P0`
- Category: human handoff / item linking / privacy
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: downstream handoff, lead, and logging nodes repeatedly use `$('🧾 Extract & Clean').first()` even when the parser emits multiple customer/message items.
- Why it matters: the first customer's handoff decision, identity, or content can control or contaminate another customer's item.
- Affected workflow/version: `2pCu0eK2LPUGQngX` / `70136b15-813b-4ab5-8a57-dfa714eb42a3`
- Affected nodes: `🔎 Pre-Handoff?`, `📖 Read Handoff Case`, `🧾 Prepare Handoff Case`, `🧾 Restore Handoff Context`, `🛑 Flag Handoff`, `📣 Admin Configured?`, `📣 Alert Admin`, `🚨 Needs Human?`, `🎯 Lead?`, `🧾 Save Lead`, `📊 Log AI Chat`
- Affected table/execution: `wa_handoffs` and downstream logs; no authorized reproduction execution
- Source: fresh published workflow readback; repository backup expressions around the handoff section
- Historical evidence: multi-customer live acceptance was never proven
- Current evidence: static current published graph
- Reproduction status: structurally proven; live reproduction not run
- Customer/operator/security/data impact: wrong response or missed handoff; wrong operator case; privacy and data-integrity risk
- Recommended next decision: block handoff, unattended production, and multi-customer acceptance
- Future mutation required: `YES`

### `AUD-HANDOFF-002` — Human ownership veto expires immediately

- Severity: `P0`
- Category: human ownership veto
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: `🛡️ Sync Handoff Ownership` writes `paused_until=$now.toISO()` for `ASSIGNED`/`ACKNOWLEDGED`; both final vetoes require a future timestamp.
- Why it matters: AI/customer side effects are not reliably stopped while a human owns the case.
- Affected workflow/version: master `70136b15-813b-4ab5-8a57-dfa714eb42a3`; sender `9316351a-e4d4-45e3-a3bd-243499f5d8e0`
- Affected nodes/table: `🛡️ Sync Handoff Ownership`, `🧾 Final Ownership Veto`, `🛡️ Final Side-Effect Veto`; `wa_state`
- Affected execution: none retained/currently reproducible
- Source/current evidence: fresh current node parameters
- Historical evidence: older offline handoff suites did not establish this complete live lifecycle
- Reproduction status: static current proof
- Impact: AI can respond during claimed human ownership; customer and operator control conflict
- Recommended next decision: human handoff remains blocked
- Future mutation required: `YES`

### `AUD-HANDOFF-003` — No operator-to-customer reply path

- Severity: `P0`
- Category: operator control
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: commands cover `assign`, `ack`, `resolve`, and `resume`; `📨 Admin Reply` responds to the admin; `🛑 Owner Echo (Phase 4)` is a no-op.
- Why it matters: the advertised handoff lifecycle cannot deliver a human reply to the customer inside this system.
- Affected workflow/version: `2pCu0eK2LPUGQngX` / `70136b15-813b-4ab5-8a57-dfa714eb42a3`
- Affected node/table/execution: `📨 Admin Reply`, `🛑 Owner Echo (Phase 4)`, `wa_handoffs`; no current execution retained
- Source/current evidence: fresh current graph and command parser
- Historical evidence: claim/resolve/resume remained pending in prior release records
- Reproduction status: static current proof
- Impact: customer waits without an in-system operator reply; lifecycle/business acceptance impossible
- Recommended next decision: do not release handoff
- Future mutation required: `YES`

### `AUD-HANDOFF-004` — Operator alert has no template fallback

- Severity: `P0`
- Category: operator notification delivery
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH` structurally; `MEDIUM` for present provider recurrence
- Exact current truth: `📣 Alert Admin` sends free-form text; sender supports only text/image/audio; `131047` is permanent and no template branch exists.
- Why it matters: outside the service window, a queued case may exist while the operator is never notified.
- Affected workflow/version: master current version; sender `9316351a-e4d4-45e3-a3bd-243499f5d8e0`
- Affected nodes/table/execution: `📣 Alert Admin`, `📤 Send`, `wa_handoffs`; historical chain `6997397`–`6997400`
- Source: current graphs; historical provider status `131047 Re-engagement message`
- Current evidence: structural; no retained current provider execution
- Reproduction status: historical provider failure, not re-run
- Impact: invisible/unclaimed handoff
- Recommended next decision: approve a compliant notification contract before live handoff acceptance
- Future mutation required: `YES`

### `AUD-AI-001` — Non-English return policy is hardcoded

- Severity: `P0`
- Category: AI/business grounding
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: English uses a Knowledge answer, but Bangla/Banglish/mixed branches emit a fixed seven-day policy and conditions.
- Why it matters: the bot can make stale or unauthorized customer-visible policy/legal claims.
- Affected workflow/version/node: master current version; `🧾 Extract & Clean`
- Affected table/execution: `wa_config_cache` Knowledge domain; no current execution retained
- Source/current evidence: fresh current node code
- Historical evidence: prior business matrices did not prove source parity across languages
- Reproduction status: static current proof
- Impact: customer correctness and business/legal risk
- Recommended next decision: block non-English policy acceptance until source-grounded
- Future mutation required: `YES`

### `AUD-CONFIG-001` — Configuration synchronization is stopped

- Severity: `P0`
- Category: configuration/control plane
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: master reads `wa_config_cache`; `9nj2rDvOxQkRP0IO` and Products candidate `zmfxTteR1sTrjvvX` are inactive; master has no replacement schedule and does not enforce snapshot age.
- Why it matters: Sheets changes are not guaranteed to reach production, while an old structurally valid snapshot can remain active indefinitely.
- Affected workflow/version/table: master current version; `9nj2rDvOxQkRP0IO @ 7c69bebf-0748-4cd8-8529-122c3eba9c7e`; `wa_config_cache`
- Affected nodes/execution: `🗃️ Load Config`; no current sync execution
- Source: fresh workflow inventory/readback; conflicts with older final-state docs
- Historical evidence: last-known-good guards exist only in inactive sync logic
- Current evidence: current inactive state plus cache metadata snapshot dated 2026-08-22
- Reproduction status: runtime metadata proof
- Impact: stale business/product/knowledge/operator configuration
- Recommended next decision: this is the first separate remediation gate
- Future mutation required: `YES`

### `P0-02` — ACK before durable inbox and non-atomic dedupe

- Severity: `P0`
- Category: data plane
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: `📨 Respond 200` precedes config, parsing, dedupe, and persistence; `🆔 New wamid?` plus `🆕 Record wamid` is a separate read/write and the write can continue on error.
- Why it matters: a crash after ACK can lose the message; concurrent duplicates can both proceed.
- Affected workflow/version/table: master current version; `wa_dedupe`
- Affected execution: none authorized; historical decision file preserves the risk
- Source: fresh topology; `tasks/evidence/P0-02-inbox-decision.md`
- Historical evidence: PostgreSQL staging contract `34/34` is isolated only
- Current evidence: current graph
- Reproduction status: structural
- Impact: data loss/duplicate processing under failure or concurrency
- Recommended next decision: supervised low-volume only; no no-loss claim
- Future mutation required: `YES`

### `P0-03` — No durable outbox/replay contract

- Severity: `P0`
- Category: outbound data plane
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: sender calls Graph directly; no intent/outbox table, retry consumer, DLQ consumer, or ambiguous-send reconciliation exists; `📤 Send` has no node retry.
- Why it matters: timeout/429/5xx/restart can lose or duplicate sends; counters and ordering are not atomic.
- Affected workflow/version: `V2mTqvY6wx57jKMg` / `9316351a-e4d4-45e3-a3bd-243499f5d8e0`
- Affected table/node/execution: `wa_provider_context_p4`; `📤 Send`; no current retained execution
- Source/current evidence: fresh sender graph
- Historical evidence: isolated PostgreSQL `34/34` only
- Reproduction status: structural
- Impact: delivery reliability, caps, ordering, replay
- Recommended next decision: no unattended/scale claim
- Future mutation required: `YES`

### `P1-03` — Customer lease is not atomic

- Severity: `P1`
- Category: concurrency
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: lease uses read → decide → upsert, not compare-and-set; acquisition error can continue as a regular item.
- Why it matters: concurrent turns or storage errors can proceed without proven exclusive ownership.
- Affected workflow/version/table: master current version; `wa_customer_leases_p3`
- Affected nodes: `💾 Acquire Customer Lease`, `🧾 Restore Turn Context After Lease`
- Affected execution: historical lease-liveness IDs exist but are no longer retrievable
- Source/current evidence: current graph
- Historical evidence: `7045405`, `7045437`, `7045478`, `7045524` documented release for observed turns only
- Reproduction status: structural; arbitrary concurrency not run
- Impact: ordering/duplicate/customer-state risk
- Recommended next decision: do not call lease atomic or crash-proof
- Future mutation required: `YES`

### `P0-09` — Maintenance and retention are stopped/incomplete

- Severity: `P0` for unattended acceptance; `P1` for the declared supervised pilot
- Category: maintenance/privacy
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: `SFTYrhPr2xQKvFuf` is inactive and master has no schedule; planned cleanup omits several PII-capable/audit/state tables and its dedupe boundary is shorter than the documented retry horizon.
- Why it matters: data/executions may grow or be retained incorrectly; future activation without review could remove dedupe evidence too early.
- Affected workflow/table: `SFTYrhPr2xQKvFuf @ 18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0`; all 12 `wa_*` tables
- Affected nodes/execution: `⏰ Hourly`; no current execution
- Source/current evidence: fresh inactive state and workflow body
- Historical evidence: older docs incorrectly say published
- Reproduction status: runtime metadata/static
- Impact: privacy, capacity, recovery evidence
- Recommended next decision: separate dry-reviewed retention gate; do not run cleanup in this audit
- Future mutation required: `YES`

### `P0-08` / `AUD-TOPOLOGY-001` — Soft failures can appear green

- Severity: `P1` for supervised scope; `P0` for unattended acceptance
- Category: error handling/observability
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: many Data Table and all outbound Execute Workflow nodes use `continueRegularOutput`; handled soft failures do not necessarily invoke the workflow-level error handler.
- Why it matters: a successful parent execution can coexist with no provider send, no operator alert, or missing logs.
- Affected workflows/versions: master current version; active dependencies
- Affected nodes/table/execution: outbound call nodes and state/log writes; historical `7044103`, `7044145`
- Source/current evidence: fresh node settings
- Historical evidence: sender-unpublished failure class occurred live
- Reproduction status: structural current plus historical live
- Impact: silent customer/operator/business failure
- Recommended next decision: keep supervision and require result/status correlation
- Future mutation required: `YES`

### `AUD-EVIDENCE-001` — Current execution detail is unavailable

- Severity: `P0` acceptance blocker
- Category: test/acceptance evidence
- Status: `BLOCKED_BY_MISSING_EVIDENCE`
- Confidence: `HIGH`
- Exact current truth: workflow-specific list returned metadata for `7062683` (`success`, webhook); immediate detail read returned `Not Found`; sampled historical IDs also returned `Not Found`.
- Why it matters: node output, child IDs, provider IDs/status, and customer/operator-visible results cannot be independently re-read.
- Affected workflow/version/execution: master current version; `7062683` plus documented `704*`/`699*` evidence
- Affected node/table: all behavioral acceptance paths
- Source/current evidence: fresh n8n-local execution API
- Historical evidence: repository evidence index below
- Reproduction status: no new tests authorized
- Impact: current live/business acceptance cannot be claimed
- Recommended next decision: preserve historical labels; require a separately approved bounded acceptance run after remediation
- Future mutation required: `NO` for this audit; later external-effect test requires approval

### `AUD-RECOVERY-001` — Backup/checksum does not match current master

- Severity: `P1`
- Category: cutover/rollback
- Status: `CONFIRMED_EXISTS`
- Confidence: `HIGH`
- Exact current truth: repository export is version `e89e3de8-7830-41ff-a444-396da8295215`, while current published version is `70136b15-813b-4ab5-8a57-dfa714eb42a3`.
- Why it matters: the checked backup cannot be represented as an exact rollback artifact for the current graph.
- Affected workflow/version: master current version
- Affected file/hash: `tasks/backups/final-release/2pCu0eK2LPUGQngX-e89e3de8-7830-41ff-a444-396da8295215-WA-Customer-Automation-Control-Plane-v1.0.0-CANDIDATE.json`; `d23ace1b3bef4c3774118ceb47ab46e30abbccd4be3445417ff65e78f3aa01b0`
- Affected node/table/execution: full graph; n8n version history remains available
- Source/current evidence: fresh version/hash reconciliation
- Historical evidence: version-history records `1013`–`999`
- Reproduction status: checksum comparison
- Impact: rollback/cutover confidence reduced
- Recommended next decision: current sanitized export/checksum only in a separately approved repository workflow
- Future mutation required: `YES` (documentation/backup only)

### `AUD-SEC-001` — Full credential/instance security attestation blocked

- Severity: `P1`
- Category: security/tooling
- Status: `BLOCKED_BY_MISSING_TOOL`
- Confidence: `HIGH`
- Exact current truth: credential list returned `403 NOT_SUPPORTED`; built-in audit returned `403 Forbidden`; workflow reference metadata and custom scan were still available.
- Why it matters: unused credentials, instance hardening, and effective secret posture cannot be fully attested.
- Affected workflow/version: instance-wide; master current version
- Affected credentials: names/types/IDs referenced only; no values read
- Source/current evidence: fresh n8n-local API responses
- Reproduction status: tool capability check
- Impact: security evidence is partial, not a proven secret exposure
- Recommended next decision: obtain supported read-only security metadata in a later audit
- Future mutation required: `NO`

### Other bounded findings

- `AUD-MEDIA-002` — `P1`, `CONFIRMED_EXISTS`, `HIGH`: media types are parsed but not processed or deterministically rejected; keep media stopped.
- `AUD-ERROR-001` — `P1`, `INCONCLUSIVE`, `MEDIUM`: async projection points its workflow-level errors to inactive `Mpjm0J2RnXZV1azn`.
- `AUD-DOC-001` — `P3`, `CONFIRMED_EXISTS`, `HIGH`: active dependencies and Sticky Notes still say `(INACTIVE)`/unpublished.
- `AUD-TOPOLOGY-002` — `P3`, `CONFIRMED_EXISTS`, `HIGH`: `📦 Raw→Text` is a reachable terminal parallel branch; no direct runtime defect proven.
- `AUD-CONFIG-002` — `P0`, `BLOCKED_BY_MISSING_EVIDENCE`, `MEDIUM`: structured delivery/opening/policy fields were not proved current/approved; `businessInfo` contains example-like text.
- `P0-01` — `NOT_FOUND_IN_CURRENT_MASTER`, `HIGH` structural confidence: the old `$env`/decoded-body HMAC defect is absent; current live negative evidence is historical-only.

## Current decision

- New feature development: `STOP`
- Current supervised text pilot: `BLOCKED`
- Unattended production: `BLOCKED`
- Human handoff: `BLOCKED`
- Media: `DEFERRED`
- Follow-up: `BLOCKED`
- Scale: `BLOCKED`
- Cutover: `BLOCKED`
- `CUTOVER_STATUS = BLOCKED_BY_EVIDENCE`

## Next approved audit or engineering gate

One separately approved, bounded P0 remediation gate: first restore and verify `WA-04` configuration synchronization/freshness without changing customer-visible behavior, then repair the proven handoff isolation/ownership/reply/notification contract before any live acceptance. No new feature begins from this audit.

## Previous run history

| Audit run ID | Date | Result | Master version | Notes |
|---|---|---|---|---|
| `WA-MASTER-AUDIT-20260823-2007-BDT` | 2026-08-23 | `BLOCKED` | `70136b15-813b-4ab5-8a57-dfa714eb42a3` | First single-master forensic ledger; read-only; current P0 structural and evidence gates remain open. |

## Remediation run `WA-GOLDEN-REMEDIATION-20260823-W0`

### Run control and current baseline

- Branch: `main`
- Pre-run HEAD: `30bbed079ae9994079efd8b9a141ae917c356915`
- Worktree at start: unrelated modified and untracked files existed; none were
  staged, overwritten, or included by assumption.
- Target verified through `n8n-local`: `https://vibeacademy.cloud`
- Golden workflow: `2pCu0eK2LPUGQngX`
- Golden version: `70136b15-813b-4ab5-8a57-dfa714eb42a3`
- Golden state: active/published; saved draft and published pointer identical
- Golden graph: 98 canvas nodes; 78 connection sources; current validator
  result `valid=true`, 0 errors, 0 warnings
- Active dependency family: sender `V2mTqvY6wx57jKMg`, error workflow
  `0Nzkbi3rTdU4Tr6W`, async projection `GUK5cNasnlD1OUpS`
- Dependency error-routing defect: active async projection
  `GUK5cNasnlD1OUpS` still points `settings.errorWorkflow` to inactive legacy
  `Mpjm0J2RnXZV1azn`; this remains `AUD-ERROR-001 OPEN`
- Current execution detail: no retained Golden executions returned
- Credential inventory: `BLOCKED_EXTERNAL`, HTTP 403 `NOT_SUPPORTED`
- Built-in security audit: `BLOCKED_EXTERNAL`, HTTP 403; custom scan is not a
  substitute for built-in or credential coverage
- Project-local `real-workflows/whatsapp-ai-agent/AGENTS.md`: missing after
  repository search; root `AGENTS.md` remains authoritative
- n8n mutation/publish/activation/test execution: none
- Provider/customer message or side effect: none
- Push: none

### W0 rollback artifacts

| Workflow | Version | SHA-256 | Artifact |
|---|---|---|---|
| Golden `2pCu0eK2LPUGQngX` | `70136b15-813b-4ab5-8a57-dfa714eb42a3` | `51b010276104569f049d6fbd83c775370e1d89e6f905cef9d5168c4e73261aa4` | `tasks/backups/whatsapp-remediation-2026-08-23/2pCu0eK2LPUGQngX-70136b15-813b-4ab5-8a57-dfa714eb42a3.json` |
| Sender `V2mTqvY6wx57jKMg` | `9316351a-e4d4-45e3-a3bd-243499f5d8e0` | `27122d5ef725cb1d512fa04a3cb029bacc9f3eb4f1cb832ce7cd02140b099af4` | `tasks/backups/whatsapp-remediation-2026-08-23/V2mTqvY6wx57jKMg-9316351a-e4d4-45e3-a3bd-243499f5d8e0.json` |
| Error `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` | `b83ba162a1d46b743cf1bd5327bfee62e0606006c41a108c2b0b229a4be005ca` | `tasks/backups/whatsapp-remediation-2026-08-23/0Nzkbi3rTdU4Tr6W-09153e30-73fc-4e6f-8caf-a8858b084bad.json` |
| Projection `GUK5cNasnlD1OUpS` | `1ff4350a-a9c4-4745-a911-12032f368089` | `d67d72d22127ac327786dcff0698996a5d239ec15e2206d6ef5dc6d9197fd3f7` | `tasks/backups/whatsapp-remediation-2026-08-23/GUK5cNasnlD1OUpS-1ff4350a-a9c4-4745-a911-12032f368089.json` |

Server-side Golden history ID `1013` is the exact version-history rollback
reference. Repository artifacts parsed and matched their recorded checksums.
No restore or production rollback was executed; `AUD-RECOVERY-001` is therefore
`FIXED_OFFLINE`, not `VERIFIED_LIVE`.

### Remediation task state

- Total tasks: `20`
- `OPEN`: `8`
- `IN_PROGRESS`: `0`
- `FIXED_OFFLINE`: `2`
- `VERIFIED_STAGING`: `0` newly integrated into the current n8n release
- `VERIFIED_LIVE`: `0`
- `BLOCKED_EXTERNAL`: `8`
- `BLOCKED_EVIDENCE`: `1`
- `ROLLED_BACK`: `0`
- `CLOSED`: `1` (`AUD-MEDIA-002` closed only as
  `DEFERRED_NOT_CURRENT_SCOPE`; media capability is not implemented or accepted)

`FIXED_OFFLINE`: `AUD-RECOVERY-001` (fresh readback family and checksums) and
`P0-01` (12/12 raw-byte HMAC regression fixtures). The HMAC label does not
assert a new live negative test.

`BLOCKED_EXTERNAL`: `AUD-HANDOFF-004` (approved template contract),
`AUD-CONFIG-001` (approved source change and controlled WA-04 runtime gate),
`P0-02`, `P0-03`, and `P1-03` (approved transactional data plane or explicit
lower-guarantee decision), `P0-09` (owner/legal retention periods and protected
activation review), `AUD-SEC-001` (credential/built-in audit permission), and
`AUD-CONFIG-002` (approved current business/policy source data).

`BLOCKED_EVIDENCE`: `AUD-EVIDENCE-001`; current Golden execution detail is
absent and no provider/customer test was authorized in this run.

### Offline and staging test record

- HMAC raw-byte fixtures: `12/12 PASS`
- Isolated PostgreSQL data-plane harness: `34/34 PASS`; not connected to n8n
- Owner state contract: `7/7 PASS`; design contract only
- Outbound policy contract: `10/10 PASS`; design contract only
- Grounding guard: `8/8 PASS`; design contract only
- Prompt-injection corpus: `18 checks PASS` across 19 corpus cases
- Single-business isolation contract: `9/9 PASS`; not multi-tenant proof
- Handoff recovery harness: `33/33 PASS`; offline synthetic only
- Prompt-4 regression harness: `35/35 PASS`; offline synthetic only
- E2E matrix integrity: `PASS`; matrix evidence is not a new runtime test
- Monitoring simulator: `10/10 PASS`; independent alerting remains unproven
- Recovery harness initially failed because it hardcoded five legacy production
  workflows while the stale manifest contained six. The manifest now carries a
  current four-workflow runtime overlay and exact readbacks; the corrected
  recovery harness passes 12 checks and validates all four exports.
- The legacy `deployment_lock` remains intentionally fail-closed and does not
  pass protected preflight: it contains superseded 21-workflow/8-active parity,
  stale RF1/canary pointers, and expired parity evidence. Its status is marked
  historical; the current runtime overlay is not a deployment authorization.
- `test-handoff-recovery-final.mjs` was already modified in the user worktree
  before this run. Its 33/33 result is current-worktree offline evidence only;
  the file was not staged or committed by this remediation run.

### Protected gates and release decision

- Stale browser-editor absence was not independently provable. No API workflow
  write was attempted.
- W1 through W5 current-production repairs require controlled workflow writes,
  source/credential/owner inputs, or a transactional resource that is not yet
  approved. They remain open or externally blocked; offline harnesses do not
  close them.
- W6 stopped before live acceptance because mandatory current execution,
  provider, customer/operator, configuration-source, and security evidence is
  unavailable.
- W7 publish/activation/cutover was not attempted and remains explicit-approval
  gated.
- W8 future media, follow-up, campaign, multi-tenant, queue-scale, and enterprise
  features remain `DEFERRED_NOT_CURRENT_SCOPE` and inactive.
- Final status: `BLOCKED_BY_EVIDENCE`
- `READY_FOR_FEATURE_DEVELOPMENT = false`
- W0 baseline commit: `64f3f9f0cb2a6e6aa077c5dda962864cf6b5c089`
- Independent challenger: `CHALLENGED_WITH_BLOCKERS`; exact artifact/live graph
  parity passed, while error routing, legacy deployment lock, live restore,
  security permissions, and runtime/provider/customer evidence remain blocked
- Release guardian: `BLOCKED_BY_EVIDENCE`

`BLOCKED: current Golden remediation has no authorized controlled-write/editor-safety window, no approved compliant alert template, no approved transactional live data plane, incomplete approved business/policy data, HTTP 403 security metadata coverage, and no current provider/customer execution evidence | OWNER ACTION: close or hard-refresh every Golden editor tab; provide the approved template and current business/config source; decide the transactional data-plane or accepted lower guarantee; grant read-only credential/audit capability; authorize a redacted test recipient and bounded acceptance window | AFTER THAT: re-read version 70136b15-813b-4ab5-8a57-dfa714eb42a3, apply the smallest draft-only repair, and run one controlled evidence-preserving acceptance sequence`

## Single-agent resume `WA-GOLDEN-SINGLE-AGENT-RESUME-20260823`

### Run control

- `SINGLE_AGENT_RUN=true`
- `MULTI_AGENT_USED=false`
- Session model/effort: `SESSION_MODEL_UNVERIFIABLE`; this client did not expose
  a trustworthy current model/effort identifier, so this run does not claim
  `gpt-5.6-sol` or `medium`.
- Branch: `main`
- Pre-resume HEAD: `5e2a8d9fa138a07c7c6b0a83f6fe8ce26460ddae`
- Existing modified and untracked user files were preserved and were not staged.
- Mandatory routes: `n8n-local`, `n8n-docs`, and Context7 all responded.
- No subagent, background-agent server, `codex agents`, hosted n8n MCP, workflow
  mutation, provider request, customer message, activation, publish, rollback,
  credential operation, or remote push was performed.

### Targeted W0 resume readback

- `n8n-local` health: `status=ok`, target `https://vibeacademy.cloud`.
- Golden identity: `2pCu0eK2LPUGQngX`, `WA · Customer Automation Control
  Plane — v1.0.0 (CANDIDATE)`.
- Saved and active version pointers remain
  `70136b15-813b-4ab5-8a57-dfa714eb42a3`; `active=true`; `updatedAt` remains
  `2026-08-22T12:08:53.989Z`.
- Current graph remains 98 canvas nodes and 78 connection sources. Instance
  validation remains `valid=true`: 92 enabled nodes, 108 valid connections,
  0 invalid connections, 0 errors, and 0 warnings.
- No runtime drift trigger was found. The exact W0 Golden rollback artifact was
  reused; its SHA-256 re-read remains
  `51b010276104569f049d6fbd83c775370e1d89e6f905cef9d5168c4e73261aa4`.
- Server-side Golden rollback reference remains history ID `1013`. No restore
  was executed, so recovery remains `FIXED_OFFLINE`, not `VERIFIED_LIVE`.

### Sequential W1-W7 disposition

| Wave | Result | Current evidence and gate |
|---|---|---|
| W1 | `BLOCKED_EXTERNAL` | Existing WA-04 `9nj2rDvOxQkRP0IO` is inactive (`activeVersionId=null`), version `7c69bebf-0748-4cd8-8529-122c3eba9c7e`. Its 16-node draft includes Config, Quick_Replies, Knowledge, Products, and snapshot build/publish paths, but no snapshot expiry/max-age/last-success/last-error enforcement was found. It still references inactive legacy error workflow `Mpjm0J2RnXZV1azn`. No approved harmless source mutation/restoration value or controlled write window was supplied. |
| W2 | `BLOCKED_EXTERNAL` | Current Golden readback still contains cross-item `.first()` references on the affected handoff/log/reply paths; `Admin Reply` remains soft-success capable. No editor-safety confirmation, approved outside-window template, authorized test recipient, or provider acceptance window was supplied. |
| W3 | `BLOCKED_EXTERNAL` | No approved current business/policy source was supplied. The existing offline grounding, multilingual, injection, HMAC, and unsupported-media evidence was not promoted to runtime evidence and was not repeated without a changed surface. |
| W4 | `BLOCKED_EXTERNAL` | No approved transactional production data plane or explicit accepted lower-guarantee decision was supplied. The isolated PostgreSQL harness remains offline evidence only; no production database/table mutation was attempted. |
| W5 | `BLOCKED_EXTERNAL` | Credential inventory still returns HTTP 403 `NOT_SUPPORTED`; the built-in audit portion also reports HTTP 403. The custom heuristic scan completed but is partial evidence only and cannot establish credential or built-in security PASS. Async projection `GUK5cNasnlD1OUpS` remains active on `1ff4350a-a9c4-4745-a911-12032f368089` while pointing to inactive legacy handler `Mpjm0J2RnXZV1azn`; current active handler remains `0Nzkbi3rTdU4Tr6W`. The previously exposed Context7 bearer token is treated as compromised; no token value was accessed or printed, and no rotation authority was available. |
| W6 | `BLOCKED_EVIDENCE` | Targeted validation/readback passed, but the Golden execution query returned zero retained executions. No current provider/customer/operator acceptance was authorized; unchanged offline suites were not rerun merely to manufacture fresh-looking evidence. |
| W7 | `BLOCKED_EXTERNAL` | No publish, activation, cutover, provider, customer, webhook, or data-mutation approval was supplied. Safe previous runtime state was left unchanged. |

### Resume decision

- Remediation task counts remain: total `20`; `OPEN=8`, `IN_PROGRESS=0`,
  `FIXED_OFFLINE=2`, `VERIFIED_STAGING=0`, `VERIFIED_LIVE=0`,
  `BLOCKED_EXTERNAL=8`, `BLOCKED_EVIDENCE=1`, `ROLLED_BACK=0`, `CLOSED=1`.
- Existing offline test evidence remains historical/current-worktree evidence at
  its recorded level; no unchanged test family was re-labelled as new runtime
  proof.
- Custom security scan: 22 workflows scanned and 23 heuristic findings
  reported (3 high, 19 medium, 1 low). These require review; they are not a
  built-in audit result and no automatic fix was authorized.
- Future media, follow-up, campaign, multi-tenant, queue-scale, and enterprise
  work remains `DEFERRED_NOT_CURRENT_SCOPE`.
- Final status: `BLOCKED_EXTERNAL_APPROVAL`
- `READY_FOR_FEATURE_DEVELOPMENT=false`
- Evidence commit: `fcc01938d3be45d79f76a1b387be3273aeff92d4`,
  `docs(whatsapp): record single-agent remediation blockers`
- Push: `NO_PUSH=true`

`BLOCKED: protected remediation requires owner-controlled editor/write safety, approved business/config data and compliant template, an approved transactional data-plane decision, read-only credential/audit permission, rotation of the exposed Context7 bearer token, and an authorized redacted acceptance recipient/window | OWNER ACTION: revoke and rotate the exposed Context7 bearer token through its provider account without sharing the replacement value | AFTER THAT: verify the Context7 route succeeds with redacted configuration before opening the controlled W1 write gate`

## Single-agent remediation gate `WA-GOLDEN-SINGLE-AGENT-20260823-R2`

This section supersedes only the owner-action assumptions in the immediately
preceding resume section. It does not rewrite or upgrade historical evidence.

### Settled owner inputs

- `SINGLE_AGENT_RUN=true`; `MULTI_AGENT_USED=false`.
- The owner confirmed all Golden editor tabs are closed/refreshed.
- Context7 token rotation is explicitly not part of this run. No token was
  read, printed, changed, or added to an approval request.
- Owner-supplied screenshot evidence identifies candidate template
  `human_support_request`, Utility, English, `Active - Quality pending`, visible
  template ID `1606631144420355`, updated 2026-08-22. This is candidate evidence,
  not a current provider send/status or sender-compatibility PASS.
- No live-test authorization packet, publish/cutover authorization, Data Table
  mutation approval, or provider-send authorization was supplied.

### Current baseline and rollback

- Pre-run HEAD: `e838463dafc1621aff0746e63970cd81b20a806d`.
- `n8n-local` health again resolved `https://vibeacademy.cloud`.
- Golden `2pCu0eK2LPUGQngX` remains active with identical saved and published
  pointers `70136b15-813b-4ab5-8a57-dfa714eb42a3`, 98 canvas nodes and 78
  connection sources. No runtime drift was found.
- Existing exact rollback artifact was reused and verified:
  `tasks/backups/whatsapp-remediation-2026-08-23/2pCu0eK2LPUGQngX-70136b15-813b-4ab5-8a57-dfa714eb42a3.json`, SHA-256
  `51b010276104569f049d6fbd83c775370e1d89e6f905cef9d5168c4e73261aa4`.
- Server history reference remains Golden history ID `1013`. No restore was
  executed.

### Newly reconciled gates

- Current `wa_config_cache` contains 62 rows and snapshot
  `cfg-mt4aoo7d-9668143e` / checksum `9668143e`, synced 2026-08-22. It is not an
  approved coherent business source: BusinessInfo describes an electronics
  catalog while Products contains sample T-shirts; payment sources differ;
  media wording promises disabled modalities; `handoffPauseMinutes=0`; and
  snapshot maximum-age/last-success/last-error enforcement is absent.
- Existing WA-04 `9nj2rDvOxQkRP0IO` remains inactive at draft
  `7c69bebf-0748-4cd8-8529-122c3eba9c7e`. It was not mutated.
- Supported `validateOnly` operations proved that WA-04 and active async
  projection `GUK5cNasnlD1OUpS` can structurally change their `errorWorkflow`
  setting from inactive `Mpjm0J2RnXZV1azn` to current active
  `0Nzkbi3rTdU4Tr6W`. The operations were not applied because the release gate
  and active-workflow publication boundary remain unmet.
- n8n official documentation describes Data Table upsert as filter-based
  update-or-insert; it does not establish the unique-constraint/transactional
  guarantees required for the inbox/outbox/lease claims. No approved project
  PostgreSQL resource was found.
- Credential inventory still returns HTTP 403 `NOT_SUPPORTED`; the built-in
  security audit still reports HTTP 403. The custom scan found 23 heuristic
  items across 22 workflows and remains partial evidence only.
- Official Meta documentation requests were rate-limited with HTTP 429, and
  no supported provider-management read was available. Template exact language
  code/current sender compatibility therefore remain `BLOCKED_EXTERNAL`.
- Golden execution listing remains empty; live provider/customer acceptance
  remains unrun and unauthorised.

### Safe repository remediation completed

- Added current-runtime authority warnings to README, START-HERE, and
  ARCHITECTURE so the historical five-workflow activation instructions are no
  longer presented as current release actions.
- Created exactly one local, Git-ignored owner decision file:
  `tasks/OWNER-APPROVAL-PACKET.local.md`. It contains the discovered non-secret
  business facts, source conflicts, A/B data-plane choice, template fields,
  retention fields, security-permission request, and optional bounded live-test
  authorization. It contains no token or raw phone number.
- `AUD-DOC-001` remains `OPEN`: repository entry-point drift is repaired
  offline, but current runtime workflow names/Sticky Notes still contain stale
  `(INACTIVE)` or unpublished wording.
- No workflow, credential, Google Sheet, Data Table row, webhook, provider,
  customer, activation, publication, rollback, or remote state was changed.

### R2 release decision

- Targeted R2 verification: HMAC authenticity fixtures `12/12 PASS`; inbox
  boundary audit `7/7 PASS` as a detector of the current non-atomic risk;
  soft-failure audit `PASS` as a detector with 19 critical continued nodes and
  no integrated typed runtime envelope; owner state `7/7 PASS`; policy gate
  `10/10 PASS`; grounding guard `8/8 PASS`; injection corpus 18 checks across
  19 cases; single-business isolation `9/9 PASS`; handoff recovery `33/33
  PASS` from the pre-existing modified worktree file; recovery artifacts
  `12/12 PASS`; isolated PostgreSQL data-plane `34/34 PASS`. None of these
  offline/staging results is live integration or provider/customer evidence.
- Task counts remain: total `20`; `OPEN=8`, `IN_PROGRESS=0`,
  `FIXED_OFFLINE=2`, `VERIFIED_STAGING=0`, `VERIFIED_LIVE=0`,
  `BLOCKED_EXTERNAL=8`, `BLOCKED_EVIDENCE=1`, `ROLLED_BACK=0`, `CLOSED=1`.
- Final status: `BLOCKED_EXTERNAL_APPROVAL`.
- `READY_FOR_FEATURE_DEVELOPMENT=false`.
- Context7 rotation and editor-tab closure are no longer blockers.
- Evidence commit: `11e512eb60f374514ea5dffcc7720e7e3a4d937f`,
  `docs(whatsapp): reconcile remediation approval gates`.
- `NO_PUSH=true`.

`BLOCKED: the current source contains conflicting real-versus-sample business data, no A/B transactional-store decision is recorded for this run, human_support_request language/sender compatibility is unverified, security metadata remains HTTP 403, retention periods are unset, and no bounded live-test authorization exists | OWNER ACTION: open tasks/OWNER-APPROVAL-PACKET.local.md and fill the six short decision sections without adding any phone number or token | AFTER THAT: re-read the approved packet and run the WA-04/source/template/data-plane preflight once`

## Owner-input reconciliation `WA-GOLDEN-SINGLE-AGENT-20260824-R3`

- Owner approved the MojarSoft electronics BusinessInfo supplied in the current
  session as the intended business source and approved replacing the sample
  Products data with the matching electronics catalog.
- Owner selected data-plane option `B`: retain the lightweight current store
  for supervised-only operation without no-loss/exactly-once claims.
- Owner accepted retention targets: execution evidence 30 days, dedupe evidence
  14 days, resolved handoffs 90 days, and error/audit evidence 90 days. These
  are approved targets, not proof that inactive maintenance currently enforces
  them.
- Owner supplied current WhatsApp Manager screenshots showing
  `human_support_request`, Utility, English, `Active - Quality pending`, in the
  intended WhatsApp account. The screenshot renders a customer-reference
  example but does not show whether it is a variable or fixed text; no raw
  reference was copied to this ledger. Exact variable order remains
  `BLOCKED_EXTERNAL` until checked in Edit template or supported provider
  metadata.
- Owner approved a maximum of five live-test messages to their Meta test
  recipient and approved restoration in principle. No exact start/end window
  was supplied, so `AUTHORIZED_LIVE_TEST` remains incomplete and no send was
  attempted.
- Owner approved read-only credential/security metadata access. Immediate
  re-test still returned credential HTTP 403 `NOT_SUPPORTED` and built-in audit
  HTTP 403; `AUD-SEC-001` remains `BLOCKED_EXTERNAL` by effective capability.
- A direct read of the current Google Sheet was attempted through the available
  Google Sheets connector. It returned `USER_NOT_LOGGED_IN`; therefore the
  sample Products rows were not changed and no cache-only workaround was used.
- `tasks/OWNER-APPROVAL-PACKET.local.md` was updated with these decisions and
  remains local/Git-ignored. It contains no token or raw phone number.
- No workflow, Sheet, Data Table, credential, provider, customer, activation,
  publication, or webhook state changed. `NO_PUSH=true`.
- Final status remains `BLOCKED_EXTERNAL_APPROVAL`; task counts remain unchanged.
- Evidence commit: `64bd47e46bbc94fdb26377d71c6b05d4e8b3695b`,
  `docs(whatsapp): record owner remediation approvals`.

`BLOCKED: Google Sheets connector is not connected, the human_support_request customer-reference variable contract is not visible, the n8n security routes still return HTTP 403, and the live-test start/end window is missing | OWNER ACTION: connect the Google Drive/Sheets connector used by this Codex session | AFTER THAT: re-read Products and replace only the approved sample rows with the MojarSoft electronics catalog, then verify WA-04 source-to-cache restoration`
