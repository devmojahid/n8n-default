# Prompt-4 Codex Recovery and Closure Run Ledger — 2026-08-20

RUN_ID: P4-CODEX-RECOVERY-2026-08-20T075424Z
CURRENT_PHASE: INACTIVE_REPAIR_FREEZE_NEW_APPROVAL_GATE
CURRENT_OBJECTIVE: Freeze and reconcile the final inactive Prompt-4 repair; do not promote until one new exact owner approval and the distinct non-operator identity gate pass.
TARGET_INSTANCE: https://vibeacademy.cloud (n8n-local; server version not exposed by current management route)
GIT_BRANCH: main
PRODUCTION_BASELINE: WA-01=xMlUjN9d6G1YGAuj@f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e; SUB-1=UauPWBGKfCHRD2SH@60c0bc9d-5e08-444a-b102-1b05abf6f185; WA-03=Mpjm0J2RnXZV1azn@68bc2079-0702-493c-95c4-476961998fa6; WA-04=9nj2rDvOxQkRP0IO@7c69bebf-0748-4cd8-8529-122c3eba9c7e; WA-05=SFTYrhPr2xQKvFuf@18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0; async=GUK5cNasnlD1OUpS@1ff4350a-a9c4-4745-a911-12032f368089 (active despite INACTIVE name)
CURRENT_ACTIVE_VERSIONS: WA-01=f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e; SUB-1=60c0bc9d-5e08-444a-b102-1b05abf6f185; WA-03=68bc2079-0702-493c-95c4-476961998fa6; WA-04=7c69bebf-0748-4cd8-8529-122c3eba9c7e; WA-05=18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0; async=1ff4350a-a9c4-4745-a911-12032f368089
CURRENT_CANDIDATES: RF1 current=3b549fa3-5003-41d8-ab33-ea8cf3122edb, history latest id=858/revision=56, inactive; V2 current=0eacfedb-9a74-475c-b4af-d8eb392c77fb, history latest id=862/revision=45, inactive; WA-03 candidate=09153e30-73fc-4e6f-8caf-a8858b084bad inactive; canary current=b84bfe9d-44f8-4fd6-b115-97a10d5439d9, history latest id=863/revision=63, inactive, bound to RF1=3b549fa3-5003-41d8-ab33-ea8cf3122edb, V2=0eacfedb-9a74-475c-b4af-d8eb392c77fb, WA-03=09153e30-73fc-4e6f-8caf-a8858b084bad; approved older IDs are superseded for this run. SUB-2=4039e693-e3ee-434e-a840-6294eb139461 inactive. Provider context table=wa_provider_context_p4/XrndhSPHLnpj98EJ with 0 rows.
CURRENT_BLOCKER: Functional inactive candidate content changed after the owner-approved family, so P4-ACT-001 is invalidated and a new exact approval is required. Aug-20 signed inbound transport is alive but every observed sender matched the configured admin/operator identity; no distinct non-operator customer identity, acceptance window, candidate execution, provider proof, or customer proof is available.

## Task table

| TASK_ID | DESCRIPTION | STATUS | DEPENDENCIES | EVIDENCE_LEVEL | WORKFLOW/VERSION | EXECUTION_IDS | TEST_RESULT | COMMIT | NEXT_ACTION |
|---|---|---|---|---|---|---|---|---|---|
| W1-A | Repository, continuity, Git, and OpenCode-era audit | PASS | None | E0_STATIC | Repository | None | Read-only report returned by Bernoulli | None | Preserve version/documentation discrepancies |
| W1-B | Fresh n8n-local health, inventory, workflow/version, and execution audit | PASS | n8n-local health | E0_STATIC/E3_PRODUCTION_RUNTIME/E4_PROVIDER_CORRELATED | Live instance | 6908793, 6908818, 6908833, 6908864, 6908884, 6908903, 6908927, 6908950, 6908973; SUB-1 6908800, 6908824, 6908842, 6908873, 6908892, 6908910, 6908932, 6908956, 6908981, 6908849, 6908940, 6908985 | 21 workflows; 8 active; Aug-20 transport alive; provider sent/read observed; all observed inbound identities are admin/operator | Classify baseline regressions and keep customer acceptance blocked until distinct identity |
| W1-C | Lessons, installed skills, official docs, and vendor-behavior audit | PASS | None | E0_STATIC | n8n/Meta/WhatsApp | None | Official n8n docs plus Meta-maintained references; Context7 quota blocked | None | Use current runtime as authority where docs/research conflict |
| P0 | Restore or verify current customer service | PASS | W1-A/W1-B | E0_STATIC/E3_PRODUCTION_RUNTIME/E4_PROVIDER_CORRELATED | WA-01/SUB-1/WA-03 | Aug-20 WA-01/SUB-1/status IDs recorded in sanitized evidence | LIVE_BASELINE_TRANSPORT=ALIVE; LIVE_BASELINE_BEHAVIOR=FAILING_PROMPT4_REGRESSIONS; baseline remains on verified rollback family; no restoration required | Keep baseline unchanged; do not use operator identity for acceptance |
| P4-AUDIT | Prompt-4 systemic forensic review | PASS | P0 read-only reconciliation | E0_STATIC/E1_OFFLINE_FIXTURE/E2_INACTIVE_RUNTIME | P1-11..P1-20 | None | Wave 2 reports; 176+31+21+4+31 offline passes; current candidates validate clean; mandatory version/canary/identity/runtime blockers remain | None | Hold for owner gate; no further functional edits |
| P4-REPAIR | Minimal inactive candidate correction and final inactive freeze | PASS | P4-AUDIT | E0_STATIC/E1_OFFLINE_FIXTURE | RF1 `3b549fa3…` / V2 `0eacfedb…` / canary `b84bfe9d…` | None | Provider-context mapping, opaque provider-ID validation, RF1 status reconciliation, product-question safety classification, and canary rebinding read back inactive; all candidate validations have zero errors/warnings; no candidate execution | None | Obtain one new exact approval; make no further functional edits under that approval |
| P4-ACCEPT | Protected acceptance attempt | BLOCKED_EXTERNAL | New exact approval, distinct identity, window, rollback, canary | E0_STATIC/E1_OFFLINE_FIXTURE/E3_PRODUCTION_RUNTIME/E4_PROVIDER_CORRELATED | Final inactive family; all candidates inactive | Aug-20 baseline IDs only; no candidate execution | Previous approval invalidated by functional changes; identity collision remains; no durable window or acceptance evidence | One secure non-operator identity plus new exact version approval; then rerun preflight once |
| FINAL | Final reconciliation and durable closure | IN_PROGRESS | All applicable gates | E0_STATIC/E1_OFFLINE_FIXTURE | Live + repository | None | Durable overlays, evidence, docs, and Git checks updated; acceptance not complete | None | Report exact owner blockers and stop |

## OPEN_HUMAN_ACTIONS

- `HUMAN_ACTION_REQUIRED_NON_OPERATOR_TEST_IDENTITY`: supply a distinct customer test WhatsApp identity through the approved secure environment mechanism; never place the raw number in Git, Markdown, logs, screenshots, or chat.
- `P4-ACT-001_NEW_EXACT_VERSION_APPROVAL`: approve the final inactive family exactly as currently read back: RF1 `3b549fa3-5003-41d8-ab33-ea8cf3122edb` (history 858/revision 56), V2 `0eacfedb-9a74-475c-b4af-d8eb392c77fb` (history 862/revision 45), WA-03 `09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary `b84bfe9d-44f8-4fd6-b115-97a10d5439d9` (history 863/revision 63) bound to those exact versions; keep SUB-2 inactive.
- Persist one exact 30-minute acceptance window before any protected promotion.

## ROLLBACK_STATE

Current live active versions exactly match the historically expected rollback family for WA-01, SUB-1, WA-03, WA-04, WA-05, and async support. This proves baseline identity/readback, not a completed rollback exercise. No restoration was performed.

## LAST_VERIFIED_AT

2026-08-20T10:26:31Z — Final inactive repair family re-read after the V2 control-character correction and canary rebind. Production remains unchanged; all candidates remain inactive; validation and offline suites pass; no candidate execution, acceptance window, promotion, provider/customer test, or P1-21 action occurred.

## LAST_COMMIT

313caf2 docs(test): freeze prompt4 inactive approval gate

## PUSH_PERFORMED

NO

## Checkpoints

- 2026-08-20T07:54:24Z: Fresh Codex recovery started. No n8n workflow or provider/customer state changed.
- 2026-08-20T08:16:38Z: Wave 1 synthesized. Live baseline matches rollback IDs; all Prompt-4 candidates remain inactive. No recent inbound/provider executions. RF1 current draft is repaired, but history id 854 snapshot remains pre-repair and carries the older immutable version id; promotion authorization is not assumed.
- 2026-08-20T08:28:52Z: Wave 2 synthesized and one inactive-only canary binding correction applied. Canary now uses RF1 draft `356f315b…`; new canary version `0c9fdf96…`/history `855` validates with 0 issues. This functional candidate-family change invalidates prior approval; no production activation/promotion was attempted.
- 2026-08-20T08:42:29Z: Final state overlays and sanitized recovery evidence written. Acceptance remains owner-blocked; no production promotion, provider/customer test, destructive cleanup, or P1-21 execution occurred.
- 2026-08-20T09:40:50Z: Wave A synthesized. Aug-20 WA-01/SUB-1 transport and provider/status activity is real, but the observed sender is the configured admin/operator identity. Baseline behavior fails current-turn language fidelity; visible internal handoff metadata is classified as ADMIN_OPERATOR_COLLISION. Exact current approved candidate family remains unchanged/inactive. Protected acceptance remains blocked before preflight; no production mutation performed.
- 2026-08-20T09:47:35Z: B3 release/security challenge completed read-only. Exact current family, history 854/855 bindings, rollback, HMAC/signature, opt-out, ownership veto, duplicate-path, media/proactive inactivity, and canary no-side-effect structure were re-read. The current manifest still contains superseded historical acceptance pointers, and a pre-existing tracked Bearer pattern remains in opencode.json; no values were printed. CUSTOMER_TEST_WA_ID is missing and the observed sender is operator-colliding, so protected promotion is NOT ALLOWED.
- 2026-08-20T09:49:00Z: Final read-only sweep passed JSON parsing and diff-check; n8n-local remains healthy with 21 workflows/8 active/13 inactive, all Prompt-4 candidates inactive, and no duplicate gateway. Preflight returned only redacted `CUSTOMER_TEST_IDENTITY_MISSING`. Current tables were preserved (buffer 13/4 synthetic/4 unprocessed, one expired lease, one queued handoff, 49 status rows); no cleanup or production mutation occurred.
- 2026-08-20T10:26:31Z: Final inactive repair freeze. V2 provider-ID validation was corrected to reject actual control characters, then read back as version `0eacfedb-9a74-475c-b4af-d8eb392c77fb`/history 862/revision 45. The canary was rebound to RF1 `3b549fa3-5003-41d8-ab33-ea8cf3122edb`, V2 `0eacfedb-9a74-475c-b4af-d8eb392c77fb`, and WA-03 `09153e30-73fc-4e6f-8caf-a8858b084bad`; it read back inactive as `b84bfe9d-44f8-4fd6-b115-97a10d5439d9`/history 863/revision 63. RF1/V2/WA-03/canary validation returned zero errors and warnings; all offline suites passed, but no candidate execution occurred. The prior owner approval is invalidated; no promotion/window/customer test was attempted.
- 2026-08-20T10:27:12Z: The n8n-local synthetic canary trigger refused both positive and negative webhook attempts because the canary is inactive. Activation was deliberately not attempted because the functional candidate family requires new exact owner approval. Current canary evidence remains E0/E1 structural only; no provider/customer side effect occurred.
- 2026-08-20T10:29:00Z: Bounded state, evidence, test, manifest, plan, human-action, changelog, and reusable-lesson updates committed as `313caf2`. The untracked owner plan `the-latest-plan-prompt.md` was deliberately not staged. Push remains `NO`.
