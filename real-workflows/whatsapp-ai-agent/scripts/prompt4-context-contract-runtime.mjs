// PROMPT-4 Final Pre-Acceptance Repair — runtime fixture for the contextContract reference defect.
// Executes the EXACT makeContext + assertContext logic from the RF1 turn-context guard nodes
// (lease / state-recheck / ownership-veto all share this code) to prove the out-of-scope bare
// `contextContractVersion` reference no longer throws ReferenceError at runtime.
//
// Run: node real-workflows/whatsapp-ai-agent/scripts/prompt4-context-contract-runtime.mjs
// Evidence level: OFFLINE_FIXTURE (no n8n write, no provider/customer side effect, no Data Table mutation).

const makeContext = (source) => {
  const src = source && typeof source === 'object' ? source : {};
  const cfg = src.cfg && typeof src.cfg === 'object' ? src.cfg : {};
  const contextContractVersion = String(src.context_contract_version || cfg.context_contract_version || '').trim();
  const traceId = String(src.trace_id || '').trim();
  const configVersion = String(src.config_version || cfg.config_version || '').trim();
  const snapshotStatus = String(src.config_snapshot_status || cfg.config_snapshot_status || '').trim();
  const snapshotId = String(src.config_snapshot_id || cfg.config_snapshot_id || configVersion).trim();
  const businessScopeKey = String(src.business_scope_key || '').trim();
  const customerKey = String(src.customer_key || src.wa_id || '').trim();
  const recipientKey = String(src.recipient_key || '').trim();
  const phoneNumberId = String(src.phone_number_id || '').trim();
  const inboundMessageId = String(src.inbound_message_id || src.last_wamid || src.wamid || '').trim();
  const currentTurnId = String(src.current_turn_id || (traceId ? 'turn_' + traceId : '')).trim();
  return {
    trace_id: traceId,
    context_contract_version: contextContractVersion,
    config_version: configVersion,
    config_snapshot_status: snapshotStatus,
    config_snapshot_id: snapshotId,
    business_scope_key: businessScopeKey,
    recipient_key: recipientKey,
    customer_key: customerKey,
    wa_id: String(src.wa_id || customerKey).trim(),
    phone_number_id: phoneNumberId,
    inbound_message_id: inboundMessageId,
    current_turn_id: currentTurnId,
    language_mode: String(src.language_mode || 'UNKNOWN').toUpperCase(),
    language_confidence: Number(src.language_confidence || 0),
    language_source: String(src.language_source || ''),
    opt_out_active: Boolean(src.opt_out_active || src.state?.opt_out),
    handoff_active: Boolean(src.handoff_active || src.state?.handoff_active),
    ownership_veto: Boolean(src.ownership_veto),
    handoff_case_id: String(src.handoff_case_id || src.handoff_case_ref || '').slice(0, 160)
  };
};
const assertContext = (ctx, label) => {
  const traceFormatValid = /^trc_[a-z0-9]+_[a-z0-9]{1,24}_[a-z0-9]{6,24}$/.test(String(ctx.trace_id || '').trim());
  const contextContractValid = ctx.context_contract_version === 'P4-TURN-CONTEXT-1'
    && traceFormatValid
    && Boolean(ctx.trace_id)
    && ctx.current_turn_id === 'turn_' + ctx.trace_id;
  const ok = contextContractValid
    && Boolean(ctx.config_version)
    && ctx.config_version !== 'legacy-unpinned'
    && ctx.config_snapshot_status === 'ACTIVE_SNAPSHOT'
    && ctx.config_snapshot_id === ctx.config_version
    && ctx.business_scope_key === 'business:current'
    && Boolean(ctx.customer_key)
    && Boolean(ctx.phone_number_id)
    && Boolean(ctx.current_turn_id)
    && ctx.recipient_key === 'wa:' + ctx.customer_key
    && Object.prototype.hasOwnProperty.call(ctx, 'language_mode');
  if (!ok) throw new Error(label + ':P4_TURN_CONTEXT_INVALID');
  return ctx;
};

let passed = 0, failed = 0;
const check = (name, fn) => {
  try { fn(); console.log('PASS  ' + name); passed++; }
  catch (e) { console.log('FAIL  ' + name + ' -> ' + e.message); failed++; }
};

const validSource = {
  context_contract_version: 'P4-TURN-CONTEXT-1',
  trace_id: 'trc_waope_20260817_a1b2c3d4',
  config_version: 'cfg-msxdqhfg-39fa744d',
  config_snapshot_status: 'ACTIVE_SNAPSHOT',
  config_snapshot_id: 'cfg-msxdqhfg-39fa744d',
  business_scope_key: 'business:current',
  wa_id: '8801888176287',
  customer_key: '8801888176287',
  recipient_key: 'wa:8801888176287',
  phone_number_id: 'PHONE123',
  current_turn_id: 'turn_trc_waope_20260817_a1b2c3d4',
  language_mode: 'BANGLISH'
};

// A: previously crashed with ReferenceError: contextContractVersion is not defined (line 41).
check('A: assertContext passes for valid turn (no ReferenceError)', () => {
  const ctx = assertContext(makeContext(validSource), 'TEST');
  if (ctx.context_contract_version !== 'P4-TURN-CONTEXT-1') throw new Error('contract version lost');
});
check('B: assertContext rejects wrong contract version', () => {
  let threw = false;
  try { assertContext(makeContext({ ...validSource, context_contract_version: 'P3-OLD' }), 'TEST'); }
  catch (e) { threw = true; }
  if (!threw) throw new Error('should have thrown P4_TURN_CONTEXT_INVALID');
});
check('C: assertContext rejects missing trace_id', () => {
  let threw = false;
  try { assertContext(makeContext({ ...validSource, trace_id: '' }), 'TEST'); }
  catch (e) { threw = true; }
  if (!threw) throw new Error('should have thrown P4_TURN_CONTEXT_INVALID');
});
check('D: assertContext rejects legacy-unpinned config_version', () => {
  let threw = false;
  try { assertContext(makeContext({ ...validSource, config_version: 'legacy-unpinned' }), 'TEST'); }
  catch (e) { threw = true; }
  if (!threw) throw new Error('should have thrown P4_TURN_CONTEXT_INVALID');
});

console.log('\nRESULT: passed=' + passed + ' failed=' + failed);
process.exit(failed === 0 ? 0 : 1);
