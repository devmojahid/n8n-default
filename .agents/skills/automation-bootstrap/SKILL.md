---
name: automation-bootstrap
description: Mandatory startup protocol for any repository automation task. Establishes source-of-truth, current task scope, Git state, relevant lessons, and no-guess rules before analysis or changes.
compatibility: opencode
metadata:
  audience: automation-agents
  layer: bootstrap
---

## Use this first
Use at the start of every implementation, audit, incident, release, or architecture task in this repository.

## Protocol
1. Read repository `AGENTS.md`.
2. Identify the current task/continuity file; do not assume the newest historical prompt is current.
3. Read only relevant `tasks/lessons.md` / incident lessons.
4. Inspect Git status and preserve unrelated work.
5. Identify the exact project/workflow/package in scope.
6. State the current objective in one sentence.
7. State the evidence needed to call it complete.
8. Never invent schema, IDs, versions, node behavior, API fields, or tool capabilities.
9. Use progressive disclosure: do not load the whole repository into context.
10. If current runtime truth conflicts with docs/history, flag the conflict and follow the authoritative source.

## Universal future-automation rule
This repository is a general automation control plane, not a WhatsApp-only repo. Apply these rules to WhatsApp, Messenger, Facebook, CRM, GoHighLevel, Google, SaaS, custom API, RAG, and future automation packages.
