# Facebook Messenger Customer Automation — v1.0.0 Candidate

Live workflow: `FB Messenger · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`

- n8n workflow ID: `egAVDlpmlUKA9Tjv`
- Live draft version readback: `67223b7c-6606-4840-a604-1e67503346c0`
- State: inactive; not published or activated
- Webhook path: `fb-messenger-v1`
- Graph shape: one workflow, 66 enabled nodes, 84 valid connections
- Child workflows: 0
- PostgreSQL nodes: 0
- Sticky notes: 0

## Scope

This candidate carries the applicable WhatsApp Golden business behavior into a
single Messenger graph while keeping Messenger transport and identity
channel-specific:

- GET verification and raw-body POST HMAC gate
- safe expansion of every Page entry and messaging event
- Page ID, PSID, event key, trace ID, timestamp, and turn context
- duplicate/no-amplification gate using the existing `wa_dedupe` table
- shared `wa_config_cache` snapshot, Google Sheet business data, AI model,
  memory, structured output, quick replies, opt-out, admin commands, human
  handoff, provider-result checks, and logging
- Messenger Page-ID Send API envelope with one logical reply attempt
- delivery/read status persistence and explicit failure/no-send outcomes

The existing table columns named `wa_id` and `wamid` are used only as
backward-compatible storage fields containing channel-qualified values such as
`messenger:<page_id>:<psid>` and `messenger:<page_id>:<mid>`. Messenger
payloads do not use WhatsApp transport fields.

## Required owner setup

The workflow is intentionally inactive and the channel switch defaults to
false.

1. Attach a dedicated n8n Crypto credential named `Messenger App Secret` to
   `02 · Messenger Verify HMAC` and `08 · Messenger POST HMAC`. The live
   credential-management route was unavailable during the build, so no
   WhatsApp crypto credential is shared.
2. Privately compute the lowercase hex HMAC-SHA256 digest of the approved
   Messenger verify token using that App Secret. Store only that 64-character
   digest as `messengerVerifyTokenHmac` in the approved config/cache source;
   never store or paste the raw verify token in this repository or workflow.
3. Add and sync the non-secret Messenger config keys
   `messengerOn`, `messengerPageId`, `messengerGraphApiVersion`,
   `messengerWebhookPath`, and `messengerAdminPsid` in the existing Config
   source. Do not overwrite WhatsApp keys.
4. Verify the existing Messenger-specific Page access-token credential
   reference `messenger-mybiz-bot`; replace it in the UI only if the owner
   confirms it is not the approved Page token.
5. Configure the Meta callback URL with the production n8n webhook URL ending
   in `/webhook/fb-messenger-v1`, subscribe the approved Page to
   `messages`, and complete the bounded owner acceptance before activation.

No activation, Page subscription change, live customer send, or production
publication was performed.

## Guarantees and limits

- Invalid GET verification and invalid POST signatures stop before business
  processing.
- Batch entries remain separate by item and customer key.
- The provider result is successful only when the HTTP result is 2xx and both
  `message_id` and `recipient_id` are present.
- Generic provider errors are not automatically retried.
- Existing Data Table support provides a deterministic best-effort
  row-exists/row-not-exists gate, not a race-safe exactly-once guarantee:
  `BEST_EFFORT_NOT_EXACTLY_ONCE`.
- Live provider delivery, Meta acceptance, Page permissions, credentials,
  customer acceptance, and production readiness remain unproven until the
  bounded owner test.

## Validation

The final live structural validation returned valid=true with 0 errors,
0 warnings, 84 valid connections, and 148 expressions checked. Finite
in-memory fixtures covered GET valid/invalid decisions, POST signature
valid/invalid decisions, two-entry identity preservation, Messenger-only
outbound shape, provider success/failure classification, stable redelivery
keys, and operator/customer separation.

Official contract references:

- https://www.postman.com/meta/messenger-platform-api/folder/22794852-b5d97624-14d8-4e67-a2e4-529add49ca58
- https://www.postman.com/meta/messenger-platform-api/documentation/iyp204x/messenger-platform-api
