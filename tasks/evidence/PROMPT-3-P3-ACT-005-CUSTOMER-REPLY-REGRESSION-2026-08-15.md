# Prompt 3 P3-ACT-005 Customer-Reply Regression Incident

Date: 2026-08-15
Scope: Prompt 3 only; no P1-11 work
Evidence handling: sanitized execution metadata only; no raw customer text,
full phone number, credential, token, or webhook payload is stored here.

## Incident window and observed result

The owner-provided customer/test-chat observation occurred approximately
2026-08-15 08:20–08:23 UTC (14:20–14:23 Asia/Dhaka). The three inbound
customer turns did not receive their normal customer reply and instead caused
same-domain operational alerts. This supersedes the earlier
`USER_DONE_UNVERIFIED` / ingress-not-observed assumption.

Fresh correlated executions:

| Path | Execution IDs | Result |
|---|---|---|
| WA-01 | `6636508`, `6636537`, `6636614` | inbound executions completed, but reply construction lost required turn context |
| SUB-1 | `6636513`, `6636541`, `6636623` | provider request rejected; execution then errored at `🧾 Return Failed` |
| WA-03 | `6636517`, `6636545`, `6636626` | alert path ran; one alert event was deduped |
| Async Sheets projection | `6636516`, `6636546`, `6636627` | child executions ran independently; projection failure was visible and did not block the parent |

## Exact failure path

WA-01 had an active snapshot and `config_version` at the config/parser and
gatekeeper stages. The lease Data Table upsert returned lease metadata as the
current item. `⚡ Quick Match` processed that lease-only item without merging
the preceding `🏁 Winner + Merge` context, so `cfg`, `phone_number_id`,
`user_text`, and the pinned turn context were lost. Downstream nodes fell back
to `legacy-unpinned`; the live SUB-1 call therefore received no usable
`phone_number_id`.

In SUB-1, the actual `📤 Send` node executed and the provider rejected the
request with HTTP 400 / `ERR_BAD_REQUEST`. No provider message ID was
returned, so this was not a provider-accepted send. The first workflow failure
was then `🧾 Return Failed`, whose cosmetic-disposition expression directly
referenced `🧾 Classify Cosmetic Outcome`. The read/typing branch was not
executed for these inputs, so that optional node had no execution result.
The return envelope failed before it could report the typed business-send
failure to WA-01. WA-01 consequently received an error-shaped child result
and did not produce the normal customer reply.

The WA-03 classifier saw the optional node name in the error text and
misclassified the incident as `COSMETIC_OR_OPTIONAL` / `LOW`; the underlying
provider failure was a business-send rejection and not a cosmetic failure.

Primary root-cause class: **R7 — MULTIPLE PROMPT-3 REGRESSIONS**.

Contributing classes:

- WA-01 lease/context contract loss: R3, with the downstream provider 400 as
  a symptom rather than a Meta credential/configuration change.
- SUB-1 optional-node return-envelope defect: R3.
- WA-03 classification was misleading for this error text, but recipient
  routing was not the cause.

## Alert routing determination

The fresh WA-03 executions resolved the configured admin destination. A
non-secret comparison showed the inbound test identity, configured admin
identity, and alert destination were equal; only masked/boolean comparison
was used. Classification: `ADMIN_ALERT_CORRECT`.

The alert event fingerprint was deduplicated across the three incidents with
occurrence count 3. The WhatsApp alert remained same-domain and
`HTTP_ACCEPTED_NOT_DELIVERED`; it is not claimed as independent alerting.
No recipient-remapping change was made.

## Minimal production repair

No rollback was used because the old SUB-1 rollback is not contract-compatible
with the current WA-01 typed sender interface. The smallest compatible repair
was applied through `n8n-local` partial updates:

1. Active WA-01 `⚡ Quick Match` now merges each lease result with the matching
   `🏁 Winner + Merge` item before evaluating quick replies, preserving
   `cfg`, `phone_number_id`, `user_text`, and correlation context.
2. Active SUB-1 `🧾 Validate Provider Response` safely reads cosmetic output
   when available and defaults when that optional branch did not execute.
3. `🧾 Return OK` reads cosmetic disposition from the safe validation node.
4. `🧾 Return Failed` reads cosmetic disposition from the already-safe provider
   outcome node.

The repair does not change credentials, Meta settings, alert destination,
media, proactive messaging, storage architecture, or deferred guarantees.

| Workflow | Before active/published version | After active/published version |
|---|---|---|
| WA-01 `xMlUjN9d6G1YGAuj` | `b16e3dd6-66de-4a78-ab64-bf80afef192f` | `9f327bd7-662a-4420-a868-74cf90f37140` |
| SUB-1 `UauPWBGKfCHRD2SH` | `f66a13dd-c5e8-49ff-967f-81c794408c88` | `60c0bc9d-5e08-444a-b102-1b05abf6f185` |
| WA-03 `Mpjm0J2RnXZV1azn` | `68bc2079-0702-493c-95c4-476961998fa6` | unchanged |

Both changed workflows were re-read in saved and active representations and
validated with zero material errors. WA-01 retains all eight Execute Workflow
references to the live SUB-1/async IDs; no active production node references
the inactive SUB-1 candidate.

## Machine regression before retest

- `PROMPT-3-OFFLINE-CONTRACT-TEST.mjs`: 17/17 PASS,
  `OFFLINE_FIXTURE`, no external side effects.
- Repair-specific context/return-envelope fixture: 3/3 PASS,
  `OFFLINE_FIXTURE`, no customer data.
- Current live validation: WA-01, SUB-1, WA-03, WA-04, WA-05, and async
  support valid with zero errors and zero invalid connections. WA-04 retains
  two known `executeOnce` warnings.
- Current live references: customer/admin sends use live SUB-1;
  noncritical `📊 Log Quick` and `📊 Log AI Chat` use async support with
  `waitForSubWorkflow=false`.
- Candidates and test/media workflows remain inactive.
- No post-repair customer/provider execution has been fabricated or inferred.

## Current disposition

`P3-ACT-005 = READY_FOR_USER` after repair. One consolidated post-repair
manual batch is required before Prompt-3 acceptance can close. The batch is:
send `hi`; wait for a normal reply; send `What is the price of P001?`; wait
for the grounded reply; send `I need a human`; wait for handoff acknowledgement;
then send `#status` from the already-approved admin identity. If the first
normal reply does not arrive, stop and report only that first failure.

Until that batch is correlated:

`CURRENT CUSTOMER REPLY PATH = RESTORED BY STRUCTURAL/MACHINE-VALIDATED REPAIR; POST-REPAIR REAL RETEST PENDING`

`PROMPT 3 ACCEPTANCE = NOT COMPLETE`

Rollback sources remain available in n8n version history and the existing
manifest. No rollback was required.

## Fresh owner batch correlation and subsequent P1-01 contract repair — 2026-08-15

The owner-provided batch around 09:39–09:43 UTC was correlated without
persisting customer text, full phone numbers, raw webhook payloads, or full
provider identifiers:

| Path | WA-01 execution | Live SUB-1 execution(s) | Result |
|---|---|---|---|
| Greeting | `6639516` | `6639525` | Customer-visible normal greeting; provider accepted; final status `read` |
| P001 price | `6639556` | `6639562` | Customer-visible grounded P001 price; provider accepted; final status `read` |
| Human handoff | `6639574` | `6639583` and admin alert `6639589` | Customer-visible handoff acknowledgement; case created; admin notification provider-accepted; final statuses `read` |
| Admin status | `6639611` | `6639612` | Authorized status response and redacted audit row; provider accepted; final status `read` |

Fresh status callback executions were `6639534`/`6639536`,
`6639569`/`6639570`, `6639590`–`6639593`, and `6639615`/`6639616`.
The message-status ledger contained seven rows, with the fresh outbound rows
at final `read`; provider timestamps were used rather than webhook arrival
order. Async projection children `6639533`, `6639568`, and `6639588`
remained separately observable. Their Sheets projection failures were logged
to `wa_errors` and did not change the successful customer/provider result.

The fresh WA-01 source/config nodes for the P001 and handoff turns carried an
`ACTIVE_SNAPSHOT` and non-legacy `config_version`. However, the downstream
AI sender outputs from SUB-1 executions `6639562` and `6639583` contained
`config_version=legacy-unpinned` and `trace_id=turn:unknown`. This is a
current-scope P1-01 contract defect: the customer response was delivered, but
the AI reply/logging branch did not preserve the per-turn configuration
identity. The greeting/quick path and admin alert/status paths did not show
this loss.

The smallest compatible correction was applied directly to active WA-01
through `n8n-local`: `🧾 Extract & Clean` now emits the existing source/config
`config_version`, `config_snapshot_status`, and deterministic `trace_id`.
The resulting saved/published/active version is
`f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`; the immediately previous repaired
version `9f327bd7-662a-4420-a868-74cf90f37140` is the rollback source. The
node and full workflow were re-read, runtime validation returned zero errors,
and no SUB-1, WA-03, credential, Meta, media, proactive, or infrastructure
change was made.

Alert routing remains `ADMIN_ALERT_CORRECT`: a non-secret boolean comparison
matched the alert destination to the configured admin destination. The alert
text contract contains trace/config metadata but no raw customer message or
customer phone reference; the business phone-number ID used for the provider
request is not customer PII. The approved test identity had no active pause
after the test, its lease was `RELEASED` with `turn_complete`, and the queued
handoff case was preserved as evidence rather than deleted.

Current disposition: `P3-ACT-005 = READY_FOR_USER` for only two targeted
post-fix checks (P001 price and human handoff). `hi` and `#status` must not be
repeated. Prompt-3 execution remains complete; Prompt-3 acceptance remains
open until both affected AI branches show a non-legacy config identity in
fresh post-fix sender and async logging executions.

## Superseding post-f63 targeted verification — 2026-08-15T17:05:14Z

The two owner-sent targeted tests were found in the fresh
`2026-08-15T16:51:10Z`–`16:51:51Z` UTC window. This section supersedes the
pending disposition above and records only sanitized runtime metadata.

- P001 price: WA-01 `6655390` → SUB-1 `6655398`; pinned
  `cfg-msum3syd-39fa744d`, `ACTIVE_SNAPSHOT`, valid non-unknown trace,
  approved Products source, grounded `450 BDT`, provider accepted, and final
  status `read` through callbacks `6655403`/`6655404`.
- Human handoff: WA-01 `6655410` → customer SUB-1 `6655416` and admin-alert
  SUB-1 `6655420`; pinned `cfg-msum5386-39fa744d`, valid non-unknown traces,
  one existing `QUEUED` handoff case, customer acknowledgement, admin
  notification, no duplicate AI customer reply, and final provider reads via
  callbacks `6655421`, `6655424`, `6655425`, and `6655426`.
- Async children `6655402` and `6655419` were independently observable; their
  projection failures remained visible and did not suppress or redefine the
  customer sends. Alert routing was `ADMIN_ALERT_CORRECT`.
- Cleanup left the test identity lease `RELEASED` with `turn_complete`, no
  active pause, and the queued handoff evidence intact. No rollback or
  additional production write was required.

Final disposition: `P1-01 = PRODUCTION_RUNTIME_PROVEN`,
`P3-ACT-005 = VERIFIED`, and Prompt-3 acceptance is complete for the bounded
current release. Automatic owner echo, independent external alerting, and
strong transactional infrastructure remain explicitly deferred. Stop before
P1-11.
