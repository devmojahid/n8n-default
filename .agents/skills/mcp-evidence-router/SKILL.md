---
name: mcp-evidence-router
description: Routes tool use by evidence need. Enforces n8n-local runtime-first behavior, official docs for schemas, Context7 for library documentation, Tavily/web for current external research, and memory/lessons for verified continuity.
compatibility: opencode
metadata:
  layer: tools
  priority: mandatory
---

## Do not call every MCP blindly
Use the minimum authoritative tools needed for the task.

### n8n task
1. `n8n-local`: health, target identity, workflow/execution/schema/runtime truth.
2. `n8n-docs`: official n8n documentation for version-sensitive node/config behavior.
3. Relevant installed n8n skill(s).
4. `context7`: resolve/query third-party library or documentation when needed.
5. `tavily` / web search: current vendor docs, changelogs, GitHub/community failure modes when needed.
6. `memory-bank` / repository lessons: verified continuity and reusable incidents.
7. `sequential-thinking`: only for genuinely complex dependency planning; never as evidence.

### Non-n8n automation
Use the current system/vendor as runtime truth, then official vendor docs, then supporting research.

## Evidence labels
Always label important claims:
- RUNTIME
- OFFICIAL_DOC
- PROVIDER
- CUSTOMER
- OFFLINE_FIXTURE
- STATIC
- INFERENCE
- OWNER_DECISION

## Authority
Community/social results can reveal edge cases. They do not override official API/schema/runtime truth.
