// Section 1 — scheduled Facebook post publishing from the Posts tab + Drive media.
import { CRED, OP, ifParams, switchParams, sheetRead, sheetWrite, graph, tgSend } from './lib.mjs';

const C = "$('Read Config (Publisher)').first().json";
const P = "$('Pick Due Post').item.json";
const LIVE = `={{ String(${C}.liveMode).trim().toUpperCase() === 'TRUE' }}`;

const PICK = `// Why Code: Sheets returns dates/times in several display formats (typed by a human); parsing them and
// picking the single earliest due "Scheduled" row needs parsing + sort that no single native node does.
const cfg = $('Read Config (Publisher)').first().json;
const zone = 'Asia/Dhaka';
const now = DateTime.now().setZone(zone);
const parseDate = (v) => {
  if (v === undefined || v === null || String(v).trim() === '') return null;
  if (typeof v === 'number') return DateTime.fromMillis(Math.round((v - 25569) * 86400000), { zone: 'utc' }).setZone(zone, { keepLocalTime: true });
  const s = String(v).trim();
  for (const f of ['yyyy-MM-dd', 'yyyy/MM/dd', 'M/d/yyyy', 'd/M/yyyy', 'dd-MM-yyyy', 'd-M-yyyy']) {
    const d = DateTime.fromFormat(s, f, { zone });
    if (d.isValid) return d;
  }
  return null;
};
const parseTime = (v) => {
  const s = String(v === undefined || v === null || String(v).trim() === '' ? (cfg.defaultPostTime || '10:00') : v).trim();
  for (const f of ['H:mm', 'HH:mm', 'H:mm:ss', 'h:mm a', 'h:mm:ss a', 'h:mma']) {
    const t = DateTime.fromFormat(s.toUpperCase(), f);
    if (t.isValid) return t;
  }
  return null;
};
const due = [];
for (const item of $input.all()) {
  const r = item.json;
  if (String(r.status || '').trim().toLowerCase() !== 'scheduled') continue;
  const d = parseDate(r.scheduled_date);
  const t = parseTime(r.scheduled_time);
  if (!d || !t) { due.push({ ...r, schedule_valid: false, due_at: '', problem: 'Cannot read scheduled_date/scheduled_time. Use 2026-12-31 and 10:00.' }); continue; }
  const when = d.set({ hour: t.hour, minute: t.minute, second: 0, millisecond: 0 });
  if (when <= now) due.push({ ...r, schedule_valid: true, due_at: when.toISO(), problem: '' });
}
if (!due.length) return [];
due.sort((a, b) => String(a.due_at).localeCompare(String(b.due_at))); // invalid rows ('' ) first -> flagged for review
const p = due[0];
let type = String(p.media_type || '').trim().toLowerCase();
if (!type) type = String(p.drive_file_id || '').trim() ? 'photo' : 'text';
if (p.schedule_valid && type !== 'text' && !String(p.drive_file_id || '').trim()) { p.schedule_valid = false; p.problem = 'media_type is ' + type + ' but drive_file_id is empty.'; }
if (p.schedule_valid && type === 'text' && !String(p.caption || '').trim()) { p.schedule_valid = false; p.problem = 'Text post has an empty caption.'; }
return [{ json: { ...p, media_type: type, drive_file_id: String(p.drive_file_id || '').trim() } }];`;

export function build(wf) {
  const y = 700;
  wf.sticky('Note · 1 Publisher', [-460, y - 180], 3000, 720,
    '## 1 · POST PUBLISHER (every 15 min, Asia/Dhaka)\n**You do:** upload media to Drive folder *Posts*, add a row in **Posts** tab: caption, drive_file_id (from the file link), media_type photo|video|text, scheduled_date `2026-12-31`, scheduled_time `10:00`, status **Scheduled**.\n**It does:** picks the earliest due row → sets **Processing** (lock, no double posts) → posts to the Page → **Posted** + fb_post_id, or **Failed** + error. One post per run. `liveMode=FALSE` → only a Telegram preview and status **Dry Run OK**.', 5);

  wf.add('Every 15 Minutes', 'n8n-nodes-base.scheduleTrigger', 1.2, [-400, y], { rule: { interval: [{ field: 'minutes', minutesInterval: 15 }] } });
  wf.add('Read Config (Publisher)', 'n8n-nodes-base.googleSheets', 4.7, [-180, y],
    sheetRead('Config', { options: { dataLocationOnSheet: { values: { rangeDefinition: 'specifyRangeA1', range: 'A1:Z2' } } } }),
    { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 3000 });
  wf.add('Read Scheduled Posts', 'n8n-nodes-base.googleSheets', 4.7, [40, y],
    sheetRead('Posts', { filtersUI: { values: [{ lookupColumn: 'status', lookupValue: 'Scheduled' }] } }),
    { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 3000, executeOnce: true });
  wf.add('Pick Due Post', 'n8n-nodes-base.code', 2, [260, y], { jsCode: PICK }, { notes: 'Why Code: parse human-typed dates/times and pick the earliest due row.' });
  wf.add('Schedule Valid?', 'n8n-nodes-base.if', 2.2, [480, y], ifParams([[`={{ ${P}.schedule_valid }}`, OP.isTrue]]));
  wf.add('Mark Needs Review', 'n8n-nodes-base.googleSheets', 4.7, [700, y + 220],
    sheetWrite('update', 'Posts', { row_number: `={{ ${P}.row_number }}`, status: 'Needs Review', error: `={{ ${P}.problem }}` }, ['row_number']),
    { credentials: CRED.sheets });
  wf.add('Mark Processing', 'n8n-nodes-base.googleSheets', 4.7, [700, y],
    sheetWrite('update', 'Posts', { row_number: `={{ ${P}.row_number }}`, status: 'Processing', error: '' }, ['row_number']),
    { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 3000 });
  wf.add('Live Mode? (Publish)', 'n8n-nodes-base.if', 2.2, [920, y], ifParams([[LIVE, OP.isTrue]]));
  wf.add('Post Type', 'n8n-nodes-base.switch', 3.2, [1140, y], switchParams([
    ['photo', [[`={{ ${P}.media_type }}`, OP.eq, 'photo']]],
    ['video', [[`={{ ${P}.media_type }}`, OP.eq, 'video']]],
    ['text', [[`={{ ${P}.media_type }}`, OP.eq, 'text']]],
  ], 'extra'));
  const dl = (name, yy) => wf.add(name, 'n8n-nodes-base.googleDrive', 3, [1360, yy], {
    operation: 'download', fileId: { __rl: true, mode: 'id', value: `={{ ${P}.drive_file_id }}` }, options: {},
  }, { credentials: CRED.drive, retryOnFail: true, maxTries: 3, waitBetweenTries: 3000, onError: 'continueErrorOutput' });
  dl('Download Photo', y - 120);
  dl('Download Video', y + 60);
  const pub = (name, pos, params) => wf.add(name, 'n8n-nodes-base.httpRequest', 4.4, pos, params,
    { credentials: CRED.fbPage, onError: 'continueErrorOutput', notes: 'Why HTTP: n8n Facebook Graph node lists API versions only up to v25.0; version comes from Config. No retry on purpose: a retried POST could publish twice.' });
  pub('Publish Photo', [1580, y - 120], graph('POST', `{{ ${C}.pageId }}/photos`, C, { multipart: [
    { parameterType: 'formBinaryData', name: 'source', inputDataFieldName: 'data' },
    { name: 'caption', value: `={{ ${P}.caption }}` },
    { name: 'published', value: 'true' },
  ] }));
  pub('Publish Video', [1580, y + 60], graph('POST', `{{ ${C}.pageId }}/videos`, C, { host: 'graph-video.facebook.com', multipart: [
    { parameterType: 'formBinaryData', name: 'source', inputDataFieldName: 'data' },
    { name: 'description', value: `={{ ${P}.caption }}` },
  ] }));
  pub('Publish Text', [1580, y + 240], graph('POST', `{{ ${C}.pageId }}/feed`, C, { json: `={{ { message: ${P}.caption } }}` }));

  wf.add('Mark Posted', 'n8n-nodes-base.googleSheets', 4.7, [1800, y],
    sheetWrite('update', 'Posts', {
      row_number: `={{ ${P}.row_number }}`, status: 'Posted',
      posted_at: "={{ $now.setZone('Asia/Dhaka').toISO() }}",
      fb_post_id: '={{ $json.post_id || $json.id }}', error: '',
    }, ['row_number']), { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 3000 });
  wf.add('Mark Failed', 'n8n-nodes-base.googleSheets', 4.7, [1800, y + 300],
    sheetWrite('update', 'Posts', {
      row_number: `={{ ${P}.row_number }}`, status: 'Failed',
      error: `={{ $json.error ? String($json.error.message || JSON.stringify($json.error)).slice(0, 400) : 'Unknown media_type: ' + ${P}.media_type + ' (use photo, video or text)' }}`,
    }, ['row_number']), { credentials: CRED.sheets, retryOnFail: true, maxTries: 3, waitBetweenTries: 3000 });
  wf.add('Mark Dry Run OK', 'n8n-nodes-base.googleSheets', 4.7, [1140, y + 420],
    sheetWrite('update', 'Posts', { row_number: `={{ ${P}.row_number }}`, status: 'Dry Run OK', error: '' }, ['row_number']),
    { credentials: CRED.sheets });
  wf.add('Log Publish', 'n8n-nodes-base.googleSheets', 4.7, [2240, y + 100],
    sheetWrite('append', 'Conversations', {
      timestamp: "={{ $now.setZone('Asia/Dhaka').toISO() }}", direction: 'out', channel: 'post',
      post_id: `={{ ${P}.post_id }}`, text: `={{ (${P}.caption || '').slice(0, 500) }}`,
      action: "={{ $('Mark Posted').isExecuted ? 'posted' : ($('Mark Failed').isExecuted ? 'failed' : ($('Mark Dry Run OK').isExecuted ? 'dry_run' : 'needs_review')) }}",
      execution_id: '={{ $execution.id }}',
    }), { credentials: CRED.sheets });
  wf.add('Notify Team (Publish)', 'n8n-nodes-base.telegram', 1.2, [2020, y + 100],
    tgSend(`={{ ${C}.telegramChatId }}`,
      `={{ ($('Mark Posted').isExecuted ? '✅ Posted to Facebook' : $('Mark Failed').isExecuted ? '❌ Post FAILED' : $('Mark Dry Run OK').isExecuted ? '🧪 DRY RUN (liveMode=FALSE) — would post now' : '⚠️ Post needs review') + '\\nTitle: ' + (${P}.title || ${P}.post_id || 'row ' + ${P}.row_number) + '\\nType: ' + ${P}.media_type + '\\n\\n' + String(${P}.caption || '').slice(0, 600) + ($('Mark Failed').isExecuted ? '\\n\\nError: ' + String($json.error || '').slice(0, 300) : '') + (${P}.problem ? '\\n\\nProblem: ' + ${P}.problem : '') }}`),
    { credentials: CRED.telegram, onError: 'continueRegularOutput' });

  wf.chain('Every 15 Minutes', 'Read Config (Publisher)', 'Read Scheduled Posts', 'Pick Due Post', 'Schedule Valid?');
  wf.link('Schedule Valid?', 'Mark Processing', { out: 0 });
  wf.link('Schedule Valid?', 'Mark Needs Review', { out: 1 });
  wf.link('Mark Needs Review', 'Notify Team (Publish)');
  wf.link('Mark Processing', 'Live Mode? (Publish)');
  wf.link('Live Mode? (Publish)', 'Post Type', { out: 0 });
  wf.link('Live Mode? (Publish)', 'Mark Dry Run OK', { out: 1 });
  wf.link('Mark Dry Run OK', 'Notify Team (Publish)');
  wf.link('Post Type', 'Download Photo', { out: 0 });
  wf.link('Post Type', 'Download Video', { out: 1 });
  wf.link('Post Type', 'Publish Text', { out: 2 });
  wf.link('Post Type', 'Mark Failed', { out: 3 });
  wf.link('Download Photo', 'Publish Photo', { out: 0 });
  wf.link('Download Photo', 'Mark Failed', { out: 1 });
  wf.link('Download Video', 'Publish Video', { out: 0 });
  wf.link('Download Video', 'Mark Failed', { out: 1 });
  for (const n of ['Publish Photo', 'Publish Video', 'Publish Text']) {
    wf.link(n, 'Mark Posted', { out: 0 });
    wf.link(n, 'Mark Failed', { out: 1 });
  }
  wf.link('Mark Posted', 'Notify Team (Publish)');
  wf.link('Mark Failed', 'Notify Team (Publish)');
  wf.link('Notify Team (Publish)', 'Log Publish');
}
