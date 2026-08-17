---
name: safe-change-protocol
description: Safe implementation protocol for bounded automation changes: inactive/staging first, minimum diff, readback, validation, tests, rollback, and no production activation without explicit approval.
compatibility: opencode
metadata:
  layer: implementation
---

## Before write
- Exact workflow/package/artifact ID.
- Exact active/published/draft state.
- Backup/rollback pointer.
- Named issue and acceptance criteria.
- Unexpected drift check.

## Write
- Prefer inactive/staging copy.
- One bounded issue/class at a time.
- Use dry-run/validate-only when available.
- No unrelated refactor.

## After every important write
1. Re-read exact artifact.
2. Verify version/hash.
3. Validate structure/schema.
4. Inspect changed connections/expressions/code.
5. Run targeted tests.
6. Run affected regressions.
7. Record sanitized evidence.

## Never
- treat save/validation as acceptance;
- push Git;
- hard reset or clean unfamiliar files;
- activate/publish production without current explicit authorization;
- reuse stale version-bound approval after a functional change.
