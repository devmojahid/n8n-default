# P0-04 — Customer-specific owner pause/resume decision

Status: `BLOCKED_OWNER`

Evidence classification: `STATIC_PRESENT`

Captured: 2026-08-13

## Current live/candidate evidence

The approved local `n8n-local` MCP reported:

- active production WA-01: `xMlUjN9d6G1YGAuj`;
- inactive handoff candidate: `RF1x7PyBvOOYTB6Z`;
- `wa_state`: `xu57AN4YfBMPqKLo` with `wa_id`, `ai_enabled`, `paused_until`,
  and `pause_reason` fields;
- `wa_handoffs`: `9XlNfTMvs52yHWPc` with event/handoff metadata, but no verified
  transactional ownership lock.

Both active and inactive WA-01 paths parse `smb_message_echoes`, then route
the owner-echo branch to `🛑 Owner Echo (Phase 4)`, which is currently a
`noOp`. The candidate is inactive and has not been approved for activation.

The current manual admin path supports:

```text
#pause <number> [minutes]
#resume <number>
```

It writes `paused_until` and `pause_reason: admin` to `wa_state`. The current
AI handoff branch writes `pause_reason: handoff`; it does not create a closed
human-owned state or atomically veto an already queued outbound send.

The current gatekeeper contains pause checks, but the behavior is distributed
across booleans/columns and is not an accepted state machine. Account mode,
subscribed webhook fields, and reliable owner-echo availability were not
proven by the current live evidence. They must not be assumed from a node name
or historical plan.

## Safe work completed

The repository-only contract harness is:

```text
node real-workflows/whatsapp-ai-agent/scripts/test-prompt1-owner-state-machine.mjs
```

It passes seven synthetic checks covering customer isolation, owner activity,
handoff recording, explicit resume, expiry with recent human activity, restart
state preservation, and the send-veto race contract. This is a design
contract, not n8n runtime evidence.

The minimum state contract is:

```text
AI_ACTIVE → HANDOFF_REQUESTED → HUMAN_OWNED
AI_ACTIVE → AI_PAUSED_MANUAL → AI_ACTIVE_RESUMED
```

Every AI outbound intent must re-check the customer state at the outbox
boundary. A global `botOn` setting must remain separate from customer state.

## Why the issue remains blocked

Two independent gates are missing:

1. Owner/account gate: verify the actual WhatsApp account mode and subscribed
   webhook fields, then approve a real owner/manual control test. If owner
   echoes are unavailable, retain the explicit admin/manual fallback and state
   that limitation.
2. Data-plane gate: P0-02/P0-03 must provide an atomic customer-state update
   and outbound intent veto. `wa_state` Data Table reads/upserts cannot prove
   that an in-flight AI send cannot race with a human action.

No workflow, table, credential, webhook subscription, or production behavior
was changed. No owner/customer message was sent.

## Rollback

No runtime change was made. The active WA-01 and the inactive candidate remain
as before; the golden baseline under
`real-workflows/whatsapp-ai-agent/live-baseline-2026-07-31T17-20-33Z/` remains
the rollback reference.

## Required owner/platform action

Confirm account-mode/echo availability and approve the explicit human-control
semantics. Implement the state transition and send veto only after the shared
transactional inbox/outbox foundation exists.

## Prompt 1F current-pilot disposition — 2026-08-13

Automatic owner-echo/account-mode capability remains unproven, and the live
`🛑 Owner Echo (Phase 4)` node is a no-op. For the current supervised pilot,
the supported operator fallback is explicit admin control:

```text
#pause <number> [minutes]
#resume <number>
#status
#off
#on
```

`#pause`/`#resume` write the target customer state in `wa_state`; `#off`/`#on`
are global override controls. Another customer is not intentionally paused by
the command, but the current Data Table read/direct-send path does not prove
an atomic in-flight send veto. The 7/7 owner-state contract remains valid
staging/design evidence. Release disposition is
`MANUAL_ADMIN_FALLBACK_ACCEPTED_FOR_PILOT`; automatic owner-echo closure is
not claimed.
