# P0-15 Tenant-Isolation Contract — 2026-08-14

Status: `OFFLINE_FIXTURE`; current disposition is `CURRENT_SINGLE_TENANT_BOUNDARY_PROVEN / FUTURE_MULTI_TENANT_DEFERRED`. No inactive n8n runtime isolation path was exercised in this closure, and no multi-tenant architecture or production ingress gate was activated.

## Current scope

The current release is one supervised business: one Meta app/WABA/phone-number scope, one Google control panel, one configuration cache, one operator, and existing n8n Data Tables. Identifiers and credential values are intentionally not copied. `TENANT_SCOPE = SINGLE_BUSINESS` is the current release contract.

The state-key audit finds customer state and memory keyed by `wa_id`, dedupe by `wamid`, buffer by customer plus row identity, and global cap state under `__global__`. There is no tenant key in those current keys. That is acceptable only because the release is explicitly single-business; it is not a multi-tenant isolation proof.

## Controls and evaluation

- Synthetic customer A/B memory sessions remain separate and do not cross-contaminate.
- A candidate ingress scope guard requiring the expected phone-number and business scope rejects missing or wrong synthetic metadata. The active production workflow was not changed because a production allowlist promotion is a behavior change requiring approval and a real configured identifier source.
- Future tenant-aware keys must include business/tenant scope for every state, consent, handoff, product, memory, metric, quota, and recovery operation.
- `MULTI_TENANT = NOT CURRENTLY PROVEN` remains a P0-20 claim lock.

## Offline synthetic tests

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt2-tenant-isolation.mjs`

Result: nine offline synthetic cases passed, including A/B memory separation, wrong phone/business metadata rejection in the candidate contract, current `wa_id` memory key inspection, and explicit future tenant-key distinction. This is not an inactive n8n runtime or cross-tenant production test because the current release intentionally has no second tenant.

## Research / decision

No new PostgreSQL, Redis, queue mode, or SaaS tenancy was introduced. The existing owner decision and [P0-20 capability matrix](../CURRENT-RELEASE-CAPABILITY-MATRIX.md) govern the boundary. A multi-business rollout is a documented reopen trigger, not an automatic follow-on build.
