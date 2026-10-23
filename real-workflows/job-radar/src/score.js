// Relevance pre-filter (cheap, before DB insert) and rule scoring (before AI).
const JR_GENERIC_TITLES = ['software engineer', 'software developer', 'web developer', 'web engineer', 'product engineer', 'full stack', 'full-stack', 'fullstack', 'developer', 'engineer', 'programmer'];
const JR_CORE_SKILLS = ['shopify', 'liquid', 'wordpress', 'woocommerce', 'laravel', 'php', 'react', 'next.js', 'nextjs', 'vue', 'javascript', 'typescript', 'node.js', 'n8n', 'zapier', 'make.com', 'gohighlevel', 'highlevel', 'tailwind', 'remix', 'elementor', 'mysql'];

function jrCompileRoles(cfg) {
  return cfg.roles.filter(r => r.enabled).map(r => ({
    r, titleRes: r.title_terms.map(t => ({ t, re: jrTermRe(t) })), skillRes: r.skill_terms.map(t => ({ t, re: jrTermRe(t) })),
  }));
}
function jrCompileRules(cfg) {
  return cfg.rules.filter(r => r.enabled).map(r => Object.assign({}, r, { re: jrRegex(r.pattern) }));
}

function jrTitleMatch(title, roles) {
  // best role whose title term appears in the title; prefer priority 1, then longer term
  let best = null;
  for (const cr of roles) {
    for (const tr of cr.titleRes) {
      if (tr.re.test(title)) {
        const generic = JR_GENERIC_TITLES.includes(tr.t);
        const cand = { role: cr, term: tr.t, generic };
        if (!best || (best.generic && !generic) || (best.generic === generic && (cr.r.priority < best.role.r.priority || (cr.r.priority === best.role.r.priority && tr.t.length > best.term.length)))) best = cand;
      }
    }
  }
  return best;
}

function jrCoreHits(text) {
  const t = String(text || '');
  return JR_CORE_SKILLS.filter(s => jrTermRe(s).test(t));
}

// Returns {keep, reason}
function jrPrefilter(job, cfg, roles, rules, nowMs) {
  if (job.is_gig && !cfg.settings.include_gigs && !/-email:/.test(String(job.source_id || ''))) return { keep: false, reason: 'gig disabled' }; // gigs from YOUR alert emails are always allowed
  for (const r of rules) if (r.type === 'reject_title' && r.re.test(job.title)) return { keep: false, reason: 'title rule: ' + (r.notes || r.pattern).slice(0, 60) };
  const age = jrAgeHours(job.posted_at, nowMs);
  if (age !== null && age > cfg.settings.max_age_days * 24) return { keep: false, reason: 'older than ' + cfg.settings.max_age_days + 'd' };
  const tm = jrTitleMatch(job.title, roles);
  const forum = /^forum post$/i.test(job.company);
  if (forum && !/(hiring|\bhire\b|looking for|\bneed(ed)?\b|seeking|wanted|\bjob\b|\bpaid\b|budget|necesito|busco|freelancer for|developer for|expert to|help (me )?(build|with|setting))/i.test(job.title)) return { keep: false, reason: 'forum post not hiring' };
  if (tm && !tm.generic) return { keep: true, reason: 'title: ' + tm.term };
  const hits = jrCoreHits(job.title + ' ' + job.tags + ' ' + job.description);
  if (tm && tm.generic && hits.length >= 2) return { keep: true, reason: 'generic title + skills: ' + hits.slice(0, 4).join(', ') };
  if (!tm && forum && hits.length >= 1) return { keep: true, reason: 'forum + skill: ' + hits[0] };
  return { keep: false, reason: 'title not relevant' };
}

// Non-English postings (German/French/Spanish/Portuguese/Italian/Dutch) are local hires
function jrForeignText(text) {
  const t = String(text || '');
  const foreign = (t.match(/\b(und|wir|mit|für|der|die|das|nous|vous|avec|pour|les|des|somos|para|con|los|una|você|com|uma|per|della|nostro|een|het|zijn|voor)\b/gi) || []).length;
  return foreign >= 12 && foreign > (t.match(/\b(the|and|with|for|you|our)\b/gi) || []).length;
}

// Rule score 0-100 with explanation. Input = stored row.
function jrRuleScore(job, cfg, roles, rules, nowMs) {
  const reasons = [];
  const text = [job.title, job.location, job.tags, job.description].join('\n');
  const S = cfg.settings;

  // hard rejects
  for (const r of rules) {
    if (r.type === 'reject_title' && r.re.test(job.title)) return { status: 'rejected', rule_score: 0, reasons: 'reject: ' + (r.notes || 'title rule'), category: '', resume: '', eligibility: job.remote_scope };
  }
  let eligibility = job.remote_scope || 'unknown';
  if (eligibility === 'restricted') return { status: 'rejected', rule_score: 0, reasons: 'reject: region-restricted (' + String(job.location).slice(0, 60) + ')', category: '', resume: '', eligibility };
  for (const r of rules) {
    if (r.type === 'reject_text' && r.re.test(text) && eligibility !== 'bd') return { status: 'rejected', rule_score: 0, reasons: 'reject: ' + (r.notes || 'text rule'), category: '', resume: '', eligibility };
  }
  // Bangladesh mention counts only after the restricted check and only if it is not an exclusion
  const bdText = /\bbangladesh\b|\b(gmt|utc)\s?\+\s?6\b/i.test(text) && !/(except|excluding|not (hiring|available) in|outside)[^.]{0,40}bangladesh/i.test(text);
  if (bdText && eligibility !== 'country') eligibility = 'bd';
  // Non-English postings are local hires
  if (jrForeignText(text)) return { status: 'rejected', rule_score: 0, reasons: 'reject: non-English posting (local hire)', category: '', resume: '', eligibility };
  if (((eligibility === 'unknown') || (eligibility === 'country' && job.source !== 'linkedin')) && /(work from anywhere(?! in| within)|anywhere in the world|remote[\s,(–-]*(worldwide|global|anywhere)\b|\b(worldwide|global(ly)?|international) remote|hire (from )?anywhere|location[^\n]{0,25}(worldwide|anywhere))/i.test(text)) eligibility = 'worldwide';
  if (eligibility === 'unknown' && /(remote[^\n]{0,30}\b(apac|asia[- ]pacific|south asia|asia)\b|\b(apac|asia[- ]pacific|south asia)\b[^\n]{0,30}(remote|time ?zones?|based))/i.test(text)) eligibility = 'apac';

  // title / role
  const tm = jrTitleMatch(job.title, roles);
  let title = 0, category = '', resume = '', role = null;
  if (tm) {
    role = tm.role; category = role.r.category; resume = role.r.resume;
    title = tm.generic ? 14 : (role.r.priority <= 1 ? 35 : 26);
    reasons.push('title "' + tm.term + '" → ' + category);
  } else {
    const hits = jrCoreHits(job.title);
    if (hits.length) { title = 12; reasons.push('title skill ' + hits[0]); }
  }

  // skills (role skills + core skills)
  const found = new Set();
  const pool = role ? role.skillRes : [];
  for (const s of pool) if (s.re.test(text)) found.add(s.t);
  for (const s of jrCoreHits(text)) found.add(s);
  if (!role) {
    // pick best role by skill overlap for resume suggestion
    let bestN = 0;
    for (const cr of roles) {
      const n = cr.skillRes.filter(s => s.re.test(text)).length;
      if (n > bestN) { bestN = n; category = cr.r.category; resume = cr.r.resume; }
    }
  }
  const skills = Math.min(25, found.size * 4);
  if (found.size) reasons.push('skills: ' + Array.from(found).slice(0, 6).join(', '));

  // eligibility
  const eligPts = { bd: 25, worldwide: 20, apac: 18, unknown: 7, country: 0 }[eligibility] || 0;
  if (eligibility === 'country') reasons.push('remote only within ' + String(job.location).slice(0, 40) + '?');
  reasons.push('eligibility: ' + eligibility);

  // freshness
  const age = jrAgeHours(job.posted_at, nowMs);
  let fresh = 4;
  if (age !== null) fresh = age <= 24 ? 10 : age <= 72 ? 7 : age <= 168 ? 4 : 1;

  // seniority
  let senior = 5;
  if (/\b(staff|principal|head of|director|vp|chief|architect)\b/i.test(job.title)) { senior = -10; reasons.push('very senior title'); }
  else if (/\b(lead)\b/i.test(job.title)) senior = 0;
  else if (/\b(junior|jr\.?|entry)\b/i.test(job.title)) senior = 3;

  let score = title + skills + eligPts + fresh + senior + (job.salary ? 2 : 0);
  for (const r of rules) {
    if (r.type === 'penalty_text' && r.re.test(text)) { score -= r.weight; reasons.push('−' + r.weight + ' ' + (r.notes || 'penalty')); }
    if (r.type === 'boost_text' && r.re.test(text)) { score += r.weight; reasons.push('+' + r.weight + ' ' + (r.notes || 'boost')); }
  }
  if (!job.description || job.description.length < 80) reasons.push('no description yet');
  score = Math.max(0, Math.min(100, Math.round(score)));
  return { status: 'scored', rule_score: score, reasons: reasons.join(' · ').slice(0, 900), category, resume, eligibility };
}

// Decide next status after rule scoring
const JR_OPEN_ELIG = ['bd', 'worldwide', 'apac'];

function jrAfterRules(res, cfg) {
  const S = cfg.settings;
  if (res.status === 'rejected') return 'rejected';
  // STRICT REMOTE GATE: one-country "remote" never reaches Telegram (kept in /low to browse)
  if (res.eligibility === 'country') return 'low';
  if (S.ai_enabled && res.rule_score >= S.ai_min_rule_score) return 'ai_pending';
  if (!JR_OPEN_ELIG.includes(res.eligibility)) return 'low';
  return res.rule_score >= S.min_alert_score ? 'queued' : 'low';
}
