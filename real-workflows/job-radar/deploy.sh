#!/usr/bin/env bash
# Push dist/job-radar.workflow.json to the existing (inactive) Job Radar workflow.
# Reads the n8n API key from ~/.local/share/n8n-mcp/.env (never stored in the repo).
set -euo pipefail
cd "$(dirname "$0")"
WF_ID="${WF_ID:-B0KwlsFlKsvXahhw}"
set -a; . ~/.local/share/n8n-mcp/.env; set +a
jq --arg id "$WF_ID" '{name, nodes, connections, settings: (.settings + {errorWorkflow: $id})}' dist/job-radar.workflow.json > dist/put.json
curl -sf -X PUT "$N8N_API_URL/api/v1/workflows/$WF_ID" -H "X-N8N-API-KEY: $N8N_API_KEY" -H 'Content-Type: application/json' --data @dist/put.json \
  | jq -c '{id, name, active, nodes: (.nodes|length), errorWorkflow: .settings.errorWorkflow}'
# n8n 2.x: a PUT only updates the draft. Re-publish when the workflow is active so the new version actually runs.
if [ "$(curl -s "$N8N_API_URL/api/v1/workflows/$WF_ID" -H "X-N8N-API-KEY: $N8N_API_KEY" | jq -r .active)" = "true" ] || [ "${PUBLISH:-0}" = "1" ]; then
  curl -sf -X POST "$N8N_API_URL/api/v1/workflows/$WF_ID/activate" -H "X-N8N-API-KEY: $N8N_API_KEY" | jq -c '{published: .active, activeVersionId}'
fi
