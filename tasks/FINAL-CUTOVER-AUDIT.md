# Final Golden Cutover Audit

Audit date: 2026-08-22 (Asia/Dhaka)  
Target: `https://vibeacademy.cloud`  
Change posture: read-only audit before any publication-state mutation

## Current

### Golden

- Workflow: `WA · Customer Automation Control Plane — v1.0.0 (CANDIDATE)`
- ID: `2pCu0eK2LPUGQngX`
- Draft: `e89e3de8-7830-41ff-a444-396da8295215`
- Status: inactive/unpublished
- Nodes: 98 total; 92 functional and 6 Sticky Notes
- Connections: 108 validator-recognized connections; 0 invalid
- Validation: 0 errors, 0 warnings; 277 expressions checked
- Production executions: 0
- Webhook: GET/POST `whatsapp-inbound`

### Old production

- Workflow: `WA-01 · WhatsApp Gateway + Brain — v1.1.0 (Phase 2)`
- ID: `xMlUjN9d6G1YGAuj`
- Published version: `f63d7e34-b1fc-4b4e-9cf6-d372ad044a9e`
- Status: active/published
- Webhook: GET/POST `whatsapp-inbound`
- Recent screenshot-correlated production executions: `7041110` through `7041267`

## Webhook owner

Current owner: `xMlUjN9d6G1YGAuj`.  
Golden publication fails because n8n permits only one published workflow for a literal webhook path and HTTP-method combination. The UI error is expected and does not indicate a corrupt Golden workflow.

## Dependencies

| Role | Workflow ID | Version | Current state | Validation |
|---|---|---|---|---|
| Golden sender | `V2mTqvY6wx57jKMg` | `9316351a-e4d4-45e3-a3bd-243499f5d8e0` | unpublished | 0 errors / 0 warnings |
| Golden error handler | `0Nzkbi3rTdU4Tr6W` | `09153e30-73fc-4e6f-8caf-a8858b084bad` | unpublished | 0 errors / 0 warnings |
| Async projection | `GUK5cNasnlD1OUpS` | `1ff4350a-a9c4-4745-a911-12032f368089` | published | previously validated |
| Config sync | `9nj2rDvOxQkRP0IO` | `7c69bebf-0748-4cd8-8529-122c3eba9c7e` | published | preserved |
| Maintenance | `SFTYrhPr2xQKvFuf` | `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` | published | preserved |

Credential references were inspected safely by type/name/ID in exports. No secret value was read or changed.

## Version coverage

The Golden workflow is an exact functional clone of the latest RF1 repaired text/control-plane draft, with documentation notes added. It incorporates the established Phase-2 gateway/brain behavior and the later Prompt-3/Prompt-4 text, handoff, ownership, trace/provider, and sender repairs represented by RF1/V2/WA-03.

Historical versions are preserved but are not all concatenated into one executable graph. The inactive Phase-3 media gateway and `SUB-2` media workflow are not active branches in Golden. Therefore this candidate can only be released honestly as the current supervised text/product/handoff control plane; it is not a full Phase-3 media release.

## Risks and gates

1. The acceptance preflight still requires an authorized window plus a fresh signed customer binding and distinct verified operator destination.
2. Publishing Golden requires a brief ordered webhook-owner handoff: publish children, unpublish old gateway, publish Golden, then immediate readback.
3. Past live handoff attempts exposed real state/propagation defects and were rolled back; structural validation alone is insufficient.
4. Golden has no production execution evidence yet.
5. The source-only `binaryMode: separate` setting did not persist into Golden; media is outside the approved Golden scope.
6. Old sender/error workflows must remain available for rollback until post-cutover evidence passes.

## Decision

`WEBHOOK_CONFLICT_CAUSE=CONFIRMED`  
`GOLDEN_STRUCTURAL_VALIDATION=PASS`  
`DEPENDENCY_VALIDATION=PASS`  
`LIVE_ACCEPTANCE=NOT_COMPLETE`  
`SAFE_TO_PUBLISH_WITHOUT_ACCEPTANCE_IDENTITY_WINDOW=NO`

