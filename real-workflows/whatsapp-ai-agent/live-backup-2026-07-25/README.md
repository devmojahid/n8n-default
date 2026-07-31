> # ⛔ DO NOT RESTORE THESE FILES
> Superseded by `../v1.1.1/` (2026-07-28). Restoring any file here REINTRODUCES fixed bugs:
> the `$env` Signature-Gate crash, the empty Sheets `columns.schema`, the null-wa_id Touch
> State write, the broken `Record wamid → Bot On?` chain, the open unsigned-request lane,
> and the Mark Merged filter bug — and drops WA-04's cache-erasure guards. Historical
> reference ONLY.

# Live workflow backup — 2026-07-25

These are **verbatim exports of the live WhatsApp AI Agent workflows as they existed on
2026-07-25, taken BEFORE the Signature Gate fix was applied.**

They are the **rollback source**. If a fix goes wrong, restore from here.

Exported read-only via the n8n-mcp tool `n8n_get_workflow` (mode `full`). No workflow on the
n8n instance was created, updated, activated, or deleted during this export.

## Files

| File | Workflow ID | Nodes | Connection keys |
|---|---|---|---|
| `WA-01-gateway-brain.json` | `xMlUjN9d6G1YGAuj` | 62 | 45 |
| `WA-01-gateway-brain.PUBLISHED-6fa59af9.json` | `xMlUjN9d6G1YGAuj` (published version) | 62 | 45 |
| `SUB-1-send-message-paced.json` | `UauPWBGKfCHRD2SH` | 14 | 10 |
| `WA-04-config-sync.json` | `9nj2rDvOxQkRP0IO` | 11 | 9 |
| `WA-03-error-handler.json` | `Mpjm0J2RnXZV1azn` | 9 | 6 |
| `WA-05-maintenance.json` | `SFTYrhPr2xQKvFuf` | 5 | 3 |

All node counts match the expected counts. All connection references resolve to existing nodes
(no dangling wires in any export).

## Draft vs published — read this before rolling back

The instance uses n8n's draft/publish model. `mode: "full"` returns the **draft** (latest saved
edits); the **published** graph is what actually runs.

- **WA-01 is the only workflow where draft ≠ published.**
  - draft `versionId` `cf977f50-3653-43c7-8b09-67a712bc6a47` (workflow `updatedAt` 2026-07-25T14:31:43Z)
  - published `activeVersionId` `6fa59af9-a7b0-4f8a-a45e-dbb61a6ad443` (published 2026-07-25T14:08:57Z)
  - The **only** difference is the `🛂 Signature Gate` node (`n8n-nodes-base.switch`): both of its
    rules carry `typeValidation: "strict" / version: 3` in the draft, versus
    `typeValidation: "loose" / version: 2` in the published, currently-running version.
    Everything else — all 62 nodes, all 45 connection keys — is identical.
  - In other words: an **unpublished Signature Gate edit already sits in the draft**. Roll back
    with the file that matches your intent:
    - `WA-01-gateway-brain.json` — the draft as of the export (contains that unpublished edit).
    - `WA-01-gateway-brain.PUBLISHED-6fa59af9.json` — the graph that was actually serving traffic.
      Its Signature Gate parameters are transcribed verbatim from `n8n_get_workflow` mode `active`;
      every other node and the whole `connections` object are byte-identical to the draft export.
- SUB-1, WA-03, WA-04 and WA-05 all have `versionId == activeVersionId`, so their single export is
  both the draft and the published graph.

## Credentials

Credential **IDs** are referenced by these exports; credential **secrets are not contained in
them**. Restoring a workflow re-links it to the credentials already stored in the instance —
it does not restore, move, or expose any secret. Credential IDs appearing here:

- `eL36ihFfPyij7xSw` — WhatsApp Token (httpHeaderAuth)
- `jnKP6PWu3U9WFcVF` — WhatsApp App Secret (crypto)
- `XajpUM4Odwj70KOy` — Google Sheets account (googleSheetsOAuth2Api)
- `8hpfrNbT6MvdLawl` — OpenAI account 156 (openAiApi)

The Meta App Secret lives in the `WhatsApp App Secret` Crypto credential (`jnKP6PWu3U9WFcVF`) and is not contained in these files.
