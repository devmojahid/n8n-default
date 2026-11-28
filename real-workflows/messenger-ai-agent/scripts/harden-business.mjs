/** Apply bounded business-rule fixes to an already cloned Messenger workflow. No I/O. */
export function hardenBusiness(workflow) {
  const modified = new Set();
  const node = id => {const n=workflow.nodes.find(n=>n.name.startsWith(id+' ·'));if(!n)throw new Error('Missing node '+id);return n;};
  const replace = (id,from,to) => {const n=node(id);if(!n.parameters.jsCode.includes(from))throw new Error('Unexpected source in '+n.name+': '+from.slice(0,60));n.parameters.jsCode=n.parameters.jsCode.replace(from,to);modified.add(n.name);};
  const keys = ['botOn','messengerOn','messengerPageId','messengerGraphApiVersion','messengerAdminPsid','messengerWebhookPath','configVersion','config_version','defaultLanguage','maxReplyChars','memoryWindow','typingIndicatorOn','markReadOn','quickRepliesOn','spamFilterOn','adminCommandsOn','escalationOn','confidenceThreshold','messagingWindowHours','minReplyDelaySeconds','maxReplyDelaySeconds','leaseSeconds','bufferSeconds','businessName','businessInfo','botName','chatModel','utilityModel','adminCommandPrefix','optOutKeywords','optInKeywords','optOutConfirmText','optInConfirmText','handoffKeywords','handoffAckText','handoffPauseMinutes','ownerPauseMinutes','pauseOnOwnerReply','agentFallbackText','unsupportedMediaText','maxMsgsPerCustomerPerDay','globalDailySendCap'];
  replace('14','const sensitiveConfigKey =',`const publicConfigKeys = new Set(${JSON.stringify(keys)});\nconst sensitiveConfigKey =`);
  replace('14',"if (!key || key.startsWith('__') || key === 'sheetId' || sensitiveConfigKey.test(key)) continue;",'if (!publicConfigKeys.has(key) || sensitiveConfigKey.test(key)) continue;');
  replace('22','q.startsWith(prefix)',"text.toLowerCase().startsWith(prefix)");
  replace('26',"const match=text.match(/^#\\s*(confirm\\s+off|off|on|pause|resume|handoff|status)(?:\\s+(.+))?$/i);", "const configuredPrefix=String((j.cfg||{}).adminCommandPrefix||'#');\n  const commandText=text.startsWith(configuredPrefix)?text.slice(configuredPrefix.length).trim():'';\n  const match=commandText.match(/^(confirm\\s+off|off|on|pause|resume|handoff|status)(?:\\s+(.+))?$/i);");
  replace('22',"const paused=state.ai_enabled===false || (Date.parse(String(state.paused_until || ''))>Date.now());", "const legacyHandoff=['handoff','handoff_pending'].includes(String(state.pause_reason||''));\n  const pauseEnabled=String(state.pause_reason||'')==='manual_reply' ? String(cfg.pauseOnOwnerReply).toLowerCase()==='true'&&Number(cfg.ownerPauseMinutes||0)>0 : legacyHandoff ? cfg.escalationOn===true&&Number(cfg.handoffPauseMinutes||0)>0 : true;\n  const paused=(!legacyHandoff&&state.ai_enabled===false) || (pauseEnabled&&Date.parse(String(state.paused_until || ''))>Date.now());");
  replace('22',"reply=String(cfg.unsupportedMediaText || '');", "reply='I can help with text messages here. Please describe the image, audio, or file in text.';");
  replace('74','for(const row of Array.isArray(cfg.quickReplies)?cfg.quickReplies:[])','for(const row of cfg.quickRepliesOn===true&&Array.isArray(cfg.quickReplies)?cfg.quickReplies:[])');
  replace('19',"const products = (Array.isArray(cfg.products) ? cfg.products : []).slice(0,40)","const active = row => row && (row.active===true || String(row.active).toLowerCase()==='true');\n  const products = (Array.isArray(cfg.products) ? cfg.products : []).filter(active).slice(0,40)");
  replace('19',"const faq = (Array.isArray(cfg.knowledge) ? cfg.knowledge : []).slice(0,40)","const faq = (Array.isArray(cfg.knowledge) ? cfg.knowledge : []).filter(active).slice(0,40)");
  replace('31','const allowed=j.operator_alert_allowed===true', 'const allowed=cfg.escalationOn===true&&cfg.botOn===true&&cfg.messengerOn===true&&j.operator_alert_allowed===true');
  replace('42','const needs=modelError||unsafe||model.needs_human===true||(Number.isFinite(confidence)&&confidence<Number(cfg.confidenceThreshold || 0.5));','const requiresFallback=modelError||unsafe||model.needs_human===true||(Number.isFinite(confidence)&&confidence<Number(cfg.confidenceThreshold || 0.5));\n  const needs=requiresFallback&&cfg.escalationOn===true;');
  replace('42',"const reply=clean(needs?fallback:raw,", "const reply=clean(needs?fallback:requiresFallback?String(cfg.agentFallbackText||'I could not confidently answer that. Please rephrase your question.'):raw,");
  replace('91',"const today=new Date().toISOString().slice(0,10);", "const today=$now.toFormat('yyyy-MM-dd');");
  replace('91',"String(r.wa_id||'')==='__global__'", "String(r.wa_id||'')==='messenger:'+String((sources[0]||{}).page_id||'')+':global'");
  replace('91',"const pauseActive=until>Date.now();", "const cfg=source.cfg||{};\n  const legacyHandoff=['handoff','handoff_pending'].includes(String(state.pause_reason||''));\n  const pauseEnabled=String(state.pause_reason||'')==='manual_reply' ? String(cfg.pauseOnOwnerReply).toLowerCase()==='true'&&Number(cfg.ownerPauseMinutes||0)>0 : legacyHandoff ? cfg.escalationOn===true&&Number(cfg.handoffPauseMinutes||0)>0 : true;\n  const pauseActive=pauseEnabled&&until>Date.now();");
  replace('91','state.ai_enabled===false||pauseActive||source.handoff_active===true',"(!legacyHandoff&&state.ai_enabled===false)||pauseActive||(cfg.escalationOn===true&&source.handoff_active===true)");
  replace('91','  const cfg=source.cfg||{};\n  const perCustomerCap','  const perCustomerCap');
  replace('91','const veto=source.send_allowed!==true || blocked || customerCapped || globalCapped;',"const configBlocked=cfg.botOn!==true||cfg.messengerOn!==true||(source.action==='handoff'&&cfg.escalationOn!==true);\n  const veto=source.send_allowed!==true || configBlocked || blocked || customerCapped || globalCapped;");
  replace('91',":blocked?'FINAL_STATE_OR_OWNER_VETO'",":configBlocked?'CONFIG_SWITCH_OFF':blocked?'FINAL_STATE_OR_OWNER_VETO'");
  for(const id of ['90b','55b']) {
    const n=node(id);for(const f of n.parameters.filters.conditions)if(f.keyName==='wa_id')f.keyValue="={{ 'messenger:' + $json.page_id + ':global' }}";
    if(n.parameters.columns)n.parameters.columns.value.wa_id="={{ 'messenger:' + $json.page_id + ':global' }}";
    modified.add(n.name);
  }
  // Final state read replaces input; resolve the Page from the single configured Page envelope.
  node('90b').parameters.filters.conditions[0].keyValue="={{ 'messenger:' + $('25 · Build Send Envelope').all()[0].json.page_id + ':global' }}";
  const handoff=node('29').parameters.columns.value;
  const canPause="($json.cfg||{}).escalationOn===true && Number(($json.cfg||{}).handoffPauseMinutes||0)>0 && $json.operator_alert_allowed===true";
  handoff.paused_until=`={{ (${canPause}) ? $now.plus({minutes: Math.min(1440, Number($json.cfg.handoffPauseMinutes))}).toISO() : '' }}`;
  handoff.pause_reason=`={{ (${canPause}) ? 'handoff' : '' }}`;
  delete handoff.ai_enabled;modified.add(node('29').name);
  node('56').parameters.columns.value.handled_by="={{ $json.needs_human ? 'handoff' : ($json.deterministic_reply || $json.intent === 'quick' ? 'deterministic' : ($json.action === 'admin' ? 'admin' : ($json.control_reply ? 'control' : 'ai'))) }}";modified.add(node('56').name);
  return [...modified];
}
