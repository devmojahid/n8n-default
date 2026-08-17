# Agent System Rollout Checklist

- [ ] Rotate any MCP/API secret that was exposed in files/screenshots/chat.
- [ ] Move all MCP credentials to environment variables.
- [ ] Keep the existing repository `AGENTS.md`; merge only missing universal rules.
- [ ] Copy `.opencode/agents/*.md`.
- [ ] Copy `.agents/skills/*`.
- [ ] Merge `opencode.proposed.jsonc` carefully; do not overwrite working MCP definitions blindly.
- [ ] Run `scripts/validate-agent-system.py`.
- [ ] Start OpenCode and verify skills appear.
- [ ] Verify each agent is visible via @ mention.
- [ ] Smoke test read-only agents first.
- [ ] Verify `git push` is denied.
- [ ] Verify implementation agent asks before edit.
- [ ] Verify n8n runtime auditor can use n8n-local.
- [ ] Verify docs researcher can use n8n-docs/Context7/Tavily.
- [ ] Run one small workflow task using the full orchestrator pipeline.
- [ ] Record failures in existing `tasks/lessons.md`.
