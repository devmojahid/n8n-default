// Section 0 — one-time setup: creates Drive folders, the "Sumato Control" sheet (all tabs + headers + Config),
// and the "Sumato Business Info" Google Doc. Run once by hand (Manual Trigger). Safe: touches only new files.
import { CRED } from './lib.mjs';

export const TABS = {
  Config: null, // written specially (wide layout: row1 keys, row2 values, row3 notes)
  Posts: ['post_id', 'title', 'caption', 'drive_file_id', 'media_type', 'scheduled_date', 'scheduled_time', 'status', 'posted_at', 'fb_post_id', 'error', 'notes'],
  KB_Products: ['model', 'price_bdt', 'battery', 'range_km', 'top_speed_kmh', 'motor', 'charging_time', 'warranty', 'colors', 'stock_status', 'key_features', 'notes'],
  KB_FAQ: ['topic', 'question', 'answer_bn', 'answer_en', 'keywords'],
  Leads: ['customer_id', 'customer_name', 'source', 'first_contact_at', 'last_contact_at', 'phone', 'location', 'interested_model', 'requirements', 'lead_status', 'handover_status', 'post_id', 'last_message'],
  Handover: ['customer_id', 'customer_name', 'source', 'status', 'reason', 'opened_at', 'closed_at', 'last_question', 'post_id', 'comment_id'],
  Conversations: ['timestamp', 'direction', 'channel', 'customer_id', 'customer_name', 'post_id', 'comment_id', 'message_id', 'text', 'intent', 'language', 'confidence', 'action', 'kb_refs', 'execution_id'],
  Errors: ['timestamp', 'section', 'node', 'message', 'execution_id', 'details'],
};

// key, default value, note for the owner
export const CONFIG = [
  ['pageId', '837233956149449', 'Facebook Page ID (Sumato E-Bike Cumilla). Events from any other page are ignored.'],
  ['pageName', 'Sumato E-Bike Cumilla', 'Shown in AI prompt.'],
  ['graphApiVersion', 'v27.0', 'Meta Graph API version used in every URL.'],
  ['liveMode', 'FALSE', 'FALSE = dry run: replies/posts are only logged + previewed in Telegram. TRUE = really send.'],
  ['aiEnabled', 'TRUE', 'Master switch for AI replies.'],
  ['testerIds', '', 'Comma-separated customer IDs. When not empty, ONLY these customers get processed (safe testing).'],
  ['chatModel', 'gpt-6.1-sol', 'OpenAI model for customer replies.'],
  ['fallbackModel', 'openai/gpt-5-mini', 'OpenRouter model used automatically if OpenAI fails.'],
  ['confidenceThreshold', '0.75', 'Below this, the bot hands over to a human instead of replying.'],
  ['telegramChatId', '', 'Telegram group chat ID for handover alerts (filled during setup).'],
  ['handoverReleaseHours', '24', 'Open handovers older than this let the AI answer again.'],
  ['defaultPostTime', '10:00', 'Used when a Posts row has no scheduled_time (Asia/Dhaka).'],
  ['webSearchEnabled', 'TRUE', 'Allow the AI to search the web for general (non-business) facts.'],
  ['postsFolderId', '={{ $(\'Create Posts Folder\').item.json.id }}', 'Drive folder where you upload post images/videos.'],
  ['businessDocId', '={{ ($(\'Create Business Doc\').item.json.documentId || $(\'Create Business Doc\').item.json.id) }}', 'Google Doc with policies, address, delivery, payment info.'],
  ['handoverText_bn', 'ধন্যবাদ! আপনার প্রশ্নটি আমাদের একজন প্রতিনিধির কাছে পাঠানো হয়েছে, তিনি শীঘ্রই আপনাকে উত্তর দেবেন।', 'Sent to customer on handover (Bengali).'],
  ['handoverText_en', 'Thank you! Your question has been forwarded to our team member, who will reply to you shortly.', 'Sent to customer on handover (English).'],
];

const sheetsCreateTabs = Object.keys(TABS).map((title) => ({ title }));

function batchBody() {
  // Build as an n8n expression so folder/doc ids from earlier nodes are embedded.
  const cfgKeys = CONFIG.map((c) => c[0]);
  const cfgVals = CONFIG.map((c) => (c[1].startsWith('={{') ? `__EXPR__${c[1].slice(4, -3)}__EXPR__` : c[1]));
  const cfgNotes = CONFIG.map((c) => c[2]);
  const data = [{ range: 'Config!A1', values: [cfgKeys, cfgVals, cfgNotes] }];
  for (const [tab, cols] of Object.entries(TABS)) if (cols) data.push({ range: `${tab}!A1`, values: [cols] });
  let json = JSON.stringify({ valueInputOption: 'RAW', data });
  // turn the placeholders into live expressions inside a JS object literal
  json = json.replace(/"__EXPR__(.*?)__EXPR__"/g, (_, e) => e.replace(/\\'/g, "'").replace(/\\"/g, '"'));
  return '={{ ' + json + ' }}';
}

export function build(wf) {
  const y = 0;
  wf.sticky('Note · 0 Setup', [-460, y - 140], 1880, 380,
    '## 0 · ONE-TIME SETUP (run once, then leave it)\nClick **Execute workflow** on *Run Setup Once*. It creates in your Google Drive:\n- folder **Sumato E-Bike Automation** → subfolder **Posts** (upload post images/videos here)\n- sheet **Sumato Control** (Config, Posts, KB_Products, KB_FAQ, Leads, Handover, Conversations, Errors)\n- doc **Sumato Business Info** (address, delivery, payment, warranty policy)\nRunning it twice makes duplicates — don\'t.', 4);

  wf.add('Run Setup Once', 'n8n-nodes-base.manualTrigger', 1, [-400, y], {});
  wf.add('Create Root Folder', 'n8n-nodes-base.googleDrive', 3, [-180, y], {
    resource: 'folder', name: 'Sumato E-Bike Automation',
    driveId: { __rl: true, mode: 'list', value: 'My Drive', cachedResultName: 'My Drive' },
    folderId: { __rl: true, mode: 'list', value: 'root', cachedResultName: '/ (Root folder)' },
    options: {},
  }, { credentials: CRED.drive });
  wf.add('Create Posts Folder', 'n8n-nodes-base.googleDrive', 3, [40, y], {
    resource: 'folder', name: 'Posts',
    driveId: { __rl: true, mode: 'list', value: 'My Drive', cachedResultName: 'My Drive' },
    folderId: { __rl: true, mode: 'id', value: "={{ $('Create Root Folder').item.json.id }}" },
    options: {},
  }, { credentials: CRED.drive });
  wf.add('Create Control Sheet', 'n8n-nodes-base.googleSheets', 4.7, [260, y], {
    resource: 'spreadsheet', operation: 'create', title: 'Sumato Control',
    sheetsUi: { sheetValues: sheetsCreateTabs },
    options: { locale: 'en_US' },
  }, { credentials: CRED.sheets });
  wf.add('Move Sheet Into Folder', 'n8n-nodes-base.googleDrive', 3, [480, y], {
    operation: 'move',
    fileId: { __rl: true, mode: 'id', value: "={{ $('Create Control Sheet').item.json.spreadsheetId }}" },
    driveId: { __rl: true, mode: 'list', value: 'My Drive', cachedResultName: 'My Drive' },
    folderId: { __rl: true, mode: 'id', value: "={{ $('Create Root Folder').item.json.id }}" },
  }, { credentials: CRED.drive });
  wf.add('Create Business Doc', 'n8n-nodes-base.googleDocs', 2, [700, y], {
    operation: 'create', driveId: 'myDrive',
    folderId: "={{ $('Create Root Folder').item.json.id }}",
    title: 'Sumato Business Info',
  }, { credentials: CRED.docs });
  wf.add('Write Doc Template', 'n8n-nodes-base.googleDocs', 2, [920, y], {
    operation: 'update',
    documentURL: "={{ $('Create Business Doc').item.json.documentId || $('Create Business Doc').item.json.id }}",
    actionsUi: { actionFields: [{ action: 'insert', text: DOC_TEMPLATE }] },
  }, { credentials: CRED.docs });
  wf.add('Write Tab Headers + Config', 'n8n-nodes-base.httpRequest', 4.4, [1140, y], {
    method: 'POST',
    url: "=https://sheets.googleapis.com/v4/spreadsheets/{{ $('Create Control Sheet').item.json.spreadsheetId }}/values:batchUpdate",
    authentication: 'predefinedCredentialType', nodeCredentialType: 'googleSheetsOAuth2Api',
    sendBody: true, specifyBody: 'json', jsonBody: batchBody(),
    options: {},
  }, { credentials: CRED.sheets, notes: 'Why HTTP: the Sheets node writes one tab per call and cannot write a header-only row; one batchUpdate writes all 8 tabs at once.' });
  wf.add('Setup Result', 'n8n-nodes-base.set', 3.4, [1360, y], {
    assignments: { assignments: [
      { id: 'a1', name: 'controlSheetId', type: 'string', value: "={{ $('Create Control Sheet').item.json.spreadsheetId }}" },
      { id: 'a2', name: 'controlSheetUrl', type: 'string', value: "={{ $('Create Control Sheet').item.json.spreadsheetUrl }}" },
      { id: 'a3', name: 'rootFolderId', type: 'string', value: "={{ $('Create Root Folder').item.json.id }}" },
      { id: 'a4', name: 'postsFolderId', type: 'string', value: "={{ $('Create Posts Folder').item.json.id }}" },
      { id: 'a5', name: 'businessDocId', type: 'string', value: "={{ $('Create Business Doc').item.json.documentId || $('Create Business Doc').item.json.id }}" },
    ] },
    options: {},
  });
  wf.chain('Run Setup Once', 'Create Root Folder', 'Create Posts Folder', 'Create Control Sheet', 'Move Sheet Into Folder',
    'Create Business Doc', 'Write Doc Template', 'Write Tab Headers + Config', 'Setup Result');
}

const DOC_TEMPLATE = `Sumato E-Bike Cumilla — Business Information
(The AI reads this document. Write only TRUE, current facts. Delete the hints in [brackets].)

1. Shop address & Google Maps link:
[...]

2. Opening hours:
[...]

3. Contact phone / WhatsApp:
[...]

4. Delivery (areas, charge, time):
[...]

5. Payment methods (cash, bKash, Nagad, EMI, down payment):
[...]

6. Warranty policy (motor, battery, controller — duration and conditions):
[...]

7. Return / exchange policy:
[...]

8. Service & spare parts:
[...]

9. Test ride / showroom visit:
[...]

10. Anything the AI must NEVER promise or say:
[...]
`;
