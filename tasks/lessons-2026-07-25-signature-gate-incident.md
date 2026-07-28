# Incident Deep-Dive — WhatsApp Gateway dead for 3 days: `access to env vars denied`

**Date:** 2026-07-25 · **Workflow:** WA-01 `xMlUjN9d6G1YGAuj` · **Instance:** vibeacademy-cloud, n8n **2.29.10 self-hosted**
**Companion to** `tasks/lessons.md` (append-only ledger). This file is the long-form record; the ledger
carries the one-line pointer. Read this before touching signature validation, `$env`, `$vars`, WA-04,
or any Meta webhook in this project.

---

## 1. The one-line story

A workflow that was built correctly, validated clean, published correctly, and wired to Meta correctly
**received every real customer message and threw all of them away**, for three days, silently — because
one Switch node read `$env`, and n8n **2.0 changed the default** so `$env` throws instead of returning empty.

Nobody made a mistake. **The platform moved under a correct design.**

---

## 2. What was actually true (evidence, not assumption)

Verified live against the instance on 2026-07-25:

| Claim people believed | Reality | Evidence |
|---|---|---|
| "Real messages don't arrive — the app is in Development mode" | **False.** Real messages arrive fine | Execution `5755923`: text `hi` from `8801773362693`, real `wamid`, real `display_phone_number 8801826311803` |
| "The signature check isn't working / secret is wrong" | **False.** It is byte-perfect | computed `sha256=2f180bdd…1248` **===** the `x-hub-signature-256` header, identical |
| "The Crypto credential is missing" | **False.** Attached and working | `credentials.crypto = WhatsApp App Secret`; `hmacHex` produced on every run |
| "`__quick_replies` / `__knowledge` are empty" | **Was true, now false** | 4 quick replies + 3 FAQ rows cached, synced 21:11 |
| "Fix it with `$vars.WA_SIGNATURE_CHECK_ENABLED`" | **Impossible on this instance** | Variables are Enterprise-only on self-hosted; `$vars` renders with a 🔒 in the execution's Variables panel |
| "Set `WA_APP_SECRET` on the server" | **Impossible and harmful** | No env access; and setting it would flip the gate to enforce while the HMAC read a *different* source |

**The only defect was two expressions in one node.**

---

## 3. Root cause chain — five failures stacked

### 3.1 The platform change (the actual trigger)

n8n **2.0.0** (released 2025-12-05) flipped the default of `N8N_BLOCK_ENV_ACCESS_IN_NODE` from `false`
to `true`. From n8n's own breaking-changes page:

> "The default value for `N8N_BLOCK_ENV_ACCESS_IN_NODE` is now `true`, blocking environment variable
> access from the Code node. … For sensitive data, use credentials or other secure methods instead of
> environment variables."

The error message names the variable itself: *"If you need access please contact the administrator to
remove the environment variable `N8N_BLOCK_ENV_ACCESS_IN_NODE`"*.

The project's `$env` habit came from `CLAUDE-previus.md` line 166 — `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`
— which was **correct advice for the Messenger build** on n8n 1.x. The upgrade silently invalidated it.

> **Rule — a platform default is a dependency.** Any design that relies on a default *staying* what it is
> has an invisible version pin. When the host upgrades, re-verify every assumption that a default granted
> you. Record the version a design was validated against, next to the design.

### 3.2 The safety valve was built on the wrong distinction

The gate was designed to fail open during setup:

```js
// rule s1 "verified"
($env.WA_APP_SECRET || '') !== '' && ('sha256=' + $json.hmacHex) === (header || '')
// rule s2 "unverified"  ← the intended grace lane
($env.WA_APP_SECRET || '') === ''
```

`|| ''` protects against **empty**. It does nothing against **throws**. Env access was *blocked*, not
*unset*, so both rules threw before any comparison ran — and a Switch whose rules throw does not fall
through to its fallback output either. The node hard-failed, taking the whole execution with it.

> **Rule — `|| ''` is not a try/catch.** A default-value guard only handles a value that is absent. It
> cannot handle an accessor that raises. If a guard exists to keep a system alive, ask explicitly:
> *"what if reading this throws?"* — and if that's possible, the guard belongs in `onError`, not in `||`.

### 3.3 Two sources of truth for one secret, in two different systems

The **enable/disable decision** read `$env.WA_APP_SECRET`. The **HMAC itself** read the Crypto
credential. Same conceptual secret, two independent stores that could not see each other.

This produced the trap documented in `lessons.md` on 2026-07-24: following the old setup guide's
"set `WA_APP_SECRET` and restart" would have turned enforcement ON while the credential was blank →
401 on every real Meta event → messages lost and Meta retrying for 7 days. **The documented hardening
step would have destroyed the system.**

> **Rule — a switch and the thing it switches must live in the same store.** If the toggle is in env and
> the secret is in a credential, they will disagree, and the disagreement is silent. Same rule the
> hardcoded-verify-token incident (2026-07-19) taught; this is its second occurrence in one project.

### 3.4 The failure was invisible

`WA-01` and `WA-04` had **no `errorWorkflow` configured** (SUB-1 and WA-05 did). So seven consecutive
WA-01 crashes wrote **zero** rows to `wa_errors` and sent **zero** alerts. The only trace was the
Executions list, which nobody had reason to open — because from Meta's side the dashboard said
*"Successfully tested the messages v25.0 webhook field."*

> **Rule — `errorWorkflow` is not optional, and "we built an error handler" is not the same as "it is
> attached." Audit the setting on every workflow, every time. An error handler nothing points at is
> decoration.**

> **Rule — a green toast on the sender's side proves delivery, not processing.** Meta's "Successfully
> tested" means it got a TCP response. It says nothing about what happened inside.

### 3.5 The ACK sat behind the thing that could fail

Architecture doc says *"Ack-first webhook. WA-01 responds 200 before any processing."* The deployed
graph did the opposite: `Webhook → Raw→Text → HMAC → Signature Gate → Respond 200`. The ACK was
downstream of four nodes, including the one that failed.

Consequence: Meta got no clean response. Executions at 14:21:14, :16, :17, :20, :36 — five deliveries
in 22 seconds — are consistent with retries.

> **Rule — the ACK must be upstream of everything that can fail, or the design is not ack-first no
> matter what the document says. Check the deployed `connections`, not the diagram.**

---

## 4. What "documentation drift" cost here

Six repo files still instruct setting `WA_APP_SECRET`: `START-HERE.md`, `SETUP-GUIDE.md`,
`ARCHITECTURE.md`, `TEST-PLAN.md`, `DEPLOYMENT.md`, `CHANGELOG.md`. All are now actively harmful.
The repo's `WA-01-gateway.json` still carries `"secret": "={{ $env.WA_APP_SECRET }}"` as a **node
parameter** — the pre-2.7.0 Crypto shape that no longer exists.

> **Rule — when a phase moves a node, renames a field, or changes where a secret lives, grep the repo
> for the old name in the same commit.** A guide that names a node or a variable is a dependency of it.
> Stale instructions are worse than no instructions: a beginner follows them faithfully into the wall.

---

## 5. The n8n platform facts this cost us, now recorded

Verified against n8n docs, source, and the live instance:

1. **`N8N_BLOCK_ENV_ACCESS_IN_NODE` defaults to `true` since n8n 2.0.0.** `$env` throws
   `access to env vars denied`. Not settable from the UI or API — `process.env` is read at expression
   evaluation time.
2. **On n8n 2.x, setting that var on the main container may still not be enough.** Task runners are on
   by default and receive an explicit env allowlist (`/etc/n8n-task-runners.json` → `allowed-env`).
   Custom vars must be added there too.
3. **`$vars` (Variables) is Enterprise-only on self-hosted** (Pro+ on Cloud). Docs: *"Available on
   Self-hosted Enterprise and Pro Cloud plans."* The free Community unlock grants only Folders,
   Debug-in-editor, and Custom execution data.
4. **Credentials cannot be read from expressions.** No `$credentials`, no `$getCredentials`, no
   `this.getCredentials()` in a Code node. By design.
5. **Crypto node v2 (n8n ≥ 2.7.0, Feb 2026) moved the HMAC secret into a `crypto` credential**
   (field `hmacSecret`). There is no `secret` node parameter any more. Older docs and blogs are stale.
6. **`validate_node` / `validate_workflow` cannot see missing credentials.** A credential-less node
   validates `valid: true` and then fails at publish or runtime. Add "does every external-calling node
   have a credential selected?" to the manual audit, beside the connections check.
7. **`{{ $json.rawBody }}` does not exist** on the Webhook node. With `options.rawBody: true` the exact
   bytes go to **`$binary.data`** (base64); `$json.body` stays the *parsed* object. Multiple popular
   blogs get this wrong.
8. **Crypto v2 can HMAC binary directly** — `binaryData: true`, `binaryPropertyName: "data"` — hashing
   Meta's exact bytes with zero text conversion. This is the correct way and it is undocumented.
9. **Extract From File auto-detects encoding with `chardet` since n8n 1.73** and transcodes. For an
   ASCII payload it round-trips; for a Bengali/emoji payload it is a *guess*. Do not put it in an HMAC path.
10. **A workflow erroring before its Respond node may return HTTP 200 with an empty body**, not 500
    (open n8n issue #21827). So a crashed webhook can look healthy to the caller.
11. **Data Tables cannot be read from expressions or from a Code node.** Always a Data Table node.
    Filter operators are `eq/neq/like/ilike/gt/gte/lt/lte`; `condition` omitted defaults to `eq`.
    `matchType` is `allConditions` / `anyCondition` (**not** `allFilters` — earlier lesson, still true).
12. **A Data Table node returning no row is not an error.** `onError` won't help; only
    `alwaysOutputData: true` produces an item, and it is *empty* — so default with `??` downstream.
13. **A Data Table `insert` REPLACES the item with the inserted row.** It does not pass its input
    through. `rowExists`/`rowNotExists` *do* pass the input item through unchanged; `get` returns the
    fetched row; `insert` returns `{...columns, id, createdAt, updatedAt}`. **Never put an insert in
    the middle of a data pipeline** — put it on a side branch, or every node after it loses the payload.

### The second bug, found the same day (2026-07-25, after the `$env` fix)

With the gateway finally running, the very next execution succeeded in 85 ms and still sent no
reply — it ended at `⏭️ Skip`. Cause: `🆕 Record wamid` (a Data Table **insert**) sat in the main
line, so everything downstream received `{wamid, ts, id, createdAt, updatedAt}` instead of the
parsed message:

| Node | Read | Got | Result |
|---|---|---|---|
| `🤖 Bot On?` | `$json.cfg.botOn` | `cfg` undefined | falsy → **false branch → Skip** |
| `📇 Read State` | `$json.wa_id` | undefined | would have looked up nothing |
| `🚻 Gatekeeper` | `$('🆕 Record wamid').all()` | dedupe rows | no events to gate |

**Fix:** rewired `🆔 New wamid?` to fan out to *both* `🆕 Record wamid` (side branch, terminal) and
`🤖 Bot On?` (main line), and repointed the Gatekeeper's event source to `$('🆔 New wamid?')`.
One rewire beat patching three separate `$json` references — and it avoids relying on `pairedItem`
surviving a Data Table node, which is not guaranteed.

> **Rule — know what each node emits, not what you wish it emitted.** The author assumed "insert
> passes through". Three nodes were written against that assumption and all three broke together.
> Before chaining off any node, read one real execution's output for it.

> **Rule — `$json.a.b` on a missing `a` fails *silently* in an IF node.** It evaluated to falsy and
> took the false branch. No error, green execution, bot silent. If a gate reads a nested field,
> assert the parent exists or reference the producing node explicitly.

### The third and fourth bugs, same day — found only by reading node outputs

With the pipeline finally running end-to-end (18.27 s: 8 s debounce + human delay), the reply
*still* didn't arrive. Three more defects, all invisible to `validate_workflow`:

**3. Google Sheets nodes shipped with `columns.schema: []`.** Runtime error:
`` `columns.schema` is required when `columns.mappingMode` is `defineBelow` ``. Hit all three
logging nodes (`📊 Log Quick`, `📊 Log AI Chat`, `🧾 Save Lead`), so nothing was ever written to
the merchant's sheet. `validate_node`/`validate_workflow` both pass an empty schema.
Fix: populate `schema[]` with one `{id, displayName, required, defaultMatch, display, type,
canBeUsedToMatch, removed}` entry per sheet column.

> **Rule — the Google Sheets `columns` field is a `resourceMapper`, and `schema` is not optional
> in `defineBelow` mode.** An empty `schema[]` validates and then fails at runtime, every time.

**4. A node reading `$json` from a *failed* upstream node wrote garbage to storage.**
`🗂️ Touch State` used `{{ $json.wa_id || $json.to }}`. Its input was the errored `📊 Log Quick`
item (`{error: "..."}`), so both were undefined and it upserted **`wa_id: null`** into `wa_state`.
Fixed by referencing the last node common to both reply paths: `$('⚡ Quick Match').first().json.wa_id`.

> **Rule — `onError: continueRegularOutput` converts a failure into a *wrong-shaped item*, not a
> stop.** Every node downstream of a soft-failing node must reference a known-good producer by name,
> never `$json`. Soft error handling protects availability and actively endangers data integrity.

**And the real blocker: Meta error 190.** `📨 Send Quick` returned
`401 - {"message":"Authentication Error","code":190,"type":"OAuthException"}` — the ~24-hour token
from Meta's setup page had expired. Everything upstream was correct: `⚡ Quick Match` produced
`quick_hit: true` and `quick_text: "Hello! 👋 Welcome to mojarsoft…"`.

> **Rule — a bot that composes the right reply and cannot send it looks identical to a broken bot.**
> Read the *last* node's output, not the execution status. Four separate bugs sat behind one symptom
> ("no reply"), and each was only visible in one specific node's output pane.

## 6. The Meta platform facts, now recorded

1. **WhatsApp Cloud API retries failed webhook deliveries for up to 7 days** (the 36-hour figure is the
   *generic Graph* number and is superseded for WhatsApp). Duplicates are officially expected — dedupe
   on `wamid` is mandatory, not optional.
2. **There is no documented mechanism by which Meta disables a WhatsApp/WABA webhook after failures.**
   The 1-hour auto-unsubscribe rule is documented **only for Messenger Page / Instagram** webhooks —
   which means the *Messenger* bot (`fb-messenger`, live) is the one that must never be debugged against.
3. **There is no webhook delivery log, no replay, and no dead-letter queue** for WhatsApp Cloud API.
   Once Meta gives up, the message is gone. Your own execution history is the only record.
4. **"Send sample messages" bypasses the WABA→app subscription check.** A working test button therefore
   proves *endpoint reachability only*. Real inbound is a different code path.
5. **Meta signs with an escaped-unicode form of the payload.** Never re-serialize the body before
   hashing — `JSON.parse` → `JSON.stringify` produces a different digest.
6. **App mode:** Meta says only *"some webhooks will not be sent if your app is in Dev mode"* and never
   says which. Empirically — and confirmed by our own execution `5755923` — inbound `messages` **does**
   fire for a production number in Development mode.
7. **Business verification does not block inbound webhooks or in-window replies.** It caps the
   *outside-window* messaging tier at 250 unique recipients.
8. **Error 131042 "Business eligibility payment issue"** is the one to watch: a missing payment method
   on the WABA blocks **outbound** messages. Vendor sources say all outbound, including free service
   replies; Meta publishes no statement. Assign the payment method to the **WABA**, not just the
   Business Portfolio.
9. **All billing/eligibility error codes are outbound-only** (131042, 131030, 131031, 368, 133010).
   None can suppress an inbound webhook.

---

## 7. The meta-lesson: how three days were lost

Each participant reasoned from a plausible model and never tested it:

| Belief | Why it was believed | What one command would have shown |
|---|---|---|
| "Dev mode blocks inbound" | forum posts say so | the real `hi` sitting in execution `5755923` |
| "Use `$vars` instead" | it's the documented `$env` replacement | the 🔒 already visible in the same error screenshot |
| "Set `WA_APP_SECRET`" | the project's own setup guide says so | that the HMAC reads a credential, not env |
| "Quick replies are empty" | true at 19:57 | populated at 21:11 |

**The execution data answered every one of these questions and was never read past the red node.**

> **Standing rule for this project: before proposing any fix, open the newest failing execution and read
> the output of every node that ran, top to bottom. The evidence is almost always already there. Diagnosis
> from screenshots and forum posts is how a two-expression bug survives three days.**

Second-order: this is the **fourth** incident in this project where `validate_workflow` said *0 errors*
and the system was broken (dropped wires · empty memory params · missing credential · this one).
Validation checks JSON shape. It has never once caught a real defect here.

---

## 8. Checklist to prevent a recurrence

Run this after **every** build phase and after **every** n8n version upgrade:

- [ ] Grep the deployed workflow JSON for `$env` and `$vars`. Both are unavailable on this instance.
- [ ] Every node that calls anything external has a credential **selected** (validators cannot see this).
- [ ] `errorWorkflow` is set on **every** workflow, not just some.
- [ ] The Respond/ACK node is upstream of every node that can fail — verify in `connections`, not the diagram.
- [ ] Every deliberate drop path writes a countable row somewhere (a silent drop looks exactly like success).
- [ ] Grep the repo for any variable/node name the phase changed; update all guides in the same pass.
- [ ] Export the live workflows to the repo, and **commit them** — `real-workflows/` was untracked in git
      with zero committed files, and SUB-1 (the only outbound path) had no local copy at all.
- [ ] After the upgrade: re-read the n8n breaking-changes page for the version jumped to, and re-verify
      every default the design leans on.
