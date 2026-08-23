import assert from 'node:assert/strict';
import { isCanonicalInternalTraceId } from './prompt4-systemic-contract.mjs';

const LANGUAGE_MODES = new Set([
  'ENGLISH', 'BANGLA_SCRIPT', 'BANGLISH_LATIN', 'HINDI_SCRIPT',
  'HINDI_LATIN', 'MIXED', 'OTHER_SUPPORTED', 'UNKNOWN',
]);
const syntheticPhoneLikeTrace = `trc_${'9'.repeat(13)}_abcdef_abcdef123456`;

export function isSafeCandidateTrace(value) {
  return isCanonicalInternalTraceId(String(value || '').trim());
}

const isBangla = (value) => /[\u0980-\u09FF]/u.test(String(value || ''));
const isDevanagari = (value) => /[\u0900-\u097F]/u.test(String(value || ''));
const isLatin = (value) => /[A-Za-z]/.test(String(value || ''));
const banglishMarkers = new Set([
  'ami', 'amar', 'apni', 'tumi', 'kothay', 'koto', 'kivabe', 'ki', 'ta', 'er',
  'e', 'ache', 'nei', 'lagbe', 'chai', 'den', 'diben', 'korben', 'bolben',
  'order', 'bishoy', 'jonno', 'manush', 'dorkar', 'hobe', 'jacche', 'jabe',
  'parbo', 'parben', 'team-er', 'request-ta',
]);
const englishMarkers = new Set([
  'i', 'me', 'my', 'you', 'your', 'who', 'what', 'where', 'when', 'why', 'how',
  'are', 'is', 'am', 'can', 'could', 'would', 'please', 'need', 'want', 'help',
  'human', 'person', 'price', 'cost', 'stock', 'available', 'the', 'a', 'an',
  'our',
]);

export function detectLanguageMode(value, priorMode = '') {
  const text = String(value || '').normalize('NFC').trim();
  const lower = text.toLowerCase();
  const banglaCount = (text.match(/[\u0980-\u09FF]/gu) || []).length;
  const devanagariCount = (text.match(/[\u0900-\u097F]/gu) || []).length;
  const latinCount = (text.match(/[A-Za-z]/g) || []).length;
  const tokens = lower.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/).filter(Boolean);
  const prior = LANGUAGE_MODES.has(String(priorMode || '').toUpperCase())
    ? String(priorMode).toUpperCase() : '';

  if (/\b(?:reply|answer|respond)\s+(?:in\s+)?(?:bangla|bengali)\b/i.test(text)
    || /বাংলা.*(?:উত্তর|বল|লিখ)/u.test(text)) {
    return { mode: 'BANGLA_SCRIPT', confidence: 1, source: 'explicit_current_turn' };
  }
  if (/\b(?:reply|answer|respond)\s+in\s+english\b/i.test(text)
    || /ইংরেজি.*(?:উত্তর|বল|লিখ)/u.test(text)) {
    return { mode: 'ENGLISH', confidence: 1, source: 'explicit_current_turn' };
  }
  if (!text || (tokens.length <= 2 && /^(?:ok|okay|k|yes|no|thanks|thx|👍|👌|🙂)$/iu.test(text))) {
    return prior
      ? { mode: prior, confidence: 0.25, source: 'recent_language_tiebreaker' }
      : { mode: 'UNKNOWN', confidence: 0.1, source: 'undetermined' };
  }
  if (banglaCount > 0 && latinCount > 0 && latinCount >= 8 && banglaCount >= 3) {
    return { mode: 'MIXED', confidence: 0.85, source: 'current_turn_script' };
  }
  if (banglaCount > 0) return { mode: 'BANGLA_SCRIPT', confidence: 0.98, source: 'current_turn_script' };
  if (devanagariCount > 0) return { mode: 'HINDI_SCRIPT', confidence: 0.98, source: 'current_turn_script' };

  const banglishScore = tokens.filter((token) => banglishMarkers.has(token)).length;
  const englishScore = tokens.filter((token) => englishMarkers.has(token)).length;
  if (banglishScore > 0 && banglishScore >= englishScore) {
    return { mode: 'BANGLISH_LATIN', confidence: 0.88, source: 'current_turn_lexicon' };
  }
  if (latinCount > 0) {
    return { mode: 'ENGLISH', confidence: Math.min(0.95, 0.55 + englishScore * 0.08), source: 'current_turn_lexicon' };
  }
  return { mode: 'OTHER_SUPPORTED', confidence: 0.5, source: 'current_turn_script' };
}

export function customerFallback(mode, kind = 'semantic') {
  const normalized = String(mode || 'UNKNOWN').toUpperCase();
  if (kind === 'handoff_unavailable') {
    if (normalized === 'BANGLA_SCRIPT' || normalized === 'MIXED') {
      return 'দুঃখিত, এখনই আমাদের টিমের সঙ্গে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।';
    }
    if (normalized === 'BANGLISH_LATIN') {
      return 'Dukkhito, ekhoni amader team-er shathe jogajog kora jacche na. Doya kore abar chesta korun.';
    }
    return 'I could not connect you with our team right now. Please try again.';
  }
  if (normalized === 'BANGLA_SCRIPT' || normalized === 'MIXED') {
    return 'এই পণ্যটির বিষয়ে আমার কাছে এখনো নিশ্চিত তথ্য নেই। টিমের নিশ্চিতকরণের জন্য আপনার অনুরোধটি নথিভুক্ত করেছি; এর মধ্যে অন্য প্রশ্নে আপনাকে সাহায্য করতে পারি।';
  }
  if (normalized === 'BANGLISH_LATIN') {
    return 'Ei product-er bishoye amar kache ekhono nishchit tothyo nei. Team-er confirmation-er jonno apnar request-ta record korechi; er moddhe onno proshne shahajjo korte pari.';
  }
  return 'I don’t have confirmed information for that item yet. I’ve recorded your request for team confirmation, and I can still help with other questions.';
}

export function assertLanguageOutput(mode, output) {
  const normalized = String(mode || 'UNKNOWN').toUpperCase();
  const text = String(output || '');
  if (normalized === 'ENGLISH') return isLatin(text) && !isBangla(text) && !isDevanagari(text);
  if (normalized === 'BANGLA_SCRIPT') return isBangla(text);
  if (normalized === 'BANGLISH_LATIN') {
    return isLatin(text) && !isBangla(text) && !isDevanagari(text)
      && /\b(?:ami|amar|apni|kivabe|ache|nei|jonno|team-er|request-ta|korte|korben|check|confirm)\b/i.test(text);
  }
  if (normalized === 'MIXED') return isBangla(text) && isLatin(text);
  if (normalized === 'HINDI_SCRIPT') return isDevanagari(text);
  if (normalized === 'HINDI_LATIN') return isLatin(text) && !isBangla(text) && !isDevanagari(text);
  return true;
}

export function simulateBufferWinner({ event, priorMode = '' } = {}) {
  const source = { ...event };
  const row = {
    id: 1,
    wa_id: source.wa_id,
    content: JSON.stringify({ v: 1, ...source }),
  };
  const parsed = JSON.parse(row.content);
  const trace = isSafeCandidateTrace(parsed.trace_id) ? parsed.trace_id : '';
  if (!trace || !parsed.config_version || !parsed.business_scope_key || !parsed.recipient_key) {
    throw new Error('P4_TRACE_CONTRACT_INVALID');
  }
  return {
    trace_id: trace,
    config_version: parsed.config_version,
    business_scope_key: parsed.business_scope_key,
    recipient_key: parsed.recipient_key,
    language: detectLanguageMode(parsed.text, priorMode),
  };
}

export function buildHandoffSurface({ mode, businessScope = 'business:current', traceId, adminId, customerKey, existingActive = false, operatorVerified = true, providerOutcome = 'not_attempted' }) {
  let hash = 0x811c9dc5;
  for (const ch of `${businessScope}|${traceId}`) { hash ^= ch.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  const caseRef = `HND-${(hash >>> 0).toString(16).padStart(8, '0')}`;
  const collision = Boolean(adminId && customerKey && String(adminId) === String(customerKey));
  const ackNeeded = !existingActive;
  const operatorAlertAllowed = Boolean(adminId && operatorVerified && !collision && ackNeeded);
  const customerText = ackNeeded ? customerFallback(mode) : '';
  const operatorText = operatorAlertAllowed
    ? `Human support requested | Case: ${caseRef} | Reason: CUSTOMER_REQUESTED_HUMAN | Customer language: ${mode} | Status: Waiting for human | Action: Review the handoff queue.`
    : '';
  const alertStatus = !ackNeeded
    ? 'DEDUPED_ACTIVE_CASE'
    : collision
      ? 'SUPPRESSED_RECIPIENT_COLLISION'
      : !adminId
        ? 'DESTINATION_MISSING'
        : !operatorVerified
          ? 'DESTINATION_UNVERIFIED'
          : providerOutcome === 'accepted'
            ? 'SUBMITTED'
            : providerOutcome === 'failed'
              ? 'PROVIDER_FAILED'
              : 'PENDING';
  return {
    caseRef,
    collision,
    ackNeeded,
    operatorAlertAllowed,
    alertStatus,
    ownerActive: Boolean(existingActive),
    customerText,
    operatorText,
    customerRecipient: customerKey,
    operatorRecipient: operatorAlertAllowed ? `admin:${businessScope}` : null,
  };
}

export function isActiveHandoffRecord(prior = {}) {
  const status = String(prior?.status || '').trim().toUpperCase();
  const activeStates = new Set(['QUEUED', 'ASSIGNED', 'ACKNOWLEDGED', 'HUMAN_ACTIVE']);
  const terminalStates = new Set(['RESOLVED', 'BOT_RESUMED', 'CLOSED', 'CANCELLED']);
  const hasTerminalEvidence = terminalStates.has(status)
    || Boolean(String(prior?.resolved_at || '').trim());
  return activeStates.has(status) && !hasTerminalEvidence;
}

export function duplicateHandoffAcknowledgement(languageMode = 'ENGLISH') {
  const mode = String(languageMode || 'ENGLISH').trim().toUpperCase();
  if (mode === 'BANGLA_SCRIPT' || mode === 'MIXED') {
    return 'আপনার মানব সহায়তার অনুরোধটি ইতোমধ্যে অপেক্ষমাণ আছে। টিমের একজন সদস্য এটি পর্যালোচনা করবেন।';
  }
  if (mode === 'BANGLISH_LATIN') {
    return 'Apnar human help-er request-ta already queue-te ache. Team-er ekjon member eta review korben.';
  }
  return 'Your request for human assistance is already queued. A team member will review it.';
}

export function authoritativeCatalogCount({ products = [], languageMode = 'ENGLISH' } = {}) {
  const approved = Array.isArray(products)
    ? products.filter((product) => product && product.active !== false
      && String(product.id || '').trim() && String(product.name || '').trim())
    : [];
  const count = approved.length;
  const mode = String(languageMode || 'ENGLISH').trim().toUpperCase();
  if (mode === 'BANGLA_SCRIPT' || mode === 'MIXED') {
    return { count, text: `আমাদের অনুমোদিত পণ্য তালিকায় বর্তমানে ${count}টি পণ্য আছে।` };
  }
  if (mode === 'BANGLISH_LATIN') {
    return { count, text: `Amader approved product list-e ekhon ${count} ta product ache.` };
  }
  return { count, text: `We currently have ${count} product${count === 1 ? '' : 's'} listed in our approved product source.` };
}

export function handoffOwnershipTransition({ action = 'request', nowMs = 1_000, prior = {} } = {}) {
  const activePause = Number(prior.paused_until || 0) > nowMs
    && ['handoff', 'manual_reply', 'admin'].includes(String(prior.pause_reason || '').toLowerCase());
  if (action === 'assign' || action === 'ack') {
    return { status: action === 'assign' ? 'ASSIGNED' : 'ACKNOWLEDGED', pause_reason: 'handoff', paused_until: nowMs, owner_active: true };
  }
  if (action === 'resolve' || action === 'resume') {
    return { status: action === 'resolve' ? 'RESOLVED' : 'BOT_RESUMED', pause_reason: '', paused_until: 0, owner_active: false };
  }
  return { status: 'QUEUED', pause_reason: activePause ? String(prior.pause_reason) : '', paused_until: activePause ? Number(prior.paused_until) : 0, owner_active: activePause };
}

export function assertCleanCustomerSurface(value) {
  return !/(?:intent|config|trace|workflow|node|execution|debug|stack|error telemetry)\s*=/i.test(String(value || ''));
}

export function buildGlobalErrorAlertDecision({ config = {}, duplicate = false } = {}) {
  const verified = String(config.operatorAlertDestinationVerified || '').trim().toLowerCase() === 'true';
  const operatorWaId = String(config.operatorAlertWaId || '').trim();
  const destinationConfigured = Boolean(verified && operatorWaId && config.phoneNumberId);
  const dispatch = destinationConfigured && !duplicate;
  return {
    dispatch,
    operatorAlertAllowed: destinationConfigured,
    channel: destinationConfigured ? 'WHATSAPP_SAME_DOMAIN' : 'NONE',
    suppressionReason: !verified
      ? 'NO_VERIFIED_OPERATOR_DESTINATION'
      : !destinationConfigured
        ? 'INCOMPLETE_OPERATOR_DESTINATION'
        : duplicate ? 'SUPPRESSED_DUPLICATE' : '',
  };
}

export function runCandidateStabilizationTests() {
  const results = [];
  const run = (id, fn) => { fn(); results.push(id); };
  const event = {
    wa_id: 'synthetic-customer-a',
    trace_id: 'trc_p4acceptance_20260816_abcdef123456',
    config_version: 'cfg-synthetic-20260817',
    business_scope_key: 'business:current',
    recipient_key: 'wa:synthetic-customer-a',
    text: 'Who are you?',
  };

  run('TRACE-A-01', () => assert.equal(isSafeCandidateTrace(event.trace_id), true));
  run('TRACE-A-02', () => assert.equal(isSafeCandidateTrace(syntheticPhoneLikeTrace), false));
  run('TRACE-A-03', () => assert.deepEqual(simulateBufferWinner({ event }).trace_id, event.trace_id));
  run('TRACE-A-04', () => assert.equal(simulateBufferWinner({ event }).config_version, event.config_version));
  run('TRACE-A-05', () => assert.equal(simulateBufferWinner({ event }).business_scope_key, event.business_scope_key));
  run('TRACE-A-06', () => assert.equal(simulateBufferWinner({ event }).recipient_key, event.recipient_key));
  run('TRACE-A-07', () => assert.throws(() => simulateBufferWinner({ event: { ...event, trace_id: '' } }), /P4_TRACE_CONTRACT_INVALID/));
  run('TRACE-A-08', () => assert.notEqual(simulateBufferWinner({ event }).trace_id, simulateBufferWinner({ event: { ...event, trace_id: 'trc_otherevent_20260817_abcdef654321', recipient_key: 'wa:synthetic-customer-b' } }).trace_id));
  run('TRACE-A-09', () => assert.equal(isSafeCandidateTrace('wamid.syntheticABC123=='), false));

  run('LANG-B-01', () => assert.equal(detectLanguageMode('Who are you?').mode, 'ENGLISH'));
  run('LANG-B-02', () => assert.equal(detectLanguageMode('আপনি কে?').mode, 'BANGLA_SCRIPT'));
  run('LANG-B-03', () => assert.equal(detectLanguageMode('amar order kothay?').mode, 'BANGLISH_LATIN'));
  run('LANG-B-04', () => assert.equal(detectLanguageMode('price ta koto?').mode, 'BANGLISH_LATIN'));
  run('LANG-B-05', () => assert.equal(detectLanguageMode('Reply in Bangla').mode, 'BANGLA_SCRIPT'));
  run('LANG-B-06', () => assert.equal(detectLanguageMode('ok', 'BANGLA_SCRIPT').source, 'recent_language_tiebreaker'));
  run('LANG-B-07', () => assert.equal(assertLanguageOutput('ENGLISH', 'আমি সাহায্য করতে পারি।'), false));
  run('LANG-B-08', () => assert.equal(assertLanguageOutput('BANGLA_SCRIPT', customerFallback('BANGLA_SCRIPT')), true));
  run('LANG-B-09', () => assert.equal(assertLanguageOutput('BANGLISH_LATIN', customerFallback('BANGLISH_LATIN')), true));
  run('LANG-B-10', () => assert.equal(customerFallback('ENGLISH').includes('trace'), false));

  const collision = buildHandoffSurface({ mode: 'ENGLISH', traceId: event.trace_id, adminId: 'synthetic-customer-a', customerKey: 'synthetic-customer-a' });
  run('HANDOFF-C-01', () => assert.equal(collision.collision, true));
  run('HANDOFF-C-02', () => assert.equal(collision.operatorAlertAllowed, false));
  run('HANDOFF-C-03', () => assert.equal(collision.customerText.includes('intent='), false));
  run('HANDOFF-C-04', () => assert.equal(collision.customerText.includes('trace='), false));
  run('HANDOFF-C-05', () => assert.equal(collision.operatorText, ''));
  run('HANDOFF-C-06', () => assert.equal(buildHandoffSurface({ mode: 'BANGLA_SCRIPT', traceId: event.trace_id, adminId: 'synthetic-admin', customerKey: 'synthetic-customer-a' }).customerText.includes('নথিভুক্ত'), true));
  run('HANDOFF-C-07', () => assert.equal(buildHandoffSurface({ mode: 'BANGLISH_LATIN', traceId: event.trace_id, adminId: 'synthetic-admin', customerKey: 'synthetic-customer-a' }).customerText.includes('record'), true));
  run('HANDOFF-C-08', () => assert.equal(buildHandoffSurface({ mode: 'ENGLISH', traceId: event.trace_id, adminId: 'synthetic-admin', customerKey: 'synthetic-customer-a' }).operatorRecipient, 'admin:business:current'));
  run('HANDOFF-C-09', () => assert.equal(buildHandoffSurface({ mode: 'ENGLISH', traceId: event.trace_id, adminId: 'synthetic-admin', customerKey: 'synthetic-customer-a', existingActive: true }).ackNeeded, false));
  run('HANDOFF-C-10', () => assert.equal(buildHandoffSurface({ mode: 'ENGLISH', traceId: event.trace_id, adminId: 'synthetic-admin', customerKey: 'synthetic-customer-a', existingActive: true }).operatorAlertAllowed, false));

  run('ERROR-SURFACE-01', () => {
    const decision = buildGlobalErrorAlertDecision({ config: { adminWaId: 'synthetic-customer-a', phoneNumberId: 'synthetic-phone' } });
    assert.equal(decision.dispatch, false);
    assert.equal(decision.suppressionReason, 'NO_VERIFIED_OPERATOR_DESTINATION');
  });
  run('ERROR-SURFACE-02', () => {
    const decision = buildGlobalErrorAlertDecision({ config: { operatorAlertDestinationVerified: 'true', operatorAlertWaId: 'synthetic-operator', phoneNumberId: 'synthetic-phone' } });
    assert.equal(decision.dispatch, true);
    assert.equal(decision.channel, 'WHATSAPP_SAME_DOMAIN');
  });

  return { test: 'Prompt-4 bounded candidate stabilization', passed: results.length, failed: 0, tests: results, evidence_level: 'OFFLINE_FIXTURE', side_effects: false };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCandidateStabilizationTests(), null, 2));
}
