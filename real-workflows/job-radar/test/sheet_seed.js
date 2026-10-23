// Generates the Google Sheet seed payload (tabs + values) from src/defaults.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'defaults.js'), 'utf8') + ';this.D=JR_DEFAULTS;', ctx);
const D = ctx.D;
const NOTES = {
  paused: 'TRUE = stop sending jobs (collection continues). Also /pause and /resume in Telegram.',
  telegram_chat_id: 'Your Telegram chat ID (the bot tells you this when you send /start).',
  min_alert_score: 'Jobs with final score >= this are sent to Telegram (0-100).',
  urgent_score: 'Jobs >= this get the 🔥 label and are sent first.',
  max_age_days: 'Ignore jobs posted more than this many days ago.',
  send_per_tick: 'How many jobs to send every 15 minutes (drip speed).',
  quiet_start_hour: 'Stop sending at this hour (Asia/Dhaka, 0-23).',
  quiet_end_hour: 'Start sending again at this hour (Asia/Dhaka, 0-23).',
  ai_enabled: 'TRUE = use the free Gemini API to score fit against your resume.',
  openai_enabled: 'TRUE = OpenAI is the main AI; Gemini is used automatically if OpenAI fails.',
  openai_model: 'OpenAI API model id (check platform.openai.com/docs/models).',
  openai_reasoning: 'Reasoning effort for OpenAI reasoning models: low | medium | high (blank = none).',
  ai_model: 'Gemini model id (free tier, BACKUP when OpenAI fails). Change if Google renames models.',
  ai_model_fallback: 'Used automatically when the main model is overloaded (503) or out of quota (429).',
  ai_min_rule_score: 'Only jobs with rule score >= this are sent to the AI (saves free quota).',
  ai_per_tick: 'Max AI calls every 15 minutes (free tier protection).',
  ai_weight: '0-1: how much the AI score counts vs the rule score.',
  linkedin_cooldown_hours: 'If LinkedIn rate-limits us, skip it for this many hours.',
  linkedin_min_hours: 'Query LinkedIn at most once every N hours (other sources run every 2 h).',
  openai_usd_per_mtok: 'Optional: your OpenAI price per 1M tokens (USD) to show a daily cost estimate in the nightly summary.',
  proof_links: 'Your proof links used in cover letters (App Store apps, ThemeForest, GitHub, portfolio).',
  include_gigs: 'TRUE = also allow freelance GIG sources (Freelancer.com, Reddit) when enabled in Sources.',
  desc_chars: 'How many description characters to keep/analyse per job.',
  candidate_profile: 'Your profile summary used by the AI. Keep it truthful.',
};
const tabs = {
  Settings: [['key', 'value', 'notes']].concat(Object.entries(D.settings).map(([k, v]) => [k, String(v), NOTES[k] || ''])),
  Sources: [['source', 'enabled', 'kind', 'url', 'notes']].concat(D.sources.map(s => [s.source, s.enabled, s.kind, s.url, s.notes])),
  Searches: [['source', 'query', 'location', 'enabled', 'pages', 'window']].concat(D.searches.map(s => [s.source, s.query, s.location, s.enabled, s.pages || 1, s.window || 'day'])),
  Roles: [['category', 'priority', 'resume', 'title_terms', 'skill_terms', 'enabled']].concat(D.roles.map(r => [r.category, String(r.priority), r.resume, r.title_terms, r.skill_terms, r.enabled])),
  Rules: [['type', 'pattern', 'weight', 'enabled', 'notes']].concat(D.rules.map(r => [r.type, r.pattern, String(r.weight), r.enabled, r.notes])),
  Companies: [['company', 'ats', 'token', 'enabled']].concat(D.companies.map(c => [c.company, c.ats, c.token, c.enabled])),
  Tracker: [['job_key', 'status', 'score', 'title', 'company', 'eligibility', 'resume', 'source', 'apply_url', 'sent_at', 'updated_at']],
  README: [['Job Radar Control — how to use'],
    ['Settings: change numbers/TRUE-FALSE in the value column. Send /reload in Telegram to apply immediately (otherwise applied on next 5-hour run).'],
    ['Sources: enabled TRUE/FALSE switches each job source on/off. kind=rss rows: you can add ANY job RSS feed URL as a new row.'],
    ['Searches: LinkedIn / Himalayas / Jobgether search queries. pages = how many result pages (LinkedIn 10 per page), window = day | week | month (LinkedIn). query * = no keywords. Add or disable rows freely.'],
    ['Roles: what jobs you want. title_terms must appear in the job title; skill_terms are scored. priority 1 = most important.'],
    ['Rules: regex rules. reject_title / reject_text drop a job; penalty_text / boost_text change the score by weight.'],
    ['Companies: direct company career boards (ats = greenhouse | lever | ashby | workable | recruitee; token = board name).'],
    ['Tracker: filled automatically with every job sent to Telegram and your button actions. Do not edit headers.'],
    ['Telegram commands: /top /saved /applied /stats /pause /resume /reload /run /help'],
    ['Never put passwords or API keys in this sheet — keys live only in n8n credentials.']],
};
const order = ['README', 'Settings', 'Sources', 'Searches', 'Roles', 'Rules', 'Companies', 'Tracker'];
const payload = {
  title: 'Job Radar Control',
  sheets: order,
  data: order.map(t => ({ range: "'" + t + "'!A1", values: tabs[t] })),
};
fs.writeFileSync(path.join(__dirname, '..', 'dist', 'sheet_seed.json'), JSON.stringify(payload));
console.log(order.map(t => t + ':' + (tabs[t].length - 1)).join(' '), 'bytes', JSON.stringify(payload).length);
