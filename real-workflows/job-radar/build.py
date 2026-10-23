#!/usr/bin/env python3
"""Assemble the single Job Radar n8n workflow from src/*.js (tested offline by test/run.js).

Usage: python3 build.py [--telegram-cred ID:NAME] [--gemini-cred ID:NAME]
Output: dist/job-radar.workflow.json
"""
import json, os, sys, uuid, hashlib

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
VERSION = 'v1.0.0'
JOBS, RUNS, STATE = 'uVGI7w9GbtpelEeo', 'QZmO9GYjm9OJgVIn', 'cUwJa0zs490DGIMX'
GSHEETS_CRED = {"googleSheetsOAuth2Api": {"id": "XajpUM4Odwj70KOy", "name": "Google Sheets account"}}
GMAIL_QUERY = '(from:jobalerts-noreply@linkedin.com OR from:jobs-listings@linkedin.com OR (from:jobs-noreply@linkedin.com subject:hiring) OR (from:jobs-noreply@linkedin.com subject:"apply now") OR from:hi@himalayas.app OR (from:donotreply@upwork.com subject:"new job") OR from:jobalert.indeed.com OR from:alert@indeed.com OR from:match.indeed.com OR (from:team@hi.wellfound.com subject:"new jobs")) -subject:"your application" newer_than:3d'
RUN_PATH = 'jr-run-' + hashlib.sha1(b'job-radar-run-now-v1').hexdigest()[:12]

args = sys.argv[1:]
def cred_arg(flag):
    if flag in args:
        v = args[args.index(flag) + 1]
        i, n = v.split(':', 1)
        return i, n
    return None
TG = cred_arg('--telegram-cred')
GEM = cred_arg('--gemini-cred')
OAI = cred_arg('--openai-cred')
GM = cred_arg('--gmail-cred')
TG_CRED = {"telegramApi": {"id": TG[0], "name": TG[1]}} if TG else None
GEM_CRED = {"googlePalmApi": {"id": GEM[0], "name": GEM[1]}} if GEM else None
OAI_CRED = {"openAiApi": {"id": OAI[0], "name": OAI[1]}} if OAI else None
GM_CRED = {"gmailOAuth2": {"id": GM[0], "name": GM[1]}} if GM else None

def gen_resumes():
    """src/resumes.js is generated from my-real-resume/*.txt (git-ignored personal data)."""
    m = {'Shopify App Developer': 'Mojahid_Islam_Shopify_App_Developer.txt', 'Shopify Theme Developer': 'Mojahid_Islam_Shopify_Theme_Developer.txt',
         'WordPress Developer': 'Mojahid_Islam_WordPress_Developer.txt', 'Full Stack Laravel Developer': 'Mojahid_Islam_Full_Stack_Laravel_Developer.txt'}
    d = {}
    for k, v in m.items():
        f = os.path.join(ROOT, 'my-real-resume', v)
        if os.path.exists(f): d[k] = open(f).read().replace('+880 1773-362693', '[phone]')
    if d:
        open(os.path.join(SRC, 'resumes.js'), 'w').write('// generated from my-real-resume/*.txt by build.py (git-ignored)\nconst JR_RESUME_TEXT = ' + json.dumps(d, ensure_ascii=False, indent=1) + ';\n')
    elif not os.path.exists(os.path.join(SRC, 'resumes.js')):
        open(os.path.join(SRC, 'resumes.js'), 'w').write('const JR_RESUME_TEXT = {};\n')
gen_resumes()

def src(*names):
    return '\n'.join(open(os.path.join(SRC, n + '.js')).read() for n in names)

CFG_FROM_STATE = r"""
function jrStateGet(rows, k) { const r = rows.find(x => x && x.key === k); return r ? r.value : undefined; }
function jrCfgFromState(rows) {
  let cfg = null;
  try { cfg = JSON.parse(jrStateGet(rows, 'config') || 'null'); } catch (e) { cfg = null; }
  if (!cfg || !cfg.settings) cfg = jrBuildConfig({}, new Date().toISOString());
  if (!cfg.settings.telegram_chat_id && jrStateGet(rows, 'telegram_chat_id')) cfg.settings.telegram_chat_id = String(jrStateGet(rows, 'telegram_chat_id'));
  const p = jrStateGet(rows, 'paused');
  if (p === 'true' || p === 'false') cfg.settings.paused = p === 'true';
  return cfg;
}
"""

nodes, conns = [], {}
def uid(name):
    return str(uuid.UUID(hashlib.md5(('job-radar:' + name).encode()).hexdigest()))

def N(name, ntype, ver, params, pos, cred=None, **kw):
    n = {"id": uid(name), "name": name, "type": ntype, "typeVersion": ver, "position": pos, "parameters": params}
    if cred: n["credentials"] = cred
    n.update(kw)
    nodes.append(n)
    return name

def C(a, b, out=0, inp=0):
    conns.setdefault(a, {"main": []})
    m = conns[a]["main"]
    while len(m) <= out: m.append([])
    m[out].append({"node": b, "type": "main", "index": inp})

def code(name, pos, body, mods=(), per_item=False, **kw):
    js = (src(*mods) + '\n' if mods else '') + body.strip() + '\n'
    p = {"jsCode": js}
    if per_item: p["mode"] = "runOnceForEachItem"
    return N(name, 'n8n-nodes-base.code', 2, p, pos, **kw)

def dt_rl(tid, name):
    return {"__rl": True, "mode": "id", "value": tid, "cachedResultName": name}

def dt_get(name, pos, table, tname, conditions=None, limit=50, return_all=False, order=None, match='allConditions', **kw):
    p = {"operation": "get", "dataTableId": dt_rl(table, tname)}
    if conditions:
        p["matchType"] = match
        p["filters"] = {"conditions": conditions}
    if return_all: p["returnAll"] = True
    else: p["limit"] = limit
    if order:
        p["orderBy"] = True; p["orderByColumn"] = order[0]; p["orderByDirection"] = order[1]
    return N(name, 'n8n-nodes-base.dataTable', 1.1, p, pos, **kw)

def dt_write(name, pos, op, table, tname, values, conditions=None, **kw):
    p = {"operation": op, "dataTableId": dt_rl(table, tname),
         "columns": {"mappingMode": "defineBelow", "value": values, "matchingColumns": [], "schema": []}, "options": {}}
    if op == 'insert': p.pop("operation")
    if conditions:
        p["matchType"] = "allConditions"
        p["filters"] = {"conditions": conditions}
    return N(name, 'n8n-nodes-base.dataTable', 1.1, p, pos, **kw)

def cond(key, value, c='eq'):
    return {"keyName": key, "condition": c, "keyValue": value}

def sheet_read(name, pos, tab):
    return N(name, 'n8n-nodes-base.googleSheets', 4.7, {
        "documentId": {"__rl": True, "mode": "id", "value": "={{ $('📖 Get State').all().map(i => i.json).find(r => r.key === 'sheet_id')?.value || 'SHEET_NOT_SET' }}"},
        "sheetName": {"__rl": True, "mode": "name", "value": tab},
        "options": {"dataLocationOnSheet": {"values": {"rangeDefinition": "detectAutomatically"}},
                    "outputFormatting": {"values": {"general": "UNFORMATTED_VALUE", "date": "FORMATTED_STRING"}}}},
        pos, GSHEETS_CRED, executeOnce=True, alwaysOutputData=True, onError='continueRegularOutput')

TRACKER_COLS = ['job_key', 'status', 'score', 'title', 'company', 'eligibility', 'resume', 'source', 'apply_url', 'sent_at', 'updated_at']
def tracker(name, pos, sheet_expr, values):
    schema = [{"id": c, "displayName": c, "required": False, "defaultMatch": c == 'job_key', "display": True, "type": "string",
               "canBeUsedToMatch": True, "removed": c not in values} for c in TRACKER_COLS]
    return N(name, 'n8n-nodes-base.googleSheets', 4.7, {
        "operation": "appendOrUpdate",
        "documentId": {"__rl": True, "mode": "id", "value": sheet_expr},
        "sheetName": {"__rl": True, "mode": "name", "value": "Tracker"},
        "columns": {"mappingMode": "defineBelow", "value": values, "matchingColumns": ["job_key"], "schema": schema},
        "options": {}}, pos, GSHEETS_CRED, onError='continueRegularOutput')

def http(name, pos, url, slow_ms=0, batch=1, timeout=20000, text=True, method='GET', extra=None, retry=False, **kw):
    opts = {"response": {"response": {"fullResponse": True, "neverError": True}}, "timeout": timeout}
    if text: opts["response"]["response"]["responseFormat"] = "text"
    if slow_ms: opts["batching"] = {"batch": {"batchSize": batch, "batchInterval": slow_ms}}
    p = {"method": method, "url": url, "sendHeaders": True,
         "headerParameters": {"parameters": [{"name": "User-Agent", "value": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36"},
                                              {"name": "Accept", "value": "text/html,application/json,application/xml;q=0.9,*/*;q=0.8"},
                                              {"name": "Accept-Language", "value": "en-US,en;q=0.9"}]},
         "options": opts}
    if extra: p.update(extra)
    extra_kw = {"onError": "continueRegularOutput"}
    if retry: extra_kw.update({"retryOnFail": True, "maxTries": 2, "waitBetweenTries": 5000})
    extra_kw.update(kw)
    return N(name, 'n8n-nodes-base.httpRequest', 4.4, p, pos, **extra_kw)

def tg_send(name, pos, chat, text, keyboard=None, **kw):
    p = {"chatId": chat, "text": text,
         "additionalFields": {"appendAttribution": False, "parse_mode": "HTML", "disable_web_page_preview": True}}
    if keyboard:
        p["replyMarkup"] = "inlineKeyboard"; p["inlineKeyboard"] = keyboard
    return N(name, 'n8n-nodes-base.telegram', 1.2, p, pos, TG_CRED, **kw)

def keyboard(ref, mark=False):
    url_btn = lambda t, f: {"text": t, "additionalFields": {"url": "={{ " + ref + "." + f + " }}"}}
    st = {'s': 'saved', 'a': 'applied', 'k': 'skipped', 'x': 'notrel', 'i': 'interview', 'd': 'declined'}
    def cb_btn(t, a):
        text = ("={{ " + ref + ".status === '" + st[a] + "' ? '" + t + " ✓' : '" + t + "' }}") if mark else t
        return {"text": text, "additionalFields": {"callback_data": "=" + a + "|{{ " + ref + ".job_key }}"}}
    return {"rows": [
        {"row": {"buttons": [url_btn('🚀 Apply', 'apply_url'), url_btn('🤝 Referral', 'referral_url'), url_btn('👤 Hiring team', 'hiring_url')]}},
        {"row": {"buttons": [cb_btn('💾 Save', 's'), cb_btn('✅ Applied', 'a'), cb_btn('⏭ Skip', 'k'), cb_btn('👎 Not relevant', 'x')]}},
        {"row": {"buttons": [{"text": "✍️ Cover letter", "additionalFields": {"callback_data": "=c|{{ " + ref + ".job_key }}"}}, cb_btn('🎤 Interview', 'i'), cb_btn('❌ No luck', 'd')]}},
    ]}

def iff(name, pos, expr, **kw):
    return N(name, 'n8n-nodes-base.if', 2.2, {"conditions": {
        "options": {"caseSensitive": True, "leftValue": "", "typeValidation": "loose", "version": 2}, "combinator": "and",
        "conditions": [{"id": uid(name + 'c'), "leftValue": expr, "rightValue": "", "operator": {"type": "boolean", "operation": "true", "singleValue": True}}]},
        "options": {}}, pos, **kw)

def switch(name, pos, rules, all_match=False):
    vals = []
    for key, expr in rules:
        vals.append({"conditions": {"options": {"caseSensitive": True, "leftValue": "", "typeValidation": "loose", "version": 3},
                                    "conditions": [{"id": uid(name + key), "leftValue": expr, "rightValue": "", "operator": {"type": "boolean", "operation": "true", "singleValue": True}}],
                                    "combinator": "and"}, "renameOutput": True, "outputKey": key})
    opts = {"allMatchingOutputs": True} if all_match else {}
    return N(name, 'n8n-nodes-base.switch', 3.4, {"rules": {"values": vals}, "options": opts}, pos)

def sticky(name, pos, w, h, color, text):
    N(name, 'n8n-nodes-base.stickyNote', 1, {"content": text, "height": h, "width": w, "color": color}, pos)

X = lambda i: i * 240
# ---------------------------------------------------------------- title & notes
sticky('📌 Title', [X(-1) - 40, -820], 760, 560, 7,
       "## 🎯 Job Radar " + VERSION + "\n**Finds remote jobs for Mojahid (Shopify · WordPress · Laravel · Frontend · Automation), scores them against the right resume, and drips the best ones to Telegram.**\n\n"
       "**Lanes (top → bottom)**\n1 · Collect – every 2 h (LinkedIn max every 5 h): Sheet → config → fetch ~80 sources → normalize → pre-filter → save NEW jobs\n"
       "2 · Tick – every 15 min: rule score → free Gemini fit score → verify link → send best 2\n"
       "3 · Telegram – buttons (Save/Applied/Skip/Not relevant) + commands (/top /saved /applied /stats /pause /resume /reload /run)\n"
       "4 · Nightly summary 22:00 + cleanup · 5 · Error alerts · 0 · Run-now webhook\n\n"
       "**Change settings in the Google Sheet 'Job Radar Control', not in nodes.** Storage: Data Tables jr_jobs / jr_runs / jr_state.\n"
       "Debug: Executions → newest → follow the green line. Code lives in real-workflows/job-radar/src (tested by test/run.js).")

# ---------------------------------------------------------------- 0 · run-now webhook
Y0 = -180
sticky('0 · Run now', [X(0) - 40, Y0 - 120], 700, 300, 6, "### 0 · Run now (manual)\nGET /webhook/" + RUN_PATH + "?lane=collect | tick | digest\nUse for testing or to force a run.")
N('🧪 Run Now', 'n8n-nodes-base.webhook', 2, {"httpMethod": "GET", "path": RUN_PATH, "responseMode": "onReceived", "options": {}}, [X(0), Y0], webhookId=uid('webhook-run'))
switch('🔀 Which Lane', [X(1), Y0], [
    ('collect', "={{ ($json.query.lane || 'collect') === 'collect' }}"),
    ('tick', "={{ $json.query.lane === 'tick' }}"),
    ('digest', "={{ $json.query.lane === 'digest' }}")])
C('🧪 Run Now', '🔀 Which Lane')

# ---------------------------------------------------------------- 1 · collect
Y1 = 200
sticky('1 · Collect', [X(0) - 40, Y1 - 140], X(17), 620, 4,
       "### 1 · Collect (every 2 h; LinkedIn at most every 5 h)\nReads the Google Sheet (falls back to last config / defaults if the sheet is down) → plans one request per source/query/company → LinkedIn requests are slow (12 s apart) → every response is parsed into one job shape → logged to jr_runs → pre-filtered (title relevance, age, reject rules) → inserted into jr_jobs as **new** only if the job_key is not already there.")
N('⏰ Every 1h', 'n8n-nodes-base.scheduleTrigger', 1.2, {"rule": {"interval": [{"field": "hours", "hoursInterval": 1}]}}, [X(0), Y1])
dt_get('📖 Get State', [X(1), Y1], STATE, 'jr_state', return_all=True, executeOnce=True, alwaysOutputData=True)
C('⏰ Every 1h', '📖 Get State'); C('🔀 Which Lane', '📖 Get State', 0)
prev = '📖 Get State'
for i, tab in enumerate(['Settings', 'Sources', 'Searches', 'Roles', 'Rules', 'Companies']):
    nm = '📗 Read ' + tab
    sheet_read(nm, [X(2 + i), Y1], tab)
    C(prev, nm); prev = nm
code('🧩 Build Config', [X(8), Y1], CFG_FROM_STATE + r"""
const st = $('📖 Get State').all().map(i => i.json);
const rows = n => { try { return $(n).all().map(i => i.json).filter(r => r && !r.error && Object.keys(r).length > 1); } catch (e) { return []; } };
const tabs = { Settings: rows('📗 Read Settings'), Sources: rows('📗 Read Sources'), Searches: rows('📗 Read Searches'), Roles: rows('📗 Read Roles'), Rules: rows('📗 Read Rules'), Companies: rows('📗 Read Companies') };
const sheetOk = Object.values(tabs).some(a => a.length > 0);
let prevCfg = null; try { prevCfg = JSON.parse(jrStateGet(st, 'config') || 'null'); } catch (e) {}
let cfg;
if (!sheetOk && prevCfg && prevCfg.settings && prevCfg.from_sheet) { cfg = prevCfg; cfg.notes = ['Google Sheet unreachable – using last config saved from the sheet (' + prevCfg.built_at + ')']; }
else { cfg = jrBuildConfig(tabs, new Date().toISOString()); cfg.from_sheet = sheetOk; }
if (!cfg.settings.telegram_chat_id && jrStateGet(st, 'telegram_chat_id')) cfg.settings.telegram_chat_id = String(jrStateGet(st, 'telegram_chat_id'));
let mode = 'collect', chat = cfg.settings.telegram_chat_id;
try { if ($('🤖 Route Update').isExecuted) { const r = $('🤖 Route Update').first().json; mode = r.command === 'reload' ? 'reload' : 'run'; chat = r.chat_id; } } catch (e) {}
return [{ json: { config: cfg, config_json: JSON.stringify(cfg), mode, chat_id: chat, sheet_ok: sheetOk, notes: cfg.notes || [] } }];
""", mods=('lib', 'defaults', 'build_config'))
C(prev, '🧩 Build Config')
dt_write('💾 Save Config', [X(9), Y1], 'upsert', STATE, 'jr_state',
         {"key": "config", "value": "={{ $json.config_json }}", "updated_at": "={{ $now.toISO() }}"}, [cond('key', 'config')])
C('🧩 Build Config', '💾 Save Config')
switch('🔀 Collect or Ack', [X(10), Y1], [
    ('collect', "={{ $('🧩 Build Config').first().json.mode !== 'reload' }}"),
    ('ack', "={{ ['reload', 'run'].includes($('🧩 Build Config').first().json.mode) }}")], all_match=True)
C('💾 Save Config', '🔀 Collect or Ack')
tg_send('📤 Ack Command', [X(11), Y1 + 260], "={{ $('🧩 Build Config').first().json.chat_id }}",
        "={{ $('🧩 Build Config').first().json.mode === 'reload' ? '🔄 Settings reloaded.' + ($('🧩 Build Config').first().json.sheet_ok ? ' Google Sheet OK ✅' : ' ⚠️ Google Sheet unreachable – using saved/default settings.') : '🚀 Collecting jobs now. New matches arrive over the next 15-minute ticks.' }}",
        onError='continueRegularOutput')
C('🔀 Collect or Ack', '📤 Ack Command', 1)
dt_get('📖 Recent Runs', [X(11), Y1], RUNS, 'jr_runs', [cond('source', 'linkedin')], limit=60, order=('ts', 'DESC'), executeOnce=True, alwaysOutputData=True)  # LinkedIn rows only: cooldown + 5 h spacing must see the last LinkedIn run even when 200+ other sources are logged per run
C('🔀 Collect or Ack', '📖 Recent Runs', 0)
code('🗺️ Plan Fetches', [X(12), Y1], r"""
const cfg = $('🧩 Build Config').first().json.config;
const runs = $('📖 Recent Runs').all().map(i => i.json).filter(r => r && r.source);
let hn = null;
if (cfg.sources.some(s => s.enabled && s.kind === 'hn')) {
  try {
    const r = await this.helpers.httpRequest({ url: 'https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=10', json: true, timeout: 15000 });
    const h = (r.hits || []).find(x => /who is hiring/i.test(x.title || ''));
    if (h) hn = h.objectID;
  } catch (e) {}
}
return jrPlan(cfg, runs, hn, Date.now()).map(r => ({ json: r }));
""", mods=('lib', 'plan'))
C('📖 Recent Runs', '🗺️ Plan Fetches')
switch('🔀 Pace', [X(13), Y1], [
    ('slow', "={{ $json.kind !== 'skip' && $json.pace === 'slow' }}"),
    ('fast', "={{ $json.kind !== 'skip' && $json.pace !== 'slow' }}"),
    ('skip', "={{ $json.kind === 'skip' }}")])
C('🗺️ Plan Fetches', '🔀 Pace')
http('🌐 Fetch Slow (LinkedIn)', [X(14), Y1 - 140], "={{ $json.url }}", slow_ms=12000, batch=1, timeout=20000)
http('🌐 Fetch Fast', [X(14), Y1 + 60], "={{ $json.url }}", slow_ms=800, batch=4, timeout=25000, retry=True)
C('🔀 Pace', '🌐 Fetch Slow (LinkedIn)', 0); C('🔀 Pace', '🌐 Fetch Fast', 1)
code('🧾 Parse & Normalize', [X(15), Y1], r"""
const plan = $('🗺️ Plan Fetches').item.json;
const cfg = $('🧩 Build Config').first().json.config;
let resp = {};
if (plan.kind !== 'skip') {
  if ($json.error) resp = { error: String($json.error.message || JSON.stringify($json.error)).slice(0, 300), statusCode: Number($json.error.httpCode || $json.error.status) || 0 };
  else resp = { statusCode: $json.statusCode, body: $json.body !== undefined ? $json.body : $json.data };
}
const r = jrParse(plan, resp, cfg);
const jobs = r.jobs; delete r.jobs;
return { json: { run: r, jobs } };
""", mods=('lib', 'parse'), per_item=True)
C('🌐 Fetch Slow (LinkedIn)', '🧾 Parse & Normalize'); C('🌐 Fetch Fast', '🧾 Parse & Normalize'); C('🔀 Pace', '🧾 Parse & Normalize', 2)
dt_write('📝 Log Fetch', [X(16), Y1 + 260], 'insert', RUNS, 'jr_runs', {
    "run_id": "={{ $execution.id }}", "source": "={{ $json.run.source }}", "kind": "={{ $json.run.kind }}", "query": "={{ $json.run.query || '' }}",
    "http_status": "={{ $json.run.http_status }}", "fetched": "={{ $json.run.fetched }}", "error": "={{ ($json.run.error || '').slice(0, 300) }}", "ts": "={{ $now.toISO() }}"},
    onError='continueRegularOutput')
N('✂️ Split Jobs', 'n8n-nodes-base.splitOut', 1, {"fieldToSplitOut": "jobs", "options": {}}, [X(16), Y1])
C('🧾 Parse & Normalize', '✂️ Split Jobs'); C('🧾 Parse & Normalize', '📝 Log Fetch')
code('🧹 Pre-filter & Dedupe', [X(17), Y1], CFG_FROM_STATE + r"""
let cfg; try { cfg = $('🧩 Build Config').first().json.config; } catch (e) { cfg = null; }
if (!cfg) cfg = jrCfgFromState($('📖 Load State (Email)').all().map(i => i.json));
const roles = jrCompileRoles(cfg), rules = jrCompileRules(cfg), now = Date.now();
const seen = new Set(), out = [];
for (const it of $input.all()) {
  const j = it.json;
  if (!j || !j.job_key || seen.has(j.job_key)) continue;
  const p = jrPrefilter(j, cfg, roles, rules, now);
  if (!p.keep) continue;
  seen.add(j.job_key);
  out.push({ json: Object.assign({}, j, { prefilter: p.reason }) });
}
return out;
""", mods=('lib', 'defaults', 'build_config', 'score'))
C('✂️ Split Jobs', '🧹 Pre-filter & Dedupe')
N('🆕 Is New Job?', 'n8n-nodes-base.dataTable', 1.1, {"operation": "rowNotExists", "dataTableId": dt_rl(JOBS, 'jr_jobs'),
  "matchType": "allConditions", "filters": {"conditions": [cond('job_key', "={{ $json.job_key }}")]}}, [X(18), Y1])
C('🧹 Pre-filter & Dedupe', '🆕 Is New Job?')
dt_write('💾 Insert Job', [X(19), Y1], 'insert', JOBS, 'jr_jobs', {
    "job_key": "={{ $json.job_key }}", "status": "new", "source": "={{ $json.source }}", "source_id": "={{ $json.source_id }}",
    "title": "={{ $json.title }}", "company": "={{ $json.company }}", "location": "={{ $json.location }}", "remote_scope": "={{ $json.remote_scope }}",
    "eligibility": "={{ $json.remote_scope }}", "salary": "={{ $json.salary }}", "employment_type": "={{ $json.employment_type }}",
    "posted_at": "={{ $json.posted_at }}", "apply_url": "={{ $json.apply_url }}", "source_url": "={{ $json.source_url }}",
    "description": "={{ $json.description }}", "tags": "={{ $json.tags }}", "is_gig": "={{ $json.is_gig === true }}",
    "reasons": "={{ $json.prefilter }}", "rule_score": 0, "final_score": 0, "first_seen": "={{ $now.toISO() }}", "details": "={{ $json.details || '' }}"})
C('🆕 Is New Job?', '💾 Insert Job')

# ---------------------------------------------------------------- 2 · tick (score → AI → send)
Y2 = 1000
sticky('2 · Tick', [X(0) - 40, Y2 - 160], X(14), 980, 2,
       "### 2 · Tick (every 15 min) – three branches run top → bottom\n**2a Score:** new jobs → hard rules (region/citizenship/stack) + 0–100 rule score → `ai_pending` / `queued` / `low` / `rejected`.\n"
       "**2b AI:** top `ai_pending` by rule score → LinkedIn jobs get their full description first → OpenAI fit score (primary) → if OpenAI fails: free Gemini (backup) → blended final score. If AI fails or quota ends → falls back to the rule score (never stuck).\n"
       "**2c Send:** only when not paused and outside quiet hours → best `queued` jobs → link re-checked right now (dead = not sent) → Telegram card with buttons → tracker.")
N('⏱️ Every 10 min', 'n8n-nodes-base.scheduleTrigger', 1.2, {"rule": {"interval": [{"field": "minutes", "minutesInterval": 10}]}}, [X(0), Y2 + 200])
dt_get('📖 Load State', [X(1), Y2 + 200], STATE, 'jr_state', return_all=True, executeOnce=True, alwaysOutputData=True)
C('⏱️ Every 10 min', '📖 Load State'); C('🔀 Which Lane', '📖 Load State', 1)
code('🧭 Context', [X(2), Y2 + 200], CFG_FROM_STATE + r"""
const st = $input.all().map(i => i.json);
const cfg = jrCfgFromState(st);
const hour = Number($now.setZone('Asia/Dhaka').toFormat('H'));
const qs = cfg.settings.quiet_start_hour, qe = cfg.settings.quiet_end_hour;
const quiet = qs === qe ? false : (qs > qe ? (hour >= qs || hour < qe) : (hour >= qs && hour < qe));
const chat = String(cfg.settings.telegram_chat_id || '');
let q = {}; try { if ($('🧪 Run Now').isExecuted) q = $('🧪 Run Now').first().json.query || {}; } catch (e) {}
const force = q.force === '1';
const n = Math.max(1, Math.min(5, Number(q.n) || 1));
return [{ json: { cfg, paused: cfg.settings.paused, quiet, hour, chat_id: chat, sheet_id: jrStateGet(st, 'sheet_id') || '', force,
  send_n: force ? n : cfg.settings.send_per_tick,
  can_send: !!chat && (force || (!cfg.settings.paused && !quiet)), ai_on: !!cfg.settings.ai_enabled, run_ai: !!cfg.settings.ai_enabled && !force } }];
""", mods=('lib', 'defaults', 'build_config'))
C('📖 Load State', '🧭 Context')
# 2a score (top)
Ya = Y2
dt_get('📥 Get New Jobs', [X(3), Ya], JOBS, 'jr_jobs', [cond('status', 'new')], limit=150)
code('🧮 Rule Score', [X(4), Ya], r"""
const cfg = $('🧭 Context').first().json.cfg;
const roles = jrCompileRoles(cfg), rules = jrCompileRules(cfg), now = Date.now();
return $input.all().filter(i => i.json && i.json.job_key).map(i => {
  const j = i.json, s = jrRuleScore(j, cfg, roles, rules, now);
  return { json: { job_key: j.job_key, status: jrAfterRules(s, cfg), rule_score: s.rule_score, final_score: s.rule_score, reasons: s.reasons, category: s.category, resume: s.resume, eligibility: s.eligibility } };
});
""", mods=('lib', 'score'))
dt_write('💾 Save Rule Score', [X(5), Ya], 'update', JOBS, 'jr_jobs', {
    "status": "={{ $json.status }}", "rule_score": "={{ $json.rule_score }}", "final_score": "={{ $json.final_score }}", "reasons": "={{ $json.reasons }}",
    "category": "={{ $json.category }}", "resume": "={{ $json.resume }}", "eligibility": "={{ $json.eligibility }}", "scored_at": "={{ $now.toISO() }}"},
    [cond('job_key', "={{ $json.job_key }}")])
C('🧭 Context', '📥 Get New Jobs'); C('📥 Get New Jobs', '🧮 Rule Score'); C('🧮 Rule Score', '💾 Save Rule Score')
# 2b AI (middle)
Yb = Y2 + 220
iff('❓ Run AI Now?', [X(3), Yb - 140], "={{ $json.run_ai }}")
dt_get('📥 Rule-only Queued', [X(4), Yb - 300], JOBS, 'jr_jobs', [cond('status', 'queued'), cond('ai_status', 'fallback')], limit=10, executeOnce=True)
dt_write('💾 Re-check With AI', [X(5), Yb - 300], 'update', JOBS, 'jr_jobs', {"status": "ai_pending", "ai_status": "retry"}, [cond('job_key', "={{ $json.job_key }}")])
dt_get('📖 Feedback', [X(4), Yb - 140], JOBS, 'jr_jobs', [cond('status', 'saved'), cond('status', 'applied'), cond('status', 'interview'), cond('status', 'notrel')], limit=40, order=('acted_at', 'DESC'), match='anyCondition', executeOnce=True, alwaysOutputData=True)
dt_get('📥 Get AI Pending', [X(5), Yb - 140], JOBS, 'jr_jobs', [cond('status', 'ai_pending')], limit="={{ $('🧭 Context').first().json.cfg.settings.ai_per_tick }}", order=('rule_score', 'DESC'), executeOnce=True)
iff('❓ Needs LinkedIn Detail?', [X(4), Yb], "={{ $('🧭 Context').first().json.ai_on && ((/^linkedin/.test($json.source) && String($json.description || '').length < 200) || (/^jobgether/.test($json.source) && /^Jobgether listing/.test(String($json.description || '')))) }}")
http('🌐 LinkedIn Detail', [X(5), Yb - 100], "={{ /^jobgether/.test($json.source) ? $json.apply_url : 'https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/' + String($json.source_id || '').replace(/^.*:/, '').replace(/\\/$/, '') }}", slow_ms=8000, batch=1, timeout=20000)
code('🧾 Merge Detail', [X(6), Yb - 100], r"""
const row = Object.assign({}, $('📥 Get AI Pending').item.json);
const raw = $json.body !== undefined ? $json.body : $json.data;
const body = typeof raw === 'string' ? raw : '';
if (Number($json.statusCode) === 200 && body && /^jobgether/.test(row.source)) {
  const d = jrJobPostingLd(body);
  if (d.description) row.description = ((d.employment ? 'Type: ' + d.employment + '\n' : '') + jrAiDesc(d.description)).slice(0, 4500);
  if (d.closed) row.closed_detail = true;
  if (d.description && jrForeignText(d.description)) row.foreign_detail = true;
} else if (Number($json.statusCode) === 200 && body) {
  const d = jrLinkedInDetail(body);
  if (d.description) row.description = (d.description + (d.criteria ? '\n' + d.criteria : '') + (d.applicants ? '\n' + d.applicants : '')).slice(0, 4500);
  if (d.closed) row.closed_detail = true;
  if (d.applicants) row.li_applicants = d.applicants;
}
return { json: row };
""", mods=('lib', 'telegram', 'score', 'ai'), per_item=True)
code('🧱 Build AI Request', [X(7), Yb], r"""
const cfg = Object.assign({}, $('🧭 Context').first().json.cfg);
const fbRows = $('📖 Feedback').all().map(i => i.json).filter(r => r && r.job_key);
cfg.feedback = { liked: fbRows.filter(r => ['saved', 'applied', 'interview'].includes(r.status)), disliked: fbRows.filter(r => r.status === 'notrel') };
const S = cfg.settings;
const model = ($json.ai_status === 'quota_wait' && S.ai_model_fallback) ? S.ai_model_fallback : S.ai_model;
const body = jrAiRequest($json, cfg);
if (/gemini-2\.5/.test(model)) body.generationConfig.thinkingConfig = { thinkingBudget: 0 }; // 2.5 models think by default and can use up the output budget
return { json: Object.assign({}, $json, { ai_body: body, ai_model_used: model, openai_on: !!S.openai_enabled && !!S.openai_model, openai_body: jrOpenAiRequest($json, cfg) }) };
""", mods=('lib', 'ai'), per_item=True)
iff('❓ AI On?', [X(8), Yb], "={{ $('🧭 Context').first().json.ai_on }}")
iff('❓ OpenAI On?', [X(8), Yb - 220], "={{ $json.openai_on }}")
N('🤖 OpenAI Fit Score (primary)', 'n8n-nodes-base.httpRequest', 4.4, {
    "method": "POST", "url": "https://api.openai.com/v1/responses",
    "authentication": "predefinedCredentialType", "nodeCredentialType": "openAiApi",
    "sendBody": True, "specifyBody": "json", "jsonBody": "={{ JSON.stringify($json.openai_body) }}",
    "options": {"batching": {"batch": {"batchSize": 1, "batchInterval": 1000}}, "timeout": 180000,
                "response": {"response": {"fullResponse": True, "neverError": True}}}},
    [X(9), Yb - 400], OAI_CRED, onError='continueRegularOutput')
iff('✅ OpenAI OK?', [X(10), Yb - 400], "={{ Number($json.statusCode) === 200 && /fit_score/.test(typeof ($json.body ?? $json.data) === 'string' ? ($json.body ?? $json.data) : JSON.stringify($json.body ?? $json.data ?? '')) }}")
N('🤖 Gemini Fit Score', 'n8n-nodes-base.httpRequest', 4.4, {
    "method": "POST", "url": "={{ 'https://generativelanguage.googleapis.com/v1beta/models/' + ($('🧱 Build AI Request').item.json.ai_model_used || $('🧭 Context').first().json.cfg.settings.ai_model) + ':generateContent' }}",
    "authentication": "predefinedCredentialType", "nodeCredentialType": "googlePalmApi",
    "sendBody": True, "specifyBody": "json", "jsonBody": "={{ JSON.stringify($('🧱 Build AI Request').item.json.ai_body) }}",
    "options": {"batching": {"batch": {"batchSize": 1, "batchInterval": 13000}}, "timeout": 60000,
                "response": {"response": {"fullResponse": True, "neverError": True}}}},
    [X(10), Yb - 100], GEM_CRED, onError='continueRegularOutput')
code('🧠 Apply AI', [X(11), Yb], r"""
const cfg = $('🧭 Context').first().json.cfg;
const row = $('🧱 Build AI Request').item.json;
let ai, retryLater = false;
if ($json.ai_body !== undefined) ai = { ok: false, error: 'AI disabled' };
else if ($json.error) {
  ai = { ok: false, error: 'AI request failed: ' + String($json.error.message || '').slice(0, 150) };
  const ageH0 = jrAgeHours(row.first_seen, Date.now());
  if (ageH0 !== null && ageH0 < 6) retryLater = true;
}
else if (Number($json.statusCode) !== 200) {
  let m = ''; try { const rb = $json.body !== undefined ? $json.body : $json.data; const b = typeof rb === 'string' ? JSON.parse(rb) : rb; m = b && b.error && b.error.message; } catch (e) {}
  ai = { ok: false, error: 'Gemini HTTP ' + $json.statusCode + ' ' + String(m || '').slice(0, 150) };
  try { const o = $('🤖 OpenAI Fit Score (primary)').item.json; if (o && o.statusCode) ai.error = 'OpenAI HTTP ' + o.statusCode + ' → ' + ai.error; } catch (e) {}
  const ageH = jrAgeHours(row.first_seen, Date.now());
  if ([429, 500, 503].includes(Number($json.statusCode)) && ageH !== null && ageH < 6) retryLater = true;
} else ai = jrAiParse($json.body !== undefined ? $json.body : $json.data);
const fin = retryLater ? { status: 'ai_pending', final_score: Number(row.rule_score) || 0, ai_status: 'quota_wait', ai_reason: '[' + (row.ai_model_used || '') + '] ' + ai.error } : jrAiFinal(row, ai, cfg);
if (!retryLater && ai.ok) fin.ai_reason = fin.ai_reason || '';
if (!ai.ok && !retryLater && row.ai_status === 'retry') fin.ai_status = 'fallback_final';
if (row.closed_detail) { fin.status = 'expired'; fin.ai_reason = 'No longer accepting applications'; }
if (row.foreign_detail && fin.status !== 'expired') { fin.status = 'rejected'; fin.ai_reason = 'Non-English posting (local hire). ' + (fin.ai_reason || ''); }
let det = {}; try { det = JSON.parse(row.details || '{}') || {}; } catch (e) { det = {}; }
Object.assign(det, fin.details_ai || {}); if (row.li_applicants) det.applicants = row.li_applicants;
const rb = $json.body !== undefined ? $json.body : $json.data; let usage = 0, provider = '';
try { const o = typeof rb === 'string' ? JSON.parse(rb) : rb; if (o && o.usage) { usage = Number(o.usage.total_tokens) || 0; provider = 'ai:openai'; } else if (o && o.usageMetadata) { usage = Number(o.usageMetadata.totalTokenCount) || 0; provider = 'ai:gemini'; } } catch (e) {}
delete fin.details_ai;
return { json: Object.assign({ job_key: row.job_key, description: row.description || '', resume: row.resume || '', eligibility: row.eligibility || '', ai_score: 0, ai_missing: '', ai_pitch: '', ai_flags: '' }, fin, { details: JSON.stringify(det).slice(0, 3000), ai_tokens: usage, ai_provider: provider }) };
""", mods=('lib', 'ai'), per_item=True)
dt_write('💾 Save AI Result', [X(12), Yb], 'update', JOBS, 'jr_jobs', {
    "status": "={{ $json.status }}", "final_score": "={{ $json.final_score }}", "ai_score": "={{ $json.ai_score || 0 }}", "ai_status": "={{ $json.ai_status }}",
    "ai_reason": "={{ $json.ai_reason || '' }}", "ai_missing": "={{ $json.ai_missing || '' }}", "ai_pitch": "={{ $json.ai_pitch || '' }}", "ai_flags": "={{ $json.ai_flags || '' }}",
    "resume": "={{ $json.resume || '' }}", "description": "={{ $json.description }}", "eligibility": "={{ $json.eligibility || '' }}", "details": "={{ $json.details || '' }}", "scored_at": "={{ $now.toISO() }}"},
    [cond('job_key', "={{ $json.job_key }}")])
C('🧭 Context', '❓ Run AI Now?'); C('❓ Run AI Now?', '📥 Rule-only Queued', 0); C('📥 Rule-only Queued', '💾 Re-check With AI')
C('❓ Run AI Now?', '📖 Feedback', 0); C('📖 Feedback', '📥 Get AI Pending'); C('📥 Get AI Pending', '❓ Needs LinkedIn Detail?')
C('❓ Needs LinkedIn Detail?', '🌐 LinkedIn Detail', 0); C('❓ Needs LinkedIn Detail?', '🧱 Build AI Request', 1)
C('🌐 LinkedIn Detail', '🧾 Merge Detail'); C('🧾 Merge Detail', '🧱 Build AI Request')
C('🧱 Build AI Request', '❓ AI On?'); C('❓ AI On?', '❓ OpenAI On?', 0); C('❓ AI On?', '🧠 Apply AI', 1)
C('❓ OpenAI On?', '🤖 OpenAI Fit Score (primary)', 0); C('❓ OpenAI On?', '🤖 Gemini Fit Score', 1)
C('🤖 OpenAI Fit Score (primary)', '✅ OpenAI OK?'); C('✅ OpenAI OK?', '🧠 Apply AI', 0); C('✅ OpenAI OK?', '🤖 Gemini Fit Score', 1)
C('🤖 Gemini Fit Score', '🧠 Apply AI'); C('🧠 Apply AI', '💾 Save AI Result')
iff('❓ Used AI Tokens?', [X(12), Yb + 180], "={{ !!$json.ai_provider }}")
dt_write('📝 Log AI Usage', [X(13), Yb + 180], 'insert', RUNS, 'jr_runs', {"run_id": "={{ $execution.id }}", "source": "={{ $json.ai_provider }}", "kind": "ai", "query": "={{ $json.job_key }}",
  "http_status": 200, "fetched": "={{ $json.ai_tokens }}", "error": "", "ts": "={{ $now.toISO() }}"}, onError='continueRegularOutput')
C('🧠 Apply AI', '❓ Used AI Tokens?'); C('❓ Used AI Tokens?', '📝 Log AI Usage', 0)
# 2c send (bottom)
Yc = Y2 + 560
iff('❓ Can Send Now?', [X(3), Yc], "={{ $json.can_send }}")
dt_get('📥 Get Queued', [X(4), Yc], JOBS, 'jr_jobs', [cond('status', 'queued')], limit=20, order=('final_score', 'DESC'), alwaysOutputData=True, executeOnce=True)
code('🎯 Pick Best Mix', [X(4), Yc + 180], r"""
const ctx = $('🧭 Context').first().json;
const pool = $input.all().map(i => i.json).filter(r => r && r.job_key);
// urgent fast lane: fresh, top-scored jobs are sent now on top of the normal drip (max 3 extra)
const urgent = ctx.force ? 0 : pool.filter(r => (Number(r.final_score) || 0) >= ctx.cfg.settings.urgent_score && (jrAgeHours(r.posted_at || r.first_seen, Date.now()) || 0) <= 48).length;
const picked = jrPickDiverse(pool, ctx.send_n + Math.min(3, urgent));
if (!picked.length && ctx.force) return [{ json: { empty: true, chat_id: ctx.chat_id } }];
return picked.map(r => ({ json: r }));
""", mods=('lib', 'telegram'))
http('🔎 Check Link Live', [X(6), Yc - 160], "={{ /^linkedin/.test($('🎯 Pick Best Mix').item.json.source) ? 'https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/' + String($('🎯 Pick Best Mix').item.json.source_id || '').replace(/^.*:/, '').replace(/\\/$/, '') : $('🎯 Pick Best Mix').item.json.apply_url }}", slow_ms=1500, batch=1, timeout=15000)
code('🏷️ Build Message', [X(6), Yc], r"""
const ctx = $('🧭 Context').first().json, cfg = ctx.cfg;
const row = Object.assign({}, $('🎯 Pick Best Mix').item.json);
const prev = $('📖 Applied History').all().map(i => i.json).filter(r => r && r.job_key && r.job_key !== row.job_key && jrCompanyNorm(r.company) === jrCompanyNorm(row.company) && jrCompanyNorm(row.company));
if (prev.length) row.prev_applied = prev.length + '× – last ' + String(prev[0].acted_at || '').slice(0, 10);
let resp;
if ($json.error) resp = { error: String($json.error.message || 'request failed'), statusCode: Number($json.error.httpCode) || 0 };
else { const raw = $json.body !== undefined ? $json.body : $json.data; resp = { statusCode: $json.statusCode, body: typeof raw === 'string' ? raw : JSON.stringify(raw || '') }; }
const now = Date.now();
const live = jrLiveness(row, resp);
const age = jrAgeHours(row.posted_at, now);
const stale = age !== null && age > cfg.settings.max_age_days * 24;
return { json: { job_key: row.job_key, expired: live.link_status === 'expired' || stale, link_status: stale ? 'stale' : live.link_status, why: live.why,
  msg: jrMessage(row, live, cfg, now, ''), apply_url: row.apply_url, referral_url: jrReferralUrl(row), hiring_url: jrHiringUrl(row), chat_id: ctx.chat_id, sheet_id: ctx.sheet_id,
  title: row.title, company: row.company, score: Number(row.final_score) || 0, eligibility: row.eligibility, resume: row.resume, source: row.source } };
""", mods=('lib', 'telegram'), per_item=True)
iff('❓ Link Dead / Stale?', [X(7), Yc], "={{ $json.expired }}")
dt_write('💾 Mark Expired', [X(8), Yc - 160], 'update', JOBS, 'jr_jobs', {"status": "expired", "link_status": "={{ $json.link_status + ': ' + $json.why }}"}, [cond('job_key', "={{ $json.job_key }}")])
tg_send('📤 Send Job Card', [X(8), Yc + 40], "={{ $json.chat_id }}", "={{ $json.msg }}", keyboard("$json"),
        retryOnFail=True, maxTries=3, waitBetweenTries=3000, onError='continueErrorOutput')
dt_write('💾 Mark Sent', [X(9), Yc + 40], 'update', JOBS, 'jr_jobs', {
    "status": "sent", "sent_at": "={{ $now.toISO() }}", "tg_message_id": "={{ String(($json.result || $json).message_id || '') }}",
    "msg_html": "={{ $('🏷️ Build Message').item.json.msg }}", "link_status": "={{ $('🏷️ Build Message').item.json.link_status }}"},
    [cond('job_key', "={{ $('🏷️ Build Message').item.json.job_key }}")])
tracker('📗 Tracker: Sent', [X(10), Yc + 40], "={{ $('🏷️ Build Message').item.json.sheet_id || 'SHEET_NOT_SET' }}", {
    "job_key": "={{ $('🏷️ Build Message').item.json.job_key }}", "status": "sent", "score": "={{ $('🏷️ Build Message').item.json.score }}",
    "title": "={{ $('🏷️ Build Message').item.json.title }}", "company": "={{ $('🏷️ Build Message').item.json.company }}",
    "eligibility": "={{ $('🏷️ Build Message').item.json.eligibility }}", "resume": "={{ $('🏷️ Build Message').item.json.resume }}",
    "source": "={{ $('🏷️ Build Message').item.json.source }}", "apply_url": "={{ $('🏷️ Build Message').item.json.apply_url }}",
    "sent_at": "={{ $now.setZone('Asia/Dhaka').toFormat('yyyy-LL-dd HH:mm') }}", "updated_at": "={{ $now.setZone('Asia/Dhaka').toFormat('yyyy-LL-dd HH:mm') }}"})
dt_get('📖 Applied History', [X(3), Yc + 180], JOBS, 'jr_jobs', [cond('status', 'applied'), cond('status', 'interview'), cond('status', 'declined')], limit=500, match='anyCondition', executeOnce=True, alwaysOutputData=True)
dt_write('💾 Unstick Sending', [X(3), Yc + 360], 'update', JOBS, 'jr_jobs', {"status": "queued"}, [cond('status', 'sending'), cond('sent_at', "={{ $now.minus({ minutes: 30 }).toISO() }}", 'lt')], executeOnce=True, alwaysOutputData=True, onError='continueRegularOutput')
C('🧭 Context', '❓ Can Send Now?'); C('❓ Can Send Now?', '💾 Unstick Sending', 0); C('💾 Unstick Sending', '📖 Applied History'); C('📖 Applied History', '📥 Get Queued'); C('📥 Get Queued', '🎯 Pick Best Mix'); C('🎯 Pick Best Mix', '❓ Have Jobs?')
iff('❓ Have Jobs?', [X(5), Yc + 180], "={{ !$json.empty }}")
tg_send('📤 Queue Empty', [X(6), Yc + 300], "={{ $json.chat_id }}", "📭 No new remote jobs waiting right now – everything good was already sent. New jobs are collected every hour from all sources; only fully-remote jobs open to Bangladesh/worldwide/Asia (or with no country limit) are sent.\n\nMeanwhile: /low (near-misses) · /recent · /find laravel · /followups", onError='continueRegularOutput')
dt_write('💾 Claim For Sending', [X(5), Yc - 160], 'update', JOBS, 'jr_jobs', {"status": "sending", "sent_at": "={{ $now.toISO() }}"}, [cond('job_key', "={{ $json.job_key }}"), cond('status', 'queued')])
C('❓ Have Jobs?', '💾 Claim For Sending', 0); C('💾 Claim For Sending', '🔎 Check Link Live'); C('❓ Have Jobs?', '📤 Queue Empty', 1)
C('🔎 Check Link Live', '🏷️ Build Message'); C('🏷️ Build Message', '❓ Link Dead / Stale?')
C('❓ Link Dead / Stale?', '💾 Mark Expired', 0); C('❓ Link Dead / Stale?', '📤 Send Job Card', 1)
dt_write('💾 Mark Send Failed', [X(9), Yc + 240], 'update', JOBS, 'jr_jobs', {"status": "send_failed", "link_status": "={{ 'telegram: ' + String(($json.error && ($json.error.message || $json.error.description)) || 'send failed').slice(0, 200) }}"},
         [cond('job_key', "={{ $('🏷️ Build Message').item.json.job_key }}")], onError='continueRegularOutput')
C('📤 Send Job Card', '💾 Mark Sent', 0); C('📤 Send Job Card', '💾 Mark Send Failed', 1); C('💾 Mark Sent', '📗 Tracker: Sent')

# ---------------------------------------------------------------- 3 · telegram
Y3 = 2200
sticky('3 · Telegram', [X(0) - 40, Y3 - 160], X(12), 760, 5,
       "### 3 · Telegram buttons & commands (dedicated bot)\nOnly YOUR chat (Settings → telegram_chat_id) is answered. If it is not set yet, the bot replies with your chat ID.\n"
       "Buttons update jr_jobs + the Tracker tab and re-draw the card with the new status. /reload re-reads the Sheet, /run starts a collection now.")
N('📨 Telegram Update', 'n8n-nodes-base.telegramTrigger', 1.5, {"updates": ["message", "callback_query"], "additionalFields": {}}, [X(0), Y3 + 200], TG_CRED, webhookId=uid('tg-trigger'),
  **({} if "--tg-live" in args else {"disabled": True}))
dt_get('📖 Load State (TG)', [X(1), Y3 + 200], STATE, 'jr_state', return_all=True, executeOnce=True, alwaysOutputData=True)
code('🤖 Route Update', [X(2), Y3 + 200], CFG_FROM_STATE + r"""
const st = $('📖 Load State (TG)').all().map(i => i.json);
const cfg = jrCfgFromState(st);
const owner = String(cfg.settings.telegram_chat_id || '');
const r = jrRoute($('📨 Telegram Update').first().json, cfg);
const out = Object.assign({}, r, { owner, sheet_id: jrStateGet(st, 'sheet_id') || '', reply: '' });
if (!owner) { out.route = 'reply'; out.reply = '👋 <b>Job Radar setup</b>\nYour chat ID is <code>' + jrEsc(r.chat_id) + '</code>.\nPut it in the Google Sheet → Settings → telegram_chat_id (or give it to your assistant), then send /reload.'; }
else if (r.chat_id !== owner) out.route = 'ignore';
else if (r.type === 'callback') out.route = r.action === 'c' ? 'cover' : (JR_ACTIONS[r.action] ? 'callback' : 'ignore');
else if (['top', 'saved', 'applied', 'stats', 'recent', 'low', 'find', 'sources', 'history', 'followups'].includes(r.command)) out.route = 'list';
else if (r.command === 'next') { out.route = 'next'; out.n = Math.max(1, Math.min(5, parseInt(r.arg, 10) || 1)); out.reply = '📨 Sending the next ' + out.n + ' best job card' + (out.n > 1 ? 's' : '') + '…'; }
else if (r.command === 'pause' || r.command === 'resume') {
  out.route = 'pause'; out.paused_value = r.command === 'pause' ? 'true' : 'false';
  out.reply = r.command === 'pause' ? '⏸ Paused. No jobs will be sent until /resume (collection keeps running).' : '▶️ Resumed. Jobs will be sent again outside quiet hours.';
} else if (r.command === 'reload' || r.command === 'run') out.route = 'collect';
else { out.route = 'reply'; out.reply = jrHelp(); }
return [{ json: out }];
""", mods=('lib', 'defaults', 'build_config', 'telegram'))
C('📨 Telegram Update', '📖 Load State (TG)'); C('📖 Load State (TG)', '🤖 Route Update')
switch('🔀 Route', [X(3), Y3 + 200], [
    ('callback', "={{ $json.route === 'callback' }}"), ('list', "={{ $json.route === 'list' }}"),
    ('pause', "={{ $json.route === 'pause' }}"), ('collect', "={{ $json.route === 'collect' }}"), ('reply', "={{ $json.route === 'reply' }}"),
    ('next', "={{ $json.route === 'next' }}"), ('cover', "={{ $json.route === 'cover' }}")])
C('🤖 Route Update', '🔀 Route')
# callback
dt_get('📖 Get Job', [X(4), Y3], JOBS, 'jr_jobs', [cond('job_key', "={{ $json.job_key }}")], limit=1, alwaysOutputData=True)
code('🧾 Apply Action', [X(5), Y3], CFG_FROM_STATE + r"""
const r = $('🤖 Route Update').first().json;
const cfg = jrCfgFromState($('📖 Load State (TG)').all().map(i => i.json));
const row = ($input.first() && $input.first().json) || {};
const found = !!row.job_key;
const status = JR_ACTIONS[r.action];
const label = JR_STATUS_LABEL[status] || status;
const base = row.msg_html || (found ? jrMessage(row, null, cfg, Date.now(), '') : '');
const stamp = $now.setZone('Asia/Dhaka').toFormat('dd LLL HH:mm');
return [{ json: { found, job_key: r.job_key, status, answer: found ? (JR_ANSWER[status] || label) : 'Job not found in history', msg: base ? '<b>' + label + ' · ' + stamp + '</b>\n\n' + base : '',
  chat_id: r.chat_id, message_id: r.message_id, callback_id: r.callback_id, apply_url: row.apply_url || 'https://t.me', referral_url: found ? jrReferralUrl(row) : 'https://t.me', hiring_url: found ? jrHiringUrl(row) : 'https://t.me',
  title: row.title || '', company: row.company || '', score: Number(row.final_score) || 0, eligibility: row.eligibility || '', resume: row.resume || '', source: row.source || '', sheet_id: r.sheet_id, stamp } }];
""", mods=('lib', 'defaults', 'build_config', 'telegram'))
N('✅ Answer Button', 'n8n-nodes-base.telegram', 1.2, {"resource": "callback", "operation": "answerQuery", "queryId": "={{ $json.callback_id }}",
  "additionalFields": {"text": "={{ $json.answer }}"}}, [X(6), Y3], TG_CRED, onError='continueRegularOutput')
dt_write('💾 Save Action', [X(7), Y3], 'update', JOBS, 'jr_jobs', {"status": "={{ $('🧾 Apply Action').first().json.status }}", "acted_at": "={{ $now.toISO() }}"},
         [cond('job_key', "={{ $('🧾 Apply Action').first().json.found ? $('🧾 Apply Action').first().json.job_key : '__none__' }}")])
N('✏️ Update Card', 'n8n-nodes-base.telegram', 1.2, {"operation": "editMessageText", "messageType": "message",
  "chatId": "={{ $('🧾 Apply Action').first().json.chat_id }}", "messageId": "={{ $('🧾 Apply Action').first().json.message_id }}",
  "text": "={{ $('🧾 Apply Action').first().json.msg || 'Job not found' }}", "replyMarkup": "inlineKeyboard",
  "inlineKeyboard": keyboard("$('🧾 Apply Action').first().json", mark=True),
  "additionalFields": {"parse_mode": "HTML", "disable_web_page_preview": True}}, [X(8), Y3], TG_CRED, onError='continueRegularOutput')
tracker('📗 Tracker: Action', [X(9), Y3], "={{ $('🧾 Apply Action').first().json.sheet_id || 'SHEET_NOT_SET' }}", {
    "job_key": "={{ $('🧾 Apply Action').first().json.job_key }}", "status": "={{ $('🧾 Apply Action').first().json.status }}",
    "score": "={{ $('🧾 Apply Action').first().json.score }}", "title": "={{ $('🧾 Apply Action').first().json.title }}",
    "company": "={{ $('🧾 Apply Action').first().json.company }}", "apply_url": "={{ $('🧾 Apply Action').first().json.apply_url }}",
    "updated_at": "={{ $('🧾 Apply Action').first().json.stamp }}"})
C('🔀 Route', '📖 Get Job', 0); C('📖 Get Job', '🧾 Apply Action'); C('🧾 Apply Action', '✅ Answer Button')
C('✅ Answer Button', '💾 Save Action'); C('💾 Save Action', '✏️ Update Card'); C('✏️ Update Card', '📗 Tracker: Action')
# list
dt_get('📖 Get Recent Jobs', [X(4), Y3 + 200], JOBS, 'jr_jobs', limit=5000, order=('createdAt', 'DESC'), alwaysOutputData=True)
code('🧾 Build Reply', [X(5), Y3 + 200], CFG_FROM_STATE + r"""
const r = $('🤖 Route Update').first().json;
const cfg = jrCfgFromState($('📖 Load State (TG)').all().map(i => i.json));
const rows = $input.all().map(i => i.json).filter(x => x && x.job_key);
return [{ json: { reply: jrCommandReply(r.command, rows, cfg, Date.now(), r.arg) } }];
""", mods=('lib', 'defaults', 'build_config', 'telegram'))
C('🔀 Route', '📖 Get Recent Jobs', 1); C('📖 Get Recent Jobs', '🧾 Build Reply')
# pause
dt_write('💾 Set Paused', [X(4), Y3 + 400], 'upsert', STATE, 'jr_state', {"key": "paused", "value": "={{ $json.paused_value }}", "updated_at": "={{ $now.toISO() }}"}, [cond('key', 'paused')])
C('🔀 Route', '💾 Set Paused', 2)
# collect / reload -> lane 1
C('🔀 Route', '📖 Get State', 3)
# ✍️ cover letter on demand
dt_get('📖 Get Job (cover)', [X(4), Y3 + 760], JOBS, 'jr_jobs', [cond('job_key', "={{ $json.job_key }}")], limit=1, alwaysOutputData=True)
N('⏳ Answer Cover', 'n8n-nodes-base.telegram', 1.2, {"resource": "callback", "operation": "answerQuery", "queryId": "={{ $('🤖 Route Update').first().json.callback_id }}",
  "additionalFields": {"text": "✍️ Writing your application kit (about 20-40 s)…"}}, [X(5), Y3 + 760], TG_CRED, onError='continueRegularOutput')
code('🧱 Build Cover', [X(6), Y3 + 760], CFG_FROM_STATE + r"""
const cfg = jrCfgFromState($('📖 Load State (TG)').all().map(i => i.json));
const row = $('📖 Get Job (cover)').first().json || {};
return [{ json: { found: !!row.job_key, row, body: jrOpenAiRequestFallback(row, cfg) } }];
""", mods=('lib', 'defaults', 'build_config', 'resumes', 'ai'))
N('🤖 OpenAI Cover Letter', 'n8n-nodes-base.httpRequest', 4.4, {
    "method": "POST", "url": "https://api.openai.com/v1/responses",
    "authentication": "predefinedCredentialType", "nodeCredentialType": "openAiApi",
    "sendBody": True, "specifyBody": "json", "jsonBody": "={{ JSON.stringify($json.body) }}",
    "options": {"timeout": 180000, "response": {"response": {"fullResponse": True, "neverError": True}}}},
    [X(7), Y3 + 760], OAI_CRED, onError='continueRegularOutput')
code('🧾 Format Cover', [X(8), Y3 + 760], r"""
const b = $('🧱 Build Cover').first().json;
if (!b.found) return [{ json: { text: 'Job not found in history.' } }];
const raw = $json.body !== undefined ? $json.body : $json.data;
let text = Number($json.statusCode) === 200 ? jrCoverFormat(raw, b.row) : '';
if (!text) { let m = ''; try { const o = typeof raw === 'string' ? JSON.parse(raw) : raw; m = o && o.error && o.error.message; } catch (e) {} text = '⚠️ Could not write the cover letter right now (' + jrEsc(String(m || ('HTTP ' + $json.statusCode)).slice(0, 150)) + '). Try the button again in a minute.'; }
return [{ json: { text } }];
""", mods=('lib', 'resumes', 'ai'))
N('📤 Send Cover Letter', 'n8n-nodes-base.telegram', 1.2, {"chatId": "={{ $('🤖 Route Update').first().json.chat_id }}", "text": "={{ $json.text }}",
  "additionalFields": {"appendAttribution": False, "parse_mode": "HTML", "disable_web_page_preview": True, "reply_to_message_id": "={{ $('🤖 Route Update').first().json.message_id }}"}},
  [X(9), Y3 + 760], TG_CRED, onError='continueRegularOutput')
C('🔀 Route', '📖 Get Job (cover)', 6); C('📖 Get Job (cover)', '⏳ Answer Cover'); C('⏳ Answer Cover', '🧱 Build Cover')
C('🧱 Build Cover', '🤖 OpenAI Cover Letter'); C('🤖 OpenAI Cover Letter', '🧾 Format Cover'); C('🧾 Format Cover', '📤 Send Cover Letter')
# next -> own webhook (tick lane, force=1)
N('📨 Send Next Now', 'n8n-nodes-base.httpRequest', 4.4, {"method": "GET",
  "url": "={{ 'https://vibeacademy.cloud/webhook/" + RUN_PATH + "?lane=tick&force=1&n=' + $json.n }}", "options": {"timeout": 15000}},
  [X(4), Y3 + 560], onError='continueRegularOutput')
C('🔀 Route', '📨 Send Next Now', 5)
# replies
N('📤 Reply', 'n8n-nodes-base.telegram', 1.2, {"chatId": "={{ $('🤖 Route Update').first().json.chat_id }}", "text": "={{ $json.reply || $('🤖 Route Update').first().json.reply || 'OK' }}",
  "replyMarkup": "replyKeyboard",
  "replyKeyboard": {"rows": [{"row": {"buttons": [{"text": "▶️ Next job"}, {"text": "🔝 Top"}, {"text": "🆕 Recent"}]}},
                             {"row": {"buttons": [{"text": "💾 Saved"}, {"text": "✅ Applied"}, {"text": "📚 History"}]}},
                             {"row": {"buttons": [{"text": "🔔 Follow-ups"}, {"text": "📊 Stats"}, {"text": "❓ Help"}]}}]},
  "replyKeyboardOptions": {"resize_keyboard": True},
  "additionalFields": {"appendAttribution": False, "parse_mode": "HTML", "disable_web_page_preview": True}}, [X(6), Y3 + 300], TG_CRED, onError='continueRegularOutput')
C('🧾 Build Reply', '📤 Reply'); C('💾 Set Paused', '📤 Reply'); C('🔀 Route', '📤 Reply', 4); C('📨 Send Next Now', '📤 Reply')

# ---------------------------------------------------------------- 4 · digest
Y4 = 3000
sticky('4 · Nightly', [X(0) - 40, Y4 - 140], X(9), 360, 3, "### 4 · Nightly summary 22:00 (Asia/Dhaka) + cleanup\nToday's numbers, best jobs still waiting, source health (a source with errors/0 jobs 3 runs in a row is flagged). Deletes low/rejected/expired jobs older than 45 days (saved/applied are kept) and run logs older than 10 days.")
N('🌙 Daily 22:00', 'n8n-nodes-base.scheduleTrigger', 1.2, {"rule": {"interval": [{"field": "days", "triggerAtHour": 22}]}}, [X(0), Y4])
dt_get('📖 Digest State', [X(1), Y4], STATE, 'jr_state', return_all=True, executeOnce=True, alwaysOutputData=True)
C('🌙 Daily 22:00', '📖 Digest State'); C('🔀 Which Lane', '📖 Digest State', 2)
dt_get('📖 Digest Jobs', [X(2), Y4], JOBS, 'jr_jobs', [cond('first_seen', "={{ $now.minus({ days: 30 }).toISO() }}", 'gte')], return_all=True, executeOnce=True, alwaysOutputData=True)
dt_get('📖 Digest Runs', [X(3), Y4], RUNS, 'jr_runs', [cond('ts', "={{ $now.minus({ hours: 26 }).toISO() }}", 'gte')], return_all=True, executeOnce=True, alwaysOutputData=True)
code('🧾 Build Digest', [X(4), Y4], CFG_FROM_STATE + r"""
const cfg = jrCfgFromState($('📖 Digest State').all().map(i => i.json));
const jobs = $('📖 Digest Jobs').all().map(i => i.json).filter(r => r && r.job_key);
const runs = $('📖 Digest Runs').all().map(i => i.json).filter(r => r && r.source);
return [{ json: { text: jrDigest(jobs, runs, cfg, Date.now()), chat_id: String(cfg.settings.telegram_chat_id || '') } }];
""", mods=('lib', 'defaults', 'build_config', 'telegram'))
tg_send('📤 Send Digest', [X(5), Y4], "={{ $json.chat_id }}", "={{ $json.text }}", onError='continueRegularOutput')
N('🧹 Delete Old Jobs', 'n8n-nodes-base.dataTable', 1.1, {"operation": "deleteRows", "dataTableId": dt_rl(JOBS, 'jr_jobs'), "matchType": "allConditions",
  "filters": {"conditions": [cond('first_seen', "={{ $now.minus({ days: 45 }).toISO() }}", 'lt'), cond('status', 'saved', 'neq'), cond('status', 'applied', 'neq'), cond('status', 'interview', 'neq'), cond('status', 'declined', 'neq'), cond('status', 'ghosted', 'neq')]}},
  [X(6), Y4], executeOnce=True, onError='continueRegularOutput')
N('🧹 Delete Old Runs', 'n8n-nodes-base.dataTable', 1.1, {"operation": "deleteRows", "dataTableId": dt_rl(RUNS, 'jr_runs'), "matchType": "allConditions",
  "filters": {"conditions": [cond('ts', "={{ $now.minus({ days: 10 }).toISO() }}", 'lt')]}}, [X(7), Y4], executeOnce=True, onError='continueRegularOutput')
C('📖 Digest State', '📖 Digest Jobs'); C('📖 Digest Jobs', '📖 Digest Runs'); C('📖 Digest Runs', '🧾 Build Digest')
dt_write('👻 Mark Ghosted', [X(8), Y4], 'update', JOBS, 'jr_jobs', {"status": "ghosted"}, [cond('status', 'applied'), cond('acted_at', "={{ $now.minus({ days: 30 }).toISO() }}", 'lt')], executeOnce=True, alwaysOutputData=True, onError='continueRegularOutput')
C('🧾 Build Digest', '📤 Send Digest'); C('📤 Send Digest', '🧹 Delete Old Jobs'); C('🧹 Delete Old Jobs', '🧹 Delete Old Runs'); C('🧹 Delete Old Runs', '👻 Mark Ghosted')

# ---------------------------------------------------------------- 5 · errors
Y5 = 3420
sticky('5 · Errors', [X(0) - 40, Y5 - 140], X(5), 320, 3, "### 5 · Error alert\nThis workflow is its own Error Workflow: any failed execution sends you a Telegram alert with the node and a link.")
N('🚨 On Error', 'n8n-nodes-base.errorTrigger', 1, {}, [X(0), Y5])
dt_get('📖 Error State', [X(1), Y5], STATE, 'jr_state', return_all=True, executeOnce=True, alwaysOutputData=True)
code('🧾 Error Text', [X(2), Y5], CFG_FROM_STATE + r"""
const e = $('🚨 On Error').first().json || {};
const cfg = jrCfgFromState($('📖 Error State').all().map(i => i.json));
const ex = e.execution || {};
const text = '🚨 <b>Job Radar error</b>\nNode: ' + jrEsc(ex.lastNodeExecuted || '?') + '\n' + jrEsc(String((ex.error && ex.error.message) || 'unknown').slice(0, 600)) + (ex.url ? '\n' + jrEsc(ex.url) : '');
return [{ json: { text, chat_id: String(cfg.settings.telegram_chat_id || '') } }];
""", mods=('lib', 'defaults', 'build_config'))
tg_send('📤 Send Error Alert', [X(3), Y5], "={{ $json.chat_id }}", "={{ $json.text }}", onError='continueRegularOutput')
C('🚨 On Error', '📖 Error State'); C('📖 Error State', '🧾 Error Text'); C('🧾 Error Text', '📤 Send Error Alert')

# ---------------------------------------------------------------- 6 · job-alert emails (Gmail)
Y6 = 3820
sticky('6 · Email alerts', [X(0) - 40, Y6 - 140], X(5), 340, 6, "### 6 · Job-alert emails (Gmail)\nReads LinkedIn / Upwork / Wellfound / Indeed alert emails every 15 min, extracts each job link and feeds it into the same pre-filter → AI → Telegram pipeline. Enabled once a Gmail credential is connected (build.py --gmail-cred).")
N('📧 Job Alert Emails', 'n8n-nodes-base.gmailTrigger', 1.4, {"pollTimes": {"item": [{"mode": "everyX", "value": 15, "unit": "minutes"}]}, "simple": False,
  "filters": {"q": GMAIL_QUERY, "readStatus": "both"}, "options": {}, "maxResults": 25}, [X(0), Y6], GM_CRED, **({} if GM_CRED else {"disabled": True}))
dt_get('📖 Load State (Email)', [X(1), Y6], STATE, 'jr_state', return_all=True, executeOnce=True, alwaysOutputData=True)
code('🧾 Parse Alert Emails', [X(2), Y6], r"""
const out = [];
for (const it of $('📧 Job Alert Emails').all()) {
  for (const raw of jrParseAlertEmail(it.json || {})) {
    const plan = { source: raw.site + '-email', kind: 'email', company: '' };
    out.push({ json: jrMk(plan, raw, null) });
  }
}
return out;
""", mods=('lib', 'parse', 'email'))
C('📧 Job Alert Emails', '📖 Load State (Email)'); C('📖 Load State (Email)', '🧾 Parse Alert Emails'); C('🧾 Parse Alert Emails', '🧹 Pre-filter & Dedupe')

wf = {"name": "🎯 Job Radar — " + VERSION + " (single workflow)", "nodes": nodes, "connections": conns,
      "settings": {"executionOrder": "v1", "timezone": "Asia/Dhaka", "saveManualExecutions": True,
                   "saveDataSuccessExecution": "none", "saveDataErrorExecution": "all", "executionTimeout": 1800}}
os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
out = os.path.join(ROOT, 'dist', 'job-radar.workflow.json')
json.dump(wf, open(out, 'w'), ensure_ascii=False, indent=1)
names = [n['name'] for n in nodes]
assert len(names) == len(set(names)), 'duplicate node names'
for a, v in conns.items():
    assert a in names, a
    for outs in v['main']:
        for c in outs: assert c['node'] in names, c['node']
print('nodes', len(nodes), 'code nodes', sum(1 for n in nodes if n['type'].endswith('.code')), 'bytes', os.path.getsize(out), 'run path', RUN_PATH)
