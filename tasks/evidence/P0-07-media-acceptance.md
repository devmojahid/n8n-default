# P0-07 — Media candidate acceptance decision

Status: `READY_FOR_APPROVAL`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13 (Prompt 1D continuation)

## Current candidate inventory

The approved local `n8n-local` MCP was healthy and the following candidates
were re-read without activation:

| Role | Workflow ID | Active | Nodes | Current draft evidence |
| --- | --- | ---: | ---: | --- |
| Phase-3 WA-01 media gateway | `c4ln9FOjjUP30MsP` | no | 90 | `2b233383-3dc8-4f65-a4e5-4b0d7b6e1bc5` |
| SUB-2 media understanding | `6Ge4MJ3DgB9xKEYo` | no | 65 | `d0fcdb01-92a2-4902-984c-15fb94345d1d` |
| Provider harness | `GRGbbZQ8BNJbZqgt` | no | 16 | `ced3a2ec-30a1-425a-a316-0e5f0bd1e794` |
| Config/products candidate | `zmfxTteR1sTrjvvX` | no | 14 | `4032bcee-35c5-4865-8593-ac4fc2926ea8` |

Only the inactive Phase-3 gateway draft was changed for this issue: its
staging `⏳ Debounce.amount` is now numeric `8` so strict validation can run.
It was not activated or published. Production workflows were not changed.

## Safeguards re-read

The inactive candidate includes deterministic input/model/provider allowlists,
media URL retrieval with retry, binary download, MIME/signature/size/codec
validation, OpenAI transcription/vision paths, bounded Gemini fallback,
binary reattachment, normalized result/failure contracts, and product image
validation. These are structural safeguards, not proof that each provider
accepts the configured model or every advertised customer format.

## Tests and validation

Current repository test:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-phase3-offline.mjs
```

Result: `62` passed. It covers current Phase-3 structure and deterministic
offline behavior without provider/customer side effects.

Current n8n-local strict validation:

- SUB-2: 0 errors, 36 warnings, 0 invalid connections;
- Phase-3 WA-01: 0 errors, 30 warnings, 0 invalid connections after the
  inactive-candidate-only numeric debounce correction. The value `8` is a
  staging-safe validation value, not an approved production debounce policy.

Historical isolated provider-harness execution IDs remain historical evidence
only: `6022030`, `6022033`, `6022041`, `6022043`, `6022021`, `6022360`,
`6038198`, and `6038404`. They do not prove current real WhatsApp acceptance.

## Acceptance classification

This candidate is ready for an explicitly approved media canary review, not
production media acceptance. The remaining gates are:

- real WhatsApp voice note;
- real Bangla voice note if advertised;
- real image and image-plus-caption;
- customer-visible response and text regression;
- timeout, retry, provider-unavailable, invalid media, and cleanup behavior;
- privacy/execution-retention inspection;
- explicit approval before activation or real customer messaging.

No real WhatsApp media was sent in this remediation. Therefore this record
does not claim `CLOSED`, `PRODUCTION_RUNTIME_PROVEN`, or media production.

## Rollback

The inactive candidate correction is reversible by restoring its pre-change
draft/export (`a4003cc7...` / `0b37f8d2...`) or discarding the candidate. All
media candidates remain inactive. The golden baseline under
`real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/` remains
the rollback reference for the active text system.

## Prompt 1F current-pilot disposition — 2026-08-13

The owner has not requested a media production launch in this reconciliation.
All Phase-3 workflows remain inactive. The 62/62 offline suite, provider
harness evidence, zero-error strict candidate validation, and HMAC candidate
improvement are preserved. Real voice/image/Bangla-voice/customer-visible
acceptance is a deferred owner feature, not a blocker for explicitly labeling
the current release as text-only; it must not be called production-accepted.
