# OpenCode Automation Agent System

## Goal

Make weaker/free models reliable by reducing how much they must infer.

This architecture does **not** try to make a small model smarter through one giant prompt.
It gives the model:
- a stable repository control plane (`AGENTS.md`);
- narrow specialist agents;
- on-demand skills;
- deterministic tool/evidence routing;
- explicit completion gates;
- independent challenge/review;
- durable lessons.

## Key design choices

### 1. Keep `AGENTS.md` universal
Your existing `AGENTS.md` is already correctly moving toward a repository-wide n8n/automation control plane. Keep stable cross-project rules there.

### 2. Do not load all skills every turn
Always load:
- `automation-bootstrap`
- `mcp-evidence-router`

Then load only task-relevant skills. Loading everything wastes small-model context and increases instruction conflicts.

### 3. MCP-first does not mean MCP-all
For n8n:
- n8n-local = runtime truth
- n8n-docs = node/config documentation
- Context7 = supporting library docs
- Tavily/web = current external/vendor/community research
- memory/lessons = verified continuity
- sequential thinking = planning aid, never evidence

### 4. One writer
Subagents investigate in parallel; one lead agent owns mutations. This avoids racing edits and contradictory n8n writes.

### 5. Two-pass decisions
For important work:
- builder proposes/implements
- independent challenger tries to falsify it
- release guardian verifies evidence

### 6. Small-model structured outputs
Ask agents to return fixed schemas:
- FACT
- SOURCE
- EVIDENCE_LEVEL
- RISK
- RECOMMENDATION
- BLOCKER
This is more reliable than long narrative reports.

## Recommended invocation pattern

1. `@automation-orchestrator` with one bounded objective.
2. Orchestrator loads bootstrap/router.
3. Orchestrator asks:
   - repo-cartographer
   - runtime-truth-auditor
   - vendor-docs-researcher (when current docs needed)
4. Architect proposes minimal plan.
5. Implementation engineer writes.
6. Test/evidence engineer verifies.
7. Independent challenger attacks assumptions.
8. Release guardian decides whether acceptance criteria are met.
9. Lessons curator records only verified reusable lessons.

## Future automation domains

Do not make agent files WhatsApp-specific. Add domain **skills** instead:
- meta-messaging
- google-workspace-automation
- gohighlevel-automation
- crm-automation
- ecommerce-automation
- webhook-api-integration
- ai-rag-automation
- media-automation
- database-automation
- observability-automation

Agents remain stable; domain knowledge evolves as skills.

## Secret hygiene

Never hard-code MCP/API tokens in committed OpenCode config.
Use environment variables and rotate any token that has appeared in a file, screenshot, chat, or Git history.

## What not to do

- Do not spawn 8–10 agents for every trivial task.
- Do not force every MCP and every skill to run every turn.
- Do not use forum/social posts as schema truth.
- Do not let multiple agents edit the same workflow concurrently.
- Do not let tests and implementation share the exact same assumptions without adversarial fixtures.
- Do not turn `AGENTS.md` into a giant copy of every project document.
