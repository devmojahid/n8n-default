// Link liveness, LinkedIn detail, Telegram message building, callbacks, commands, digest.
const JR_EXPIRED_RE = /(job (is )?no longer available|no longer accepting applications|this (job|role|position)( listing)? (is|has been) (closed|filled)|job (listing |posting )?not found|this job has expired|job posting has expired|position has been filled|applications? (are|have been) closed|this posting is closed|job is closed)/i;
const JR_BOTWALL_RE = /(just a moment|performing security verification|checking your browser|verify you are (a )?(not a )?human|enable javascript and cookies to continue|attention required|cf-ray|captcha)/i;

// resp: {statusCode, body, error, finalUrl?}
function jrLiveness(job, resp) {
  const st = Number(resp && resp.statusCode) || 0;
  const body = String((resp && resp.body) || '').slice(0, 250000);
  if (resp && resp.error && !st) return { link_status: 'uncertain', why: 'network: ' + String(resp.error).slice(0, 80) };
  if (st === 404 || st === 410) return { link_status: 'expired', why: 'HTTP ' + st };
  if ((st === 403 || st === 429) && /himalayas\.app/.test(String(job.apply_url || ''))) return { link_status: 'live', why: 'listed in Himalayas API (page blocks bots)' };
  if ((st === 403 || st === 429 || st === 999) && /linkedin\.com/.test(String(job.apply_url || ''))) {
    const ageH = jrAgeHours(job.first_seen || job.posted_at, Date.now());
    if (ageH !== null && ageH <= 72) return { link_status: 'live', why: 'fresh LinkedIn search result (LinkedIn blocks link checks)' };
  }
  if (st === 403 || st === 429 || st === 999 || st >= 500) return { link_status: 'uncertain', why: 'HTTP ' + st + ' (bot wall/rate limit)' };
  if (JR_BOTWALL_RE.test(body.slice(0, 20000))) {
    const ageL = jrAgeHours(job.first_seen || job.posted_at, Date.now());
    if (/linkedin\.com/.test(String(job.apply_url || '')) && ageL !== null && ageL <= 72) return { link_status: 'live', why: 'fresh LinkedIn search result (LinkedIn blocks link checks)' };
    return { link_status: 'uncertain', why: 'bot check page' };
  }
  if (/[?&]error=true/.test(String(resp.finalUrl || ''))) return { link_status: 'expired', why: 'redirected to board (closed)' };
  if (/linkedin\.com/.test(job.apply_url)) {
    if (/closed-job|No longer accepting applications/i.test(body) && !/apply-button|sign-up-modal__outlet|top-card-layout__cta/i.test(body)) return { link_status: 'expired', why: 'LinkedIn: no longer accepting' };
    return { link_status: st >= 200 && st < 400 ? 'live' : 'uncertain', why: 'HTTP ' + st };
  }
  // Only look at main text area: strip scripts/styles first
  const visible = jrText(body, 60000);
  if (JR_EXPIRED_RE.test(visible) && !/application form has been filled/i.test(visible)) return { link_status: 'expired', why: 'page says closed' };
  if (st >= 200 && st < 400) return { link_status: 'live', why: 'HTTP ' + st };
  return { link_status: 'uncertain', why: 'HTTP ' + st };
}

// LinkedIn guest jobPosting page -> description + extra
function jrLinkedInDetail(html) {
  const h = String(html || '');
  const desc = (h.match(/show-more-less-html__markup[^>]*>([\s\S]*?)<\/div>/i) || [])[1] || '';
  const crit = [];
  const re = /description__job-criteria-subheader[^>]*>([\s\S]*?)<\/h3>[\s\S]*?description__job-criteria-text[^>]*>([\s\S]*?)<\/span>/gi;
  let m; while ((m = re.exec(h)) !== null) crit.push(jrText(m[1]) + ': ' + jrText(m[2]));
  const applicants = jrText((h.match(/num-applicants__caption[^>]*>([\s\S]*?)<\/(span|figcaption)>/i) || [])[1] || '');
  const closed = /closed-job|No longer accepting applications/i.test(h);
  return { description: jrText(desc, 6000), criteria: crit.join(' · '), applicants, closed };
}

// schema.org JobPosting (JSON-LD) on job pages, e.g. Jobgether offers
function jrJobPostingLd(html) {
  const h = String(html || '');
  const re = /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(h)) !== null) {
    let d; try { d = JSON.parse(m[1]); } catch (e) { continue; }
    const list = Array.isArray(d) ? d : (d && d['@graph']) || [d];
    const jp = list.find(x => x && x['@type'] === 'JobPosting');
    if (!jp) continue;
    const req = (jp.applicantLocationRequirements || []).map(x => String(x && (x.name || x) || ''));
    return { description: jrText(jp.description, 6000), countries: req, employment: [].concat(jp.employmentType || []).join(', '), valid_through: jp.validThrough || '',
      closed: !!(jp.validThrough && Date.parse(jp.validThrough) < Date.now()) };
  }
  return { description: '', countries: [], employment: '', valid_through: '', closed: false };
}

function jrAgo(iso, nowMs) {
  const h = jrAgeHours(iso, nowMs);
  if (h === null) return 'date n/a';
  if (h < 1) return 'just now';
  if (h < 24) return Math.round(h) + 'h ago';
  return Math.round(h / 24) + 'd ago';
}

const JR_ELIG_LABEL = { bd: '🇧🇩 REMOTE · Bangladesh OK ✅', worldwide: '🌍 REMOTE · Worldwide ✅', apac: '🌏 REMOTE · Asia/APAC ✅', ai_yes: '✅ REMOTE · AI confirmed open to Bangladesh', ai_unclear: '🌐 REMOTE · no country limit stated ⚠️ check before applying', unknown: '❔ Eligibility unclear – check', country: '⛔ Remote inside one country only', restricted: '⛔ Region-restricted' };
const JR_STATUS_LABEL = { ghosted: '👻 NO REPLY (30 days)', saved: '💾 SAVED', applied: '✅ APPLIED', skipped: '⏭ SKIPPED', notrel: '👎 NOT RELEVANT', interview: '🎤 INTERVIEW', declined: '❌ NO LUCK (closed)' };
const JR_ANSWER = { saved: '💾 Saved! See it any time with /saved', applied: '✅ Marked as applied – tracked in /applied and the sheet', skipped: '⏭ Skipped – it will not be shown again', notrel: '👎 Noted – the AI will avoid jobs like this', interview: '🎤 Interview! Logged – good luck 💪', declined: '❌ Logged as no luck – keep going, it counts in /history' };

function jrSourceLabel(src) {
  const s = String(src || '');
  if (s.startsWith('ats:')) return 'Company careers (' + s.split(':')[1] + ')';
  const map = { linkedin: 'LinkedIn', himalayas: 'Himalayas', jobicy: 'Jobicy', 'jobicy-apac': 'Jobicy', workingnomads: 'Working Nomads', 'hn-whoishiring': 'Hacker News', remoteok: 'Remote OK', remotive: 'Remotive', larajobs: 'LaraJobs', 'wordpress-jobs': 'jobs.wordpress.net', 'n8n-community-jobs': 'n8n community', 'make-hire-a-pro': 'Make community', remoteyeah: 'RemoteYeah', 'remotefirst-webdev': 'Remote First Jobs', freelancer: 'Freelancer.com', 'reddit-forhire': 'Reddit r/forhire' };
  if (map[s]) return map[s];
  if (s.startsWith('wwr')) return 'We Work Remotely';
  return s;
}

function jrMessage(job, live, cfg, nowMs, statusLine) {
  const score = Number(job.final_score || job.rule_score) || 0;
  const icon = score >= cfg.settings.urgent_score ? '🔥' : score >= 75 ? '⭐' : '✅';
  const L = [];
  if (statusLine) L.push('<b>' + statusLine + '</b>', '');
  L.push(icon + ' <b>' + score + '/100</b> · ' + (job.is_gig === true || job.is_gig === 'true' ? '🧰 GIG' : '💼 JOB') + (job.category ? ' · ' + jrEsc(job.category) : ''));
  L.push('<b>' + jrEsc(job.title) + '</b>');
  L.push('🏢 ' + jrEsc(job.company));
  L.push(JR_ELIG_LABEL[job.eligibility || job.remote_scope] || JR_ELIG_LABEL.unknown);
  if (job.location) L.push('📍 ' + jrEsc(String(job.location).slice(0, 120)));
  const meta = ['🕒 ' + jrAgo(job.posted_at, nowMs)];
  if (job.salary) meta.push('💰 ' + jrEsc(job.salary));
  if (job.employment_type) meta.push(jrEsc(String(job.employment_type).slice(0, 40)));
  L.push(meta.join(' · '));
  const ageH = jrAgeHours(job.posted_at, nowMs);
  if (ageH !== null && ageH <= 48) L.push('⚡ Fresh – apply today (the first 48 h get the most replies)');
  if (/\b(cet|cest|central european|european time|uk time|gmt|bst|emea hours|europe(an)? hours)\b/i.test(String(job.description || '')) && !/\b(est|pst|cst|us hours)\b/i.test(String(job.description || ''))) L.push('🕐 EU hours – fits Bangladesh (1–10 pm BD covers a full EU day)');
  if (job.prev_applied) L.push('⚠️ You already applied to ' + jrEsc(job.company) + ' (' + jrEsc(job.prev_applied) + ') – mention it or pick the best-fit role');
  const D = jrDetails(job);
  if (D.company_summary) L.push('🏢 <i>' + jrEsc(D.company_summary) + '</i>');
  const facts = [];
  if (D.seniority && D.seniority !== 'unclear') facts.push('📈 ' + jrEsc(D.seniority));
  if (D.contract && D.contract !== 'unclear') facts.push('💼 ' + jrEsc(D.contract));
  if (D.timezone && !/not stated/i.test(D.timezone)) facts.push('🕐 ' + jrEsc(D.timezone));
  if (D.applicants) facts.push('👥 ' + jrEsc(D.applicants));
  if (D.expires) { const left = (new Date(D.expires).getTime() - nowMs) / 86400000; if (left > 0 && left < 400) facts.push('⏳ closes in ' + Math.ceil(left) + 'd'); }
  if (!job.salary && D.salary_text) facts.push('💰 ' + jrEsc(D.salary_text));
  if (facts.length) L.push(facts.join(' · '));
  if (D.requirements && D.requirements.length) L.push('🎯 Must-haves: ' + D.requirements.map(jrEsc).join(' · '));
  const skillsM = String(job.reasons || '').match(/skills: ([^·]+)/);
  if (skillsM) L.push('🧩 You match: ' + jrEsc(skillsM[1].trim()));
  L.push('');
  const aiOk = job.ai_status === 'ok';
  if (aiOk && job.ai_reason) L.push('🧠 ' + jrEsc(job.ai_reason));
  if (job.ai_missing) L.push('🧩 Missing: ' + jrEsc(job.ai_missing));
  if (job.resume) L.push('📄 Resume: <b>' + jrEsc(job.resume) + '</b>');
  if (job.ai_pitch) L.push('✍️ <i>' + jrEsc(job.ai_pitch) + '</i>');
  if (job.ai_flags) L.push('🚩 ' + jrEsc(job.ai_flags));
  if (!aiOk) { if (job.reasons) L.push('📊 ' + jrEsc(String(job.reasons).slice(0, 300))); L.push('ℹ️ Rule score only (AI check unavailable) – read the description carefully.'); }
  L.push('');
  const lk = live && live.link_status === 'live' ? (/Himalayas API/.test(live.why || '') ? '🔗 Live on Himalayas API' : /LinkedIn search/.test(live.why || '') ? '🔗 Fresh on LinkedIn' : '🔗 Link verified live') : live && live.link_status === 'uncertain' ? '⚠️ Link not verified (' + jrEsc(live.why) + ')' : '';
  L.push([lk, '📡 ' + jrEsc(jrSourceLabel(job.source))].filter(Boolean).join(' · '));
  return L.join('\n').slice(0, 3900);
}

// Referral finder: people at this company in Bangladesh / South Asia (most likely to refer a fellow Bangladeshi)
function jrDetails(job) {
  let d = {};
  try { d = typeof job.details === 'string' ? JSON.parse(job.details || '{}') : (job.details || {}); } catch (e) { d = {}; }
  return d || {};
}

// Hiring team: recruiters / engineering leads / founders at the company
function jrHiringUrl(job) {
  return 'https://www.linkedin.com/search/results/people/?keywords=' + encodeURIComponent('"' + String(job.company || '').replace(/["(].*$/, '').trim() + '" (recruiter OR "talent acquisition" OR "engineering manager" OR CTO OR founder)');
}

function jrReferralUrl(job) {
  return 'https://www.linkedin.com/search/results/people/?keywords=' + encodeURIComponent('"' + String(job.company || '').replace(/["(].*$/, '').trim() + '" Bangladesh');
}

// Parse a Telegram update into an action
function jrRoute(update, cfg) {
  const cq = update.callback_query;
  if (cq) {
    const data = String(cq.data || '');
    const [act, key] = data.split('|');
    return { type: 'callback', action: act, job_key: key || '', callback_id: cq.id, chat_id: String((cq.message && cq.message.chat && cq.message.chat.id) || ''), message_id: String((cq.message && cq.message.message_id) || '') };
  }
  const msg = update.message || {};
  const text = String(msg.text || '').trim();
  let cmd = (text.match(/^\/([a-z_]+)/i) || [])[1];
  // bottom keyboard buttons send their label as text
  const KB = { 'next job': 'next', 'top': 'top', 'recent': 'recent', 'saved': 'saved', 'applied': 'applied', 'history': 'history', 'follow-ups': 'followups', 'followups': 'followups', 'stats': 'stats', 'help': 'help', 'sources': 'sources', 'pause': 'pause', 'resume': 'resume' };
  const plain = text.replace(/^[^a-z]+/i, '').trim().toLowerCase();
  if (!cmd && KB[plain]) cmd = KB[plain];
  if (!cmd && /^(next|more|send|another)\b/i.test(text)) cmd = 'next';
  if (!cmd && /^(top|best)\b/i.test(text)) cmd = 'top';
  if (!cmd && /^(find|search)\s+/i.test(text)) cmd = 'find';
  const arg = cmd && text.startsWith('/') ? text.replace(/^\/\S+\s*/, '') : text.replace(/^(next|more|send|another|top|best|find|search)\b\s*/i, '');
  return { type: 'command', command: cmd ? cmd.toLowerCase().replace(/@.*$/, '') : 'help', arg: arg.trim(), chat_id: String((msg.chat && msg.chat.id) || '') };
}

const JR_ACTIONS = { s: 'saved', a: 'applied', k: 'skipped', x: 'notrel', i: 'interview', d: 'declined' };

function jrHelp() {
  const lines = ['<b>🎯 Job Radar commands</b>',
    '/next – send the next best job card now (/next 3 = three cards)',
    '/top – 10 best jobs waiting in the queue',
    '/recent – newest jobs collected (all sources)',
    '/find shopify – search every stored job (any words)',
    '/low – best jobs that scored below your alert score',
    '/saved – jobs you saved · /applied – jobs you applied to',
    '/history – applications by category + interview rate · /followups – who to follow up',
    '/stats – numbers for the last 7 days · /sources – jobs per source',
    '/pause – stop sending · /resume – start again',
    '/run – collect new jobs now · /reload – re-read the Google Sheet',
    '', 'Links on each job: 🚀 Apply · 🤝 Referral (people at the company in Bangladesh) · 👤 Hiring team (recruiters, eng. managers, founders).',
    'Buttons: 💾 Save · ✅ Applied · ⏭ Skip · 👎 Not relevant · ✍️ Cover letter (letter + DM + referral note from the right resume) · 🎤 Interview · ❌ No luck.',
    'Jobs: collected every hour (LinkedIn every 5 h), scored every 10 min; 🔥 85+ fresh jobs skip the drip queue. Applications with no reply for 30 days become 👻.',
    'The pressed button gets a ✓ and the status appears at the top of the card. 👎 and ✅ also teach the AI what you like.'];
  return lines.join('\n');
}

function jrList5(rows, title, nowMs) {
  if (!rows.length) return title + '\n(none)';
  return title + '\n' + rows.slice(0, 10).map((r, i) => (i + 1) + '. <b>' + (Number(r.final_score) || Number(r.rule_score) || 0) + '</b> ' +
    '<a href="' + jrEsc(r.apply_url) + '">' + jrEsc(String(r.title).slice(0, 70)) + '</a> – ' + jrEsc(String(r.company).slice(0, 40)) + ' (' + jrAgo(r.posted_at || r.first_seen, nowMs) + ')').join('\n');
}

function jrCommandReply(cmd, rows, cfg, nowMs, arg) {
  const by = st => rows.filter(r => r.status === st);
  const sortScore = a => a.slice().sort((x, y) => (Number(y.final_score) || 0) - (Number(x.final_score) || 0));
  const live = rows.filter(r => !['rejected', 'expired', 'notrel', 'skipped', 'new'].includes(r.status));
  if (cmd === 'top') { const q = sortScore(by('queued')); return jrList5(q, '<b>🔝 Top queued jobs (' + q.length + ' waiting)</b>', nowMs) + (q.length ? '\n\nSend /next to get them as cards with buttons.' : ''); }
  if (cmd === 'history') return jrHistory(rows, nowMs);
  if (cmd === 'followups') return jrFollowups(rows, nowMs);
  if (cmd === 'recent') { const r = live.slice().sort((a, b) => String(b.first_seen || '').localeCompare(String(a.first_seen || ''))); return jrList5(r, '<b>🆕 Newest jobs (' + r.length + ')</b>', nowMs); }
  if (cmd === 'low') return jrList5(sortScore(by('low')), '<b>🔽 Best of the low-score jobs</b>', nowMs);
  if (cmd === 'find') {
    const words = String(arg || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return 'Usage: /find shopify remote';
    const hit = rows.filter(r => r.status !== 'rejected' && words.every(w => (String(r.title) + ' ' + r.company + ' ' + r.tags + ' ' + r.description).toLowerCase().includes(w)));
    return jrList5(sortScore(hit), '<b>🔎 ' + jrEsc(words.join(' ')) + ' – ' + hit.length + ' jobs</b>', nowMs);
  }
  if (cmd === 'sources') {
    const wk = rows.filter(r => (jrAgeHours(r.first_seen, nowMs) || 0) <= 168);
    const agg = {};
    for (const r of wk) { const k = jrSourceLabel(r.source); agg[k] = agg[k] || { n: 0, good: 0 }; agg[k].n++; if (!['rejected', 'low'].includes(r.status)) agg[k].good++; }
    const lines = Object.entries(agg).sort((a, b) => b[1].good - a[1].good).map(([k, v]) => jrEsc(k) + ': ' + v.good + ' good / ' + v.n + ' relevant');
    return '<b>📡 Sources (last 7 days)</b>\n' + (lines.join('\n') || '(no data yet)');
  }
  if (cmd === 'saved') return jrList5(sortScore(by('saved')), '<b>💾 Saved jobs</b>', nowMs);
  if (cmd === 'applied') return jrList5(by('interview').concat(by('applied')), '<b>✅ Applied (' + (by('applied').length + by('interview').length) + ')</b>', nowMs) + '\n\nSee /history for interview rate by category.';
  if (cmd === 'stats') {
    const wk = rows.filter(r => (jrAgeHours(r.first_seen, nowMs) || 0) <= 168);
    const c = st => wk.filter(r => r.status === st).length;
    const srcs = {};
    for (const r of wk.filter(r => ['sent', 'saved', 'applied', 'interview', 'skipped', 'notrel'].includes(r.status))) { const k = jrSourceLabel(r.source); srcs[k] = (srcs[k] || 0) + 1; }
    const lines = ['<b>📊 Last 7 days</b>', 'Collected: ' + wk.length, 'Sent to you: ' + wk.filter(r => r.sent_at).length,
      'Saved: ' + c('saved') + ' · Applied: ' + (c('applied') + c('interview')) + ' · Skipped: ' + c('skipped') + ' · Not relevant: ' + c('notrel'),
      'Waiting in queue: ' + c('queued') + ' · AI pending: ' + c('ai_pending') + ' · Low score: ' + c('low') + ' · Rejected: ' + c('rejected') + ' · Expired: ' + c('expired'),
      '', jrFunnel(rows.filter(r => (jrAgeHours(r.first_seen, nowMs) || 999) <= 24)).replace('Today', 'Last 24 h'),
      '', '<b>Sent by source</b>', Object.entries(srcs).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ': ' + v).join('\n') || '(none yet)',
      '', 'Paused: ' + (cfg.settings.paused ? 'YES' : 'no')];
    return lines.join('\n');
  }
  return jrHelp();
}

// Where today's new jobs went – explains quiet days honestly
function jrFunnel(day) {
  const n = f => day.filter(f).length;
  const region = n(r => r.status === 'rejected' && /region|not open to bangladesh|only|citizen|authori|resid/i.test(String(r.reasons || '') + ' ' + String(r.ai_reason || '')));
  const rej = n(r => r.status === 'rejected') - region;
  const country = n(r => r.status === 'low' && (r.eligibility === 'country' || /eligibility not confirmed|not fully remote/i.test(String(r.ai_reason || ''))));
  const low = n(r => r.status === 'low') - country;
  const good = n(r => !['rejected', 'low', 'new', 'ai_pending'].includes(r.status));
  const wait = n(r => ['new', 'ai_pending'].includes(r.status));
  const email = n(r => /-email:/.test(String(r.source_id || '')));
  return '🔎 Today: ' + day.length + ' new → ⛔ ' + region + ' not open to Bangladesh · 📍 ' + country + ' one-country/on-site · 🗑 ' + rej + ' other rejects · 📉 ' + low + ' low score · ✅ ' + good + ' good' + (wait ? ' · ⏳ ' + wait + ' being scored' : '') +
    '\n📧 From your alert emails: ' + email + (email ? '' : ' (tip: create LinkedIn/Indeed job alerts that email you daily)');
}

function jrDigest(jobs, runs, cfg, nowMs) {
  const day = jobs.filter(r => (jrAgeHours(r.first_seen, nowMs) || 999) <= 24);
  const sentToday = jobs.filter(r => r.sent_at && (jrAgeHours(r.sent_at, nowMs) || 999) <= 24);
  const actedToday = jobs.filter(r => r.acted_at && (jrAgeHours(r.acted_at, nowMs) || 999) <= 24);
  const c = st => actedToday.filter(r => r.status === st).length;
  const waiting = jobs.filter(r => r.status === 'queued').sort((a, b) => (Number(b.final_score) || 0) - (Number(a.final_score) || 0));
  const L = ['<b>🌙 Job Radar – daily summary</b>', 'New jobs collected: ' + day.length + ' · Sent: ' + sentToday.length,
    'Today you: 💾 ' + c('saved') + ' · ✅ ' + (c('applied') + c('interview')) + ' · ⏭ ' + c('skipped') + ' · 👎 ' + c('notrel')];
  L.push(jrFunnel(day), '');
  const fu = rows_fu(jobs, nowMs);
  if (fu) L.push(fu, '');
  L.push(jrScorecard(jobs, nowMs), '');
  if (waiting.length) L.push(jrList5(waiting.slice(0, 5), '<b>Best jobs still waiting (' + waiting.length + ' queued)</b>', nowMs), '');
  // source health: per source last 3 fetches all failed or zero
  const bySrc = {};
  for (const r of runs.slice().sort((a, b) => String(b.ts).localeCompare(String(a.ts)))) {
    const k = String(r.source).startsWith('ats:') ? 'ats-companies' : r.source;
    (bySrc[k] = bySrc[k] || []).push(r);
  }
  const bad = [];
  for (const [k, rs] of Object.entries(bySrc)) {
    if (k === 'ats-companies') {
      const last = rs.slice(0, 60); const errs = last.filter(r => r.error && !String(r.error).startsWith('HTTP 404')).length;
      if (last.length && errs / last.length > 0.5) bad.push('Company careers: ' + errs + '/' + last.length + ' failing');
      continue;
    }
    const last3 = rs.slice(0, 3);
    if (last3.length === 3 && last3.every(r => r.error || Number(r.fetched) === 0)) bad.push(jrSourceLabel(k) + ': ' + (last3[0].error ? String(last3[0].error).slice(0, 60) : '0 jobs 3 runs in a row'));
  }
  L.push(bad.length ? '<b>⚠️ Source health</b>\n' + bad.map(jrEsc).join('\n') : '✅ All sources healthy');
  const ai = runs.filter(r => String(r.source).startsWith('ai:') && (jrAgeHours(r.ts, nowMs) || 999) <= 24);
  if (ai.length) {
    const tok = ai.reduce((x, r) => x + (Number(r.fetched) || 0), 0);
    const by = {}; for (const r of ai) by[r.source] = (by[r.source] || 0) + 1;
    const usd = Number(cfg.settings.openai_usd_per_mtok) || 0;
    L.push('🤖 AI today: ' + Object.entries(by).map(([k, v]) => k.slice(3) + ' ' + v).join(' · ') + ' · ' + tok.toLocaleString('en-US') + ' tokens' + (usd ? ' ≈ $' + (tok / 1e6 * usd).toFixed(2) : ''));
  }
  if (cfg.notes && cfg.notes.length) L.push('', 'ℹ️ ' + jrEsc(cfg.notes.join('; ')));
  return L.join('\n').slice(0, 3900);
}


// Pick N jobs from the best queued ones, mixing sources (no single source dominates a batch)
function jrPickDiverse(rows, n) {
  const sorted = rows.slice().sort((a, b) => (Number(b.final_score) || 0) - (Number(a.final_score) || 0));
  const fam = r => String(r.source || '').split(/[:-]/)[0];
  const out = [], used = {};
  for (const r of sorted) { if (out.length >= n) break; if (!used[fam(r)]) { out.push(r); used[fam(r)] = 1; } }
  for (const r of sorted) { if (out.length >= n) break; if (!out.includes(r)) out.push(r); }
  return out;
}

// /history – applications by category + outcomes
function jrHistory(rows, nowMs) {
  const acted = rows.filter(r => ['applied', 'interview', 'declined', 'ghosted'].includes(r.status));
  if (!acted.length) return '<b>📚 Application history</b>\n(no applications yet – tap ✅ Applied on a card after you apply)';
  const cat = {};
  for (const r of acted) { const k = r.category || 'Other'; cat[k] = cat[k] || { a: 0, i: 0, d: 0, g: 0 }; cat[k].a++; if (r.status === 'interview') cat[k].i++; if (r.status === 'declined') cat[k].d++; if (r.status === 'ghosted') cat[k].g++; }
  const tot = acted.length, iv = acted.filter(r => r.status === 'interview').length;
  const L = ['<b>📚 Application history</b>', 'Applied: <b>' + tot + '</b> · Interviews: <b>' + iv + '</b> · Response rate: <b>' + Math.round(100 * iv / tot) + '%</b>', '', '<b>By category</b>'];
  for (const [k, v] of Object.entries(cat).sort((a, b) => b[1].a - a[1].a)) L.push(jrEsc(k) + ': ' + v.a + ' applied · ' + v.i + ' 🎤 · ' + v.d + ' ❌ · ' + v.g + ' 👻');
  const elig = {};
  for (const r of acted) { const k = (JR_ELIG_LABEL[r.eligibility] || r.eligibility || '?').replace(/ ✅/, ''); elig[k] = (elig[k] || 0) + 1; }
  L.push('', '<b>By remote type</b>'); for (const [k, v] of Object.entries(elig)) L.push(k + ': ' + v);
  L.push('', '<b>Latest</b>');
  for (const r of acted.slice().sort((a, b) => String(b.acted_at || '').localeCompare(String(a.acted_at || ''))).slice(0, 10))
    L.push((r.status === 'interview' ? '🎤 ' : r.status === 'declined' ? '❌ ' : '✅ ') + '<a href="' + jrEsc(r.apply_url) + '">' + jrEsc(String(r.title).slice(0, 55)) + '</a> – ' + jrEsc(String(r.company).slice(0, 30)) + ' (' + jrAgo(r.acted_at, nowMs) + ')');
  return L.join('\n').slice(0, 3900);
}

// /followups – applied 5–21 days ago, no outcome yet
function jrFollowups(rows, nowMs) {
  const due = rows.filter(r => r.status === 'applied' && (() => { const h = jrAgeHours(r.acted_at, nowMs); return h !== null && h >= 120 && h <= 504; })())
    .sort((a, b) => String(a.acted_at).localeCompare(String(b.acted_at)));
  if (!due.length) return '<b>🔔 Follow-ups</b>\nNothing due. Applications become due 5 days after you tap ✅ Applied.';
  const tpl = '\n\n<b>Copy-paste follow-up</b> (edit the [ ]):\n<i>Hi [name], I applied for the [role] position on [date]. I recently shipped [one concrete Shopify/Laravel/WordPress result]. I am in Bangladesh (UTC+6), happy to overlap with your team and to work as a contractor or via Deel. Would a 15-minute call this week work?</i>';
  return '<b>🔔 Follow up on these (' + due.length + ')</b>\nSend a short, polite note to the recruiter/hiring manager on LinkedIn or by email (follow up once at 5–7 days and once more at 12–14 days). Then tap 🎤 Interview or ❌ No luck on the card when you hear back.' + tpl + '\n\n' +
    due.slice(0, 12).map((r, i) => (i + 1) + '. <a href="' + jrEsc(r.apply_url) + '">' + jrEsc(String(r.title).slice(0, 55)) + '</a> – ' + jrEsc(String(r.company).slice(0, 30)) + ' (applied ' + jrAgo(r.acted_at, nowMs) + ')').join('\n');
}

function rows_fu(jobs, nowMs) {
  const due = jobs.filter(r => r.status === 'applied' && (() => { const h = jrAgeHours(r.acted_at, nowMs); return h !== null && h >= 120 && h <= 144; })());
  return due.length ? '🔔 <b>Follow up today (' + due.length + ')</b> – send /followups for the list' : '';
}

// 📈 7-day scorecard: applications, interviews, by category, speed
function jrScorecard(jobs, nowMs) {
  const wk = jobs.filter(r => r.acted_at && (jrAgeHours(r.acted_at, nowMs) || 999) <= 168 && ['applied', 'interview', 'declined'].includes(r.status));
  if (!wk.length) return '📈 <b>This week</b>: no applications logged yet – tap ✅ Applied after you apply.';
  const iv = wk.filter(r => r.status === 'interview').length;
  const cat = {};
  for (const r of wk) cat[r.category || 'Other'] = (cat[r.category || 'Other'] || 0) + 1;
  const speed = wk.map(r => { const a = new Date(r.acted_at).getTime(), p = new Date(r.posted_at || r.first_seen).getTime(); return (a - p) / 3600000; }).filter(h => h >= 0 && h < 2000);
  const avg = speed.length ? Math.round(speed.reduce((x, y) => x + y, 0) / speed.length) : null;
  return '📈 <b>This week</b>: ' + wk.length + ' applied · ' + iv + ' interviews (' + Math.round(100 * iv / wk.length) + '%)' + (avg !== null ? ' · avg ' + avg + ' h after posting' : '') +
    '\n' + Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([k, v]) => jrEsc(k) + ' ' + v).join(' · ') +
    (wk.length >= 40 && iv / wk.length < 0.03 ? '\n💡 Under 3% after 40 applications: change positioning/channel (referrals, agencies, freelance), not volume.' : '');
}
