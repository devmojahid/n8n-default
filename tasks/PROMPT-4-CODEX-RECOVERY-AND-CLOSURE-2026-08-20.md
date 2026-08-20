# Prompt-4 Codex Recovery and Closure Run Ledger — 2026-08-20

RUN_ID: P4-CODEX-RECOVERY-2026-08-20T075424Z
CURRENT_PHASE: FINAL_OWNER_AUTHORIZED_ACCEPTANCE_IDENTITY_GATE
CURRENT_OBJECTIVE: Reconcile the live WhatsApp text pilot, independently verify Prompt-4 P1-11 through P1-20, and close only the bounded release gates supported by current evidence.
TARGET_INSTANCE: https://vibeacademy.cloud (n8n-local; server version not exposed by current management route)
GIT_BRANCH: main
PRODUCTION_BASELINE: WA-01=xMlUjN9d6G1YGAuj@f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e; SUB-1=UauPWBGKfCHRD2SH@60c0bc9d-5e08-444a-b102-1b05abf6f185; WA-03=Mpjm0J2RnXZV1azn@68bc2079-0702-493c-95c4-476961998fa6; WA-04=9nj2rDvOxQkRP0IO@7c69bebf-0748-4cd8-8529-122c3eba9c7e; WA-05=SFTYrhPr2xQKvFuf@18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0; async=GUK5cNasnlD1OUpS@1ff4350a-a9c4-4745-a911-12032f368089 (active despite INACTIVE name)
CURRENT_ACTIVE_VERSIONS: WA-01=f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e; SUB-1=60c0bc9d-5e08-444a-b102-1b05abf6f185; WA-03=68bc2079-0702-493c-95c4-476961998fa6; WA-04=7c69bebf-0748-4cd8-8529-122c3eba9c7e; WA-05=18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0; async=1ff4350a-a9c4-4745-a911-12032f368089
CURRENT_CANDIDATES: RF1 draft=356f315b-90af-4898-b755-70fc604af126, current versionCounter=42, inactive; history latest id=854/revision=54 is the immutable base-plus-three-patch representation of the repaired content, while its raw snapshot versionId=abfbc908-3970-4802-87ee-6225b5e7d59d is pre-repair. V2=12c9511d-e8eb-46d2-974b-cf269b190ff7 inactive; WA-03 candidate=09153e30-73fc-4e6f-8caf-a8858b084bad inactive; canary updated inactive version=0c9fdf96-454c-4bf2-802d-fd04895168c8, history=855/revision=60, bound to RF1 draft=356f315b-90af-4898-b755-70fc604af126, V2=12c9511d-e8eb-46d2-974b-cf269b190ff7, WA-03=09153e30-73fc-4e6f-8caf-a8858b084bad; superseded canary version=efcb7de2-f295-449c-9a73-bd59fae1d87f remains historical. SUB-2=4039e693-e3ee-434e-a840-6294eb139461 inactive.
CURRENT_BLOCKER: Aug-20 signed inbound transport is alive but every observed sender matched the configured admin/operator identity; a distinct non-operator customer identity is not evidenced, so protected preflight, promotion, and customer acceptance must remain stopped. Fresh owner approval in the-latest-plan-prompt.md exactly matches the current inactive candidate family.

## Task table

| TASK_ID | DESCRIPTION | STATUS | DEPENDENCIES | EVIDENCE_LEVEL | WORKFLOW/VERSION | EXECUTION_IDS | TEST_RESULT | COMMIT | NEXT_ACTION |
|---|---|---|---|---|---|---|---|---|---|
| W1-A | Repository, continuity, Git, and OpenCode-era audit | PASS | None | E0_STATIC | Repository | None | Read-only report returned by Bernoulli | None | Preserve version/documentation discrepancies |
| W1-B | Fresh n8n-local health, inventory, workflow/version, and execution audit | PASS | n8n-local health | E0_STATIC/E3_PRODUCTION_RUNTIME/E4_PROVIDER_CORRELATED | Live instance | 6908793, 6908818, 6908833, 6908864, 6908884, 6908903, 6908927, 6908950, 6908973; SUB-1 6908800, 6908824, 6908842, 6908873, 6908892, 6908910, 6908932, 6908956, 6908981, 6908849, 6908940, 6908985 | 21 workflows; 8 active; Aug-20 transport alive; provider sent/read observed; all observed inbound identities are admin/operator | Classify baseline regressions and keep customer acceptance blocked until distinct identity |
| W1-C | Lessons, installed skills, official docs, and vendor-behavior audit | PASS | None | E0_STATIC | n8n/Meta/WhatsApp | None | Official n8n docs plus Meta-maintained references; Context7 quota blocked | None | Use current runtime as authority where docs/research conflict |
| P0 | Restore or verify current customer service | PASS | W1-A/W1-B | E0_STATIC/E3_PRODUCTION_RUNTIME/E4_PROVIDER_CORRELATED | WA-01/SUB-1/WA-03 | Aug-20 WA-01/SUB-1/status IDs recorded in sanitized evidence | LIVE_BASELINE_TRANSPORT=ALIVE; LIVE_BASELINE_BEHAVIOR=FAILING_PROMPT4_REGRESSIONS; baseline remains on verified rollback family; no restoration required | Keep baseline unchanged; do not use operator identity for acceptance |
| P4-AUDIT | Prompt-4 systemic forensic review | PASS | P0 read-only reconciliation | E0_STATIC/E1_OFFLINE_FIXTURE/E2_INACTIVE_RUNTIME | P1-11..P1-20 | None | Wave 2 reports; 176+31+21+4+31 offline passes; current candidates validate clean; mandatory version/canary/identity/runtime blockers remain | None | Hold for owner gate; no further functional edits |
| P4-REPAIR | Minimal inactive candidate correction, if required | PASS | P4-AUDIT | E0_STATIC/E1_OFFLINE_FIXTURE | Canary only | None | One exact patch applied; canary inactive; readback contains current RF1 draft binding and no superseded RF1 literal; runtime validation 0 issues | None | Freeze/reconcile exact packet without further functional edits |
| P4-ACCEPT | Protected acceptance attempt | BLOCKED_EXTERNAL | Frozen candidate, identity, window, rollback, canary | E0_STATIC/E1_OFFLINE_FIXTURE/E3_PRODUCTION_RUNTIME/E4_PROVIDER_CORRELATED | Exact current approved family; all candidates inactive | Aug-20 baseline IDs in sanitized evidence; no candidate execution | Fresh approval is valid for exact family, but customer identity gate fails: observed sender == admin/operator; no durable window | One secure non-operator identity action; then rerun preflight once |
| FINAL | Final reconciliation and durable closure | IN_PROGRESS | All applicable gates | E0_STATIC/E1_OFFLINE_FIXTURE | Live + repository | None | Durable overlays, evidence, docs, and Git checks updated; acceptance not complete | None | Report exact owner blockers and stop |

## OPEN_HUMAN_ACTIONS

- `HUMAN_ACTION_REQUIRED_NON_OPERATOR_TEST_IDENTITY`: supply a distinct customer test WhatsApp identity through the approved secure environment mechanism; never place the raw number in Git, Markdown, logs, screenshots, or chat.
- Fresh exact P4-ACT-001 approval is required for RF1 draft `356f315b-90af-4898-b755-70fc604af126` plus history representation 854, V2 `12c9511d-e8eb-46d2-974b-cf269b190ff7`, WA-03 `09153e30-73fc-4e6f-8caf-a8858b084bad`, and canary `0c9fdf96-454c-4bf2-802d-fd04895168c8`; keep SUB-2 inactive.
- Persist one exact 30-minute acceptance window before any protected promotion.

## ROLLBACK_STATE

Current live active versions exactly match the historically expected rollback family for WA-01, SUB-1, WA-03, WA-04, WA-05, and async support. This proves baseline identity/readback, not a completed rollback exercise. No restoration was performed.

## LAST_VERIFIED_AT

2026-08-20T09:40:50Z — Wave A completed. n8n-local readback correlated Aug-20 inbound and sender/status executions; transport is alive, legacy baseline language regressions are present, and all observed senders matched the admin/operator identity. No workflow/table/credential/provider mutation performed.

## LAST_COMMIT

9803f9d docs(wa-p4): reconcile aug20 acceptance gate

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
