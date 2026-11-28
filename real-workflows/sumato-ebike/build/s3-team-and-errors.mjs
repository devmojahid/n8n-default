// Section 3 — Telegram team commands (/chatid /help /resume /pause). Section 4 — error monitor.
import { CRED, OP, switchParams, sheetRead, sheetWrite, tgSend } from './lib.mjs';

const NOW = "={{ $now.setZone('Asia/Dhaka').toISO() }}";

export function build(wf) {
  // ---------- 3 · Telegram commands ----------
  const y = 3400;
  const C = "$('Read Config (Team)').first().json";
  const T = "$('Telegram Trigger').item.json.message";
  const TXT = `String(${T}.text || '').replace(/@\\S+/, '').trim()`;
  const ARG = `(${TXT}.split(/\\s+/)[1] || '')`;
  const FROM_TEAM = [`={{ String(${T}.chat.id) }}`, OP.eq, `={{ String(${C}.telegramChatId) }}`];
  wf.sticky('Note · 3 Team', [-460, y - 180], 2200, 640,
    '## 3 · TEAM COMMANDS (Telegram group)\n`/chatid` → shows this group\'s ID (put it in Config **telegramChatId**).\n`/resume <customer_id>` → AI answers this customer again (closes the handover).\n`/pause <customer_id>` → AI stops answering this customer.\n`/help` → this list. Only the group in **telegramChatId** can use resume/pause.', 3);
  wf.add('Telegram Trigger', 'n8n-nodes-base.telegramTrigger', 1.2, [-400, y], { updates: ['message'], additionalFields: {} },
    { credentials: CRED.telegram, webhookId: 'sumato-team-commands' });
  wf.add('Read Config (Team)', 'n8n-nodes-base.googleSheets', 4.7, [-180, y],
    sheetRead('Config', { options: { dataLocationOnSheet: { values: { rangeDefinition: 'specifyRangeA1', range: 'A1:Z2' } } } }),
    { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 2000, executeOnce: true });
  wf.add('Team Command', 'n8n-nodes-base.switch', 3.2, [40, y], switchParams([
    ['chatid', [[`={{ ${TXT} }}`, OP.startsWith, '/chatid']]],
    ['resume', [[`={{ ${TXT} }}`, OP.startsWith, '/resume'], FROM_TEAM]],
    ['pause', [[`={{ ${TXT} }}`, OP.startsWith, '/pause'], FROM_TEAM]],
    ['help', [[`={{ ${TXT} }}`, OP.startsWith, '/help'], FROM_TEAM]],
  ]));
  wf.add('Close Handover', 'n8n-nodes-base.googleSheets', 4.7, [300, y],
    sheetWrite('update', 'Handover', { customer_id: `={{ ${ARG} }}`, status: 'closed', closed_at: NOW }, ['customer_id']),
    { credentials: CRED.sheets, onError: 'continueRegularOutput' });
  wf.add('Open Manual Pause', 'n8n-nodes-base.googleSheets', 4.7, [300, y + 180],
    sheetWrite('appendOrUpdate', 'Handover', { customer_id: `={{ ${ARG} }}`, source: 'manual', status: 'open', reason: 'Paused by team via Telegram', opened_at: NOW, closed_at: '' }, ['customer_id']),
    { credentials: CRED.sheets, onError: 'continueRegularOutput' });
  wf.add('Answer Team', 'n8n-nodes-base.telegram', 1.2, [560, y + 60],
    tgSend(`={{ ${T}.chat.id }}`, `={{ ${TXT}.startsWith('/chatid') ? 'This chat ID: ' + ${T}.chat.id + '\\nPut it in the Sumato Control sheet → Config → telegramChatId.' : ${TXT}.startsWith('/resume') ? (${ARG} ? '✅ AI resumed for customer ' + ${ARG} : 'Usage: /resume <customer_id>') : ${TXT}.startsWith('/pause') ? (${ARG} ? '⏸ AI paused for customer ' + ${ARG} + '. Send /resume ' + ${ARG} + ' when done.' : 'Usage: /pause <customer_id>') : 'Commands:\\n/resume <customer_id> – AI answers again\\n/pause <customer_id> – stop AI for a customer\\n/chatid – show this chat ID' }}`),
    { credentials: CRED.telegram, onError: 'continueRegularOutput' });
  wf.chain('Telegram Trigger', 'Read Config (Team)', 'Team Command');
  wf.link('Team Command', 'Answer Team', { out: 0 });
  wf.link('Team Command', 'Close Handover', { out: 1 });
  wf.link('Team Command', 'Open Manual Pause', { out: 2 });
  wf.link('Team Command', 'Answer Team', { out: 3 });
  wf.link('Close Handover', 'Answer Team');
  wf.link('Open Manual Pause', 'Answer Team');

  // ---------- 4 · Errors ----------
  const ye = 4200;
  const CE = "$('Read Config (Errors)').first().json";
  wf.sticky('Note · 4 Errors', [-460, ye - 160], 1500, 420,
    '## 4 · ERROR MONITOR\nThis workflow is its own Error Workflow: any failed run is written to the **Errors** tab and sent to Telegram with a link to the execution. Customer data is not included.', 2);
  wf.add('On Workflow Error', 'n8n-nodes-base.errorTrigger', 1, [-400, ye], {});
  wf.add('Read Config (Errors)', 'n8n-nodes-base.googleSheets', 4.7, [-180, ye],
    sheetRead('Config', { options: { dataLocationOnSheet: { values: { rangeDefinition: 'specifyRangeA1', range: 'A1:Z2' } } } }),
    { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 3000, alwaysOutputData: true });
  const E = "$('On Workflow Error').item.json";
  wf.add('Log Error', 'n8n-nodes-base.googleSheets', 4.7, [40, ye],
    sheetWrite('append', 'Errors', {
      timestamp: NOW, section: 'workflow', node: `={{ ${E}.execution.lastNodeExecuted || '' }}`,
      message: `={{ String((${E}.execution.error && ${E}.execution.error.message) || 'unknown').slice(0, 500) }}`,
      execution_id: `={{ ${E}.execution.id || '' }}`, details: `={{ ${E}.execution.url || '' }}`,
    }), { credentials: CRED.sheets, onError: 'continueRegularOutput' });
  wf.add('Alert Team (Workflow Error)', 'n8n-nodes-base.telegram', 1.2, [260, ye],
    tgSend(`={{ ${CE}.telegramChatId }}`, `={{ '🚨 Sumato automation error\\nNode: ' + (${E}.execution.lastNodeExecuted || '-') + '\\n' + String((${E}.execution.error && ${E}.execution.error.message) || 'unknown').slice(0, 400) + '\\n' + (${E}.execution.url || '') }}`),
    { credentials: CRED.telegram, onError: 'continueRegularOutput' });
  wf.chain('On Workflow Error', 'Read Config (Errors)', 'Log Error', 'Alert Team (Workflow Error)');
}
