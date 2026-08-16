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
