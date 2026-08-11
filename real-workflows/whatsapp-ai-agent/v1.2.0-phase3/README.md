# Phase 3 candidate — checkpoint 2026-08-01

This folder is a candidate build, not the production recovery source. Production WA-01
`xMlUjN9d6G1YGAuj` remains active and unchanged.

## Live now, inactive after isolated tests

- SUB-2 Understand Media: `6Ge4MJ3DgB9xKEYo`, 65 nodes. Structural validation passed with
  zero errors/warnings. Synthetic OGG/Opus and a non-customer JPEG passed the real Meta
  upload/download path with OpenAI (audio harness `6022041`, SUB-2 `6022043`; image harness
  `6022030`, SUB-2 `6022033`). Direct Gemini audio `6022021` and image `6022360` also passed;
  the final image run ended with `finishReason=STOP`. Forced credential-free OpenAI 503 tests
  proved STT fallback (`6038198`, child ref `6038202`) and vision fallback (`6038404`, child
  ref `6038407`).
- WA-01 Gateway + Brain Phase 3: `c4ln9FOjjUP30MsP`, 90 nodes, inactive. Production WA-01
  remains active and unchanged.
- WA-04 Config + Products: `zmfxTteR1sTrjvvX`. Execution `6021235` succeeded. Google Sheets
  authentication and all four tab reads worked. Products contained only inactive sample rows,
  so the guard correctly preserved the prior cache.

## Local artifacts

- `WA-01-gateway-brain-media.json`: 90-node live-derived inactive workflow.
- `SUB-2-understand-media-gemini-candidate.json`: deploy payload for the live 65-node Google
  Gemini binary-audio and binary-image fallback, strict transient-only routing, one bounded
  retry, normalized text-only output, and the credential reference.
- `../scripts/test-phase3-offline.mjs`: 62/62 checks pass, including the live-equivalent
  provider harness structure and credential-reference safety checks.
- `SUB-2-understand-media.json`, `WA-01-gateway-brain-media.json`,
  `WA-04-config-sync-products.json`, and `TEST-03-provider-harness.json` are exact live-draft
  exports refreshed after the 2026-08-01 MCP reset. All four record `active:false`.

The owner created `Google Gemini Phase 3` on 2026-08-01. The API key remains only in n8n
Credentials. `gemini-3.6-flash` accepted both generated OGG/Opus speech and the official
non-customer JPEG. The Config cache still lacks `geminiConfigured=true`; do not enable it or
cut over until real WhatsApp media and induced-fallback tests pass.

## Required before cutover

1. Run one real WhatsApp message at a time: English text, Bangla text, English voice, Bangla
   voice, image without caption, image with caption, and burst combinations.
2. Add real active Products rows with deterministic IDs, stock, and trusted HTTPS JPEG/PNG
   URLs. Keep the inactive `__SYNC_OK__` control row.
3. Replace the Config `businessInfo` placeholder.
4. Run every Phase-3 acceptance test plus the text/quick/Bangla/memory/opt-out/handoff
   regression set with execution IDs.
5. Only then preserve production as rollback, cut over, run one text and one media smoke test,
   export live again, and confirm parity.

## Provider defaults in this candidate

- STT primary: OpenAI `gpt-transcribe`; emergency rollback: native `whisper-1`.
- Vision primary: OpenAI `gpt-5.6-luna` with low detail and `store:false`; isolated live
  account acceptance passed.
- Gemini fallback: native n8n Google Gemini binary-media operations with
  `gemini-3.6-flash`; isolated live audio/image acceptance passed. Vision uses a 4096-token
  ceiling because lower ceilings returned `MAX_TOKENS` during the account test. Both complete
  OpenAI-transient-error → Gemini handoffs passed after correcting binary MIME reattachment.
