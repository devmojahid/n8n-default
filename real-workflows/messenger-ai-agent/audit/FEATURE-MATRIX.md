# Messenger feature and acceptance matrix

Updated 2026-10-09 during consolidation. This is an implementation/acceptance inventory, not a production-readiness claim. Local transformation modules are built; their application, saved readback, publishing, enable switches, and runtime evidence must be recorded separately by the release owner. Existing live workflow state is not inferred from repository files.

## Current authenticated configuration

Source: [sanitized Config readback](current-config-sanitized.json), authenticated Google Sheets export at **2026-10-09 00:31 Asia/Dhaka**, 61 rows. These are observed configuration values, not provider compatibility or delivery proof.

| Control | Observed value | Effective implication |
|---|---|---|
| Master / Messenger switches | `botOn=TRUE`, `messengerOn=FALSE` | Customer sending is disabled by Messenger switch. |
| Page allowlist | `920700863915655` | Differs from the Page observed in prior failed webhook incidents (`1126406087214015`); current credential/Page probe pending. Do not silently change identity based only on history. |
| Operator destination | Empty / not configured | Operator handoff delivery and admin actor authorization are unavailable. |
| Quick replies | `TRUE` | Feature toggle enabled, but channel-off still blocks customer sends. |
| Escalation | `TRUE` | Toggle enabled; operator destination remains missing and customer sending remains off. |
| Follow-ups | `FALSE` | Disabled and not implemented in the current transformation modules. |
| Model configuration | `gpt-5.4-mini` / `gpt-5.4-nano` | Configured names only; credential/model runtime acceptance pending. |
| Graph version | `v26.0` | Configured value; no claim that it is the latest version. |
| Webhook Config key | `fb-messenger-v1` | Existing input value. This key does not automatically set node path; root plans isolated `v2` testing. |
| Timing / memory | Buffer 8s; reply delay 2–6s; memory 12; timezone Asia/Dhaka | Observed configuration; runtime behavior pending. |
| Lease / window keys | Absent | Existing fallback semantics require review; absence is not runtime validation. |

Root plans isolated candidate runtime testing with Messenger sending kept off while confirming Page identity read-only. Publishing that isolated test candidate would not constitute production cutover or customer-delivery proof. Cache/error consolidation remains pending.

## Implementation and acceptance

| Feature | Local implementation | Enabled / runtime evidence |
|---|---|---|
| Signed GET/POST webhook | Existing verification/HMAC/ACK branches retained | Credentials and signed end-to-end acceptance require live checks |
| Text conversation | Existing deterministic + AI Agent/model/memory/parser graph | **Disabled:** authenticated `messengerOn=FALSE`; customer-visible reply acceptance pending |
| Config security | `harden-business.mjs`: explicit public key allowlist; raw verify token and unknown fields excluded from event config | Offline fixture proves synthetic secret excluded; cache source filtering is a separate integration gate |
| Business knowledge/products | Active rows only in AI context; deterministic product/FAQ replies retained | Offline inactive-row fixture passes; live grounding test pending; AI context limited to first 40 active rows |
| Quick replies | Switch enforced in both matchers | Config toggle TRUE; channel sending off. Offline disabled-switch test passes; language-column matching not implemented |
| Admin commands | Default/custom prefixes route and parse correctly | **Unavailable:** admin PSID empty. Offline prefix tests pass; authorized admin runtime test pending |
| STOP/START | Existing Data Table opt-out state retained | Customers/OptOuts Sheet synchronization not implemented by current modules |
| AI escalation | Escalation switch respected; unsafe/failed AI answer uses safe fallback without handoff when disabled | Escalation toggle TRUE; operator PSID empty. Offline failure/safety fixtures pass; operator delivery unavailable |
| Handoff | Bounded pause; legacy indefinite handoff flag no longer blocks by itself; admin pauses preserved | Pause still occurs before confirmed alert delivery; root integration must resolve or explicitly retain this limitation |
| Owner-reply pause | Existing own-echo detection; owner-pause config can veto stale persisted time pause | Real owner/bot echo race acceptance pending |
| Daily send caps | Page-scoped Messenger counter; consistent workflow timezone | Offline current/other Page cap tests pass; counters remain non-atomic under concurrency |
| Burst buffer / dedupe | Existing buffer and best-effort dedupe retained | Concurrent and duplicate runtime tests pending; no exactly-once claim |
| Lease ownership | `harden-transport.mjs`: execution-scoped claim, acquire readback, final lease guard; contender cannot release another lease | Local fixtures cover ownership; Data Tables do not provide atomic locking |
| Provider sending | Automatic POST retries removed; accepted vs failed vs unknown outcomes distinguished | Single-attempt semantics; timeout is not proof of rejection; no automatic replay |
| Delivery/read status | Transport module corrects event direction and supports watermark correlation with monotonic status | Offline receipt fixtures; real provider receipts pending |
| Conversation logging | Existing accepted outbound log, corrected deterministic/control labels | Inbound conversation log not implemented by these modules |
| Lead capture | Existing conditional Leads append after accepted send | Live Sheet header/access and write acceptance pending |
| Config cache lane | Existing separate FB-02 artifact; root consolidation in progress | Main originally uses direct Sheets reads; do not claim cache fallback until integrated and tested |
| Error lane | Existing FB-01 artifact; root consolidation in progress | Same-workflow Error Trigger automatic-run contract researched; final consolidated failure test pending |
| Customers / OptOuts tabs | No Sheet integration in current transformation modules | Not implemented; Data Table state does not make these tabs functional |
| Followups | No scheduled eligibility/send implementation in current modules | Not implemented; no proactive-message policy invented |
| Analytics_Log / Daily_Analytics | No writer/aggregation implementation in current modules | Not implemented |
| Images / audio / files | Explicit truthful text-only response | Media intelligence/output not implemented |
| Canvas | `layout-workflow.mjs`: separated columns/rows and header notes, preserving every executable coordinate ordering comparison | Offline checks prove no overlap and unchanged behavioral fields/connections; final integrated canvas still needs inspection |

## Verification commands

Run from repository root:

```sh
node real-workflows/messenger-ai-agent/scripts/test-harden-business.mjs
node real-workflows/messenger-ai-agent/scripts/test-harden-transport.mjs
node real-workflows/messenger-ai-agent/scripts/test-layout-workflow.mjs
```

Business hardening has 18 passing assertions including all transformed Code-node compilation. Layout tests check executable/node-label rectangles, note rectangles, all pairwise coordinate comparisons, behavioral fields/connections, and idempotence. These tests do not call Meta, Sheets, or n8n.

See [CONFIG-COVERAGE.md](CONFIG-COVERAGE.md) for source-node references, the original tab inventory, and documented gaps. Before calling the final workflow complete, update this matrix against the actual consolidated graph and record published-version/runtime evidence. Missing features must remain visibly missing rather than being inferred from template tabs or Config rows.
