---
name: release-acceptance
description: Evidence-gated release and acceptance protocol for automation systems, including exact versions, canary, provider/customer proof, rollback, cleanup, and honest completion claims.
compatibility: opencode
metadata:
  layer: release
---

## Evidence ladder
STATIC < OFFLINE_FIXTURE < INACTIVE_RUNTIME < PRODUCTION_RUNTIME < PROVIDER_CORRELATED < CUSTOMER_ACCEPTED.

Never skip levels in reporting.

## Release gate
Require, where applicable:
- exact approved versions;
- preflight parity;
- rollback;
- canary;
- runtime/customer matrix;
- provider/status correlation;
- negative cases;
- cleanup;
- exact deployed readback;
- affected regression;
- no hidden mandatory blocker.

## Failure rule
First mandatory failure:
- stop further side effects;
- preserve evidence;
- rollback when production is affected;
- identify root cause and defect class;
- do not stack speculative fixes.

## Completion
Use evidence-backed bounded claims. Never claim "perfect forever".
