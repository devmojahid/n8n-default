# Lessons Ledger

Append-only project memory. Read at session start; write after every correction.
See AGENTS.md → Self-Improvement Loop.

---

## 2026-07-19 — Messenger webhook wouldn't verify: three separate causes, none flagged by validation

**Symptom:** Meta returned "The callback URL or verify token couldn't be validated" for
`https://vibeacademy.cloud/webhook/fb-messenger`. `validate_workflow` on `G7nZckgyM88Y468I`
reported **0 errors, 0 warnings**.

**Causes found:**

1. **Workflow was never published/activated.** `active: false`. n8n only registers the
   *production* webhook path when the workflow is active, so Meta's GET hit a 404. This alone
   is enough to produce the exact Meta error. This instance also runs the **v2 draft/publish**
   model — the production URL serves the *published* version, so Save ≠ Publish.
2. **Webhook POST output was unwired.** The node has `multipleMethods: true` → two outputs
   (0 = GET, 1 = POST). `connections` contained only ONE array, so every real message event
   dead-ended: no Respond node fired, no reply, webhook timed out. Verification (a GET) was
   unaffected — so this bug would have surfaced *after* verification finally passed, and looked
   like a totally new problem.
3. **`💾 Conversation Memory` had no `ai_memory` connection** to the Agent — the node was
   absent from `connections` entirely. The agent had been running with zero memory.

**Rules learned:**

- **`validate_workflow` returning 0 errors says nothing about dropped wires.** An output array
  shorter than the node's output count is structurally legal JSON. After every build/edit, read
  `n8n_get_workflow` `mode: "structure"` → `connections` by hand: count arrays under `main` for
  every multi-output node (Webhook `multipleMethods`, Switch, IF), and confirm every AI sub-node
  appears as a top-level **key** with the right `ai_*` type.
- **`n8n_update_partial_workflow` DOES catch disconnected nodes** and refuses to save (atomic).
  A rejected partial update is a free audit — read the error, don't just work around it.
- **A webhook that verifies is not a webhook that works.** GET (verify) and POST (events) are
  different code paths through the same node. Test both.
- **Never hardcode the verify token in the Switch.** It was `rightValue: "=fb-messenger"` while
  ⚙️ Settings still held the `change-me-...` placeholder — two sources of truth, silently
  disagreeing. Now `={{ $json.verifyToken }}`, read from Settings, which sits directly upstream.
- **Guard `$json.query['hub.mode']` with `|| ''`.** On POST, `query` is `{}`, so the left value
  is `undefined`; under `typeValidation: "strict"` that is a type mismatch waiting to happen on
  the hot path.

---

## 2026-07-19 — Getting `G7nZckgyM88Y468I` from "won't publish" to green, end to end

Continuation of the entry above. Same session, after webhook verification was still failing.

### The root cause behind ALL the confusing symptoms

**n8n refuses to Publish/Activate if *any enabled node* has an invalid required parameter or a
missing credential — even a node on a branch that would never run.** No publish → no production
webhook registered → Meta's GET hits a 404 → Meta reports *"The callback URL or verify token
couldn't be validated."*

So an empty `sheetId` four steps upstream produced an error message about **tokens**. The symptom
appears nowhere near the cause. When a workflow won't publish, **stop debugging the symptom** and
audit every node instead.

### What was actually broken (none of it flagged by `validate_workflow`)

| # | Problem | How it hid |
|---|---|---|
| 1 | Workflow never published/activated | Meta blamed the token |
| 2 | Webhook **POST output unwired** (`multipleMethods` = 2 outputs, only 1 connected) | verification is a GET, so it would have passed and *then* failed on real messages |
| 3 | `💾 Conversation Memory` had no `ai_memory` wire | agent silently ran with zero memory |
| 4 | `sheetId` empty → 8 Google Sheets nodes invalid | blocked publish |
| 5 | No OpenAI credential on 🧠 OpenAI Brain, 🩹 Schema Fixer, 🧪 Utility Model, 🎙️ Transcribe Voice | blocked publish |
| 6 | No Page-token credential on ⌨️ Send Typing…, 💬 Send Reply | blocked publish, and no reply could ever send |
| 7 | 📢 Alert Staff: no Telegram credential + empty `alertChatId` | blocked publish |
| 8 | `🛑 Pause (Manual Reply)` deployed copy had **lost** `documentId`, `sheetName` AND its whole `columns` block | last node standing between us and Publish |

### Rules learned

- **Deployed ≠ repo. Diff them.** Problem 8 was invisible until the deployed node was compared
  against `01-messenger-main.json`, where it was configured correctly all along. Something
  clobbered it in the UI. The repo file was the recovery source. **Always diff deployed against
  repo before hand-rebuilding a node.**
- **An expression is not a value.** `documentId = {{ $('⚙️ Settings').item.json.sheetId }}` passes
  `validate_workflow` because the *expression* is well-formed. n8n's own UI still marks the node
  broken because it resolves to `""`. The MCP validator and the n8n editor disagree — trust the
  editor's node-issues toast for activation questions.
- **Read the node-issues toast, it names the node.** It said `🛑 Pause (Manual Reply)` from the
  very first screenshot. That was the answer the whole time.
- **Bisect with a throwaway workflow.** Building `🟢 STEP 1 — Meta Webhook Verify` (5 nodes, zero
  credentials, path `fb-verify`) proved domain + URL + token + n8n were all fine in five minutes,
  and permanently separated "is Meta reaching us?" from "is the workflow configured?". Cheap,
  non-destructive, and it collapsed the search space. **Do this first next time.**
- **Disable, don't delete.** `disableNode` on 📢 Alert Staff removed it from the activation check
  while keeping it on the canvas for later. Validation then emits a *warning* ("connection to
  disabled node"), which is expected and correct — not something to fix.
- **Credential display name is cosmetic; the inner field name is not.** The Query Auth credential
  can be called anything (`messenger-mybiz-bot`), but its **Name** field must be exactly
  `access_token` — that string becomes `?access_token=…` in the Graph API URL.
- **Google Sheets sharing is a no-op when the sheet owner and the n8n Google credential are the
  same account.** The proof is the node's Document "From list" dropdown: if the spreadsheet is
  listed, access already works. Don't send a share invite to yourself.
- **Header whitespace silently corrupts Sheets writes.** `sheets-template/Analytics_Log.csv`
  shipped as `timestamp, psid, type, tier, language` — importing it yields a column literally named
  `" psid"`, which never matches the node's `psid` mapping. Fixed to have no spaces. Check every
  template CSV for this.

### Process lesson (the big one)

A 52-node workflow carrying 5 phases of features is **all-or-nothing**: nothing can be tested until
everything is configured, so a beginner cannot tell which of 8 problems is the live one. Every
published n8n Messenger guide says the same thing and this build broke it:

> Get the verification handshake working **first**, before adding AI or storage.

Next build: ship the minimal trigger→respond path, activate it, prove it, *then* layer features on
one at a time, publishing after each. Same total work, but every failure is attributable.

### Still open

- `businessName` / `businessInfo` are still the shipped placeholders ("Your Business").
- Page token is the short-lived kind. Long-lived Page tokens don't expire, but the default is
  hours, and any Page token dies when the admin changes their Facebook password. App type here is
  **Business**, so the correct production answer is a **System User token** from Meta Business
  Manager. Swap before real customers.
- `02-analytics-rollup.json` (schedule → read Analytics_Log → aggregate → append Daily_Analytics)
  and `03-error-handler.json` (Error Trigger → Telegram) are **in the repo but never deployed**.
  The error handler needs a Telegram credential first, then set it as the main workflow's Error
  Workflow in Settings.
- `CHANGELOG.md` still describes Phase 5 as blocked/partial even though P5 shipped and is deployed.

---

## 2026-07-19 — ⚠️ An open editor tab silently overwrites API changes (last write wins)

**This one caused two earlier bugs we misdiagnosed. Read it before any agent-assisted editing.**

### What happened

`sheetId` was set via `n8n_update_partial_workflow` and **verified by reading it back** — the real
spreadsheet ID was there. Later, a live production execution showed the ⚙️ Settings node emitting
`"sheetId": ""`. Re-reading the workflow confirmed the value was gone.

Nothing on the n8n side reverted it. The n8n **editor tab was open in the browser holding a copy of
the workflow from before the API change**. When that tab saved, it PUT its whole stale copy back —
silently erasing the newer field. **Last write wins, and there is no conflict warning.**

This also explains the `🛑 Pause (Manual Reply)` node that "lost" its `documentId`, `sheetName` and
entire `columns` block. The node did not corrupt itself — a stale tab saved over it. The repo restore
survived only because it happened *after* the last browser save.

### Rules

- **Never leave the n8n editor open on a workflow an agent is editing through the API.** Close the
  tab, or hard-reload (F5) before touching anything, every single time.
- **After any API edit, re-read the value immediately before *and* after the user saves/publishes.**
  Verifying once at write time is not enough — it proves the write landed, not that it survived.
- **The live execution log is the only real proof.** Reading the workflow shows the *draft*; reading
  a production execution's node output shows what the *published* version actually ran with. When
  they disagree, the execution wins. Check ⚙️ Settings' output in a real execution to confirm config
  actually reached runtime.
- **Draft ≠ published.** An API edit updates the draft. The running webhook keeps serving the last
  published snapshot until Publish is clicked again. Fixing a value without re-publishing changes
  nothing for live traffic.

### Safe editing protocol going forward

1. User closes every n8n editor tab for that workflow.
2. Agent makes API edits, then verifies by reading back.
3. User opens the workflow **fresh** (new load, not a restored tab), eyeballs the changed field.
4. User clicks **Publish**.
5. Agent confirms against the **next production execution's** ⚙️ Settings output, not the draft.

---

## 2026-07-19 — "Sorry, I had a little glitch": a GREEN execution that was actually broken

### Symptom

First real Messenger test. Customer sent `Hi`, bot replied **"Sorry, I had a little glitch — could
you send that again?"** — twice. Meanwhile the n8n execution showed **Succeeded in 10.629s**, every
node green, and Google Sheets correctly wrote rows to both `Analytics_Log` and `Conversations`.

### Cause

`💾 Conversation Memory` had **`parameters: {}`** — completely empty in the deployed copy, while the
repo had it configured. With no parameters it fell back to the default `sessionIdType` of
**"Connected Chat Trigger Node"**, which looks for `$json.sessionId`. There is no Chat Trigger in
this workflow (it's a Webhook), so it errored **"No session ID found"**. A failing `ai_memory`
sub-node fails the Agent, the Agent produced no `output.reply`, and `💬 Send Reply` fell through to
its hardcoded fallback string — which is exactly the text the customer received.

Restored from repo: `sessionIdType: customKey`, `sessionKey: {{ $('🧩 Parse Event').item.json.psid }}`,
`contextWindowLength: 12`.

### Rules learned

- **A green execution does NOT mean a working bot.** Nearly every node here carries
  `onError: continueRegularOutput` (deliberately, so a customer always gets *some* reply). The
  side effect is that real failures never turn the execution red. **Judge success by the actual
  customer-visible output, not the execution status.**
- **A hardcoded fallback string is a debugging landmine.** `'Sorry, I had a little glitch…'` kept
  the customer experience graceful but hid the failure completely. Keep the fallback — but treat
  seeing it in production as a **P1 alarm**, because it means the agent produced nothing. Worth
  logging `type: agent_fallback` to Analytics_Log so it's countable rather than invisible.
- **AI sub-nodes (`ai_memory`, `ai_languageModel`, `ai_outputParser`) take the Agent down with
  them,** and their failure is reported *on the sub-node*, not on the Agent. When an Agent produces
  no output, open every attached sub-node individually — the error is hiding in one of them.
- **`memoryBufferWindow` defaults to Chat-Trigger mode.** Any webhook-driven (non-chat) workflow
  MUST set `sessionIdType: "customKey"` and supply its own key. Empty parameters silently give you
  the wrong mode rather than an obvious error.

### Audit performed (do this after any suspected overwrite)

Diffed **every** node's `parameters` in the deployed workflow against `01-messenger-main.json`.
Result: only `💾 Conversation Memory` and (earlier) `🛑 Pause (Manual Reply)` had been wiped;
all other 40 nodes matched the repo. **The repo file is the reliable recovery source — diff against
it node by node rather than rebuilding from memory.**

### Confirmed working after this test (superseded by the quality entry below)

Webhook → Settings → routing → Parse Event → Build AI Input → Read State → Spam Filter → Classify →
Read FAQ → Aggregate → Send Typing → Agent → Send Reply → Update State → Log Event. Google Sheets
read *and* write both verified against the live sheet (`Analytics_Log` 2 rows, `Conversations` 1 row
with `last_user_msg = "Hi"`). The only broken link was the memory node.

---

## 2026-07-19 — Bot works, bot is bad: the quality pass (hallucination, language, voice)

Plumbing was done. First real conversation exposed five quality failures. **Every one of them was a
prompt or model-config problem, not a wiring problem** — a completely different class of bug from
everything above, and worth separating in the head.

### What the bot actually did wrong (from the live transcript)

| # | Failure | Real cause |
|---|---|---|
| 1 | Invented products: *"We provide a range of products"* | `businessInfo` was still the shipped placeholder; prompt's "never invent" was one weak clause |
| 2 | Broken Banglish: *"Jodi apni kono birodh nebo"* (nonsense) | `gpt-4o-mini` is weakest at romanized Bangla; prompt had **no examples** |
| 3 | Bangla voice note → **Hindi reply** | Whisper auto-detect confused bn/hi; the wrong transcript then set the reply language |
| 4 | Garbled Bangla transcripts (`হোলোর`, `ভুলুদ`) | Whisper auto-detect on Bangla, no language hint |
| 5 | Generic bot voice: *"I'm here to help you with any questions about our products, services, or anything else"* | Prompt never banned bot-speak |

### Fixes applied

- **Transcription:** `🎙️ Transcribe Voice` → `options.language` now reads `{{ $('⚙️ Settings').item.json.voiceLang }}`,
  new Settings field `voiceLang: "bn"`, plus `temperature: 0`. n8n docs: the language option is
  ISO-639-1 and exists specifically to *"improve accuracy and latency"*.
  **Tradeoff, recorded deliberately:** forcing a language beats auto-detect for a single-language
  audience but degrades code-switched/English audio. It is a Settings field precisely so it can be
  blanked back to auto-detect if the audience turns out to be mixed. Don't hardcode it in the node.
- **System prompt rewritten** around six numbered rules: hard grounding with an explicit **banned-phrase
  list**, language+script mirroring with **four worked few-shot examples**, an explicit
  "বাংলা ≠ हिन्दी, when unsure assume Bangla" guard, banned bot-speak, one-question-per-reply, and a
  confidence rule ("if you had to guess anything, confidence must be below 0.5").
- **Placeholder self-defence:** the prompt now instructs the model that if `businessInfo` still reads
  like placeholder text, it must admit it doesn't know the business and escalate — rather than
  improvise one. This is what produced failure #1.

### Rules learned

- **Few-shot examples beat instructions on small models.** "Reply in the same language" is an
  instruction `gpt-4o-mini` follows loosely. Four concrete Customer→You pairs are something it
  copies. If a cheap model must be kept, examples are the main quality lever available.
- **A negative list beats a positive rule.** "Never invent facts" did not stop it. Naming the exact
  sentences to never emit ("We have a range of products") is far more effective.
- **Empty config beats wrong config at failing loudly — but placeholder text is worse than either.**
  A placeholder `businessInfo` reads to the model as real content, so it confabulates around it.
  Ship config placeholders that are *obviously* placeholders **and** tell the model how to recognise
  one.
- **Bangla and Hindi are a known confusion pair for Whisper.** Research: Bengali is not in the
  officially supported list for the newer transcribe models (>50% WER threshold), so results come
  back but quality is low. A forced `language` hint is the cheapest real fix.
- **Language of the reply is downstream of the transcript.** A Bangla voice note transcribed as
  Hindi produces a *correct* mirror of the *wrong* language. Fix transcription before blaming the
  prompt.

### Patterns found in `some-common-normal-workflow/` worth reusing

Audited all 25 workflow JSONs. Most valuable finds:

- **`107. WhatsApp Voice Bot`** is the only complete **audio-in → audio-out** round trip in the repo,
  and is the reference implementation for our voice-reply work:
  `Transcribe → Agent → Convert Reply to Speech → Convert Audio Type → Upload → Send Voice Note`.
  - TTS params: `{"resource":"audio","input":"={{ $json.reply }}","voice":"nova","options":{"response_format":"mp3","binaryPropertyOutput":"audioData"}}`
  - **Load-bearing gotcha:** OpenAI TTS emits mimeType `audio/mp3`, which Graph **rejects**. A Code
    node must rewrite it to `audio/mpeg` before upload. This appears defensively in two separate
    files — treat it as required, not optional.
  - Audio is **uploaded first, then sent by id**. Images are sent by URL with no upload. Asymmetric.
  - It runs **two separate memory nodes** (audio branch and text branch) — meaning a user switching
    between voice and text loses context. **Do not copy that.** One memory node keyed on sender.
- **Strongest anti-hallucination pattern in the corpus is structural, not prompt text**: make the
  model cite an ID from the injected data, then a Code node filters the source data by those IDs
  before acting. A hallucinated ID matches nothing and the branch simply does nothing. It works
  *because* it doesn't rely on the model behaving. Worth adopting if we ever add a product catalogue.
- **`71 human like instagram bot`** fires `mark_seen` then `typing_on` as separate Graph calls
  *before* the agent runs, so the customer sees read-receipts during LLM latency. Cheap humanising win.
- **Newline escaping** `{{ $json.reply.replace(/\n/g, "\\n") }}` appears in three separate files when
  interpolating model output into a JSON body — treat as required.
- **`69 Facebook Prod Access.json` contains a live-looking Page access token hardcoded in plaintext**
  in `queryParameters` (starts `EAAWCLluK0GMB…`), committed to this repo. Should be rotated. Never
  copy that pattern — use the `httpQueryAuth` credential as our build does.
- **No Bangla/Banglish/Arabic content exists anywhere in the example corpus**, and no Messenger
  attachment-sending example either. The WhatsApp body shape (`messaging_product`/`to`/`type`) is
  **not** Messenger's (`recipient.id` + `message.attachment`) — adapt, don't copy.

### Still open

- `businessInfo` remains the placeholder — the root cause of failure #1 and unfixable without the
  owner's real business description.
- Voice-reply branch (TTS → mimeType fix → upload → send) not yet built.
- Staying on `gpt-4o-mini` by explicit request. 100% Banglish fluency is **not** achievable on it;
  the prompt work narrows the gap but does not close it. Recorded so this isn't relitigated later.

---

## 2026-07-19 — ⚠️ I broke voice transcription by "improving" it, and verified the wrong path

**The single most avoidable failure of this session. Read before any future "quality" change.**

### What happened

To fix the Bangla→Hindi misdetection I changed `🎙️ Transcribe Voice` from the working:

```json
"options": {}
```

to:

```json
"options": { "language": "={{ $('⚙️ Settings').item.json.voiceLang }}", "temperature": 0 }
```

Result: **every** voice note began failing. The execution log showed it exactly:

```
⬇️ Download Audio    → SUCCESS, audio/ogg, 22 kB
🎙️ Transcribe Voice  → {"error": "Bad request - please check your parameters"}
🎙️ Voice→Input       → "(could not transcribe the voice note...)"
```

OpenAI rejected the request with a 400. The customer saw *"দুঃখিত, আপনার ভয়েস নোটটি পড়তে পারিনি"* on
every voice note. Voice went from **degraded** to **completely dead** — a strict regression caused by
the fix.

### The actual process failure

After the change I verified the **text** path (agent prompt, Settings values) and validated the
workflow — all clean, 0 errors. **I never re-tested the voice path I had just modified.**
`validate_workflow` cannot catch this: the config is structurally valid JSON; only OpenAI's API
rejects it at runtime.

### Rules

- **Test the path you changed, not the path you were thinking about.** A change to the audio branch
  demands an audio test. Nothing else counts as verification.
- **`validate_workflow` passing after a change to an API-call node proves nothing.** Valid parameters
  and *accepted* parameters are different things. Only a real execution tells you.
- **When a working config is `{}`, treat every addition as a live experiment**, one field at a time,
  with a test between each. I added two fields at once (`language` AND `temperature`) so I still do
  not know which one caused the 400.
- **Prefer the proven reference over the elegant one.** `107. WhatsApp Voice Bot` hardcodes
  `"options": {"language": "hi"}` as a literal and works. I used a Settings-driven expression because
  it was tidier and matched project style. Tidier lost. If the literal works and the expression does
  not, the expression is not worth it.
- **Restore first, investigate second.** The correct immediate move on a regression is reverting to
  the last known-good value (`options: {}`) to stop customer-visible damage — not debugging forward
  while the bot is broken in production.

### Status

Reverted to `options: {}`. Voice transcription works again, and the Bangla/Hindi misdetection is back
as a **known, accepted, lower-severity** issue. Next attempt must be a single isolated change —
literal `"language": "bn"`, nothing else — followed immediately by a voice-note test.

---

## 2026-07-19 — Voice reply feature (Messenger audio out)

Built after the above, adapting `107. WhatsApp Voice Bot` to Messenger's different API shape.

```
💬 Send Reply → 🔊 Voice Reply? (IF)
                  └─true→ 🗣️ Generate Speech → 🔧 Fix Audio Type
                          → ⬆️ Upload Audio → 🔉 Send Voice Note
```

- **Gate:** fires only when `voiceReplyOn` AND the inbound `kind === 'audio'` AND the agent produced a
  non-empty reply. Text messages get text only — the bot mirrors the customer's modality.
- **Branch off `💬 Send Reply`, not instead of it.** Text is always sent first; the voice note is
  additive. If TTS or upload fails the customer still has the written answer. Every node in the
  branch is `onError: continueRegularOutput` for the same reason.
- **`🔧 Fix Audio Type` is load-bearing, not cosmetic.** OpenAI TTS emits mimeType `audio/mp3`;
  Meta's Graph API rejects it and requires `audio/mpeg`. Found in two separate reference workflows.
- **Messenger ≠ WhatsApp for attachments.** WhatsApp uploads to `/{phone_number_id}/media` and sends
  `{"type":"audio","audio":{"id":...}}`. Messenger uploads to **`/me/message_attachments`** with
  multipart (`message` JSON string + `filedata` binary) and sends
  `{"message":{"attachment":{"type":"audio","payload":{"attachment_id":...}}}}`. The reference
  workflow could not be copied, only adapted.
- n8n multipart shape: `contentType: "multipart-form-data"` with
  `bodyParameters.parameters[].parameterType: "formBinaryData"` and `inputDataFieldName: "audioData"`,
  matching the TTS node's `options.binaryPropertyOutput`. **Those two names must agree** or the upload
  silently sends no file.
- **Unverified at time of writing:** this branch has not yet run against live Messenger. The
  `/me/message_attachments` multipart shape is from Meta's docs, not from a working example in this
  repo — no file in the corpus sends a Messenger attachment. Treat the first voice test as the real
  verification.
- **VERIFIED WORKING** on first live test. The Messenger multipart upload
  (`/me/message_attachments` with `message` JSON string + `filedata` binary) and send-by-`attachment_id`
  are both confirmed correct. Keep this as the reference for any future Messenger attachment work.

---

## 2026-07-19 — The vision node worked perfectly and we threw the answer away

### Symptom

Customer sent a photo of a red t-shirt. Bot replied *"দুঃখিত, ছবিটি পড়তে পারিনি"* ("sorry, I couldn't
read the image"). Looked exactly like a vision failure.

### What actually happened

`🖼️ Analyze Image` **succeeded** and returned an excellent description:

> "The image features a vibrant red short-sleeved t-shirt displayed on a white background... The
> label inside the shirt reads 'TORR - M', indicating the brand and size."

The failure was one node later. `🖼️ Image→Input` read `{{ $json.content || $json.text || '(could not
read…)' }}` — but the node returns its result as an **array**:

```json
[ { "id": "msg_…", "content": [ { "type": "output_text", "text": "The image features…" } ] } ]
```

`$json` is that array. Arrays have no `.content` and no `.text`, so both were `undefined` and the
expression fell through to the failure string. **A perfect answer, discarded by a wrong path.**

Fixed to walk the array shape while still accepting the older flat shapes:
`(((($json[0]||{}).content||[])[0]||{}).text) || $json.content || $json.text || '(fallback)'`

### Rules

- **A `||` fallback chain will silently swallow a schema change.** Because every branch failed, the
  node produced *plausible* output and nothing was flagged — no error, green execution, wrong answer.
  When a fallback string appears in production, **first suspect the extraction path, not the API**.
  This is the same shape of bug as the "Sorry, I had a little glitch" fallback earlier.
- **Always inspect an AI node's real output shape in an execution before writing the extraction
  expression.** `@n8n/n8n-nodes-langchain.openAi` image-analyze returns the Responses-API array, not
  a flat object. Guessing `$json.text` is how this happened.
- **Test each modality separately.** Text, image and voice each have their own extraction path and
  their own way to fail. A green text test says nothing about image or voice.

---

## 2026-07-19 — Voice-only replies, and why OpenAI TTS sounds British in Bangla

### Voice-only routing

Requirement: a voice note should get a voice note back — **not** text plus voice. Original build sent
text first, then added audio.

Restructured to **route before replying, not after**:

```
🤖 Agent → 🔊 Voice Reply?  ─true→  🗣️ TTS → 🔧 Fix Audio Type → ⬆️ Upload → 🔉 Send Voice Note ─┐
                            └false→ 💬 Send Reply (text) ──────────────────────────────────────┴→ 🗂️ Update State
```

- Both branches converge on `🗂️ Update State`, so Sheets logging, lead capture and handoff run
  identically regardless of which modality replied. **Converge after a modality split** — do not
  duplicate the downstream chain (the mistake `107. WhatsApp Voice Bot` makes with two memory nodes).
- **Accepted risk, recorded deliberately:** with voice-only, if TTS or upload fails the customer gets
  *nothing* — the text safety net is gone. This was an explicit product decision, not an oversight.
  If silent failures show up in `Analytics_Log`, add a fallback wire from the voice branch's error
  output to `💬 Send Reply`.

### The Bangla accent problem — a hard limitation, not a bug

Bangla voice replies sound English/British. **Every OpenAI TTS voice** (alloy, echo, fable, onyx,
nova, shimmer) is English-native. Given Bangla text they read it with English phonetics. No parameter
fixes this; OpenAI TTS has no Bangla-native voice. Changing `ttsVoice` between OpenAI voices is
wasted effort.

Real options, from research:
- **Azure Speech** — `bn-BD-NabanitaNeural` (female) / `bn-BD-PradeepNeural` (male), genuine **Dhaka**
  pronunciation. Handles aspirated stops, conjunct clusters, chandrabindu nasal, and the inherent 'o'
  vowel — the specific things that make transliterated TTS sound robotic. Also `bn-IN` (Kolkata).
- **ElevenLabs** multilingual — adapts to regional Bengali accents.
- **Sarvam AI** — South-Asian-first, rated best Bengali *developer API*; sub-250ms streaming.
- **Cartesia Sonic** — native prosody, sub-90ms.

All require a new account + credential, so this is a **user decision, not an implementation detail**.
Architecture is ready: swap `🗣️ Generate Speech` for an HTTP Request node; `🔧 Fix Audio Type`,
`⬆️ Upload Audio` and `🔉 Send Voice Note` stay unchanged as long as the new provider outputs mp3
into the `audioData` binary property.

### Also observed

- **Messenger delivers voice notes as BOTH `.ogg` and `.mp4`** — seen in `attachment_url` across
  executions. Any assumption of a single audio container is wrong. The `.mp4` clips correlate with
  at least one transcription failure; worth investigating if failures persist.
- Transcription is still on auto-detect (reverted after the outage above), so Bangla/Hindi confusion
  remains open. The next attempt must be a **single isolated change** — literal `"language": "bn"`,
  nothing else — followed immediately by a voice test.

---

## 2026-07-19 — The bot silenced itself for 8 hours: two correct features, one broken product

### Symptom

Voice notes (and eventually everything) stopped getting any reply at all. No error. Execution
**succeeded in 3.9s**. The execution path told the whole story:

```
… → 🔎 Read State → ⏸️ Paused? → ⏭️ Skip     ← ends here
```

### Cause: an emergent interaction, not a bug in any one node

1. The new anti-hallucination prompt correctly set `needs_human = true` — the bot said *"I'm not sure
   if this is available, let me check with a colleague."* **Exactly the desired behaviour.**
2. `🚨 Needs Human?` therefore fired `🛑 Flag Handoff`.
3. `🛑 Flag Handoff` wrote `paused_until = now + handoffPauseMinutes` — and `handoffPauseMinutes`
   was **480 (8 hours)**.
4. Every later message hit `⏸️ Paused?` → `⏭️ Skip` → silence.
5. And **nobody was told**, because `📢 Alert Staff` is disabled (no Telegram credential).

Each piece worked as designed. Together they produced a bot that goes mute for 8 hours and tells
nobody. The better the anti-hallucination rule got, the more often this fired — **improving one
feature detonated another.**

### Rules learned

- **A "pause for a human" feature is only safe if a human is actually notified.** Silence + no alert
  = an abandoned customer. Gate the pause on the alert channel being configured, or don't pause.
- **Watch for features that trigger each other.** `needs_human` was rare when the bot happily
  invented answers. Making it honest made it frequent, which made the pause frequent. **When you
  change how often a condition fires, re-check everything downstream of that condition.**
- **`⏭️ Skip` is invisible in monitoring.** A silent drop looks identical to success: green
  execution, no error, no log row. Any deliberate no-op path should write an Analytics_Log row
  (`type: skipped_paused`) so silence is countable.
- Default changed: `handoffPauseMinutes` is now **0** — the bot keeps replying while the handoff is
  still flagged and logged. Restore a real pause only once staff alerts actually work.
- Recovery needs a **manual sheet edit**: clearing `paused_until` / `pause_reason` in the
  Conversations row. There is no un-pause button. Worth building one later.

---

## 2026-07-19 — Dynamic Config: making the workflow reusable across merchants

Replaced the hardcoded ⚙️ Settings values with a spreadsheet-driven config layer, so a merchant
edits a Google Sheet and never touches n8n.

```
⚡ Webhook → 📖 Read Config (Config tab) → 🧩 Config (Code: rows → cfg object) → ⚙️ Settings → …
```

### Design decisions worth keeping

- **Blank means default.** `🧩 Config` skips any row whose value is empty, so a merchant who ignores
  a field silently gets the default. Every value in ⚙️ Settings is
  `{{ ($json.cfg || {}).X || 'default' }}`. No config file is ever "incomplete".
- **`($json.cfg || {})`, not `$json.cfg`.** If the Config read fails outright, `$json.cfg` would be
  undefined and every expression would throw. The guard makes a total Sheets outage degrade to
  "all defaults" instead of a dead bot.
- **Fail soft on the read.** `📖 Read Config` is `onError: continueRegularOutput` +
  `alwaysOutputData`, so a missing Config tab or a Sheets outage cannot take the bot down — and
  crucially, **cannot break Meta webhook verification**, which flows through the same node.
- **Type coercion is mandatory.** Sheets returns everything as a string, and `"false"` is a truthy
  string. Booleans must be `String(v).toLowerCase() === 'true'` and numbers must be `Number(v)`.
  Skipping this silently inverts every toggle — the nastiest possible bug in this design.
- **`sheetId` cannot live in the sheet.** Chicken-and-egg: it's the bootstrap value, so it stays
  hardcoded in `📖 Read Config` (and as the default in Settings). Everything else is dynamic.
- **The `businessInfo` default is now self-describing**: "NOT CONFIGURED. The owner has not filled in
  the Config tab yet…" — which the system prompt is explicitly told to recognise and escalate on.
  Compare with the original placeholder ("Replace this with your real business description…"), which
  the model read as *content* and confabulated around. **A default that the model can recognise as
  absent beats a default that looks like data.**

### ⚠️ The bug that shipped with it: `.first()` on a multi-output trigger

The Config node crashed on **every real message** with
`Cannot read properties of undefined (reading 'json')`:

```js
const hook = $('⚡ Messenger Webhook').first().json;   // ← wrong
```

**`$('Node').first()` only ever reads output 0.** The Webhook node has two outputs —
GET is output 0, POST is output 1 — and only one carries data per request. A verification GET
populates output 0, so this worked. A real message is a POST on output 1, leaving output 0 empty, so
`.first()` returned `undefined` and the node threw.

The damage cascaded: with `🧩 Config` dead, the webhook `body` never reached `🧩 Parse Event`, which
saw no message and returned `kind: "ignore"` → `⏭️ Skip` → total silence on every message.

Correct form — try each branch explicitly:

```js
let hook = {};
for (const branch of [0, 1]) {
  try {
    const items = $('⚡ Messenger Webhook').all(branch);
    if (items && items.length && items[0] && items[0].json) { hook = items[0].json; break; }
  } catch (e) { /* this output carried no data on this run */ }
}
```

**Rule: never use `.first()` / `.item` to reach back to a node with more than one output.** Use
`.all(branchIndex)` and handle the empty branch. This applies to Webhook (`multipleMethods`), Switch
and IF nodes alike.

### 🔁 The meta-lesson: every regression this session had the same shape

Four separate outages, one identical cause:

| What broke | What I verified instead |
|---|---|
| Transcribe 400 (`options.language`) | the text path and `validate_workflow` |
| Image "could not read" | that the vision node succeeded, not what the *next* node received |
| 8-hour self-silencing | that the prompt change worked, not what it triggered downstream |
| Config crash on POST | the GET/verification path, because that's what returns fast |

**In every case `validate_workflow` said 0 errors and the execution said "Succeeded".** Neither
proves anything about correctness — `onError: continueRegularOutput` is on nearly every node, so
failures never turn an execution red.

**Standing rule from now on: after ANY change, test the specific surface that was touched —
text, image, AND voice — before declaring it done.** A change to the audio branch needs an audio
test. A change to a shared node (Settings, Config, Parse Event) needs **all three**. Reading the
saved workflow back is not verification; only a live execution of that path is.

### State written to an external store outlives every config change

After the Config fix, messages *still* got no reply. The pipeline was healthy — `🧩 Parse Event`
correctly produced `kind: "text"`, `user_text: "this is my last message"`. The blocker was a **stale
row in Google Sheets**:

```json
"paused_until": "2026-07-20T03:54:39",
"pause_reason":  "handoff"
```

That value was written earlier, while `handoffPauseMinutes` was still 480. Changing the default to 0
fixed all *future* writes but did nothing about the 8 hours already committed to the sheet. The bot
stayed muted, correctly, according to data that no longer reflected its configuration.

**Rule: config changes are not retroactive over state already persisted externally.** Whenever a
setting controls a value that gets *written somewhere* (a timestamp, a flag, a lock), changing the
setting leaves the old writes in place. Ask "what did the old value already commit to storage, and
who clears it?" — a question worth asking *before* shipping the change, not after.

**Fix applied — make the gate re-evaluate against current config instead of trusting the stored
timestamp alone.** `⏸️ Paused?` now ignores a pause whose reason's configured duration is 0:

```
paused_until > now
  && !(pause_reason === 'handoff'       && handoffPauseMinutes === 0)
  && !(pause_reason === 'manual_reply'  && pauseMinutes === 0)
```

Setting the value to 0 in the Config tab now **releases every stale pause immediately** — no manual
spreadsheet editing, no waiting it out. This is the right shape for any persisted-state feature
driven by config: **let live config veto stored state**, don't make the user reconcile them by hand.

### "The Config system isn't working" — it was, and the bug was in the prompt

Reported symptom: `botName: Mojarbot` and `businessName: Mojarsoft` were in the Config tab, but the
bot answered *"I don't have the information about the business name"* and *"I don't have a personal
name."* Looked exactly like the config layer failing.

Traced through the execution instead of guessing:

- `📖 Read Config` → 23 rows read ✓
- `🧩 Config` → `cfg: { businessName: "Mojarsoft", botName: "Mojarbot" }` ✓
- `⚙️ Settings` → `botName: "Mojarbot"`, `businessName: "Mojarsoft"` ✓

**The whole config chain was correct.** The model was being handed both names and denying them anyway.

**Cause: my own default text.** With `businessInfo` blank, the default read:

> "NOT CONFIGURED. The owner has not filled in the Config tab yet, so **you genuinely do not know
> what this business sells, its prices, hours or policies.**"

`gpt-4o-mini` generalised "you genuinely do not know" from *products* to *everything* — including the
two facts stated in the prompt's own first line. One over-broad sentence overrode the rest of the
prompt.

### Rules

- **Scope a negative instruction to exactly what is unknown.** "You do not know X" on a small model
  bleeds into "you do not know anything." The fix names the unknowns explicitly (catalogue, prices,
  hours, policies) and adds a positive counter-rule: *"YOU ALWAYS KNOW TWO THINGS: your own name and
  the business name… NEVER say you have no name."*
- **Positive assertions need to be as loud as prohibitions.** A prompt full of "never do X" with no
  "always do Y" produces a bot that refuses everything. Balance them.
- **"Feature X is broken" is a hypothesis, not a diagnosis.** Three nodes' execution data disproved
  it in under a minute. Reading the actual data before touching anything would have saved the last
  four rounds of this session too.
- **A config default is prompt content.** It gets read by the model as if the owner wrote it, so it
  must be written *for the model*, with the same care as the system prompt — not as a developer
  placeholder note. Compare with the original shipped placeholder ("Replace this with your real
  business description…") which the model treated as real business facts and confabulated around.
  Both failures, opposite directions, same root cause: **a default that the model misreads.**

### Multi-tenant path (not built yet)

Add a `page_id` column to Config, one row-set per merchant, and filter the read by the `page_id`
already present in the webhook payload. One workflow serves every Page. This is the reason to do the
config layer **before** onboarding a second merchant, not after.

---

## 2026-07-19 — Canvas layout convention (follow this for every future node)

The canvas had drifted into a mess: nodes at y=1392 next to nodes at y=64, x spanning 0→4912 with no
alignment, new nodes dropped wherever there was space. Reorganised into a fixed grid. **Cosmetic
only — 50 `moveNode` ops plus sticky rewrites, zero parameter or connection changes.**

Proof it was non-functional: connection count (60) and expression count (94) were **identical**
before and after. Always check those two numbers after a layout pass — if either moved, something
other than position changed.

### The grid

**Columns are 200px apart. Lanes are horizontal bands. Flow runs strictly left → right.**

| x range | Stage | Lane centre |
|---|---|---|
| 0 – 1100 | 1 · Receive · Configure · Verify | y 460 |
| 1320 – 1540 | 2 · Parse & route | y 600 |
| 1780 – 2180 | 3 · Understand (text / image / voice) | y 380 / 560 / 740 |
| 2400 – 2800 | 4 · Gate (pause, spam) | y 560 |
| 3020 – 3260 | 4b · Spam classify | y 560 |
| 3500 – 4120 | 5 · Knowledge + 6 · AI | y 560 |
| 4400 – 5220 | 7 · Reply (text / voice branch) | y 400 / 700 |
| 5460 – 6280 | 8 · Store, leads, handoff | y 540 / 780 |

**Rules for adding a node later:**

1. **Put it in the lane that matches its stage**, not wherever there's whitespace.
2. **AI sub-nodes sit ~260px directly below their parent** (model / memory / parser under the Agent).
   They connect upward via `ai_*`, so below-and-centred reads correctly.
3. **Terminal / drop paths go low** — `⏭️ Skip` at y 980, well clear of the main line.
4. **Branches fan vertically, never horizontally** — the three media branches are three rows at the
   same x, so the eye follows one line per modality.
5. **Converge back to the main lane** as soon as a branch is done.
6. Keep 200px horizontal / 180px vertical minimum spacing so labels never overlap.

### Sticky note convention

Numbered `1 ·` … `8 ·` in flow order, one per stage, sitting **above** the lane it describes.
Colour carries meaning and is consistent:

| Colour | Meaning | Used for |
|---|---|---|
| 4 green | entry point | 1 · Receive |
| 6 purple | routing / branching | 2 · Parse, Voice branch |
| 3 red | external data in | 3 · Understand, 5 · Knowledge |
| 2 brown | gates & guards | 4 · Gate, 7 · Page-owner pause |
| 7 grey | AI internals + title card | 6 · Brain, title |
| 5 blue | config & storage | Config card, 8 · Store |

Plus a **title card** at top-left: what the workflow does, the `1→8` reading order, where to change
settings (the sheet, not the nodes), and how to debug (Executions → newest → follow the green line).
Written for a person opening this in six months with no context.

**Why bother:** a 50-node canvas nobody can read is a canvas nobody can safely change — and every
outage in this session came from changing something without understanding what it touched. The
layout *is* documentation.

---

## 2026-07-24 — Audit of the built-but-never-run WhatsApp agent: three gaps validation cannot see

Phases 0–2 of `real-workflows/whatsapp-ai-agent/` were built and reported as "0 errors, 0 warnings,
connections hand-audited". Re-checked against the live instance before the owner's first setup
attempt. The build is real, but three problems were sitting in it — **none of them detectable by
`validate_workflow`, `validate_node`, or a connections audit.**

### 1. The Crypto node's HMAC secret now lives in a CREDENTIAL, not a parameter

`🔐 HMAC (App Secret)` (WA-01) was configured as:

```json
{ "action": "hmac", "value": "={{ $json.data }}", "dataPropertyName": "hmacHex" }
```

No secret anywhere — and `validate_node` (profile `strict`) returns **valid: true**. Checked the
live schema: searching all 22 properties of `nodes-base.crypto` for "secret" returns **0 matches**,
and `metadata.hasCredentials: true`. n8n's live docs confirm: *"The Hmac, Sign, Encrypt, and Decrypt
actions need Crypto credentials… Hmac uses the Hmac Secret."* Credential type is `crypto`, field
`hmacSecret` (confirmed via `n8n_manage_credentials getSchema`).

**Drift recorded:** older n8n had `secret` as a node parameter. Any remembered/pasted config from
before is now silently secret-less.

**Rules:**
- **`validate_*` cannot see missing credentials.** It validates parameters only. A node that needs a
  credential and has none passes every validator and then fails at publish or runtime. Add "does
  every node that calls anything external have a credential selected?" to the manual audit —
  alongside the connections check.
- **When a node's required input is missing from `get_node`'s property list, suspect it moved into a
  credential**, and check the live docs. Don't assume the tool is incomplete.

### 2. A fail-closed security gate whose "on" switch and secret are two different things

`🛂 Signature Gate` decides *whether to enforce* by reading `$env.WA_APP_SECRET`, but the HMAC is
computed from the **credential**. Following the old setup guide (which says "set `WA_APP_SECRET`,
restart") therefore flips the gate to enforce-mode while the Crypto node still has no secret →
every real event lands on the bad-signature lane → **401 to Meta, zero replies, and Meta retries for
36h.** The setup step that was supposed to harden the bot would have killed it.

**Rules:**
- **Two sources of truth for one secret is the same bug as the hardcoded verify token** (2026-07-19)
  — here it's worse, because the two live in different systems (env var vs credential store) and
  disagree silently.
- **Ship security switches as "prove it works, then turn it on as one isolated change, then re-test
  the same surface."** Sequencing is part of the design, not a doc detail. Recorded in
  `START-HERE.md` Step 7 (grace lane first, enforcement after a green live test, with an explicit
  rollback: remove the env var → back to the working lane).

### 3. Documentation drift the moment nodes move between workflows

Phase 2 moved the two Graph-calling HTTP nodes out of WA-01 into SUB-1. `v1.0.0/SETUP-GUIDE.md`
still told the owner to attach the WhatsApp credential to `⌨️ Read + Typing` and `💬 Send Hello
Reply` **in WA-01** — nodes that no longer exist there — and never mentioned WA-03's alert node.
Its Part C list of Config values also predates the `sheetId` key that Phase 2's logging nodes read,
and its expected test result ("✅ Mira is connected!") was replaced by real AI replies.

A beginner following it would have hit three dead ends before the first message.

**Rule: when a build phase moves a node between workflows or adds a config key, update the setup
guide in the same pass.** A guide that names a node is a dependency of that node. Superseded here by
`real-workflows/whatsapp-ai-agent/START-HERE.md` (single current guide; the old one is Phase-1 history).

### Live state at audit time (so future sessions don't re-derive it)

`n8n_executions` = **0** for the whole instance, `wa_config_cache` **empty**, all five WA workflows
`active: false`, WA-04's three Sheets nodes still `REPLACE_WITH_YOUR_SHEET_ID`, no `WhatsApp Token`
credential. Google Sheets + OpenAI credentials ARE attached where needed (verified node by node).
**"Built and validated" ≠ "configured" ≠ "working."** Keep the three states separate in every report.

---

## 2026-07-25 — The gateway was dead for 3 days: `access to env vars denied`

**Full write-up: [`lessons-2026-07-25-signature-gate-incident.md`](lessons-2026-07-25-signature-gate-incident.md).**
Read that file before touching signature validation, `$env`/`$vars`, WA-04, or any Meta webhook.

Short version: **n8n 2.0.0 flipped `N8N_BLOCK_ENV_ACCESS_IN_NODE` to `true` by default**, so the two
`$env.WA_APP_SECRET` reads in WA-01's `🛂 Signature Gate` began *throwing* instead of returning empty.
The `|| ''` grace-lane guard protects against an *empty* value, not a *throwing* accessor — so both
Switch rules died, the fallback output never fired, and every real customer message was dropped before
the 200 ACK. The `$env` habit came from `CLAUDE-previus.md` (correct on n8n 1.x); the upgrade
invalidated it silently.

Everything else was fine: real inbound messages **do** arrive in Development mode (proved by execution
`5755923`), and the computed HMAC matched Meta's header **byte for byte** — the security design was
correct and only its on/off switch was broken.

Five rules earned, expanded in the deep-dive:
- **A platform default is a dependency.** Record the version a design was validated against.
- **`|| ''` is not a try/catch.** A guard that must keep a system alive belongs in `onError`.
- **A switch and the thing it switches must live in the same store** (env toggle + credential secret = silent disagreement — second occurrence of this shape in this project).
- **`errorWorkflow` unset = invisible failure.** WA-01/WA-04 had none, so 7 crashes produced 0 alerts and 0 `wa_errors` rows.
- **Read the failing execution before proposing a fix.** Every wrong theory in this incident was disproved by data already sitting in execution `5755923`.

Also: this is the **fourth** time here that `validate_workflow` reported 0 errors on a broken system.
Validators cannot see missing credentials, dropped wires, or a throwing expression.

---

## 2026-07-28 — Audit + 9-defect fix round; two new tool traps caught in the act

Full audit (3 agents + live MCP) then fixes. New defects and their lessons — details in
`real-workflows/whatsapp-ai-agent/CHANGELOG.md` v1.1.1:

1. **A dead credential + continue-on-error = an invisible outage that DESTROYS data.** The Google
   OAuth credential died 07-26; every Sheets node continued-on-error, so WA-04 ran "green" every
   minute while its Pack nodes overwrote `__quick_replies`/`__knowledge` with `[]` — and
   `__synced_at` kept updating because it was pushed unconditionally.
   **Rules:** a transform that writes to a store must emit NOTHING when its source read failed
   (skip beats overwrite); a heartbeat must only beat on real success, so its silence becomes the
   alarm; after adding continue-on-error anywhere, ask "what garbage does the next node write when
   this fails?"
2. **`rewireConnection` matches by target node — it can eat wires you didn't name.** Rewiring
   Signature Gate output 1 (`from: Respond 200 → to: Respond 401`, `case: 1`) ALSO removed output
   0's wire to Respond 200, because both outputs pointed at the same target. `validateOnly` passed;
   only the post-edit `n8n_get_workflow` connections check caught the empty output-0 array — the
   verified lane (all real Meta traffic) was dead for ~2 minutes on a published workflow.
   **Rules:** never trust a rewire on a node where two outputs share a target — use
   remove+add with explicit indices, or verify `connections` immediately after (the hook that
   mandates this check earned its keep today); the 48 "not reachable from any trigger" warnings
   in validate_workflow were the fingerprint — that warning class means a dropped wire upstream,
   not 48 separate problems.
3. **`validate_node` passes an empty `columns.schema` on Google Sheets `defineBelow` mode; runtime
   rejects it every time** (07-25 lesson, now confirmed as a pattern — treat resourceMapper
   `schema: []` as an error in any hand-built workflow).
4. **Promised features must be greppable.** `spamFilterOn=true` shipped in the config with zero
   implementing nodes — a switch wired to nothing, invisible to every validator. When a config key
   claims behaviour, grep the workflow for a consumer before calling the feature done.
5. **Filter conditions need every field.** `✔️ Mark Merged`'s `lte` condition was missing
   `keyName` — structurally-legal JSON, validators silent, guarantee unenforced. Same family as
   the dropped-wire class: **legal JSON ≠ meaningful config.**

---

## 2026-07-31 — Phase 3: validate behavior offline before consuming live MCP quota

- A generated Code node compiled but failed the first behavior test because it used the
  shorthand property `had_media` while the in-scope variable was `hadMedia`. Static workflow
  validation cannot catch a valid identifier that is undefined only at runtime. The Phase-3
  offline suite caught it before deployment.
- Media captions are usable customer text. If vision fails but an image caption exists, answer
  the caption and record the media failure; do not replace the whole turn with a generic retry.
- Preserve the exact text-only path. Media normalization initially prefixed every normal message
  with “Customer text:”; this was unnecessary regression risk. Annotated context is now used only
  when a turn actually contains media.
- Per-node MCP validation can consume quota much faster than expected. Run local JSON, connection,
  JavaScript-compilation, and behavior tests first; then use MCP for representative node schemas,
  whole-workflow validation, live retrieval, and runtime evidence. Quota exhaustion is not an
  authentication failure, so do not log out/reconnect OAuth.

---

## 2026-08-01 — A green AI credential test is not a media-model acceptance test

- The Google Gemini credential UI can report “Connection tested successfully” before any selected
  production model has processed the exact media formats the workflow will send. Treat these as
  separate gates: credential connectivity, model availability, OGG/Opus acceptance, image
  acceptance, fallback routing, then cutover.
- n8n's native Google Gemini binary operations upload media through Gemini Files API before
  `generateContent`. That avoids Base64 in workflow JSON and supports WhatsApp-size media, but the
  provider file lifecycle is a privacy dependency (Gemini documents automatic deletion after
  48 hours). Keep normal execution data off, never log the returned upload URL or raw media, and
  record the provider-retention tradeoff in deployment documentation.
- When an error-classifier Code node sits before a retry, it no longer carries the original binary
  safely by assumption. Reattach the literal `data` binary from the validated download node before
  every retry/fallback and overwrite its MIME metadata with the byte-validated MIME type.

## 2026-08-01 — Published subworkflow dependencies and multimodal output budgets

- In the current n8n draft/publish model, an active workflow cannot call an unpublished
  Execute-Workflow target. For isolated runtime tests, publish the leaf subworkflow first and
  unpublish in reverse dependency order: caller first, then callee. Parallel deactivation can fail
  when the callee disappears before the caller is unpublished.
- A successful Gemini image response can still be unusable when `finishReason=MAX_TOKENS`.
  The 3.6 model returned a large thought signature and only a fragment at 300 and 700 output
  tokens; 4096 completed with `STOP`. Check finish reason and substantive text, not HTTP 200 alone.
- Official OpenAI pages briefly disagreed on whether OGG was listed in the file-transcription
  guide, while the API reference explicitly listed OGG. Runtime evidence settled the decision:
  Graph-uploaded OGG/Opus was downloaded, byte-detected as Ogg/Opus, and accepted by both
  `gpt-transcribe` and `gemini-3.6-flash`.
- A reset 100-call MCP allowance can disappear quickly during live validation and repeated media
  runs. Once the server says quota exhausted, preserve the exact live state, do local/docs work,
  and resume evidence retrieval after reset; OAuth logout/login cannot repair quota.
- When retrieving multimodal execution evidence, filter by the exact node name (including emoji)
  and reduce the response to the fields needed for the test table. Returning the full Gemini node
  object can include a very large `thoughtSignature`; it obscures the useful evidence and should
  not be copied into documentation or ordinary analytics.
- A retry/fallback reattach node must take MIME, codec, and size from the byte-validation node,
  not from the original subworkflow input. The original input carries only an untrusted MIME hint.
  Offline tests must intentionally omit `actual_mime` from that original input; otherwise a test
  fixture can accidentally mask the same bug it is meant to catch.
- For a provider fault injection, remove authentication and the credential reference before
  pointing an HTTP node at a controlled 503 endpoint. Restore the real endpoint and credential,
  deactivate caller before callee, retrieve the final draft, and revalidate after the run.
- WhatsApp status callbacks are not guaranteed to be observed in lifecycle order. In the fresh
  regression run, `read` execution `6039003` started before `delivered` execution `6039006`.
  Persist status events idempotently by event key and never make correctness depend on receiving
  `sent → delivered → read` as a strict sequence.

## 2026-08-20 — Provider status IDs need a durable outbound-turn mapping

- A provider status callback can contain a valid opaque provider message ID while carrying no
  trustworthy internal turn context. Generating a fresh status trace makes an execution look
  correlated but does not prove which outbound turn the status belongs to.
- The safe bounded pattern is an inactive/candidate mapping keyed by the exact provider message ID,
  storing the original application-controlled trace and required turn/config/scope fields. Status
  reconciliation must require exactly one valid mapping, preserve provider IDs as opaque external
  values, reject unmapped/ambiguous/control-character/oversize IDs, and fail closed before any
  status-side effect when context is invalid.
- Fixture passes and zero validation warnings do not establish provider correlation; require an
  exact candidate runtime execution plus provider/status evidence before calling P1-18 accepted.

## 2026-08-20 — Current-turn language and alert-surface isolation require runtime proof

- Symptom: the active rollback family returned Bangla or mixed-script text for some English and
  Banglish turns, and a handoff alert containing internal fields reached the customer chat.
- Verified root cause: the live path had no deterministic current-turn language decision at ingress;
  response text followed inconsistent model/history output. The RF1 admin branch read
  `cfg.adminWaId` from the cached config, and that runtime destination equaled the customer
  recipient, so an operator alert was delivered on the customer surface. WA-03 was not the source
  of these two alerts.
- Why earlier checks missed it: offline validation and green executions did not exercise the real
  customer-visible language surfaces or compare the runtime alert destination with the customer
  recipient. Provider acceptance/status evidence proved transport, not UX correctness.
- Fix principle: classify language from the latest current turn, carry it through state boundaries,
  produce deterministic customer acknowledgements/fallbacks, and fail closed before any operator
  send when verification is missing or identities collide. Keep customer, operator, and system
  telemetry as separate surfaces.
- Regression coverage: current-turn English/Bangla/Banglish switching, policy after language
  history, unknown-product safety, clean handoff, collision suppression, and internal-metadata
  rejection; focused result `25/25 PASS`.
- Scope: repair is frozen inactive; production remains on the verified rollback family. Evidence:
  `tasks/evidence/AUTOMATION-BUILD-READY-RECOVERY-2026-08-20.md`.

## 2026-08-22 — Zero-item terminal branches can strand customer leases

- Symptom: one WhatsApp turn replied successfully, then later turns were green in n8n but produced
  no customer response; repeated human-handoff requests were also silent.
- Verified root cause: Golden execution `7044646` acquired the customer lease, then the duplicate
  handoff guard returned zero items from `Restore Handoff Context`. No downstream terminal node ran,
  so `Release Customer Lease` was skipped. Executions `7044715` and `7044750` then observed
  `LEASE_BUSY` and were routed to the lease DLQ without a customer response.
- Why earlier tests missed it: handoff tests checked deduplication and alert suppression, but did not
  assert that every zero/no-op branch still reaches lease release. Workflow validation cannot prove
  this runtime liveness property.
- Fix principle: never implement a customer-level no-op by returning zero items before required
  cleanup. Emit a truthful no-op/duplicate acknowledgement (or route through an explicit finalize
  node), suppress only the duplicate side effect, and preserve cleanup/release execution.
- Regression: `T33-DUPLICATE-HANDOFF-ACK-CONTINUES-TO-LEASE-RELEASE`; focused suite `32/32 PASS`.
- Scope: Golden only. Legacy workflows remain inactive; no Data Table row or credential was edited.

## 2026-08-22 — Catalog-wide facts are not single-product matches

- Symptom: the model correctly answered an approved catalog-count question, but the deterministic
  product guard replaced it with a human-handoff acknowledgement.
- Verified root cause: execution `7045478` had `intent=product_catalog_size`, `needs_human=false`,
  and the correct count from the active Products snapshot. `Extract & Clean` treated every product
  question without one `product_match` as `AUTHORITATIVE_PRODUCT_FACT_MISSING`.
- Fix principle: distinguish catalog-wide questions from single-product fact questions. Derive
  counts deterministically from active, identified products in the approved snapshot; continue to
  fail closed for unsupported price, stock, or specific-product claims.
- Regression: `T34-AUTHORITATIVE-CATALOG-COUNT-DOES-NOT-HANDOFF`; focused suite `33/33 PASS`.
- Scope: Golden `Extract & Clean` only. Backup version `1012` is the rollback pointer; no credential,
  external configuration, customer state, or stored product data was changed.

## 2026-08-24 — In n8n execution order v1, canvas layout can change runtime behavior

### Symptom

The WhatsApp webhook acknowledged incoming messages and executions were green, but no reply was
sent. The short executions ended at `⏭️ Skip`.

### Verified root cause

`🧩 Config + Parse Events` reads output from the sibling `📦 Raw→Text` branch. The workflow uses
`executionOrder=v1`, which n8n executes by canvas position from topmost branch to bottommost. A
visual layout pass placed `Raw→Text` below the HMAC/ACK/config branch, so the parser ran first and
returned `Node '📦 Raw→Text' hasn't been executed` → `parse_error` → `Skip`.

### Why checks missed it

The layout verifier excluded `nodes[*].position` from its functional fingerprint and correctly
proved that code, parameters, connections, credentials, and node order were unchanged. That proof
was insufficient because under execution order v1, sibling-node Y position is itself a scheduling
input.

### Fix and regression rule

- Position-only repair: keep `📦 Raw→Text` above `🔐 HMAC (App Secret)` so it executes first.
- Every layout generator must identify cross-branch node references and assert their producer branch
  is scheduled before its consumer branch under the workflow's configured execution order.
- A position-excluded checksum proves structural preservation, not runtime equivalence, when a graph
  contains parallel branches and cross-branch expressions.
- After a layout change, run a real or safely replayed representative path before claiming runtime
  equivalence. Validation and a green unrelated execution are insufficient.

Evidence: Golden executions `7160135` and `7160616`; incident record
`tasks/WHATSAPP-MASTER-READONLY-AUDIT-LEDGER.md`; official n8n “Understand execution order” contract.

## 2026-08-30 — Multi-item input silently multiplied chained Google Sheets reads

- Symptom: a Messenger customer message received no reply and the workflow failed with Google
  Sheets HTTP `429` / `RESOURCE_EXHAUSTED`, even after many hours without a customer test.
- Verified root cause: the Config read emitted 61 items. The next independent Sheet read had
  `executeOnce=false`, so it ran once per incoming item and emitted 305 Quick Reply rows (`61 × 5`).
  The following Knowledge read then inherited the multiplied stream and crossed Google's
  60-read-requests-per-minute-per-user/project quota. The wait only reset the bucket; the next
  message recreated the fan-out.
- Why checks missed it: workflow validation proved legal nodes and connections but did not assert
  external-call cardinality across multi-item boundaries. Offline fixtures did not execute the live
  Google Sheets node chain.
- Fix principle: when several independent source reads are chained for sequencing, set every read
  that does not intentionally depend on each input item to `executeOnce=true`, or aggregate to one
  item before the next external call. Do not treat short automatic retries as the primary fix for a
  deterministic request-amplification bug.
- Regression requirement: for every hot-path external node, calculate expected calls from upstream
  item counts and assert that an independent read remains one call per workflow execution. A sample
  output count that is an exact upstream-count multiple is a fan-out warning.
- Scope and evidence: Messenger nodes `13a`–`13d` only; executions `7446850`, `7448112`, and
  `7473384`; repair version-history entry `1051`; runtime validation 0 errors and 135 valid
  connections. Fresh customer reply acceptance remains required.
- Authority: live n8n execution data, current Google Sheets API quota documentation, and the n8n
  community's matching many-input-items/execute-once failure mode.

---

## 2026-09-17 · A bot that returns HTTP 200, verifies HMAC, and validates clean — and has never once replied

**Symptom.** FB Messenger v1.0.1 was Published and "healthy": Meta got a 200 in ~0.5s, the
`X-Hub-Signature-256` check passed, `validate_workflow` said `valid: true, 0 errors`, and executions
were green. No customer had ever received a reply.

**Cause.** `14 · Expand Messenger Events` gates on `page !== cfg.messengerPageId`. The Page actually
sending webhooks was `1126406087214015`; the Config sheet said `920700863915655`. Every event became
`event_kind: 'unsupported'` and dead-ended in a logging node. `wa_errors` rows 160 and 161 show the
same `PAGE_ID_NOT_ALLOWLISTED` on 2026-08-30 and 2026-09-16. Second blocker: `messengerOn = false`.

**Rules.**
1. **When a Meta bot is silent but green, read the *routing* output of the parser node first.** Not
   credentials, not code. A data-driven route into a logging dead end produces a perfect health signal.
2. **A 16-digit Page ID cannot be stored as a number in Google Sheets.** Sheets keeps 15 significant
   digits; `1126406087214015` silently becomes `1126406087214020`. Store IDs as text.
3. **A repo export is not automatically deployable.** Live-vs-repo diff found the committed v1.0.1 JSON
   had all four `ai_*` sub-node connections mistyped as `"type": "main"` (agent with no model, no
   memory, no parser), no `crypto` credential on the HMAC nodes (every POST would 401), and an emptied
   `columns.schema`. All 34 Code nodes were byte-identical — the corruption was only in the parts a
   human eye skims. **Always rebuild from the live readback; diff before trusting either copy.**
4. **A pause with no expiry and no operator is a permanent mute.** `29 · Persist Handoff State` wrote
   `ai_enabled:false` + `pause_reason:'handoff_pending'` + `paused_until:''`, and `91` treated
   `handoff_pending` as an eternal pause. The only reset was an admin command that could not run
   because `messengerAdminPsid` was empty. Any customer typing "human" was silenced forever. This is
   lesson L10 again, without even the 8-hour timer. **Drive pauses from `paused_until > now` alone, and
   gate the pause on an operator actually being configured.**
5. **Don't add a counter cap without checking the counter resets.** `msg_count_today` incremented and
   never compared `count_date`, so switching caps on would have permanently locked out every customer
   after day one.
6. **An owner-echo pause must exclude your own echoes.** Meta echoes the bot's own sends. Pausing on
   any echo makes the bot mute itself after its first reply. Check the `mid` against the outbound
   context table first.
7. **The validator's error-output heuristic keys off node names.** A parallel observability branch
   named `Agent Failed?` was reported as a misconfigured error output. Renaming it to
   `Fallback Served?` cleared it — and was more accurate anyway, since it tests a data flag.
8. **Meta tightened the webhook contract:** 200 within **5 seconds** (not 20), and **1 hour** of
   failures unsubscribes the Page. Message tags `CONFIRMED_EVENT_UPDATE` / `ACCOUNT_UPDATE` /
   `POST_PURCHASE_UPDATE` return error 100 since 2026-04-27; only `HUMAN_AGENT` survives.
   Graph API current version is **v26.0**; v27.0 does not exist.
9. **`entry[].standby[]` is a separate array from `entry[].messaging[]`.** A parser that only walks
   `messaging` silently drops every customer message sent while a human owns the thread.

Plan of record: `real-workflows/messenger-ai-agent/MESSENGER-V1.0.2-PRODUCTION-REMEDIATION-PLAN.md`

## 2026-10-23 — Messenger v2 acceptance & audit lessons

1. **`}}` inside an n8n expression ends the expression.** `={{ JSON.stringify({a:{b:1}}) }}` is cut at
   the first `}}` → "invalid syntax" at runtime; `validate_workflow` stays green. It silently broke the
   owner handoff alert (`33`, also in v1.0.3/v1.0.1) and the 👍 reaction. Write object literals with
   spaces (`{ a: { b: 1 } }`) or build the payload in a Code node. Scan: count `{`/`}` inside each `{{…}}`.
2. **Empty Sheets `columns.schema` confirmed failing live** (Analytics_Log, Daily_Analytics never written).
   Fill the schema from the real header row; never ship `schema: []`.
3. **`messengerPageId` must be the Page ID, not the App ID.** Both are long numbers on the same Meta screen.
   The silent-bot outage lasted months. Go-live check: Config Page ID == `entry[].id` of a real event.
4. **Model `confidence` is poorly calibrated** — don't replace a good answer with a handoff on low
   confidence alone; escalate on explicit triggers (customer asks, repeated failure, complaint).
5. **Artificial "human" delays add to real latency.** Burst wait + AI already exceed it; only fill the gap.
6. **A 1-minute cron in the same workflow floods execution history** (1,440 runs/day vs a 10,000 prune
   cap) and pushes out real conversations. Use ≥5 minutes or a separate workflow.
7. **Meta Business Suite automated replies echo with the Page Inbox app id** — the same as a human.
   Bot sends must carry `metadata` tags; owners should disable Instant Reply/Away messages.
8. **Verify tokens are write-only in Meta.** Keep them in a password manager; changing the callback URL
   requires re-entering it.
9. **A disabled, unconnected node blocks n8n-mcp updates/activation** ("Disconnected nodes detected") even though
   n8n accepts it. Delete dead nodes instead of disabling them.
10. **Messenger quick-reply titles are cut at 20 characters** — test default chip text length (a Banglish chip lost
    half its words); count code points, not bytes.
11. **Prefer Sheet-key precedence that preserves existing owner text.** When adding per-language `text_*` rows,
    seed them from the owner's old single-language key, or the new default silently overrides their wording.
12. **Prove destructive nodes (Data Table deleteRows) on a throwaway table** with old/new rows before they run on
    real data; a dry-run API call only proves the filter syntax.
13. **gpt-6 models + tools need the Responses API.** On /v1/chat/completions they reject function tools while reasoning
    is on; an n8n AI Agent with a structured-output parser uses a tool → "Bad request". Set `responsesApiEnabled: true`
    on the OpenAI Chat model nodes. A plain LLM-chain test does NOT reveal this — test the real agent chain.
14. **n8n hides and silently drops `reasoningEffort` for model names outside o*/gpt-5*** (and for expression model
    names). Prove pass-through with an invalid value: if it doesn't fail, the option never reached the API.
15. **The AI may keep `order.ready=true` on later turns** — guard new orders against an open order with the same
    product + phone, or every "thanks" re-registers the order and re-alerts the owner.

