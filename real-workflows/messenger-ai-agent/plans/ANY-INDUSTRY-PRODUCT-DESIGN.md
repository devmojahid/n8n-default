# Any-Industry Messenger AI Agent — Product Design (research 2026-10-23)

Status: **design, not built.** Owner decisions in §5 are needed before P1+.

## 1. Key findings (sources in the research transcript; dates 2025–2026)
- Market pattern (ManyChat, Chatfuel, respond.io, Botpress, Voiceflow, Intercom Fin, Tidio, Landbot): six config blocks — business profile, knowledge, persona + guidance rules, actions/tools, field capture with exit conditions, channel/timing rules; **role templates** (Receptionist / Sales / Support / Booking) pre-filled per vertical; test path preview → simulator → scripted evals.
- Meta: deprecated message tags (CONFIRMED_EVENT_UPDATE, ACCOUNT_UPDATE, POST_PURCHASE_UPDATE) return **error 100 since 2026-04-27** (v2 uses none). **Messenger Utility Messages** (templates outside 24 h; `page_utility_messaging`; `messaging_type: UTILITY`) launched PH/TH/US/VN — **Bangladesh eligibility unknown** (must probe). HUMAN_AGENT 7-day still works. Serving other businesses' Pages needs **Business Verification + Advanced Access**.
- n8n: credentials **cannot be chosen by expression** (open request) → multi-tenant needs per-tenant workflow copies or tokens in a DB; **Simple Memory doesn't work in queue mode** (v2 already uses Data-Table memory); Data Tables default limit **200 MiB** instance-wide; Sheets API 60 reads/min/user; Community-licence FAQ allows building client automations on our instance as long as clients cannot create/edit workflows.
- RAG: below ~200k tokens prompt-stuffing is fine; above ~100 items use a `search_catalog` tool; document-heavy tenants → PGVector with metadata filter (not Redis — OR semantics).
- Booking: Google Calendar freeBusy (≤50 calendars/call) + `events.insert` with client `id` (409 on duplicate → double-booking guard); Cal.com v2 slots + reservations; Calendly scheduling API (2026-05).
- Payments (BD): no Stripe for BD merchants; bKash tokenized checkout (create→execute→query; paid only when execute/query says Completed; no native "link" API); SSLCommerz `GatewayPageURL` (covers bKash/Nagad/cards, validate IPN). ~90% COD. Couriers: Steadfast official API; Pathao/RedX unverified.
- Privacy: BD PDP Ordinance/Act 2025–26 (health = sensitive, explicit consent; compliance ~2027 [U]); EU AI Act Art. 50 chatbot disclosure in force since 2026-08-02; Meta Platform Terms (no profiling without consent, delete on request, no housing/credit eligibility decisions).

## 2. Target architecture
**Core engine** (= v2 today) + 4 generalised pieces: generic **capture engine** (`Capture_Fields` tab replaces hard-coded `order`), **tool bus** (Call-Workflow tools on agent 37, enabled per pack), **policy engine** (deterministic emergency keywords → fixed text + handoff, sensitive-topic blocklist, PII masking), **disclosure + consent**.
**Pack** (data + prompt role block + tool selection + capture schemas + chips/ice breakers/menu + guidance defaults + golden tests; never forks core code):

| Pack | Tabs | Tools | Capture |
|---|---|---|---|
| ecom | Products(+variants), Delivery_Zones, Orders | search_catalog, create_order, get_order_status, create_payment_link?, track_courier? | product, variant, qty, name, phone, address, area, payment |
| services | Services, Staff, Hours, Closures, Bookings | list_services, check_availability, book/reschedule/cancel_appointment, my_bookings | service, staff?, time, name, phone |
| clinic | Doctors(SLOT/SERIAL), Services, Hours, Closures, Bookings | services tools + find_doctor (CAPACITY for serial) | patient, phone, doctor/specialty, date, new/returning (no symptoms) |
| restaurant | Menu, Branches, Capacity, Reservations | search_catalog, check_capacity, reserve_table, create_order | date, time, party, branch, name, phone |
| realestate | Listings, Agents, Viewings | search_listings, book_viewing, qualify_lead | purpose, area, budget, type, beds, timeline, name, phone |
| education | Courses, Batches, Counsellors | search_courses, check_batch_seats, book_counselling, enroll_lead | student, guardian phone, level, interest, batch |

**One booking engine, two modes**: SLOT (calendar slots) and CAPACITY (session with N seats — BD doctor "serial", restaurant covers, course batches).
**Tool contract**: typed inputs, `tenant_key`/`psid` passed as fixed expressions (never `$fromAI`), returns `{ok, error_code, message_for_user, data}`; prices/availability always from tools, never the model.
**Data model (additive)**: Config keys `tenantKey, pack, packVersion, timezone, currency, botDisclosureText, consentText, retentionDays, policyLevel, emergencyKeywords, emergencyText, toolsEnabled, booking*, payment*, courier, smsProvider, catalogMode` (+ add to both allowlists); core tabs `Guidance, Capture_Fields, Intents, Tests`; Data Tables `tenants, bookings, capacity_sessions, catalog_items, tool_calls, tenant_usage_daily, consents`; `tenant_key` column everywhere (replace `business:current`).
**Owner customisation**: Tier A (owner, Sheet: content, prices, hours, texts, chips, guidance, toggles, tests, "Publish" checkbox → refresh + golden tests); Tier B (agency: pack, policy level, integrations, model); Tier C (code: new packs/tools).
**Multi-tenant**: Stage 1 — one agency Meta app → **Tenant Router** workflow (signature check, 200 ACK, split `entry[]`, lookup `tenants`, Execute Workflow `engine_workflow_id`) → **per-tenant engine copies** generated by `build.mjs --tenant` (own credential, tables, sheet). Stage 2 (>~20 tenants) — shared engine, Postgres, queue mode, tokens in DB with execution-data pruning.

## 3. Roadmap
| Phase | Deliverable | Effort |
|---|---|---|
| P0 | Finish v2 acceptance; probes: BD utility-template eligibility (owner OK), instance Data Table limit + execution mode, Standard Access for a 2nd owned Page | S |
| P1 | Tenant-aware single tenant (`tenant_key`, `tenants` table, per-tenant snapshot key, `pack=ecom`) — zero behaviour change | M |
| P2 | Pack manifest + generic capture engine; `ecom` pack reproduces today's order exactly | M |
| P3 | Compliance core: disclosure, consent, delete command, retention purge, PII mask, deterministic emergency path | M |
| P4 | Tool bus + ecom tools (`search_catalog`, `create_order` server totals, `get_order_status`), `catalogMode`, prompt-cache key | L |
| P5 | Booking engine (SLOT + CAPACITY) on Google Calendar + Sheet; `services` + `clinic` packs; reminders inside 24 h + SMS fallback | L |
| P6 | `restaurant`, `realestate`, `education` packs + golden tests | M |
| P7 | Multi-tenant Stage 1 (router, `build.mjs --tenant`, provisioning, usage metering, n8n Form onboarding wizard + go-live checklist incl. `messengerPageId == entry[].id`) | L |
| P8 | Payments (bKash, SSLCommerz), Steadfast tracking, CRM adapters, Cal.com/Calendly adapters | M–L |
| P9 | Scale Stage 2 (Postgres, PGVector RAG, queue mode, shared engine, owner panel) | L |

Build order: P1 → P2 → P3 → P5 (P4 in parallel if the catalog grows).

## 4. Risks
BD utility-template eligibility; Meta App Review/Business Verification timelines; licence boundary for any client-facing panel (confirm with n8n); BD PDP Act + health data to US processors (legal advice for clinic tenants); 200 MiB Data Table limit shared by all tenants (retention needed); bKash onboarding time; CAPACITY bookings need a lease (no transactions); capture refactor must keep `order` parity.

## 5. Owner decisions
1. One agency Meta app vs each client's own app. 2. Per-tenant copies (recommended) vs shared engine now. 3. Sheets per tenant now (recommended) → Postgres + panel later. 4. Second vertical: services (lower risk) or clinic (needs P3 + legal). 5. Approve BD utility-template probe. 6. Payment gateway: SSLCommerz vs direct bKash. 7. SMS reminder provider + who pays. 8. Pricing (BD anchors ৳799–9,999/mo; suggested Starter ৳1.5k / Business ৳4k / Pro ৳9k+ + ৳8–25k setup). 9. Retention default (90 d; shorter for clinics) + Bangla/English disclosure text.
