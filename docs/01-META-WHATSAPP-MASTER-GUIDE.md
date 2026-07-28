# Meta, Facebook and WhatsApp Cloud API — Professional Master Guide

**Edition:** 2026-07-27  
**Audience:** Complete beginner through production operator  
**Language:** Easy English with practical Bangla explanations  
**Scope:** Meta Business Portfolio, Facebook Page, Meta app, WhatsApp Business Account (WABA), phone number, permanent token, payment, business verification, webhooks, templates, compliance, anti-ban practices, multi-client management, troubleshooting and production operations.

> This is an operating manual, not a promise that Meta’s buttons will always remain in the same place. Meta changes its UI frequently. Follow the **object name and ID**, not only the color or position of a button.

---

## How to use this guide

Read the chapters in order for a new setup. For an existing setup, first read Chapter 2 and Chapter 3, then use the project record in Chapter 19.

Use this rule throughout the setup:

```text
Personal Facebook account
        │ owns/administers
        ▼
Meta Business Portfolio
        │ contains or is assigned
        ├── Facebook Page
        ├── Meta App
        ├── WhatsApp Business Account (WABA)
        │       └── WhatsApp phone number
        └── System User
                └── permanent access token
```

বাংলায় সহজভাবে: **একই নাম দেখলেই একই জিনিস ধরে নেবেন না। ID মিলিয়ে কাজ করবেন।** App ID, Business Portfolio ID, WABA ID এবং Phone Number ID চারটি আলাদা জিনিস।

---

# Part I — Foundations

## Chapter 1 — The objects you are managing

### 1.1 Personal Facebook account

This is the human login used to enter Meta Business Suite, Business Settings and Meta for Developers. It should never be shared.

Professional setup:

1. Use the real identity of the administrator.
2. Enable two-factor authentication.
3. Keep recovery email and mobile number current.
4. Add at least one trusted backup business administrator.
5. Never give a contractor the owner’s password.

### 1.2 Meta Business Portfolio

Meta previously used names such as “Business Manager account.” The current UI commonly says **Business Portfolio**. It is the container that owns or manages business assets.

It contains or receives access to:

- Facebook Pages
- Ad accounts
- Meta apps
- WhatsApp Business Accounts
- Pixels/datasets
- people, partners and system users
- billing and security settings

### 1.3 Facebook Page

A Page represents the public business on Facebook. It is not the same as a personal profile. The Page can be connected to a WhatsApp number for contact buttons and ads, but Page connection alone does not create an API integration.

### 1.4 Meta app

The app is the software identity used by the Graph API. It has:

- App ID
- App Secret
- development/live status
- products/use cases
- permissions
- webhook configuration
- privacy policy and data deletion information
- assigned WABA and system-user access

### 1.5 WhatsApp Business Account (WABA)

The WABA contains WhatsApp business assets, such as:

- one or more phone numbers
- message templates
- business profile
- quality and messaging limits
- billing association

Two WABAs may have the same display name. **The WABA ID is the identity.**

### 1.6 Phone number and Phone Number ID

These are different:

- **Display phone number:** what the customer sees, for example `+880 … 1803`.
- **Phone Number ID:** Meta’s numeric API identifier, for example `1163595223511668`.

The send endpoint uses the Phone Number ID:

```text
POST https://graph.facebook.com/<GRAPH_VERSION>/<PHONE_NUMBER_ID>/messages
```

### 1.7 User token, system-user token and App Secret

Do not mix these:

| Item | Purpose | Put in `Authorization: Bearer …`? |
|---|---|---:|
| Temporary user access token | Short test from Meta’s setup screen | Yes |
| System-user access token | Long-term server integration | Yes |
| App Secret | Verify webhook signatures and app-level security | No |
| Webhook verify token | Your own random string used during GET verification | No |
| Phone two-step PIN | Registers/protects the WhatsApp number | No |

**Never paste any of these secrets into screenshots, Git, Google Sheets or this document.**

### 1.8 Customer-service window

When a customer messages your business, a 24-hour customer-service window opens or refreshes. Inside that window you may send free-form replies. Outside that window, business-initiated messages normally require an approved template.

### 1.9 Message categories

Meta currently uses these main template categories:

- Marketing
- Utility
- Authentication

Customer-service messages are the free-form responses sent during the service window.

---

## Chapter 2 — Choose the correct architecture before clicking anything

### 2.1 Direct Meta Cloud API

Choose this when:

- you are connecting your own business;
- you have a developer or automation platform such as n8n;
- you want direct control of your WABA, token and webhook;
- you do not need a provider to extend billing credit.

Architecture:

```text
Customer WhatsApp
        │
        ▼
Meta WhatsApp Cloud API
        │ webhook
        ▼
n8n webhook → business logic → Graph API send
```

### 2.2 BSP/Solution Partner/provider

Providers such as Twilio, WATI, ChatSyncs and other business solution platforms may add:

- inbox software
- onboarding help
- templates and campaigns
- analytics
- their own API abstraction
- support and sometimes provider billing

But the provider may also add:

- separate fees
- a different token/API
- vendor-specific webhooks
- migration or lock-in considerations

### 2.3 Tech Provider and Tech Partner

You do **not** need to become a Meta Tech Provider merely to automate your own business.

Consider Tech Provider onboarding when you build software that onboards and serves other businesses. Meta’s partner path distinguishes direct third-party developers, Tech Providers, Tech Partners and Solution Partners. Use Embedded Signup when your product will onboard client businesses.

### 2.4 Decision

For the current `test-wa-01` + n8n project, use **Direct Meta WhatsApp Cloud API**. A third-party provider is not required for the current business.

---

## Chapter 3 — The professional asset register

Create a private asset register before configuration. Do not store secret values in it.

| Field | Example or rule |
|---|---|
| Business Portfolio name | Exact UI name |
| Business Portfolio ID | Numeric ID |
| Legal business name | Must match documents |
| Business email/domain | Company-controlled |
| Facebook Page name and ID | Record every Page separately |
| Meta app name and App ID | One row per app |
| WABA name and WABA ID | Never identify by name only |
| Display phone | Mask in shared documents |
| Phone Number ID | Numeric API ID |
| System User name and ID | One per environment/integration |
| Token owner | System User |
| Token expiry | Never/known date |
| Token permissions | Exact permission list |
| Webhook callback URL | Production HTTPS URL |
| Verify-token custodian | Secret manager entry name |
| App-Secret custodian | Secret manager entry name |
| Payment status | Attached to the correct WABA |
| Business verification | Unverified/In review/Verified |
| Data/privacy owner | Named human |
| Incident owner | Named human |

বাংলা নিয়ম: **নাম নয়, ID হলো আসল পরিচয়।** Duplicate `Wa Test` থাকলে ID না দেখে কোনো asset, payment বা token assign করবেন না।

---

# Part II — Business and people

## Chapter 4 — Create and secure the Business Portfolio

### 4.1 Create

1. Open [Meta Business Suite](https://business.facebook.com/).
2. Open **Settings** or **Business settings**.
3. If needed, choose **Create a business portfolio**.
4. Enter the real business name.
5. Enter the administrator’s real name and company email.
6. Confirm the email.

Do not create a new portfolio if the correct legal business already has one. Multiple accidental portfolios create asset and billing confusion.

### 4.2 Complete Business Information

In Business Settings, find **Business info** or **Business portfolio info** and complete:

- legal business name
- legal address
- business phone
- website
- tax or registration information where requested
- primary Page
- contact email

All spellings should match legal documents. For Bangladesh, keep English transliteration consistent across trade license, tax documents, utility bill and website.

### 4.3 Security Centre

1. Require two-factor authentication for everyone.
2. Review people and partners monthly.
3. Remove people who no longer work with the business.
4. Keep at least two trusted admins.
5. Do not make every developer an admin.

### 4.4 Add people

Use **Users → People → Add people**.

Recommended access:

| Role | Recommended access |
|---|---|
| Owner/operations lead | Full control, with 2FA |
| Developer | App and technical assets only |
| Marketing operator | Page, templates or campaigns only |
| Finance operator | Billing only |
| Support agent | Inbox/contact functions only |

### 4.5 Add partners

Use partner access only for a real agency or service company with its own Business ID. Assign only the required assets. Do not share your own admin login.

---

## Chapter 5 — Facebook Page setup and WhatsApp connection

### 5.1 Create or claim the Page

1. Create a Page for the business, or request access to an existing Page.
2. Complete Page name, category, address, phone, website, About and profile imagery.
3. Confirm who has **Facebook access with full control** and who has task access.
4. Record the Page ID in the asset register.

### 5.2 Connect a Page to WhatsApp

The current path may appear as:

```text
Facebook Page → Settings → Linked accounts → WhatsApp
```

or in Business Suite as a WhatsApp/connected-account setting.

1. Select the country code.
2. Enter the business WhatsApp number.
3. Receive and enter the confirmation code.
4. Confirm the correct Page and number.

Important: this Page connection is for the Page’s contact experience. It does not replace WABA/API configuration.

### 5.3 Manage multiple Pages without conflict

Create a mapping table:

| Brand/client | Business Portfolio ID | Page ID | App ID | WABA ID | Phone Number ID |
|---|---:|---:|---:|---:|---:|
| Brand A | … | … | … | … | … |
| Brand B | … | … | … | … | … |

Rules:

1. Never select an asset based only on its display name.
2. Keep each client’s credentials separate.
3. Use separate n8n projects/credentials for unrelated clients.
4. Do not move or delete an owned asset just to “clean up” duplicates until its usage is proven.
5. Test Page buttons after any number or WABA migration.

---

# Part III — Meta app and WhatsApp

## Chapter 6 — Create and professionally complete the Meta app

### 6.1 Create the app

1. Open [Meta for Developers — My Apps](https://developers.facebook.com/apps/).
2. Choose **Create App**.
3. Select a business-oriented app/use case.
4. Choose the WhatsApp business messaging use case when offered.
5. Link the correct Business Portfolio.
6. Give the app a unique operational name, for example:

```text
Mojarsoft WhatsApp Production
```

Avoid names such as `test1`, `new app` or duplicate client names.

### 6.2 Understand the current use-case UI

In the new UI, WhatsApp settings can appear under:

```text
Use cases
  → Connect with customers through WhatsApp
  → Customize
      → Overview
      → Basic setup
          → Step 1. Try it out
          → Step 2. Production setup
          → Step 3. Business verification
          → Next steps
      → Other tools
          → Tools
          → Permissions and features
          → Resources
```

The old labels **WhatsApp → API Setup → Getting Started** may not appear. In the current UI, **Basic setup → Step 1. Try it out** is the closest equivalent.

### 6.3 Complete App Settings → Basic

Complete or verify:

- display name
- app contact email
- Business Portfolio
- app icon
- category
- privacy-policy URL
- terms-of-service URL if applicable
- user-data deletion instructions or callback URL
- app domains where required

The privacy and deletion URLs must be public HTTPS pages and must match what the product actually does.

### 6.4 Development versus Live

Development mode is suitable while only app-role users and test assets are involved. Moving Live may require:

- completed app settings
- valid privacy/deletion information
- business verification
- permission/access review depending on the use case
- compliance with Meta platform terms

Do not switch Live simply to solve a webhook or token error. Diagnose the actual asset, permission and endpoint first.

### 6.5 Add developers and testers

Use **App roles** and invite people through their own Facebook accounts. Give the minimum role needed. The Business Portfolio asset assignment and app-role assignment are related but not identical; verify both when access fails.

---

## Chapter 7 — Create or select the correct WABA

### 7.1 Where to find it

From the app’s WhatsApp use case:

```text
Basic setup → Step 1. Try it out
```

or:

```text
Other tools → Tools → Account information / Phone numbers
```

You can also open WhatsApp Manager from Business Suite.

### 7.2 Identify the correct WABA

In WhatsApp Manager, use the top-right account selector. Record each WABA name and ID.

If you see two `Wa Test` entries, this is not automatically an error. They are separate accounts if their IDs differ.

For every action:

1. Open the WABA selector.
2. Read the WABA ID.
3. Choose the recorded production WABA.
4. Confirm the expected phone appears.
5. Only then edit payment, templates, people or settings.

### 7.3 Duplicate-WABA cleanup rule

Do not delete or disconnect an old WABA until all of these are true:

- it owns no production phone number;
- it is not assigned to the production system user;
- it is not subscribed to the production app;
- it has no approved templates still in use;
- it has no billing or historical requirement;
- a backup/export exists where appropriate.

Rename in the asset register before destructive cleanup, for example:

```text
Wa Test — PROD — WABA …5757
Wa Test — OLD — WABA …4497
```

Meta may not let you rename every object; the private register is still useful.

---

## Chapter 8 — Add, verify and protect the WhatsApp phone number

### 8.1 Before adding a number

Use a number that:

- the business controls long-term;
- can receive SMS or voice verification;
- is not tied to an unavailable former employee;
- is not casually used for personal WhatsApp;
- has a documented migration plan if already registered in WhatsApp.

### 8.2 Existing WhatsApp/WhatsApp Business App number

Do not delete the consumer/business-app account without understanding migration or Meta’s supported coexistence/onboarding option. Availability can depend on the current account, country and onboarding flow. Check the current Meta screen before changing the live number.

### 8.3 Add the number

1. Open **WhatsApp Manager → Account tools → Phone numbers**.
2. Confirm the correct WABA ID in the account selector.
3. Choose **Add phone number**.
4. Complete the legal/business display information.
5. Enter the number in international format.
6. Select SMS or voice.
7. Enter the verification code.
8. Set a six-digit two-step verification PIN.
9. Store the PIN in a password manager.
10. Record the resulting Phone Number ID.

### 8.4 Display name

The display name should clearly relate to the business, website or legal/trading name. Avoid:

- misleading brand names
- trademark impersonation
- excessive punctuation or slogans
- vague generic names

### 8.5 Register through Graph API when required

Meta’s registration endpoint is:

```http
POST /<PHONE_NUMBER_ID>/register
Authorization: Bearer <SYSTEM_USER_TOKEN>
Content-Type: application/json

{
  "messaging_product": "whatsapp",
  "pin": "<SIX_DIGIT_PIN>"
}
```

Do not put the PIN in workflow logs.

### 8.6 Verify the result

The number page should show:

- correct display number
- correct Phone Number ID
- connected/registered status
- expected display name
- quality rating

---

## Chapter 9 — Record the required IDs and credentials

### 9.1 Required non-secret IDs

Record:

- Business Portfolio ID
- App ID
- WABA ID
- Phone Number ID
- Page ID
- System User ID
- Graph API version used by the workflow

### 9.2 Required secrets

Store only in a credential manager:

- System User access token
- App Secret
- webhook verify token
- number two-step PIN

### 9.3 Example project record

```text
Business Portfolio: Example Business
Business Portfolio ID: 123…
App: Example WhatsApp Production
App ID: 456…
WABA: Example WABA
WABA ID: 789…
Display phone: +880 … 0000
Phone Number ID: 101…
System User: n8n-production
Webhook: https://automation.example.com/webhook/whatsapp-inbound
```

Never copy a token into this record.

---

## Chapter 10 — Create a permanent System User token

### 10.1 Why

The token from **Try it out/API setup** is temporary and commonly expires after about 24 hours. Production servers should use a System User token with a controlled lifecycle.

### 10.2 Create the System User

Current common path:

```text
Business Settings
  → Users
  → System users
  → Add
```

1. Name it by purpose, for example `n8n-bot-prod`.
2. Select Admin only if asset administration is genuinely required; otherwise use the minimum workable role.
3. Create the system user.
4. Record its ID.

### 10.3 Assign the app

1. Select the System User.
2. Choose **Assign assets** or **Add assets**.
3. Select **Apps**.
4. Select the exact app by App ID.
5. Enable the required app control/development permission.
6. Save.

### 10.4 Assign the WABA

1. Select **WhatsApp accounts**.
2. Select the correct WABA by ID.
3. Give the minimum access required to manage/send.
4. Save.

### 10.5 Generate the token

1. Select **Generate new token**.
2. Choose the exact Meta app.
3. Choose **Never** where Meta offers that expiration and your security policy allows it.
4. Select:

```text
whatsapp_business_messaging
whatsapp_business_management
business_management
```

`business_management` is needed for some business-asset queries; sending itself centers on the two WhatsApp permissions.

5. Generate.
6. Copy the token immediately.
7. Store it directly in the server credential/password manager.
8. Do not save it in a text file.

### 10.6 Verify in Access Token Debugger

Use Meta’s Access Token Debugger and verify:

- App ID is correct
- User type/owner is the System User
- `Valid: True`
- expiration is Never or the intended date
- data-access expiration is appropriate
- all required scopes are present

### 10.7 Rotate safely

1. Generate the replacement token.
2. Verify it.
3. Update the n8n credential.
4. Run a controlled send test.
5. Monitor failures.
6. Revoke the old token only after the new token works.
7. Record rotation date and operator.

বাংলা সতর্কতা: আগে পুরোনো token delete করলে bot বন্ধ হয়ে যেতে পারে। **নতুন token test করার পর পুরোনো token revoke করবেন।**

---

## Chapter 11 — Payment and current pricing model

### 11.1 Attach payment to the correct WABA

Payment configured on the Business Portfolio is not always enough. Confirm it under the correct WhatsApp account.

1. Open WhatsApp Manager.
2. Use the top-right selector.
3. Confirm the production WABA ID.
4. Open billing/payment configuration.
5. Add or assign the payment method.
6. Confirm it is active for that WABA.
7. Send a controlled template test when appropriate.

### 11.2 Pricing model

As of this edition, Meta’s official pricing page describes pricing **per delivered message**, with rates depending on destination market and message category.

Do not hard-code a Bangladesh price into an operations guide because rates and free-entry rules can change. Use the official rate-card link at the time of budgeting.

Operational concepts:

- Customer-service messages within the service window may be free under Meta’s current rules.
- Utility messages sent in response to a user can receive favorable/free treatment under current rules.
- Marketing, utility and authentication template pricing varies.
- Click-to-WhatsApp/Page call-to-action entry points can create a free-entry window under current terms.
- A BSP may add its own platform or per-message fees.

### 11.3 Budget controls

Track:

- messages by category and destination
- template delivery/failure
- blocked contacts
- provider fees if any
- marketing frequency
- spend alerts

---

## Chapter 12 — Business verification, badge and partner status

These are separate:

| Item | Meaning |
|---|---|
| Business verification | Meta confirms the legal business |
| Phone verification | Confirms control of a phone number |
| Display-name review | Reviews the WhatsApp business display name |
| Official Business Account/badge | Separate eligibility and review; not guaranteed |
| Tech Provider/Partner | Software-provider program |
| Solution Partner | Partner category that may provide broader services/credit |

### 12.1 Prepare verification documents

Use current, legible documents that match the Business Information exactly. Examples Meta may accept include:

- certificate of formation/incorporation
- local business license/trade license
- tax filing or registration
- utility bill

Meta’s help page says items such as logos, business cards, screenshots or a website alone are not proof of legal status.

### 12.2 Verification steps

1. Correct Business Information first.
2. Use an email/domain controlled by the business.
3. Open Security Centre or the verification prompt.
4. Start verification.
5. Enter the legal business details exactly.
6. Choose the matching business record if shown.
7. Upload requested documents.
8. Complete email/phone/domain verification if requested.
9. Monitor status and respond to requests.

### 12.3 If the button is unavailable

Possible reasons include:

- verification is not yet required/eligible;
- the app/use case has not triggered it;
- the operator lacks full control;
- business information is incomplete;
- the wrong Business Portfolio is selected.

Do not create another portfolio merely to make the button appear.

---

# Part IV — Webhooks and messaging

## Chapter 13 — Webhook setup

### 13.1 Two requests, two jobs

Meta uses:

```text
GET callback URL  → one-time verification challenge
POST callback URL → real messages and message-status events
```

### 13.2 GET verification

Meta sends query parameters similar to:

```text
hub.mode
hub.verify_token
hub.challenge
```

Your endpoint should:

1. Check `hub.mode` is `subscribe`.
2. Compare `hub.verify_token` with your private verify token.
3. Return `hub.challenge` as plain text with HTTP 200.
4. Return an error for a mismatch.

The verify token is a random secret you create. It is not the App Secret or access token.

### 13.3 POST events

Your production endpoint should:

1. Receive the raw request body.
2. Verify the signature.
3. Return a successful response quickly.
4. Process the event asynchronously or efficiently.
5. Separate actual inbound messages from status updates.
6. deduplicate by message/event ID.

### 13.4 Configure in the current Meta UI

From:

```text
Use cases → Connect on WhatsApp → Customize
  → Other tools → Tools
  → Webhooks → Configure webhooks
```

or use the blue **Configure App** prompt.

Then:

1. Enter the production HTTPS callback URL.
2. Enter your verify token.
3. Choose **Verify and save**.
4. Subscribe to the WhatsApp `messages` field.
5. Ensure the app is subscribed to the correct WABA.

### 13.5 Subscribe the app to the WABA

Meta’s endpoint is:

```http
POST /<WABA_ID>/subscribed_apps
Authorization: Bearer <SYSTEM_USER_TOKEN>
```

One WABA subscription covers webhook events for the phone numbers under that WABA.

### 13.6 Signature verification

Meta signs webhook payloads using an HMAC SHA-256 scheme and the App Secret, sent in the signature header (commonly `X-Hub-Signature-256`).

Correct sequence:

```text
raw POST bytes
   + App Secret
   → HMAC-SHA256
   → constant-time comparison with received signature
   → accept or reject
```

Critical:

- Verify against the exact raw bytes, not re-stringified JSON.
- The App Secret belongs in a secret/crypto credential.
- Do not use the System User token as the HMAC secret.
- Do not log the App Secret or full headers.
- If a provider owns the app, confirm whose App Secret signs the webhook.

### 13.7 Safe rollout

For an already-built system:

1. Test webhook and replies in a controlled environment.
2. Configure the App Secret in the Crypto credential.
3. Verify the computed signature against a known delivery.
4. Enable signature enforcement.
5. Immediately send a real message.
6. Roll back only the enforcement switch if valid traffic receives 401.

Never enable an environment-variable gate before the HMAC credential is ready.

### 13.8 Webhook reliability

Return HTTP 200 quickly for accepted deliveries. Meta can retry events when delivery fails or times out. Therefore:

- processing must be idempotent;
- store message IDs;
- do not send a second reply for a duplicate event;
- keep failed-event visibility;
- filter status events before expensive AI work.

---

## Chapter 14 — Send messages and understand results

### 14.1 Send endpoint

```http
POST https://graph.facebook.com/<VERSION>/<PHONE_NUMBER_ID>/messages
Authorization: Bearer <SYSTEM_USER_TOKEN>
Content-Type: application/json
```

Text example:

```json
{
  "messaging_product": "whatsapp",
  "recipient_type": "individual",
  "to": "<CUSTOMER_NUMBER_IN_INTERNATIONAL_FORMAT>",
  "type": "text",
  "text": {
    "preview_url": false,
    "body": "Hello! How can we help?"
  }
}
```

Template example:

```json
{
  "messaging_product": "whatsapp",
  "to": "<CUSTOMER_NUMBER>",
  "type": "template",
  "template": {
    "name": "order_update",
    "language": {
      "code": "en"
    }
  }
}
```

### 14.2 A successful API response is not final delivery

The send call can return a message ID before the handset receives the message. Use webhook statuses such as sent, delivered, read or failed for delivery monitoring.

### 14.3 Graph version

Use a supported Graph API version and review Meta’s changelog before upgrades. Keep the version in configuration, not scattered across many nodes.

---

## Chapter 15 — Message templates

### 15.1 When a template is required

Use an approved template for a business-initiated message outside the customer-service window.

### 15.2 Create

1. Open WhatsApp Manager.
2. Confirm the correct WABA.
3. Open **Message templates → Manage templates**.
4. Choose a category.
5. Use a unique, descriptive name.
6. Select language.
7. Write the body and variables.
8. Add header, footer or buttons only where useful.
9. Add realistic samples.
10. Submit and monitor status.

### 15.3 Good template

```text
Hello {{1}}, your appointment with {{2}} is confirmed for {{3}}.
Reply CHANGE if you need a different time.
```

Variables are clear, and the purpose is obvious.

### 15.4 Bad template

```text
Hi {{1}}, huge offer!!! Click now!!!
```

The purpose and variable are vague, the tone is spam-like, and it may create poor user feedback.

### 15.5 Template states

Operationally watch for:

- Pending
- Approved
- Rejected
- Paused
- Disabled

Only send a production campaign with an approved, available template.

### 15.6 Template governance

For every template record:

- WABA ID
- category
- language
- owner
- purpose
- opt-in source
- variables and validation
- current status
- last review date

---

# Part V — Compliance and keeping the number safe

## Chapter 16 — Customer consent and anti-ban practices

No guide can guarantee that a number will never be restricted. The goal is to operate in a way that respects the user and Meta policy.

### 16.1 The core permission rule

Only contact people who:

1. gave you their number; and
2. opted in to receive the relevant WhatsApp messages.

The opt-in should explain:

- business identity
- message category/purpose
- expected frequency where relevant
- how to opt out

### 16.2 Keep proof

Store:

- contact identifier
- date/time
- source/form/page
- consent wording/version
- selected categories
- IP or audit reference where lawful
- opt-out date and reason

### 16.3 Opt-out

Honor clear requests such as:

```text
STOP
UNSUBSCRIBE
বন্ধ করুন
আর মেসেজ দিবেন না
```

Process the opt-out immediately and suppress future non-required messages.

### 16.4 Frequency and relevance

Avoid:

- purchased or scraped lists
- blasting every contact
- repeated sends after no engagement
- misleading urgency
- unrelated category reuse
- too many reminders
- sending to invalid/stale numbers

Prefer:

- recent consent
- segmentation
- clear business identity
- useful content
- conservative frequency
- quiet hours
- campaign throttling
- test cohorts before scale

### 16.5 Quality signals

Blocks, reports and other negative feedback can damage quality and lead to limits, paused templates or account restrictions.

Monitor:

- quality rating
- block/report rate
- delivery failures
- opt-outs
- template pauses
- unexpected messaging-limit changes

Pause the campaign when quality degrades; do not “push through.”

### 16.6 Automation and human escalation

Meta policy permits automation but requires a clear escalation path. Provide a way to reach a person, for example:

```text
Type HUMAN to speak with our support team.
```

বাংলায়: Bot যেন মানুষকে আটকে না রাখে। প্রয়োজন হলে **“HUMAN” / “AGENT” / “মানুষের সাথে কথা বলবো”** অপশন দিন।

### 16.7 Sensitive data

Do not ask users to send:

- full card details
- passwords
- one-time passwords except a legitimate, secure authentication flow
- national identity numbers unnecessarily
- medical or financial details without lawful need and controls

Publish a privacy policy explaining collection, use, retention, sharing and deletion.

### 16.8 Restricted commerce

Review the current WhatsApp Business Messaging Policy before onboarding or promoting regulated/restricted goods or services. Policy can vary by product, location and message type.

### 16.9 Emergency stop

Maintain a kill switch such as `botOn=false` that stops automated outbound replies while keeping logging/diagnostics available.

---

## Chapter 17 — Production operations

### 17.1 Daily

- check send failures and error alerts;
- inspect quality changes;
- check unexpected volume;
- confirm the bot’s main greeting works;
- review human-escalation queue.

### 17.2 Weekly

- review opt-outs and complaints;
- review template status;
- confirm billing/payment health;
- sample conversation quality;
- check webhook retries and duplicates;
- verify backups.

### 17.3 Monthly

- review Business Portfolio people/partners;
- review System User assets and permissions;
- rotate secrets according to policy;
- reconcile Meta charges;
- review privacy retention/deletion;
- test incident rollback;
- verify legal information remains current.

### 17.4 Change management

For every production change:

1. write the reason;
2. export/backup current configuration;
3. change one isolated concern;
4. test;
5. monitor;
6. record result;
7. keep rollback instructions.

### 17.5 Token incident

If a token is exposed:

1. stop sharing/logging it;
2. create and verify a replacement;
3. update production;
4. confirm sends;
5. revoke the exposed token;
6. audit logs and System User activity;
7. document the incident.

### 17.6 App Secret incident

If the App Secret is exposed, follow Meta’s supported secret-reset path, update all signature verification clients and test webhooks. Expect a coordinated change; do not reset it casually during peak traffic.

---

# Part VI — Multi-client and provider operations

## Chapter 18 — Professional structure for many businesses, Pages and numbers

### 18.1 Single company, multiple brands

Use one Business Portfolio only when the legal/operational ownership is genuinely shared. Keep separate Pages, numbers and mapping records.

### 18.2 Agency or SaaS

Do not claim ownership of client assets unnecessarily. Prefer partner access or Meta’s proper client onboarding flow.

Recommended isolation:

```text
Client A WABA → Client A credentials → Client A n8n project/data
Client B WABA → Client B credentials → Client B n8n project/data
```

### 18.3 Environment isolation

Use separate values for:

- development app/WABA/number
- production app/WABA/number
- callback URL
- credentials
- data stores

Never test destructive webhook or token changes on a client’s only production number.

### 18.4 Direct Meta versus providers

| Option | Strength | Watch carefully |
|---|---|---|
| Direct Meta Cloud API | Direct ownership/control; fewer abstraction layers | You own engineering and operations |
| Twilio | Mature messaging tooling/support | Twilio pricing and abstraction in addition to Meta |
| WATI | Inbox/automation-focused managed product | Vendor features, fees and migration |
| ChatSyncs | Simpler provider API model | Provider token/endpoints are not Meta Graph credentials |
| WABAConnect/other providers | Onboarding and business tooling | Verify official status, ownership, data processing, support and exit path |

Due diligence before choosing any provider:

1. Who owns the WABA and phone number?
2. Can the business leave without losing the number/templates?
3. Is the provider listed in Meta’s partner ecosystem?
4. What are all Meta and provider fees?
5. Who is data processor/controller?
6. Where is data stored?
7. What is the support SLA?
8. How are tokens and webhooks secured?
9. Is there an export/API?
10. What happens when the contract ends?

Third-party blogs are useful for operational ideas but Meta policy and official API documentation remain authoritative.

---

# Part VII — Your verified project

## Chapter 19 — Current `test-wa-01` project record

### 19.1 Confirmed assets

| Asset | Confirmed value/status |
|---|---|
| Business Portfolio | `Mojar Businesse` |
| Business Portfolio ID | `772058922214937` |
| Meta app | `test-wa-01` |
| App ID | `1696960038170434` |
| Production WABA | `Wa Test` |
| Production WABA ID | `3711248001500577` |
| Old duplicate WABA | `Wa Test` — ID `1012460824654497` |
| Meta test WABA | `Test WhatsApp Business Account` — ID `1532054161699546` |
| Connected display number | `+880 … 1803` |
| Phone Number ID | `1163595223511668` |
| System User | `n8n-bot` |
| System User ID | `61592557825498` |
| Webhook | `https://vibeacademy.cloud/webhook/whatsapp-inbound` |

### 19.2 Confirmed completed

- The real phone is connected and has high quality in the captured UI.
- The production WABA is identified by ID.
- The System User is assigned to the correct app and WABA.
- The permanent token is valid.
- Token expiration is Never.
- Data-access expiration is Never.
- Permissions include:

```text
business_management
whatsapp_business_management
whatsapp_business_messaging
```

- n8n has a Header Auth credential named `WhatsApp Token`.
- Its required format is:

```text
Header name: Authorization
Header value: Bearer <PERMANENT_SYSTEM_USER_TOKEN>
```

### 19.3 Still required

1. Add/assign a valid payment method to WABA `3711248001500577` specifically.
2. Complete Business Verification when available/required.
3. Publish the latest WA-01 draft containing the fixed Google Sheets schemas and Touch State mapping.
4. Send a real `hi`.
5. Confirm the expected phone reply.
6. Inspect the Graph send node and webhook status if delivery fails.

### 19.4 Do not repeat

- Do not generate another temporary token.
- Do not change the production WABA because another `Wa Test` name appears.
- Do not put the token in the workflow body.
- Do not enable the signature gate until the Crypto/App Secret credential is present and tested.
- Do not delete the old WABA yet.

---

## Chapter 20 — Troubleshooting decision tree

```text
No reply
  │
  ├─ No n8n execution?
  │    ├─ workflow published?
  │    ├─ callback URL correct?
  │    ├─ app subscribed to correct WABA?
  │    └─ real message event, not only Meta test?
  │
  └─ Execution exists
       ├─ 401 near signature gate → App Secret/raw-body/signature setup
       ├─ code 190 → expired/invalid/wrong-app access token
       ├─ code 131042 → payment/billing problem
       ├─ send succeeds but no handset delivery → inspect status webhook
       ├─ duplicate replies → dedupe/fast-200/retry handling
       └─ workflow green but no reply → inspect each continue-on-error node
```

### 20.1 Error 190

Meaning: token is invalid, expired or incompatible with the app/asset.

Check:

1. Access Token Debugger.
2. App ID.
3. System User.
4. permissions.
5. WABA/app asset assignments.
6. `Authorization: Bearer <token>` format.

### 20.2 Error 131042

Often indicates a payment/billing eligibility problem. Confirm the payment method on the exact production WABA, not only at portfolio level.

### 20.3 Meta cannot verify callback

Check:

- public HTTPS;
- GET route is reachable;
- verify-token exact match;
- plain challenge response;
- production URL, not test URL;
- published workflow;
- no authentication screen in front of webhook.

### 20.4 Callback verifies but real messages do not arrive

Check:

- `messages` field subscription;
- app subscribed to the correct WABA;
- number belongs to that WABA;
- correct app;
- production workflow published;
- event filters are not discarding inbound messages.

### 20.5 Every message receives 401

Check:

- HMAC credential exists;
- correct App Secret;
- raw body used;
- `sha256=` prefix handling;
- constant-time comparison;
- gate not enabled prematurely.

### 20.6 Two WABAs named `Wa Test`

This is not proof of a problem. Compare IDs:

```text
Use production: 3711248001500577
Do not select by name alone: 1012460824654497
```

---

## Chapter 21 — New-project master checklist

### Foundation

- [ ] Human admins use real accounts and 2FA
- [ ] Correct Business Portfolio selected
- [ ] Business Information matches legal documents
- [ ] Backup admin added
- [ ] Page created/claimed and completed
- [ ] Asset register created

### App

- [ ] Business app/use case created
- [ ] Correct portfolio linked
- [ ] App ID recorded
- [ ] contact email, icon and category completed
- [ ] privacy-policy URL completed
- [ ] data-deletion method completed
- [ ] roles and access reviewed

### WhatsApp

- [ ] Correct WABA identified by ID
- [ ] number ownership and migration plan confirmed
- [ ] phone verified
- [ ] two-step PIN stored securely
- [ ] Phone Number ID recorded
- [ ] display name/profile completed
- [ ] payment attached to correct WABA

### Token

- [ ] System User created
- [ ] exact app assigned
- [ ] exact WABA assigned
- [ ] permanent token created
- [ ] scopes verified
- [ ] Access Token Debugger checked
- [ ] token stored only in credential manager
- [ ] rotation process documented

### Webhook

- [ ] public HTTPS callback
- [ ] GET challenge works
- [ ] POST events work
- [ ] `messages` subscribed
- [ ] app subscribed to WABA
- [ ] raw-body signature verification configured
- [ ] fast 200 response
- [ ] dedupe
- [ ] status events separated

### Messaging and compliance

- [ ] opt-in wording approved
- [ ] consent evidence stored
- [ ] opt-out works
- [ ] human escalation works
- [ ] templates approved
- [ ] 24-hour rule implemented
- [ ] frequency controls
- [ ] quality alerts
- [ ] privacy/retention/deletion implemented
- [ ] emergency bot-off switch tested

### Production

- [ ] business verification reviewed
- [ ] live test from a real phone
- [ ] delivery status verified
- [ ] billing checked
- [ ] monitoring and alerts
- [ ] backups
- [ ] incident owners
- [ ] monthly access review

---

# Official and supporting sources

## Primary Meta/WhatsApp sources

- [Meta’s official WhatsApp Cloud API collection and documentation](https://www.postman.com/meta/whatsapp-business-platform/collection/wlk6lh4/whatsapp-cloud-api)
- [Meta WhatsApp Business Platform official Postman overview](https://www.postman.com/meta/whatsapp-business-platform/overview)
- [System User access token setup](https://www.postman.com/postman/brewing-postman-flows/folder/1rdcudw/step-1-get-system-user-access-token)
- [Webhook subscriptions](https://www.postman.com/meta/whatsapp-business-platform/folder/ypn8q0n/webhook-subscriptions)
- [Subscribe app to a WABA](https://www.postman.com/meta/whatsapp-business-platform/request/0yubu4i/subscribe-app-to-whatsapp-business-account)
- [Phone-number registration](https://www.postman.com/meta/whatsapp-business-platform/folder/zuoeksl/registration)
- [Get phone numbers and quality information](https://www.postman.com/meta/whatsapp-business-platform/request/86mq7mn/get-phone-numbers)
- [Send WhatsApp messages](https://www.postman.com/meta/whatsapp-business-platform/folder/13382743-ba8d099d-007e-4b52-b9f2-3cf3c60e4fbc)
- [Message templates](https://www.postman.com/meta/whatsapp-business-platform/folder/lczy75a/templates)
- [Business profiles](https://www.postman.com/meta/whatsapp-business-platform/folder/13382743-2e0565c0-6b03-4ced-ae8e-bf6534ef1125)
- [Official WhatsApp Business Platform pricing](https://business.whatsapp.com/products/platform-pricing)
- [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy)
- [Meta partner paths](https://business.whatsapp.com/partners/become-a-partner)
- [Documents for business verification](https://www.facebook.com/help/287728524907292)
- [Facebook business verification help](https://www.facebook.com/help/243868559497297/)
- [Connect a Facebook Page and WhatsApp account](https://www.facebook.com/help/iphone-app/2783732558314697)
- [Facebook Page access](https://www.facebook.com/help/510247025775149/)
- [Graph API changelog](https://developers.facebook.com/docs/graph-api/changelog/)
- [Meta Graph Webhooks getting started](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/)

## Provider and implementation references

These are supporting operational sources, not replacements for Meta policy:

- [Twilio: WhatsApp opt-in requirements](https://help.twilio.com/articles/360017773294)
- [Twilio: sender limits and quality rating](https://help.twilio.com/hc/en-us/articles/360024008153-WhatsApp-Sender-Message-Limits-and-Quality-Rating)
- [Twilio: production sender and template lifecycle](https://help.twilio.com/articles/360039246774-Twilio-WhatsApp-production-sender-and-template-creation)
- [Twilio WhatsApp self-sign-up](https://www.twilio.com/docs/whatsapp/self-sign-up)
- [ChatSyncs: developer API explained](https://docs.chatsyncs.com/developer-api/explained)
- [ChatSyncs: WhatsApp API glossary](https://docs.chatsyncs.com/meta-api/concepts/whatsapp-api-glossary)
- [WABAConnect blog](https://wabaconnect.com/blog/)
- [WATI WhatsApp API overview](https://www.wati.io/blog/whatsapp-business-api/)
- [Raw-body webhook signature implementation note](https://socialhook.io/en/blog/whatsapp-webhook-setup-reference)

---

## Final operating rule

Before every Meta action, say this aloud:

> “Which Business Portfolio, which App ID, which WABA ID and which Phone Number ID am I changing?”

If you cannot answer all four where relevant, stop and verify the asset register.
