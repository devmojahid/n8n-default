// Section 2 — Facebook comments + Messenger: intake, gate, AI agent (KB-grounded), reply/handover, leads, logs.
import { CRED, APP_ID, DOC_ID, OP, ifParams, switchParams, sheetRead, sheetWrite, graph, tgSend, SHEET_ID } from './lib.mjs';

const C = "$('Read Config (Meta)').first().json";
const EV = "$('Event Type').item.json";
const R = "$('Live Mode? (Reply)').item.json";
const H = "$('Handover Details').item.json";
const AI = "$('Build AI Input').item.json";
const NOW = "={{ $now.setZone('Asia/Dhaka').toISO() }}";
const LIVE = `={{ String(${C}.liveMode).trim().toUpperCase() === 'TRUE' }}`;
const INBOX = `'https://business.facebook.com/latest/inbox/all?asset_id=' + ${C}.pageId`;

const NORMALIZE = `// Why Code: one Meta webhook can carry several entries, each with messaging[] and changes[] arrays of
// different shapes; flattening them into one clean item per event (plus the gate decision) needs loops.
const cfg = $('Read Config (Meta)').first().json;
const pageId = String(cfg.pageId || '').trim();
const testers = String(cfg.testerIds || '').split(',').map((s) => s.trim()).filter(Boolean);
const aiOn = String(cfg.aiEnabled).trim().toUpperCase() !== 'FALSE';
const releaseH = Number(cfg.handoverReleaseHours || 24);
const now = DateTime.now();
const openHandover = new Set();
for (const h of $('Read Handover List').all()) {
  const r = h.json || {};
  if (String(r.status || '').trim().toLowerCase() !== 'open' || !r.customer_id) continue;
  const opened = DateTime.fromISO(String(r.opened_at || ''));
  if (!opened.isValid || opened.plus({ hours: releaseH }) > now) openHandover.add(String(r.customer_id));
}
const gate = (ev) => {
  ev.in_handover = openHandover.has(ev.customer_id);
  ev.skip_reason = !aiOn ? 'ai_disabled' : (testers.length && !testers.includes(ev.customer_id)) ? 'not_tester' : ev.in_handover ? 'in_handover' : !ev.text ? 'empty_text' : '';
  ev.should_answer = ev.skip_reason === '';
  return { json: ev };
};
const out = [];
for (const item of $('Facebook Trigger').all()) {
  const body = item.json.body ?? item.json;
  const entries = Array.isArray(body.entry) ? body.entry : [body];
  for (const e of entries) {
    if (String(e.id) !== pageId) continue; // other pages are ignored
    for (const m of e.messaging || []) {
      const msg = m.message || {};
      if (msg.is_echo) {
        out.push({ json: { event: 'echo', human: !msg.app_id, channel: 'messenger', customer_id: String(m.recipient?.id || ''), message_id: msg.mid || '', text: msg.text || '' } });
        continue;
      }
      if (!msg.mid && !m.postback) continue; // reads, deliveries, reactions
      const att = (msg.attachments || []).map((a) => a.type).join(',');
      const text = msg.text || m.postback?.title || (att ? '[customer sent: ' + att + ']' : '');
      out.push(gate({ event: 'message', channel: 'messenger', customer_id: String(m.sender?.id || ''), customer_name: '',
        message_id: msg.mid || ('pb_' + m.sender?.id + '_' + m.timestamp), comment_id: '', post_id: '', text }));
    }
    for (const c of e.changes || []) {
      const v = c.value || {};
      if (c.field !== 'feed' || v.item !== 'comment' || v.verb !== 'add') continue;
      if (String(v.from?.id || '') === pageId) continue; // our own replies
      out.push(gate({ event: 'comment', channel: 'comment', customer_id: String(v.from?.id || ''), customer_name: v.from?.name || '',
        message_id: String(v.comment_id || ''), comment_id: String(v.comment_id || ''), post_id: String(v.post_id || ''), text: String(v.message || '').trim() }));
    }
  }
}
return out;`;

const SYSTEM = `=You are the customer assistant of "{{ ${C}.pageName }}", an electric bike (e-bike) seller in Cumilla, Bangladesh.
Now: {{ $now.setZone('Asia/Dhaka').toFormat('cccc d LLLL yyyy, HH:mm') }} (Asia/Dhaka).

TRUTH RULES — never break them:
1. Business facts (models, prices, specs, range, battery, stock, colours, warranty, delivery, payment, EMI, address, hours, policies) come ONLY from the tools Get_Product_Catalog, Get_FAQ_Answers and Get_Business_Policies. Call the right tool before answering such a question. Copy numbers exactly; never guess, estimate or round.
2. If the tools do not contain the answer, do NOT invent one: set needs_human=true.
3. Web search is only for general knowledge (how e-bike batteries work, charging care, road rules). Never use the web for our prices, stock, offers or policies. If you used it, add "web" to used_sources and say it is general information.
4. Never promise discounts, gifts, delivery dates or anything not written in the tools.

LANGUAGE: answer in the customer's language. Bengali script → Bengali. English → English. Banglish (Bengali written in English letters) or mixed → Bengali script, unless the message is mostly English. Natural, polite, short (1-4 sentences). No markdown, at most one emoji.

CHANNEL: "comment" replies are PUBLIC — keep them brief, never ask for or repeat a phone number publicly; for orders/details invite them to message the Page. "messenger" is private — you may ask for name, phone and area to arrange a visit, test ride or order.

HANDOVER: set needs_human=true (reply may be empty) when the customer asks for a human/owner, complains, has a warranty/repair/payment problem, wants to negotiate price, the answer is missing from the tools, or you are not sure.

LEAD: lead.is_lead=true when the customer shows buying interest (price, availability, test ride, order, EMI, delivery to their area). Fill only what the customer actually said; never invent a name or phone.

confidence (0-1) = how sure you are the reply is correct AND fully supported by tool data. Simple greetings/thanks: 0.95 without tools.
Return ONLY the JSON object.`;

const USER = `={{ 'Channel: ' + $json.channel + '\\nCustomer name: ' + ($json.customer_name || 'unknown') + ($json.channel === 'comment' ? '\\nThe customer commented on this Facebook post of ours:\\n"""' + ($json.post_text || '(post text not available)') + '"""' : '') + '\\nCustomer message:\\n"""' + $json.text + '"""' }}`;

const SCHEMA = JSON.stringify({
  type: 'object',
  properties: {
    reply: { type: 'string', description: 'Message to send to the customer (empty if needs_human and nothing safe to say)' },
    language: { type: 'string', enum: ['bn', 'en'] },
    intent: { type: 'string', enum: ['greeting', 'product_question', 'price', 'availability', 'purchase', 'test_ride', 'delivery', 'payment', 'warranty_service', 'complaint', 'human_request', 'other'] },
    confidence: { type: 'number', minimum: 0, maximum: 1 },
    needs_human: { type: 'boolean' },
    handover_reason: { type: 'string' },
    used_sources: { type: 'array', items: { type: 'string', enum: ['KB_Products', 'KB_FAQ', 'Business_Doc', 'web', 'none'] } },
    lead: {
      type: 'object',
      properties: {
        is_lead: { type: 'boolean' }, customer_name: { type: 'string' }, phone: { type: 'string' },
        location: { type: 'string' }, interested_model: { type: 'string' }, requirements: { type: 'string' },
      },
      required: ['is_lead'],
    },
  },
  required: ['reply', 'language', 'intent', 'confidence', 'needs_human', 'used_sources', 'lead'],
}, null, 2);

export function build(wf) {
  const y = 1800;
  wf.sticky('Note · 2 Meta', [-460, y - 220], 4600, 1260,
    '## 2 · FACEBOOK COMMENTS + MESSENGER (AI core)\nFacebook Trigger (app *Sumato Automation*, signature checked) → only Page `pageId` → skip events already seen (no double replies) → **gate**: aiEnabled, testerIds, open handover → AI Agent answers from **KB_Products / KB_FAQ / Business Doc** (web only for general facts) → reply only if confident, else **handover** (Handover tab + Telegram + polite message). Leads → **Leads** tab (one row per customer). Every message in/out → **Conversations**. A human reply from the Page inbox pauses the AI for that customer.', 6);

  wf.add('Facebook Trigger', 'n8n-nodes-base.facebookTrigger', 1, [-400, y], {
    appId: APP_ID, object: 'page', fields: ['feed', 'messages', 'message_echoes', 'messaging_postbacks'], options: { includeValues: true },
  }, { credentials: CRED.fbApp, webhookId: 'sumato-meta-events' });
  wf.add('Read Config (Meta)', 'n8n-nodes-base.googleSheets', 4.7, [-180, y],
    sheetRead('Config', { options: { dataLocationOnSheet: { values: { rangeDefinition: 'specifyRangeA1', range: 'A1:Z2' } } } }),
    { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000, executeOnce: true });
  wf.add('Read Handover List', 'n8n-nodes-base.googleSheets', 4.7, [40, y], sheetRead('Handover'),
    { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000, executeOnce: true, alwaysOutputData: true });
  wf.add('Normalize Meta Event', 'n8n-nodes-base.code', 2, [260, y], { jsCode: NORMALIZE },
    { notes: 'Why Code: flatten Meta entry/messaging/changes arrays into one item per event + gate decision.' });
  wf.add('Skip Already Seen', 'n8n-nodes-base.removeDuplicates', 2, [480, y], {
    operation: 'removeItemsSeenInPreviousExecutions', dedupeValue: '={{ $json.event + ":" + $json.message_id }}', options: { historySize: 20000 },
  });
  wf.add('Event Type', 'n8n-nodes-base.switch', 3.2, [700, y], switchParams([
    ['human reply', [['={{ $json.event }}', OP.eq, 'echo'], ['={{ $json.human }}', OP.isTrue]]],
    ['message', [['={{ $json.event }}', OP.eq, 'message']]],
    ['comment', [['={{ $json.event }}', OP.eq, 'comment']]],
  ]));
  wf.add('Pause AI (Human Replied)', 'n8n-nodes-base.googleSheets', 4.7, [920, y - 180],
    sheetWrite('appendOrUpdate', 'Handover', {
      customer_id: '={{ $json.customer_id }}', source: 'messenger', status: 'open',
      reason: 'Page team replied manually in the inbox', opened_at: NOW, closed_at: '', last_question: '',
    }, ['customer_id']), { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000 });
  wf.add('Log Incoming', 'n8n-nodes-base.googleSheets', 4.7, [920, y],
    sheetWrite('append', 'Conversations', {
      timestamp: NOW, direction: 'in', channel: `={{ ${EV}.channel }}`, customer_id: `={{ ${EV}.customer_id }}`,
      customer_name: `={{ ${EV}.customer_name }}`, post_id: `={{ ${EV}.post_id }}`, comment_id: `={{ ${EV}.comment_id }}`,
      message_id: `={{ ${EV}.message_id }}`, text: `={{ String(${EV}.text).slice(0, 2000) }}`,
      action: `={{ ${EV}.should_answer ? 'received' : 'skipped: ' + ${EV}.skip_reason }}`, execution_id: '={{ $execution.id }}',
    }), { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000, onError: 'continueRegularOutput' });
  wf.add('Should AI Answer?', 'n8n-nodes-base.if', 2.2, [1140, y], ifParams([[`={{ ${EV}.should_answer }}`, OP.isTrue]]));
  wf.add('In Handover?', 'n8n-nodes-base.if', 2.2, [1360, y + 260], ifParams([[`={{ ${EV}.in_handover }}`, OP.isTrue]]));
  wf.add('Forward To Team (Handover Chat)', 'n8n-nodes-base.telegram', 1.2, [1580, y + 260],
    tgSend(`={{ ${C}.telegramChatId }}`, `={{ '💬 Customer in HUMAN HANDOVER wrote (AI is paused)\\nChannel: ' + ${EV}.channel + '\\nCustomer: ' + (${EV}.customer_name || '-') + ' (' + ${EV}.customer_id + ')\\n\\n"' + String(${EV}.text).slice(0, 800) + '"\\n\\nInbox: ' + ${INBOX} + '\\nWhen done: /resume ' + ${EV}.customer_id }}`),
    { credentials: CRED.telegram, onError: 'continueRegularOutput' });
  wf.add('Is Comment?', 'n8n-nodes-base.if', 2.2, [1360, y], ifParams([[`={{ ${EV}.channel }}`, OP.eq, 'comment']]));
  wf.add('Fetch Post Text', 'n8n-nodes-base.httpRequest', 4.4, [1580, y - 140],
    graph('GET', `{{ ${EV}.post_id }}`, C, { query: { fields: 'message,created_time,permalink_url' } }),
    { credentials: CRED.fbPage, onError: 'continueRegularOutput', retryOnFail: true, maxTries: 2, waitBetweenTries: 2000,
      notes: 'Why HTTP: Graph version from Config (FB node stops at v25.0). Reads the post the customer commented on so the AI answers about THAT post.' });

  wf.add('Build AI Input', 'n8n-nodes-base.set', 3.4, [1720, y], setFields({
    session_id: `={{ ${EV}.channel + ':' + ${EV}.customer_id }}`, channel: `={{ ${EV}.channel }}`,
    customer_id: `={{ ${EV}.customer_id }}`, customer_name: `={{ ${EV}.customer_name }}`,
    text: `={{ String(${EV}.text).slice(0, 2000) }}`, message_id: `={{ ${EV}.message_id }}`,
    comment_id: `={{ ${EV}.comment_id }}`, post_id: `={{ ${EV}.post_id }}`,
    post_text: `={{ ${EV}.channel === 'comment' ? String($json.message || '').slice(0, 1500) : '' }}`,
    post_url: `={{ ${EV}.channel === 'comment' ? ($json.permalink_url || '') : '' }}`,
  }));

  // ---- AI core ----
  wf.add('AI Agent', '@n8n/n8n-nodes-langchain.agent', 3.1, [1940, y], {
    promptType: 'define', text: USER, hasOutputParser: true, needsFallback: true,
    options: { systemMessage: SYSTEM, maxIterations: 6 },
  }, { onError: 'continueErrorOutput', retryOnFail: true, maxTries: 2, waitBetweenTries: 3000 });
  wf.add('OpenAI Chat Model', '@n8n/n8n-nodes-langchain.lmChatOpenAi', 1.3, [1600, y + 260], {
    model: { __rl: true, mode: 'id', value: `={{ ${C}.chatModel || 'gpt-6.1-sol' }}` },
    responsesApiEnabled: true,
    builtInTools: { webSearch: { searchContextSize: 'low' } },
    options: { maxTokens: 700, timeout: 60000, maxRetries: 2, promptCacheKey: 'sumato-assistant' },
  }, { credentials: CRED.openai });
  wf.add('OpenRouter Fallback Model', '@n8n/n8n-nodes-langchain.lmChatOpenRouter', 1, [1740, y + 260], {
    model: `={{ ${C}.fallbackModel || 'openai/gpt-5-mini' }}`, options: { maxTokens: 700, timeout: 60000 },
  }, { credentials: CRED.openrouter });
  wf.add('Conversation Memory', '@n8n/n8n-nodes-langchain.memoryBufferWindow', 1.4, [1880, y + 260], {
    sessionIdType: 'customKey', sessionKey: '={{ $json.session_id }}', contextWindowLength: 6,
  });
  wf.add('Get_Product_Catalog', 'n8n-nodes-base.googleSheetsTool', 4.7, [2020, y + 260], {
    ...sheetRead('KB_Products'), descriptionType: 'manual',
    toolDescription: 'Returns every Sumato e-bike model with price_bdt, battery, range_km, top_speed_kmh, motor, charging_time, warranty, colors, stock_status and key_features. Call it for ANY question about models, prices, specs, stock or colours. No input needed.',
  }, { credentials: CRED.sheets });
  wf.add('Get_FAQ_Answers', 'n8n-nodes-base.googleSheetsTool', 4.7, [2160, y + 260], {
    ...sheetRead('KB_FAQ'), descriptionType: 'manual',
    toolDescription: 'Returns approved FAQ answers (topic, question, answer_bn, answer_en, keywords) written by the owner: EMI, delivery, test ride, documents, servicing etc. Prefer these exact answers. No input needed.',
  }, { credentials: CRED.sheets });
  wf.add('Get_Business_Policies', 'n8n-nodes-base.googleDocsTool', 2, [2300, y + 260], {
    operation: 'get', documentURL: DOC_ID, simple: true, descriptionType: 'manual',
    toolDescription: 'Returns the official business information document: shop address, opening hours, contact, delivery areas and charges, payment methods, warranty, return/exchange and service policy. Call it for any policy, location, delivery or payment question.',
  }, { credentials: CRED.docs });
  wf.add('Reply JSON Parser', '@n8n/n8n-nodes-langchain.outputParserStructured', 1.3, [2440, y + 260], {
    schemaType: 'manual', inputSchema: SCHEMA, autoFix: true,
  });
  wf.add('Fixer Model', '@n8n/n8n-nodes-langchain.lmChatOpenAi', 1.3, [2440, y + 440], {
    model: { __rl: true, mode: 'id', value: 'gpt-6-luna' }, responsesApiEnabled: true, options: { maxTokens: 700, timeout: 60000 },
  }, { credentials: CRED.openai });

  // ---- decide ----
  wf.add('Safe To Auto-Reply?', 'n8n-nodes-base.if', 2.2, [2260, y - 60], ifParams([
    ['={{ $json.output.needs_human }}', OP.isFalse],
    ['={{ Number($json.output.confidence) }}', OP.gte, `={{ Number(${C}.confidenceThreshold || 0.75) }}`],
    ["={{ String($json.output.reply || '').trim() }}", OP.notEmpty],
  ]));
  wf.add('Prepare AI Reply', 'n8n-nodes-base.set', 3.4, [2480, y - 160], setFields({
    channel: `={{ ${AI}.channel }}`, customer_id: `={{ ${AI}.customer_id }}`, customer_name: `={{ ${AI}.customer_name }}`,
    comment_id: `={{ ${AI}.comment_id }}`, post_id: `={{ ${AI}.post_id }}`, text: `={{ ${AI}.text }}`, post_text: `={{ ${AI}.post_text }}`, post_url: `={{ ${AI}.post_url }}`,
    out_text: "={{ String($json.output.reply).trim() }}", action: 'auto_reply',
    intent: '={{ $json.output.intent }}', language: '={{ $json.output.language }}',
    confidence: '={{ $json.output.confidence }}', kb_refs: "={{ ($json.output.used_sources || []).join(',') }}", reason: '',
  }));
  wf.add('Handover Details', 'n8n-nodes-base.set', 3.4, [2480, y + 60], setFields({
    channel: `={{ ${AI}.channel }}`, customer_id: `={{ ${AI}.customer_id }}`, customer_name: `={{ ${AI}.customer_name }}`,
    comment_id: `={{ ${AI}.comment_id }}`, post_id: `={{ ${AI}.post_id }}`, text: `={{ ${AI}.text }}`, post_text: `={{ ${AI}.post_text }}`, post_url: `={{ ${AI}.post_url }}`,
    reason: "={{ $json.output ? ($json.output.handover_reason || ($json.output.needs_human ? 'AI asked for a human' : 'Low confidence (' + $json.output.confidence + ')')) : 'AI error: ' + String(($json.error && $json.error.message) || $json.error || 'unknown').slice(0, 200) }}",
    language: `={{ ($json.output && $json.output.language) || (/[\\u0980-\\u09FF]/.test(${AI}.text) ? 'bn' : 'en') }}`,
    ai_draft: "={{ ($json.output && $json.output.reply) || '' }}",
    intent: "={{ ($json.output && $json.output.intent) || 'other' }}",
    confidence: '={{ ($json.output && $json.output.confidence) || 0 }}',
  }));
  wf.add('Open Handover', 'n8n-nodes-base.googleSheets', 4.7, [2700, y + 60],
    sheetWrite('appendOrUpdate', 'Handover', {
      customer_id: `={{ ${H}.customer_id }}`, customer_name: `={{ ${H}.customer_name }}`, source: `={{ ${H}.channel }}`,
      status: 'open', reason: `={{ ${H}.reason }}`, opened_at: NOW, closed_at: '',
      last_question: `={{ String(${H}.text).slice(0, 500) }}`, post_id: `={{ ${H}.post_id }}`, comment_id: `={{ ${H}.comment_id }}`,
    }, ['customer_id']), { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000, onError: 'continueRegularOutput' });
  wf.add('Alert Team (Handover)', 'n8n-nodes-base.telegram', 1.2, [2920, y + 60],
    tgSend(`={{ ${C}.telegramChatId }}`, `={{ '🙋 HUMAN NEEDED — ' + ${H}.channel.toUpperCase() + '\\nCustomer: ' + (${H}.customer_name || '-') + ' (' + ${H}.customer_id + ')\\nReason: ' + ${H}.reason + '\\n\\nQuestion:\\n"' + String(${H}.text).slice(0, 800) + '"' + (${H}.channel === 'comment' && ${H}.post_text ? '\\n\\nOn post: ' + ${H}.post_text.slice(0, 300) + '\\n' + ${H}.post_url : '') + (${H}.ai_draft ? '\\n\\nAI draft (NOT sent): ' + ${H}.ai_draft.slice(0, 500) : '') + '\\n\\nReply here: ' + (${H}.channel === 'comment' ? 'https://www.facebook.com/' + ${H}.comment_id : ${INBOX}) + '\\nAI paused for this customer. When done: /resume ' + ${H}.customer_id }}`),
    { credentials: CRED.telegram, onError: 'continueRegularOutput' });
  wf.add('Prepare Handover Reply', 'n8n-nodes-base.set', 3.4, [3140, y + 60], setFields({
    channel: `={{ ${H}.channel }}`, customer_id: `={{ ${H}.customer_id }}`, customer_name: `={{ ${H}.customer_name }}`,
    comment_id: `={{ ${H}.comment_id }}`, post_id: `={{ ${H}.post_id }}`, text: `={{ ${H}.text }}`, post_text: `={{ ${H}.post_text }}`, post_url: `={{ ${H}.post_url }}`,
    out_text: `={{ ${H}.language === 'en' ? ${C}.handoverText_en : ${C}.handoverText_bn }}`, action: 'handover',
    intent: `={{ ${H}.intent }}`, language: `={{ ${H}.language }}`, confidence: `={{ ${H}.confidence }}`, kb_refs: '', reason: `={{ ${H}.reason }}`,
  }));

  // ---- send (or dry run) ----
  wf.add('Live Mode? (Reply)', 'n8n-nodes-base.if', 2.2, [3360, y - 60], ifParams([[LIVE, OP.isTrue]]));
  wf.add('Reply Channel', 'n8n-nodes-base.switch', 3.2, [3580, y - 160], switchParams([
    ['messenger', [[`={{ ${R}.channel }}`, OP.eq, 'messenger']]],
    ['comment', [[`={{ ${R}.channel }}`, OP.eq, 'comment']]],
  ]));
  const send = { credentials: CRED.fbPage, onError: 'continueErrorOutput', notes: 'Why HTTP: Graph version from Config (FB node stops at v25.0). No retry: a retried send could message the customer twice.' };
  wf.add('Send Messenger Reply', 'n8n-nodes-base.httpRequest', 4.4, [3800, y - 260],
    graph('POST', 'me/messages', C, { json: `={{ { recipient: { id: ${R}.customer_id }, messaging_type: 'RESPONSE', message: { text: String(${R}.out_text).slice(0, 1990) } } }}` }), send);
  wf.add('Reply To Comment', 'n8n-nodes-base.httpRequest', 4.4, [3800, y - 80],
    graph('POST', `{{ ${R}.comment_id }}/comments`, C, { json: `={{ { message: String(${R}.out_text).slice(0, 7900) } }}` }), send);
  wf.add('Dry Run Preview', 'n8n-nodes-base.telegram', 1.2, [3580, y + 120],
    tgSend(`={{ ${C}.telegramChatId }}`, `={{ '🧪 DRY RUN (liveMode=FALSE) — nothing sent to Facebook\\n' + ${R}.channel + ' · ' + (${R}.customer_name || ${R}.customer_id) + '\\n\\nCustomer: "' + String(${R}.text).slice(0, 500) + '"\\n\\nBot would reply (' + ${R}.action + ', conf ' + ${R}.confidence + ', ' + (${R}.kb_refs || 'no KB') + '):\\n' + ${R}.out_text }}`),
    { credentials: CRED.telegram, onError: 'continueRegularOutput' });
  wf.add('Log Outgoing', 'n8n-nodes-base.googleSheets', 4.7, [4020, y - 60],
    sheetWrite('append', 'Conversations', {
      timestamp: NOW, direction: 'out', channel: `={{ ${R}.channel }}`, customer_id: `={{ ${R}.customer_id }}`,
      customer_name: `={{ ${R}.customer_name }}`, post_id: `={{ ${R}.post_id }}`, comment_id: `={{ ${R}.comment_id }}`,
      message_id: "={{ $json.message_id || $json.id || '' }}", text: `={{ String(${R}.out_text).slice(0, 2000) }}`,
      intent: `={{ ${R}.intent }}`, language: `={{ ${R}.language }}`, confidence: `={{ ${R}.confidence }}`,
      action: `={{ ($('Dry Run Preview').isExecuted ? 'dry_run: ' : 'sent: ') + ${R}.action }}`, kb_refs: `={{ ${R}.kb_refs }}`,
      execution_id: '={{ $execution.id }}',
    }), { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000, onError: 'continueRegularOutput' });
  wf.add('Log Send Failure', 'n8n-nodes-base.googleSheets', 4.7, [4020, y + 140],
    sheetWrite('append', 'Errors', {
      timestamp: NOW, section: '2 Meta reply', node: `={{ ${R}.channel === 'comment' ? 'Reply To Comment' : 'Send Messenger Reply' }}`,
      message: "={{ String(($json.error && ($json.error.message || JSON.stringify($json.error))) || 'send failed').slice(0, 500) }}",
      execution_id: '={{ $execution.id }}', details: `={{ 'customer ' + ${R}.customer_id + ' · ' + ${R}.action }}`,
    }), { credentials: CRED.sheets, onError: 'continueRegularOutput' });
  wf.add('Alert Team (Send Failed)', 'n8n-nodes-base.telegram', 1.2, [4240, y + 140],
    tgSend(`={{ ${C}.telegramChatId }}`, `={{ '❌ Could not send ' + ${R}.channel + ' reply to ' + (${R}.customer_name || ${R}.customer_id) + '\\nError: ' + $json.message + '\\nPlease answer manually: ' + (${R}.channel === 'comment' ? 'https://www.facebook.com/' + ${R}.comment_id : ${INBOX}) }}`),
    { credentials: CRED.telegram, onError: 'continueRegularOutput' });

  // ---- leads ----
  const L = "$('Is Lead?').item.json.output.lead";
  wf.add('Is Lead?', 'n8n-nodes-base.if', 2.2, [2260, y + 640], ifParams([['={{ $json.output.lead && $json.output.lead.is_lead }}', OP.isTrue]]));
  wf.add('Find Existing Lead', 'n8n-nodes-base.googleSheets', 4.7, [2480, y + 640],
    sheetRead('Leads', { filtersUI: { values: [{ lookupColumn: 'customer_id', lookupValue: `={{ ${AI}.customer_id }}` }] }, options: { returnFirstMatch: true } }),
    { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000, alwaysOutputData: true });
  wf.add('Save Lead', 'n8n-nodes-base.googleSheets', 4.7, [2700, y + 640],
    sheetWrite('appendOrUpdate', 'Leads', {
      customer_id: `={{ ${AI}.customer_id }}`,
      customer_name: `={{ ${L}.customer_name || ${AI}.customer_name || $json.customer_name || '' }}`,
      source: `={{ ${AI}.channel }}`,
      first_contact_at: "={{ $json.first_contact_at || $now.setZone('Asia/Dhaka').toISO() }}",
      last_contact_at: NOW,
      phone: `={{ ${L}.phone || $json.phone || '' }}`,
      location: `={{ ${L}.location || $json.location || '' }}`,
      interested_model: `={{ ${L}.interested_model || $json.interested_model || '' }}`,
      requirements: `={{ ${L}.requirements || $json.requirements || '' }}`,
      lead_status: "={{ $json.lead_status || 'New' }}",
      handover_status: `={{ $('Is Lead?').item.json.output.needs_human ? 'handover' : 'ai' }}`,
      post_id: `={{ ${AI}.post_id || $json.post_id || '' }}`,
      last_message: `={{ String(${AI}.text).slice(0, 500) }}`,
    }, ['customer_id']), { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000, onError: 'continueRegularOutput' });

  // ---- wiring ----
  wf.chain('Facebook Trigger', 'Read Config (Meta)', 'Read Handover List', 'Normalize Meta Event', 'Skip Already Seen', 'Event Type');
  wf.link('Event Type', 'Pause AI (Human Replied)', { out: 0 });
  wf.link('Event Type', 'Log Incoming', { out: 1 });
  wf.link('Event Type', 'Log Incoming', { out: 2 });
  wf.link('Log Incoming', 'Should AI Answer?');
  wf.link('Should AI Answer?', 'Is Comment?', { out: 0 });
  wf.link('Should AI Answer?', 'In Handover?', { out: 1 });
  wf.link('In Handover?', 'Forward To Team (Handover Chat)', { out: 0 });
  wf.link('Is Comment?', 'Fetch Post Text', { out: 0 });
  wf.link('Is Comment?', 'Build AI Input', { out: 1 });
  wf.link('Fetch Post Text', 'Build AI Input');
  wf.link('Build AI Input', 'AI Agent');
  wf.link('OpenAI Chat Model', 'AI Agent', { type: 'ai_languageModel', inp: 0 });
  wf.link('OpenRouter Fallback Model', 'AI Agent', { type: 'ai_languageModel', inp: 1 });
  wf.link('Conversation Memory', 'AI Agent', { type: 'ai_memory' });
  for (const t of ['Get_Product_Catalog', 'Get_FAQ_Answers', 'Get_Business_Policies']) wf.link(t, 'AI Agent', { type: 'ai_tool' });
  wf.link('Reply JSON Parser', 'AI Agent', { type: 'ai_outputParser' });
  wf.link('Fixer Model', 'Reply JSON Parser', { type: 'ai_languageModel' });
  wf.link('AI Agent', 'Safe To Auto-Reply?', { out: 0 });
  wf.link('AI Agent', 'Is Lead?', { out: 0 });
  wf.link('AI Agent', 'Handover Details', { out: 1 });
  wf.link('Safe To Auto-Reply?', 'Prepare AI Reply', { out: 0 });
  wf.link('Safe To Auto-Reply?', 'Handover Details', { out: 1 });
  wf.chain('Handover Details', 'Open Handover', 'Alert Team (Handover)', 'Prepare Handover Reply');
  wf.link('Prepare AI Reply', 'Live Mode? (Reply)');
  wf.link('Prepare Handover Reply', 'Live Mode? (Reply)');
  wf.link('Live Mode? (Reply)', 'Reply Channel', { out: 0 });
  wf.link('Live Mode? (Reply)', 'Dry Run Preview', { out: 1 });
  wf.link('Reply Channel', 'Send Messenger Reply', { out: 0 });
  wf.link('Reply Channel', 'Reply To Comment', { out: 1 });
  for (const n of ['Send Messenger Reply', 'Reply To Comment']) {
    wf.link(n, 'Log Outgoing', { out: 0 });
    wf.link(n, 'Log Send Failure', { out: 1 });
  }
  wf.link('Dry Run Preview', 'Log Outgoing');
  wf.link('Log Send Failure', 'Alert Team (Send Failed)');
  wf.link('Is Lead?', 'Find Existing Lead', { out: 0 });
  wf.link('Find Existing Lead', 'Save Lead');
}

function setFields(obj) {
  let i = 0;
  return {
    assignments: { assignments: Object.entries(obj).map(([name, value]) => ({ id: 'f' + ++i + name, name, type: 'string', value })) },
    includeOtherFields: false, options: {},
  };
}
