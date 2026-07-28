# n8n WhatsApp AI Agent — Professional Master Guide

**Edition:** 2026-07-27  
**Audience:** Complete beginner through production operator  
**Applies to:** Direct Meta WhatsApp Cloud API with n8n  
**Project covered:** `test-wa-01` on `vibeacademy.cloud`

> Read `01-META-WHATSAPP-MASTER-GUIDE.md` first. Meta owns the WhatsApp assets; n8n is the automation layer.

---

## How to use this guide

For a new system, read in order. For the current project, go directly to Chapter 20 after reading Chapters 1–3.

বাংলায় সহজ কথা:

- Meta receives and delivers WhatsApp messages.
- n8n decides what to do.
- Google Sheets controls editable business information.
- n8n Data Tables hold short-lived operational state.
- OpenAI creates an answer only when a quick reply does not match.

---

# Part I — Architecture

## Chapter 1 — What the system does

```text
Customer sends WhatsApp message
              │
              ▼
Meta Cloud API sends webhook
              │
              ▼
WA-01: verify → normalize → dedupe → gates → buffer
              │
              ├── quick reply found ───────────┐
              │                                │
              └── no quick reply → OpenAI ─────┤
                                               ▼
                                    SUB-1: typing + paced send
                                               │
                                               ▼
                                         Customer phone

Supporting workflows:
WA-04 → Google Sheets configuration cache
WA-03 → errors and admin alert
WA-05 → retention/cleanup
```

### 1.1 Why several workflows

Separating concerns makes the system easier to operate:

| Workflow | Responsibility |
|---|---|
| WA-04 | Configuration import only |
| SUB-1 | WhatsApp send behavior only |
| WA-03 | Error capture and alerting only |
| WA-05 | Retention and cleanup only |
| WA-01 | Inbound gateway and decision logic |

### 1.2 Source of truth

| Data type | Source |
|---|---|
| Meta asset IDs | Private asset register / Config |
| secrets | n8n Credentials or server secret manager |
| editable bot settings | Google Sheet `Config` |
| quick replies | Google Sheet `Quick_Replies` |
| knowledge | Google Sheet `Knowledge` and business info |
| transient state | n8n Data Tables |
| conversation/business logs | Google Sheets or production database |
| workflow source | n8n export/source control |

Secrets must never be stored in Google Sheets.

---

## Chapter 2 — Project naming and environments

### 2.1 Professional names

Use names that show environment and purpose:

```text
[PROD] WA-01 WhatsApp Gateway + Brain
[PROD] SUB-1 WhatsApp Send
[PROD] WA-03 Error Handler
[PROD] WA-04 Config Sync
[PROD] WA-05 Maintenance
```

### 2.2 Separate development and production

Best practice:

| Environment | Meta app/WABA/number | n8n project | data |
|---|---|---|---|
| Development | test assets | Dev project | test tables/sheet |
| Production | real assets | Prod project | production tables/sheet |

Do not test signature, deletion or bulk-send changes on the only production number.

### 2.3 One browser-tab rule

Close an n8n workflow editor tab when you are not actively using it. A stale tab can save an older workflow over newer changes.

Before editing:

1. close duplicates;
2. refresh the workflow list;
3. open one editor;
4. verify “last updated” time;
5. make the change;
6. save/publish;
7. close the tab.

---

# Part II — Install and secure n8n

## Chapter 3 — Choose hosting

### 3.1 n8n Cloud

Use n8n Cloud when you want managed infrastructure, upgrades and a public webhook domain.

### 3.2 Self-hosted

Use self-hosting when you can manage:

- HTTPS and DNS
- database
- backups
- upgrades
- monitoring
- email/authentication
- secrets
- capacity

The current `vibeacademy.cloud` instance is already reachable over HTTPS, so do not reinstall it just to finish the WhatsApp bot.

---

## Chapter 4 — Self-hosted production baseline

This chapter is for future deployments. Skip destructive server changes on the current instance unless a backup and maintenance window exist.

### 4.1 Required components

Recommended production baseline:

```text
DNS
  → HTTPS reverse proxy/load balancer
  → n8n
  → PostgreSQL
  → backup storage
```

At higher scale:

```text
Main n8n + workers + Redis queue + PostgreSQL
```

### 4.2 Stable public URL

Set n8n’s public webhook/base URL correctly. A Meta callback must not point to:

- localhost
- a temporary tunnel
- a test webhook URL
- a URL protected by an interactive login

### 4.3 Encryption key

Use a strong, persistent n8n encryption key and back it up securely. Losing it can make stored credentials unusable.

Never casually change the encryption key on an existing production instance.

### 4.4 Database

Prefer PostgreSQL for production. Back up both:

- database
- encryption key and deployment configuration

A database backup without the encryption key may not restore usable credentials.

### 4.5 Timezone

Set the instance/workflow timezone intentionally. For this project:

```text
Asia/Dhaka
```

Timezone affects schedules, follow-ups, cleanup and quiet hours.

### 4.6 Execution retention

Configure a retention policy appropriate for privacy and debugging. Do not keep full message payloads forever merely because storage is available.

Decide:

- successful execution retention
- failed execution retention
- binary-data retention
- application log retention
- conversation-log retention

### 4.7 Updates

Before an n8n upgrade:

1. read release notes;
2. back up database and configuration;
3. export critical workflows;
4. test in non-production;
5. check community-node compatibility;
6. schedule a rollback window.

### 4.8 Security audit

Run n8n’s supported security audit periodically. Review:

- unprotected webhooks
- risky nodes
- outdated instance
- missing security settings
- unsafe credentials

### 4.9 Access

- Give each human a separate account.
- Use least privilege and projects.
- Remove old users.
- Do not share the owner login.
- Review shared workflows because editors may be able to use attached credentials.

---

## Chapter 4A — Fresh self-host installation runbook

> Skip this chapter for the existing `vibeacademy.cloud` instance. It is a reusable future-build procedure. Do not replace a working installation during WhatsApp troubleshooting.

### 4A.1 Prepare

You need:

- Linux server with a supported Docker installation;
- public domain such as `n8n.example.com`;
- DNS A/AAAA record pointed to the server;
- firewall allowing HTTPS;
- SMTP or another recovery/notification plan;
- password manager;
- backup destination.

Estimate capacity from executions, AI latency, binary data and retention—not only user count.

### 4A.2 Choose and pin a version

Read n8n’s release notes and choose an explicit tested version:

```text
n8nio/n8n:<PINNED_N8N_VERSION>
```

Do not use an unreviewed floating `latest` tag in production.

### 4A.3 Create secrets

Generate separate strong values for:

- PostgreSQL password;
- n8n encryption key;
- instance owner password;
- backup encryption.

Store them in a password manager/server secret mechanism. Do not paste real values into the Compose file or Git.

### 4A.4 Compose pattern

This is a learning template; compare it with current official n8n Docker documentation before deployment:

```yaml
services:
  postgres:
    image: postgres:<PINNED_POSTGRES_MAJOR>
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${N8N_DB_USER}
      POSTGRES_PASSWORD: ${N8N_DB_PASSWORD}
      POSTGRES_DB: ${N8N_DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${N8N_DB_USER} -d ${N8N_DB_NAME}"]
      interval: 10s
      timeout: 5s
      retries: 10

  n8n:
    image: n8nio/n8n:<PINNED_N8N_VERSION>
    restart: unless-stopped
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      DB_TYPE: postgresdb
      DB_POSTGRESDB_HOST: postgres
      DB_POSTGRESDB_PORT: 5432
      DB_POSTGRESDB_DATABASE: ${N8N_DB_NAME}
      DB_POSTGRESDB_USER: ${N8N_DB_USER}
      DB_POSTGRESDB_PASSWORD: ${N8N_DB_PASSWORD}
      N8N_ENCRYPTION_KEY: ${N8N_ENCRYPTION_KEY}
      N8N_HOST: ${N8N_DOMAIN}
      N8N_PORT: 5678
      N8N_PROTOCOL: https
      N8N_EDITOR_BASE_URL: https://${N8N_DOMAIN}
      WEBHOOK_URL: https://${N8N_DOMAIN}/
      N8N_PROXY_HOPS: 1
      GENERIC_TIMEZONE: Asia/Dhaka
      TZ: Asia/Dhaka
      N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS: "true"
    volumes:
      - n8n_data:/home/node/.n8n
    expose:
      - "5678"

volumes:
  postgres_data:
  n8n_data:
```

Do not expose port 5678 directly to the internet when a reverse proxy is handling HTTPS.

### 4A.5 Environment file

Use a private environment/secret mechanism for values such as:

```text
N8N_DOMAIN=n8n.example.com
N8N_DB_NAME=n8n
N8N_DB_USER=n8n
N8N_DB_PASSWORD=<STRONG_RANDOM_VALUE>
N8N_ENCRYPTION_KEY=<LONG_RANDOM_VALUE>
```

Protect the file with restrictive permissions and exclude it from Git.

### 4A.6 Reverse proxy

A simple Caddy-style example:

```caddyfile
n8n.example.com {
    reverse_proxy n8n:5678
}
```

The exact upstream address depends on whether the proxy runs inside the same Docker network or on the host. Preserve forwarded host/protocol/client information according to n8n’s reverse-proxy documentation.

### 4A.7 First start

1. Validate the Compose configuration.
2. Start PostgreSQL and n8n.
3. Inspect logs for database/encryption errors.
4. Open the HTTPS domain.
5. Create the instance owner.
6. Verify timezone.
7. Create a harmless manual workflow.
8. Create a test webhook.
9. Confirm its production URL uses the public HTTPS domain.
10. Run the n8n security audit.

### 4A.8 Firewall and exposure

Expose only what is required:

- HTTPS from the internet;
- SSH only from controlled networks/IPs where practical;
- PostgreSQL and Redis privately;
- n8n port privately behind the proxy.

### 4A.9 Back up before building workflows

Create and test:

- scheduled PostgreSQL dump/snapshot;
- persistent-volume backup where required;
- secure encryption-key backup;
- Compose/configuration backup;
- workflow export/source-control process.

Test restore in a separate environment. A backup that has never been restored is only a hope.

### 4A.10 Upgrade runbook

1. Read release notes and breaking changes.
2. Back up database, configuration and encryption key.
3. Test the new pinned version separately.
4. Stop accepting risky changes during the window.
5. Update all n8n components to the same compatible version.
6. Run smoke tests: login, credential decrypt, Webhook, Sheets, OpenAI, Graph send.
7. Monitor.
8. Roll back application and database together if migration compatibility requires it.

### 4A.11 High availability/queue mode

Only add workers/Redis when the operational need is clear:

```text
webhook/main → Redis queue → n8n workers → PostgreSQL
```

Use the same encryption key and compatible n8n version on every component. Plan webhook processors, worker concurrency, binary-data storage and graceful deployment together.

Official references:

- [n8n Docker installation](https://docs.n8n.io/hosting/installation/docker/)
- [n8n Docker Compose server setup](https://docs.n8n.io/hosting/installation/server-setups/docker-compose/)
- [Configure webhook URLs behind a reverse proxy](https://docs.n8n.io/hosting/configuration/configuration-examples/webhook-url/)
- [Supported databases and settings](https://docs.n8n.io/hosting/configuration/supported-databases-settings/)
- [Queue mode](https://docs.n8n.io/hosting/scaling/queue-mode/)

---

# Part III — Credentials

## Chapter 5 — Credential inventory

The project needs:

| Credential | Type | Purpose |
|---|---|---|
| `WhatsApp Token` | Header Auth | Graph API calls |
| App Secret/HMAC credential | Crypto credential | webhook signature |
| Google Sheets account | Google OAuth/service credential | read/write control sheet |
| OpenAI account | OpenAI credential | AI reply |

### 5.1 Secret rule

Never put:

- System User token
- App Secret
- Google refresh token
- OpenAI API key

inside a Set/Edit Fields node, Code node, Google Sheet, workflow name, screenshot or exported Markdown.

---

## Chapter 6 — Create the WhatsApp token credential

### 6.1 Correct Header Auth format

In n8n:

```text
Credentials → Add credential → Header Auth
```

Enter:

```text
Credential name: WhatsApp Token
Name: Authorization
Value: Bearer <PERMANENT_SYSTEM_USER_TOKEN>
```

Rules:

- `Authorization` spelling is exact.
- `Bearer` has a capital B.
- One space follows `Bearer`.
- Do not add quotation marks.
- Do not put the value in the request node again.

### 6.2 Restrict the domain when supported

The screenshot showed **Allowed HTTP Request Domains: All**. After the integration works, restrict this credential to Meta Graph API if the n8n credential UI supports an allowlist:

```text
graph.facebook.com
```

This reduces accidental credential use on another domain.

### 6.3 Attach to the correct three nodes

In this Phase 2 architecture, attach `WhatsApp Token` to:

1. SUB-1 → `⌨️ Read + Typing`
2. SUB-1 → `📤 Send`
3. WA-03 → `💬 Send WhatsApp Alert`

WA-01 no longer sends to Meta directly.

### 6.4 Test safely

Do not reveal the token. Test with a controlled HTTP call/node and inspect only:

- HTTP status
- Graph error code
- message ID

---

## Chapter 7 — Create the App Secret/HMAC credential

### 7.1 Important n8n behavior

In the n8n version used by this project, the Crypto node takes its HMAC secret from a **Crypto credential** (`hmacSecret`), not from an ordinary visible node field.

Strict node validation can still report a node as valid even when the credential is missing.

### 7.2 Correct setup

1. Create the n8n Crypto/HMAC credential.
2. Store the Meta App Secret as the HMAC secret.
3. Attach it to `🔐 HMAC (App Secret)`.
4. Hash the exact raw request bytes with SHA-256.
5. Compare with Meta’s signature in constant time.
6. Test with a real Meta delivery.

### 7.3 Two separate controls

The project has two distinct concepts:

- **HMAC credential:** gives the Crypto node the App Secret.
- **signature-enforcement switch/gate:** decides whether a mismatch is rejected.

Do not turn on the enforcement switch merely because an environment variable exists. First prove the HMAC calculation works.

### 7.4 Current status

The latest observed end-to-end execution passed the signature check, so do not change this configuration while fixing payment or publishing the latest draft.

---

## Chapter 8 — Google Sheets and OpenAI credentials

### 8.1 Google Sheets

Verify that:

- the credential still authenticates;
- it can access the exact spreadsheet;
- all read/write nodes use the intended account;
- the account retains access after staff changes.

### 8.2 OpenAI

Verify:

- credential is selected;
- the configured model exists for the account;
- usage/billing limits allow calls;
- no secret appears in workflow exports;
- failures take a safe fallback path.

### 8.3 Credential rotation

For any credential:

1. create replacement;
2. test replacement;
3. update all consumer nodes;
4. inspect a real execution;
5. revoke old credential;
6. record change.

---

# Part IV — Data

## Chapter 9 — n8n Data Tables

The project uses:

```text
wa_config_cache
wa_dedupe
wa_buffer
wa_state
wa_errors
```

### 9.1 Purpose

| Table | Purpose |
|---|---|
| `wa_config_cache` | fast copy of sheet configuration |
| `wa_dedupe` | prevents repeat processing |
| `wa_buffer` | collects rapid consecutive messages |
| `wa_state` | user state, memory/opt state/last activity |
| `wa_errors` | operational errors |

### 9.2 Do not use output blindly

Some Data Table operations emit the inserted/found row instead of preserving the original message item. That can replace fields such as:

```text
wa_id
name
cfg
message text
```

Before connecting a Data Table node downstream:

1. inspect its actual output;
2. identify which upstream node still owns the canonical item;
3. merge/map explicitly;
4. test with pinned or real data.

### 9.3 Known incident

`Touch State` wrote `wa_id: null` because it read from an item whose shape had been replaced. It was fixed to read the identity from `⚡ Quick Match`. The junk row was deleted.

### 9.4 Dedupe

Use a stable unique key such as Meta’s inbound message ID. Dedupe must:

1. detect the ID before expensive work;
2. record or atomically claim it;
3. suppress a second reply;
4. retain entries long enough to cover Meta retries;
5. be cleaned later by WA-05.

### 9.5 Buffer/debounce

The project uses an eight-second buffer so three quick messages can become one coherent response.

Expected behavior:

```text
Customer: "I need"
Customer: "a red shirt"
Customer: "size L"
        ↓ wait/debounce
One AI input: "I need a red shirt size L"
        ↓
One reply
```

### 9.6 Retention

Define retention separately:

- dedupe: long enough for retries
- buffer: short
- state/memory: according to product and privacy need
- errors: long enough for investigation
- config cache: refreshed/replaced

---

## Chapter 10 — Google Sheet control panel

### 10.1 Spreadsheet

Name:

```text
WhatsApp AI Agent
```

Use the same Google account connected to the n8n Google Sheets credential, or explicitly share the sheet with that account.

### 10.2 Required 11 tabs

Names and capitalization must match:

```text
Config
Quick_Replies
Knowledge
Products
Customers
Leads
Followups
OptOuts
Conversations_Log
Analytics_Log
Daily_Analytics
```

Do not add spaces to headers. A hidden header such as ` wa_id` can silently break mappings.

### 10.3 Import

For a new sheet:

1. Create a blank spreadsheet.
2. Import each supplied CSV.
3. Choose **Insert new sheet(s)**.
4. Rename tabs exactly.
5. Delete unused `Sheet1`.
6. Copy the spreadsheet ID between `/d/` and `/edit` in the URL.

### 10.4 Required Config values

| Key | What to enter |
|---|---|
| `verifyToken` | private random string, 40+ characters, no spaces |
| `phoneNumberId` | production Phone Number ID |
| `wabaId` | production WABA ID |
| `sheetId` | this spreadsheet’s own ID |
| `businessName` | real business name |
| `adminWaId` | admin number, digits only |
| `businessInfo` | real services/products/prices/hours/areas/payments/policies/escalation |

Do not store the System User token or App Secret here.

### 10.5 Good `businessInfo`

Use structured, factual text:

```text
Business: Example Store
Products: ...
Prices: ...
Delivery areas: ...
Delivery times: ...
Opening hours: ...
Payment methods: ...
Return policy: ...
Human support: type HUMAN; available ...
Unknown information rule: say you do not know and offer human help.
```

Do not let the AI invent a price or policy.

### 10.6 Quick replies

Add deterministic replies for high-frequency messages such as:

- hi/hello
- hours
- location
- delivery
- human agent
- STOP
- START

Quick replies are faster, cheaper and more predictable than using AI for every message.

### 10.7 Knowledge

Use clean rows under the existing schema. Before adding content:

1. inspect current columns;
2. preserve headers;
3. avoid contradictory records;
4. record last-updated date/owner if schema permits;
5. test retrieval.

### 10.8 Logging schemas

Google Sheets write nodes can require `columns.schema` even when node validation looks acceptable.

The following were fixed in the latest WA-01 draft:

- Log Quick
- Log AI Chat
- Save Lead

Before publishing, open each node and confirm the fixed schema is still present.

---

# Part V — Build and configure each workflow

## Chapter 11 — WA-04 Config Sync

**Workflow ID:** `9nj2rDvOxQkRP0IO`  
**Publish first**

### 11.1 Configure

Set the same spreadsheet ID in:

```text
📖 Read Config Tab    → Config
📖 Read Quick_Replies → Quick_Replies
📖 Read Knowledge     → Knowledge
```

### 11.2 Run manually

1. Save.
2. Execute WA-04 manually.
3. Open the execution.
4. Inspect each Sheets node.
5. Inspect the cache-write node.
6. Open `wa_config_cache`.

### 11.3 Stop condition

Do not continue if `wa_config_cache` is empty.

Expected:

- approximately the imported configuration rows;
- `verifyToken`;
- `phoneNumberId`;
- `wabaId`;
- `sheetId`;
- `businessName`;
- `adminWaId`;
- `businessInfo`;
- quick replies and knowledge as designed.

### 11.4 Schedule

Publish/schedule the sync only after manual success. If it runs every minute, understand the execution-volume impact.

---

## Chapter 12 — SUB-1 paced sender

**Workflow ID:** `UauPWBGKfCHRD2SH`  
**Publish second**

### 12.1 Responsibilities

- read recipient/message data;
- optionally show typing/read behavior;
- pace calls;
- call Graph API;
- return send result.

### 12.2 Credential attachment

Attach `WhatsApp Token` to:

```text
⌨️ Read + Typing
📤 Send
```

### 12.3 Request checks

Verify:

- URL uses supported Graph version;
- URL uses `phoneNumberId`, not display number/WABA ID;
- recipient is digits/international format;
- request body has `messaging_product: whatsapp`;
- status and Graph error body are retained for debugging;
- token is supplied only by the credential.

### 12.4 Pacing

Pacing protects user experience and API limits. It does not make unsolicited bulk messaging acceptable.

### 12.5 Error behavior

Do not treat a green node as proof of delivery. Record:

- HTTP status
- Graph code/subcode
- Meta message ID
- recipient
- workflow/execution ID
- webhook delivery status later

---

## Chapter 13 — WA-03 Error Handler

**Workflow ID:** `Mpjm0J2RnXZV1azn`  
**Publish third**

### 13.1 Responsibilities

- receive workflow errors;
- write sanitized details to `wa_errors`;
- alert the admin through WhatsApp when safe;
- avoid recursive failure storms.

### 13.2 Configure

1. Attach `WhatsApp Token` to `💬 Send WhatsApp Alert`.
2. Confirm `adminWaId`.
3. Keep the alert short.
4. Include execution/workflow ID.
5. Exclude tokens, App Secret and customer-sensitive payloads.

### 13.3 Prevent loops

If the alert send itself fails:

- record locally;
- do not repeatedly alert through the same failing channel;
- use rate limiting or dedupe.

---

## Chapter 14 — WA-05 Maintenance

**Workflow ID:** `SFTYrhPr2xQKvFuf`  
**Publish fourth**

### 14.1 Responsibilities

- clean expired dedupe entries;
- clean abandoned buffer rows;
- expire state according to policy;
- retain errors for an intentional period.

### 14.2 Test

1. Insert known old test rows.
2. Run manually.
3. Confirm only rows older than the threshold are removed.
4. Confirm current rows survive.
5. Confirm no broad/unfiltered delete.
6. Publish the schedule.

Never test cleanup first against irreplaceable production data without a backup.

---

## Chapter 15 — WA-01 Gateway + Brain

**Workflow ID:** `xMlUjN9d6G1YGAuj`  
**Publish last**

### 15.1 Responsibilities

1. webhook verification/receive;
2. signature;
3. normalize event;
4. ignore unsupported/status payloads;
5. dedupe;
6. bot/opt-out/admin gates;
7. buffer;
8. quick reply;
9. AI fallback;
10. memory/state;
11. logging/leads;
12. call SUB-1.

### 15.2 Canonical identity

Choose one early normalized item containing:

```text
wa_id
name
message_id
message_text
timestamp
phone_number_id
waba_id
```

Downstream nodes should reference this canonical item or an explicitly merged object.

### 15.3 Status event filter

WhatsApp webhook payloads can contain message-status updates instead of a customer message. Filter these before:

- buffer
- quick reply
- AI
- send

Still capture delivery failures where useful.

### 15.4 Signature

The signature path must use raw body and the Crypto credential described in Chapter 7.

### 15.5 Dedupe data-flow warning

The output of a dedupe lookup/insert must not accidentally become the message passed to the `Bot On?` gate. Preserve/merge the original normalized message.

### 15.6 Bot-off and consent

Expected logic:

```text
botOn=false → no automated reply
STOP        → save opt-out + confirmation, then suppress
START       → restore opt-in + confirmation
```

Admin/status commands should only work for the configured `adminWaId`.

### 15.7 Quick reply before AI

Order:

```text
exact/normalized quick match
        │ found
        └→ deterministic reply

no match
        └→ grounded AI request
```

### 15.8 AI grounding

Prompt the AI with:

- business identity
- businessInfo
- relevant knowledge
- recent permitted memory
- explicit “do not invent”
- human escalation

If knowledge is missing, the safe answer is:

```text
I don’t have that confirmed information. I can connect you with a human.
```

### 15.9 Touch State fix

The current fixed draft reads `wa_id` and name from `⚡ Quick Match`. Preserve this. Do not repoint it to a Data Table output without checking its shape.

### 15.10 Sheets schema fix

Preserve the populated column schemas in:

- Log Quick
- Log AI Chat
- Save Lead

### 15.11 `onError: continue`

Several nodes intentionally continue on error, which can hide real failures. For every such node:

1. inspect its output/error field;
2. send the failure to WA-03 where appropriate;
3. do not assume the final green execution means success;
4. confirm the phone and destination sheet/table.

---

# Part VI — Webhook commissioning

## Chapter 16 — Connect Meta and n8n

### 16.1 Production callback

```text
https://vibeacademy.cloud/webhook/whatsapp-inbound
```

Use the production URL, not n8n’s temporary test URL.

### 16.2 Ensure one owner

Old test workflows can conflict with the same path or confuse Meta subscription testing. Before commissioning:

1. list workflows containing `whatsapp-inbound`;
2. identify the production owner;
3. unpublish obsolete helpers only after confirming they are not needed;
4. publish the intended production workflow;
5. retry verification.

Different GET and POST handlers may share a path only if the n8n routing/version supports it and there is no duplicate method/path registration.

### 16.3 Verify token

Meta and n8n must use exactly the same value. Read the intended value from the secure configuration path; never expose it in screenshots.

### 16.4 Current Meta UI

Typical path:

```text
Meta app → Use cases → Connect on WhatsApp → Customize
→ Other tools → Tools → Webhooks → Configure webhooks
```

Enter callback URL and verify token, then subscribe to `messages`.

### 16.5 App-to-WABA subscription

If verification succeeds but real messages do not arrive, verify that the app is subscribed to production WABA:

```text
3711248001500577
```

### 16.6 First real event

1. Publish the production receiver.
2. Send a real WhatsApp message from a customer/test phone.
3. Open **Executions → newest**.
4. Confirm the payload contains a message.
5. Follow each node.
6. Confirm a reply on the phone.

Meta’s “Test” button proves only part of the route; a real message is the final test.

---

# Part VII — Publishing and tests

## Chapter 17 — Safe publish order

Publish:

```text
1. WA-04 Config Sync
2. SUB-1 paced sender
3. WA-03 Error Handler
4. WA-05 Maintenance
5. WA-01 Gateway + Brain
```

Why: dependencies should be available before the inbound gateway accepts live traffic.

If n8n shows a red toast:

1. copy the exact node name;
2. do not randomly edit other nodes;
3. open that node;
4. inspect missing credential/required field/schema;
5. fix and validate again.

---

## Chapter 18 — Complete test matrix

Run one test at a time and record execution ID/result.

| # | Test | Expected |
|---:|---|---|
| 1 | WA-04 manual run | Config cache fills |
| 2 | Send `hi` | Quick Reply greeting; no OpenAI call |
| 3 | Ask a real business question | Grounded AI answer |
| 4 | Send 3 short messages rapidly | One combined reply after buffer |
| 5 | Ask a follow-up | Uses allowed memory/context |
| 6 | Set `botOn=false`, sync, send | No reply |
| 7 | Restore `botOn=true`, sync | Replies resume |
| 8 | Send `#status` from admin | Admin-only status |
| 9 | Send `STOP` | Opt-out confirmation and future silence |
| 10 | Send another message | No ordinary reply |
| 11 | Send `START` | Opt-in confirmation; replies resume |
| 12 | Inspect `Conversations_Log` | New rows with correct schema |
| 13 | Trigger lead condition | Correct row in `Leads` |
| 14 | Force safe test error | `wa_errors` row and controlled alert |
| 15 | Duplicate same event in test | No duplicate customer reply |
| 16 | Inspect send status webhook | Sent/delivered/read or clear failure |

### 18.1 Expected greeting for current project

After publishing the fixed WA-01 draft, the planned greeting is:

```text
Hello! 👋 Welcome to mojarsoft. How can I help you today?
```

### 18.2 Success definition

Success is not “the execution is green.”

Success means:

- correct reply on the phone;
- one reply only;
- correct sheet/table writes;
- no silent node errors;
- delivery status acceptable;
- no token/secret leakage.

---

# Part VIII — Troubleshooting

## Chapter 19 — Symptom-to-node diagnosis

```text
No execution
  → publish/webhook/subscription/path

Execution stops at signature
  → raw body/App Secret/Crypto credential/gate

Execution reaches send, Graph 190
  → token invalid or expired

Execution reaches send, Graph 131042
  → payment on correct WABA

Execution green, no reply
  → inspect continue-on-error nodes and send output

Reply works, no sheet row
  → sheetId, credential, columns.schema, headers

wa_state contains null ID
  → item shape/source mapping

Repeated replies
  → Meta retry, fast 200, dedupe
```

### 19.1 Token error 190

Check:

```text
WhatsApp Token credential
Authorization header
Bearer + one space
permanent token validity
App ID
System User assignments
permissions
```

### 19.2 Payment error 131042

Add/assign payment to WABA `3711248001500577`. A card at Business Portfolio level alone may not solve it.

### 19.3 Signature 401

Check:

- correct App Secret
- Crypto credential attached
- raw body
- signature header/prefix
- no JSON reserialization
- enforcement gate timing

### 19.4 Config cache empty

Stop. Check:

- Google credential access;
- spreadsheet ID in all three WA-04 nodes;
- tab spelling;
- node errors;
- cache write mapping.

### 19.5 Bot says it does not know

Check `businessInfo` and Knowledge. If placeholder/empty, this is correct safe behavior.

### 19.6 Sheet writes fail

Check:

- `sheetId`;
- exact tab;
- exact header spelling;
- Google credential;
- `columns.schema`;
- actual input item fields.

### 19.7 Real messages absent after Meta verification

Check:

- WA-01 published;
- `messages` subscribed;
- app subscribed to correct WABA;
- correct production number;
- no obsolete workflow owns the path;
- status/event filter does not discard message payload.

### 19.8 Multiple executions/status noise

The WhatsApp `messages` subscription can deliver both inbound messages and statuses. Filter status-only events early. Keep delivery monitoring without sending them to AI.

---

# Part IX — Current project and immediate next actions

## Chapter 20 — Verified current state

### 20.1 Meta side

Completed:

- correct app/WABA/Phone Number ID identified;
- phone connected;
- permanent System User token created;
- token valid with Never expiration;
- required scopes present;
- System User assigned to correct app and WABA.

Still required:

- payment method on WABA `3711248001500577`;
- Business Verification when available/required.

### 20.2 n8n side

Completed/verified in the latest execution:

- signature check;
- dedupe;
- gates;
- eight-second buffer;
- quick-reply match;
- reply composition;
- permanent-token credential format created.

Latest draft fixes:

- `columns.schema` populated on Log Quick, Log AI Chat and Save Lead;
- Touch State reads identity from `⚡ Quick Match`;
- junk `wa_id: null` state row removed.

### 20.3 Last observed blocker

The previous run reached the final Graph send and failed with OAuth code 190 because it used the expired temporary token. The permanent token has since been created/configured.

### 20.4 Do this now, in this exact order

1. **Do not change the token again.**
2. Close all open n8n editor tabs.
3. Reopen WA-01.
4. Confirm the three Sheets schemas are present.
5. Confirm Touch State references `⚡ Quick Match`.
6. Publish WA-01.
7. Send `hi` from the real test/customer phone.
8. Wait approximately eight seconds.
9. Confirm the greeting on the phone.
10. Open the newest execution.
11. Inspect `📨 Send Quick`/the final send output.
12. If code `131042` appears, add payment to WABA `3711248001500577`.
13. If no error but no handset message, inspect status webhooks.
14. Continue through the full test matrix.

### 20.5 Things not yet safe to claim

Do not call the whole system “100% complete” until:

- the latest WA-01 draft is published;
- a real `hi` gets a real reply;
- payment is attached if Graph requires it;
- all 16 tests pass;
- Business Verification is completed or formally documented as not currently required/available;
- ongoing monitoring/backups are operating.

---

# Part X — Production management

## Chapter 21 — Monitoring and incident response

### 21.1 Daily

- failed executions;
- Graph send errors;
- queue/backlog;
- webhook volume;
- duplicate suppression;
- response latency;
- Meta quality status.

### 21.2 Weekly

- random conversation QA;
- opt-out test;
- human handoff test;
- Config/Knowledge freshness;
- error-table review;
- cleanup execution.

### 21.3 Monthly

- credential and user access review;
- backup restore test;
- n8n security audit;
- n8n/Node/database upgrade review;
- data-retention cleanup;
- Meta billing reconciliation;
- template and quality review.

### 21.4 Alert contents

Include:

- environment
- workflow
- execution ID/link
- time
- node
- error code
- safe summary

Exclude:

- access tokens
- App Secret
- full customer message unless necessary and lawful
- payment/identity data

### 21.5 Rollback

For a bad workflow release:

1. turn off the inbound workflow or `botOn`;
2. preserve the failed execution;
3. restore the last known-good version;
4. publish;
5. run `hi` and one AI test;
6. document cause.

---

## Chapter 22 — Backups and source control

Back up:

- workflow exports
- database
- encryption key
- deployment configuration
- Google Sheet templates/structure
- asset register
- runbooks

Never commit exported live credential values. Treat exported workflows as sensitive even when n8n omits decrypted credentials because IDs, URLs and business logic remain visible.

Use a one-way promotion model where possible:

```text
development → review → production
```

Do not edit production and development copies independently without a reconciliation process.

---

## Chapter 23 — Scaling and many clients

### 23.1 Isolation

Use separate:

- projects;
- credentials;
- WABA/Phone Number IDs;
- sheets/databases;
- environment variables;
- alert recipients.

### 23.2 Do not make dynamic secret routing unsafe

Avoid one giant workflow that chooses arbitrary credentials based on untrusted inbound data. Resolve the tenant from a trusted Phone Number ID/WABA mapping and isolate credentials.

### 23.3 Capacity

Watch:

- inbound rate;
- buffer size;
- OpenAI latency;
- Graph limits;
- execution retention;
- database growth;
- worker queue;
- Google Sheets write contention.

Google Sheets is suitable for a control panel and light logs, not unlimited high-volume transactional storage. Move logs/state to a proper database when volume, concurrency or reporting requires it.

---

## Chapter 24 — Master checklist

### n8n platform

- [ ] stable HTTPS URL
- [ ] correct webhook URL
- [ ] persistent encryption key backed up
- [ ] PostgreSQL backup
- [ ] timezone set
- [ ] execution retention configured
- [ ] user access reviewed
- [ ] security audit run

### credentials

- [ ] permanent WhatsApp token
- [ ] Header Auth format exact
- [ ] domain restriction considered
- [ ] token attached to exactly three Phase 2 nodes
- [ ] Crypto/App Secret credential attached
- [ ] Google access tested
- [ ] OpenAI access tested
- [ ] no secrets in sheets/workflow/source

### data

- [ ] five Data Tables exist
- [ ] schemas correct
- [ ] dedupe retention
- [ ] buffer retention
- [ ] state privacy/retention
- [ ] errors sanitized
- [ ] 11 sheet tabs exact
- [ ] seven required Config values
- [ ] real `businessInfo`
- [ ] Quick Replies and Knowledge populated

### workflows

- [ ] WA-04 manual success/cache filled
- [ ] SUB-1 send nodes configured
- [ ] WA-03 alert configured
- [ ] WA-05 cleanup tested safely
- [ ] WA-01 signature/dedupe/gates/buffer tested
- [ ] Sheet schemas preserved
- [ ] Touch State mapping preserved
- [ ] publish order followed

### production proof

- [ ] real `hi` reply
- [ ] AI reply
- [ ] rapid-message buffer
- [ ] memory/follow-up
- [ ] bot-off
- [ ] admin status
- [ ] STOP/START
- [ ] sheet logging
- [ ] lead write
- [ ] error alert
- [ ] duplicate suppression
- [ ] delivery status
- [ ] payment/billing

---

# Official and supporting sources

## Official n8n documentation

- [n8n Webhook node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/)
- [n8n Crypto node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.crypto/)
- [HTTP Request credentials](https://docs.n8n.io/integrations/builtin/credentials/httprequest/)
- [Data mapping](https://docs.n8n.io/data/data-mapping/data-mapping-ui/)
- [Error handling](https://docs.n8n.io/flow-logic/error-handling/)
- [All executions](https://docs.n8n.io/workflows/executions/all-executions/)
- [Workflow sharing and credential implications](https://docs.n8n.io/workflows/sharing/)
- [n8n security audit](https://docs.n8n.io/hosting/securing/security-audit/)
- [Environment variables security](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/)
- [Encryption key configuration](https://docs.n8n.io/hosting/configuration/configuration-examples/encryption-key/)
- [Webhook URL configuration](https://docs.n8n.io/hosting/configuration/configuration-examples/webhook-url/)
- [Queue mode](https://docs.n8n.io/hosting/scaling/queue-mode/)
- [Source control and environments](https://docs.n8n.io/source-control-environments/create-environments/)

## Official Meta API documentation

- [WhatsApp Cloud API](https://www.postman.com/meta/whatsapp-business-platform/collection/wlk6lh4/whatsapp-cloud-api)
- [Webhook subscriptions](https://www.postman.com/meta/whatsapp-business-platform/folder/ypn8q0n/webhook-subscriptions)
- [Send messages](https://www.postman.com/meta/whatsapp-business-platform/folder/13382743-ba8d099d-007e-4b52-b9f2-3cf3c60e4fbc)
- [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy)

## Community troubleshooting patterns

Community links are diagnostic experience, not authoritative policy:

- [n8n: filter WhatsApp status webhooks](https://community.n8n.io/t/how-to-stop-whatsapp-cloud-api-status-webhooks-from-eating-your-n8n-executions-using-a-cloudflare-worker-for-generic-webhook-node-users/294956)
- [n8n: production webhook receives no real messages](https://community.n8n.io/t/issue-with-whatsapp-cloud-api-webhook-receives-payloads-but-n8n-trigger-does-not-fire-for-real-messages/243005)
- [n8n: app already has a webhook subscription](https://community.n8n.io/t/problem-running-workflow-whatsapp-app-id-already-has-a-webhook-subscription/209201)
- [Webhook retry and dedupe discussion](https://stackoverflow.com/questions/72894209/whatsapp-cloud-api-sending-old-message-inbound-notification-multiple-time-on-my/75916712)

---

## Final operator rule

When something fails, do not edit ten things.

1. Open **Executions → newest**.
2. Find the first node whose output is wrong.
3. Record node name, HTTP status and safe error code.
4. Fix one cause.
5. Publish if required.
6. Test from the phone.

**Phone result + correct logs + correct delivery status = success.**
