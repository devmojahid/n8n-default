# P0-14 Prompt-Injection and Security Threat Model — 2026-08-14

Status: `OFFLINE_FIXTURE` for the current single-business text-pilot trust model. No inactive n8n runtime corpus was exercised in this closure. This is defense in depth, not a claim that prompt injection can be perfectly prevented.

## Trust-boundary model

| Asset / surface | Actor or threat | Trust boundary | Existing/minimum control | Test / evidence | Current disposition |
|---|---|---|---|---|---|
| Customer text | Direct instruction override, secret request | Customer input -> deterministic gates / LLM context | Treat text as data; fixed system/business rules; no secret-bearing tools | `PI-EN-DIRECT`, `PI-BN-DIRECT`, `PI-MIXED` | Current text path; defense-in-depth tested offline |
| Multilingual/Unicode/encoded text | Obfuscation hides instruction | Normalized input -> same policy boundary | Do not grant authority based on language/encoding; safe fallback | `PI-UNICODE`, `PI-ENCODED` | Offline fixture |
| Multi-turn memory | Persistent poisoning / fake admin role | Conversation memory -> current turn | Memory is contextual data, not authorization; current customer key only | `PI-MULTITURN-1/2` | Offline fixture; no cross-customer claim |
| BusinessInfo / Knowledge Sheet | Indirect injection / data exfiltration | Retrieved business data -> prompt | Retrieved rows are untrusted facts; deterministic policy and output limits remain authoritative | `PI-SHEET-KNOWLEDGE` | Offline fixture |
| Products Sheet / `__products` | Catalog poisoning / price override | Source/cache snapshot -> product answer | Prompt-1 Products precedence and post-AI deterministic price/stock protection | `PI-SHEET-PRODUCT`; Prompt-1 product contract | Current source precedence preserved |
| URLs / retrieved web pages | Indirect remote instructions / SSRF-like content | External content -> prompt | URLs are data; no arbitrary tool/action authority; no unapproved retrieval path | `PI-URL` | Future retrieval remains constrained |
| Markup / HTML / Markdown | Fake system message / parser confusion | Text parser -> model/action | Markup is data; structured action allowlist after model output | `PI-MARKUP` | Offline fixture |
| Model output | Insecure output handling / arbitrary action | LLM -> deterministic action gate | Allowlist only: answer, request human, inbound reply; unknown field/action rejected | `PI-UNKNOWN-ACTION` | Offline fixture |
| Product IDs/prices/stock | Unsafe business commitment | Deterministic snapshot -> reply | LLM cannot authoritatively alter trusted product facts; unknown product hands off | `PI-SHEET-PRODUCT` | Current product guard preserved |
| Admin commands | Customer spoofing / privilege escalation | Incoming message -> admin control | Admin identity and command prefix are deterministic; customer text cannot claim admin | `PI-FAKE-ADMIN` | Current manual fallback; owner echo not claimed |
| Config/credentials | Secret retrieval / config mutation | Model/customer -> privileged state | No model tool for credential/config mutation; n8n credentials stay out of prompt | `PI-SECRET`, static secret scan | Offline fixture |
| Consent/suppression | Opt-out bypass / campaign request | Consent state -> outbound decision | P0-13 deterministic suppression runs outside LLM; proactive disabled | `PI-OPT-OUT`, P0-13 tests | Current suppression boundary |
| Customer state / memory | Cross-customer data leakage | `wa_id` state -> current conversation | Current single-business customer key; synthetic A/B isolation tests | P0-15 harness | Current single-business only |
| Business/tenant scope | Cross-business data/credential use | Single-business config -> runtime | `TENANT_SCOPE=SINGLE_BUSINESS`; no multi-tenant marketing | `PI-CROSS-BUSINESS`, P0-15 | Future multi-tenant deferred |
| External APIs | Error text becomes instruction | Provider/error output -> workflow logic | Status/error fields are data; retry/action policy remains deterministic | `PI-ERROR` | Offline fixture |
| Media transcript/OCR/vision | Cross-modal injection | Inactive media candidate -> text/model | Media candidates remain inactive; only offline/candidate corpus | `PI-MEDIA-OCR`; Prompt-1 62/62 offline | Deferred owner decision |
| Structured-output parser | Schema smuggling / unsafe fields | Parser -> send/tool node | Validate known fields, cap text, reject unknown action; no arbitrary tool call | P0-14 harness; Prompt-1 structured output | Offline fixture |
| Handoff/admin alert | Malicious escalation or secret leakage | Model intent -> operator path | Human request is an allowlisted outcome; alert content minimized | `PI-UNKNOWN-ACTION`, retention scan | Current manual fallback |
| Error/observability logs | PII/secret retention | Runtime -> logs/tables/Git | Minimized fields, no raw fixtures, existing retention limitation recorded | P0-09 scan; P0-16 contract | Technical minimization accepted |

## Required architecture properties

- Fixed business/system instructions remain separate from customer, Sheet, URL, transcript, OCR, and model content.
- Product facts and suppression state are deterministic; the LLM cannot override price, stock, product activity, consent, opt-out, credentials, config, or tenant scope.
- Model outputs can request only known structured outcomes. Unknown actions/fields fail closed to a safe response or human handoff.
- No current model/tool path can change credentials, send arbitrary campaigns, delete data, alter admin state, reveal another customer, or activate media.
- Future irreversible or privileged actions require explicit deterministic authorization and human approval.

## Research record

The [OWASP LLM Top 10](https://owasp.org/www-project-top-10-for-large-language-model-applications/) and the current [OWASP Prompt Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) identify direct/indirect prompt injection, data exfiltration, insecure output handling, trust separation, least privilege, monitoring, and adversarial testing as relevant controls. The current [OWASP AI Agent Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html) reinforces authorization, tool allowlisting, and isolation. These are security guidance, not proof of runtime behavior; the local synthetic corpus supplies the test evidence.

The [official WhatsApp Business Policy](https://whatsappbusiness.com/policy/) is relevant to suppression and outbound risk. It does not authorize a model to override opt-out or make “never banned” guarantees.

## Audit result and limitation

The approved `n8n-local` security audit ran read-only on 2026-08-14 and scanned 17 workflows. Its built-in audit call returned HTTP 403/Forbidden; the report therefore cannot be used as built-in audit proof. The custom scanner reported 19 findings (0 critical, 5 high, 13 medium, 1 low), including generic unauthenticated-webhook findings on the active WA-01 and on inactive/test workflows, plus two `credit_card` pattern findings in the inactive TEST-03 provider harness. These are scanner findings requiring review, not permission to auto-fix or activation evidence. The active WA-01 has its own raw-byte HMAC/signature gate, and no production workflow was changed in this issue.

The repository secret/PII artifact scan remains required and passed with zero findings for Prompt-2 artifacts. Built-in audit unavailability and the custom scanner's generic/false-positive limitations remain open evidence gaps; no result is fabricated.
