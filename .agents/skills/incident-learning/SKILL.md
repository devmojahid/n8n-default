---
name: incident-learning
description: Converts verified automation incidents into reusable lessons and regression requirements so future agents and smaller models do not repeat the same failure.
compatibility: opencode
metadata:
  layer: memory
---

## After a verified incident
Capture:
- symptom;
- exact root cause;
- why previous tests missed it;
- fix principle;
- regression test added;
- scope/limitations;
- authoritative source used.

## Keep out
No secrets, customer raw messages, phone numbers, tokens, screenshots with PII, full workflow JSON, or speculative diagnosis.

## Promotion rule
Only promote a lesson to `tasks/lessons.md` after the root cause is verified by runtime/evidence, not merely suspected.
