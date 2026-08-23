# Pre-change rollback pointer — catalog count guard

- Workflow: `WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`
- Workflow ID: `2pCu0eK2LPUGQngX`
- Active version before change: `413af4eb-11bd-4dd2-a341-5369849595fd`
- n8n MCP backup version: `1012` (`versionNumber=6`)
- Scope: `🧾 Extract & Clean` only
- Reason: execution `7045478` had an authoritative catalog-count answer but was incorrectly escalated because no single `product_match` existed.
- Rollback: use n8n workflow-version rollback to backup version `1012`, then re-read and validate before promotion.
- No credentials, webhook, Meta configuration, Google Sheet, Data Table, or customer-state change is authorized by this patch.
