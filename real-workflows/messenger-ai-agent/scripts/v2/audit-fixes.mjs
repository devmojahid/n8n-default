// Phase 7b — fixes from the requirements audit (2026-10-23).
import { node, patchCode } from '../lib/wf.mjs';

// Real header rows of the Messenger workbook tabs (read-only probe 2026-10-22).
export const SHEET_HEADERS = {
  'P5b · Log Analytics': ['timestamp', 'wa_id', 'type', 'detail', 'language', 'tier'],
  'P7b · Log Opt-out': ['wa_id', 'timestamp', 'source', 'keyword'],
  'F14 · Log Follow-up Sheet': ['id', 'wa_id', 'due_at', 'type', 'message_or_template', 'template_lang', 'status', 'attempts', 'last_error', 'created_at'],
  'R3 · Sync Customers Sheet': ['wa_id', 'name', 'ai_enabled', 'notes', 'tags', 'opt_out', 'last_seen', 'paused_until', 'pause_reason'],
  'D5 · Append Daily Analytics': ['date', 'messages_in', 'messages_out', 'unique_users', 'quick_replies', 'ai_replies', 'leads', 'hot_leads', 'handoffs', 'spam', 'errors'],
};
const col = (id, mapped) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true, ...(mapped ? {} : { removed: true }) });
export const SNAPSHOT_MAX_AGE_MS = 24 * 3600 * 1000; // serve the last good config through a Sheets outage for up to 24 h
export const STALE_NODES = ['03 · Read Messenger Verify Config', '13a · Read Messenger Config', '13b · Read Messenger Quick Replies',
  '13c · Read Messenger Knowledge', '13d · Read Messenger Products', 'Error · Read Messenger Config'];

export function auditFixes(wf) {
  // 1. Google Sheets defineBelow needs a real column schema (empty schema is rejected at runtime — lessons.md #3).
  for (const [name, headers] of Object.entries(SHEET_HEADERS)) {
    const cols = node(wf, name).parameters.columns;
    cols.schema = headers.map((h) => col(h, h in cols.value));
  }
  // 2. Admin/handoff state writes must never re-subscribe an opted-out customer.
  for (const name of ['28 · Write Admin State', '29 · Persist Handoff State']) delete node(wf, name).parameters.columns.value.opt_out;
  // 3. A Google Sheets outage must not silence the bot after 5 minutes: keep the last good snapshot (24 h ceiling).
  for (const name of STALE_NODES) patchCode(wf, name, 'age>300*1000)', 'age>' + SNAPSHOT_MAX_AGE_MS + ')');
  // 4. Log rows carry the real workflow name (7 nodes were hard-coded "v1.0.2 (CANDIDATE)").
  for (const n of wf.nodes) {
    const v = n.parameters?.columns?.value;
    if (v && typeof v.workflow_name === 'string' && !v.workflow_name.startsWith('=')) v.workflow_name = '={{ $workflow.name }}';
  }
  // 5. Honest AI disclosure.
  patchCode(wf, '19 · Build AI Prompt', ". You chat like a friendly, capable human shop assistant.',",
    ". You chat in a warm, natural, human way. You are an AI assistant: if someone asks whether you are a bot, a human or an AI, say honestly that you are the shop\\u2019s AI assistant and offer to connect them with the team.',");
  return wf;
}
