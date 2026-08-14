# P0-12 Capacity / Order / Cap / Memory / Retry Evidence — 2026-08-14

Status: `OFFLINE_FIXTURE` / `READY_FOR_APPROVAL` for a reproducible synthetic envelope. It is explicitly `TESTED_ENVELOPE — NOT BUSINESS SLA`; no real WhatsApp load and no inactive n8n runtime load were generated.

## Envelope

- Same-customer synthetic concurrency: 2, 5, 10, and 20.
- 100 synthetic customer IDs, five messages each, with unique per-conversation markers.
- Current pilot cap fixtures: 30 per customer/day and 2,000 global/day, matching the current cache configuration without copying customer data.
- Provider outcomes: timeout, 429-like transient, 5xx, permanent rejection, and ambiguous send.
- Maximum transient retry fixture: two retries, bounded.

The harness uses synthetic state only. It does not call an n8n webhook, Data Table, provider, or customer number. Its elapsed loop time is not production throughput or n8n/provider latency.

## Results

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt2-capacity-envelope.mjs`

Fourteen assertions pass: no cross-customer memory leak in the synthetic model, no serial cap violation, bounded retry, permanent rejection not marked success, ambiguous send requiring reconciliation, and explicit visibility of the current same-customer non-atomic duplicate window.

The current Data Table dedupe/cap design remains a known accepted limitation under arbitrary concurrency. `lost_event_live_measurement` and live throughput/latency remain `UNKNOWN`; no millions-user, arbitrary-idempotency, no-loss, or business-SLA claim is made.

## External quota context

Google’s [official Sheets API limits](https://developers.google.com/workspace/sheets/api/limits) document per-minute read/write quotas, 429 responses, batch behavior, and exponential backoff. Current account headroom and live quota consumption were not measured. A quota/latency incident is a documented architecture-reopen trigger, not permission to introduce PostgreSQL/Redis/queue mode now.

## Human action / next step

The owner has explicitly supplied no public/business SLA for this supervised pilot. `TESTED_ENVELOPE — NOT BUSINESS SLA` remains the current release boundary. If a business SLA is later requested, or realistic current traffic exceeds the envelope or causes duplicate/lost events, record the trigger and seek an architecture decision; do not silently redesign the data plane.
