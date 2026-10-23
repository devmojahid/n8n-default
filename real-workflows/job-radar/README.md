# 🎯 Job Radar — single n8n workflow

Collects remote jobs (Shopify app/theme, WordPress/WooCommerce, Laravel/PHP, Frontend, Automation: n8n/Make/Zapier/GoHighLevel)
from ~136 free endpoints every 5 hours (LinkedIn Bangladesh + worldwide, Himalayas, Jobicy, Working Nomads, WWR, Remote First Jobs, RemoteYeah, RemoteOK, Remotive, HN, LaraJobs, WordPress/n8n/Make boards, 77 company career APIs), scores each one against the right resume (rules + OpenAI, free Gemini as backup), re-checks the apply link,
and drips the best ones to Telegram with Save / Applied / Skip / Not-relevant buttons.

| Item | Value |
|---|---|
| Workflow | `🎯 Job Radar — v1.0.0 (single workflow)` · id `B0KwlsFlKsvXahhw` · https://vibeacademy.cloud |
| Data tables | `jr_jobs2` `uVGI7w9GbtpelEeo` (live; old `jr_jobs` `Nq7tkGCrVcDCE9eu` kept as backup) · `jr_runs` `QZmO9GYjm9OJgVIn` · `jr_state` `cUwJa0zs490DGIMX` |
| Credentials | `Telegram – Job Radar Bot` `BlgTL9UdZ2cc1mWx` · `OpenAI – Job Radar` `h0qFoKSxhcogMdDr` (primary AI) · `Gemini (free) – Job Radar` `ZC5rsUESWaELrEcH` (backup AI) · `Google Sheets account` `XajpUM4Odwj70KOy` |
| Control sheet | https://docs.google.com/spreadsheets/d/1cvEJhjTJnJY6Aw1UbdbEGmi8dsw-GdsJFQRx3ueLZzY/edit (id stored in jr_state `sheet_id`) |
| Telegram owner chat | `5904090026` (Settings `telegram_chat_id` + jr_state) |
| Run-now webhook | `GET https://vibeacademy.cloud/webhook/jr-run-ea924b64096e?lane=collect\|tick\|digest` |

## Lanes (one canvas)
0. **Run now** webhook → any lane.
1. **Collect** (every 1 h; LinkedIn at most every 5 h): Sheet → config (falls back to last sheet config / built-in defaults) → plan ~83 requests → LinkedIn slow (12 s) / others fast → parse → log `jr_runs` → pre-filter → insert `new`.
2. **Tick** (every 10 min), top → bottom: **score** `new` → **AI** `ai_pending` (LinkedIn description fetched first; **OpenAI `gpt-6.1-sol`, reasoning high** → if it fails, **Gemini** `gemini-flash-lite-latest` (then `gemini-2.5-flash`) → if that fails too, waits ≤ 6 h, then rule score) → jobs that were queued on rule score only are re-checked by the AI once (`ai_status=retry`) → **send** best `queued` (not paused, not quiet hours 23–08 Dhaka) after a live link check.
3. **Telegram**: buttons update `jr_jobs` + Tracker tab and redraw the card (status on top, pressed button gets ✓); saved/applied/not-relevant choices are fed to the AI as examples. Commands: `/next [n]` (send cards now, via the run-now webhook with force=1), `/top /recent /find <words> /low /saved /applied /stats /sources /pause /resume /run /reload /help`; plain text "next" works too. Only the owner chat ID is answered.
4. **Nightly 22:00**: summary + source health; deletes low/rejected/expired jobs > 45 days and run logs > 10 days.
5. **Errors**: the workflow is its own error workflow → Telegram alert.

Job statuses: `new → ai_pending → queued → sent → saved | applied → interview | declined`, or `skipped | notrel` (also `low`, `rejected`, `expired`, `send_failed`).

## Strict remote gate (v1.2, 2026-10-22)
Audit showed 59 % of sent cards were "remote inside one country" (mostly LinkedIn worldwide queries) – research: 95.7 % of remote postings allow one country only.
A job reaches Telegram only if eligibility is `bd` / `worldwide` / `apac` (source fields) **or** the AI says `bd_eligible = yes` (`ai_yes`), **and** the AI does not say `fully_remote = no`.
One-country cards (`country` scope) go straight to `low` without an AI call. Worldwide LinkedIn searches are off by default.

## Location classifier (v1.2.1)
`jrLocScope` order (from live-tested research): Bangladesh → "anywhere/remote in <place>" = country → worldwide + US/EST/citizens/only qualifier = country → "only" = country → APAC/APJ/South Asia/UTC+6 = apac → "Asia, <countries>" = country → EMEA/EU/LATAM/Americas/… = restricted → bare worldwide/global/anywhere = worldwide → any other place = restricted. Also: WWR "Anywhere" + `<country>` = country; Ashby null workplaceType falls through to the location string; Bangladesh mentions count only after the restricted check and never inside an exclusion; (m/w/d)/(H/F) and non-English postings are rejected; LinkedIn country cards are never upgraded by description text.
New sources: Himalayas "explicitly Bangladesh" (`exclude_worldwide=true`), Real Work From Anywhere RSS, Jobspresso Worldwide RSS, Arc.dev Bangladesh page (`__NEXT_DATA__`, `requiredCountries`), Working Nomads filtered to Anywhere/APAC. Jobicy tag feeds off (97 % country-locked).

## Application helpers (v1.2)
- ✍️ Cover letter button: gpt-6.1-sol + the FULL text of the chosen resume (src/resumes.js, generated from my-real-resume/*.txt) → subject, 90–150-word letter, LinkedIn DM, CV keywords, lead project, honest gaps, company hook. Banned AI clichés.
- 🎤 Interview / ❌ No luck buttons, `/history` (by category, interview rate), `/followups` (5–21 days, with copy-paste template), weekly scorecard in the nightly digest.
- Referral button = LinkedIn people search "<company> Bangladesh". Repeat-company warning on cards. EU-hours tag. Source-mixed sending. `/next` answers "queue empty" honestly.

## Develop
```bash
node test/run.js          # offline tests on real fixtures (all must pass)
python3 build.py --telegram-cred 'BlgTL9UdZ2cc1mWx:Telegram – Job Radar Bot' --gemini-cred 'ZC5rsUESWaELrEcH:Gemini (free) – Job Radar' --openai-cred 'h0qFoKSxhcogMdDr:OpenAI – Job Radar' --gmail-cred '9E8SyAyaT18cnYnP:Gmail account 2912' --tg-live
./deploy.sh               # PUT to n8n + re-publish if active (n8n 2.x drafts!)
```
`--tg-live` enables the Telegram Trigger; only use it once the bot token in the credential is real (activation registers the webhook with Telegram).
Code lives in `src/*.js` and is inlined into Code nodes by `build.py` — never edit Code nodes in the n8n UI (the next deploy overwrites them).

## Limits (honest)
- LinkedIn guest endpoint is unofficial: used lightly (9 queries, 12 s apart), auto-cooldown if ≥50 % of a run is blocked.
- Upwork / Indeed / Wellfound have no free feed; use their email alerts manually.
- OpenAI calls are billed (~1.3–2k tokens per job). Gemini free tier here = 5 requests/min per model; on quota errors jobs wait (≤ 6 h) then fall back to rule scores.
- "Worldwide" on boards is not proof of Bangladesh eligibility — the AI check and the rules reduce, not eliminate, mistakes. Always read the post.


## v1.3 (2026-10-22)
- Rich cards: AI extracts company summary, must-haves, timezone requirement, seniority, contract type, stated salary; sources add LinkedIn applicant count, Himalayas closing date, Arc overlap → `details` JSON column (table migrated to `jr_jobs2`, 431 rows copied 1:1).
- Speed: collect hourly (LinkedIn ≤ every 5 h), tick every 10 min, 🔥 fresh 85+ jobs skip the drip (up to 3 extra per tick).
- Exactly-once sending: rows are claimed (`status=sending`) before the link check; stuck claims are reset after 30 min.
- Links on cards: 🚀 Apply · 🤝 Referral (company + Bangladesh) · 👤 Hiring team (recruiters/EMs/founders). Cover-letter kit adds a ≤300-char referral note.
- Applications auto-become 👻 `ghosted` after 30 days without an update; `/history` counts them.
- AI usage logged to `jr_runs` (`source=ai:openai|ai:gemini`, `fetched`=tokens) → nightly "AI today" line (+ cost if `openai_usd_per_mtok` is set).
- 6 · Email alerts lane (Gmail Trigger, every 15 min): LinkedIn/Upwork/Wellfound/Indeed/Glassdoor alert emails → `src/email.js` → same pipeline. Disabled until a Gmail OAuth credential exists: build with `--gmail-cred 'ID:NAME'`.

- Email lane live (Gmail read-only). Parser verified on real 2026 emails: LinkedIn digests/reminders/"is hiring" (link-anchored lines, otpToken never stored), Himalayas (awstrack unwrapping, title from URL slug), Upwork/Wellfound/Indeed patterns. Glassdoor removed from the query (its alerts here are US-located).

## v1.4 (2026-10-23) – "no new jobs" fix
Diagnosis: the system ran fine (0 errors) but only ~1 new relevant job per run reached the table – the old sources had nothing new, LinkedIn returned the same 25 cards and read only page 1.
- **New sources (live-tested):** Remote Rocketship (`rocketship`, jobs open to Bangladesh incl. Worldwide/Asia, direct company apply links, 16 stack/keyword filters), Jobgether (`jobgether`, 18 keywords; its "Anywhere" tag is NOT trusted – the offer page's JSON-LD description is fetched before AI, boilerplate stripped, non-English posts rejected), bdjobs.com work-from-home (`bdjobs`), WWR all-jobs RSS, Jobicy APAC/Anywhere dev, Arc.dev worldwide. First run: 20 new relevant jobs (was 1).
- **LinkedIn:** the guest API now returns 10 cards per page → 4 OR-queries with paging (`pages`, `window` columns in Searches; `*` = no keywords) replace the 13 single-keyword rows (9 requests instead of 13).
- **Gate:** `allow_unclear_eligibility` (default TRUE) sends fully-remote jobs whose post names no country, labelled "⚠️ check before applying" (−`unclear_penalty` points). One-country/on-site stay blocked.
- **Config merge:** built-in Sources/Searches/Companies missing from the sheet are added automatically (sheet rows win; set enabled=FALSE to switch one off).
- **Stability:** successful executions are no longer stored (each collect run was ~190 MB of execution data); LinkedIn spacing/cooldown now reads only LinkedIn run rows (was cut off by 200 rows → LinkedIn ran every ~2 h); digest reads a full 26 h of run logs.
- **Visibility:** nightly digest + `/stats` show the funnel (new → not open to BD → one-country/on-site → low → good) and how many jobs came from alert emails.
- **Email lane:** also reads LinkedIn "apply now to …" emails (parser verified on real ones). Create LinkedIn job alerts (daily, email) to feed it.
- **Companies:** +77 verified boards (64 hiring worldwide/APAC/South Asia, 53 on; Pavago/Huzzle/Airwallex/OKX/Wing off – too large or wrong region). Workable boards rotate (a third per hour) and are spread out (Cloudflare 1015 on bursts).
- **Rules:** non-English titles, (m|w|d) in titles, non-developer roles without any dev/stack word are rejected.
