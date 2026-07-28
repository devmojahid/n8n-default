# START HERE — Facebook, WhatsApp Cloud API and n8n Master Handbook

**Edition:** 2026-07-27  
**Project:** `test-wa-01` / `vibeacademy.cloud`  
**Status:** Built and substantially configured, but not yet proven complete by the final production test matrix.

This handbook replaces the old setup sequence where it conflicts with later verified facts.

---

## The two subjects

### Subject 1 — Meta/Facebook/WhatsApp

Read:

[01-META-WHATSAPP-MASTER-GUIDE.md](01-META-WHATSAPP-MASTER-GUIDE.md)

It teaches:

- Business Portfolio
- Business Information
- admins, developers and partners
- Facebook Pages
- professional Meta app creation
- current WhatsApp use-case UI
- WABA and duplicate-WABA management
- number verification and two-step PIN
- App ID, WABA ID and Phone Number ID
- permanent System User token
- payment and pricing
- Business Verification
- webhooks and signature security
- templates and the 24-hour rule
- customer opt-in/opt-out
- anti-ban and quality practices
- many Pages/clients/numbers without conflict
- provider comparison
- production operations and troubleshooting

### Subject 2 — n8n

Read:

[02-N8N-WHATSAPP-MASTER-GUIDE.md](02-N8N-WHATSAPP-MASTER-GUIDE.md)

It teaches:

- secure n8n deployment
- credentials
- Google Sheet control panel
- n8n Data Tables
- all five project workflows
- webhook commissioning
- HMAC signature handling
- dedupe and retry protection
- message buffering
- quick replies and AI
- logging and leads
- publish order
- full test matrix
- monitoring, backups and scaling
- exact current project next actions

---

## Your system in one picture

```text
┌──────────────────────┐
│ Customer on WhatsApp │
└──────────┬───────────┘
           │ message
           ▼
┌──────────────────────────┐
│ Meta WhatsApp Cloud API  │
│ App + WABA + phone       │
└──────────┬───────────────┘
           │ secure webhook
           ▼
┌──────────────────────────┐
│ n8n WA-01                │
│ verify, dedupe, decide   │
└──────┬──────────┬────────┘
       │          │
       │          ├───────────────┐
       ▼          ▼               ▼
 Quick Reply    OpenAI       Google Sheets
       │          │          logs/knowledge
       └────┬─────┘
            ▼
┌──────────────────────────┐
│ n8n SUB-1 paced sender   │
└──────────┬───────────────┘
           │ Graph API
           ▼
┌──────────────────────┐
│ Customer gets reply  │
└──────────────────────┘
```

No Mermaid renderer is required. These are plain-text diagrams and will remain readable in Markdown.

---

## The four IDs rule

Before changing Meta or n8n, identify:

```text
Business Portfolio ID
App ID
WABA ID
Phone Number ID
```

বাংলায়: **একই নাম দেখলেও ID আলাদা হলে asset আলাদা। নাম দেখে কাজ করবেন না।**

For this project:

| Object | Correct production value |
|---|---|
| Business Portfolio | `Mojar Businesse` |
| Business Portfolio ID | `772058922214937` |
| App | `test-wa-01` |
| App ID | `1696960038170434` |
| WABA | `Wa Test` |
| WABA ID | `3711248001500577` |
| Phone Number ID | `1163595223511668` |
| Display phone | `+880 … 1803` |
| System User | `n8n-bot` |
| System User ID | `61592557825498` |

Other `Wa Test`:

```text
Old duplicate WABA ID: 1012460824654497
Meta test WABA ID:     1532054161699546
```

Do not select them merely because their name looks familiar.

---

## What is already completed

### Meta

- [x] Correct Meta app identified
- [x] Correct production WABA identified by ID
- [x] Real phone connected
- [x] Phone Number ID identified
- [x] System User `n8n-bot` created
- [x] Correct app assigned to System User
- [x] Correct WABA assigned to System User
- [x] Permanent System User token generated
- [x] Token `Valid: True`
- [x] Token expiration `Never`
- [x] Data-access expiration `Never`
- [x] Required permissions present

### n8n

- [x] Five production workflows exist
- [x] Google Sheets credential exists
- [x] OpenAI credential exists
- [x] `WhatsApp Token` Header Auth credential created
- [x] Permanent token format is `Bearer <token>`
- [x] Signature path passed in the latest observed execution
- [x] Dedupe passed
- [x] gates passed
- [x] eight-second message buffer passed
- [x] Quick Reply match passed
- [x] reply composition passed
- [x] Google Sheets schemas fixed in latest WA-01 draft
- [x] Touch State null-ID mapping fixed in latest WA-01 draft

---

## What is not yet complete

- [ ] Add/assign a payment method to WABA `3711248001500577`
- [ ] Complete Business Verification when Meta makes it available/required
- [ ] Confirm the latest WA-01 fixes remain in the draft
- [ ] Publish the latest WA-01
- [ ] Send a real `hi`
- [ ] Receive the real greeting on the phone
- [ ] Complete all production tests
- [ ] Confirm ongoing monitoring, backups and retention

Therefore, the honest current answer is:

> The architecture and major configuration are ready, but the whole system is not “100% complete” until the latest draft is published and the real phone tests pass.

---

## Do this now

Do only this sequence:

1. Close every open n8n editor tab.
2. Open the n8n workflow list again.
3. Open `WA-01 · WhatsApp Gateway + Brain`.
4. Confirm the latest changes are visible:
   - Log Quick has its Google Sheets column schema.
   - Log AI Chat has its column schema.
   - Save Lead has its column schema.
   - Touch State reads `wa_id` from `⚡ Quick Match`.
5. Publish WA-01.
6. Send `hi` to the connected WhatsApp business number.
7. Wait about eight seconds.
8. Expected:

```text
Hello! 👋 Welcome to mojarsoft. How can I help you today?
```

9. Open **n8n → Executions → newest**.
10. Inspect the final WhatsApp send node.

If you see:

```text
code 190    → token invalid/expired/wrong app
code 131042 → payment is missing on the correct WABA
401         → signature/App Secret/raw-body problem
```

The permanent token is already complete, so do not create another temporary token.

---

## After the first `hi` works

Run:

1. real business question;
2. three rapid messages;
3. follow-up/memory;
4. `botOn=false`;
5. restore `botOn=true`;
6. `#status` from admin;
7. `STOP`;
8. ordinary message while opted out;
9. `START`;
10. Google Sheets conversation log;
11. lead write;
12. safe error alert;
13. duplicate event suppression;
14. delivery status.

The complete expected-result table is in n8n Guide, Chapter 18.

---

## Critical safety rules

1. Never share the access token, App Secret, verify token or PIN.
2. Never store secrets in Google Sheets.
3. Never choose a WABA by name alone.
4. Never enable signature enforcement before the HMAC credential works.
5. Never assume a green execution means a customer received a reply.
6. Never rename Google Sheet headers without updating mappings.
7. Never edit the same n8n workflow in stale browser tabs.
8. Never message purchased or scraped contact lists.
9. Keep proof of opt-in and honor STOP immediately.
10. Provide a human handoff.
11. Pause campaigns when quality falls.
12. Back up before upgrades or cleanup.

---

## Old information that is now superseded

The historical handover correctly recorded earlier progress, but the following statements are no longer current:

| Historical statement | Current truth |
|---|---|
| No permanent token | Permanent System User token is complete |
| Temporary token still required | Do not use another temporary token |
| Signature has never passed | Signature passed in the latest observed pipeline |
| Sheets schemas still broken | Fixed in latest WA-01 draft; must be published |
| Touch State still writes null IDs | Mapping fixed; draft must be published |
| Bot has never reached send | It reached Graph send and failed only on expired token |

The old guide also described a dangerous sequence that could enable the signature gate before the Crypto credential had the App Secret. Do not use that sequence. Use the rollout in the two new manuals.

---

## Professional setup order for a brand-new business

```text
Phase 1  Secure human account and create Business Portfolio
Phase 2  Complete legal business information and people/access
Phase 3  Create/claim Facebook Page
Phase 4  Create professional Meta app
Phase 5  Add WhatsApp use case
Phase 6  Create/select WABA by ID
Phase 7  Add and verify phone; set two-step PIN
Phase 8  Complete business profile
Phase 9  Add payment to the exact WABA
Phase 10 Create System User and permanent token
Phase 11 Build secure n8n credentials and data stores
Phase 12 Configure Google Sheet
Phase 13 Configure/publish workflows in dependency order
Phase 14 Connect and verify webhook
Phase 15 Enable/test signature verification
Phase 16 Create templates and consent processes
Phase 17 Run full test matrix
Phase 18 Complete verification/review where required
Phase 19 Monitor quality, billing, security and backups
```

---

## Source hierarchy

When sources disagree:

1. Current WhatsApp Business Messaging Policy
2. Current official Meta/WhatsApp API documentation
3. Current official n8n documentation
4. Current UI shown inside the correct account
5. Provider documentation for provider-specific behavior
6. Community/forum posts as troubleshooting clues only

Never let an old YouTube video override the current Meta policy or the correct asset ID.

---

## Monthly operator routine

### Week 1 — Access and security

- review Business Portfolio people/partners;
- review n8n users/projects;
- verify System User assets;
- run n8n security audit;
- inspect secret-rotation dates.

### Week 2 — Messaging quality

- review blocks/reports/opt-outs;
- review templates;
- sample bot answers;
- test human escalation;
- update business information.

### Week 3 — Reliability

- inspect failed executions;
- test a real message;
- review dedupe/buffer;
- confirm cleanup;
- restore-test backups.

### Week 4 — Finance and compliance

- reconcile Meta/provider charges;
- confirm WABA payment;
- review consent evidence;
- run deletion/retention process;
- review Business Verification status.

---

## When you need help

Send only:

- screenshot with secrets hidden;
- workflow name;
- exact node name;
- execution ID/time;
- HTTP status;
- Meta error code and safe message;
- what you expected;
- what happened on the phone.

Never send:

- access token;
- App Secret;
- verify token;
- PIN;
- full customer personal data.

---

## Final definition of “complete”

The system is complete only when:

```text
correct assets
+ valid permanent token
+ payment/eligibility
+ verified webhook
+ signature security
+ correct workflow publication
+ all functional tests
+ opt-in/opt-out/human handoff
+ monitoring
+ backups
+ documented operators
= production-ready WhatsApp operation
```

Start with the “Do this now” section, then use the two subject manuals as the permanent reference.
