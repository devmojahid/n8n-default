# Live baseline — 2026-07-31T17:20:33Z

This directory is the immutable pre-Phase-3 rollback snapshot of the five live
`vibeacademy-cloud` WhatsApp workflows. Each workflow was retrieved in full with
`n8n_get_workflow` immediately before this snapshot was made. Its behavior-bearing
fields (nodes, parameters, credentials references, connections, settings, static
data, node groups, and pin data) were canonicalized and compared with the matching
`v1.1.1/` export. All five semantic fingerprints matched exactly.

No credential secret values are stored here. Credential references are retained
because n8n needs them to reconnect imported nodes to existing credential records.

| Live workflow | Live ID | Active | Version ID | Local file | Semantic fingerprint |
|---|---|---:|---|---|---|
| WA-01 · WhatsApp Gateway + Brain — v1.1.0 (Phase 2) | `xMlUjN9d6G1YGAuj` | yes | `58ef4891-f791-4d21-a226-c88e8ffb5f5b` | `WA-01-gateway-brain.json` | `84f3a482` |
| WA: Send message (paced) — SUB-1 v1.0.0 | `UauPWBGKfCHRD2SH` | yes | `45f21d13-2260-436a-a79b-070843ea9dfc` | `SUB-1-send-message-paced.json` | `b3e0c1c9` |
| WA-03 · Error Handler — v1.0.0 | `Mpjm0J2RnXZV1azn` | yes | `de151873-2c30-40e3-bdd9-6973dfbacdd2` | `WA-03-error-handler.json` | `c4746b73` |
| WA-04 · Config Sync (Sheets → Cache) — v1.0.0 | `9nj2rDvOxQkRP0IO` | yes | `b4a96a2d-7723-43b1-b584-a3855234f0b3` | `WA-04-config-sync.json` | `79229039` |
| WA-05 · Maintenance (Table Cleanup) — v1.0.0 | `SFTYrhPr2xQKvFuf` | yes | `18a9d1d4-50b6-4fdb-ba53-2979cc7e9ab0` | `WA-05-maintenance.json` | `fddd5c75` |

The snapshot records the live state before any Phase-3 workflow was created or any
existing workflow was edited. Do not modify these files; use them only for rollback
or forensic comparison.
