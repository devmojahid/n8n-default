# P0-07 — Media candidate acceptance decision

Status: `READY_FOR_APPROVAL`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Current candidate inventory

The approved local `n8n-local` MCP was healthy and the following candidates
were re-read without activation:

| Role | Workflow ID | Active | Nodes | Current draft evidence |
| --- | --- | ---: | ---: | --- |
| Phase-3 WA-01 media gateway | `c4ln9FOjjUP30MsP` | no | 90 | `0b37f8d2-7f3a-4705-ada7-5f7c7513c691` |
| SUB-2 media understanding | `6Ge4MJ3DgB9xKEYo` | no | 65 | `d0fcdb01-92a2-4902-984c-15fb94345d1d` |
| Provider harness | `GRGbbZQ8BNJbZqgt` | no | 16 | `ced3a2ec-30a1-425a-a316-0e5f0bd1e794` |
| Config/products candidate | `zmfxTteR1sTrjvvX` | no | 14 | `4032bcee-35c5-4865-8593-ac4fc2926ea8` |

No workflow was activated, published, deleted, or otherwise changed for this
issue.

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
- Phase-3 WA-01: 1 pre-existing error on `⏳ Debounce` (`amount` is a string,
  expected number), 30 warnings, 0 invalid connections. This baseline issue
  was not changed under P0-07.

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

No runtime change was made. All candidates remain inactive. The golden baseline
under `real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/`
remains the rollback reference for the active text system.
