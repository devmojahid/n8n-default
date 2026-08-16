# Prompt-4 Security Audit Review — 2026-08-16

Evidence layer: `READ_ONLY_RUNTIME_AUDIT_REVIEW`.

## Fresh result

- Management route: `n8n-local`
- Target: `https://vibeacademy.cloud`
- Audit generated: `2026-08-16T17:57:59.884Z`
- Workflows scanned: `21`
- Summary: `0 critical`, `5 high`, `14 medium`, `1 low`
- Built-in n8n audit: `HTTP 403 / Forbidden`; a clean built-in audit is not claimed.
- No autofix, workflow activation, publication, credential mutation, Data Table
  mutation, provider call, or customer message was performed.

## High findings and scope review

The high findings are primarily the audit scanner's generic unauthenticated
webhook classification:

1. Active standalone Meta verification utility `N3Yfiqgo6ZvjpS3A`.
2. Active unrelated Messenger workflow `G7nZckgyM88Y468I`.
3. Active WhatsApp Gateway `xMlUjN9d6G1YGAuj`.
4. Two hardcoded-credit-card findings in inactive `TEST-03`.

The active WhatsApp Gateway is not being marked “audit clean.” Its inbound
POST path has `rawBody: true`, feeds the raw request to the App Secret HMAC
node, and routes through a signature gate that rejects missing or mismatched
`X-Hub-Signature-256` values before the business path. This is an
application-level Meta signature boundary that the generic n8n
“unauthenticated webhook” check does not model. Meta's maintained webhook
reference describes validating the POST signature with the raw payload and
App Secret:

- <https://whatsapp.github.io/WhatsApp-Nodejs-SDK/api-reference/webhooks/start/>
- <https://www.postman.com/meta/messenger-platform-api/folder/2w6m1c9/meta-webhooks>

The standalone verification utility and unrelated Messenger workflow remain
outside the WhatsApp Prompt-4 release scope. They are not auto-disabled here
because doing so would be an independent production mutation. The inactive
TEST-03 hardcoded test data remains inactive and is not used by the current
text pilot.

## Disposition

This review records a bounded audit interpretation and the remaining audit
limitations. It does not downgrade the reported high findings, does not prove
the built-in audit, and does not provide a substitute for a signed/unsigned
live webhook negative test or approved production acceptance. Prompt-4
production promotion remains gated by `P4-ACT-001` and version-bound
provider/customer evidence.

## Final P4-ACT-001 audit gate — 2026-08-16T18:33:30.967Z

The fresh audit result was re-read before the protected acceptance decision:

- `0 critical`, `5 high`, `14 medium`, `1 low`, `20 total` across `21`
  workflows.
- The built-in n8n audit still returned `HTTP 403 Forbidden`; no clean built-in
  audit is claimed.
- No workflow write, activation, publication, credential change, Data Table
  mutation, provider call, or customer message occurred.

Every high finding is mapped for this decision:

| Finding | Current classification | Decision |
|---|---|---|
| Active standalone Meta verification utility `N3Yfiqgo6ZvjpS3A` | `OUTSIDE_CURRENT_WHATSAPP_RELEASE` | Preserved; not auto-disabled because that would be an independent production mutation. |
| Active unrelated Messenger workflow `G7nZckgyM88Y468I` | `OUTSIDE_CURRENT_WHATSAPP_RELEASE` | Preserved; not part of the supervised WhatsApp text/product pilot. |
| Inactive `TEST-03` hardcoded credit-card finding 1 | `INACTIVE_TEST_ONLY` | No activation or use; retained as an audit limitation, not a production acceptance claim. |
| Inactive `TEST-03` hardcoded credit-card finding 2 | `INACTIVE_TEST_ONLY` | No activation or use; retained as an audit limitation, not a production acceptance claim. |
| Active WhatsApp Gateway `xMlUjN9d6G1YGAuj` generic unauthenticated-webhook finding | `APPLICATION_SIGNATURE_BOUNDARY_REVIEWED_NOT_AUDIT_CLEAN` | Fresh filtered workflow readback confirms `rawBody: true`, the App Secret HMAC node, and the signature gate before the business path. This explains why the generic heuristic does not model the Meta boundary, but the high finding remains reported and is not marked resolved. |

The active WA-01 finding is therefore a residual audit limitation, not a
hidden approval. The application-level raw-byte HMAC/signature gate remains
inherited and untouched. The exact P4-ACT-001 authorization is independently
invalid for the current V2 and canary drafts (recorded in the candidate and
Human Actions evidence); consequently the production branch remains stopped.

Disposition: `AUDIT_MAPPED_NO_CLEAN_AUDIT_CLAIM`; safe read-only and evidence
work is complete, but no production promotion or provider/customer acceptance
may proceed until a new exact approval packet covers the current candidate
versions.
