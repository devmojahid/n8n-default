# P0-09 — PII and execution-retention matrix

Status: `BLOCKED_OWNER`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Scope and decision limits

This is a technical minimization matrix for Prompt 1. It does not invent a
legal retention period. Where a period depends on law, contract, tax,
support, fraud, or business policy, the cell says `OWNER/LEGAL DECISION`.

The approved local `n8n-local` MCP was re-read on 2026-08-13. Active production
workflows currently report `saveManualExecutions: true`, `binaryMode: separate`,
and no explicit workflow-level `saveDataSuccessExecution` or
`saveDataErrorExecution` override in the returned settings. The instance-level
effective retention/pruning policy therefore remains `UNKNOWN` from this
evidence. Inactive Phase-3 candidates explicitly report
`saveDataSuccessExecution: none`, `saveDataErrorExecution: none`, and
`saveManualExecutions: false`; this is candidate evidence only.

## Matrix

| Data class | Current/relevant location | Minimum necessary fields | Retention decision | Access/redaction | Deletion mechanism | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Phone/customer identifier | `wa_state`, `wa_buffer`, `wa_handoffs`, Sheets logs, execution items | Scoped pseudonymous customer key; raw phone only where provider addressing requires it | OWNER/LEGAL DECISION; minimize raw phone exposure | Operator/provider access only; hash in diagnostics | Table/Sheet deletion or provider-supported erasure workflow | `OWNER DECISION` |
| Raw inbound message | Webhook execution data, `wa_buffer.content`, memory/log paths | Processed text only while required; event key and metadata thereafter | Shortest operational window; exact period OWNER/LEGAL DECISION | Never place in remediation artifacts; redact logs | Execution pruning plus buffer/state cleanup | `TECHNICAL GAP` |
| AI prompt | Execution data, provider trace | Grounding/policy inputs needed to reproduce a bounded failure; no unnecessary raw history | OWNER/LEGAL DECISION; prefer redacted/hashed trace | Restrict operator access; remove customer text from alerts | Execution pruning/provider retention controls | `TECHNICAL GAP` |
| AI response | Execution data, Sheets conversation log | Final response, result class, provider/model metadata if needed | OWNER/LEGAL DECISION | Redact PII from alerts and audit evidence | Execution pruning and log deletion | `TECHNICAL GAP` |
| Voice binary | n8n binary data during inactive SUB-2 path, provider upload | Binary only for the active processing attempt | Delete immediately after normalized result/failure unless approved exception | No repository/provider trace copy by default | Binary cleanup node plus execution pruning | `CANDIDATE TO VERIFY` |
| Transcript | SUB-2 normalized result, memory/logs | Transcript only if needed for current turn/support; otherwise derived intent | OWNER/LEGAL DECISION | Redact identifiers; no raw provider URL | State/memory/log deletion | `OWNER DECISION` |
| Image binary | n8n binary data during inactive SUB-2 path | Binary only for validation/provider attempt | Delete immediately after result/failure unless approved exception | No repository/provider trace copy by default | Binary cleanup plus execution pruning | `CANDIDATE TO VERIFY` |
| Image analysis | SUB-2 result and downstream prompt | Observable facts needed for current turn; avoid unnecessary descriptions | OWNER/LEGAL DECISION | Treat image text as untrusted input; redact PII | State/log cleanup | `OWNER DECISION` |
| Lead details | WA-01 lead branch and Google Sheets | Explicitly consented lead fields required for follow-up | OWNER/LEGAL DECISION and purpose limitation | Restricted operator access; no raw chat copy | Sheet deletion/export process | `OWNER DECISION` |
| Delivery/status metadata | `wa_message_status`, execution items | Event key, provider message ID, status, timestamps, error code | Minimum support/reconciliation period; OWNER/LEGAL DECISION | Provider/admin access; no message body | Table cleanup and execution pruning | `TECHNICAL + OWNER` |
| Errors | `wa_errors`, WA-03 execution | Workflow/node, safe code/class, correlation ID, disposition | Enough for bounded incident response; OWNER/LEGAL DECISION | No raw customer text/token; typed envelope required | Error table cleanup and pruning | `TECHNICAL GAP` |
| Idempotency keys | `wa_dedupe`, future inbox/outbox | Event/outbound key, status, timestamps, attempts | Long enough to cover provider retry/replay horizon; confirm with owner | Non-content operational data | Bounded cleanup after replay horizon | `TECHNICAL GAP` |
| Consent/suppression | `wa_state` and future P0-13 registry | Customer key, category, source/time, suppression state | OWNER/LEGAL DECISION | Restricted access; no free-text evidence | Controlled erasure while preserving required audit proof | `FUTURE P0-13` |
| Handoff records | `wa_handoffs`, `wa_state` | Case/event key, customer key, status, assignment, timestamps | OWNER/LEGAL DECISION | Minimize `message_preview`; restrict access | Table cleanup/erasure workflow | `TECHNICAL + OWNER` |

## Immediate technical controls

- Active production retention settings were not changed in this prompt.
- Inactive Phase-3 candidates already disable success/manual execution saving;
  that candidate setting is not a production change or proof of instance-wide
  pruning.
- The remediation state, release manifest, scripts, and evidence are scanned
  by:

  ```text
  node real-workflows/whatsapp-ai-agent/scripts/audit-prompt1-retention-artifacts.mjs
  ```

- No raw customer payload, credential value, or real media fixture was added
  to the repository.
- Binary cleanup and provider-side trace deletion still require candidate
  runtime inspection; `binaryMode: separate` is not itself a deletion proof.

## Why this remains blocked

The owner/legal retention decisions are missing, and the live instance-level
effective execution pruning policy was not exposed by the approved read-only
evidence. Changing active production retention can affect incident recovery
and requires approval. P0-02/P0-03/P0-08 also need to define minimized inbox,
outbox, and typed-error records before a complete end-to-end policy can be
verified.

## Rollback

No runtime setting or workflow was changed. The existing active settings and
golden baseline remain rollback state. The matrix is documentation only.

## Prompt 1F current-pilot disposition — 2026-08-13

Technical minimization is documented, but no live retention setting was
changed. Active workflows report `saveManualExecutions: true`; effective
instance-wide success/error pruning remains unknown from the approved
read-only route. Inactive media candidates use minimized execution settings,
but that is not production proof.

Practical pilot policy: do not copy raw customer messages/media/secrets into
Git or evidence; retain only the minimum operational state needed for the
supervised session; strip media after candidate processing; keep error rows
redacted; and use pruning only after the owner/legal retention period is
selected. Any live retention change requires the exact proposed setting,
debugging/recovery tradeoff, approval, and rollback. No legal period is
invented here.
