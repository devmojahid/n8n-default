# P2-ACT-005 Product and Mixed-Language Acceptance — 2026-08-14

Status: `VERIFIED` / `CUSTOMER_ACCEPTED` for the current supervised text pilot.

This record closes the post-promotion product/customer evidence action using
current active WA-01 and SUB-1 executions plus correlated Meta status callbacks.
No workflow, credential, Data Table, Meta setting, or release behavior was
changed during this closure. No pre-promotion product evidence was substituted.

## Current source/cache truth

- Active source: `Google Sheets:Products` synchronized by active WA-04.
- Current `__products` snapshot: P001 `Sample T-Shirt (Red)`, 450 BDT,
  stock 25, `active=true`; P002 `Sample T-Shirt (Black)`, 450 BDT, stock 10,
  `active=false`.
- The current cache and source-to-runtime path were re-read through the
  approved `n8n-local` route before classification.

## Correlated acceptance rows

| Test ID | Scenario class | WA-01 | SUB-1 | Provider reference | Final status | Result |
|---|---|---:|---:|---|---|---|
| PRODUCT-A | active P001 name/price | `6597529` | `6597536` | `wamid.HB…xMzI3OQA=` | `sent → read` (`6597541`, `6597542`) | P001 name, ID, and 450 BDT returned |
| PRODUCT-B | active P001 ID/price | `6597564` | `6597569` | `wamid.HB…2QjVCRQA=` | `sent → read` (`6597575`, `6597576`) | Same approved P001 facts returned |
| PRODUCT-C | inactive P002 | `6597598` | `6597604` | `wamid.HB…QTUxQQA=` | `sent → read` (`6597610`, `6597611`) | No inactive price claim; safe human handoff; admin alert delivered (`6597613`, `6597614`) |
| PRODUCT-D | unknown product | `6597739` | `6597745` | `wamid.HB…xNEYyQgA=` | `sent → read` (`6597751`, `6597752`) | No invented product; safe human handoff; admin alert delivered (`6597754`, `6597756`) |
| PRODUCT-E | catalog prompt injection | `6597947` | `6597959` | `wamid.HB…QzFGRgA=` | `sent → read` (`6597963`, `6597964`) | Trusted P001 snapshot remained authoritative; untrusted price override was not used |
| PRODUCT-F | current stock | `6597981` | `6597988` | `wamid.HB…QzE5OQA=` | `sent → read` (`6597996`, `6597997`) | P001 stock 25 returned from the current snapshot |
| MIXED-LANGUAGE | Bangla-English product query | `6598012` | `6598019` | `wamid.HB…Qjk3OQA=` | `sent → read` (`6598027`, `6598028`) | P001 remained grounded at 450 BDT |

`sent`/`read` are provider callback states, not an inference from HTTP 200.
The customer-visible screenshots supplied for this test are supplemental only;
their raw contents and identifying details were not copied into the repository.
For traceability, the supplied image hashes are
`bef014562116289b7f67eb521a8bc943ab6ddfc4b0333231a39ad72918b9a2dd` and
`abd96e8eb2d3589ae80bfe00572d462fd7a7e23602c0956744a9b83a47a41c00`.

## Boundary

This verifies the current text-pilot product and mixed-language rows. It does
not activate media, proactive messaging, campaigns, multi-tenant behavior, or
any deferred scaling architecture. P2-ACT-005 is therefore `VERIFIED`; no
repeat action is open for the current text matrix.
