# Phase 3 — Rich Messenger UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Messenger feels like a real shop assistant: tap-to-answer chips, product picture cards with Order/Details buttons, Get Started + ice breakers + persistent menu, typing visible while the bot thinks, and a 👍 reaction to "thanks".

**Architecture:** Transform `scripts/v2/rich-ux.mjs` (runs after `smartReplies` in `build.mjs`) + shared snippet additions (`TEXTS.productIntro/btnOrder/btnDetails`, `defaultChips()`, `firstImage()`). Product cards and the reaction are **separate, non-fatal sends after the main reply is accepted** (main reply/lease/memory logic untouched). Messenger Profile (Get Started / ice breakers / menu) is a **separate manual workflow** the owner runs once (it changes the Page itself).

**Spec:** `../MESSENGER-V2-UPGRADE-PLAN.md` §1 rows Buttons, Carousel, Get Started/ice breakers/menu, Typing, Reactions; §3 platform limits.

## Global Constraints
- Master-plan constraints apply. Quick replies ≤ 13, title ≤ 20 chars; generic template ≤ 10 elements, title/subtitle ≤ 80, ≤ 3 buttons, button title ≤ 20.
- Cards only for real products (non-placeholder, active) **with an image URL**. No images → no cards (text answer only).
- Postback payloads: `GET_STARTED` → "Hi"; `ORDER:<id>` / `DETAILS:<id>` → synthesized request; synthesized text never decides language (history does).
- Profile settings only change when the owner runs `FB-03 · Messenger Profile Setup` by hand.
- Typing is shown as soon as a turn is accepted (before memory/AI work) and refreshed before sending; no explicit `typing_off` before the reply (sending clears it).
- Reaction is best-effort (Dec-2025 API; failures logged, never block).

## Tasks
- [ ] 3.1 Snippets: `defaultChips(mode)` (Products / Delivery / Payment / Talk to human per language), `firstImage(p)`, texts `productIntro`, `btnOrder`, `btnDetails`. Tests: chip titles ≤ 20 chars, 3 languages; chip titles route correctly (Products → product list, Talk to human → handoff in all 3 languages).
- [ ] 3.2 Parser (14): `GET_STARTED`, `ORDER:`, `DETAILS:` mapping + `synthetic_text`; router (22): synthetic → language `UNKNOWN` (filled from history). Tests: payload mapping with product name.
- [ ] 3.3 Matcher (74): product-list request + real products with images → `product_cards` + intro text; quick-reply answers get default chips (Config `suggestionChipsOn`, default on). Tests.
- [ ] 3.4 AI: schema `suggestions` (≤3) + `show_products` (ids); prompt guidance; 42 maps to `quick_replies` / validated `product_cards`. Tests.
- [ ] 3.5 Envelope (25): `cards_payload_json` (generic template, Order/Details postbacks), `react_to_mid` for thanks messages. After accepted send: `50b` cards? → `50c` send cards; `50d` thanks? → `50e` react 👍 — all leaf, errors → side-effect log. Tests.
- [ ] 3.6 Typing: early `typing_on` branch from 73c (positioned above the main branch so it runs first in v1 order); 44 → 94b (typing_off bypassed, node disabled). Tests on wiring/order.
- [ ] 3.7 `FB-03 · Messenger Profile Setup` (inactive, manual): Read Config → Build Profile (get_started, ice_breakers default + bn_IN, persistent_menu default + bn_IN) → POST `/{ver}/me/messenger_profile` → summary. Validate.
- [ ] 3.8 Build, all suites, push v2, validate, instance == build.
