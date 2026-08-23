# Final release backup — 2026-08-22

Created before the first release-state write for the protected Golden cutover attempt.

## Fresh export

- Golden candidate `2pCu0eK2LPUGQngX`
- Draft version `e89e3de8-7830-41ff-a444-396da8295215`
- State: inactive/unpublished
- SHA-256 is recorded in `SHA256SUMS` after creation.

## Existing exact rollback exports

The unchanged rollback and candidate dependency exports are preserved in:

- `tasks/backups/final-workflow-before-change/`

That directory contains exact sanitized exports for the published rollback gateway/sender/error-handler, RF1 source, V2 candidate sender, candidate WA-03, and async projection. n8n version history remains available on the instance.

No credentials, Data Tables, Google Sheets, Meta settings, webhook URLs, executions, or customer state were modified.

