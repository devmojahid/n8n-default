# Changelog — WhatsApp AI Agent

## 2026-08-21 — Bounded operator-route retry failed safely

- WA-04 was freshly verified healthy with the existing
  `operatorAlertDestinationVerified=true` configuration propagated into the
  active snapshot; the canonical operator destination was present and distinct
  from the signed acceptance customer.
- The repaired candidate was promoted once in dependency-safe order. The
  unknown-product customer acknowledgement reached the provider, but the
  operator alert stopped at V2 `🛡️ Final Side-Effect Veto`: the intervening
  counter-read output dropped the existing operator gate fields, so the veto
  correctly failed closed with `OPERATOR_DESTINATION_UNVERIFIED_OR_COLLISION`.
- Operator provider submission and provider message ID were not reached. The
  candidate was rolled back immediately; the old gateway/sender/error family
  is live, the candidate/canary/media remain inactive, and proactive messaging
  remains disabled.
- This proves a bounded V2 propagation defect, but the authorized single
  repair cycle is exhausted. No second candidate or speculative repair was
  created. Focused handoff coverage is `27/27`; Push: **NO**.

## 2026-08-21 — Handoff notification and ownership recovery repair frozen

- Corrected the inactive RF1 handoff path so notification-only unknown-product
  cases do not create a permanent customer AI pause before human ownership.
- Made customer acknowledgements truthful until operator submission is proven,
  separated alert outcomes, and synchronized the existing admin
  assign/acknowledge/resolve/resume ownership state.
- Preserved the collision guard and canonical operator source
  `wa_config_cache/__config_snapshot.domains.config.adminWaId`; live operator
  acceptance remains blocked because the current destination is unverified and
  collides with the acceptance customer.
- Focused handoff tests passed `26/26`; protected suites and side-effect-free
  canary passed. Production remains on the verified rollback baseline; the
  repaired candidate is inactive. Push: **NO**.

## 2026-08-20 — Acceptance identity bound to verified runtime inbound

- Removed the mandatory acceptance dependency on `CUSTOMER_TEST_WA_ID` and
  `ADMIN_WA_ID`; both remain optional compatibility overrides only.
- Added a first-signed-inbound binding contract that stores only customer and
  provider fingerprints, never raw identities, and reads the RF1 operator
  destination from `wa_config_cache/__config_snapshot.domains.config.adminWaId`.
- Added fail-closed collision/unverified-destination decisions and deterministic
  customer/operator surface-isolation coverage (`11/11`). No WhatsApp business
  workflow, media path, proactive path, credential, or production activation
  changed. Push: **NO**.

## 2026-08-20 — Current-scope recovery handoff

- Fresh `n8n-local` readback confirmed the active rollback family, one active WhatsApp gateway, one active sender, current product snapshot, and exact inactive RF1/V2/WA-03/canary versions.
- Offline contracts passed `176/176`, `31/31`, `21/21`, `4/4`, `31/31`, and `21/21`; the synthetic canary passed positive and five negative cases with no side effects and was restored inactive.
- The active baseline remains live because `CUSTOMER_TEST_WA_ID` and `ADMIN_WA_ID` are absent; no protected customer acceptance attempt was opened and no candidate/provider/customer proof is claimed.
- Historical Prompt-X files remain preserved but are superseded for day-to-day development. Media and proactive behavior remain inactive/deferred. Push: **NO**.

## 2026-08-20 — Prompt-4 owner-authorized acceptance gate

- Correlated Aug-20 live baseline evidence and recorded the operator/customer
  identity collision without weakening the owner guard.
- Verified the current inactive RF1/V2/WA-03/canary family and rollback family;
  no functional candidate edit was made in this wave.
- Protected acceptance remains blocked until a distinct secure non-operator
  test identity and durable 30-minute window exist. P1-21 remains unstarted.

## Prompt 4 — 2026-08-20 · Fresh Codex recovery stopped at approval gate

Fresh n8n-local readback confirmed the active rollback family and inactive Prompt-4 candidates. The
offline suites passed 176/176 controls, 31/31 stabilization, 21/21 context continuity, 4/4
context-contract runtime, and 31/31 systemic contract checks. The inactive canary was minimally
rebound from superseded RF1 `abfbc…` to the repaired RF1 draft `356f…`, creating inactive version
`0c9fdf96-454c-4bf2-802d-fd04895168c8`.

No production, provider, or customer behavior changed. The previous approval is invalidated by the
candidate-family change; acceptance remains blocked until fresh exact approval, a distinct
non-operator test identity, and a durable 30-minute window exist. P1-21 was not started. Push:
**NO**.

## Prompt 4 — 2026-08-17 · Protected acceptance window closed without customer evidence

The exact P4-REPAIR-D RF1/V2/canary family passed fresh preflight and the
version-bound no-side-effect canary. RF1 and V2 were promoted only inside the
authorized 30-minute window and read back at the exact approved versions.
No post-promotion execution from the approved test identity arrived during
the observation poll, so the real customer matrix and provider/status proof
were not claimed. The canary was restored inactive, the repaired candidates
were deactivated, and the accepted WA-01/SUB-1 baselines were restored active.

This is a safe rollback for missing external acceptance evidence, not a new
candidate defect. Prompt-4 acceptance remains **NOT_COMPLETE**; P4-ACT-001
remains ready for one fresh exact customer-matrix window; media and proactive
messaging remain disabled; P1-21 was not started. Push performed: **NO**.

## Prompt 4 — 2026-08-17 · Final protected acceptance failed and rolled back

The exact owner-authorized RF1 `8d8da90b-b44a-46d4-b273-ee029509fae6`, V2
`73621ac7-d1c9-4d24-85b8-1066153fccd7`, and canary
`7cac3926-576b-49df-a74e-fcbbc143aea6` candidates were used in one bounded
acceptance window. The canary passed its version-bound synthetic checks. The
first approved-identity English `Hi` test reached RF1 execution `6726623`
but failed at `🧾 Extract & Clean` with `P4_FINAL_CONTRACT_INVALID`: the
`💾 Acquire Customer Lease` Data Table replacement row dropped
`config_version`, business scope, recipient identity, and the active config
snapshot. The final contract gate stopped the path before V2/SUB-1, so no
provider/customer acceptance evidence exists.

The customer matrix stopped immediately. Repaired RF1/V2 were deactivated and
the accepted WA-01/SUB-1 baseline versions were restored active. Canary,
media, proactive messaging, and the HMAC probe are inactive; scoped synthetic
rows were removed; the test lease was released; the existing handoff record
was preserved. Prompt-4 acceptance is **NOT_COMPLETE** and requires a new RF1
candidate version plus fresh exact P4-ACT-001 approval. Push performed: **NO**.

## Prompt 4 — 2026-08-17 · Candidate stabilization freeze

The inactive RF1 Prompt-4 candidate was minimally stabilized for three
observed regressions: trace continuity through the `wa_buffer` Data Table and
Winner/Merge boundary, current-turn English/Bangla/Banglish response fidelity,
and separation of customer handoff acknowledgement from redacted operator
alert surfaces. The accepted production baseline was not changed.

The full side-effect-free Prompt-4 suite passed `175/175`; the focused
stabilization harness passed `28/28`. An isolated n8n runtime harness crossed
the real Data Table Insert/Get/Winner path, preserved the valid identity
envelope, rejected an invalid trace, and was cleaned up. The inactive canary
was rebound to the new RF1 version and verified positive/negative with no
side effects. Frozen candidates are RF1 `8d8da90b…`, V2 `73621ac7…`, canary
`7cac3926…`, and inactive media SUB-2 `4039e693…`.

This is `VERIFIED_CANDIDATE` evidence, not production/provider/customer
acceptance. A fresh exact P4-ACT-001 approval is required before promotion;
media, proactive messaging, and P1-21 remain out of scope. Push performed:
**NO**.

## Prompt 4 — 2026-08-16 · Protected acceptance blocked and rolled back

The owner-approved exact RF1 `797f75ec-1504-4afd-b10e-6899f91e48e3` and V2
`73621ac7-d1c9-4d24-85b8-1066153fccd7` candidates were promoted only inside
the recorded 30-minute acceptance window. A signed, approved-identity test
reached RF1 execution `6715482` and exposed a real trace-continuity defect:
the buffer/Data Table write and `Winner + Merge` boundary lost `trace_id`, so
the path did not reach the sender. No provider message or status evidence was
created. The owner-authorized rollback restored WA-01
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e` and SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`; RF1/V2 and all test/media workflows
are inactive. Synthetic buffer/dedupe rows were removed after dry-run
confirmation. Prompt-4 acceptance is **NOT_COMPLETE** and requires a minimal
new RF1 candidate plus fresh P4-ACT-001 approval. Push performed: **NO**.

## Prompt 4 — 2026-08-16 · Synthetic canary runtime proof

The version-bound Prompt-4 contract canary
`xwa1fKpl0oqvXOKL` at draft `a26c9f7b-4326-498f-97c8-fc94b6779f22` was
temporarily activated for one positive and one negative synthetic webhook
request, then restored to `active=false` with `activeVersionId=null` and
runtime validation at zero errors/warnings. The positive case preserved
`trace_id`, `config_version`, business scope, recipient key, and current RF1/V2
fingerprints. The negative case rejected `turn:unknown`. Both responses
reported no provider, customer-state, cap, handoff, or production side effect.
Because success/error execution payload retention is disabled, no persisted
execution ID exists; this is `TESTED_STAGING` evidence only. Provider/customer
canary and production shadow acceptance remain approval-gated. Push performed:
**NO**.

## Prompt 4 — 2026-08-16 · Inactive integration correction and retry-helper hardening

Re-read the inactive RF1, SUB-1, and contract-canary candidates after adding
the versioned buffer/status correlation envelope and final deterministic
semantic/language gate. The current unpublished drafts are RF1
`797f75ec-1504-4afd-b10e-6899f91e48e3`, SUB-1
`35f9c9d2-9b33-4112-aa2e-e9ff9f8ff9ee`, canary
`a26c9f7b-4326-498f-97c8-fc94b6779f22`, and inactive media SUB-2
`4039e693-e3ee-434e-a840-6294eb139461`; all remain inactive. SUB-1 exposes
provider response headers for `Retry-After` classification, preserves
one-attempt ambiguous-send protection, and gives timeout/network markers
precedence over numeric 5xx retry classification. Its final veto also fails
closed on malformed or duplicate emergency kill-switch rows. The local
side-effect-free suite now passes `173/173`. Dynamic Wait expressions remain unchanged because
the runtime validation profile accepts them; strict-profile type warnings are
recorded as a validator/schema discrepancy rather than a timing rewrite.
No production workflow, provider/customer request, Data Table row, credential,
media activation, or rollout changed. Prompt-4 acceptance remains
approval/provider-evidence gated. Push performed: **NO**.

## Prompt 4 — 2026-08-16 · side-effect-free control seam

Opened canonical P1-11 through P1-20 and recorded the one-time Prompt-3
handoff in the durable Prompt-4 plan/state. Added pure control primitives and
a 173-case synthetic fixture for trace continuity, bounded retry/error
classification, breaker transitions, semantic assertions, retrieved-content
trust boundaries, inactive media limits, scoped retention planning,
single-business scope checks, deterministic rollout/kill-veto decisions, and
no-side-effect canary/shadow envelopes.

This is `OFFLINE_FIXTURE` evidence only. No production workflow, credential,
Data Table, provider, customer, media, or rollout behavior changed. Prompt-4
acceptance remains incomplete; P1-21 is outside scope. Push performed: **NO**.

## Prompt 3 — 2026-08-15 · Final post-f63 P1-01 closure

Fresh post-fix owner tests were correlated after WA-01
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`: P001 used WA-01 `6655390` and
live SUB-1 `6655398` with `cfg-msum3syd-39fa744d`; human handoff used WA-01
`6655410`, customer SUB-1 `6655416`, and admin alert SUB-1 `6655420` with
`cfg-msum5386-39fa744d`. Both retained valid non-legacy trace identity through
the inspected paths. P001 remained grounded at 450 BDT and the handoff case,
acknowledgement, admin-only notification, provider statuses, and cleanup all
correlated successfully.

`P1-01 = PRODUCTION_RUNTIME_PROVEN`; `P3-ACT-005 = VERIFIED`; Prompt-3
acceptance is complete for the bounded current release. No new production
behavior was changed in this closure. P3-ACT-002 and P3-ACT-003 remain
legitimate owner deferrals. Next canonical issue is P1-11; it was not started.
Push performed: **NO**.

## Prompt 3 — 2026-08-15 · Targeted P1-01 config-identity propagation repair

The fresh owner batch produced normal greeting, active P001, handoff, and
authorized status behavior, but correlation found that the P001 and handoff
AI branches reached SUB-1 with `config_version=legacy-unpinned` and
`trace_id=turn:unknown`. WA-01’s `🧾 Extract & Clean` now propagates the
source snapshot identity and trace fields into the AI reply/logging contract.
The current live WA-01 version is
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; the immediately previous repaired
version is the rollback source. Runtime validation passed with zero errors.

P3-ACT-005 is narrowed to post-fix P001 and handoff proof only; `hi` and
`#status` are not repeated. Prompt-3 acceptance remains open until those
affected branches are correlated after the fix. No unrelated workflow,
credential, Meta, media, proactive, or infrastructure change was made.

Push performed: **NO**.

## Prompt 3 — 2026-08-15 · Emergency customer-reply regression repair

Fresh authorized test traffic exposed a real post-promotion reply regression.
WA-01 lost `cfg`/recipient/turn context when the lease upsert replaced the
current item, and SUB-1’s return envelope dereferenced an optional cosmetic
node on paths where it did not execute. The provider request was therefore
rejected before a message ID existed, and the error handler’s low cosmetic
alert was not the true business classification.

The smallest compatible live repair was applied through `n8n-local`: WA-01
now merges the winner context back after lease acquisition, and SUB-1 safely
resolves cosmetic disposition through executed/fallback nodes on both return
paths. Current active versions are WA-01
`9f327bd7-662a-4420-a868-74cf90f37140` and SUB-1
`60c0bc9d-5e08-444a-b102-1b05abf6f185`. No rollback, credential/Meta change,
media activation, proactive messaging, or new infrastructure was performed.

Offline/structural machine checks pass; one post-repair owner-controlled
`P3-ACT-005` WhatsApp batch remains required for provider/customer acceptance.
Incident evidence: `tasks/evidence/PROMPT-3-P3-ACT-005-CUSTOMER-REPLY-REGRESSION-2026-08-15.md`.
Push performed: **NO**.

## Prompt 3 — 2026-08-15 · Conditional current-scope production promotion

P3-ACT-004 was conditionally approved after the safe inactive/runtime tests
passed. The minimum current-scope Prompt-3 controls for P1-01 through P1-10
were promoted in dependency order: WA-03 alert ledger, async noncritical
Sheets projection support, SUB-1 typed sender, WA-04 snapshot/Products path,
and WA-01 integrated controls.

Live saved/published versions after readback:

- WA-01 `xMlUjN9d6G1YGAuj` → `b16e3dd6-66de-4a78-ab64-bf80afef192f` (final live dependency-reference correction after promotion)
- SUB-1 `UauPWBGKfCHRD2SH` → `f66a13dd-c5e8-49ff-967f-81c794408c88`
- WA-03 `Mpjm0J2RnXZV1azn` → `68bc2079-0702-493c-95c4-476961998fa6`
- WA-04 `9nj2rDvOxQkRP0IO` → `7c69bebf-0748-4cd8-8529-122c3eba9c7e`
- Async support `GUK5cNasnlD1OUpS` → `1ff4350a-a9c4-4745-a911-12032f368089`

All safe isolated tests passed and every promotion wave was validated and
reread. WA-04 production execution `6630948` successfully ran the Products
and combined snapshot publication path. No rollback was required. The live
inventory is 20 workflows / 8 active / 0 archived; media and test-only
workflows remain inactive.

Prompt 3 does not claim transactional FIFO, transactional caps, automatic
owner echo, independent external alerting, PostgreSQL/Redis/queue mode,
enterprise HA/DR, media, proactive messaging, or arbitrary scale. Fresh
post-promotion provider/customer correlation remains one owner-controlled
batch, `P3-ACT-005`. Push performed: **NO**.

## Prompt 2 — 2026-08-15 · P2-ACT-007 live-drift reconciliation

- Fresh `n8n-local` parity reconciled WA-04 saved/draft and published version
  `92594fa5-ad9e-4720-82af-11222a497668` as the approved product-source state;
  the older `d444b20b-304c-49b1-bc54-6183f7a7ea30` pointer remains preserved
  as historical evidence. The semantic diff found no unexplained production
  behavior, so WA-04 was not rolled back or modified.
- The exact Prompt-1K test-only harness `6P4XzmzQNgRkcE9H` was deactivated
  after dependency/side-effect checks. Its logic was not changed, and the
  five production workflows remained active and unchanged.
- WA-04 execution `6608846` successfully read/upserted Config,
  Quick_Replies, Knowledge, and Products; the current `__products` snapshot
  remained grounded. No customer message, credential, Meta, or production
  Data Table change was made.
- Current scope is accepted as a bounded supervised small-business text pilot.
  Future infrastructure, media, proactive, multi-tenant, scale, and
  enterprise guarantees remain deferred/unclaimed. Git push: **NO**.

## Prompt 2 — 2026-08-15 · Current-pilot scope freeze and live-drift stop

- Recorded the owner decision to defer independent monitoring, full VPS/
  database/credential recovery and measured RPO/RTO, and host-level installed
  n8n version verification until owner-controlled VPS/hosting access. These
  remain unverified future hardening and are no longer repeated current-pilot
  actions; the future backlog is `tasks/FUTURE-INFRASTRUCTURE-HARDENING.md`.
- Manual readiness returned `{"status":"ok"}` from the documented endpoint;
  this is not independent monitoring or recovery proof. Installed n8n server
  version remains `UNKNOWN`; MCP/control-plane `2.69.0` is not used as that
  version.
- Fresh read-only `n8n-local` parity found `BLOCKED_LIVE_DRIFT`: WA-04 is at
  current version `92594fa5-ad9e-4720-82af-11222a497668` rather than approved
  `d444b20b-304c-49b1-bc54-6183f7a7ea30`, and TEST-P1K is active at
  `cd921fb4-0f23-457b-abd8-cbc2e5917c78` although manifest/evidence classify it
  inactive. P2-ACT-007 is the only open current action.
- Reconciled state, manifest, capability matrix, recovery runbook, vendor
  register, execution plan, and human-action queue without changing n8n or
  repeating the verified product/mixed-language matrix. Git push: **NO**.

## Prompt 2 — 2026-08-15 · True final owner-gate verification

- Re-ran the approved read-only `n8n-local` parity check. The target remains
  `https://vibeacademy.cloud`; active production pointers match the manifest,
  tracked candidates remain inactive, and no production drift was found.
- The supplied monitoring, recovery, and installed-version fields were
  bracketed examples/placeholders rather than owner evidence. P2-ACT-002,
  P2-ACT-003, and P2-ACT-006 therefore remain the only open current-release
  actions. No n8n, production, customer-message, credential, Meta, or Data
  Table change was made.
- Reconciled the Prompt-2 summary to the current dispositions
  (`READY_FOR_APPROVAL=8`, `TESTED_STAGING=1`, `CLOSED=1`) and marked the
  current TEST-PLAN 1.7 scoreboard row as `SUPERSEDED_CURRENT`; historical
  `Mira-Test` evidence remains intact.
- Prompt-2 acceptance remains **NOT COMPLETE** because the owner/infrastructure
  facts required by P0-11, P0-16, and P0-19 were not supplied. Git push: **NO**.

## Prompt 2 — 2026-08-14 · Final acceptance closure reconciliation

- Reconciled current live/source truth through fresh `n8n-local` reads: the
  current bot name is `Mira`, current business information and Knowledge values
  agree, and the historical `Mira-Test`/opening-hours blockers are preserved as
  superseded history rather than active actions.
- Verified P2-ACT-005 from current post-promotion WA-01/SUB-1 executions and
  correlated Meta callbacks for PRODUCT-A through PRODUCT-F plus the mixed
  Bangla-English row. The P0-17 matrix now records 38 passes, 0 blocked rows,
  and six media rows deferred by scope; no raw customer PII or screenshots were
  stored.
- Corrected evidence taxonomy: local recovery, capacity, consent, security,
  isolation, and monitoring harnesses are `OFFLINE_FIXTURE` where no inactive
  n8n runtime was exercised. The capacity result remains
  `TESTED_ENVELOPE — NOT BUSINESS SLA`.
- P2-ACT-001 and P2-ACT-004 are not required for the current scope because
  proactive producers and business SLA claims are disabled. P2-ACT-002,
  P2-ACT-003, and P2-ACT-006 remain the exact open current-release actions.
- No production workflow, credential, Data Table, webhook, Meta setting,
  customer state, provider send, or Git remote was changed. Git push: **NO**.

## Prompt 2 — 2026-08-14 · Control-plane and release-claim lock (P0-18/P0-19/P0-20)

- Completed the bounded Prompt-1 handoff and reconciled current live truth through
  `n8n-local`: current bot name is `Mira`, the promoted `__products` cache is present,
  media candidates remain inactive, and the current pilot still defers PostgreSQL,
  Redis, queue mode, proactive messaging, and multi-tenant architecture.
- Reconciled the release manifest to the current live workflow pointers and added a
  fail-closed repository deployment lock requiring fresh parity evidence, explicit
  production/candidate/test/utility roles, rollback artifacts, and no automatic
  publish/activation. Protected and negative fixture tests pass.
- Added the 30-day non-mutating vendor/model compatibility register. Unknown installed
  n8n server version, Graph API public support, account model access, and quota headroom
  remain explicitly unknown; no API/model upgrade was performed.
- Opened the P0-20 claims lock, corrected the current README boundary to a supervised
  small-business text pilot, and linked the evidence-backed capability matrix. The
  original target vision and historical audit records were preserved.
- Prompt-2 current-release acceptance remains open; no production workflow, credential,
  webhook, Meta setting, customer state, or Git remote was changed. Git push: **NO**.

## Prompt 2 — 2026-08-14 · Policy, security, operations, recovery, capacity, and E2E evidence (P0-11/P0-12/P0-13/P0-14/P0-15/P0-16/P0-17)

- Added deterministic consent/suppression contract tests while keeping proactive messaging disabled by current release scope.
- Added the current single-business trust-boundary threat model, 19 synthetic prompt-injection cases, and explicit n8n audit limitation; no auto-fix or production security mutation was performed.
- Added the single-business isolation contract and synthetic A/B memory/scope tests; multi-tenant operation remains unclaimed.
- Added privacy-minimized monitoring signals, proposed SLO dimensions, a safe game-day simulator, recovery inventory/runbook with inactive rollback drill, and a side-effect-free synthetic capacity/order/cap/memory/retry envelope.
- Added the 44-row evidence-layered E2E matrix. Post-promotion PRODUCT-A through PRODUCT-F and one mixed-language customer-visible row remain human/provider evidence gates; media rows remain deferred and all media candidates remain inactive.
- Prompt-2 execution processed all ten issues and stopped before P1-01. Current release claims remain bounded; acceptance is not complete while the documented human actions remain open. Git push: **NO**.

## Prompt 1K-P2 — 2026-08-14 · Minimum product-source production promotion

- Applied the owner-approved product-only promotion through `n8n-local`.
- WA-04 `9nj2rDvOxQkRP0IO` now reads the existing `Products` tab, normalizes
  rows, and upserts the versioned `__products` snapshot into the existing
  `wa_config_cache` table. Live execution `6569166` succeeded.
- WA-01 `xMlUjN9d6G1YGAuj` now consumes `__products` in the three existing
  Code-node bodies only. Products owns product facts; Config/Knowledge retain
  general business policy.
- Live cache proof contains P001 at `450 BDT`, stock `25`, active, and P002 at
  `450 BDT`, stock `10`, inactive. No new table, credential, webhook, media,
  PostgreSQL, Redis, or queue-mode change was made.
- Both workflows re-read as active and runtime-valid after publication. The
  required post-promotion real WhatsApp product matrix was not run because no
  new authorized inbound arrived during the observation window; therefore the
  product-source gate remains `NOT_YET_ACCEPTED`.
- Git push: **NO**. P0-11 and Prompt 2 were not started.

## Prompt 1K-P — 2026-08-14 · Product-source integration diagnosis and inactive fix

- Re-verified the target through `n8n-local`; active WA-01
  `xMlUjN9d6G1YGAuj` and active WA-04 `9nj2rDvOxQkRP0IO` were not changed.
- Confirmed the root cause of the live P001 miss: active WA-04 does not read
  the Products tab, the live cache has no `__products` row, and active WA-01
  does not parse or use a product snapshot. Existing Products logic was only
  in inactive Phase 3.
- Added a side-effect-free inactive read harness
  `6P4XzmzQNgRkcE9H`. Its runtime read returned P001 (`450 BDT`, stock `25`,
  active) and P002 (inactive), with no cache/provider/customer side effect.
  The harness was deactivated after the proof.
- Hardened inactive Products candidate `zmfxTteR1sTrjvvX` with a text-only
  normalization contract: Products-tab authority, active/stock/price/currency
  validation, duplicate/malformed fail-closed behavior, last-known-good
  preservation, and optional media URLs.
- Hardened inactive text-compatible WA-01 candidate `RF1x7PyBvOOYTB6Z` to
  parse `__products`, declare Products precedence over duplicate product facts,
  perform exact name/ID matching, protect matched price/stock output after AI,
  and hand off unknown/inactive product questions safely.
- Added `scripts/test-prompt1k-product-source.mjs`: 9/9 synthetic contract
  cases passed, including P001 name/ID, inactive P002, unknown product,
  injection resistance, stock, price propagation, and fail-closed malformed
  input.
- No active production promotion was performed. Product-source status is
  `NOT_YET_ACCEPTED` pending explicit production promotion approval and the
  authorized real Meta product matrix. PostgreSQL, Redis, queue mode, media,
  P0-11, Prompt 2, credentials, and Git push remain untouched.

## Prompt 1J — 2026-08-14 · True final current-text-pilot gate verification

- Re-verified `https://vibeacademy.cloud` through `n8n-local`; active WA-01
  `xMlUjN9d6G1YGAuj` and WA-04 `9nj2rDvOxQkRP0IO` still match the manifest,
  and all Phase-3/media candidates remain inactive.
- Confirmed the current WA-04 sync path is healthy. Latest inspected execution
  `6566389` read 54 Config rows, built 55 rows, upserted 55 rows, and
  synchronized three Knowledge rows without a credential error. The current
  businessInfo and Knowledge delivery policy now agree on the approved current
  values; the cache was observed synced at `2026-08-14T03:05:27.018+06:00`.
- Verified the temporary botName path with real runtime evidence: WA-04
  `6565603`–`6565876` plus `6566137` and latest `6566389` used `Mira-Test`; real Meta-shaped WA-01 `6565615`
  consumed it; SUB-1 `6565619` returned `ok=true`; callbacks `6565625`–`6565628`
  reached sent/delivered/read. The required post-test restore is still absent;
  the current cache remains `Mira-Test`, so TEST 1.7 is not PASS.
- Recorded one delivered/read real identity reply as service-window evidence,
  but did not upgrade the prior synthetic factual cases. The seven-case P0-06
  real matrix remains owner-test work. A separate current source conflict is
  also present for opening hours (`businessInfo` has Saturday–Thursday 10:00–20:00
  and Friday 15:00–20:00; `__knowledge` says every day 10:00–22:00), so the
  current text pilot remains **NOT_YET_ACCEPTED**.
- Kept PostgreSQL, Redis, queue mode, media, P0-11, and Prompt 2 out of scope.
  Git push: **NO**.

## Prompt 1I — 2026-08-13 · Final current-text-pilot gate verification

- Re-verified the approved `n8n-local` target, active WA-01/WA-04 IDs, inactive
  media candidates, rollback references, and manifest parity. The active text
  workflow version and production logic were unchanged.
- Confirmed the recovered Google Sheets path remains healthy. Latest WA-04
  execution `6564973` read 54 rows, built 55 rows, and upserted 55 rows; the
  cache contains the owner-provided non-placeholder business snapshot.
- TEST 1.7 remains `READY_FOR_OWNER_TEST`: current evidence still has no
  temporary botName value consumed by a runtime reply and no restore-chain
  execution proof.
- Ran owner-authorized signed synthetic grounding checks for English, Bangla,
  product/price, unknown, conflicting-policy, and prompt-injection cases.
  Internal workflow assertions were safe, but all corresponding final Meta
  callbacks were `131047` re-engagement failures, so no customer-visible PASS
  was claimed.
- Recorded that one cached Knowledge delivery row conflicts with the newer
  business snapshot. P0-06 remains open until the owner reconciles that row
  and the factual checks run in a real authorized service-window conversation.
- Kept PostgreSQL, Redis, queue mode, media, P0-11, and Prompt 2 out of scope.
  The isolated HMAC probe was returned inactive. Git push: **NO**.

## Prompt 1H — 2026-08-13 · Sheet recovery and business-grounding closure

- Verified through `n8n-local` that the existing Google Sheets credential is
  operational again. WA-04 execution `6563575` read 54 Config rows, built 55
  rows, upserted 55 rows, and completed Quick_Replies and Knowledge syncs with
  no credential-refresh error.
- Confirmed fresh `wa_config_cache` state: `botName=Mira`, non-placeholder
  business name/description, timezone, and three general/delivery/payment
  knowledge rows. The required reversible temporary-botName → reply → restore
  sequence was not present in the inspected execution history, so TEST-PLAN
  1.7 remains `READY_FOR_OWNER_TEST`.
- P0-06 remains `BLOCKED_OWNER`: product/service IDs, prices/currency,
  stock/freshness, delivery fee/area/timing, returns/refunds, warranty,
  service area, and handoff/escalation data remain missing or unproven. No
  business facts were invented and English/Bangla factual tests were not run
  against the incomplete source.
- Reclassified the existing dynamic `Debounce.amount` validator error as
  `ACCEPTED_KNOWN_VALIDATOR_LIMITATION_FOR_CURRENT_PILOT`; no buffer behavior
  was changed. PostgreSQL, Redis, queue mode, media, deferred P0 work, and Git
  push remain untouched.
- Current result: **CURRENT TEXT PILOT SCOPE = NOT YET ACCEPTED**.

## Prompt 1G final reconciliation — 2026-08-13 · Current text pilot remains open

- Re-read the approved local `n8n-local` target, active/inactive workflow IDs,
  WA-01 version, rollback references, and manifest parity. No unexpected
  workflow drift was found. A pre-existing whitespace-only change in
  `.codex/config.toml` was preserved and excluded from this remediation work.
- Verified that WA-04 scheduled executions `6562004`, `6561971`, `6561939`,
  `6561912`, and `6561885` are technically green but contain the existing
  Google Sheets credential refresh failure. Its error-continuation behavior
  prevents a fresh Sheet → cache upsert, so TEST-PLAN row 1.7 is
  `READY_FOR_OWNER_TEST`, not PASS.
- Re-read the live `wa_config_cache`: the `businessInfo` row remains the
  explicit unconfigured placeholder. P0-06 therefore remains `BLOCKED_OWNER`;
  no business fact was invented. The exact required owner fields are recorded
  in `tasks/evidence/PROMPT-1G-current-text-pilot-acceptance.md`.
- Preserved prior authorized PASS evidence for HMAC, dedupe, botOn/admin,
  error handling, burst/merge, AI/memory, structured output, opt-out/in,
  Bangla, spam, global cap, and SUB-1 failure. No new workflow, credential,
  Sheet, Data Table, webhook, media, PostgreSQL, Redis, queue-mode, P0-11, or
  Prompt-2 change was made in this reconciliation.
- Final classification remains **CURRENT TEXT PILOT SCOPE = NOT YET ACCEPTED**;
  **FULL PRODUCTION HARDENING = NOT COMPLETE / DEFERRED**. No Git push.

## Prompt 1G continuation — 2026-08-13 · Current-pilot test gates

- Completed the owner-authorized isolated error-handler test without breaking
  active production: temporary harness `1F4PliSUWox7oY99` reached WA-03
  execution `6560013`, wrote the redacted error record, completed the alert
  path, and was returned inactive.
- Completed the reversible global-cap test: the temporary cached cap allowed
  one send, blocked the next with the cap disposition, and the original cap
  and state were restored (`6559907`/`6559914`, SUB-1
  `6559910`/`6559917`).
- Recorded a natural isolated SUB-1 provider rejection as visible failure
  evidence (`6559850`/`6559857`, SUB-1 `6559854`/`6559861`); no customer
  message was delivered and no retry storm was observed.
- Kept the live business source, Sheet value-change sync, pre-existing
  Debounce validator error, media acceptance, and future transactional
  guarantees honestly open/deferred. No PostgreSQL, Redis, queue mode, media
  activation, P0-11 work, or Git push occurred.

## Prompt 1G — 2026-08-13 · Owner-approved current-pilot live reconciliation

- Applied the owner-approved raw-byte HMAC boundary to active text workflow
  `xMlUjN9d6G1YGAuj`: Webhook binary data now feeds Crypto HMAC directly;
  GET verification, the parser branch, and signature gate were preserved.
- Added the secret-free contract record
  `staging/prompt1g-active-text-contract.json` and re-read both active and
  draft graphs. The current version has 62 nodes, 43 connection keys, and 0
  invalid connections; the only strict error remains the pre-existing dynamic
  `Debounce.amount` type issue.
- Corrected the admin recovery gate so `#on` can clear a bot-off override while
  ordinary messages remain skipped during the override. The owner-authorized
  `#off` → skip → `#on` sequence passed and the override was restored.
- Recorded live authorized test-number evidence for dedupe, burst,
  mid-merge, AI/memory, structured output, admin controls, opt-out/in, spam,
  cache-driven quick reply, and corrected Meta-shaped Bangla quick reply.
- Kept P0-06 blocked on the still-unconfigured business source; kept P0-02,
  P0-03, durable P0-05/P0-08, and P0-10 future transactional risks deferred;
  kept P0-07 media inactive; accepted P0-09 technical minimization with its
  known instance-retention limitation.
- Error-handler fault injection, reversible global-cap proof, and natural
  SUB-1 failure evidence are now recorded as pilot PASS. Prompt 1 remains not
  yet accepted because the business source, Sheet value-change sync, and
  pre-existing validator issue remain open; P0-11 was not started and no Git
  push occurred.

## Prompt 1F — 2026-08-13 · Current supervised-pilot scope reconciliation (not full hardening)

- Recorded the owner decision that the current release is a
  **supervised small-business text pilot** using Google Sheets and the
  existing n8n Data Tables for lightweight configuration/state.
- Intentionally deferred PostgreSQL, Redis, queue mode, and any new external
  transactional data plane. The existing Prompt-1B **34/34** PostgreSQL
  staging result remains preserved future evidence only; no PostgreSQL
  infrastructure was created or used in this reconciliation.
- Reclassified the transactional/high-concurrency portions of P0-02, P0-03,
  P0-05, P0-08, and P0-10 as explicit
  `DEFERRED_FUTURE_ACCEPTED_RISK` dispositions without falsely changing their
  evidence/status labels to `CLOSED`.
- Kept P0-01 raw-byte HMAC as `READY_FOR_APPROVAL`; active WA-01 remains
  unchanged. Kept P0-04 on the documented manual/admin fallback because
  automatic owner echo is not proven. Kept P0-06 owner-data gated and P0-09
  owner/legal/effective-retention gated.
- Kept all Phase-3 media workflows inactive and classified real media as a
  deferred owner feature; preserved 62/62 offline evidence and strict
  candidate validation evidence.
- Added current-pilot owner test dispositions for the missing Phase-1/Phase-2
  rows. No real customer message, production setting, credential, webhook,
  activation, or publish operation was performed. Prompt 1 remains not yet
  accepted and P0-11 was not started.

## Prompt 1D — 2026-08-13 · Isolated HMAC runtime and inactive candidate validation (not cut over)

- Re-verified the approved local `n8n-local` route, target identity, manifest
  parity, active production IDs, inactive candidates, and draft/published
  pointers. No unexpected production drift was found.
- Added two inactive, no-provider HMAC test workflows using the existing
  logical credential reference only: a raw-byte probe and a signature gate.
  Synthetic HTTP evidence passed **11/11**: eight valid Unicode/byte fixtures
  returned 200; missing, wrong, and one-byte-mutated signatures returned 401.
  Both test workflows were immediately returned to inactive state and no n8n
  execution IDs were fabricated.
- Corrected the strict validation error on inactive Phase-3 gateway candidate
  `c4ln9FOjjUP30MsP` by setting its staging `Debounce.amount` to numeric `8`.
  The candidate now validates with 0 errors, 30 warnings, and 0 invalid
  connections. This is not a production debounce policy decision.
- Confirmed that no dedicated approved project PostgreSQL staging target is
  available. The exact `PROMPT1_ACTION_REQUIRED_POSTGRES` contract is recorded
  in `tasks/evidence/PROMPT-1D-live-closure.md`; Prompt-1 data-plane gates
  remain staging-only.
- No active workflow, production webhook, credential, Meta setting, customer
  message, or production behavior changed. Prompt 1 remains open and P0-11 was
  not started.

## Prompt 1C — 2026-08-13 · Live/owner gate reconciliation (not cut over)

- Re-read the approved local `n8n-local` health, workflow inventory, active and
  inactive workflow metadata, Data Table schemas, and manifest. All tracked
  workflow IDs, active states, node counts, timestamps, and version pointers
  matched; no unexpected drift was observed.
- Confirmed that credential/database reads remain restricted by the target API
  with HTTP 403 and that no approved project PostgreSQL endpoint is available.
  Unrelated local PostgreSQL containers were not used.
- Re-ran the safe Prompt-1 proof set: 34/34 transactional staging cases,
  12/12 HMAC fixtures, 7/7 owner-state contract cases, 10/10 policy cases,
  8/8 grounding cases, 62/62 media offline cases, and the secret/PII artifact
  scan.
- Recorded Prompt 1C as a live/owner gate checkpoint. No workflow, credential,
  Data Table, webhook, Meta setting, customer message, or production behavior
  changed. Prompt 1 remains open and P0-11 was not started.

## Prompt 1B — 2026-08-13 · Isolated transactional staging proof (not cut over)

- Added a namespace-scoped PostgreSQL staging contract for the shared Prompt-1
  inbox/outbox/policy/error/backpressure dependency. It is not an n8n internal
  database migration and does not modify the live instance.
- Added deterministic inbox claims with scoped unique event keys, leases,
  bounded retry/dead-letter states, minimized payload references, and
  correlation IDs.
- Added deterministic outbound intents with idempotency, per-customer order,
  atomic cap reservation, policy/human vetoes, provider `wamid` reconciliation,
  ambiguous-send handling, and typed failure dispositions.
- Added bounded optional logging and last-known-good configuration primitives so
  Sheets remains a human control panel rather than a transaction boundary.
- Disposable local PostgreSQL runtime proof passed **34/34** synthetic cases,
  including duplicate/concurrency/restart/retry/policy/cap/backpressure cases.
- No remote n8n workflow, credential, webhook, Google Sheet, Meta endpoint,
  production database, or customer recipient was changed or contacted. The
  remote n8n API does not expose credential/database reads and no authorized
  project PostgreSQL endpoint was available, so live integration gates remain
  open.

## v1.2.0-phase3 — 2026-07-31 · Inactive media candidate (not cut over)

- Gate 0 passed against the live vibeacademy instance. Google Sheets was proven by WA-04
  execution 6015739; the guarded Phase-3 WA-04 copy passed execution 6018799.
- Fresh immutable live baseline saved under `live-baseline-2026-07-31T17-20-33Z/`.
- Created inactive SUB-2 (live ID `6Ge4MJ3DgB9xKEYo`): immediate Meta media download,
  JPEG/PNG and OGG/Opus/MP3 inspection, size checks, selective retry, configurable OpenAI
  transcription/vision, normalized JSON-only output, and privacy-safe execution settings.
  Live structural validation: 0 errors and 0 warnings.
- Created inactive WA-04 Products candidate (live ID `zmfxTteR1sTrjvvX`): guarded Products
  read, fail-closed validation, versioned `__products` cache, and intentional-empty sentinel.
- Created the 90-node inactive WA-01 Phase-3 candidate locally: versioned buffer envelopes,
  ordered burst reconstruction, SUB-2 integration, status upsert, deterministic unsupported
  handling, Agent `product_ids` followed by an exact cache allowlist, trusted product image
  validation/upload, and serial SUB-1 sending with at least seven seconds.
- Offline suite: 28/28 PASS. It found and closed one media-context variable defect before
  deployment. No production workflow was edited.
- Blocked honestly: the n8n-mcp daily quota was exhausted during per-node validation; no reset
  tool is exposed. A real Gemini credential is absent, and live WhatsApp media/regression tests
  have not run. Cutover did not occur.
- 2026-08-01 checkpoint: the owner created and connection-tested `Google Gemini Phase 3` in
  n8n. A separate 65-node SUB-2 Gemini candidate now uses the native binary audio/image
  operations, transient-only fallback, one bounded retry, strict model allowlists, observable-
  facts-only vision prompting, and binary-stripping normalized returns. Offline coverage is now
  54/54 PASS. The live SUB-2 remains the prior 36-node export because a new read-only MCP call
  returned `Daily quota exceeded` (about five hours to reset); no OAuth reconnect was attempted,
  no live workflow changed, no model runtime result was invented, and cutover still did not occur.
- 2026-08-01 continuation after the owner reset MCP quota: Gate 0 was re-proven with real
  read-only calls. WA-04 production execution `6021130` read Config (54 rows), Quick Replies,
  and Knowledge successfully. The inactive Products candidate execution `6021235` read two
  inactive sample rows and correctly emitted no `__products` write, proving the non-erasure
  guard. `businessInfo` remains the shipped placeholder and no usable Products are configured.
- Deployed the 65-node Gemini-enabled SUB-2 to live ID `6Ge4MJ3DgB9xKEYo` and created the
  90-node inactive WA-01 Phase-3 workflow at `c4ln9FOjjUP30MsP`. Both validate with zero
  errors/warnings; production WA-01 `xMlUjN9d6G1YGAuj` remained active and unchanged.
- Official current model verification changed primary STT from `gpt-4o-transcribe` to
  `gpt-transcribe`. Vision remains the documented cost-sensitive `gpt-5.6-luna`; fallback is
  `gemini-3.6-flash`. Gemini vision uses a 4096 output-token ceiling because live 300/700-token
  calls ended at `MAX_TOKENS`; 4096 finished with `STOP`.
- Isolated live harness `GRGbbZQ8BNJbZqgt` proved: Gemini image acceptance; Gemini OGG/Opus
  transcription; Meta media upload → temporary URL → immediate binary download → OpenAI
  `gpt-5.6-luna` vision; and the same full Meta path → `gpt-transcribe` for OGG/Opus. Synthetic
  audio transcribed exactly: “This is a production WhatsApp media intelligence test.” No
  customer media was used and no WhatsApp message was sent. Both harness and SUB-2 were restored
  inactive. After the next MCP reset, the exact evidence was recovered: OpenAI audio harness
  `6022041` / SUB-2 `6022043`, OpenAI image harness `6022030` / SUB-2 `6022033`, Gemini audio
  `6022021`, and Gemini image `6022360` (`finishReason=STOP`). SUB-2, Phase-3 WA-01, and the
  harness revalidated with zero errors/warnings; WA-04 revalidated with zero errors and two
  intentional `executeOnce` advisories. All four exact live drafts were re-exported locally and
  confirmed inactive. Production cutover still did not occur.
- The first forced-fallback review found a real defect: three retry/Gemini reattach Code nodes
  read `actual_mime` from the original SUB-2 input instead of the byte-validation result. That
  could relabel OGG/Opus as MP3 or pass an undefined MIME on a retry. The shared generator and
  all three live inactive nodes now copy `actual_mime`, codec, and size from
  `🔍 Validate MIME Size Codec`; offline tests explicitly keep MIME absent from the original
  input so this regression cannot hide again.
- Controlled credential-free HTTP 503 injections proved both fallback transitions. STT harness
  `6038198` returned the exact synthetic transcript from Gemini (`gemini-3.6-flash`, child ref
  `6038202`). Vision harness `6038404` returned observable-facts-only Gemini output (child ref
  `6038407`). The real OpenAI endpoints/credential references were restored, SUB-2 and the
  harness were deactivated in dependency order, revalidated with zero errors/warnings, and
  re-exported exactly. No credential was sent to the fault endpoint.
- Fresh production regression evidence confirmed Phase 3 work did not break the pre-existing
  text path. Customer `Hi` produced one Quick Reply in WA-01 execution `6038991`; the verified
  signature lane ran, `quick_hit=true`, no Agent node executed, SUB-1 returned `ok=true` in
  child execution `6038998`, and the customer supplied a screenshot of the delivered greeting.
  Signed callbacks then parsed as `sent` (`6039002`), `read` (`6039003`), and `delivered`
  (`6039006`). This proves the normal text regression only; it does not close the remaining
  Bangla, AI, burst, memory, opt-out, handoff, or Phase-3 media tests.

## v1.1.1 — 2026-07-28 · Full-audit fix round (9 defects closed on the live instance)

Post-audit (3 agents + live MCP). Exports: `v1.1.1/` — **the new recovery source**.

- **WA-04 cache-erasure guards**: all three transform nodes (`🧰 Build Config Rows`,
  `🧰 Pack Quick Replies`, `🧰 Pack Knowledge`) now emit nothing when the Sheets read
  failed/was empty — a dead Google credential can no longer wipe `__quick_replies` /
  `__knowledge` or fake the `__synced_at` heartbeat (it did exactly that 07-26→07-28).
- **Signature Gate hardened (fail-closed)**: `unverified` (no signature header) now → **401**.
  Previously unsigned POSTs entered full processing and could forge admin `#` commands.
  Meta always signs; the bot kill switch is `botOn=false` in the sheet, NOT the credential.
- **`✔️ Mark Merged` filter fixed**: the `lte` condition was missing `keyName: "id"` — the
  "only mark ids ≤ merged max" guarantee is now actually enforced (mid-merge messages keep
  their own reply).
- **`🧾 Extract & Clean` multi-item**: now emits one reply per input item; a webhook batch
  carrying several customers no longer drops every reply but the first.
- **Spam filter implemented** (was promised, absent): conservative heuristics in
  `🚻 Gatekeeper` (len>1500 / 25+ repeated chars / >5 URLs) → route `spam` → silent skip.
  Gated by `spamFilterOn`.
- **`#status` is now a real report**: effective botOn, businessInfo configured?, quick-reply
  + FAQ counts, model, buffer, caps, toggles.
- **`globalDailySendCap` enforced**: SUB-1 gained input `global_daily_cap` + a
  `🌐 Update Global Count` side node (wa_state row `__global__`); passed by `📨 Send Quick`
  and `📨 Send AI Reply` (policy texts/admin replies deliberately exempt). SUB-1 = 15 nodes.
- **SUB-1 send retry gap 5s → 7s** — now actually clears the 1-msg/6s pair limit (131056).
- Docs corrected across the folder; superseded files banner-marked.
- **Incident during this round (caught by the post-edit connection check):** a
  `rewireConnection` op silently dropped the Signature Gate's *verified* lane wire; restored
  within ~2 min, zero traffic during the window. `rewireConnection` matches by target node —
  when two outputs point at the same target, verify `connections` after every rewire.

Known open (not code): Google Sheets credential must be reconnected by the owner (OAuth
revoked 07-26 — currently blocks config sync + logging); `businessInfo` still placeholder;
`verifyToken` rotation mandatory (value is in git history); full TEST-PLAN run pending.

## v1.1.0-hotfix — 2026-07-25 · The `$env` outage + first live traffic

- **Root cause**: n8n 2.0 flipped `N8N_BLOCK_ENV_ACCESS_IN_NODE` to default `true` → the two
  `$env.WA_APP_SECRET` reads in `🛂 Signature Gate` threw `access to env vars denied` on
  every POST; the workflow died before the 200 ACK. 3 days of total message loss.
  Full record: `tasks/lessons-2026-07-25-signature-gate-incident.md`.
- Fixes applied to the instance: Signature Gate rewritten credential-only (HMAC proven
  byte-identical against real Meta traffic); `🔐 HMAC` fail-soft; `errorWorkflow=WA-03`
  attached to WA-01 + WA-04 (was unset — 7 crashes, 0 alerts); dedupe insert moved to a side
  branch (`🆕 Record wamid` was replacing the message item — everything downstream saw the
  dedupe row); `columns.schema` populated on all 3 Sheets logging nodes (empty schema =
  runtime failure, nothing ever written); `🗂️ Touch State` re-sourced from `⚡ Quick Match`
  (was writing `wa_id: null` from failed upstream items); WA-04 `executeOnce` on
  Quick_Replies/Knowledge reads (were running ~55×/min; executions had grown to 3 min on a
  60s cron).
- **2026-07-26: owner completed token rotation (System User) — first 2 messages ever
  delivered** (after one code-100 asset-permission error).

## v1.1.0 — 2026-07-22 · Phase 2 (core engine) — built & validated, awaiting live test

- **SUB-1 · "WA: Send message (paced)"** (`UauPWBGKfCHRD2SH`, 14 nodes): the single door for
  ALL outbound — typed contract (to/kind/text/media/read_wamid/delay/daily_cap), per-customer
  daily-cap enforcement (wa_state counters), read+typing, human delay, 7s-retry send (clears
  the 1-msg/6s pair limit), failed sends logged to wa_errors, returns {ok, message_id, error, to}.
- **WA-01 rebuilt to v1.1.0 "Gateway + Brain"** (62 nodes, 86-op atomic update):
  - Pre-AI gates: opt-out/opt-in keywords (policy, before AI), admin `#` commands
    (#off/#on via cache override, #pause/#resume per customer, #status), per-customer
    ai_enabled + pause with config-veto, blocked-customer suppression.
  - **Debounce buffer**: wa_buffer insert → Wait(bufferSeconds) → drain → max-row-id winner
    election (losers exit silently) → merge into ONE reply; Mark-Merged only marks ids ≤ merged
    max so mid-merge arrivals keep their own reply.
  - **Token-free quick replies** from the sheet ({businessName}/{botName} substitution,
    exact/contains matching, normalized text).
  - **AI brain**: sheet-driven system prompt (grounding + banned phrases + bn/hi guard +
    4 few-shot language-mirroring pairs + placeholder self-defense + positive assertions),
    gpt-5.4-mini via cfg, ONE memory keyed by wa_id, structured output (manual JSON schema +
    autoFix with gpt-5.4-nano fixer), markdown stripped (WhatsApp renders none), maxReplyChars cap.
  - Handoff: needs_human/low-confidence/keyword → flag (pause 0 by default per lessons) +
    WhatsApp admin alert (if adminWaId set). Leads → Leads tab. Conversations → Conversations_Log
    (tier=FALLBACK rows = the P1 "agent produced nothing" alarm counter).
  - Config+Parse upgraded: sheetId + optInConfirmText keys, __quick_replies/__knowledge blobs
    parsed into cfg, admin __botOnOverride beats the sheet until cleared.
- Validation: WA-01 0 errors/0 warnings (109 expressions checked); SUB-1 0/0. Connections
  hand-audited: 11 multi-output nodes complete, 4 ai_* sub-node wires confirmed.
- Config.csv: added `sheetId`, `optInConfirmText`.
- Open: v1.1.0 repo JSON exports pending (instance version history covers recovery meanwhile);
  live Part-H test still blocked on the owner's manual setup (Phase 1 operational steps).

## v1.0.0 — 2026-07-22 · Phase 0 + Phase 1 (foundation)

### Phase 0 — research & architecture
- 6 local agents read the entire reference library (26 files, verbatim configs extracted);
  6 web agents verified everything against live official sources same-day.
- Confirmed: Graph API v25.0, n8n 2.31.5, native WhatsApp node gaps (no interactive/
  typing/read), per-message pricing (service replies free), pair rate limit 1/6s,
  Meta 36h webhook retries, `smb_message_echoes` coexistence-only, Jan-15-2026 AI terms
  (purpose-specific business AI allowed), gpt-4o-mini shutdown 2026-10-23.
- Full record: `PHASE-0-RESEARCH-2026-07-22.md`. Architecture: `ARCHITECTURE.md`.

### Phase 1 — deployed to vibeacademy-cloud (all INACTIVE, awaiting owner setup)
- **WA-01 Gateway** (`xMlUjN9d6G1YGAuj`): GET verification (sheet-driven token),
  raw-body HMAC-SHA256 signature gate with setup-grace lane, ack-first 200, batched-event
  parser (all entries × changes), event router (message/status/owner-echo/account),
  wamid dedupe, sheet master switch, read+typing call, Phase-1 test reply, state touch.
- **WA-04 Config Sync** (`9nj2rDvOxQkRP0IO`): Sheet Config/Quick_Replies/Knowledge →
  `wa_config_cache` every minute; blank=default; strings cached, consumers coerce types.
- **WA-03 Error Handler** (`Mpjm0J2RnXZV1azn`): Error Trigger → `wa_errors` log +
  best-effort WhatsApp admin alert. Registered as errorWorkflow on WA-01/WA-04/WA-05.
- **WA-05 Maintenance** (`SFTYrhPr2xQKvFuf`): hourly cleanup — dedupe 48h, buffer 1h,
  errors 30d (Data Tables have no TTL).
- **Data Tables created**: wa_config_cache, wa_dedupe, wa_buffer, wa_state, wa_errors.
- **Google Sheet template**: 11 tabs as CSVs + import README (`v1.0.0/sheets-template/`).
- **Docs**: SETUP-GUIDE.md (from-zero, verified July-2026 Meta console flow),
  DEPLOYMENT.md, TEST-PLAN.md, README.md (phase tracker), this changelog.
- Validation: all 4 workflows `validate_workflow` 0 errors / 0 warnings; connections
  audited by hand (all multi-output arrays complete).
- Fixes during build: dataTable `matchType` must be `allConditions` (validator caught
  `allFilters` on 7 nodes); WA-05 node names cleaned of accidental `&gt;` HTML entities.

### Known open items
- Owner manual steps pending (SETUP-GUIDE Parts A–H) — nothing has run live yet.
- WA-04 sheet ID placeholders; `WhatsApp Token` credential not yet created; `WA_APP_SECRET` unset.
- Separate task outside this project: migrate the live Messenger workflow off gpt-4o-mini
  before 2026-10-23; rotate the leaked Page token in `69 Facebook Prod Access.json`.

## 2026-08-17 — Prompt-4 P4-REPAIR-D systemic context candidate

Candidate-only repair added explicit current-turn context restoration after
lease/state replacement rows, hardened the buffer/Winner/Merge and RF1→V2
contracts, and verified fail-closed behavior for malformed context. The real
inactive n8n replacement harness returned `context_survived=true` for the
valid case and rejected five invalid cases; `175/175`, `28/28`, and `20/20`
candidate suites passed. Frozen inactive drafts are RF1
`b1b76232-b910-49d5-b057-b4522fba53dc`, V2
`792caef6-f3a9-4391-9442-634a3f13895e`, and canary
`652d1333-d595-4f32-83b9-09ec259f1c35`. Production was not changed; fresh
P4-ACT-001 approval is required.

The final candidate proof additionally crossed real lease/state/handoff
`upsert`, buffer, Winner, and handoff reload boundaries in a disposable
12-node n8n harness. The positive path preserved the complete envelope and
four malformed paths failed closed; all temporary runtime artifacts were
removed.

## 2026-08-17 — Prompt-4 acceptance failure and inactive repair

Rolled back the protected Prompt-4 candidate after RF1 rejected a valid
WAMID-derived trace at `🏁 Winner + Merge` and the global WA-03 error route
sent internal telemetry to the colliding approved test identity. The repair is
candidate-only: bounded WAMID padding is accepted consistently across RF1/V2,
RF1/V2 are bound to the hardened inactive WA-03 candidate, and global
WhatsApp alerts fail closed without an explicitly verified separate operator
destination. New exact inactive drafts and sanitized evidence are recorded in
`tasks/evidence/PROMPT-4-LIVE-ACCEPTANCE-FAILURE-2026-08-17.md`.

Production remains on the accepted baseline; Prompt-4 acceptance is not
complete and a fresh exact P4-ACT-001 approval is required.

## Prompt 4 — 2026-08-17 · P4-REPAIR-E systemic contract freeze

The inactive Prompt-4 candidate family was repaired to decouple the
application-controlled internal `trace_id` from Meta/provider message IDs.
New turns generate the canonical `trc_...` trace once; `inbound_message_id`,
`provider_message_id`, `status_message_id`, and `wamid` remain exact opaque
external correlation values. WA-03 now consumes typed error envelopes rather
than inferring classes from workflow names, and customer, handoff-operator,
and system-operational surfaces have separate collision-safe routing.

The exact inactive drafts are RF1 `ec2f484e-0b69-4328-b23b-9219d436d159`, V2
`a8109ab2-9693-41b7-a5e0-a537f25b2091`, WA-03
`9b031685-784e-4af4-ade9-a96a41743513`, and canary
`a56fb1fe-84bf-4635-9bcc-7b8fc967aaea`. Local suites pass `176/176`,
`31/31`, `21/21`, and `28/28`; the inactive canary and disposable real
n8n Data Table replacement/error harness passed their synthetic checks and
were cleaned up. Production remains on the rollback baseline and no
provider/customer acceptance is claimed. Fresh exact P4-ACT-001 approval is
required before promotion. P1-21 was not started. Push performed: **NO**.

## Prompt 4 — final P4-REPAIR-E candidate closure (2026-08-17)

Final inactive candidate versions are RF1
`abfbc908-3970-4802-87ee-6225b5e7d59d`, V2
`12c9511d-e8eb-46d2-974b-cf269b190ff7`, WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary
`efcb7de2-f295-449c-9a73-bd59fae1d87f`. The repair uses one
application-controlled internal trace contract, preserves provider IDs as
opaque external values, routes typed errors without workflow-name inference,
and suppresses operator WhatsApp alerts when the destination is unverified or
collides with the customer. Controls pass `176/176`, stabilization `31/31`,
context `21/21`, and systemic contract `31/31`. Production remains on the
rollback baseline; no acceptance window is open and no push was performed.

## Prompt 4 — final inactive repair freeze and new approval gate (2026-08-20)

The current inactive family was independently re-read through n8n-local. RF1 is
`adddd2aa-df38-4c61-9239-1cd0a9350cfc`, V2 is
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`, WA-03 is
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and the inactive canary is
`fe742cf3-460b-419a-9bb6-0d5b6e007047`, bound to those exact versions. SUB-2 remains inactive at
`4039e693-e3ee-434e-a840-6294eb139461`.

The inactive repair adds exact opaque-provider-ID reconstruction, validated
context-status propagation across RF1-to-V2 boundaries, provider error-aware
acceptance, unknown-product protection, and corrected provider-ID
control-character validation. Offline suites pass `176/176`,
`31/31`, `21/21`, `4/4`, `31/31`, and Aug-20 regressions `21/21`; n8n-local
validation is zero errors/warnings. Production was not changed and no candidate
execution/provider/customer acceptance exists. The previous exact approval is
invalidated; `P4_ACT_001=READY_FOR_USER_NEW_EXACT_VERSION_APPROVAL`.

## 2026-08-20 — Live acceptance failure and targeted repair freeze

The final customer matrix was stopped after mandatory failures on the active
rollback baseline: current-turn English/Banglish language fidelity was not
deterministic, and the runtime operator destination collided with the customer
recipient, exposing an internal handoff alert. The inbound gateway, sender,
provider acceptance, and status callbacks were present; this was not a
transport outage. The repaired candidate was not used for the failed matrix.

The existing inactive family was repaired only for the proven surfaces:
current-turn language precedence, deterministic identity/policy/unknown-product
and handoff customer responses, collision-checked operator routing, and
customer/operator telemetry separation. Final inactive versions are RF1
`93e9e2dd-52f5-4153-9990-5c6ea29a13a2`, V2
`5f2080d4-efe4-4c58-8eab-252c0aae1c48`, WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary
`8b132283-9cce-4811-aabf-e67662c61e47`.

Focused regressions pass `25/25`; the full current suites pass
`176/176`, `31/31`, `21/21`, `4/4`, and `31/31`; candidate validation is
zero errors/warnings; and the synthetic canary passed with no provider,
customer-state, cap, or handoff side effect. Production remains on the exact
rollback family, canary/media are inactive, proactive messaging is disabled,
and no third acceptance loop or Git push was performed.

## 2026-08-21 — V2 operator envelope repair reached live acceptance but rolled back on state residue

Applied one inactive-only V2 `Prepare Send` propagation fix so the existing
verified operator envelope survives the counter read. Focused handoff
regression `28/28`, protected suites, validation, and the version-bound canary
passed with no side effects.

The single bounded live attempt was rolled back at A1 (`Who are you?`) because
run-owned queued handoff pause state without a human claim caused the repaired
route to fail closed as active ownership, producing no customer response and
no provider submission. The run-owned state residue was reconciled. No
language/product changes, additional candidate, or Git push occurred.

## 2026-08-21 — Inactive RF1 stale queued-handoff ownership repair

The A1 failure was localized to stale ownership evaluation: an expired queued
handoff retained `pause_reason=handoff`, and RF1 re-emitted that raw state as
`handoff_active` even though the final ownership veto was false and no human
claim existed. The inactive RF1 candidate now emits the existing ownership
veto only for an active pause/claim and ignores expired queued notification
residue. The semantic extraction boundary applies the same active-pause rule.

New inactive RF1 draft: `e403261e-6758-4a25-9cdd-0ece4496d363`. V2
`9316351a-e4d4-45e3-a3bd-243499f5d8e0`, WA-03
`09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary
`5c9cefc1-fd0b-4d44-b62c-f18ed47cde34` remain inactive; the canary was only
rebound to the new RF1 version. Focused handoff tests pass `30/30`, protected
suites remain green, and RF1/canary validation has zero errors and warnings.
No production/customer/provider acceptance was run; production remains on the
verified rollback baseline. Push performed: **NO**.
