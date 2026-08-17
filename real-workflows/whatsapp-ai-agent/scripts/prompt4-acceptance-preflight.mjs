// PROMPT-4 Final Pre-Acceptance Repair — acceptance preflight guard (operator-collision + window).
//
// Boolean-only gate. It NEVER prints the raw customer/admin wa_id values or any token.
// Feed the two identities and the window via environment variables (transient, not stored):
//
//   ADMIN_WA_ID=<operator number> \
//   CUSTOMER_TEST_WA_ID=<separate non-operator customer number> \
//   WINDOW_START_UTC=<ISO> WINDOW_END_UTC=<ISO> \
//   node real-workflows/whatsapp-ai-agent/scripts/prompt4-acceptance-preflight.mjs
//
// Exit 0 = preflight PASS (identity is distinct from the operator and window is open).
// Exit 1 = preflight FAIL (one of the reason codes below is returned as JSON only).
//
// Reason codes:
//   CUSTOMER_TEST_IDENTITY_MISSING
//   CUSTOMER_TEST_IDENTITY_INVALID_OPERATOR_COLLISION
//   ACCEPTANCE_WINDOW_NOT_SET
//   ACCEPTANCE_WINDOW_OUT_OF_RANGE
//   ACCEPTANCE_WINDOW_END_BEFORE_START
//
// Evidence level: OFFLINE_FIXTURE / operator-run. No n8n write, no provider/customer side effect.

const redact = () => '***';
const admin = (process.env.ADMIN_WA_ID || '').trim();
const customer = (process.env.CUSTOMER_TEST_WA_ID || '').trim();
const windowStart = (process.env.WINDOW_START_UTC || '').trim();
const windowEnd = (process.env.WINDOW_END_UTC || '').trim();

const result = { pass: false, reason: 'UNKNOWN', identity: 'redacted', window: 'redacted' };

if (!customer) {
  result.reason = 'CUSTOMER_TEST_IDENTITY_MISSING';
} else if (admin && customer === admin) {
  // Operator/owner number must NOT be used as the customer test identity.
  // The owner/operator guard would suppress the customer send for every turn.
  result.reason = 'CUSTOMER_TEST_IDENTITY_INVALID_OPERATOR_COLLISION';
} else if (!windowStart || !windowEnd) {
  result.reason = 'ACCEPTANCE_WINDOW_NOT_SET';
} else {
  const startMs = Date.parse(windowStart);
  const endMs = Date.parse(windowEnd);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    result.reason = 'ACCEPTANCE_WINDOW_NOT_SET';
  } else if (endMs <= startMs) {
    result.reason = 'ACCEPTANCE_WINDOW_END_BEFORE_START';
  } else {
    const now = Date.now();
    if (now < startMs || now > endMs) {
      result.reason = 'ACCEPTANCE_WINDOW_OUT_OF_RANGE';
      result.window = now < startMs ? 'BEFORE_START' : 'AFTER_END';
    } else {
      result.pass = true;
      result.reason = 'OK';
      result.identity = 'distinct_from_operator';
      result.window = 'OPEN';
    }
  }
}

// Never emit the raw wa_id values.
console.log(JSON.stringify(result));
process.exit(result.pass ? 0 : 1);
