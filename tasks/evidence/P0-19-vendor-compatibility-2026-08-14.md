# P0-19 Vendor Compatibility Evidence — 2026-08-14

Status: `DEFERRED_FUTURE_ACCEPTED_RISK` / `STATIC_PRESENT` for the non-mutating register and checker. Production model/API configuration was not changed; installed n8n server version remains UNKNOWN until owner-controlled VPS/container access.

## Current result

- Current configured values were reconciled from the live `n8n-local` cache/graph without copying credentials or customer data.
- Installed n8n server version is `UNKNOWN`. The healthy `n8n-local` control-plane version `2.69.0` is recorded separately and is not used as the server version.
- Graph API `v25.0` is configured and runtime-present in the cache. Direct official version-support/deprecation confirmation was not available from the accessible official Meta search during this pass, so the register deliberately records `CONFIGURED_RUNTIME_PROVEN_PUBLIC_SUPPORT_UNCLEAR`; no upgrade was performed.
- OpenAI `gpt-5.4-mini`, `gpt-5.4-nano`, and `whisper-1` are listed by current official OpenAI model pages/catalogues. A current active WA-01 execution resolved the configured chat path to `gpt-5.4-mini` and completed the AI/structured-output path, so that chat model is `ACCOUNT_RUNTIME_PROVEN / PUBLIC_DOCUMENTATION_SUPPORTED`; utility, vision, and transcription account/runtime proof remains unclaimed.
- The inactive Phase-3 model values remain inactive. Current official OpenAI material lists GPT-5.6 Luna, and current official Gemini material lists `gemini-3.6-flash`; neither fact authorizes activation or a production model change.
- Google Sheets quota behavior is documented by Google; current account headroom remains unknown. The current pilot stays within the owner-approved Sheets/Data Table architecture.

## Recurring process

`check-vendor-compatibility.mjs` is a safe local checker. It detects missing components, stale verification, explicit deprecation, and runtime/public mismatches. It reports unknown states without fabricating a value. It never calls a provider, edits a workflow, changes a model, or auto-upgrades production. The operator cadence is 30 days and before a material migration.

Required process:

1. Run the checker and review `UNKNOWN`/stale/deprecated/mismatch output.
2. Re-check the authoritative source and account/runtime evidence for each flagged item.
3. Test any migration in an inactive/staging path.
4. Obtain approval before changing production.

## Research record

| Source | Accessed | Fact used | Authority / consequence |
|---|---:|---|---|
| [Meta WhatsApp Business Policy](https://whatsappbusiness.com/policy/) | 2026-08-14 | Policy and opt-out restrictions remain relevant to the current messaging surface. | Official policy; do not loosen suppression or claim immunity from restrictions. |
| [Meta-maintained WhatsApp Business Platform Postman overview](https://www.postman.com/meta/whatsapp-business-platform/overview) | 2026-08-14 | Official collection is the maintained reference surface used for WhatsApp API examples. | Vendor-maintained reference; does not by itself prove this account's version entitlement. |
| [Meta webhook payload reference](https://www.postman.com/meta/whatsapp-business-platform/folder/tduohwq/webhook-payload-reference) | 2026-08-14 | Webhook metadata and status values include `phone_number_id`, `sent`, `delivered`, `read`, and `failed`. | Vendor-maintained reference; used for P0-17/P0-19 schema checks. |
| [OpenAI model catalogue](https://developers.openai.com/api/docs/models/all) | 2026-08-14 | Current model catalogue includes GPT-5.4 family, GPT-5.6 variants, and transcription models. | Official documentation; public listing is not account access proof. |
| [OpenAI GPT-5.4 nano](https://developers.openai.com/api/docs/models/gpt-5.4-nano) | 2026-08-14 | `gpt-5.4-nano` is documented as a current model with rate-limit/snapshot information. | Official model page; no automatic replacement. |
| [OpenAI Whisper](https://developers.openai.com/api/docs/models/whisper-1) | 2026-08-14 | `whisper-1` is documented for transcription. | Official model page; media remains deferred. |
| [Google Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | 2026-08-14 | `gemini-3.6-flash` is documented as a current stable model. | Official model page; inactive candidate only. |
| [Gemini deprecations](https://ai.google.dev/gemini-api/docs/deprecations) | 2026-08-14 | Reviewed deprecation/shutdown information for current Gemini models. | Official documentation; no automatic migration. |
| [Google Sheets API limits](https://developers.google.com/workspace/sheets/api/limits) | 2026-08-14 | Per-minute quota, 429, batching, and exponential-backoff behavior. | Official API limits; used to bound P0-12/P0-16 claims. |
| [n8n workflow documentation](https://docs.n8n.io/workflows/) | 2026-08-14 | Draft/published workflow behavior and history are release controls. | Official n8n documentation; MCP control-plane version is kept separate from server version. |

## Tests

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-vendor-compatibility.mjs`

Result: five fixture families passed: supported/current, unknown identification, explicit deprecation failure, runtime/public mismatch failure, and stale timestamp failure. `automatic_changes=false` remains enforced.

## 2026-08-15 current-pilot scope freeze

The installed n8n server version remains UNKNOWN. The owner does not
currently have VPS/container access, so P2-ACT-006 is NOT_REQUIRED for the
current pilot and is deferred until OWNER-CONTROLLED VPS/HOSTING ACCESS
AVAILABLE. MCP/control-plane 2.69.0 is not server-version evidence. No
upgrade or model/API change was made. Future verification is tracked in
tasks/FUTURE-INFRASTRUCTURE-HARDENING.md.
