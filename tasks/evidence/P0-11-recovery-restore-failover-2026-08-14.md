# P0-11 Recovery / Restore / Failover Evidence — 2026-08-14

Status: `OFFLINE_FIXTURE` / `DEFERRED_FUTURE_ACCEPTED_RISK` for repository artifact restoration and rollback classification. No inactive n8n import/runtime restore was exercised in this closure. Full n8n database/credential restore, business RPO/RTO, provider-side state recovery, and automatic failover are not proven and are deferred until owner-controlled VPS/hosting access.

## Recovery inventory

- Five current pilot workflow exports, the immutable live baseline, the current active text contract, manifest deployment lock, and workflow history are identified and hash-checked.
- Data Table names/IDs/columns, Google control-plane tab metadata, named credentials/types, Meta/webhook requirements, and infrastructure dependencies are documented without secret values or customer rows.
- The current live version-history read found WA-01 history IDs 568/503/492 and WA-04 history ID 567; SUB-1, WA-03, and WA-05 had no versions returned through the same read-only operation. This is not treated as proof that no other backup layer exists.
- Secure backup existence/custody for the n8n encryption key, credential database, and infrastructure volumes is not visible through the approved read-only route. `P2-ACT-003` is deferred for the current pilot and remains unverified.

## Offline artifact drill and rollback

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt2-recovery-artifacts.mjs`

The harness validates all five production recovery exports, node/connection presence, repository hashes, baseline/primary rollback directories, current contract presence, inactive candidate classification, and a disposable metadata restore. It passes 12 assertions. It proves repository/metadata recovery only; it did not import into n8n, and it does not import into production or send to Meta.

Rollback remains approval-gated and inactive/staging-first. The pre-fix `live-backup-2026-07-25/` path is explicitly forbidden. The deployment lock is the shared P0-18 control rather than a second manifest.

## RPO/RTO and failover

No business RPO/RTO was invented. A technical repository artifact drill is reproducible, but a measured clean n8n/database/credential restore duration and data-loss boundary are not yet available. The current pilot has no standby system: `AUTOMATIC_FAILOVER = NOT PART OF CURRENT PILOT`.

The future verification must confirm encrypted backup/key custody, cadence, latest usable backup, and approved RPO/RTO. Until that is verified, P0-11 is not a full disaster-recovery claim; the work is deferred under the owner-controlled VPS boundary.

## 2026-08-15 current-pilot scope freeze

The owner explicitly deferred full VPS/database/credential recovery, key
custody, and measured RPO/RTO until owner-controlled VPS/hosting access.
P2-ACT-003 is therefore NOT_REQUIRED for the current supervised pilot, not
VERIFIED; future work is tracked in
tasks/FUTURE-INFRASTRUCTURE-HARDENING.md. Repository rollback evidence is
preserved, and automatic failover remains NOT_PART_OF_CURRENT_PILOT.
