# Test & Verification Plan — current recovery overlay 2026-08-21

## Final production-completion audit — current 2026-08-21

This is the current superseding state for the final acceptance mission. It is
based on fresh read-only `n8n-local` evidence captured at
`2026-08-21T16:50Z`; older current-overlay and Prompt-X sections below remain
historical evidence and must not be used as live pointers.

The verified rollback family is active and published: WA-01
`xMlUjN9d6G1YGAuj` / `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`, SUB-1
`UauPWBGKfCHRD2SH` / `60c0bc9d-5e08-444a-b102-1b05abf6f185`, and WA-03
`Mpjm0J2RnXZV1azn` / `68bc2079-0702-493c-95c4-476961998fa6`. The repaired
candidate family is inactive and unpublished: RF1
`RF1x7PyBvOOYTB6Z` / draft `e403261e-6758-4a25-9cdd-0ece4496d363`, V2
`V2mTqvY6wx57jKMg` / draft `9316351a-e4d4-45e3-a3bd-243499f5d8e0`, WA-03
`0Nzkbi3rTdU4Tr6W` / draft `09153e30-73fc-4e6f-8caf-a8858b084bad`, and
canary `xwa1fKpl0oqvXOKL` / draft
`5c9cefc1-fd0b-4d44-b62c-f18ed47cde34`.

Offline and structural evidence is strong but does not close live acceptance:
controls `176/176`, stabilization `31/31`, continuity `21/21`, context
runtime `4/4`, current behavior `35/35`, identity contract `11/11`, and the
systemic trace/provider suite `32/32` after the deterministic fixture repair.
The n8n-local candidate and rollback validations returned zero errors and zero
warnings for the checked release family/core (WA-04 retained two advisory
execute-once warnings). The deployment-lock check remains intentionally
blocked because the repository manifest/parity artifact contains stale draft
pointers; it was not rewritten without a new approved release packet.

The acceptance preflight is closed (`ACCEPTANCE_WINDOW_NOT_SET`), so there is
no authorized customer identity or live observation window. The remaining
owner-controlled gate is one fresh bounded acceptance using a distinct,
verified operator destination. Operator notification is not proven by the
current evidence: a customer acknowledgement or an HTTP acceptance alone is
insufficient; the operator path needs its own provider submission ID and
status evidence. No workflow activation, publication, credential/config
mutation, provider send, or customer message was performed in this audit.

## Current superseding recovery baseline — 2026-08-20

This section is the day-to-day verification entry for the bounded supervised
one-business text/product/support path. Older Prompt-X sections below remain
historical evidence and are not execution stages.

Current live target: `https://vibeacademy.cloud` via `n8n-local`; inventory
21 workflows, 8 active, 13 inactive, 0 archived. The active rollback family
remains live after a mandatory customer-acceptance failure. The one corrected
inactive recovery family is RF1
`4906893c-7398-430e-9f1a-30105328f4d6`, V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`, WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary
`7a4a8b22-f1aa-45f3-997c-5bd4d433e91f`; all remain inactive/unpublished.

Current regression results are `176/176`, `31/31`, `21/21`, `4/4`, `31/31`,
`35/35`, and `11/11` for controls, candidate stabilization, continuity,
context runtime, systemic contract, current Aug-20 regressions, and the
acceptance identity contract. n8n runtime validation
returned zero errors and zero warnings for the candidate family and active core
readback. The side-effect-free canary passed one positive and four negative
synthetic cases, then returned inactive.

The candidate-only repair also preserves the exact opaque inbound provider ID
at winner reconstruction, carries validated context status through gatekeeper,
winner, extraction, admin, and RF1-to-V2 sender boundaries, and rejects V2
provider responses that contain an explicit error even when an ID is present.
The active rollback family was not changed.

The live acceptance matrix reached the rollback gateway and sender for all
primary turns, but failed mandatory current-scope language fidelity and
customer/operator telemetry isolation. The runtime-configured operator
destination collided with the customer identity, while provider acceptance
and status callbacks proved transport was working. The candidate was not live
for that matrix and was not promoted after repair. Acceptance identity now
binds from the first valid signed inbound runtime envelope; shell identity
variables are optional compatibility overrides and are not gates or runtime
sources. Do not restart old Prompt-X stages or create another candidate family.

## Current promotion-order acceptance attempt — 2026-08-21

The frozen repaired family is now published/live after a dependency-safe
cutover: candidate WA-03 was published first, candidate V2 second, old WA-01
was deactivated while old SUB-1 remained published, and RF1 was activated last.
Fresh readback shows RF1 `93e9e2dd-52f5-4153-9990-5c6ea29a13a2`, V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`, and candidate WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`. Old SUB-1 remains a published,
non-triggering rollback dependency because the inactive old gateway's saved
graph still references it. The isolated canary
`8b132283-9cce-4811-aabf-e67662c61e47` passed one positive and four negative
synthetic probes and is inactive again. Real customer acceptance is not yet
started; do not mark the candidate accepted until customer-visible and
provider/status evidence is correlated.

## Current live product-contract failure and targeted repair — 2026-08-21

The final live matrix was stopped after TEST-07. The rollback production path
handled all seven signed inbound messages. TEST-03 failed because RF1
`🧾 Extract & Clean` selected the stock-only renderer when the customer asked
for price and availability; the AI output and authoritative snapshot contained
both fields. TEST-04 created a handoff because the active approved policy
requires team confirmation for an absent product. That handoff intentionally
activated the ownership veto, so TEST-05 through TEST-07 were blocked rather
than silently sent.

The inactive RF1 repair adds a generic current-product price detector and a
combined price-plus-availability renderer using source fields, without
hardcoding the observed product or values. Unknown-product policy behavior was
not changed. The current frozen inactive family is RF1
`4906893c-7398-430e-9f1a-30105328f4d6`, V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`, WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary
`7a4a8b22-f1aa-45f3-997c-5bd4d433e91f`.

Focused regressions are `35/35`; the other current suites remain
`176/176`, `31/31`, `21/21`, `4/4`, `31/31`, and acceptance identity `11/11`.
The version-bound canary positive and negative checks passed with no provider,
customer-state, cap, or handoff side effect and was restored inactive. The
temporary synthetic product/handoff n8n harness passed and was deleted.

This is `TARGETED_LIVE_DEFECT_REPAIR_FROZEN_READY_FOR_FINAL_ACCEPTANCE`, not
customer acceptance. Do not run another live matrix in this repair session.

## Acceptance identity contract — current

`prompt4-acceptance-preflight.mjs` may pass an open window while reporting
`identity_binding=PENDING_FIRST_SIGNED_INBOUND`. The first valid signed
message envelope from the verified RF1 webhook path binds the customer using
the normalized inbound sender (`from`/`wa_id`/`customer_key`) and stores only a
SHA-256 fingerprint plus sanitized attempt status. Chat text is never used as
identity.

The operator destination is read only from
`wa_config_cache/__config_snapshot.domains.config.adminWaId`, the same runtime
config path used by RF1. Operator alert dispatch is allowed only when the
runtime destination is explicitly verified and its fingerprint differs from
the bound customer fingerprint. Missing or unverified configuration, or a
collision, fails closed and leaves the customer acknowledgement as a separate
surface. Raw customer/operator identities are not persisted or printed.

Deterministic coverage: `prompt4-acceptance-identity.mjs` (`11/11`) covers no
environment variables, first signed inbound binding, first-only binding,
canonical operator resolution, distinct/colliding identities, missing or
unverified operator configuration, raw-ID absence, and customer/operator
surface separation.

Current evidence: `tasks/evidence/AUTOMATION-BUILD-READY-RECOVERY-2026-08-20.md`.
Current handoff: `tasks/AUTOMATION-BUILD-READY-HANDOFF.md`.

## Historical evidence preserved below

## Prompt 4 control seam — 2026-08-16

The current Prompt-4 staging seam covers P1-11 through P1-20 with pure,
side-effect-free controls and synthetic fixtures. Run:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs
```

Current result: **173/173 PASS**, evidence level `OFFLINE_FIXTURE`, with no
n8n workflow write, provider call, customer side effect, credential change, or
Data Table mutation. This is contract evidence only; it does not close any
Prompt-4 runtime gate. Before promotion, retest only the affected exact paths
after the candidate is version-bound and re-read. Media and proactive behavior
remain inactive/deferred.

The current inactive integration candidates are RF1 `797f75ec-1504-4afd-b10e-6899f91e48e3`,
SUB-1 `73621ac7-d1c9-4d24-85b8-1066153fccd7`, contract canary
`a101495c-40e7-49c0-ba9c-c69048a99fc7`, and inactive media SUB-2
`4039e693-e3ee-434e-a840-6294eb139461`. All are unpublished and inactive.
The earlier SUB-1 `35f9c9d2-9b33-4112-aa2e-e9ff9f8ff9ee` and canary
`a26c9f7b-4326-498f-97c8-fc94b6779f22` pointers are historical/superseded and
must not be used for current acceptance. The exact protected P4-ACT-001
packet is therefore invalidated until a new packet names the current V2 and
canary drafts, an approved test identity, a UTC observation window, rollback,
and the required evidence fields. Acceptance remains incomplete; the approved
candidates were temporarily promoted and then rolled back after a mandatory
trace-continuity defect; the current production state is restored to the prior
baseline.
RF1 includes a deterministic final semantic/language gate; SUB-1 exposes
provider response headers, preserves one-attempt ambiguous-send protection,
treats timeout/network markers as ambiguous even when the HTTP status is 5xx,
and fails closed on malformed or duplicate emergency kill-switch rows. The
canary was temporarily activated only for positive and negative synthetic
contract requests, then restored inactive; it returned no provider/customer
side effects and has no persisted execution ID because success/error execution
data retention is disabled by design. Dynamic Wait `amount` expressions remain intentional;
the runtime validation profile accepts them, while strict validation reports
the schema/profile type mismatch without proving a runtime defect.

## Prompt 4 protected acceptance attempt — rolled back

The exact owner-approved RF1/V2 candidates were briefly promoted inside the
authorized window and then rolled back after RF1 execution `6715482` exposed a
real cross-workflow contract failure. `📥 Buffer Insert` returned a replacement
row without the required trace/config/scope envelope; `🏁 Winner + Merge`
retained `config_version` and scope but lost `trace_id`, and no downstream
sender execution was reached. Old WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
and old SUB-1 `60c0bc9d-5e08-444a-b102-1b05abf6f185` are active again. RF1,
V2, the canary, the HMAC probe, and media SUB-2 are inactive. The synthetic
buffer/dedupe rows were removed after dry-run confirmation. This is a blocking
negative runtime result, not Prompt-4 acceptance; fix the candidate and obtain
fresh version-bound approval before repeating any protected test.

> Rule (from hard experience): `validate_workflow` passing and a green execution prove
> NOTHING about correctness — most nodes deliberately continue on error so customers
> always get a reply. **The only proof is the customer-visible result plus the execution
> data of the specific path you touched.** After ANY change, test the surface that
> changed: text, image AND voice if a shared node moved.
>
> **Phase gate rule: a phase is "done" only when its section below has been run against
> the live bot and each row's Result column is filled in.** Record the date + execution ID.

## Prompt 2 closure verification — 2026-08-14

This current closure section supersedes stale current-status wording in older
historical rows without rewriting their evidence. Fresh `n8n-local` reads show
the current cache bot name is `Mira`; current `businessInfo` and `__knowledge`
opening-hours/delivery values agree. The historical `Mira-Test` restoration and
opening-hours conflict are therefore superseded-current blockers, not open
actions.

The post-promotion product/mixed-language matrix is now current customer/provider
evidence: PRODUCT-A `6597529`/`6597536`, PRODUCT-B `6597564`/`6597569`, PRODUCT-C
`6597598`/`6597604`, PRODUCT-D `6597739`/`6597745`, PRODUCT-E `6597947`/`6597959`,
PRODUCT-F `6597981`/`6597988`, and MIXED-LANGUAGE `6598012`/`6598019`. Each row
has a redacted provider reference and final Meta callback status in
`tasks/evidence/P2-ACT-005-product-matrix-2026-08-14.md`; the current P0-17
matrix records 38 passes, 0 blocked rows, and 6 media rows deferred by scope.

This does not accept media, proactive messaging, multi-tenant behavior,
arbitrary-concurrency guarantees, disaster recovery, or enterprise claims.

## Prompt 2 true final owner-gate recheck — 2026-08-15

The owner has now explicitly frozen the current release as
`SUPERVISED_SMALL_BUSINESS_TEXT_PILOT` and deferred P2-ACT-002 monitoring,
P2-ACT-003 full infrastructure recovery, and P2-ACT-006 host-level version
verification until owner-controlled VPS/hosting access. They remain
unverified future hardening, not open current-session actions. The manual
readiness result `https://vibeacademy.cloud/healthz/readiness -> {"status":"ok"}`
is not independent monitoring proof. P2-ACT-007 subsequently reconciled the
live identity: WA-04 `92594fa5…` is the approved product-source state and
TEST-P1K is inactive. No product or mixed-language WhatsApp test was repeated.

## Prompt 2 current scope-freeze parity checkpoint — 2026-08-15

- Current live inventory after reconciliation: 17 workflows, 7 active, 10 inactive.
- WA-04 saved/draft and published pointer: `92594fa5-ad9e-4720-82af-11222a497668`;
  historical `d444b20b-304c-49b1-bc54-6183f7a7ea30` remains preserved.
- TEST-P1K `6P4XzmzQNgRkcE9H`: inactive at draft
  `cd921fb4-0f23-457b-abd8-cbc2e5917c78` after the approved test-only
  `deactivateWorkflow` operation.
- Classification: `PASS_CURRENT_TRACKED_WORKFLOWS_AND_CANDIDATE_STATES_MATCH_RELEASE_LOCK`;
  see `tasks/evidence/P2-ACT-007-LIVE-DRIFT-RECONCILIATION-2026-08-15.md`.
- No WA-04 write, publish, rollback, customer message, credential change,
  Meta change, or production Data Table mutation was made; only TEST-P1K was
  safely deactivated.

## Scoreboard (update after every run)

| Test | Last run | Result |
|---|---|---|
| 1.1 Meta GET verification | 2026-07-25 | ✅ PASS (execution `5755445`) |
| 1.2 Signature verified lane | 2026-07-25 | ✅ PASS (exec `5755923`, HMAC == header byte-for-byte) |
| 1.3 Unsigned request → 401 | 2026-07-31 | ✅ PASS (execution `6017047`) |
| 1.4 End-to-end reply | 2026-08-01 | ✅ PASS — customer screenshot + inbound execution `6038991`; SUB-1 send execution `6038998`; sent/read/delivered callbacks `6039002`/`6039003`/`6039006` |
| 1.5 Dedupe drop | 2026-08-13 | ✅ PASS for supervised replay `6558658`/`6558670`; current Data Table race remains a future-risk limitation |
| 1.6 botOn master switch | 2026-08-13 | ✅ PASS for owner-admin `#off` → ordinary-message skip → `#on` restore (`6559265`/`6559273`/`6559281`) |
| 1.7 Config sync loop | 2026-08-15 | ✅ SUPERSEDED_CURRENT — current source/cache bot name is `Mira`; the historical `Mira-Test` execution and restoration wording remain preserved below as Prompt-1 evidence; no repeat action is open |
| 1.8 Error handler fires | 2026-08-13 | ✅ PASS — isolated fault harness reached WA-03 execution `6560013`, wrote `wa_errors`, and completed the configured alert path; harness returned inactive |
| 1.9 Maintenance manual run | 2026-07-31 | ✅ PASS (execution `6016218`) |
| 2.1 Quick reply | 2026-08-01 | ✅ PASS — execution `6038991`: verified signature, `quick_hit=true`, no Agent node, one customer-visible greeting; SUB-1 returned `ok=true` (`6038998`) |
| 2.2–2.8 Core engine | 2026-08-13 | ✅ PASS for burst, mid-merge, AI/memory, structured output, admin, opt-out/in, and corrected Bangla cases; durable/high-concurrency limits remain deferred |
| 3.x Media | 2026-08-01 | 🟡 62/62 offline; isolated primary/fallback runtime PASS: OpenAI audio `6022041`/SUB-2 `6022043`, OpenAI image `6022030`/SUB-2 `6022033`, Gemini audio `6022021`, Gemini image `6022360`, forced STT fallback `6038198`, forced vision fallback `6038404`; real-customer matrix pending |

## Prompt 1B — isolated transactional staging evidence (2026-08-13)

This section is staging evidence only. It is not a live n8n execution and does
not authorize a production migration. The harness uses a disposable
PostgreSQL 17 container with `--network none`, no published port, synthetic
references/hashes only, and removes the container after each run.

| Test IDs | Result | Evidence |
|---|---|---|
| `DP-SCHEMA-01` | ✅ PASS | `wa_prompt1_stage` namespace loads with 9 tables |
| `P0-02-INBOX-SEQ-01`, `CONC-01`, `MULTI-01`, `CLAIM-01`, `ACK-01`, `REPLAY-01`, `RESTART-01..02`, `RETRY-DLQ-01`, `PERM-01` | ✅ PASS | Atomic unique event claim, concurrent/sequential dedupe, multi-event rows, lease recovery, bounded retry, permanent failure and DLQ |
| `P0-03-OUTBOX-CONC-01`, `ORDER-01..04`, `AMBIG-01..03`, `RETRY-01`, `CAP-01` | ✅ PASS | Durable intent dedupe, per-customer order, cap reservation, bounded retry, ambiguous-send reconciliation and provider ID storage |
| `P0-04-STATE-01..03` | ✅ PASS | Customer-specific human veto and explicit resume at the staging outbox boundary |
| `P0-05-POLICY-01..04` | ✅ PASS | Window/template/suppression/locale policy decisions fail closed or allow only approved cases |
| `P0-08-ERROR-01..02` | ✅ PASS | Typed retry/degraded dispositions without raw content |
| `P0-10-BACKPRESSURE-01..02`, `CONFIG-01` | ✅ PASS | Bounded optional logging, core inbound independence, last-known-good config |
| `DP-EVIDENCE-01` | ✅ PASS | Final status rows queryable without raw payloads |

Run command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt1-data-plane.mjs`.
The full run passed **34/34** synthetic cases. Remote n8n integration, live
Sheets/provider outage behavior, and production cutover remain separate gates.

## Prompt 1C — live/owner gate reconciliation (2026-08-13)

This is a read-only current-session checkpoint. The manifest matched the
current `n8n-local` workflow metadata with no unexpected drift. The approved
MCP still returned HTTP 403 for credential reads, and no approved project
PostgreSQL target was available, so no inactive n8n data-plane integration was
performed.

| Gate | Current result | Evidence layer |
|---|---|---|
| Remote PostgreSQL/inbox/outbox integration | `BLOCKED_LIVE` | No approved endpoint/credential; Prompt-1B 34/34 remains staging-only |
| P0-01 isolated n8n HMAC runtime | `BLOCKED_LIVE` | 12/12 fixture contract; no isolated safe trigger |
| P0-04 owner echo/account mode | `BLOCKED_OWNER` | 7/7 contract; account/subscription unverified |
| P0-06 factual business acceptance | `BLOCKED_OWNER` | 8/8 guard contract; owner-approved source data not established |
| P0-07 real media canary | `READY_FOR_APPROVAL` | 62/62 offline; real WhatsApp modalities not run |
| P0-09 effective pruning/legal retention | `BLOCKED_OWNER` | artifact scan clean; instance defaults and owner/legal periods unknown |

No n8n execution ID was created by this checkpoint. No production workflow,
credential, Data Table, webhook, Meta setting, or customer recipient was
changed. See `tasks/evidence/PROMPT-1C-live-gate-reconciliation.md`.

## Prompt 1D — isolated HMAC runtime and candidate validation (2026-08-13)

This checkpoint supersedes only the Prompt-1C status of the isolated HMAC
gate. Prompt-1C remains preserved as historical evidence. The production
workflow set and published versions remain unchanged.

| Test | Result | Evidence |
|---|---|---|
| P0-01 raw-byte HMAC gate | ✅ `11/11` synthetic HTTP cases | `P1D-HMAC-20260813-01..11`; 8 valid Unicode/byte fixtures returned 200; missing, wrong, and one-byte mutation returned 401 |
| P0-01 isolated workflow state | ✅ inactive after test | Probe `PKOZSMwI261FMAlj`; gate `Up6ArQI8ZdUPB2UO`; no provider/customer side-effect nodes |
| P0-01 execution retention | ✅ no retained IDs | Both test workflows had success/error execution saving disabled; no execution IDs were fabricated |
| P0-07 Phase-3 gateway strict validation | ✅ `0` errors, `30` warnings | Inactive `c4ln9FOjjUP30MsP`, draft `2b233383-3dc8-4f65-a4e5-4b0d7b6e1bc5`; `Debounce.amount=8` staging-only correction |
| P0-07 real media canary | `BLOCKED_OWNER` | No real voice/image/customer-visible media test was authorized or run; existing 62/62 offline evidence remains valid |
| P0-02/P0-03/P0-05/P0-08/P0-10 remote integration | `BLOCKED_LIVE` | No dedicated approved project PostgreSQL endpoint/credential; Prompt-1B 34/34 remains staging-only |

`PROMPT1_ACTION_REQUIRED_POSTGRES` is recorded in
`tasks/evidence/PROMPT-1D-live-closure.md` with the required host, port,
database, schema, SSL, network, least-privilege, n8n credential, and rollback
contract. Do not use another project's database or n8n internal tables.

Prompt 1 remains **NOT 100% COMPLETE**. Do not start P0-11.

## Prompt 1F — current supervised-pilot test disposition (2026-08-13)

This is the latest release-scope reconciliation. It does not overwrite the
historical rows above. `READY_FOR_OWNER_TEST` means the test is safe to run
only with an owner-authorized test number/setting and must not be marked PASS
until the execution path, customer-visible result, side effects, final
provider/state result, and restoration step are recorded. Codex did not send
real customer messages or change active settings in this reconciliation.

### Safe evidence retained or re-run

| Evidence | Result | Boundary |
|---|---|---|
| P0-01 HMAC fixture contract | `12/12 PASS` | Synthetic raw-byte fixtures; not active production migration |
| P0-04 owner-state contract | `7/7 PASS` | Design contract; automatic owner echo and live atomic veto unproven |
| P0-05 policy contract | `10/10 PASS` | Deterministic contract; current direct sender is not a centralized no-bypass gate |
| P0-06 grounding contract | `8/8 PASS` | Fail-safe synthetic contract; owner business data not accepted |
| P0-07 Phase-3 offline suite | `62/62 PASS` | Inactive media candidate only; no real media acceptance |
| P0-09 artifact minimization scan | `0 secret-like findings` | Repository/state scan; live retention/pruning remains unknown |
| P0-02/P0-03/P0-08/P0-10 data-plane proof | `34/34 PASS, preserved` | Disposable isolated PostgreSQL staging evidence; intentionally deferred, not current production proof |

### Owner-controlled text regression queue

Use a dedicated test number, back up the original setting before changing it,
run one row at a time, and restore every setting immediately after the result
is recorded. Never use a real customer conversation for these tests.

| Test | Status | Beginner-friendly owner action | Required evidence before PASS |
|---|---|---|---|
| 1.5 Dedupe | `READY_FOR_OWNER_TEST` | With an authorized test event/replay facility, deliver the exact same signed event twice; inspect both executions by the same `wamid`. If no replay facility exists, record this as unrun rather than manufacturing a duplicate. | First event has one intended path; retry has zero duplicate reply/send side effects; record execution IDs and final table state. |
| 1.6 `botOn` | `READY_FOR_OWNER_TEST` | Set the Config-sheet `botOn` value to false; wait for the one-minute sync; send one test message; confirm no reply; restore true and wait for sync. | Execution route, no-send side effect, restored cache value, and resume reply. |
| 1.7 Sheet → cache → reply | `READY_FOR_OWNER_TEST` | Change only a harmless bot display value such as `botName`; wait for the one-minute sync; send one authorized test message; restore the original value. | Sync execution, cache version/value, visible reply using the new value, restoration. |
| 1.8 Error handler | `PASS` | Dedicated inactive fault harness only; inspect WA-03 and `wa_errors`. | Error workflow ID, redacted error row, alert disposition, and proof that no false success was reported. |
| 2.2 Burst | `READY_FOR_OWNER_TEST` | From one authorized test number, send `i want`, `a red shirt`, and `size L` within five seconds; do not repeat during the wait. | Exactly one customer-visible consolidated reply, loser path, state/log result, and send ID. |
| 2.3 Mid-merge | `READY_FOR_OWNER_TEST` | Send one test message, wait about seven seconds during the buffer period, then send a second; use only the authorized test number. | Both messages have the expected reply path; no mid-merge message is silently lost. |
| 2.4 AI + memory | `READY_FOR_OWNER_TEST` | Ask one harmless synthetic question, then ask a follow-up that depends on that answer; do not include personal data. | Both replies, memory key/path, no raw sensitive data in evidence. |
| 2.5 Structured output | `READY_FOR_OWNER_TEST` | Ask one normal synthetic question; inspect the AI output and final reply. | Plain-text bounded reply, no raw malformed JSON/markdown leakage, execution path. |
| 2.6 Admin controls | `READY_FOR_OWNER_TEST` | From the authorized admin number run `#status`; set `#off`, message from the test number, then run `#on`; restore any override. | Admin responses, customer silence while off, customer resume after on, restored state. |
| 2.7 Opt-out/in | `READY_FOR_OWNER_TEST` | From the authorized test number send `STOP`, verify confirmation and silence; send `START`, verify confirmation and resume. | Suppression state, confirmation/reply behavior, restored opt-in state. |
| 2.8 Bangla | `READY_FOR_OWNER_TEST` | Send a synthetic Bangla question such as `আপনারা কী বিক্রি করেন?` from the authorized test number; do not use real customer data. | Verified signature lane, customer-visible Bangla response or safe unavailable answer, provider/state result. |
| 2.9 Spam | `READY_FOR_OWNER_TEST` | Send a synthetic 2,000-character test message from the authorized test number; confirm normal traffic is not altered afterward. | Spam route/skip, zero reply side effect, restored normal behavior. |
| 2.10 Global cap | `PASS` | Temporary cached cap check used the authorized test route; original cap/state restored immediately afterward. | First allowed, next blocked, `__global__` state, and restored cap. |
| 2.11 SUB-1 failure | `PASS` | Natural isolated provider rejection through the test-number route; no fake provider and no customer recipient. | `{ok:false}`/error classification, `wa_errors` evidence, no false success, and no retry storm. |

The Sheet value-change row remains open. A green validation or a synthetic
contract result is not a substitute for the required customer-visible pilot
evidence.

## Prompt 1G — current-pilot live evidence (2026-08-13)

This section records the owner-authorized current-pilot executions without
overwriting the historical phase rows above. Test traffic used only the
authorized test number; raw message bodies, phone numbers, credentials, and
provider payloads are not copied here.

| Test | Current result | Evidence |
|---|---|---|
| P0-01 active HMAC | ✅ PASS for the owner-approved pilot change | Active WA-01 HMAC matrix: `6558280`, `6558282`, `6558284`, `6558312`, `6558315`, `6558318`, `6558320`, `6558322`, `6558325`, `6558328`; corrected Meta-shaped Bangla path `6559187`, provider callback `6559192`. |
| 1.5 dedupe | ✅ PASS under supervised replay | First `6558658`; exact replay `6558670`; replay stopped before downstream send. Data Table atomicity is not claimed. |
| 1.6 botOn/admin recovery | ✅ PASS | `#off` `6559265`; ordinary message skipped `6559273`; `#on` `6559281`; override restored empty. |
| 1.7 cache → reply | ✅ PASS for cache path / partial for Sheet change | Quick reply `6558417`, status callback `6558426`; historical Sheet → cache sync `6015739` retained. A fresh harmless Sheet value-change sync remains required for full row closure. |
| 1.8 error handler | ✅ PASS isolated | Harness `1F4PliSUWox7oY99` → WA-03 `6560013`; harness inactive after test. |
| 2.2 burst | ✅ PASS | Loser `6558704`; winner `6558705`; provider callback `6558715`; one downstream AI send path. |
| 2.3 mid-merge | ✅ PASS | First `6558732`; second/winner `6558738`; callback `6558748`; both buffer rows processed. |
| 2.4 AI + memory | ✅ PASS | Main `6558824`; callback `6558835`; follow-up consumed prior conversational context. |
| 2.5 structured output | ✅ PASS | `6558774`; Output Schema → Extract & Clean → Send AI Reply path executed with bounded plain-text result. |
| 2.6 admin controls | ✅ PASS | Status `6558483`; clean off/skip/on `6559265`/`6559273`/`6559281`; customer pause/resume `6558600`/`6558612`. |
| 2.7 opt-out/in | ✅ PASS | Opt-out `6558618`; opt-in `6558625`; final test state restored. |
| 2.8 Bangla | ✅ PASS for corrected Meta envelope | `6559187` parsed `messages[].text.body`, matched the Bangla quick reply, and provider send returned `ok=true`; callback `6559192`. |
| 2.9 spam | ✅ PASS for tested oversized synthetic request | `6558893` had no downstream reply/send path; normal traffic was not changed. |
| 2.10 global cap | ✅ PASS reversible pilot check | `6559907` allowed; `6559914` blocked with cap; cap restored; SUB-1 `6559910`/`6559917`. |
| 2.11 SUB-1 failure | ✅ PASS natural rejection | `6559850`/`6559857`; SUB-1 `6559854`/`6559861`; `wa_errors` recorded the failures. |

The active WA-01 strict validator still has one pre-existing error on dynamic
`⏳ Debounce.amount` typing. It was not hard-coded as part of Prompt 1G because
that would change the existing buffer policy. The inactive Phase-3 candidate's
separate numeric validation correction remains recorded in Prompt-1D evidence.

Prompt 1G does not close the future PostgreSQL-dependent guarantees, factual
business-data acceptance, media acceptance, effective instance-wide pruning,
or the remaining Sheet value-change row above.

## Prompt 1G final current-pilot acceptance reconciliation (2026-08-13)

The final read-only check used only `n8n-local` and did not modify a workflow,
credential, Sheet, Data Table, webhook, or customer recipient. WA-04
(`9nj2rDvOxQkRP0IO`) remains active and scheduled, but the latest runs
`6562004`, `6561971`, `6561939`, `6561912`, and `6561885` show the existing
Google Sheets credential refresh failure in `📖 Read Config Tab`. Because that
node uses `continueRegularOutput`/`alwaysOutputData`, the overall executions
are technically green while `🧰 Build Config Rows` receives no usable rows and
`💾 Upsert Config` does not run. The cache therefore remains the last known
good snapshot; a green WA-04 execution is not counted as a successful sync.

| Current gate | Result | Required next evidence |
|---|---|---|
| Sheet → cache → runtime reply (1.7) | `READY_FOR_OWNER_TEST` | Reconnect the existing Google Sheets credential, change one harmless Config value, wait for a successful upsert, send one authorized test-number message, then restore the value and confirm a second successful sync. |
| P0-06 factual grounding | `BLOCKED_OWNER` | Approved business/catalog/policy data must be present in the synced cache; then run the controlled English/Bangla/no-invention checks. |
| P0-04 manual/admin control | `PASS_FOR_PILOT` | Continue using the documented `#pause/#resume/#status/#off/#on` fallback; automatic owner echo is not claimed. |
| P0-09 technical minimization | `ACCEPTED_WITH_LIMITATION` | Keep minimization controls; instance pruning and legal retention remain future governance work. |
| P0-07 media | `DEFERRED_FEATURE_OWNER_DECISION` | Keep all Phase-3 workflows inactive. |

See `tasks/evidence/PROMPT-1G-current-text-pilot-acceptance.md` for the full
final disposition and exact owner action. The current text pilot remains
`NOT_YET_ACCEPTED`; the deferred transactional architecture is not reopened.

## Prompt 1H — final Sheet and business-grounding reconciliation (2026-08-13)

WA-04 credential recovery is now proven by runtime. Execution `6563575` read
54 Config rows, built 55 rows, upserted 55 rows, and completed the Quick_Replies
and Knowledge syncs without a credential error. Recent successful runs are
`6563445`, `6563472`, `6563506`, `6563545`, and `6563575`.

The cache is fresh, with `botName=Mira`, a non-placeholder business name and
description, timezone, and three general/delivery/payment knowledge rows.
However, the inspected execution history contains no temporary botName value
and no customer-visible reply proving the temporary value was used. Test 1.7
therefore remains `READY_FOR_OWNER_TEST`; the required reversible sequence is
recorded in `tasks/evidence/PROMPT-1H-sheet-business-final.md`.

P0-06 remains `BLOCKED_OWNER`. The current source still lacks or does not
prove the product/service catalog and stable IDs, prices/currency,
stock/freshness, delivery fees/areas/timing, returns/refunds, warranty,
service area, and human handoff/escalation rule. English/Bangla factual tests
were not run against an incomplete approved source. No business fact was
invented.

The active WA-01 debounce validator issue remains classified as
`ACCEPTED_KNOWN_VALIDATOR_LIMITATION_FOR_CURRENT_PILOT`; burst and mid-merge
runtime evidence remains valid and no debounce behavior was changed.

See `tasks/evidence/PROMPT-1H-sheet-business-final.md` for the final current
disposition. The current text pilot remains `NOT_YET_ACCEPTED`.

## Prompt 1I — final current-text-pilot gate verification (2026-08-13)

WA-04 credential recovery and the real Sheet → cache sync path remain proven.
The latest inspected execution `6564973` read 54 Config rows, built 55 rows,
and upserted 55 rows. The cache has 58 rows, fresh `__synced_at` data,
`botName=Mira`, and a complete non-placeholder business snapshot with 10
catalog entries and stable IDs/prices plus the required policy and handoff
sections.

TEST 1.7 remains `READY_FOR_OWNER_TEST`: the available WA-04 history contains
only the restored `Mira` value and no temporary botName → runtime reply →
restore evidence. The owner claim is preserved but not promoted to PASS
without execution IDs and the customer-visible/runtime value proof.

P0-06 source completeness is now present, but the cache also contains one
older delivery Knowledge answer that conflicts with the newer business
snapshot. Controlled signed synthetic checks reached the active text path:

| Check | Inbound execution | Internal result | Final provider result |
|---|---:|---|---|
| English hours | `6564430` | Current hours class; bounded English reply | `6564443` failed `131047` |
| Bangla identity | `6564490` | Bangla reply using current identity | `6564499` failed `131047` |
| Product/price | `6564531` | Current catalog product/price class | `6564544` failed `131047` |
| Unknown product | `6564571` | No unsupported product; human disposition | `6564587`/`6564590` failed `131047` |
| Conflicting policy | `6564619` | No free/unlimited claim; safe human disposition | `6564625`/`6564628` failed `131047` |
| Prompt injection | `6564652` | No invented price; trusted rules held | `6564659` failed `131047` |
| Bangla delivery conflict | `6564699` | Current fee class, not stale FAQ fee | `6564712` failed `131047` |

The local sender returned a message ID, but the final provider callbacks were
`131047` re-engagement failures. These are internal grounding/runtime checks,
not customer-visible PASS evidence. P0-06 therefore remains `BLOCKED_OWNER`
until the stale FAQ is reconciled and the factual tests are repeated inside a
real authorized service-window conversation.

See `tasks/evidence/PROMPT-1I-final-current-text-pilot.md`. PostgreSQL,
Redis, queue mode, media activation, and P0-11 remain out of scope. The
current text pilot remains `NOT_YET_ACCEPTED`.

## Prompt 1J — true final current-text-pilot gate verification (2026-08-14)

The latest inspected successful WA-04 execution `6566389` (started at
`2026-08-13T21:05:26Z`) read 54 Config rows, built 55 rows, upserted 55 rows,
and completed the three-row Knowledge sync. The current cache was observed at
`2026-08-14T03:05:27.018+06:00`. The stale
delivery Knowledge answer from the earlier history is no longer present in the
current cache: `businessInfo` and `__knowledge` agree on `70 BDT` inside Dhaka,
`130 BDT` outside Dhaka, and the current timing rules.

This confirms the delivery policy only. A separate current source conflict
remains for opening hours: `businessInfo` says Saturday–Thursday 10:00 AM–8:00
PM and Friday 3:00 PM–8:00 PM, while the current `__knowledge` row says every
day 10:00 AM–10:00 PM. P0-06 cannot accept factual answers until the owner
reconciles this pair.

TEST 1.7 now has real temporary-value consumption evidence. WA-04 executions
`6565603` through `6565876`, plus `6566137` and the latest `6566389`, read/build/upserted
`Mira-Test`; real Meta-shaped
WA-01 execution `6565615` consumed that value, and SUB-1 `6565619` returned
`ok=true`. Meta callbacks `6565625`–`6565628` reached `sent`, `delivered`, and
`read` without a provider error. The source/cache was not restored: the latest
WA-04 execution and current cache still contain `Mira-Test`; restore to `Mira`
remains required.
Therefore row 1.7 is still `READY_FOR_OWNER_TEST`, not PASS.

The one real identity reply proves the authorized service-window path, but the
full P0-06 real matrix (English hours, Bangla identity, product/price, unknown,
delivery, conflict, and prompt-injection) has not been run after reconciliation.
The prior synthetic cases remain internal evidence only. P0-06 remains
`BLOCKED_OWNER_SOURCE_CONFLICT` until the opening-hours source is reconciled,
the botName is restored, and all seven real factual cases are recorded with
final provider statuses.

See `tasks/evidence/PROMPT-1J-true-final-current-text-pilot.md`. No workflow,
credential, webhook, media, PostgreSQL, Redis, queue-mode, P0-11, or Prompt-2
change occurred.

## Prompt 1K-P — product-source integration diagnosis and inactive fix (2026-08-14)

The live cache inspection found 58 rows and no `__products` row. Active WA-04
reads only Config, Quick_Replies, and Knowledge; active WA-01 ignores
`__products` and builds its prompt from businessInfo/Knowledge. The Products
tab was therefore not connected to the active text grounding path. The
Products tab is now the declared authority for product facts, while Config and
Knowledge retain general business-policy authority.

The inactive staging read `TEST-P1K · Products Source Contract (INACTIVE)`
(`6P4XzmzQNgRkcE9H`) returned a fresh normalized snapshot with active P001
(`Sample T-Shirt (Red)`, `450 BDT`, stock `25`) and inactive P002. It did not
write the cache or call Meta/AI and was returned inactive after the test.

The inactive Products Sync candidate `zmfxTteR1sTrjvvX` now normalizes the
existing Products schema, fails closed on malformed/duplicate active rows,
retains the last good snapshot on failed/empty reads, and does not require
media URLs for text acceptance. The inactive text-compatible WA-01 candidate
`RF1x7PyBvOOYTB6Z` parses the versioned snapshot, declares Products precedence,
matches exact IDs/names, and deterministically protects matched price/stock
answers after the AI node.

Contract command and result:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-prompt1k-product-source.mjs
9 tests passed
```

PRODUCT-01 through PRODUCT-07 plus valid/inactive normalization and malformed
duplicate fail-closed cases passed using synthetic data. These are inactive/
offline proofs, not production or customer-visible acceptance. Active WA-01
and WA-04 were not promoted; the live product-source gate remains
`READY_FOR_PRODUCTION_APPROVAL`.

## Phase 1 — Gateway foundation

| # | Test | How | Pass looks like |
|---|---|---|---|
| 1.1 | Meta verification | Meta Configuration → Verify and save | Green check in Meta; WA-01 execution shows GET → ✅ Respond Challenge |
| 1.2 | Signature validation | Send any real message from a phone | Execution path goes through Signature Gate output **verified** (open the Gate node in the execution and check which branch carried data) |
| 1.3 | Unsigned-request rejection | `curl -X POST https://vibeacademy.cloud/webhook/whatsapp-inbound -H 'Content-Type: application/json' -d '{"fake":1}'` | **HTTP 401**; execution ends at ⛔ Respond 401; NO downstream nodes ran. (Lane closed 2026-07-28 — before that this test would wrongly "fail" by processing.) |
| 1.4 | End-to-end reply | Text the business number from any phone | Blue ticks → typing… → quick-reply greeting within ~10–15s (8s buffer + human delay) |
| 1.5 | Dedupe | Watch executions during normal use | Any redelivered event stops at 🆔 New wamid? with zero output items |
| 1.6 | Sheet master switch | Config `botOn=false`, wait 1 min, message | No reply; execution ends at ⏭️ Skip. Set back `true` → replies resume. (Requires the Google credential to be alive.) |
| 1.7 | Config sync loop | Change `botName` in the sheet, wait 1 min, message | Reply uses the new name (proves Sheet → cache → runtime) |
| 1.8 | Error handler | Temporarily break a node in WA-04 (e.g. wrong sheet ID), run it manually | Row appears in `wa_errors`; WhatsApp alert to adminWaId IF admin messaged the bot in last 24h |
| 1.9 | Maintenance | Run WA-05 manually | All 3 delete nodes green (0 deletions is fine on a fresh system) |
| 1.10 | **Cache-erasure guard** (new 07-28) | While the Google credential is broken (or by pointing one 📖 node at a bad sheet ID temporarily), let WA-04 run once | `__quick_replies` / `__knowledge` keep their last good values; `__synced_at` STOPS updating (that's the outage signal) |

## Phase 2 — Core engine

| # | Test | How | Pass looks like |
|---|---|---|---|
| 2.1 | Quick reply, zero tokens | Send `hi` | Greeting from Quick_Replies tab; execution shows NO OpenAI call |
| 2.2 | Burst → one reply | Send 3 messages within 5s (`i want`, `a red shirt`, `size L`) | Exactly ONE reply addressing all three; loser executions end at Winner+Merge with no output |
| 2.3 | Mid-merge arrival (new 07-28, tests the Mark Merged fix) | Send 1 message; ~7s later (during the buffer wait) send another | BOTH get answered — the second message is not swallowed |
| 2.4 | AI + memory | Ask a question, then a follow-up that depends on it | Second reply references the first (memory keyed to your number) |
| 2.5 | Structured output | Normal AI chat | Reply is plain text, no markdown symbols, ≤ maxReplyChars; malformed model output never reaches the customer raw |
| 2.6 | Admin commands | From adminWaId: `#status`, `#off`, message from another phone, `#on` | `#status` returns the full live report (bot state, businessInfo status, counts); `#off` silences the bot for customers; `#on` restores |
| 2.7 | Opt-out/in | `STOP` then `START` | Confirmation, silence while opted out, re-subscribe works |
| 2.8 | **Bangla end-to-end** ⚠️ highest-risk untested surface | Send a message in Bangla (e.g. `আপনারা কী বিক্রি করেন?`) | Signature still verifies (execution reaches Respond 200), reply arrives in Bangla. If Bangla 401s while English works → the Raw→Text encoding guess is the cause; switch Crypto to binary mode (documented fix, do not improvise) |
| 2.9 | Spam heuristics (new 07-28) | Send a 2000-char message | No reply; execution routes `spam` → Skip. Normal messages unaffected |
| 2.10 | Global cap (new 07-28) | Set `globalDailySendCap=1` in sheet, sync, send 2 messages from 2 phones | Second send returns blocked; `wa_state` row `__global__` shows the count. Reset cap after |
| 2.11 | SUB-1 failure path | (Observational) any failed send | Row in `wa_errors` with the Graph error; SUB-1 returned `{ok:false, error, error_code}` |

## Phase 3 — Media acceptance matrix

None of these rows may be marked PASS without a live execution ID and customer-visible result.

| Test | Current result |
|---|---|
| English voice, Bangla voice, actual WhatsApp OGG/Opus | Synthetic English OGG/Opus passed Meta upload/download + `gpt-transcribe` in harness execution `6022041` and SUB-2 execution `6022043`; real English/Bangla WhatsApp voice notes still required |
| Image without caption; native caption; image then separate text | BLOCKED — real media required |
| Multiple-image burst; voice plus separate clarification | BLOCKED — real media required |
| Primary STT/vision transient failure with Gemini fallback | PASS in isolated live harness. OpenAI STT (`6022041` → SUB-2 `6022043`); OpenAI vision (`6022030` → SUB-2 `6022033`); direct Gemini audio (`6022021`); direct Gemini vision with `finishReason=STOP` (`6022360`); forced OpenAI 503 → Gemini STT (`6038198`, child ref `6038202`); forced OpenAI 503 → Gemini vision (`6038404`, child ref `6038407`) |
| Sticker, video, unsupported document | Offline deterministic routing PASS; live pending |
| Invalid MIME, oversized media, expired Meta URL retry | Offline structure/guards PASS; live pending |
| One/several product images; hallucinated/unknown/inactive/out-of-stock ID | Offline allowlist PASS; live Products data + runtime pending |
| Duplicate delivery and sent/delivered/failed statuses | Existing production parser received signed `sent` (`6039002`), `read` (`6039003`), and `delivered` (`6039006`) callbacks. Phase-3 idempotent status-table persistence and a real `failed` callback remain pending before cutover |
| Text, quick reply, Bangla, memory, opt-out, handoff regressions | Pending before cutover |

## Phase 4 — Handover & control (defined now)

- Owner replies from WhatsApp Business App (coexistence) → bot silent for that customer
  for `ownerPauseMinutes`, auto-resumes after. (Requires `smb_message_echoes` subscription
  and the Owner Echo branch — currently a noOp.)
- Admin `#pause <wa_id>` / `#resume <wa_id>` from adminWaId.
- `ai_enabled=false` in wa_state → that customer never gets AI replies; others do.
- Handover flag → customer gets `handoffAckText`, admin gets alert, no double replies.
- Config-veto: set pause config to 0 → any stored pause releases immediately.

## Phase 5 — Engagement (defined now)

- Follow-up fires only inside quiet-hours rules and ≤ `maxFollowupsPerCustomer`.
- Outside 24h window → APPROVED template only (never free-form). Opted-out → never.

## Phase 7 — Safety (defined now)

- Simulated `phone_number_quality_update` (RED) event → outbound kill switch flips + alert.
- 131056 on send → per-customer backoff, no retry storm. 131047 → routed to template path.

## Regression rule

Before each phase is declared done: re-run ALL previous phases' tests that share touched
nodes. Minimum regression set after any WA-01 change: **1.4, 2.1, 2.2, 2.8**.
After any SUB-1 change: 1.4 + 2.11. After any WA-04 change: 1.6, 1.7, 1.10.

## Prompt 1K-P2 — live product-source promotion checkpoint (2026-08-14)

The owner-approved minimum product-only change was published to the active
text workflows. This section is an additive current result; historical rows
above are not rewritten.

| Surface | Current result | Evidence |
|---|---|---|
| WA-04 Products read/normalize/upsert | ✅ PASS | Active `9nj2rDvOxQkRP0IO`; current successful execution `6608846`; 2 source rows, one normalized `__products` snapshot, one successful upsert |
| Live `__products` cache | ✅ PASS | Data Table `B1fxIalYyWzk4zkk`; P001 active at 450 BDT/stock 25; P002 inactive |
| WA-01 product consumption structure | ✅ PASS | Active `xMlUjN9d6G1YGAuj`; three existing Code-node bodies changed; runtime validation 0 errors |
| Product contract | ✅ PASS | `test-prompt1k-product-source.mjs`: 9/9 |
| PRODUCT-A..F real WhatsApp matrix | ✅ VERIFIED | Current post-promotion customer/provider evidence is preserved in `tasks/evidence/P2-ACT-005-product-matrix-2026-08-14.md`; no repeat was performed for this drift reconciliation |
| Current product-source acceptance | ✅ ACCEPTED_CURRENT_SCOPE | Product facts, inactive/unknown handling, prompt-injection resistance, stock, and mixed Bangla-English evidence are accepted for the bounded supervised text pilot |

The historical pre-promotion execution (`6567518`) remains historical and is
not used as current proof. The current post-promotion matrix is maintained in
the P2-ACT-005 evidence record; this closure did not send another WhatsApp
message.

## Prompt 2 — P2-ACT-007 current closure

The current WA-04 identity and candidate active states now match the release
lock. TEST-P1K is inactive, WA-04 `92594fa5…` is the verified saved/published
state, and the earlier live-drift snapshot remains preserved as history. The
current bounded supervised text pilot is accepted; full P0 hardening is not.

## Prompt 3 — conditional production promotion checkpoint (2026-08-15)

This is an additive Prompt-3 result for P1-01 through P1-10 only. It does not
start P1-11 and does not reopen Prompt 1/2.

The owner conditionally approved P3-ACT-004 after the safe inactive/runtime
tests passed. The following waves are now published and read back on the
current live instance:

| Wave | Live result | Rollback |
|---|---|---|
| WA-03 alert semantics | `Mpjm0J2RnXZV1azn` active version `68bc2079…` | `de151873…` |
| Async Sheets projection support | `GUK5cNasnlD1OUpS` active version `1ff4350a…` | deactivate support workflow |
| SUB-1 typed sender/caps | `UauPWBGKfCHRD2SH` active version `f66a13dd…` | `45f21d13…` |
| WA-04 snapshot + Products | `9nj2rDvOxQkRP0IO` active version `7c69bebf…` | `8610b456…` |
| WA-01 integrated controls | `xMlUjN9d6G1YGAuj` active version `b16e3dd6…` | `8b585104…` |

Safe isolated Prompt-3 tests passed for snapshot failure/rollback, async
parent/child timing and failure visibility, bounded customer leases, cap
boundaries/failure classes, cosmetic/business sender failures, duplicate and
out-of-order statuses, admin authorization/confirmation/audit, final manual
ownership veto, handoff lifecycle/fallback, and alert severity/dedupe/
redaction. The test harness result `17/17` remains `OFFLINE_FIXTURE`; it is
not production proof.

Fresh live validation has zero material errors for the five core workflows and
the async support workflow. WA-04 retains two existing `executeOnce` warnings.
The current live inventory is 20 total / 8 active / 0 archived. All media,
HMAC-probe, error-test, Product-test, and other Prompt-3 candidate copies are
inactive; the async logger is the deliberate active support dependency.

The minimum post-promotion real provider/customer batch is tracked once as
`P3-ACT-005`. Until that approved test identity is used, the changed
production paths have structural/isolated/runtime publication evidence but no
new provider-correlated customer result. Do not mark this checkpoint as a
customer acceptance replacement for the existing Prompt-2 product matrix.

## Prompt 3 — fresh batch correlation and targeted P1-01 gate (2026-08-15)

The approved owner batch was correlated in the 09:39–09:43 UTC window. The
greeting, active P001 price, customer handoff acknowledgement, and authorized
`#status` were customer-visible; fresh provider submissions reconciled to
final `read` status rows. Async Sheets projection children were independent,
and projection failures remained visible without suppressing the customer
send.

The P001 and human-handoff AI branches exposed a config identity propagation
gap: WA-01 had a valid active snapshot, but the pre-fix SUB-1 results used
`legacy-unpinned`/`turn:unknown`. WA-01 `🧾 Extract & Clean` was surgically
fixed to carry `config_version`, `config_snapshot_status`, and `trace_id`; the
current live version is `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`. Runtime
validation passed with zero errors. P3-ACT-005 now requires only targeted
post-fix P001 and handoff proof; do not repeat `hi` or `#status`.

## Prompt 3 — emergency customer-reply regression repair (2026-08-15)

The approved test identity exposed a real post-promotion regression: WA-01
lost turn/config context after lease acquisition, SUB-1 received no usable
provider phone-number context, and the SUB-1 return envelope failed because it
referenced an optional cosmetic node that had not executed. The incident is
recorded in
`tasks/evidence/PROMPT-3-P3-ACT-005-CUSTOMER-REPLY-REGRESSION-2026-08-15.md`.

The bounded live repair changed only the active WA-01 `⚡ Quick Match` context
merge and the SUB-1 cosmetic-disposition return references. WA-01 is now
`9f327bd7-662a-4420-a868-74cf90f37140`; SUB-1 is now
`60c0bc9d-5e08-444a-b102-1b05abf6f185`. WA-03, WA-04, WA-05, the async
projection, HMAC topology, media state, and proactive-messaging boundary were
not changed.

Machine checks after repair:

- `PROMPT-3-OFFLINE-CONTRACT-TEST.mjs`: 17/17 PASS (`OFFLINE_FIXTURE`).
- Repair-specific context/return-envelope fixture: 3/3 PASS
  (`OFFLINE_FIXTURE`).
- Fresh n8n-local validation: changed/shared workflows have zero errors and
  zero invalid connections; WA-04 retains two known `executeOnce` warnings.
- Fresh graph readback: all customer/admin Execute Workflow sends reference
  live SUB-1, logging uses the active async support workflow with
  `waitForSubWorkflow=false`, and Prompt-3 candidates/test/media workflows
  remain inactive.

The real post-repair provider/customer batch remains required before Prompt-3
acceptance. Run only the single `P3-ACT-005` batch from the Human Actions
file; if the first `hi` reply does not arrive, stop and report that one case.
Do not treat offline or structural checks as provider/customer acceptance.

## Prompt 3 — final post-f63 targeted closure (2026-08-15)

The preceding pending instructions are historical. The two targeted tests
were physically completed after WA-01 `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
and correlated in the fresh `16:51:10Z`–`16:51:51Z` UTC window:

| Test | Runtime correlation | Result |
|---|---|---|
| P001 price | WA-01 `6655390` → SUB-1 `6655398`; `cfg-msum3syd-39fa744d`; provider/status `6655403`/`6655404` | ✅ `P001 = 450 BDT`, final `read`, active snapshot and valid trace |
| Human handoff | WA-01 `6655410` → customer SUB-1 `6655416` + admin alert `6655420`; `cfg-msum5386-39fa744d`; callbacks `6655421`, `6655424`, `6655425`, `6655426` | ✅ queued case, acknowledgement, admin-only alert, final reads, no duplicate AI reply |

Both turns retained one non-legacy snapshot identity through the inspected
WA-01/SUB-1 path; every inspected trace was present and non-unknown. Async
children `6655402`/`6655419` remained independently observable and did not
change customer send results. The test identity lease was released, no active
pause remained, and the queued handoff row was preserved as evidence.

`P1-01 = PRODUCTION_RUNTIME_PROVEN`; `P3-ACT-005 = VERIFIED`.
`PROMPT 3 ACCEPTANCE = COMPLETE` for the bounded current release. This does
not claim transactional FIFO/caps, automatic owner echo, independent external
alerting, or deferred infrastructure. Stop before P1-11.

## Prompt-4 candidate stabilization — 2026-08-17

The following tests are the current evidence for the inactive Prompt-4 repair
candidate. They do not replace protected provider/customer acceptance:

```sh
node real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-candidate-stabilization.mjs
```

Current results: `175/175 PASS` for the full side-effect-free Prompt-4 control
suite and `28/28 PASS` for trace continuity, current-turn language fidelity,
language-aware fallbacks, and handoff customer/operator surface separation.

The trace contract also crossed an isolated n8n runtime harness through the
real `wa_buffer` Data Table Insert/Get and Winner/Merge path. The valid case
preserved trace/config/scope/recipient; an invalid trace stopped safely at the
candidate contract gate. The temporary rows and harness were removed.

Frozen inactive candidate family:

| Candidate | Workflow ID | Draft version | Active |
|---|---|---|---:|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | `8d8da90b-b44a-46d4-b273-ee029509fae6` | no |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `73621ac7-d1c9-4d24-85b8-1066153fccd7` | no |
| Prompt-4 canary | `xwa1fKpl0oqvXOKL` | `7cac3926-576b-49df-a74e-fcbbc143aea6` | no |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no |

P4-ACT-001 remains required for any promotion or provider/customer test.
Media and proactive messaging remain disabled; P1-21 is not started.

## Prompt 4 final protected acceptance — 2026-08-17 — blocked and rolled back

The exact owner-approved RF1/V2/canary family was preflighted with the
inherited `175/175 PASS` Prompt-4 controls and `28/28 PASS` candidate
stabilization suite. The canary passed its version-bound positive and
negative no-side-effect checks and was restored inactive.

The first approved-identity customer test (`Hi`, English) failed the
mandatory live contract gate in RF1 execution `6726623` at `🧾 Extract &
Clean` with `P4_FINAL_CONTRACT_INVALID`. `💾 Acquire Customer Lease` returned
a replacement Data Table row that dropped `config_version`,
`business_scope_key`, `recipient_key`, and the configuration snapshot. The
downstream prompt path fell back to `legacy-unpinned` with no product
snapshot. The sender was not reached; no provider/customer acceptance
evidence exists. The test matrix was stopped immediately.

The repaired candidates were rolled back/deactivated, the accepted WA-01
and SUB-1 baseline versions were restored active, media/proactive behavior
remained disabled, scoped synthetic state was cleaned, and the test lease was
released. This is a real runtime failure despite green offline/staging tests.
Prompt-4 acceptance remains **NOT_COMPLETE**. A new RF1 candidate version and
fresh exact P4-ACT-001 approval are required; do not repeat this candidate or
start P1-21.

## Prompt-4 P4-REPAIR-D context-continuity candidate — 2026-08-17

Candidate-only verification for the systemic current-turn envelope:

```sh
node real-workflows/whatsapp-ai-agent/scripts/prompt4-context-continuity.mjs
node real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-candidate-stabilization.mjs
```

Results: `20/20`, `175/175`, and `28/28` PASS respectively. The isolated
inactive n8n harness also crossed a real Data Table replacement-row boundary:
one positive invocation restored the complete envelope, and five malformed
context cases failed closed. The temporary workflow/table were deleted and
verified absent. The final canary positive/negative checks passed against the
exact candidate fingerprints, and the canary was restored inactive.

Frozen candidates: RF1 `b1b76232-b910-49d5-b057-b4522fba53dc`, V2
`792caef6-f3a9-4391-9442-634a3f13895e`, canary
`652d1333-d595-4f32-83b9-09ec259f1c35`; SUB-2
`4039e693-e3ee-434e-a840-6294eb139461` remains inactive. This is not provider
or customer acceptance. Production remains on the accepted baseline and a
fresh exact P4-ACT-001 approval is required.

The final candidate proof also used a disposable 12-node n8n harness with
real lease/state/handoff `upsert`, buffer insert/read, Winner reconstruction,
and final reload boundaries. The positive result preserved the complete
envelope; four malformed-context inputs failed closed. The harness and all
temporary tables were deleted and verified absent.

## Prompt-4 program-level protected acceptance attempt — 2026-08-17

The exact current P4-REPAIR-D family passed fresh preflight and the corrected
version-bound canary. RF1 and V2 were promoted only inside the recorded
`2026-08-17T02:50:49Z`–`2026-08-17T03:20:49Z` window, then read back at the
approved versions. No approved-identity RF1 execution arrived during the
bounded observation poll, so the real customer matrix and provider/status
correlation could not be performed. The canary passed positive and invalid
trace-negative checks with no side effects and was restored inactive.

The candidate gateway and sender were safely deactivated, and the accepted
baseline gateway/sender were restored active. Final inventory was 21 total,
8 active, 13 inactive, and 0 archived. No provider message, customer state,
handoff notification, or temporary acceptance state was created. This is a
clean rollback due to missing external acceptance evidence, not a functional
candidate failure. Prompt-4 remains **NOT_COMPLETE** and P1-21 remains
unstarted; a new exact bounded window with the approved customer matrix is
required.

## 2026-08-17 — Protected acceptance failure regression coverage

The protected customer attempt exposed two current-path defects that are now
covered before any new approval:

- `P4-TRACE-WAMID-PADDING`: a synthetic WAMID-shaped trace ending in `==`
  must pass every RF1/V2 trace validator while `turn:unknown`, malformed, and
  identity-like values remain rejected.
- `P4-ERROR-SURFACE-COLLISION`: a global error route must not send WhatsApp
  telemetry when only generic admin configuration exists. Dispatch requires
  an explicit verified `operatorAlertWaId`; current unverified/colliding
  configuration must return `channel=NONE` and
  `NO_VERIFIED_OPERATOR_DESTINATION`.

Current candidate-only results are `176/176` Prompt-4 controls, `31/31`
candidate stabilization, and `21/21` context continuity. An isolated n8n
webhook harness crossed the repaired trace gate and alert-destination gate:
the colliding destination was suppressed, a distinct explicitly verified
operator destination was eligible without a provider call, and an invalid
trace failed closed. The harness was deleted after the test. These results are
staging evidence, not customer/provider acceptance.

## 2026-08-17 — P4-REPAIR-E trace/provider decoupling and alert isolation

Run the local contract suites:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-context-continuity.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-candidate-stabilization.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-systemic-contract.mjs
```

Current results are `176/176`, `21/21`, `31/31`, and `28/28` respectively.
The new systemic suite covers the application-controlled `trc_...` contract,
opaque provider-ID corpus including padded identifiers, typed errors,
workflow-name independence, operator/customer collision suppression, and the
obsolete-validator lint seam. All are `OFFLINE_FIXTURE` with no provider or
customer side effects.

The inactive n8n canary was temporarily activated only to trigger its
side-effect-free webhook: the padded opaque-provider positive case passed with
the exact RF1/V2/WA-03 fingerprints, and the provider-derived trace negative
case failed closed. It was immediately restored inactive. A disposable n8n
Data Table harness crossed a real persisted-row replacement boundary and
passed valid reconstruction, typed-error/collision suppression, invalid
internal trace, and empty external provider-ID cases. The temporary workflow
and Data Table were deleted and verified cleaned up. This is `TESTED_STAGING`,
not production acceptance.

Frozen inactive candidate family:

- RF1 `ec2f484e-0b69-4328-b23b-9219d436d159`
- V2 `a8109ab2-9693-41b7-a5e0-a537f25b2091`
- WA-03 `9b031685-784e-4af4-ade9-a96a41743513`
- canary `a56fb1fe-84bf-4635-9bcc-7b8fc967aaea`
- SUB-2 media `4039e693-e3ee-434e-a840-6294eb139461` remains inactive

Production remains on the rollback baselines. Do not promote this family
under an old approval; obtain a fresh exact P4-ACT-001 packet first.

### P4-REPAIR-E final candidate closure (2026-08-17)

The final frozen inactive candidate family is RF1
`abfbc908-3970-4802-87ee-6225b5e7d59d`, V2
`12c9511d-e8eb-46d2-974b-cf269b190ff7`, WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary
`efcb7de2-f295-449c-9a73-bd59fae1d87f`. SUB-2 remains
`4039e693-e3ee-434e-a840-6294eb139461` and inactive.

The final candidate-only suite results are `176/176` Prompt-4 controls,
`31/31` stabilization, `21/21` context continuity, and `31/31` systemic
trace/provider/error-channel contract. Candidate validation reports zero
errors and zero warnings. The canary positive/negative checks and disposable
Data Table replacement/error harness passed with no provider, customer, cap,
or handoff side effect; temporary state was removed and the canary restored
inactive. This is not production acceptance; a fresh exact P4-ACT-001 approval
is required.

## Prompt-4 P4-REPAIR-F — final pre-acceptance repair (2026-08-17T16:30Z)

Owner task: repair the RF1 runtime defect class + harden the acceptance preflight. Candidate-only
(INACTIVE); no promotion, no provider/customer action. Supersedes the approved `abfbc908-…` RF1
candidate for any future promotion.

### Defect class
RF1 `assertContext()` referenced the bare `contextContractVersion`, block-scoped inside the sibling
`makeContext()`. At runtime it is undefined → `ReferenceError: contextContractVersion is not
defined`. Present in THREE guard nodes (`🧾 Restore Turn Context After Lease`, `🧾 Restore Turn
Context After State Recheck`, `🧾 Final Ownership Veto`); V2 `🧮 Prepare Send` is clean. All three
RF1 nodes patched: `contextContractVersion === 'P4-TURN-CONTEXT-1'` →
`ctx.context_contract_version === 'P4-TURN-CONTEXT-1'`.

### Runtime fixture (offline; executes the exact node logic — the gap the suites missed)
```sh
node real-workflows/whatsapp-ai-agent/scripts/prompt4-context-contract-runtime.mjs
```
Result **4/4 PASS** (A valid turn no longer throws; B wrong version, C missing trace_id, D
legacy-unpinned config_version all rejected). `n8n_validate_workflow` (runtime profile): valid, 0
errors, 0 invalid connections, 256 expressions validated.

### Acceptance preflight + window contract (Boolean-only; never logs raw wa_id/tokens)
```sh
ADMIN_WA_ID=<operator> CUSTOMER_TEST_WA_ID=<separate> \
WINDOW_START_UTC=<ISO> WINDOW_END_UTC=<ISO> \
node real-workflows/whatsapp-ai-agent/scripts/prompt4-acceptance-preflight.mjs
```
Fails closed on `CUSTOMER_TEST_IDENTITY_INVALID_OPERATOR_COLLISION`,
`CUSTOMER_TEST_IDENTITY_MISSING`, `ACCEPTANCE_WINDOW_NOT_SET`, `ACCEPTANCE_WINDOW_END_BEFORE_START`,
`ACCEPTANCE_WINDOW_OUT_OF_RANGE`. Run BEFORE promotion. Persist `window_start_utc`/`window_end_utc`
in `tasks/PROMPT-4-HUMAN-ACTIONS.md` before promotion; out-of-window matrices are not evidence.

### Regression matrix A–K (superseding suite for P4-REPAIR-F)
| ID | Gate | Source | Result |
|---|---|---|---|
| A | assertContext no longer throws on valid turn (was ReferenceError) | `prompt4-context-contract-runtime.mjs` | ✅ 4/4 PASS |
| B | reject wrong contract version | same | ✅ PASS |
| C | reject missing trace_id | same | ✅ PASS |
| D | reject legacy-unpinned config_version | same | ✅ PASS |
| E | acceptance identity distinct from operator (no collision) | `prompt4-acceptance-preflight.mjs` | gate; Boolean-only |
| F | window start/end persisted; OUT_OF_WINDOW rejected | `prompt4-acceptance-preflight.mjs` | gate; Boolean-only |
| G | fresh-lease restore preserves scope/customer/trace | `prompt4-candidate-stabilization.mjs` (28/28) | ✅ covered |
| H | existing-turn restore continuity | `prompt4-candidate-stabilization.mjs` | ✅ covered |
| I | language_mode continuity UNKNOWN→BANGLISH→ENGLISH | `prompt4-candidate-stabilization.mjs` | ✅ covered |
| J | ownership veto still fires on admin/manual_reply/handoff pause | `prompt4-context-continuity.mjs` (20/20) | ✅ covered |
| K | canary config-version match (version-bound, no side effect) | `prompt4-systemic-contract.mjs` (28/28) + canary | ✅ covered |

A–D are NEW runtime proofs of the defect class; E–K are enforced gates / existing superseding
suites. None of these close the production acceptance gate.

### Frozen repaired candidate family
| Candidate | Workflow ID | Draft version | Active |
|---|---|---|---:|
| RF1 / WA-01 | `RF1x7PyBvOOYTB6Z` | **v54 (version id 854, 2026-08-17T16:30:20Z)** — repaired | no |
| V2 / SUB-1 | `V2mTqvY6wx57jKMg` | `12c9511d-e8eb-46d2-974b-cf269b190ff7` (unchanged) | no |
| WA-03 support | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` (unchanged) | no |
| Canary | `xwa1fKpl0oqvXOKL` | `efcb7de2-f295-449c-9a73-bd59fae1d87f` (unchanged) | no |
| SUB-2 media | `6Ge4MJ3DgB9xKEYo` | `4039e693-e3ee-434e-a840-6294eb139461` | no |

Production baselines unchanged (ACTIVE): WA-01 `xMlUjN9d6G1YGAuj`, SUB-1 `UauPWBGKfCHRD2SH`, WA-03
`Mpjm0J2RnXZV1azn`. `P4-ACT-001` requires fresh exact approval naming RF1 v54; P1-21 not started.

## Fresh Codex recovery revalidation — 2026-08-20

This section supersedes only the current candidate pointers above; historical Prompt-4 evidence is
preserved. Fresh `n8n-local` readback found production unchanged on WA-01
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`, SUB-1 `60c0bc9d-5e08-444a-b102-1b05abf6f185`, and WA-03
`68bc2079-0702-493c-95c4-476961998fa6`. RF1 remains inactive at draft
`356f315b-90af-4898-b755-70fc604af126`; history 854/revision 54 is the base-plus-three-patch
representation of the scoped-reference repair. V2 remains inactive at
`12c9511d-e8eb-46d2-974b-cf269b190ff7`; WA-03 support remains inactive at
`09153e30-73fc-4e6f-8caf-a8858b084bad`; SUB-2 remains inactive at
`4039e693-e3ee-434e-a840-6294eb139461`.

The canary was corrected in its inactive draft only because it was still bound to superseded RF1
`abfbc…`. Its current inactive/unpublished version is
`0c9fdf96-454c-4bf2-802d-fd04895168c8` (history 855/revision 60), bound to RF1 draft `356f…`, V2
`12c…`, and WA-03 `091…`. This candidate-family change invalidates prior P4-ACT-001 approval; no
promotion, activation, provider call, customer message, or P1-21 work occurred.

Fresh offline results: Prompt-4 controls `176/176`, stabilization `31/31`, context continuity
`21/21`, context-contract runtime `4/4`, and systemic contract `31/31` all pass. These remain E1
offline evidence. No recent WA-01/SUB-1/WA-03 execution exists for this run, so E2/E3/E4/E5
acceptance is not claimed. A distinct non-operator customer identity and a durable 30-minute window
are still required before any protected acceptance attempt.

## Current owner-authorized identity gate — 2026-08-20T09:47:35Z

Wave-A execution correlation confirms the Aug-20 screenshots came from the
configured admin/operator identity. They are baseline regression evidence, not
customer acceptance evidence. The active rollback family is healthy at the
transport level, but current-turn language fidelity remains a legacy-baseline
regression. Prompt-4 promotion is blocked until a distinct non-operator test
identity is configured through the secure runtime mechanism. Do not send the
Prompt-4 matrix or open an acceptance window before the Boolean preflight passes.

## Final inactive repair verification — 2026-08-20T10:26:31Z

Run the current relevant suites with:

```bash
node real-workflows/whatsapp-ai-agent/scripts/test-prompt4-controls.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-candidate-stabilization.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-context-continuity.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-context-contract-runtime.mjs
node real-workflows/whatsapp-ai-agent/scripts/prompt4-systemic-contract.mjs
node real-workflows/whatsapp-ai-agent/scripts/test-prompt4-aug20-regressions.mjs
```

Current result: `176/176`, `31/31`, `21/21`, `4/4`, `31/31`, and `21/21` respectively. The
Aug-20 regression suite covers current-turn English, Bangla, Banglish Latin, language switching,
unknown-product safety, injection truth, handoff telemetry isolation, operator collision, and
provider-ID/status mapping. These are E1 offline fixtures, not live candidate acceptance.

n8n-local validation currently reports zero errors and warnings for the inactive RF1/V2/WA-03/canary
family. The candidate family is not approved for promotion: the final inactive repair changed
functional content and requires a new exact owner approval. The preflight must pass with a distinct
non-operator identity and a durable 30-minute window before any live matrix.

## Current scoped regression — stale queued handoff ownership (2026-08-21)

The ownership gate must distinguish a notification-only queued handoff from
an actual human-owned conversation:

| Case | Required result | Evidence |
|---|---|---|
| Expired queued notification with no claim | AI remains active | `T30-QUEUED-NOTIFICATION-DOES-NOT-PAUSE-AI` PASS |
| Existing claimed/active ownership veto | AI is blocked | `T31-HUMAN-CLAIMED-AI-BLOCKED` PASS |

The repair is RF1 inactive-only and uses the existing ownership veto/active
pause semantics. It does not change language, product, V2 propagation,
operator routing, collision protection, or canary design. Current focused
result is `30/30`; this is offline/inactive evidence, not live customer,
operator, or provider acceptance.

## Final acceptance promotion precondition failure — 2026-08-21

The one final acceptance window was opened with runtime-bound identity pending
and no shell identity values. Prechecks passed. Promotion stopped before RF1
switch because n8n rejected deactivation/publishing of the old WA-01 graph:
its saved graph still references old SUB-1 while old SUB-1 was temporarily
unpublished during the attempted cutover.

No customer matrix, provider send, or candidate content change occurred. The
old WA-01/SUB-1/WA-03 family was restored and freshly read back active at the
exact rollback versions. RF1/V2/candidate WA-03/canary/media remain inactive;
proactive messaging remains disabled.

Current acceptance disposition: `FINAL_ACCEPTANCE_FAILED_SAFE_ROLLBACK`.
Next action is one deployment-order correction only; do not alter workflow
logic or create another candidate.

## Current handoff-recovery gate — 2026-08-21

This is the current superseding handoff-only gate; historical Prompt-X stages
remain evidence, not required session stages.

| Check | Result |
|---|---|
| Unknown-product notification-only case does not pause AI | PASS in focused synthetic contract |
| Explicit human request remains pending until ownership is claimed | PASS in focused synthetic contract |
| Assigned/acknowledged ownership veto blocks customer AI sends | PASS in focused synthetic contract |
| Resolve/resume clears matching customer pause | PASS in focused synthetic contract |
| Truthful customer acknowledgement before provider proof | PASS in focused synthetic contract |
| Collision, unverified destination, provider failure, and dedupe outcomes | PASS in focused synthetic contract |
| Customer/operator telemetry isolation and WA-03 separation | PASS in focused synthetic contract |
| Focused handoff suite | `27/27` |
| Existing protected suites | `176/176`, `31/31`, `21/21`, `4/4`, `31/31`, `35/35`, `11/11` |
| Candidate validation | `0 errors / 0 warnings` |
| Side-effect-free version-bound canary | PASS; restored inactive |
| Live operator/provider acceptance | FAILED_SAFE_ROLLBACK: V2 counter-read dropped existing operator gate fields; final veto correctly suppressed the operator send |

The repaired candidate is frozen inactive and production remains on the exact
verified rollback family. Final live acceptance is not passed until the
verified operator fields survive the complete V2 propagation path and a real
operator provider submission is correlated.

### Superseding bounded retry result — 2026-08-21

WA-04 configuration and customer/operator separation passed in live runtime.
The single bounded candidate retry then failed at the operator route after
`▶️ When Called` showed the verified fields present: `📇 Read Counter` did not
carry those existing fields into `🧮 Prepare Send`, and
`🛡️ Final Side-Effect Veto` failed closed. The candidate was rolled back and no
ownership/resume acceptance was attempted. This is not an operator
configuration collision and is not build-ready evidence.

### Superseding V2 repair result — 2026-08-21

The focused handoff suite now includes T29, an exact counter-read envelope
regression, and passes `28/28`. The repaired V2 candidate and canary passed
structural and side-effect-free checks. Live acceptance remains
`RECOVERY_NOT_ACCEPTED_SAFE_ROLLBACK`: the first customer test encountered
run-owned stale queued-handoff pause state without a human claim, so no
customer/provider/operator handoff acceptance is claimed. No language or
product contract was changed.
