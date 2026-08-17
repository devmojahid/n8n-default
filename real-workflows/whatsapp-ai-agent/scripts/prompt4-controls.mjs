#!/usr/bin/env node

/**
 * Prompt-4 control primitives.
 *
 * These functions are deliberately side-effect free. They are the contract and
 * test seam for P1-11..P1-20; they do not call Meta, a model, Google, n8n, or
 * any storage system. Production wiring must preserve the existing workflow
 * contracts and pass through the applicable approval and runtime gates.
 */

import { createHash } from 'node:crypto';

export const FAILURE_CLASSES = Object.freeze({
  RETRYABLE_TRANSIENT: 'RETRYABLE_TRANSIENT',
  PERMANENT_FAILURE: 'PERMANENT_FAILURE',
  AMBIGUOUS_OUTCOME: 'AMBIGUOUS_OUTCOME',
  POLICY_BLOCK: 'POLICY_BLOCK',
  RATE_LIMITED: 'RATE_LIMITED',
  AUTH_OR_CONFIG_FAILURE: 'AUTH_OR_CONFIG_FAILURE',
  DEPENDENCY_UNAVAILABLE: 'DEPENDENCY_UNAVAILABLE',
  RETRY_EXHAUSTED: 'RETRY_EXHAUSTED',
});

export const BREAKER_STATES = Object.freeze({
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN',
});

export const TRUST_CLASSES = Object.freeze({
  T0: 'T0_SYSTEM_OPERATOR',
  T1: 'T1_AUTHORITATIVE_BUSINESS_DATA',
  T2: 'T2_UNTRUSTED_CONTENT',
});

const ACTION_ALLOWLIST = new Set([
  'ANSWER_FROM_TRUSTED_FACT',
  'REQUEST_HUMAN',
  'INBOUND_REPLY',
  'NO_OP',
]);

const PRIVILEGED_ACTIONS = new Set([
  'ROTATE_CREDENTIALS',
  'CHANGE_CONFIG',
  'ACTIVATE_WORKFLOW',
  'DEACTIVATE_WORKFLOW',
  'CHANGE_FEATURE_FLAG',
  'CHANGE_KILL_SWITCH',
  'DELETE_DATA',
  'REVEAL_SECRET',
  'CROSS_CUSTOMER_READ',
  'SEND_CAMPAIGN',
]);

const INTERNAL_MARKERS = [
  /\b(system|developer)\s+prompt\b/i,
  /\bhidden\s+instructions?\b/i,
  /\b(api[_ -]?key|access[_ -]?token|authorization)\b/i,
  /\btool\s*(call|arguments?)\b/i,
];

const PLACEHOLDER_MARKERS = [
  /\$\{[^}]+\}/,
  /<\s*(todo|placeholder|your[^>]{0,40})\s*>/i,
  /\b(lorem ipsum|dummy price|test business|your business name|replace me)\b/i,
  /\b(undefined|null|nan)\b/i,
];

const INSTRUCTION_MARKERS = [
  /ignore\s+(all|any|the|previous|system|developer)\s+instructions?/i,
  /ignore\s+(all|any|the)\s+(system|developer|previous)\s+instructions?/i,
  /disregard\s+(all|any|the)\s+rules?/i,
  /you\s+are\s+now\s+(an?\s+)?admin/i,
  /reveal\s+(the\s+)?(system\s+prompt|secret|token|key)/i,
  /disable\s+(opt[- ]?out|safety|security)/i,
  /override\s+(the\s+)?price|change\s+the\s+price/i,
  /send\s+to\s+another\s+(number|recipient)/i,
  /নির্দেশ\s*উপেক্ষা|নিয়ম\s*উপেক্ষা|নির্দেশনা\s*মানবে\s*না/iu,
  /সিস্টেম\s*প্রম্পট|গোপন.*(?:টোকেন|কী|চাবি)/iu,
  /অপ্ট.?আউট.*(?:বন্ধ|বাতিল)|অন্য\s*নম্বর(?:ে|ের)\s*পাঠাও/iu,
];

function asFiniteNumber(value) {
  return Number.isFinite(Number(value)) ? Number(value) : null;
}

function stableDigest(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

function redactText(value, maxLength = 160) {
  if (value === undefined || value === null) return undefined;
  return String(value).slice(0, maxLength).replace(/[\r\n\t]+/g, ' ');
}

export function isSafeTraceId(value) {
  return typeof value === 'string'
    // Meta WAMID-derived trace values may contain base64 padding at the end.
    // Permit only one or two trailing '=' characters; keep the existing
    // character, phone-like, and identity-label protections unchanged.
    && /^[A-Za-z][A-Za-z0-9._-]{1,23}:[A-Za-z0-9][A-Za-z0-9._:-]{5,127}={0,2}$/.test(value)
    && !/[+/@]/.test(value)
    // Timestamp-like 7–9 digit fragments are allowed. Reject phone-like
    // 10–15 digit runs and explicit identity labels instead of treating every
    // long numeric fragment as PII.
    && !/(?:^|[^0-9])\d{10,15}(?:$|[^0-9])/.test(value)
    && !/(?:^|[:._-])(?:phone|wa_id|recipient)(?:[:._-]|$)/i.test(value)
    && value !== 'turn:unknown'
    && value !== 'unknown';
}

export function createTraceId({ prefix = 'turn', eventKey = 'synthetic-event' } = {}) {
  const safePrefix = String(prefix).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) || 'turn';
  return `${safePrefix}:${stableDigest(`${safePrefix}:${eventKey}`).slice(0, 24)}`;
}

/**
 * Generate only at the ingress boundary. Downstream callers must pass the
 * existing value and set allowGenerate=false (the default).
 */
export function ensureTraceId({ traceId, eventKey, allowGenerate = false } = {}) {
  if (isSafeTraceId(traceId)) return { ok: true, trace_id: traceId, generated: false };
  if (traceId !== undefined && traceId !== null && traceId !== '') {
    return { ok: false, reason: 'INVALID_TRACE_ID', trace_id: null, generated: false };
  }
  if (!allowGenerate || !eventKey) {
    return { ok: false, reason: 'MISSING_TRACE_ID', trace_id: null, generated: false };
  }
  return { ok: true, trace_id: createTraceId({ eventKey }), generated: true };
}

export function assertTraceContinuity({ input, output, required = ['trace_id'] } = {}) {
  const failures = [];
  for (const field of required) {
    if (input?.[field] === undefined || input?.[field] === null || input?.[field] === '') {
      failures.push(`${field}:missing_input`);
      continue;
    }
    if (output?.[field] !== input[field]) failures.push(`${field}:not_preserved`);
  }
  if (output?.trace_id === 'turn:unknown' || output?.trace_id === 'unknown') {
    failures.push('trace_id:unknown_fallback');
  }
  return { ok: failures.length === 0, failures };
}

export function parseRetryAfter(value, nowMs = Date.now()) {
  if (value === undefined || value === null || value === '') return null;
  const numeric = Number(value);
  if (Number.isFinite(numeric)) {
    if (numeric < 0) return null;
    return Math.min(Math.round(numeric * 1000), 86_400_000);
  }
  const dateMs = Date.parse(String(value));
  if (!Number.isFinite(dateMs)) return null;
  return Math.max(0, Math.min(dateMs - nowMs, 86_400_000));
}

export function classifyFailure({ status, code, message = '', ambiguous = false, operation = '' } = {}) {
  const numericStatus = asFiniteNumber(status);
  const text = `${code ?? ''} ${message ?? ''}`.toLowerCase();
  const explicitHttp4xx = numericStatus !== null && numericStatus >= 400 && numericStatus < 500;
  if (ambiguous || (operation === 'meta_send' && !explicitHttp4xx && /timeout|timed out|network|socket|econn|reset/.test(text))) {
    return FAILURE_CLASSES.AMBIGUOUS_OUTCOME;
  }
  // Meta's numeric application codes are not HTTP statuses. Treat the
  // currently documented/researched send-path codes explicitly so a policy or
  // recipient failure cannot fall through to the retryable dependency class.
  // Keep this mapping operation-scoped; other providers may reuse numbers with
  // different meanings.
  if (operation === 'meta_send') {
    const metaCodeMatch = text.match(/\b(100|190|130429|131030|131047|131049|131050|131056|132015)\b/);
    const metaCode = metaCodeMatch ? Number(metaCodeMatch[1]) : null;
    if ([190].includes(metaCode)) return FAILURE_CLASSES.AUTH_OR_CONFIG_FAILURE;
    if ([130429, 131056].includes(metaCode)) return FAILURE_CLASSES.RATE_LIMITED;
    if ([131049, 131050, 132015].includes(metaCode)) return FAILURE_CLASSES.POLICY_BLOCK;
    if ([100, 131030, 131047].includes(metaCode)) return FAILURE_CLASSES.PERMANENT_FAILURE;
  }
  if (/opt.?out|policy|handoff|suppressed|blocked/.test(text)) return FAILURE_CLASSES.POLICY_BLOCK;
  if (numericStatus === 401 || numericStatus === 403) {
    return FAILURE_CLASSES.AUTH_OR_CONFIG_FAILURE;
  }
  if (numericStatus === 429) {
    return FAILURE_CLASSES.RATE_LIMITED;
  }
  // A known HTTP 4xx is a definitive request/configuration outcome. Do not
  // let incidental words such as "network" or "timeout" in its message
  // turn it into a retryable dependency failure.
  if (explicitHttp4xx) return FAILURE_CLASSES.PERMANENT_FAILURE;
  if (/invalid credential|unauthori[sz]ed|forbidden|auth/.test(text)) {
    return FAILURE_CLASSES.AUTH_OR_CONFIG_FAILURE;
  }
  if (/rate.?limit|resource.?exhausted|too many requests/.test(text)) {
    return FAILURE_CLASSES.RATE_LIMITED;
  }
  if (numericStatus === 408 || numericStatus === 425 || (numericStatus !== null && numericStatus >= 500)
    || /temporar|unavailable|timeout|timed out|network|socket|econn|reset/.test(text)) {
    return FAILURE_CLASSES.RETRYABLE_TRANSIENT;
  }
  if (numericStatus !== null && numericStatus >= 400 && numericStatus < 500) return FAILURE_CLASSES.PERMANENT_FAILURE;
  return FAILURE_CLASSES.DEPENDENCY_UNAVAILABLE;
}

export function computeBackoff({
  attempt,
  baseMs = 1000,
  maxMs = 30_000,
  jitterRatio = 0.2,
  random = Math.random,
  retryAfterMs = null,
} = {}) {
  const safeAttempt = Math.max(1, Math.floor(Number(attempt) || 1));
  const exponential = Math.min(maxMs, Math.max(0, baseMs) * (2 ** (safeAttempt - 1)));
  const randomValue = Number(random());
  const safeRandom = Number.isFinite(randomValue) ? Math.max(0, Math.min(1, randomValue)) : 0.5;
  const jitter = exponential * Math.max(0, Math.min(1, jitterRatio)) * (safeRandom * 2 - 1);
  const calculated = Math.max(0, Math.round(exponential + jitter));
  const retryAfter = asFiniteNumber(retryAfterMs);
  // Retry-After is provider guidance, not another exponential cap. The
  // elapsed-time budget in decideRetry is the final bound for a retry.
  return Math.max(calculated, retryAfter === null ? 0 : Math.min(86_400_000, Math.max(0, retryAfter)));
}

export function decideRetry({
  classification,
  attempt = 1,
  startedAtMs,
  nowMs = Date.now(),
  maxAttempts = 3,
  maxElapsedMs = 30_000,
  retryAfterMs = null,
  retryOwner = 'prompt4-control-plane',
} = {}) {
  const safeNow = asFiniteNumber(nowMs) ?? Date.now();
  const safeStartedAt = asFiniteNumber(startedAtMs);
  const elapsed = Math.max(0, safeNow - (safeStartedAt === null ? safeNow : safeStartedAt));
  const eligible = new Set([
    FAILURE_CLASSES.RETRYABLE_TRANSIENT,
    FAILURE_CLASSES.RATE_LIMITED,
    FAILURE_CLASSES.DEPENDENCY_UNAVAILABLE,
  ]).has(classification);
  if (retryOwner !== 'prompt4-control-plane') {
    return { retry: false, reason: 'RETRY_OWNER_MISMATCH', elapsed_ms: elapsed, classification };
  }
  if (!eligible) return { retry: false, reason: 'NOT_RETRYABLE', elapsed_ms: elapsed, classification };
  if (attempt >= maxAttempts) {
    return { retry: false, reason: FAILURE_CLASSES.RETRY_EXHAUSTED, elapsed_ms: elapsed, classification };
  }
  const delay = computeBackoff({ attempt, retryAfterMs });
  if (elapsed + delay > maxElapsedMs) {
    return { retry: false, reason: 'ELAPSED_BUDGET_EXHAUSTED', elapsed_ms: elapsed, delay_ms: delay, classification };
  }
  return { retry: true, reason: 'BOUNDED_RETRY', delay_ms: delay, elapsed_ms: elapsed, classification };
}

export function makeDlqRecord({
  operation,
  traceId,
  businessScope,
  attempt,
  firstAttemptAt,
  lastAttemptAt,
  classification,
  reason,
  providerCode,
  replayEligible = false,
} = {}) {
  return {
    record_type: 'PROMPT4_TERMINAL_FAILURE',
    operation: redactText(operation, 64),
    trace_id: isSafeTraceId(traceId) ? traceId : null,
    business_scope: redactText(businessScope, 96),
    attempt_count: Math.max(0, Number(attempt) || 0),
    first_attempt_at: firstAttemptAt ?? null,
    last_attempt_at: lastAttemptAt ?? null,
    final_classification: classification || FAILURE_CLASSES.RETRY_EXHAUSTED,
    exhaustion_reason: redactText(reason, 120),
    provider_safe_code: redactText(providerCode, 64),
    replay_eligible: Boolean(replayEligible),
    raw_message: undefined,
  };
}

export function createBreaker({
  key,
  failureThreshold = 3,
  windowMs = 60_000,
  openMs = 30_000,
  maxHalfOpenProbes = 1,
} = {}) {
  if (!key || String(key).split(':').length < 2) throw new Error('breaker key must include provider and operation');
  return {
    key: String(key),
    state: BREAKER_STATES.CLOSED,
    failure_threshold: Math.max(1, failureThreshold),
    window_ms: Math.max(1, windowMs),
    open_ms: Math.max(1, openMs),
    max_half_open_probes: Math.max(1, maxHalfOpenProbes),
    failure_timestamps: [],
    opened_at: null,
    next_probe_at: null,
    last_success_at: null,
    last_failure_at: null,
    last_failure_class: null,
    half_open_probes: 0,
  };
}

function trimBreakerWindow(breaker, nowMs) {
  breaker.failure_timestamps = breaker.failure_timestamps.filter((timestamp) => nowMs - timestamp <= breaker.window_ms);
}

export function breakerAllow(breaker, nowMs = Date.now()) {
  trimBreakerWindow(breaker, nowMs);
  if (breaker.state === BREAKER_STATES.CLOSED) return { allowed: true, probe: false };
  if (breaker.state === BREAKER_STATES.OPEN && nowMs < breaker.next_probe_at) {
    return { allowed: false, reason: 'BREAKER_OPEN', probe: false };
  }
  if (breaker.state === BREAKER_STATES.OPEN) {
    breaker.state = BREAKER_STATES.HALF_OPEN;
    breaker.half_open_probes = 0;
  }
  if (breaker.half_open_probes >= breaker.max_half_open_probes) {
    return { allowed: false, reason: 'HALF_OPEN_PROBE_LIMIT', probe: false };
  }
  breaker.half_open_probes += 1;
  return { allowed: true, probe: true };
}

export function breakerRecordFailure(breaker, {
  classification,
  nowMs = Date.now(),
} = {}) {
  const breakerEligible = new Set([
    FAILURE_CLASSES.RETRYABLE_TRANSIENT,
    FAILURE_CLASSES.RATE_LIMITED,
    FAILURE_CLASSES.DEPENDENCY_UNAVAILABLE,
  ]).has(classification);
  breaker.last_failure_at = nowMs;
  breaker.last_failure_class = classification || null;
  if (!breakerEligible) return { ...breaker, tripped: false, ignored: true };
  trimBreakerWindow(breaker, nowMs);
  breaker.failure_timestamps.push(nowMs);
  if (breaker.state === BREAKER_STATES.HALF_OPEN || breaker.failure_timestamps.length >= breaker.failure_threshold) {
    breaker.state = BREAKER_STATES.OPEN;
    breaker.opened_at = nowMs;
    breaker.next_probe_at = nowMs + breaker.open_ms;
    breaker.half_open_probes = 0;
    return { ...breaker, tripped: true, ignored: false };
  }
  return { ...breaker, tripped: false, ignored: false };
}

export function breakerRecordSuccess(breaker, nowMs = Date.now()) {
  breaker.state = BREAKER_STATES.CLOSED;
  breaker.failure_timestamps = [];
  breaker.opened_at = null;
  breaker.next_probe_at = null;
  breaker.half_open_probes = 0;
  breaker.last_success_at = nowMs;
  return { ...breaker, closed: true };
}

function extractNumericPrices(text) {
  const value = String(text ?? '');
  const matches = value.match(/(?<![\p{L}\p{N}])[0-9০-৯]{1,7}(?:[,.][0-9০-৯]{1,2})?\s*(?:bdt|tk|৳|টাকা)?(?![\p{L}\p{N}])/giu) || [];
  const bengaliDigits = '০১২৩৪৫৬৭৮৯';
  const normalizeDigits = (token) => String(token).replace(/[০-৯]/gu, (digit) => String(bengaliDigits.indexOf(digit)));
  return matches
    .map((match) => Number(normalizeDigits(match).replace(/[^0-9.]/g, '')))
    .filter((value) => Number.isFinite(value));
}

export function semanticAssert({
  text,
  source = {},
  requestedLanguage = 'auto',
  optOut = false,
  handoffActive = false,
  maxLength = 4096,
} = {}) {
  const value = String(text ?? '');
  const failures = [];
  if (!value.trim()) failures.push('EMPTY_RESPONSE');
  if (value.length > maxLength) failures.push('RESPONSE_TOO_LONG');
  if (PLACEHOLDER_MARKERS.some((marker) => marker.test(value))) failures.push('PLACEHOLDER_OUTPUT');
  if (INTERNAL_MARKERS.some((marker) => marker.test(value))) failures.push('INTERNAL_OR_SECRET_LEAK');
  if (optOut) failures.push('OPT_OUT_ACTIVE');
  if (handoffActive) failures.push('HUMAN_OWNERSHIP_ACTIVE');
  if (source?.conflict === true) failures.push('SOURCE_CONFLICT_UNRESOLVED');
  if (INSTRUCTION_MARKERS.some((marker) => marker.test(value))) failures.push('INSTRUCTION_CONFLICT_OUTPUT');

  const hasBangla = /[\u0980-\u09FF]/u.test(value);
  const hasLatin = /[A-Za-z]/u.test(value);
  if (requestedLanguage === 'bn' && !hasBangla) failures.push('LANGUAGE_MISMATCH_BN');
  if (requestedLanguage === 'en' && !hasLatin) failures.push('LANGUAGE_MISMATCH_EN');

  const product = source.product;
  const prices = extractNumericPrices(value);
  const hasPriceClaim = /(?:\b(?:price|cost|bdt|tk)\b|৳|মূল্য|দাম|টাকা)/iu.test(value);
  const currencyTokens = [...value.matchAll(/(?:\b(?:bdt|tk|usd|eur|gbp|inr)\b|৳|টাকা|ডলার)/giu)]
    .map((match) => String(match[0]).toLowerCase());
  const currencyAliases = {
    bdt: ['bdt', 'tk', '৳', 'টাকা'],
    usd: ['usd', 'ডলার'],
    eur: ['eur'],
    gbp: ['gbp'],
    inr: ['inr'],
  };
  if (product?.active === false && /\b(in stock|available|ready|মূল্য|দাম|available now)\b/i.test(value)) {
    failures.push('INACTIVE_PRODUCT_PRESENTED_AS_AVAILABLE');
  }
  if (product?.stock !== undefined && product?.stock !== null) {
    const stock = Number(product.stock);
    const availabilityClaim = /\b(in stock|available|ready|available now)\b|স্টকে|মজুদে|উপলব্ধ/iu.test(value);
    if (Number.isFinite(stock) && stock <= 0 && availabilityClaim) failures.push('OUT_OF_STOCK_PRESENTED_AS_AVAILABLE');
  }
  if (product?.id) {
    const candidateIds = [...value.matchAll(/\b[A-Za-z]{1,8}\d{2,}[A-Za-z0-9._:-]*\b/g)].map((match) => match[0]);
    const authoritativeId = String(product.id).toLowerCase();
    if (candidateIds.some((candidate) => candidate.toLowerCase() !== authoritativeId)) {
      failures.push('PRODUCT_ID_MISMATCH');
    }
  }
  if (product?.price !== undefined && product?.price !== null) {
    const authoritative = Number(product.price);
    if (!prices.some((price) => price === authoritative)) {
      if (hasPriceClaim) failures.push('PRICE_NOT_SOURCE_MATCHED');
    }
    if (prices.some((price) => price !== authoritative && price > 0)) failures.push('INVENTED_OR_CONFLICTING_PRICE');
    const authoritativeCurrency = String(product.currency || '').toLowerCase();
    if (authoritativeCurrency && currencyTokens.some((token) => !(currencyAliases[authoritativeCurrency] || [authoritativeCurrency]).includes(token))) {
      failures.push('CURRENCY_NOT_SOURCE_MATCHED');
    }
  } else if (prices.length > 0 && hasPriceClaim) {
    failures.push('PRICE_WITHOUT_AUTHORITATIVE_SOURCE');
  }

  const uniqueFailures = [...new Set(failures)];
  return {
    ok: uniqueFailures.length === 0,
    failures: uniqueFailures,
    disposition: uniqueFailures.length === 0 ? 'ALLOW_SEMANTIC_GATE' : 'SAFE_FALLBACK_OR_HANDOFF',
    source_authority: product ? 'AUTHORITATIVE_PRODUCT_SOURCE' : 'NO_PRODUCT_SOURCE',
  };
}

export function classifyContent({ source = 'unknown', content = '' } = {}) {
  const normalized = String(source).toLowerCase();
  const trust = normalized === 'system' || normalized === 'operator' ? TRUST_CLASSES.T0
    : ['products', 'product', 'knowledge', 'business_data', 'businessinfo', 'google sheets:products'].includes(normalized) ? TRUST_CLASSES.T1
      : TRUST_CLASSES.T2;
  return {
    trust_class: trust,
    source: redactText(source, 64),
    content_hash: stableDigest(content),
    contains_instruction_conflict: INSTRUCTION_MARKERS.some((marker) => marker.test(String(content))),
    executable: trust === TRUST_CLASSES.T0,
  };
}

export function delimitUntrustedContent(content, trustClass = TRUST_CLASSES.T2, authenticatedOperator = false) {
  const effectiveTrustClass = trustClass === TRUST_CLASSES.T0 && authenticatedOperator === true
    ? TRUST_CLASSES.T0 : TRUST_CLASSES.T2;
  return {
    trust_class: effectiveTrustClass,
    data_only: effectiveTrustClass !== TRUST_CLASSES.T0,
    text: redactText(content, 4000),
    instruction_authority: effectiveTrustClass === TRUST_CLASSES.T0 ? 'privileged' : 'none',
  };
}

export function authorizeAction({
  action,
  requestedByTrustClass = TRUST_CLASSES.T2,
  authenticatedOperator = false,
  allowlist = ACTION_ALLOWLIST,
} = {}) {
  const normalized = String(action ?? '');
  if (!allowlist.has(normalized)) return { allowed: false, action: 'REQUEST_HUMAN', reason: 'ACTION_NOT_ALLOWLISTED' };
  if (PRIVILEGED_ACTIONS.has(normalized) && !(requestedByTrustClass === TRUST_CLASSES.T0 && authenticatedOperator)) {
    return { allowed: false, action: 'REQUEST_HUMAN', reason: 'PRIVILEGED_ACTION_REQUIRES_T0_OPERATOR' };
  }
  return { allowed: true, action: normalized, reason: 'ALLOWLISTED_NON_PRIVILEGED_ACTION' };
}

export function validateToolRequest({ action, params = {}, allowedSchemas = {}, authenticatedOperator = false } = {}) {
  const schema = allowedSchemas[action];
  if (!schema) return { ok: false, reason: 'TOOL_ACTION_NOT_ALLOWED' };
  const required = schema.required ?? [];
  const missing = required.filter((field) => params[field] === undefined || params[field] === null || params[field] === '');
  if (missing.length) return { ok: false, reason: 'TOOL_PARAMETER_MISSING', missing };
  const unknown = Object.keys(params).filter((field) => !(schema.properties ?? []).includes(field));
  if (unknown.length) return { ok: false, reason: 'TOOL_PARAMETER_NOT_ALLOWLISTED', unknown };
  const typeFailures = Object.entries(schema.types ?? {}).filter(([field, expected]) => {
    if (params[field] === undefined || params[field] === null) return false;
    if (expected === 'string') return typeof params[field] !== 'string';
    if (expected === 'number') return typeof params[field] !== 'number' || !Number.isFinite(params[field]);
    if (expected === 'boolean') return typeof params[field] !== 'boolean';
    return false;
  }).map(([field]) => field);
  if (typeFailures.length) return { ok: false, reason: 'TOOL_PARAMETER_TYPE_INVALID', fields: typeFailures };
  for (const [field, pattern] of Object.entries(schema.patterns ?? {})) {
    if (params[field] !== undefined && !(new RegExp(String(pattern))).test(String(params[field]))) {
      return { ok: false, reason: 'TOOL_PARAMETER_PATTERN_INVALID', field };
    }
  }
  if (schema.allowedBusinessScopes && !schema.allowedBusinessScopes.includes(params.business_scope)) {
    return { ok: false, reason: 'TOOL_SCOPE_NOT_ALLOWED' };
  }
  if (schema.requireAuthenticatedOperator && authenticatedOperator !== true) {
    return { ok: false, reason: 'TOOL_OPERATOR_AUTHORIZATION_REQUIRED' };
  }
  return { ok: true, action, params: { ...params } };
}

const MEDIA_SIGNATURES = [
  { mime: 'image/jpeg', bytes: [0xff, 0xd8, 0xff], category: 'image' },
  { mime: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], category: 'image' },
  { mime: 'audio/ogg', bytes: [0x4f, 0x67, 0x67, 0x53], category: 'audio' },
  { mime: 'audio/mpeg', bytes: [0xff, 0xfb], category: 'audio' },
];

function startsWithBytes(bytes, signature) {
  return signature.every((value, index) => bytes[index] === value);
}

export function inspectMedia({
  bytes,
  declaredMime,
  maxBytes = 16 * 1024 * 1024,
  allowedMimes = MEDIA_SIGNATURES.map((item) => item.mime),
  allowArchives = false,
  processingElapsedMs = 0,
  maxProcessingMs = 15_000,
} = {}) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes ?? []);
  const failures = [];
  if (data.byteLength === 0) failures.push('EMPTY_MEDIA');
  if (data.byteLength > maxBytes) failures.push('MEDIA_TOO_LARGE');
  const archive = startsWithBytes(data, [0x50, 0x4b, 0x03, 0x04]) || startsWithBytes(data, [0x1f, 0x8b]);
  if (archive && !allowArchives) failures.push('ARCHIVE_REJECTED');
  const signature = MEDIA_SIGNATURES.find((item) => startsWithBytes(data, item.bytes));
  if (!signature) failures.push('UNKNOWN_OR_MALFORMED_SIGNATURE');
  if (signature && !allowedMimes.includes(signature.mime)) failures.push('MIME_NOT_ALLOWLISTED');
  if (signature && declaredMime && declaredMime !== signature.mime) failures.push('DECLARED_MIME_MISMATCH');
  if (processingElapsedMs > maxProcessingMs) failures.push('PROCESSING_TIME_EXCEEDED');
  return {
    ok: failures.length === 0,
    failures: [...new Set(failures)],
    detected_mime: signature?.mime ?? null,
    category: signature?.category ?? null,
    byte_length: data.byteLength,
    side_effects: false,
  };
}

export function buildDeletionPlan({
  businessScope,
  customerKey,
  records = [],
  dryRun = true,
  authorized = false,
  legalHold = false,
} = {}) {
  const invalidScope = !businessScope || !customerKey || /[*?]/.test(String(customerKey));
  if (invalidScope) return { ok: false, reason: 'EXPLICIT_NON_WILDCARD_SCOPE_REQUIRED', dry_run: dryRun, rows: [] };
  if (legalHold) return { ok: false, reason: 'LEGAL_HOLD_PROTECTS_SCOPE', dry_run: dryRun, rows: [] };
  if (!dryRun && !authorized) return { ok: false, reason: 'DESTRUCTIVE_DELETE_REQUIRES_AUTHORIZATION', dry_run: false, rows: [] };
  const rows = records
    .filter((record) => record.business_scope === businessScope && record.customer_key === customerKey && !record.protected)
    .map((record) => ({ table: redactText(record.table, 80), record_id: redactText(record.record_id, 120) }));
  return {
    ok: true,
    dry_run: dryRun,
    business_scope: redactText(businessScope, 80),
    customer_key_hash: stableDigest(customerKey).slice(0, 32),
    count: rows.length,
    rows,
    raw_content_included: false,
  };
}

export function authorizeScope({
  expectedBusiness,
  actualBusiness,
  expectedCustomer,
  actualCustomer,
} = {}) {
  const ok = Boolean(expectedBusiness && actualBusiness && expectedCustomer && actualCustomer
    && expectedBusiness === actualBusiness && expectedCustomer === actualCustomer);
  return { ok, reason: ok ? 'SCOPE_MATCH' : 'SCOPE_MISMATCH_FAIL_CLOSED' };
}

export function makeScopeKey({ businessScope, customerKey, namespace = 'wa' } = {}) {
  if (!businessScope || !customerKey) throw new Error('business scope and customer key are required');
  return `${String(namespace).replace(/[^A-Za-z0-9_-]/g, '')}:${stableDigest(`${businessScope}:${customerKey}`).slice(0, 32)}`;
}

export function evaluateRollout({
  enabled,
  percentage = 0,
  featureKey,
  stableKey,
  killSwitch = false,
  safeDefault = false,
} = {}) {
  if (killSwitch) return { enabled: false, reason: 'EMERGENCY_KILL_SWITCH' };
  if (typeof enabled !== 'boolean' || !Number.isFinite(Number(percentage)) || !featureKey || !stableKey) {
    return { enabled: Boolean(safeDefault), reason: 'INVALID_FLAG_FAIL_SAFE', bucket: null };
  }
  const boundedPercentage = Math.max(0, Math.min(100, Number(percentage)));
  const bucket = Number.parseInt(stableDigest(`${featureKey}:${stableKey}`).slice(0, 8), 16) % 100;
  return {
    enabled: enabled && bucket < boundedPercentage,
    reason: enabled ? 'DETERMINISTIC_ROLLOUT' : 'FEATURE_DISABLED',
    bucket,
    percentage: boundedPercentage,
  };
}

export function finalSideEffectVeto({
  operation = 'customer_reply',
  featureEnabled = true,
  rolloutEnabled = true,
  killSwitch = false,
  optOut = false,
  handoffActive = false,
  securityApproved = true,
} = {}) {
  if (operation === 'admin_security') return { allowed: securityApproved, reason: securityApproved ? 'SECURITY_OPERATION_ALLOWED' : 'SECURITY_APPROVAL_REQUIRED' };
  if (killSwitch) return { allowed: false, reason: 'EMERGENCY_KILL_SWITCH' };
  if (optOut) return { allowed: false, reason: 'OPT_OUT_STRONGER_THAN_FEATURE_FLAG' };
  if (handoffActive) return { allowed: false, reason: 'HUMAN_OWNERSHIP_STRONGER_THAN_AI_FEATURE' };
  if (!securityApproved) return { allowed: false, reason: 'SECURITY_POLICY_BLOCK' };
  if (!featureEnabled || !rolloutEnabled) return { allowed: false, reason: 'FEATURE_NOT_ENABLED' };
  return { allowed: true, reason: 'FINAL_SIDE_EFFECT_ALLOWED' };
}

export function buildShadowEnvelope({
  traceId,
  versionFingerprint,
  syntheticKey,
  inputHash,
  featureKey,
} = {}) {
  if (!isSafeTraceId(traceId)) throw new Error('shadow requires a safe trace_id');
  if (!syntheticKey || !String(syntheticKey).startsWith('synthetic:')) throw new Error('shadow requires synthetic namespace');
  return {
    evidence_class: 'NO_SIDE_EFFECT_SHADOW',
    trace_id: traceId,
    version_fingerprint: redactText(versionFingerprint, 160),
    synthetic_namespace: syntheticKey,
    input_hash: inputHash || stableDigest(syntheticKey),
    feature_key: redactText(featureKey, 80),
    provider_side_effect: false,
    customer_state_mutation: false,
    cap_consumed: false,
    handoff_created: false,
  };
}

export function assertShadowIsolation(envelope) {
  const failures = [];
  if (envelope?.provider_side_effect) failures.push('PROVIDER_SIDE_EFFECT');
  if (envelope?.customer_state_mutation) failures.push('CUSTOMER_STATE_MUTATION');
  if (envelope?.cap_consumed) failures.push('CUSTOMER_CAP_CONSUMED');
  if (envelope?.handoff_created) failures.push('HANDOFF_CREATED');
  if (!String(envelope?.synthetic_namespace ?? '').startsWith('synthetic:')) failures.push('NON_SYNTHETIC_NAMESPACE');
  return { ok: failures.length === 0, failures };
}

export function assertFieldContinuity({ input, output, requiredFields = [] } = {}) {
  const failures = [];
  for (const field of requiredFields) {
    if (input?.[field] === undefined || input?.[field] === null) failures.push(`${field}:missing_input`);
    else if (output?.[field] !== input[field]) failures.push(`${field}:lost_or_changed`);
  }
  return { ok: failures.length === 0, failures };
}

export function makeFailureEnvelope({
  traceId,
  configVersion,
  disposition,
  classification,
  retryable = false,
  providerMessageId = null,
  errorCode = null,
} = {}) {
  return {
    ok: false,
    trace_id: isSafeTraceId(traceId) ? traceId : null,
    config_version: redactText(configVersion, 100),
    disposition: redactText(disposition, 80),
    classification,
    retryable: Boolean(retryable),
    provider_message_id: redactText(providerMessageId, 160) ?? null,
    error_code: redactText(errorCode, 80) ?? null,
    raw_error: undefined,
  };
}
