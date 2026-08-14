# Future Infrastructure Hardening Backlog

This backlog is intentionally outside the current
`SUPERVISED_SMALL_BUSINESS_TEXT_PILOT` acceptance boundary. Entries are
deferred/unproven, not verified. No secrets, credentials, customer data, or
hosting access details belong here.

## Reopen trigger

Primary trigger for the owner-deferred items below:

`OWNER-CONTROLLED VPS/HOSTING ACCESS AVAILABLE`

Also reopen the applicable item when unattended paid production, a stronger
SLA, higher concurrency, a documented incident, or a new release scope makes
it operationally required. Do not auto-build infrastructure when a trigger is
observed; record the decision and approval first.

| ID | Future item | Current disposition | Minimum future proof | Owner / trigger |
|---|---|---|---|---|
| FUTURE-INFRA-001 | Independent external monitoring | `DEFERRED_UNTIL_OWNER_CONTROLLED_VPS` | Monitor a safe readiness target from outside the n8n/WhatsApp failure domain; prove alert delivery and runbook response without storing monitor secrets in Git. | Owner-controlled hosting or unattended/SLA operation |
| FUTURE-INFRA-002 | Persistent backup and encryption-key custody | `DEFERRED_UNTIL_OWNER_CONTROLLED_VPS` | Verify encrypted n8n database/volume backup, separate encryption-key custody, cadence, retention, and latest usable backup using metadata only. | Owner-controlled hosting |
| FUTURE-INFRA-003 | Isolated full restore and measured RPO/RTO | `DEFERRED_UNTIL_OWNER_CONTROLLED_VPS` | Run a disposable no-webhook/no-provider restore, verify workflow/data/credential references, measure restore duration and data-loss boundary, and obtain owner-approved RPO/RTO. | Owner-controlled hosting and safe restore resources |
| FUTURE-INFRA-004 | Installed n8n server-version verification | `DEFERRED_UNTIL_OWNER_CONTROLLED_VPS` | Capture only `n8n --version` or a non-secret image tag for the actual target deployment; keep UNKNOWN until then. | Owner-controlled host/container access |
| FUTURE-INFRA-005 | n8n review after version verification | `DEFERRED_UNTIL_OWNER_CONTROLLED_VPS` | Compare the verified server version with the compatibility register, review breaking changes, test in staging, and approve any upgrade separately. Never auto-upgrade production. | FUTURE-INFRA-004 complete plus explicit approval |

## Existing future architecture triggers

The current owner decision also keeps these outside the pilot: PostgreSQL as a
transactional application plane, Redis, n8n queue mode, multi-worker/HA
topology, durable enterprise outbox/DLQ guarantees, arbitrary-concurrency
guarantees, multi-tenant operation, media activation, proactive campaigns and
follow-ups, and million-user/enterprise scale. Reopen only for a documented
traffic, duplicate/loss, quota, backlog, SLA, unattended-operation, or scope
trigger; do not treat the current pilot as proving any of them.
