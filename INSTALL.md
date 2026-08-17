# Installation

Copy this bundle into the repository root carefully.

Do NOT overwrite your existing `AGENTS.md`.

Recommended:
1. Review and copy `.opencode/agents/`.
2. Review and copy `.agents/skills/`.
3. Merge `opencode.proposed.jsonc` into the existing `opencode.json`.
4. Export secrets before launch:
   - `N8N_MCP_TOKEN`
   - `CONTEXT7_API_KEY`
   - `TAVILY_API_KEY`
5. Run:
   `python3 scripts/validate-agent-system.py`
6. Restart OpenCode.
7. Test `@repo-cartographer` first, then `@runtime-truth-auditor`, then `@automation-orchestrator`.
