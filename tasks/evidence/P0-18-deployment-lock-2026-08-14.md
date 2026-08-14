# P0-18 Deployment Lock Evidence — 2026-08-14

Status: `CLOSED` for the repository-side control and current live-parity gate; it does not authorize production publish/activation.

## Before / after

- Before: `release-manifest.json` contained a useful Prompt-1 baseline but did not mechanically require fresh live parity or classify every tracked production/candidate/test workflow for a protected write. Its current rollback pointer also retained an older Prompt-1 active version value.
- After: `release-manifest.json` contains `deployment_lock`, current production/candidate/utility classifications, expected active/published/draft pointers, required rollback paths, a fresh parity evidence path, and explicit `automatic_publish=false` / `automatic_activation=false` rules.
- The current WA-01 pointer is `8b585104-c136-401b-9cce-c1555202d3c0`; the older `d3c83768-9f9b-4b54-a378-f0a068ad5ebd` value remains only as historical Prompt-1 evidence.

## Live evidence

`tasks/evidence/PROMPT-2-LIVE-PARITY-2026-08-14.json` records a fresh `n8n-local` health/parity pass against `https://vibeacademy.cloud`: 17 total workflows, 7 active, 10 inactive, no archived workflows; tracked production versions and candidate inactive states match the lock. Installed n8n server version remains `UNKNOWN`.

The parity file deliberately contains no credential values, phone numbers, customer messages, provider payloads, or Data Table secret values. Exact live body hashes were not fabricated; repository export hashes are used as rollback-artifact hashes, while version/state parity is checked from live MCP reads.

## Deterministic tests

Command: `node real-workflows/whatsapp-ai-agent/scripts/test-prompt2-deployment-lock.mjs`

- Protected baseline: PASS.
- Wrong immutable workflow ID: FAIL closed.
- Changed artifact hash: FAIL closed.
- Unexpected active candidate: FAIL closed.
- Missing rollback artifact: FAIL closed.
- Wrong target environment: FAIL closed.
- Stale parity evidence: FAIL closed.
- Explicit `--manifest-only`: PASS as `PASS_MANIFEST_ONLY`, with a warning that it is not protected deployment proof.

No n8n workflow, credential, Meta setting, webhook, activation, or customer state was changed.

## Remaining limitation

The lock is repository-side. It does not itself call `n8n-local`; the protected operator procedure must run a fresh health check and produce current parity evidence before any protected write. Exact live workflow-body SHA-256 remains an evidence limitation.
