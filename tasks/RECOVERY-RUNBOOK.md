# WhatsApp Pilot Recovery Runbook — Prompt 2

Scope: `SUPERVISED_SMALL_BUSINESS_PILOT`
Target: `https://vibeacademy.cloud` through `n8n-local`
Automatic failover: `NOT_PART_OF_CURRENT_PILOT`

## Owner-controlled infrastructure boundary

The owner currently does not control the underlying VPS/hosting environment.
Therefore persistent n8n database/volume backup, separate encryption-key
custody, full credential/database restore, and measured infrastructure RPO/RTO
are **not proven** and are explicitly
`DEFERRED_UNTIL_OWNER_CONTROLLED_VPS`. This does not erase the repository
workflow exports, hashes, inactive rollback evidence, or this runbook. Do not
request or record secrets, and do not perform a destructive production restore.
The future verification sequence is tracked in
`tasks/FUTURE-INFRASTRUCTURE-HARDENING.md`.

This procedure is an operator guide, not authorization to restore or publish production. Never paste secrets, customer content, tokens, encryption keys, or raw provider URLs into this file or Git.

## Recovery inventory

1. **Workflow definitions and identities** — `release-manifest.json`, the current live-parity evidence, `real-workflows/whatsapp-ai-agent/v1.1.1/` recovery source, and `live-baseline-2026-07-31T17-20-33Z/` immutable baseline. Current active workflow IDs, published/draft pointers, error-workflow relationships, dependency links, and candidate inactive states are in the manifest lock.
2. **Workflow history** — read-only snapshot at `tasks/evidence/P0-11-version-history-2026-08-14.json`. History is useful but is not the only backup.
3. **Data Tables** — `wa_config_cache`, `wa_dedupe`, `wa_buffer`, `wa_state`, `wa_errors`, `wa_handoffs`, and `wa_message_status`; names, IDs, purposes, and columns are recorded in the manifest. Export/restore customer state only through an approved secure process.
4. **Google control plane** — Config, Quick_Replies, Knowledge, Products, Customers, Leads, Followups, OptOuts, Conversations_Log, Analytics_Log, and Daily_Analytics. The spreadsheet identifier is controlled in the manifest/recovery environment; do not copy its business/customer rows into Git.
5. **Credentials** — named references only: WhatsApp App Secret, WhatsApp Token, Google Sheets account, OpenAI account, and inactive Gemini candidate. Raw values and the n8n encryption key must remain in secure operator backup custody.
6. **Meta assets** — app/WABA/phone-number scope, webhook path, subscription, and configured Graph API version are required inputs. Do not change Meta settings during a drill.
7. **Infrastructure** — domain/DNS, reverse proxy, TLS, persistent n8n database/volumes, environment configuration, encryption-key custody, timezone, and the local MCP service. Do not print `.env` or credentials.

## Before any recovery action

- Confirm the incident and preserve timestamps/error IDs without copying customer payloads.
- Run `n8n-local` health and list workflows. Resolve the target instance and compare current parity with the manifest deployment lock.
- Decide whether the action is isolated recovery, rollback, or protected production restoration. Production restore/publish/deactivation requires explicit owner approval.
- Use a disposable isolated environment where possible. Do not attach a real Meta webhook or real customer recipient to a drill.

## Clean isolated restore drill

1. Create an isolated disposable n8n/database environment with sanitized or dummy credentials and no public webhook.
2. Import/restore the five current-pilot workflow exports from `v1.1.1/` or the immutable baseline according to the incident timestamp. Keep all workflows inactive.
3. Recreate/verify the Data Table schemas and configuration snapshot metadata. Do not restore raw customer rows into Git or an unapproved environment.
4. Recreate credential references by name/type only; verify secure backup custody separately.
5. Run the repository recovery artifact harness and deployment lock. Confirm hashes, roles, active/inactive classification, error workflow links, dependency references, and current contract hash.
6. Run safe synthetic HMAC, malformed, opt-out, product-grounding, monitoring, and rollback checks. Do not send to Meta.
7. Record measured artifact-restore duration, latest usable backup timestamp, data-loss boundary, and human dependencies. These are technical observations, not business RPO/RTO approval.

## Failure-specific actions

| Failure | Safe response |
|---|---|
| n8n/instance loss | Recover the n8n database/volumes and encryption-key custody in isolation; restore workflow definitions; keep inactive; run parity/validation before approval. |
| Bad workflow release | Stop further promotion; use the matching version history or approved `v1.1.1`/immutable baseline artifact; re-read, validate, and keep inactive before any publish. |
| Google credential outage | Do not rotate blindly; confirm credential health in the approved operator surface, use last-known-good cache, rerun WA-04 only after recovery, and verify cache freshness. |
| Meta token/app-secret issue | Do not paste or rotate secrets in chat; verify secure credential reference and Meta account status; do not alter webhook settings without approval. |
| Bad Config/Products snapshot | Stop source promotion, preserve last-known-good cache, identify the approved source correction, sync in an inactive/safe path, and verify source -> cache -> consumer. |
| Provider outage/timeout | Keep outbound failure visible, use bounded retry only, do not treat HTTP success as delivery, and wait for final provider status before acceptance. |
| Data Table loss | Restore schema and approved secure backup if available; verify table names/columns and state/consent implications; do not claim recovery if backup/key custody is unknown. |
| Domain/webhook/TLS issue | Verify DNS, reverse proxy, TLS, path, and raw-body forwarding in an isolated probe; do not change Meta subscription or production webhook without approval. |

## Rollback proof

The current safe rollback method is versioned/inactive restoration: choose the matching baseline/export, validate it through the deployment lock, import into an inactive/staging path, inspect connections and settings, and only then seek explicit production approval. Never restore `live-backup-2026-07-25/`; it is marked pre-fix and forbidden.

## Verification after recovery

- `n8n-local` health and target identity pass.
- Manifest parity and deployment lock pass with fresh evidence.
- Production/candidate roles and active states are correct.
- WA-03 error workflow relationships and SUB-1 dependency are present.
- Data Table schemas and last-known-good cache metadata are present.
- HMAC/malformed/opt-out/product/security synthetic checks pass.
- Any authorized provider test correlates inbound -> WA-01 -> SUB-1 -> `wamid` -> final status; no screenshot/HTTP 200 shortcut.
- Update the execution plan/state and preserve the pre-incident artifact.

## RPO/RTO and failover boundary

The Prompt-2 artifact drill measures repository/export restoration only. Full n8n database/credential/encryption-key restore, business RPO/RTO, provider-side state, and automatic failover are not proven by it. `P2-ACT-003` is deferred until owner-controlled VPS/hosting access and is not a current-session action. The current pilot has no standby system and makes no automatic-failover or enterprise-HA claim.
