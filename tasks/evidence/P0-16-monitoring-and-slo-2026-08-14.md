# P0-16 Independent Monitoring and SLO Evidence — 2026-08-14

Status: `OFFLINE_FIXTURE` / `DEFERRED_FUTURE_ACCEPTED_RISK`. Monitoring controls and a safe simulator are documented; no inactive n8n monitoring runtime was exercised, and independent external alerting and owner-approved numeric SLOs are not yet proven. The owner defers them until owner-controlled VPS/hosting access.

## Existing observability inventory

- WA-03 is active and attached as the workflow-level error handler for the five active application workflows. It writes minimized error records to `wa_errors` and has a best-effort WhatsApp admin alert.
- `wa_message_status` stores provider status records; `wa_config_cache` exposes sync/cache age; `wa_buffer`, `wa_state`, `wa_handoffs`, and `wa_errors` expose operational state; WA-05 performs scheduled cleanup.
- n8n execution history and the approved `n8n-local` health check are available. A green execution is not treated as business success; provider status and downstream state must be inspected.
- Current local host inspection found system timers and unrelated containers/services, but no existing independent WhatsApp monitoring destination was proven. No host service was changed, and no new paid/shared service was installed.
- Existing WA-03/WhatsApp alerts are in the same failure domain as the workflows/provider and cannot be the sole independent monitor.

## Signal contract

`tasks/evidence/P0-16-monitoring-contract.json` defines privacy-minimized signals for ingress, signature rejects, malformed events, hard/soft failures, buffer age, cache/product freshness, provider status failures, cap rejects, handoffs, n8n health, and backup age. It deliberately does not invent numeric SLOs before measuring the supervised pilot baseline.

Candidate SLO dimensions are webhook availability, ACK latency, reply latency, send/final failure, cache freshness, incident detection, restore duration, and unresolved high-severity failures. `P2-ACT-002` is retained as a deferred future item for independent alert destination and ownership, not a current-session action.

## Safe game-day simulator

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt2-monitoring-contract.mjs`

Ten assertions pass across config stale, provider timeout, malformed request, send rejection, error-handler invocation, false-customer-success prevention, bounded retry, and runbook routing. The simulator sends no WhatsApp message, mutates no customer state, and exposes no webhook secret. It is offline fixture evidence, not inactive n8n runtime or independent production alert proof.

## Known limitations

- Built-in n8n security/database audit is HTTP 403 through the approved route; monitoring evidence does not claim those unavailable checks.
- Soft-failure and external provider visibility remain partial because current WA-03 is not an independent system and durable retry/DLQ remains a Prompt-1 deferred risk.
- No automatic failover or paid monitoring service is part of the current pilot.

## 2026-08-15 current-pilot scope freeze

The owner does not control the underlying VPS/hosting account. Independent
external monitoring and owner-approved infrastructure SLO proof are therefore
DEFERRED_UNTIL_OWNER_CONTROLLED_VPS; P2-ACT-002 is NOT_REQUIRED for the
current pilot, not VERIFIED. The manual readiness response
{"status":"ok"} is recorded separately and is not independent monitoring or
alert-delivery proof. Future work is tracked in
tasks/FUTURE-INFRASTRUCTURE-HARDENING.md.
