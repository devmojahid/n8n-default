# Job Automation Plan

**User:** Anonymous  
**Created:** 10/19/2026 19:35:15  
**Updated:** 10/19/2026 22:58:17  
**Exported:** 10/19/2026 23:18:58  
**Link:** [https://chatgpt.com/c/6ad61c92-cc7c-83e8-843a-83e54db18d8f](https://chatgpt.com/c/6ad61c92-cc7c-83e8-843a-83e54db18d8f)  

## Prompt:
10/19/2026, 7:35:23 PM

Is this possible to build an automation system, something like it’s working is it’s pull all the latest jobs from the LinkedIn, from the Himalayas, from the Remote OK, according to my topic, and it’s show every result in my Telegram one by one every time after five hours, or after sometimes delay. I need this type of system with enrich feature and enrich, without any paid things. I don’t need to pay anything. So give me everything. আমাকে সবকিছুটা সুন্দর করে গুছাইতে চাই, কিভাবে কি করতে হবে properly, and কিভাবে best একটা feature পাইতে পারি। সবগুলা site থেকে কিভাবে data crawl করে বা সুন্দরভাবে নিয়ে আসা যায়, সাজানো যায়, and কিভাবে সহজে apply to apply করা যায়। আমার কাছে কিভাবে automation সহজ করতে পারি, বারবার বিভিন্ন siteে গিয়ে না খোঁজে সুন্দর একটা automation কি load রাখা যায়তে পারে, কিভাবে করা যায়তে পারে, একদম proper way আমাকে দিবা, যাতে আমি cloud দিয়ে এটা সুন্দর করে বানাইতে পারি perfectly and properly। তো সবকিছু deep research করে আমাকে দিবা, hundred percent perfectly এই systemটা যাতে properly কাজ করে কোন issue ছাড়া, and easily আমি একটা job পাই। আমি আমার jobের জন্য desperate হইয়াছি পাইতে হইবে। তো আমি যেহেতু developer আমি এরকম একটা automation বানিয়ে ফেলতে পারবো বা cloud দিয়ে বানাইতে পারবো, যাতে একটা perfect result...@Thinking

## Response:
10/19/2026, 7:35:25 PM · gpt-6-t-mini

আমি এটাকে শুধু “job scraper + Telegram bot” হিসেবে না দেখে একটা ছোট, free-tier-friendly job-search pipeline হিসেবে ধরছি: বৈধ job sources → deduplication → relevance scoring → enrichment → Telegram alerts → সহজ application workflow। আগে গুরুত্বপূর্ণ সাইটগুলোর বর্তমান access/API/RSS নিয়ম আর free cloud hosting যাচাই করছি, যাতে পরিকল্পনাটা বাস্তবসম্মত হয়—বিশেষ করে LinkedIn-এর ক্ষেত্রে।

> **Designing five-hour scheduling**
>
> I’m checking the timing carefully: daily cron resets create uneven gaps because 24 isn’t divisible by five. A practical option is hourly execution with persisted timestamps, running only after five hours have elapsed; this introduces at most roughly one hour of drift.
>
> **Choosing a practical architecture**
>
> I’m favoring an hourly schedule with stored state for timing flexibility. For a zero-cost setup, Cloudflare Workers with D1 and Telegram fits well, while rule-based enrichment can normalize listings, score preferences, assess eligibility, and flag possible risks.
>
> **Designed a practical five-hour scheduling architecture**
>
> 
>
> **Expanding the research**
>
> I’m checking additional source and platform details before settling the blueprint. The goal is a complete, practical system tailored toward Shopify, frontend, and e-commerce opportunities, while keeping operation simple and inexpensive.
>
> **Refining source strategy**
>
> I’m keeping the design flexible because the exact skill profile isn’t fully specified. I’ll start with configurable Shopify, e-commerce, SEO, and frontend keywords, then verify each source’s access, freshness, attribution, and redistribution limits.
>
> **Balancing source access**
>
> I’m avoiding scraping or reposting sources without permission. I’ll prioritize official public feeds, employer career endpoints, and user-forwarded alerts, with clear attribution and configurable adapters for each source.
>
> **Selecting the implementation path**
>
> I’m leaning toward a Cloudflare Worker with D1, hourly checks, and Telegram notifications. I’ll add interactive controls through a webhook, while keeping Gmail-based alerts optional and postponing them until the core pipeline is reliable.
>
> **Refined research sources and selected the implementation path**
>
> 
>
> **Structuring the solution**
>
> I’m preparing a comprehensive Bengali blueprint covering architecture, free-tier constraints, source handling, five-hour scheduling, D1 storage, Telegram controls, enrichment, scoring, setup, and realistic limitations—without promising guaranteed job results.
>
> **Finalizing the blueprint**
>
> I’m distinguishing source freshness from polling frequency: a five-hour check cannot force new listings from slower feeds. I’ll present a reliable MVP first, then optional LinkedIn email ingestion and employer-specific sources.
>
> **Designing the full system**
>
> I’m planning a cloud-based job-alert system that fetches approved sources, normalizes and deduplicates listings, scores relevance, checks eligibility, and sends actionable Telegram notifications every five to six hours.
> 
> I’m separating “polling frequency” from “source freshness.” Some feeds update daily, while others change continuously, so polling more often cannot guarantee newer listings.
> 
> The recommended architecture is:
> 
> ```text
> Official feeds and APIs
>         ↓
> Cloudflare Worker
>         ↓
> Normalize → filter → deduplicate → enrich → score
>         ↓
> Cloudflare D1 database
>         ↓
> Telegram alerts and application tracking
> ```
> 
> I’m using Cloudflare Workers with D1 because it provides scheduled execution and persistent storage without maintaining a server. An hourly schedule checks whether five hours have passed since the last successful run. Because cron follows wall-clock times, the actual interval may be approximately five to six hours.
> 
> I’m starting with Remote OK, Himalayas, and employer career APIs such as Greenhouse and Lever. I’m avoiding default scraping of sites that do not provide an approved feed. LinkedIn should be handled through official email alerts rather than page scraping; a later bridge can forward labeled alert emails into the system.
> 
> Each listing is being normalized into fields such as title, company, location, worldwide eligibility, salary, employment type, skills, posting date, description, source, and application URL. Duplicate detection can use the source job ID first, then a normalized combination of company, title, and URL.
> 
> I’m keeping enrichment rule-based and free: detect Shopify, Liquid, JavaScript, TypeScript, React, SEO, e-commerce, and related keywords; identify remote or country restrictions; estimate freshness; verify application links cautiously; and flag possible warning signs without declaring a listing fraudulent.
> 
> The scoring system can combine title relevance, skill matches, remote eligibility, Bangladesh eligibility, salary transparency, freshness, source quality, and application-link availability. I’m sending only new listings above a configurable threshold, while storing lower-scoring jobs for later review.
> 
> Telegram messages should include the role, company, location, salary, matched skills, eligibility note, source attribution, and direct application link. Inline actions such as Save, Applied, Interview, Rejected, and Skip can update the database through a webhook.
> 
> I’m deliberately avoiding automatic application submission. The system can prepare a tailored resume hint, cover-letter template, and checklist, but the user should review every application before submitting it.
> 
> I’m adding reliability features from the beginning: request timeouts, retries for temporary failures, rate-limit handling, per-source error tracking, idempotent writes, duplicate prevention, and an alert when multiple consecutive cycles fail.
> 
> A practical build order is:
> 
> 1. Create the Telegram bot and private chat.
> 2. Create the Worker and D1 database.
> 3. Implement the hourly scheduler and five-hour gate.
> 4. Add Remote OK and Himalayas adapters.
> 5. Add normalization, filtering, scoring, and deduplication.
> 6. Send formatted Telegram messages.
> 7. Add Save and application-status buttons.
> 8. Add employer career APIs.
> 9. Add LinkedIn email-alert ingestion separately.
> 10. Add monitoring, summaries, and resume-matching templates.
> 
> I’m treating “zero cost” as a design target, not an absolute promise: free-tier quotas, source changes, delayed feeds, and third-party outages can still affect delivery.
>
> **Refining the implementation**
>
> I’m finalizing scoring, eligibility rules, source-specific limitations, Telegram workflow, reliability safeguards, cost controls, and human-reviewed applications. I’m also distinguishing practical automation from risky mass-submission behavior.
>
> **Finalizing the implementation**
>
> I’m turning the design into a practical, resilient blueprint: source adapters, D1 data structures, scoring, Telegram workflows, setup steps, monitoring, and realistic limits. I’m keeping applications human-reviewed rather than fully automatic.
>
> **Finalized the full system implementation blueprint**
>
> 
>
> **Searched 12 websites**
>
> 
>
> Worked for 3m 14s

# তোমার জন্য Free Job Automation System - সম্পূর্ণ পরিকল্পনা

**হ্যাঁ, তুমি এমন একটি automation system তৈরি করতে পারবে, যেটা প্রতি ৫ ঘণ্টা পরপর বিভিন্ন job source থেকে নতুন চাকরি সংগ্রহ করবে, তোমার স্কিল অনুযায়ী ফিল্টার করবে, duplicate বাদ দেবে, প্রতিটি job-এর তথ্য সমৃদ্ধ করবে এবং Telegram-এ একটার পর একটা পাঠাবে।**

আর যেহেতু তুমি নিজেই developer, আমার পরামর্শ হলো শুধু ready-made automation tool ব্যবহার না করে নিজের একটা ছোট, maintainable job-search engine তৈরি করা। এতে API, filtering, scoring, notification এবং application tracking-এর ওপর তোমার নিয়ন্ত্রণ থাকবে।

তবে শুরুতেই একটি গুরুত্বপূর্ণ বিষয় পরিষ্কার করা দরকার: **সব সাইট থেকে যেকোনো পদ্ধতিতে data scrape করা যাবে-এমন ধরে নেওয়া ঠিক হবে না।** LinkedIn অননুমোদিত scraping ও automated access নিষিদ্ধ করেছে। তাই সেখানে scraping bot চালিয়ে account restriction-এর ঝুঁকি নেওয়ার পরিবর্তে official job alerts ব্যবহার করে সেগুলোকে তোমার system-এ যুক্ত করা উচিত। \[[Prohibited software and extensions](https://www.linkedin.com/help/linkedin/answer/a1341387/prohibition-of-scraping-software?intendedLocale=en&lang=en-us&utm_source=chatgpt.com); [User Agreement](https://www.linkedin.com/legal/user-agreement?utm_source=chatgpt.com)\]

অন্যদিকে, Himalayas-এর একটি public JSON API রয়েছে, যেটি API key ছাড়াই ব্যবহার করা যায়; চাইলে বিনামূল্যে API key নিয়ে আরও বেশি request limit পাওয়া যায়। RemoteOK এবং অন্যান্য remote-job source-ও তোমার pipeline-এর সম্ভাব্য অংশ। \[[Remote Jobs API](https://himalayas.app/api?utm_source=chatgpt.com); [Remote Jobs API](https://remotive.com/remote-jobs/api?utm_source=chatgpt.com); [Remote OK](https://remoteok.com/legal?utm_source=chatgpt.com)\]

আমাদের লক্ষ্য হবে শুধু চাকরির notification পাওয়া নয়। লক্ষ্য হবে এমন একটি ব্যবস্থা তৈরি করা, যেটি তোমার **job search → shortlist → application preparation → application tracking**-পুরো প্রক্রিয়াকে সহজ করবে, যাতে তোমাকে সারাক্ষণ বিভিন্ন website ঘুরে চাকরি খুঁজতে না হয়।

## ১\. আমার recommended architecture

আমি তোমার জন্য **Cloudflare Workers + D1 Database + Telegram Bot** বেছে নেব। এটা পুরোপুরি cloud-based, সারাক্ষণ নিজের কম্পিউটার চালু রাখতে হবে না এবং শুরুতে কোনো paid AI API-ও লাগবে না।

**Job Sources**

Himalayas · RemoteOK · Company career APIs · LinkedIn email alerts

**Cloudflare Worker**

Fetch → Normalize → Filter → Enrich → Score

**Cloudflare D1**

Duplicate protection · Job history · Application tracking

**Telegram Job Radar**

One job per message · Match score · Apply link · Save · Applied status

এখানে তিনটি গুরুত্বপূর্ণ অংশ থাকবে\:

- **Cloudflare Workers\:** নির্দিষ্ট schedule অনুযায়ী code চালাবে।
- **D1 Database\:** আগে পাঠানো চাকরি মনে রাখবে এবং application status সংরক্ষণ করবে।
- **Telegram Bot\:** তোমাকে শুধু নতুন, relevant job পাঠাবে। Button দিয়ে চাকরিটি খুলতে, save করতে অথবা applied হিসেবে mark করতে পারবে।

Cloudflare-এর ডকুমেন্টেশন অনুযায়ী Free plan-এ Workers-এর দৈনিক request allowance এবং D1-এর database quota রয়েছে। তোমার মতো ব্যক্তিগত job-search system-এর সম্ভাব্য ব্যবহার সাধারণত এসব সীমার মধ্যে রাখা সম্ভব। \[[Limits](https://developers.cloudflare.com/workers/platform/limits/?utm_source=chatgpt.com); [Pricing](https://developers.cloudflare.com/d1/platform/pricing/?ref=iwantaito&utm_source=chatgpt.com)\]

## ২\. কোন কোন সাইট থেকে চাকরি আনবে?

সব source একসঙ্গে যোগ করার চেষ্টা না করে প্রথমে এমন উৎস দিয়ে শুরু করো যেখানে data পাওয়ার বৈধ ও স্থিতিশীল পদ্ধতি আছে।

[![What is Remote Work? | Himalayas](https://images.openai.com/static-rsc-4/8uoSbpTgcSyexgkIte1m1O-hr6FZ8H5YzWcOp24aBxf6DGoJ7DH7BOeR_d5KHiRCTdn5QXCUoC_oTkTBlNNqKPwbnRf8UowK8q7MAq6zD0pFEunY60dH_F2wOugcAlKWcNhDqdUraJB-MbrH_CPzt23JVKTiNFKiAYXqpNQ9B4temoBKs4gbCZE2mgwMw2Gb?purpose=fullsize)](https://himalayas.app/advice/what-is-remote-work)

**১\. Himalayas - প্রথম source**

(Free public API)

Official JSON endpoint: [himalayas.app](https://himalayas.app/api?utm_source=chatgpt.com)

এখানে keyword, country, seniority, employment type এবং timezone অনুযায়ী job খোঁজা যায়। API key ছাড়াও ব্যবহার করা যায়; বিনামূল্যের key নিলে আলাদা request allowance পাওয়া যায়। তবে সাইটটি প্রতিদিন data refresh করে, তাই প্রতি পাঁচ ঘণ্টায় polling করলেও সব সময় নতুন listing পাওয়া যাবে না। \[[Remote Jobs API](https://himalayas.app/api?utm_source=chatgpt.com); [Remote Jobs API Reference](https://himalayas.app/docs/remote-jobs-api?utm_source=chatgpt.com)\]

**কী করবে\:** তোমার target role অনুযায়ী job খুঁজবে, বাংলাদেশ থেকে আবেদন করা যাবে কি না যাচাই করবে এবং সরাসরি application link সংরক্ষণ করবে।

---

[![Remote Developer Jobs](https://images.openai.com/static-rsc-4/76JsQgyGTClBu9VpbRjFe_u6XkxzsWyHsgr9T0uwLIvL1v_cmR7gopWJVPWvZC5vbeLh-26MlSZouk9USVsu5eztoCZ5OwuYYjBzIkd7EesaJILE8qfnFxsxuS0vxTFEC-Be0Q1hWrtg5C15iFfa_A0VOch481g1o68lD_0mNvaF4kg4dcz7jVfptSQfOf-n?purpose=fullsize)](https://remoteok.com/remote-dev-jobs)

**২\. Remote OK - দ্বিতীয় source**

(Free JSON/RSS)

Official feed: [remoteok.com](https://remoteok.com/api?utm_source=chatgpt.com)

RemoteOK-এর public JSON ও RSS feed আছে। এগুলো থেকে job data সংগ্রহ করে local keyword filtering, scoring এবং deduplication করা যায়। তাদের নির্দেশনা অনুযায়ী প্রতিটি original listing-এর link এবং source attribution রাখতে হবে। \[[Remote OK](https://remoteok.com/faq?utm_source=chatgpt.com)\]

**কী করবে\:** নতুন remote developer job সংগ্রহ করবে, source URL সংরক্ষণ করবে এবং আগেই পাঠানো job বাদ দেবে।

---

[![Linkedin Jobs - jak używać prawidłowo](https://images.openai.com/static-rsc-4/0urd1T4Axq1TX1G1QqHan9XTfaz97ifTunxy3TwhjzNxpCLVjltDMz9Qe7t7_0wR9cKeWLqKYy6UePThgPhm-kEuCV4XGdrQX8k7lAJ64AYrveyC-KfPHhVQqc_PHnWf7pb1fuPQ1iDmImbGGVVHGCe5cAfSD9iDVHqsxQ3HlGusRC7JIIsjsf7isDxHcUW8?purpose=fullsize)](https://pl.linkedin.com/pulse/linkedin-jobs-jak-u%C5%BCywa%C4%87-prawid%C5%82owo-radek-smarslik-hgl9f)

**৩\. LinkedIn Jobs - official alerts দিয়ে**

(Email bridge প্রয়োজন)

[linkedin.com](https://www.linkedin.com/help/linkedin/answer/a511279/job-alerts-on-linkedin?utm_source=chatgpt.com)

LinkedIn-এ keyword ও location অনুযায়ী Job Alert তৈরি করে email notification নেওয়া যায়। LinkedIn-এর help page অনুযায়ী alert daily বা weekly হতে পারে; সর্বোচ্চ ২০টি active alert রাখা যায়। \[[Job alerts on LinkedIn](https://www.linkedin.com/help/linkedin/answer/a511279/job-alerts-on-linkedin?intendedLocale=en&lang=en-us&utm_source=chatgpt.com); [Manage job alerts](https://www.linkedin.com/help/linkedin/answer/a1420165?utm_source=chatgpt.com)\]

**কী করবে\:** LinkedIn-এর alert email-গুলো Gmail-এ আসবে। একটি Google Apps Script সেই email থেকে job information বের করে তোমার Worker-এ পাঠাবে। Worker সেখান থেকে relevant job Telegram-এ দেবে।

এখানে LinkedIn website scrape করার বা login session automation করার দরকার নেই। তবে email alert-এর frequency-ই নতুন job পাওয়ার গতি সীমাবদ্ধ করবে।

---

[![Greenhouse 2026 Pricing, Features, Reviews & Alternatives | GetApp](https://images.openai.com/static-rsc-4/PNnmokgUdwIeX59D13_6xjF6DanrAF3zblzmTzu9qCE1TmgaNsHu2BgPM5P7aPMFHkYD0cmnVvalC875_i7gsSJE2QBnasxR5o8wslOj4QKnbrPQ_2W5OGaAM5k-6KT0Rh12HAJtAHDkTN4NsKH04OcwzVyvDzdh4K1c__kvKg3AGOMifyLCaBr7NsAC-nlV?purpose=fullsize)](https://www.getapp.com/hr-employee-management-software/a/greenhouse/)

**৪\. Company career pages - পরবর্তী ধাপ**

Greenhouse · Lever

[docs.greenhouse.io](https://docs.greenhouse.io/job-board?utm_source=chatgpt.com) এবং [github.com](https://github.com/lever/postings-api?utm_source=chatgpt.com) দিয়ে সমর্থিত company job board থেকে প্রকাশিত চাকরি নেওয়া সম্ভব। Greenhouse-এর public GET endpoints-এ authentication লাগে না। \[[Job Board API](https://docs.greenhouse.io/job-board?utm_source=chatgpt.com); [postings-api/README.md at master · lever/postings-api](https://github.com/lever/postings-api/blob/master/README.md?utm_source=chatgpt.com)\]

**কী করবে\:** যেসব কোম্পানিতে কাজ করতে চাও, তাদের career page-এর board identifier config-এ রাখবে। এতে job board-এ post হওয়ার পর সরাসরি employer-এর listing পাওয়া সহজ হবে।

**আরেকটি গুরুত্বপূর্ণ source decision\:** Remotive-কে প্রথম সংস্করণে default source করব না। তাদের public API-তে job data ২৪ ঘণ্টা delayed থাকে এবং terms-এ তৃতীয় পক্ষের website-এ listings জমা দেওয়ার ওপর সীমাবদ্ধতা রয়েছে। ব্যক্তিগত Telegram workflow-এ ব্যবহারের অনুমতি পরিষ্কার না করে এটি যুক্ত করার দরকার নেই। \[[Remote Jobs API](https://remotive.com/remote-jobs/api?utm_source=chatgpt.com)\]

## ৩\. সিস্টেমে কী কী feature থাকবে?

এখানেই সাধারণ job notification bot-এর সঙ্গে একটি ভালো job-search automation system-এর পার্থক্য।

**A. Smart filtering**

Config-এ তোমার target job title, skill, experience level, job type এবং location preference থাকবে। শুধুমাত্র remote লেখা আছে বলে কোনো job-কে বাংলাদেশ থেকে apply করা যাবে বলে ধরে নেওয়া হবে না। Location restriction স্পষ্ট না থাকলে সেটি `Eligibility unclear` হিসেবে দেখাবে।

**B. Duplicate removal**

একই চাকরি RemoteOK, অন্য job board ও company career page-এ থাকতে পারে। সিস্টেম normalized company, title এবং application URL ব্যবহার করে duplicate শনাক্ত করবে। একই listing একাধিক source থেকে এলে সেটির source-গুলো একসঙ্গে সংরক্ষণ করবে।

**C. Job enrichment - কোনো paid AI লাগবে না**

প্রতিটি listing থেকে structured তথ্য তৈরি করবে: detected skills, experience requirements, salary, employment type, country restrictions, original posting date এবং direct apply URL।

Company domain, description-এ থাকা technology এবং ATS link থেকে প্রয়োজনীয় তথ্য বের করবে। যেটি নিশ্চিত করা যাচ্ছে না, সেটি বানিয়ে না লিখে `Unknown` দেখাবে।

**D. Job Match Score - ০ থেকে ১০০**

শুরুতে একটি rule-based scoring engine ব্যবহার করো। এটি বিনামূল্যে চলবে, দ্রুত কাজ করবে এবং কেন একটি job-কে ভালো match মনে হয়েছে, সেটাও ব্যাখ্যা করতে পারবে।

**E. Scam ও quality flags**

অগ্রিম টাকা চাওয়া, অস্বাভাবিক যোগাযোগের পদ্ধতি, অস্পষ্ট company identity, suspicious apply URL বা পরস্পরবিরোধী তথ্যের মতো red flag শনাক্ত করবে। এগুলো সতর্কতা, চূড়ান্ত scam verdict নয়।

**F. Application tracker**

প্রতিটি job-এর জন্য `New → Saved → Applied → Interview → Rejected/Closed` status থাকবে। Telegram button চাপলে database-এ status update হবে, যাতে আলাদা spreadsheet-এ সবকিছু হাতে লিখতে না হয়।

### Job scoring কীভাবে করবে?

প্রাথমিক scoring model এমন হতে পারে\:

| Factor | সর্বোচ্চ নম্বর |
|--------|--------|
| Job title ও role match | ২৫ |
| Skill match | ২৫ |
| বাংলাদেশ থেকে কাজ করার eligibility | ২০ |
| Experience/seniority match | ১০ |
| Posting freshness | ১০ |
| Salary information | ৫ |
| Verified employer application link | ৫ |
| **সর্বমোট** | **১০০** |

এটি একটি initial heuristic, কোনো validated prediction model নয়। কয়েক সপ্তাহের ব্যবহার ও তোমার feedback অনুযায়ী score-এর weight পরিবর্তন করতে হবে।

- **৮০-১০০\:** প্রথমে দেখবে এবং দ্রুত apply করার চেষ্টা করবে।
- **৬৫-৭৯\:** ভালো সম্ভাবনা; description পরীক্ষা করবে।
- **৬৫-এর নিচে\:** default-এ Telegram-এ না পাঠিয়ে database-এ রাখবে অথবা দৈনিক digest-এ রাখবে।

বাংলাদেশ থেকে আবেদন করার eligibility অজানা হলে সেটিকে confirmed match হিসেবে দেখানো যাবে না। আর ১ ঘণ্টা আগে post হয়েছে-এমন তথ্য source-এ না থাকলে সিস্টেম তা বানিয়ে লিখবে না।

## ৪\. পাঁচ ঘণ্টা পরপর automation কীভাবে চলবে?

একটি সাধারণ cron expression দিয়ে প্রতিদিন নিখুঁতভাবে প্রতি পাঁচ ঘণ্টার interval বজায় রাখা কঠিন, কারণ এক দিনে ২৪ ঘণ্টা এবং তা পাঁচ দিয়ে নিঃশেষে ভাগ যায় না।

তাই আমার পছন্দের পদ্ধতি হলো\:

1. Cloudflare Cron Trigger প্রতি ঘণ্টায় Worker চালাবে।
2. Worker D1 থেকে সর্বশেষ successful run-এর timestamp পড়বে।
3. পাঁচ ঘণ্টা পার না হলে সঙ্গে সঙ্গে শেষ হবে।
4. পাঁচ ঘণ্টা পার হলে sources fetch করবে, নতুন job process করবে এবং database update করবে।

এতে সাধারণত polling interval হবে প্রায় পাঁচ থেকে ছয় ঘণ্টা, schedule delay থাকলে কিছুটা বেশি হতে পারে। Cloudflare Cron Triggers scheduled execution-এর জন্য তৈরি, এবং সেগুলো UTC অনুযায়ী চলে। \[[Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/?utm_source=chatgpt.com); [Limits](https://developers.cloudflare.com/workers/platform/limits/?utm_source=chatgpt.com)\]

একটি বিষয় মাথায় রেখো: **polling interval আর source freshness এক জিনিস নয়।** Himalayas-এর data daily refresh হয়, আর LinkedIn email alerts-ও daily বা weekly হতে পারে। সুতরাং পাঁচ ঘণ্টা পরপর automation চললেও প্রত্যেক source থেকে পাঁচ ঘণ্টা অন্তর নতুন job পাওয়ার নিশ্চয়তা নেই। \[[Remote Jobs API](https://himalayas.app/api?utm_source=chatgpt.com); [Job alerts on LinkedIn](https://www.linkedin.com/help/linkedin/answer/a511279/job-alerts-on-linkedin?intendedLocale=en&lang=en-us&utm_source=chatgpt.com)\]

## ৫\. Telegram-এ notification কেমন হবে?

প্রতিটি job-এর জন্য আলাদা message যাবে। একই job বারবার পাঠানো হবে না।

**Job Radar**

Example notification · illustrative data

(87/100)

## Shopify Developer

Company: Example Company

---

**Location\:** Remote

বাংলাদেশ থেকে আবেদন: যাচাই করতে হবে

**Matched skills\:** Shopify, Liquid, JavaScript

Example skills only; actual skills will come from the user's profile and job description.

**Posted\:** Source-verified timestamp

**Salary\:** Not listed, if missing

**Why this matched\:** Target role and several relevant skills match. Verify location eligibility before applying.

উদাহরণের নিচের controls-এর আচরণ দেখানোর জন্য এগুলো demo label; এগুলো বাস্তব Telegram button নয়।

Apply

Save Job

Mark Applied

Skip

বাস্তব bot-এ Apply সরাসরি job-এর URL খুলবে; Save, Mark Applied ও Skip callback-এর মাধ্যমে database update করবে।

Telegram Bot API দিয়ে message এবং inline keyboard পাঠানো যায়। ব্যক্তিগত chat-এ প্রতি সেকেন্ডে একটির বেশি message না পাঠানোর পরামর্শ Telegram-এর official FAQ-তে রয়েছে, তাই একাধিক job এলে queue থেকে ধীরে ধীরে পাঠাবে। \[[Bots FAQ](https://core.telegram.org/bots/faq?utm_source=chatgpt.com)\]

আরও তিনটি Telegram command রাখা যায়\:

`/digest` - সর্বশেষ run-এর summary
`/stats` - কতটি job পাওয়া গেছে, কতটি save/apply করা হয়েছে
`/settings` - minimum score, role keywords ও notification preferences

## ৬\. সম্পূর্ণ cloud deployment-এর ধাপ

এখন বাস্তবে কীভাবে বানাবে, সেটি দেখো।

### ধাপ ১ - Telegram bot তৈরি

1. Telegram-এ `@BotFather` খুঁজে `/newbot` চালাও।
2. Bot-এর নাম ও username তৈরি করো।
3. Bot token নাও এবং নিজের কাছে নিরাপদে রাখো।
4. তৈরি করা bot-এ `/start` পাঠাও।
5. `getUpdates` API দিয়ে নিজের chat ID বের করো।

Bot token password-এর মতো গোপন রাখবে। Token-সহ API URL, screenshot বা log GitHub-এ প্রকাশ করবে না।

Official reference: [core.telegram.org](https://core.telegram.org/bots/api?utm_source=chatgpt.com)

### ধাপ ২ - Cloudflare Worker এবং D1 তৈরি

একটি local project তৈরি করো\:

```bash
npm create cloudflare@latest job-radar
cd job-radar
```

একটি Worker project নির্বাচন করে TypeScript দিয়ে শুরু করো।

D1 database তৈরি করো\:

```bash
npx wrangler d1 create job-radar
```

এরপর Worker-এর configuration-এ D1 binding এবং database ID যুক্ত করতে হবে। Schema-টি `schema.sql` ফাইলে রাখবে, তারপর\:

```bash
npx wrangler d1 execute job-radar --remote --file=./schema.sql
```

এই database-এ ন্যূনতম চারটি logical table রাখবে\:

| Table | কাজ |
|--------|--------|
| `jobs` | Normalized job data এবং match score |
| `job_sources` | একই job-এর source ID ও source URL |
| `applications` | Saved, applied, interview ইত্যাদি status |
| `runs` | Last successful run, errors এবং source health |

`jobs`\-এর canonical fingerprint-এ unique constraint রাখবে, যাতে duplicate notification না যায়।

### ধাপ ৩ - secrets configure করো

```bash
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler secret put WEBHOOK_SECRET
```

`WEBHOOK_SECRET` হবে Telegram button callback বা LinkedIn-email bridge-এর endpoint সুরক্ষিত রাখার জন্য ব্যবহৃত secret। সব endpoint-এ authentication ও input validation রাখবে।

তারপর\:

```bash
npx wrangler deploy
```

এই পর্যায়ে schedule, Telegram message এবং database connection আলাদা করে test করবে।

### ধাপ ৪ - Source adapters তৈরি

প্রতিটি source-এর জন্য আলাদা module রাখো, যেমন\:

```text
src/
  index.ts
  scheduler.ts
  sources/
    himalayas.ts
    remoteok.ts
    linkedin-email.ts
    company-careers.ts
  pipeline/
    normalize.ts
    eligibility.ts
    deduplicate.ts
    enrich.ts
    score.ts
    scam-flags.ts
  notifications/
    telegram.ts
  storage/
    jobs.ts
    applications.ts
    runs.ts
  config/
    profile.ts
```

এভাবে একটি source বদলে গেলেও পুরো system নতুন করে লিখতে হবে না।

Himalayas এবং RemoteOK দিয়ে শুরু করো। LinkedIn-এর জন্য Gmail email bridge যুক্ত করো, তারপর তোমার target company-গুলোর Greenhouse ও Lever board যোগ করো।

### ধাপ ৫ - LinkedIn email bridge

Gmail-এ একটি dedicated label তৈরি করো, যেমন `LinkedIn-Job-Alerts`। LinkedIn-এর official job alerts ওই Gmail account-এ গ্রহণ করো।

Google Apps Script-এর time-driven trigger দিয়ে নির্দিষ্ট সময় পরপর নতুন alert email পরীক্ষা করা যাবে। Script থেকে শুধু প্রয়োজনীয় job তথ্য ও original URL বের করে একটি authenticated HTTPS request দিয়ে Worker-এ পাঠাবে।

এখানে গুরুত্বপূর্ণ safeguards\:

- Gmail message ID database-এ সংরক্ষণ করবে।
- একই email পুনরায় process করবে না।
- Email body-র সব content-কে বিশ্বাসযোগ্য ধরে নেবে না।
- শুধু job title, company, relevant metadata এবং original job URL নেবে।
- কোনো LinkedIn login cookie, password বা browser session scrape করবে না।

Google ও LinkedIn-এর free services ব্যবহার করার সময় তাদের বর্তমান quota এবং terms মেনে চলতে হবে।

## ৭\. ভুল কমাতে যেসব safeguards আবশ্যক

বাস্তবে ১০০% error-free automation প্রতিশ্রুতি দেওয়া যায় না। Job source-এর schema বদলাতে পারে, API বন্ধ হতে পারে, expired job থেকে যেতে পারে কিংবা notification সাময়িকভাবে ব্যর্থ হতে পারে। সিস্টেমকে reliable করতে এসবের জন্য পরিকল্পনা রাখতে হবে।

| সম্ভাব্য সমস্যা | সমাধান |
|--------|--------|
| API timeout বা rate limit | Timeout, retry, exponential backoff ও `Retry-After` |
| একই job বারবার পাওয়া | Database uniqueness এবং canonical URL |
| Telegram message ব্যর্থ | Failed message queue; সফল response-এর পর notification status update |
| Source হঠাৎ কাজ না করা | Per-source health status ও failure alert |
| এক run দুবার শুরু হওয়া | Database-এ run lock |
| Location বা salary অজানা | `Unknown` দেখানো; তথ্য বানিয়ে না লেখা |
| Job link বন্ধ | Link verification flag এবং last-checked timestamp |
| Bot token প্রকাশ | Secrets manager, restricted access ও token rotation |
| অনেক job একসঙ্গে এলে | Score অনুযায়ী sorting ও rate-limited queue |

প্রতিটি run-এর পর অন্তত এই তথ্য database-এ লিখবে: কোন source সফল হয়েছে, কয়টি job পাওয়া গেছে, কয়টি duplicate হয়েছে, কতগুলো match করেছে এবং কতটি Telegram-এ পাঠানো হয়েছে। এতে system নিজেই health report দিতে পারবে।

## ৮\. বিনামূল্যে থাকা নিশ্চিত করার পরিকল্পনা

তোমার requirement অনুযায়ী এই system-এ নিচের paid service-গুলো প্রয়োজন নেই।

| Service | ব্যবহারের পরিকল্পনা |
|--------|--------|
| Cloudflare Workers | Free plan-এর মধ্যে scheduled execution |
| Cloudflare D1 | Free database allowance-এর মধ্যে storage |
| Telegram Bot API | Personal job notifications |
| Himalayas API | Public endpoint বা optional free API key |
| RemoteOK API/RSS | Free public feed |
| LinkedIn Job Alerts | Free official email alerts |
| Google Apps Script | Free quota-এর মধ্যে email bridge |
| Job scoring | নিজের TypeScript rules; paid LLM নয় |

**একটি সতর্কতা\:** Free quota মানে unlimited বা চিরকাল একই শর্ত থাকবে-এমন নয়। Cloudflare-এর free allowance এবং D1 সীমা ব্যবহার সীমিত রাখার জন্য নির্ধারিত। Free plan-এ থাকো, paid add-on চালু কোরো না, billing ও usage limits নিয়মিত দেখো। \[[Pricing](https://developers.cloudflare.com/workers/platform/pricing/?utm_source=chatgpt.com); [Pricing](https://developers.cloudflare.com/d1/platform/pricing/?ref=iwantaito&utm_source=chatgpt.com)\]

GitHub Actions-ও একটি বিকল্প, বিশেষ করে Python দিয়ে দ্রুত prototype করার জন্য। তবে scheduled workflows load-এর সময় delayed হতে পারে, আর public repository-তে ৬০ দিন activity না থাকলে schedule বন্ধ হয়ে যেতে পারে। তাই এই design-এ মূল production scheduler হিসেবে Cloudflare পছন্দ করছি। \[[Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows?ref=airplane&utm_source=chatgpt.com); [Troubleshooting workflows](https://docs.github.com/en/actions/how-tos/troubleshoot-workflows?utm_source=chatgpt.com); [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions?utm_source=chatgpt.com)\]

## ৯\. দ্রুত application করার জন্য শেষ পর্যন্ত কীভাবে ব্যবহার করবে?

তোমার সিস্টেমের উদ্দেশ্য শুধু অনেক চাকরির link পাঠানো নয়। এমন চাকরি সামনে আনা, যেগুলোতে তোমার সময় দেওয়া উচিত।

আমার পরামর্শ\:

**প্রথম পর্যায় - Job discovery\:** Himalayas ও RemoteOK থেকে data সংগ্রহ, deduplication এবং Telegram notification চালু করো।

**দ্বিতীয় পর্যায় - Enrichment\:** Match score, বাংলাদেশ থেকে eligibility, skill match, freshness, salary এবং risk flags যোগ করো।

**তৃতীয় পর্যায় - Application workflow\:** Saved/Applied/Interview tracking, তোমার résumé অনুযায়ী copy-ready cover letter এবং role-specific application checklist যুক্ত করো। চূড়ান্ত application জমা দেওয়ার আগে নিজে পর্যালোচনা করবে; mass auto-apply দিয়ে ভুল তথ্য বা অনুপযুক্ত résumé পাঠানো উচিত নয়।

**চতুর্থ পর্যায় - Source expansion\:** LinkedIn email integration এবং নির্বাচিত কোম্পানির official career API যুক্ত করো।

এভাবে তোমার হাতে থাকবে একটি single Telegram inbox, যেখানে নতুন চাকরি একটার পর একটা আসবে, আগের notification পুনরাবৃত্তি হবে না এবং প্রতিটি job নিয়ে পরবর্তী পদক্ষেপও ট্র্যাক করা যাবে।

---

## এখন তোমার system-এর matching profile ঠিক করা দরকার

এখানে একটি গুরুত্বপূর্ণ সিদ্ধান্ত বাকি আছে: system-টি তোমার জন্য সঠিক job খুঁজবে কীভাবে? Job title ও skills ঠিক না হলে ভালো automation-ও irrelevant job পাঠাবে।

## Job Radar profile

এগুলো starter values; তোমার বাস্তব দক্ষতা ও job target অনুযায়ী বদলে নিও।

Target job titles

[Textarea placeholder: Target roles] (Current value unavailable.)

Experience level

Entry-level

Junior / Mid-level

Mid-level / Senior

Any level matching my profile

Location preference

Worldwide remote, Bangladesh eligible

Remote roles explicitly open to Bangladesh

Remote plus relocation opportunities

Employment type

Full-time + Contract

Full-time only

Full-time + Contract + Part-time

Core skills (comma-separated)

[Textarea placeholder: Your strongest technologies] (Current value unavailable.)

Minimum alert score

## /100

> **Slider**
>
> Current value unavailable.
>
> **Range:** 40 to 95
>
> **Step:** 5
>
> **Scale labels:** 40 - 40 · 70 - 70 · 95 - 95

[এই profile দিয়ে implementation তৈরি করো]

এই profile ঠিক হলে পরবর্তী কাজ হবে শুধু পরিকল্পনা লেখা নয়-Worker, database schema, source adapters, Telegram bot ও deployment configuration-সহ প্রকৃত starter code তৈরি করা, যাতে তুমি cloud-এ deploy করে ধাপে ধাপে পরীক্ষা করতে পারো।

## Prompt:
10/19/2026, 7:48:56 PM

তুমি তোমার তুমি তোমার জব রিডার যে প্রোফাইলটা আছে সেটাকে একটু চেঞ্জ করো । সেটাকে চেঞ্জ করে তুমি এটার ভিতরে Shopify app developer, Shopify theme developer, front-end developer, e-commerce developer, তারপরে worldwide remote job, Bangladesh eligible remote roles, especially open to Bangladesh or any others also, remote plus relocation, every single thing should included, and also most importantly WordPress developer, most importantly Laravel developer, and also any automations, go high level, make.com, Zapier, and others automation services, , and this type of every web solutions and everything, this type of related all the job applications I need. So update this properly, perfectly, and complete the plan and give me everything.@Thinking

## Response:
10/19/2026, 10:57:21 PM · gpt-6

> **Remembering**
>
>
> **Reviewed your job-search profile, resume details, target roles, and preferences**
>
> 
>
> Worked for 36s

# Job Radar 2.0 - তোমার জন্য সম্পূর্ণ Job Automation System

তোমার আগের profile-টা এবার আরও বিস্তৃতভাবে সাজাতে হবে। আমরা শুধু Shopify Developer-এর চাকরি খুঁজব না; বরং তোমার মূল web development skills, e-commerce development, CMS, backend development এবং workflow automation-সব সম্পর্কিত চাকরিকে একই system-এর মধ্যে আনব।

আমার কৌশলগত পরামর্শ হলো, **সব চাকরি খুঁজবে, কিন্তু সব চাকরিকে একই priority দেবে না।** Shopify, WordPress, Laravel ও automation-এর মতো আলাদা ক্ষেত্রের জন্য আলাদা keyword, match score এবং application strategy থাকবে। এতে বেশি job পাওয়ার পাশাপাশি অপ্রাসঙ্গিক notification কমানো যাবে।

তোমার আগের job-search context অনুযায়ী Shopify apps ও Shopify API-এর অভিজ্ঞতাও relevant; তাই Shopify App Developer-কে আলাদা category হিসেবে রাখছি। তবে কোনো চাকরির জন্য তোমার অপ্রমাণিত skill বা experience স্বয়ংক্রিয়ভাবে দাবি করা হবে না।

## ১\. Updated Job Radar profile

# Job Radar 2.0

Multi-source · Multi-role · Worldwide search

---

**Worldwide remote**

Worldwide opportunities, Bangladesh-eligible roles, globally distributed teams এবং remote-first companies।

**Remote + relocation**

Remote jobs, international relocation opportunities এবং sponsorship-সমর্থিত roles-আলাদা eligibility labels-সহ।

**Development + automation**

Shopify, WordPress, Laravel, frontend, e-commerce, API integration, workflow automation এবং related web solutions।

**Free cloud architecture**

Cloudflare Workers + D1 + Telegram Bot; paid AI API ছাড়াই rules-based matching ও job enrichment।

## ২\. সব job category - কোনো গুরুত্বপূর্ণ ক্ষেত্র বাদ না দিয়ে

নিচের category-গুলো তোমার Job Radar-এর search configuration-এ থাকবে। প্রতিটি category-এর জন্য একাধিক synonym ও related job title ব্যবহার করা হবে।

[![Image](https://images.openai.com/static-rsc-4/OXeSHjS7jCHTB3dQYRMKPMAgRNkapMs7AYI__aGaeWDYXIaiam_Gmeq0gAs9jT4VbhHz_1J5TwWiRXODUkaE8S6ELyDY4Fd9nEMpEDABWCm4VY_Hr42PyvIdAoCcTxNRTTyjWLfJySllALB94gzh3tMfHfyRvwcCAoLjT9VP7FQogLrtUK7kg_zfeNDHaBol?purpose=fullsize)](https://shopify.dev/docs/apps/build/dev-dashboard)

**A. Shopify Development - Priority 1**

- Shopify App Developer
- Shopify App Engineer
- Shopify Theme Developer
- Shopify Developer
- Shopify Plus Developer
- Shopify Headless Commerce Developer
- Shopify Hydrogen / Storefront API Developer
- Shopify API Integration Developer
- Shopify Customization Developer
- Shopify E-commerce Engineer

---

[![WordPress essentials: Get started creating, managing, and optimizing your site](https://images.openai.com/static-rsc-4/QFYfXDFcnB-rJAuqEddRz0_tIN29nKKNSkzFAAm010gs9vjZcHurO3q4houLeAFR9vQjcoNda_tyn0LAY9cVuDRE5phxgzsmEVV22GdkSm37z0kLp5XPVilj_-3RU9X83XbPCZyc4UnQhfnEkwyX5ZTq9GDi3QUFRGECelAqQNS3pUgLh1Nmwu8-oZIahHc1?purpose=fullsize)](https://blog.hubspot.com/marketing/wordpress-website)

**B. WordPress Development - Priority 1**

- WordPress Developer
- WordPress Theme Developer
- WordPress Plugin Developer
- WooCommerce Developer
- WordPress Backend Developer
- WordPress Full-Stack Developer
- Gutenberg / Block Developer
- Elementor Developer
- WordPress API / Headless WordPress Developer
- WordPress Performance &amp; Integration Developer

---

[![A professional laravel based PHP Custom Website or Portal | Upwork](https://images.openai.com/static-rsc-4/9CmX0jUHLfmoMcrY6FaHH1sDO-p5-fsM7KWzf7GMwsW1WSUiyF41LKaLAqcdHgAlmTexhyf8nHX7axDMJvdicxY1XwQJ9mykEhWf76z9G0S2b9xElMb-Q-1qYJ_V8dqnJ7_zuJG-CYIwxk9mRqk3ZJ_U4vdZsPtNJ_S-Ttcui1nlelFFXsB8tBPQx8BA8j4S?purpose=fullsize)](https://www.upwork.com/services/product/development-it-a-professional-laravel-based-php-custom-website-or-portal-1316850123171627008)

**C. Laravel &amp; PHP Development - Priority 1**

- Laravel Developer
- PHP Developer
- Laravel Backend Developer
- Laravel Full-Stack Developer
- API Developer
- SaaS Application Developer
- Laravel + Vue / React Developer
- PHP Web Application Developer
- Database-driven Application Developer
- Backend Integration Engineer

---

[![OpenAI](https://images.openai.com/static-rsc-4/qq9OBcSbaBtiSqgvTCodCx31455UcmTm9I5GtKxXexQn5opJh5oxbE-FQvnnFRlVLRcknk-R7UWC7awfydfjaGHkTGcOdYeNX9Cu81GyvhCqmwWWH1tTAbuS8FzUnf1qg3U_35mBqzfoxCPahritJbMK3njhq7MIsyj-R-EofBSB9iZkZ8LmDwdBtFBtnWjK?purpose=fullsize)](https://openai.com/es-419/)

**D. Frontend &amp; Full-Stack Development - Priority 2**

- Frontend Developer
- React Developer
- JavaScript / TypeScript Developer
- Next.js Developer
- Vue.js Developer
- Web Application Developer
- Full-Stack Developer
- UI Engineer
- API Integration Developer
- Web Platform Engineer

---

[![Top 6 platforms for building business automation](https://images.openai.com/static-rsc-4/QzUym2XOx-qWgKGE8aX7ReybHNxbrGcFTqe0iAF1lPkAeiTbEfVlqZ0fY9uq2bvayzHbjGEYeqKgM7YHACaAEL1RUcCuFMfn1SmxfuumrMpNkUWs9QE6Yc53oT4vn61MkaTt2SqeMLvAG1fC_IXoneynd5h8Ho30fgfRWBUJdX-9JyZ7BhHaTDmyZD7VmHDh?purpose=fullsize)](https://blog.boldtech.dev/top-six-automation-platforms/)

**E. Automation &amp; Integration - Priority 1**

- Workflow Automation Developer
- Make.com Automation Specialist
- Zapier Developer
- GoHighLevel / GHL Developer
- n8n Automation Developer
- Business Process Automation Specialist
- CRM Automation Specialist
- API &amp; Webhook Integration Developer
- No-Code / Low-Code Developer
- Marketing Automation Specialist
- RevOps Automation Specialist
- AI Workflow Automation Developer

---

[![Redora Tech | Premium Software Company & Digital Solutions](https://images.openai.com/static-rsc-4/CxeqNEL7RsRQNnB9Geku82OVAjWSm1MNWNPNduOGALXIx3YRPRT0koyz5bB6lB1uZ7zeXMGiqFQ2ePzI-RZPw9FRBdGtBsv1Hmo8mM4HGdZZ051x0wBgbHlIFY227NCEnHiWP1MWeSv3APv4Kuzs0bwzT4tnFFql3A5rGhFk-dx8UAZW95bD3DKuwDcLYxiH?purpose=fullsize)](https://www.redoratech.online/)

**F. E-commerce &amp; Web Solutions - Priority 2**

- E-commerce Developer
- WooCommerce / Shopify Integration Developer
- Headless Commerce Developer
- Storefront Developer
- Payment Gateway Integration Developer
- Subscription &amp; Checkout Developer
- CMS Developer
- Web Solutions Engineer
- Technical Consultant
- Implementation Specialist
- Web Developer
- SaaS Integration Specialist

এ ছাড়াও adjacent roles-এর জন্য secondary keyword group থাকবে: API integrations, webhooks, CRM, SaaS implementation, CMS, payment integrations, website maintenance, technical support engineering, customer implementation এবং e-commerce solutions।

তবে একটি গুরুত্বপূর্ণ সীমা থাকবে: কোনো job title-এ শুধু “Developer” বা “Automation” শব্দ আছে বলে সেটিকে ভালো match ধরা হবে না। Job description-এ তোমার relevant skill, কাজের ধরন ও eligibility মিলতে হবে।

## ৩\. Worldwide job eligibility - আলাদা করে যাচাই

একটি remote job মানেই বাংলাদেশ থেকে আবেদন করা যাবে না। তাই প্রতিটি job-এর জন্য নিচের classification ব্যবহার করব।

| Eligibility label | অর্থ |
|--------|--------|
| `BD_CONFIRMED` | বাংলাদেশ থেকে কাজ করার অনুমতি স্পষ্টভাবে উল্লেখ আছে |
| `WORLDWIDE_REMOTE` | Worldwide/global remote বলা আছে; শর্তগুলো যাচাই করতে হবে |
| `REGION_RESTRICTED` | নির্দিষ্ট দেশ বা অঞ্চলের প্রার্থী দরকার |
| `RELOCATION` | অন্য দেশে স্থানান্তরের সুযোগ আছে |
| `SPONSORSHIP` | Visa sponsorship-এর প্রমাণ পাওয়া গেছে |
| `ELIGIBILITY_UNKNOWN` | নির্ভরযোগ্য তথ্য পাওয়া যায়নি |

সিস্টেমের নিয়ম হবে\:

- বাংলাদেশে বসে করা যায় এমন job সর্বোচ্চ priority পাবে।
- Worldwide remote লেখা থাকলেও employer-এর hiring-country restrictions যাচাই করা হবে।
- Relocation বা sponsorship-এর সুযোগ থাকলে সেটি আলাদা notification label পাবে।
- US-only, EU-only বা নির্দিষ্ট timezone-এ সীমাবদ্ধ job ভুল করে Bangladesh-eligible হিসেবে দেখানো হবে না।
- কোনো job-এ country restriction পাওয়া না গেলে সেটিকে স্বয়ংক্রিয়ভাবে eligible বলা হবে না।

এতে irrelevant application কমবে এবং তোমার সময় বাঁচবে।

## ৪\. সম্পূর্ণ automation architecture

**Job discovery**

Himalayas · RemoteOK · Greenhouse · Lever · LinkedIn email alerts · Other approved sources

**Source adapters**

Fetch · Parse · Normalize · Validate

**Job intelligence engine**

Deduplication · Skill extraction · Eligibility · Enrichment · Match scoring · Risk flags

**Cloudflare D1**

Jobs · Sources · Runs · Saved jobs · Applications · Delivery queue

**Telegram Job Radar**

Individual job alerts · Apply links · Save · Skip · Mark Applied · Daily digest

### নির্দিষ্ট প্রযুক্তি

| Component | Technology | উদ্দেশ্য |
|--------|--------|--------|
| Runtime | Cloudflare Workers + TypeScript | Serverless execution |
| Scheduler | Cron Triggers | প্রতি ঘণ্টায় পরীক্ষা; প্রায় পাঁচ ঘণ্টা পরপর fetch |
| Database | Cloudflare D1 + SQL | Job ও application history |
| HTTP fetching | Native `fetch()` | Public API এবং approved endpoints |
| Validation | Zod অথবা lightweight TypeScript validation | Schema ও input validation |
| Deduplication | Canonical URL + normalized fingerprint | Duplicate control |
| Scoring | Rule-based engine | Match score ও কারণ |
| Notifications | Telegram Bot API | Job alerts ও inline actions |
| LinkedIn integration | Gmail + Google Apps Script | Official alert email processing |
| Tests | Vitest | Unit tests ও pipeline validation |

প্রথম সংস্করণে paid LLM, paid scraping service, paid database বা paid workflow platform প্রয়োজন নেই।

### Schedule-এর নিয়ম

Cron Trigger প্রতি ঘণ্টায় চালানো হবে। Worker database-এর `last_successful_run_at` পরীক্ষা করবে। পাঁচ ঘণ্টা পার হলে fetch শুরু করবে; না হলে কোনো source fetch না করেই শেষ হবে।

আরও ভালো reliability-এর জন্য\:

- Run lock থাকবে, যাতে দুটি execution একই সময়ে processing না করে।
- প্রতি source-এর জন্য আলাদা timeout ও retry policy থাকবে।
- Job save করার পর notification queue তৈরি হবে।
- Telegram API সফলভাবে message গ্রহণ করলে delivery status update হবে।
- Failed delivery পরবর্তী run-এ retry হবে, কিন্তু একই job-এর duplicate message তৈরি হতে দেওয়া হবে না।

## ৫\. তোমার profile-এর configuration file

এই configuration-টি হবে system-এর কেন্দ্রীয় settings file। পরে নতুন job category যোগ করতে পুরো application code বদলাতে হবে না।

নিচের উদাহরণটি `src/config/profile.ts` ফাইলের starter configuration।

```typescript

export const jobProfile = {
  profileName: "Job Radar 2.0",

  candidate: {
    country: "Bangladesh",
    workPreferences: [
      "worldwide-remote",
      "remote-open-to-bangladesh",
      "remote-with-relocation",
      "onsite-with-relocation"
    ],
    relocation: true,
    visaSponsorship: true
  },

  categories: [
    {
      name: "Shopify Development",
      priority: 1,
      keywords: [
        "Shopify Developer",
        "Shopify App Developer",
        "Shopify App Engineer",
        "Shopify Theme Developer",
        "Shopify Plus Developer",
        "Shopify API",
        "Shopify Hydrogen",
        "Shopify Storefront API",
        "Shopify Liquid",
        "Headless Commerce"
      ]
    },
    {
      name: "WordPress Development",
      priority: 1,
      keywords: [
        "WordPress Developer",
        "WordPress Plugin Developer",
        "WordPress Theme Developer",
        "WooCommerce Developer",
        "Gutenberg Developer",
        "Elementor Developer",
        "Headless WordPress",
        "WordPress API"
      ]
    },
    {
      name: "Laravel and PHP",
      priority: 1,
      keywords: [
        "Laravel Developer",
        "PHP Developer",
        "Laravel Backend Developer",
        "Laravel Full Stack Developer",
        "PHP Web Developer",
        "Laravel API Developer",
        "SaaS Developer"
      ]
    },
    {
      name: "Workflow Automation",
      priority: 1,
      keywords: [
        "Make.com",
        "Zapier",
        "GoHighLevel",
        "GHL Developer",
        "n8n",
        "Workflow Automation",
        "Business Process Automation",
        "CRM Automation",
        "API Integration",
        "Webhook Integration",
        "Marketing Automation",
        "AI Automation"
      ]
    },
    {
      name: "Frontend and Full Stack",
      priority: 2,
      keywords: [
        "Frontend Developer",
        "React Developer",
        "JavaScript Developer",
        "TypeScript Developer",
        "Next.js Developer",
        "Vue.js Developer",
        "Full Stack Developer",
        "Web Application Developer"
      ]
    },
    {
      name: "E-commerce and Web Solutions",
      priority: 2,
      keywords: [
        "E-commerce Developer",
        "Web Developer",
        "CMS Developer",
        "Web Solutions Engineer",
        "SaaS Integration Specialist",
        "Payment Integration",
        "Technical Implementation Specialist",
        "Storefront Developer"
      ]
    }
  ],

  scoring: {
    minimumAlertScore: 70,
    priorityAlertScore: 85,
    maxJobsPerRun: 40,
    deduplicate: true,
    requireApplyUrl: true
  },

  sources: {
    himalayas: true,
    remoteok: true,
    linkedinEmailBridge: true,
    greenhouse: true,
    lever: true
  },

  notifications: {
    oneJobPerMessage: true,
    sendOnlyNewJobs: true,
    includeMatchReasons: true,
    includeEligibility: true,
    includeSalaryWhenAvailable: true,
    includeDirectApplyLink: true,
    includeSourceLinks: true
  }
} as const;
```

এখানে `maxJobsPerRun: 40` একটি configurable safety limit, কোনো source থেকে ৪০টি job পাওয়ার নিশ্চয়তা নয়। একইভাবে, score ৮৫ বা তার বেশি হলে job আগে দেখানো হবে; score কোনো চাকরি পাওয়ার সম্ভাবনা বা interview পাওয়ার নিশ্চয়তা নয়।

আরও গুরুত্বপূর্ণ, `sources`\-এ `true` থাকা মানে adapter implement ও test করার পরেই source চালু হবে। শুধু configuration-এ নাম যোগ করলেই LinkedIn বা অন্য সাইট থেকে data আসবে না।

## ৬\. Job enrichment-এর পূর্ণ workflow

প্রতিটি source থেকে job পাওয়ার পর নিচের pipeline অনুসরণ করবে।

1. **Normalize\:** title, company, description, location, timestamps এবং application URL একটি standard schema-তে রূপান্তর করবে।
2. **Deduplicate\:** canonical URL, source job ID এবং normalized company-title fingerprint মিলিয়ে duplicate শনাক্ত করবে। একই job-এর একাধিক source reference রাখা হবে।
3. **Extract skills\:** job description থেকে Shopify, WordPress, Laravel, PHP, JavaScript, Make.com, Zapier, GoHighLevel এবং অন্যান্য technology শনাক্ত করবে।
4. **Check eligibility\:** Bangladesh, worldwide remote, timezone, country restrictions, relocation ও sponsorship-সংক্রান্ত তথ্য খুঁজবে।
5. **Enrich company\:** company domain, original career page এবং প্রকাশিত তথ্য থেকে company details সংগ্রহ করবে। তথ্য যাচাই না হলে অনুমান করবে না।
6. **Score and classify\:** role match, skill match, eligibility, seniority, freshness এবং application link-এর ভিত্তিতে score নির্ধারণ করবে।
7. **Notify and track\:** নতুন job database-এ সংরক্ষণ করে Telegram queue-তে পাঠাবে এবং প্রতিটি delivery-এর status রাখবে।

### Recommended database structure

| Table | গুরুত্বপূর্ণ fields |
|--------|--------|
| `jobs` | `id`, `title`, `company`, `description`, `canonical_url`, `score`, `eligibility`, `posted_at`, `status` |
| `job_sources` | `job_id`, `source_name`, `source_job_id`, `source_url`, `first_seen_at` |
| `applications` | `job_id`, `application_status`, `applied_at`, `notes` |
| `runs` | `source_name`, `started_at`, `finished_at`, `success`, `error_message` |
| `delivery_queue` | `job_id`, `chat_id`, `attempts`, `next_attempt_at`, `delivered_at` |
| `profile_settings` | `category`, `keywords`, `priority`, `minimum_score`, `enabled` |

Database-এ একটি unique constraint এবং transactional upsert ব্যবহার করবে। এতে একই listing বারবার আসলেও duplicate row বা duplicate notification তৈরি হওয়ার ঝুঁকি কমবে।

## ৭\. Telegram-এর application workflow

তোমার Telegram bot শুধু notification পাঠাবে না; এটি হবে তোমার personal job dashboard।

## প্রস্তাবিত Telegram commands

প্রতিটি job message-এ থাকবে\:

- Job title ও company
- Match score এবং কেন match করেছে
- Detected skills
- Bangladesh eligibility status
- Salary ও posting date, যদি যাচাইযোগ্য তথ্য থাকে
- Original source ও direct application link
- `Apply`, `Save`, `Mark Applied`, `Skip` inline buttons

`Apply` button job-এর original application page খুলবে। অন্য buttons callback-এর মাধ্যমে database update করবে।

পরবর্তী পর্যায়ে résumé-ভিত্তিক cover letter draft তৈরি করা যাবে। কিন্তু résumé-এর বাইরে experience বা skill দাবি করা যাবে না, আর application submit করার আগে তুমি final review করবে।

## ৮\. LinkedIn এবং অন্যান্য source-এর বাস্তব সীমাবদ্ধতা

আমরা যত বেশি source যোগ করব, job coverage তত বাড়তে পারে। কিন্তু source-এর সংখ্যা বাড়ানোর চেয়ে stable data access বেশি গুরুত্বপূর্ণ।

| Source | Integration strategy |
|--------|--------|
| Himalayas | Public JSON API |
| RemoteOK | Public JSON/RSS |
| LinkedIn | Official job-alert emails → Gmail bridge |
| Greenhouse | Public job-board endpoints |
| Lever | Public postings endpoints |
| Other company careers | Official API/feed থাকলে adapter |
| অন্যান্য job boards | অনুমোদিত API, RSS বা email alerts উপলব্ধ হলে যুক্ত করা |

LinkedIn-এর জন্য authenticated scraping, login-cookie extraction বা browser automation-কে মূল system-এর অংশ করব না। কোনো source API বদলে গেলে সেটি fail করবে, কিন্তু অন্য sources চলতে থাকবে।

## ৯\. Testing ও deployment checklist

Production-এ চালু করার আগে এই test-গুলো পাস করানো দরকার।

## Pre-launch checklist

/

শুধু code deploy হলেই system production-ready হবে না। প্রতিটি source adapter, database migration, delivery retry এবং schedule বাস্তবে পরীক্ষা করতে হবে।

## ১০\. Implementation roadmap

### Phase 1

Foundation

**Core job pipeline**

Cloudflare Worker, D1 schema, Telegram bot, Himalayas এবং RemoteOK adapters, deduplication এবং scheduled execution।

---

### Phase 2

Intelligence

**Enrichment ও scoring**

Updated profile config, skill matching, Bangladesh eligibility, salary extraction, source health এবং risk flags।

---

### Phase 3

Coverage

**More sources**

LinkedIn email bridge, selected Greenhouse/Lever boards এবং অন্যান্য approved sources।

---

### Phase 4

Applications

**Application assistant**

Saved jobs, status tracking, résumé-aware cover-letter drafts, application checklist এবং weekly performance summary।

প্রথমে Phase 1 সম্পূর্ণ করে চালু করা সবচেয়ে ভালো। একসঙ্গে সব source, enrichment এবং application automation তৈরি করতে গেলে debugging কঠিন হবে।

---

## চূড়ান্ত সিদ্ধান্ত

তোমার updated Job Radar profile-এ Shopify App ও Theme Development, WordPress, Laravel, frontend/full-stack, e-commerce, Make.com, Zapier, GoHighLevel, n8n, API integrations এবং অন্যান্য web-solutions jobs অন্তর্ভুক্ত থাকবে। Worldwide remote, Bangladesh-eligible roles, remote-with-relocation এবং sponsorship opportunities-ও আলাদা করে filter হবে।

**Architecture নির্ধারিত, profile configuration-এর starter code প্রস্তুত, এবং implementation plan সাজানো।** তবে বাস্তব Worker deploy করা, Telegram bot তৈরি করা, database চালু করা এবং source adapters পরীক্ষা করা এখনো বাকি-এই উত্তর নিজে থেকে cloud system চালু করেনি।

তোমার জন্য সবচেয়ে কার্যকর পরবর্তী পদক্ষেপ হলো এই configuration-কে ব্যবহার করে একটি সম্পূর্ণ deployment-ready project তৈরি করা: সব source files, SQL schema, `wrangler.toml`, secrets setup, tests, Telegram handlers এবং README-সহ। সেটি তৈরি ও test করার পরই তোমার বাস্তব job feed চালু করার পর্যায়ে যাওয়া উচিত।

একটি শেষ কথা: এই automation তোমার job search দ্রুত ও সংগঠিত করবে, কিন্তু চাকরি পাওয়ার নিশ্চয়তা দেবে না। তাই system-টিকে এমনভাবে বানাতে হবে, যাতে এটি শুধু বেশি চাকরি না এনে **তোমার যোগ্যতার সঙ্গে মেলে এবং বাস্তবে আবেদন করা সম্ভব-এমন চাকরিগুলো আগে দেখায়।**



---
Powered by [ChatGPT Exporter](https://www.chatgptexporter.com)