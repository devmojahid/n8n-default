// Parse one HTTP response into normalized jobs.
// plan: request item from jrPlan. resp: {statusCode, body, error}. Returns run summary + jobs[].
// A specific non-Bangladesh country/city in a location = "remote inside that country" unless the text says otherwise
const JR_ONE_COUNTRY = /\b(india|china|singapore|philippines|japan|vietnam|indonesia|malaysia|pakistan|sri lanka|thailand|korea|taiwan|hong kong|nepal|australia|new zealand|united states|usa|canada|mexico|brazil|argentina|colombia|ecuador|chile|peru|united kingdom|uk|germany|france|italy|spain|portugal|netherlands|poland|romania|ukraine|egypt|nigeria|kenya|south africa|saudi arabia|united arab emirates|uae|qatar|turkey|israel)\b/;

const JR_BD_RE = /\b(bangladesh|dhaka|chatt?ogram|chittagong|sylhet|khulna|rajshahi|cumilla|comilla)\b/;
const JR_BD_REGIONS = /\b(apac|apj|asia[- ]pacific|south asia|(gmt|utc)\s?\+\s?6)\b/;
const JR_EXCL_REGIONS = /\b(emea|eu|eea|europe|european union|dach|nordics|benelux|uk|latam|latin america|americas|amer|namer|north america|mena|middle east|africa|anz|oceania|east asia|south[- ]?east asia|eurasia)\b/;

// Location string -> bd | worldwide | apac | country (remote inside one country/area) | restricted | unknown
// Order matters (research 2026-10-22): Bangladesh -> qualified "anywhere in X" -> worldwide+qualifier -> "only" -> Asia regions -> excluded regions -> worldwide.
function jrLocScope(text) {
  const t = String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!t) return 'unknown';
  if (/^(remote|flexible|fully remote|remote first|remote-first|remote job|hybrid remote)\.?$/.test(t)) return 'unknown';
  if (JR_BD_RE.test(t) && !/(except|excluding|not (hiring|available)|outside)[^.]{0,40}bangladesh/.test(t)) return 'bd';
  if (/(anywhere|remote|wfh|work from home)\s*(in|within|from|across)\s+(?!the world\b)(the\s+)?[a-z]/.test(t)) return 'country';
  if (/(worldwide|global|anywhere)[^\n]{0,40}\b(us|usa|u\.s\.|est|pst|et|pt|cet|americas|emea|citizens?|residents?|only|time ?zones?)\b/.test(t)) return 'country';
  if (/\b(only|exclusively)\b/.test(t) && !/anywhere in the world/.test(t)) return 'country';
  if (JR_BD_REGIONS.test(t)) return 'apac';
  if (/\basia\b/.test(t)) return (JR_ONE_COUNTRY.test(t) || /,\s*[a-z]/.test(t.replace(/^.*?\basia\b\s*/, ', ').slice(1))) ? 'country' : 'apac';
  if (JR_EXCL_REGIONS.test(t)) return 'restricted';
  if (/\b(worldwide|anywhere|global|globally|international|all countries|location[- ]independent)\b|remote - world/.test(t)) return 'worldwide';
  return 'restricted';
}

function jrMk(plan, o, cfg) {
  const max = (cfg && cfg.settings && cfg.settings.desc_chars) || 3500;
  const title = jrText(o.title, 300);
  const company = jrText(o.company, 160) || (plan.company || '');
  const apply = String(o.apply_url || o.source_url || '').trim();
  return {
    job_key: jrKey(company || apply, title),
    source: plan.source,
    source_id: String(o.source_id || apply).slice(0, 300),
    title,
    company: company || 'Unknown',
    location: jrText(o.location, 300),
    remote_scope: o.remote_scope || jrLocScope(o.location),
    salary: jrText(o.salary, 120),
    employment_type: jrText(o.employment_type, 60),
    posted_at: jrISO(o.posted_at),
    apply_url: apply,
    source_url: String(o.source_url || apply).trim(),
    description: jrText(o.description, max),
    tags: jrList(o.tags).slice(0, 15).join(', ').slice(0, 300),
    is_gig: o.is_gig ? true : false,
    details: JSON.stringify(Object.assign({ via: plan.source }, o.details || {})).slice(0, 1500),
  };
}

function jrSalary(min, max, cur, period) {
  const a = Number(min) || 0, b = Number(max) || 0;
  if (!a && !b) return '';
  const f = n => n >= 1000 ? Math.round(n / 1000) + 'k' : String(n);
  return (cur ? cur + ' ' : '') + (a && b ? f(a) + '–' + f(b) : f(a || b)) + (period ? '/' + period : '');
}

function jrParseBody(plan, body) {
  const k = plan.kind;
  const J = () => (typeof body === 'string' ? JSON.parse(body) : body);
  const jobs = [];
  if (k === 'linkedin') {
    const html = String(body || '');
    const cards = html.split(/<li[\s>]/i).slice(1);
    for (const c of cards) {
      const id = (c.match(/urn:li:jobPosting:(\d+)/) || [])[1];
      if (!id) continue;
      const title = (c.match(/base-search-card__title[^>]*>([\s\S]*?)<\/h3>/i) || [])[1];
      const comp = (c.match(/base-search-card__subtitle[^>]*>([\s\S]*?)<\/h4>/i) || [])[1];
      const loc = (c.match(/job-search-card__location[^>]*>([\s\S]*?)<\/span>/i) || [])[1];
      const dt = (c.match(/<time[^>]*datetime="([^"]+)"/i) || [])[1];
      const sal = (c.match(/job-search-card__salary-info[^>]*>([\s\S]*?)<\/span>/i) || [])[1];
      const url = 'https://www.linkedin.com/jobs/view/' + id + '/';
      jobs.push({ source_id: 'li:' + id, title, company: comp, location: loc, posted_at: dt, apply_url: url, source_url: url, salary: sal,
        remote_scope: /bangladesh/i.test(plan.location || '') ? 'bd' : (/worldwide|anywhere|global/i.test(jrText(loc)) ? 'worldwide' : (jrText(loc) ? 'country' : 'unknown')), description: '', tags: '' });
    }
  } else if (k === 'himalayas') {
    for (const j of (J().jobs || [])) {
      const lr = j.locationRestrictions || [];
      const tz = j.timezoneRestrictions || [];
      let scope = 'worldwide';
      if (lr.length) scope = lr.some(x => /bangladesh/i.test(x)) ? 'bd' : jrLocScope(lr.join(', '));
      else if (tz.length && !tz.some(x => Number(x) >= 5 && Number(x) <= 7)) scope = 'restricted';
      jobs.push({ source_id: j.guid, title: j.title, company: j.companyName, location: lr.length ? lr.join(', ') : 'Worldwide' + (tz.length ? ' (UTC ' + Math.min(...tz) + '…+' + Math.max(...tz) + ')' : ''),
        remote_scope: scope, salary: jrSalary(j.minSalary, j.maxSalary, j.currency, j.salaryPeriod === 'annual' ? 'yr' : j.salaryPeriod),
        employment_type: j.employmentType, posted_at: j.pubDate, apply_url: j.applicationLink, source_url: j.guid,
        details: { expires: jrISO(j.expiryDate), seniority: (j.seniority || []).join(', '), company_page: j.companySlug ? 'https://himalayas.app/companies/' + j.companySlug : '' },
        description: j.description || j.excerpt, tags: (j.categories || []).join(', ') });
    }
  } else if (k === 'jobicy') {
    for (const j of (J().jobs || [])) {
      jobs.push({ source_id: 'jobicy:' + j.id, title: j.jobTitle, company: j.companyName, location: j.jobGeo, remote_scope: jrLocScope(j.jobGeo), details: { seniority: j.jobLevel || '' },
        salary: jrSalary(j.annualSalaryMin || j.salaryMin, j.annualSalaryMax || j.salaryMax, j.salaryCurrency, 'yr'),
        employment_type: (j.jobType || []).join(', '), posted_at: j.pubDate, apply_url: j.url, source_url: j.url,
        description: j.jobDescription || j.jobExcerpt, tags: (j.jobIndustry || []).join(', ') });
    }
  } else if (k === 'workingnomads') {
    for (const h of ((J().hits || {}).hits || [])) {
      const j = h._source || {};
      if (j.expired === true) continue;
      const locs = (j.locations || []).join(', ');
      jobs.push({ source_id: 'wn:' + j.id, title: j.title, company: j.company, location: locs || 'Anywhere', remote_scope: locs ? jrLocScope(locs) : 'worldwide',
        salary: j.salary_range_short || j.salary_range, employment_type: j.position_type, posted_at: j.pub_date,
        apply_url: j.apply_url || ('https://www.workingnomads.com/jobs/' + j.slug), source_url: 'https://www.workingnomads.com/jobs/' + j.slug,
        description: j.description, tags: (j.tags || []).join(', ') });
    }
  } else if (k === 'remoteok') {
    for (const j of J()) {
      if (!j || !j.id || !j.position) continue;
      jobs.push({ source_id: 'rok:' + j.id, title: j.position, company: j.company, location: j.location, remote_scope: j.location ? jrLocScope(j.location) : 'unknown',
        salary: jrSalary(j.salary_min, j.salary_max, 'USD', 'yr'), posted_at: j.date, apply_url: j.url, source_url: j.url, description: j.description, tags: (j.tags || []).join(', ') });
    }
  } else if (k === 'remotive') {
    for (const j of (J().jobs || [])) {
      jobs.push({ source_id: 'remotive:' + j.id, title: j.title, company: j.company_name, location: j.candidate_required_location, salary: j.salary,
        employment_type: j.job_type, posted_at: j.publication_date, apply_url: j.url, source_url: j.url, description: j.description, tags: (j.tags || []).join(', ') });
    }
  } else if (k === 'ats_greenhouse') {
    for (const j of (J().jobs || [])) {
      const loc = (j.location && j.location.name) || '';
      jobs.push({ source_id: 'gh:' + j.id, title: j.title, company: j.company_name || plan.company, location: loc, remote_scope: jrLocScope(loc),
        posted_at: j.first_published || j.updated_at, apply_url: j.absolute_url, source_url: j.absolute_url, description: j.content || '' });
    }
  } else if (k === 'ats_lever') {
    for (const j of J()) {
      const cat = j.categories || {};
      const loc = [cat.location, (cat.allLocations || []).join(', ')].filter(Boolean).join(' | ');
      const scope = j.workplaceType && j.workplaceType !== 'remote' ? 'restricted' : (/^[A-Z]{2}$/.test(j.country || '') && j.country !== 'BD' && !/anywhere|worldwide|global/i.test(loc) ? 'restricted' : jrLocScope(loc));
      jobs.push({ source_id: 'lever:' + j.id, title: j.text, company: plan.company, location: (j.workplaceType || '') + ' ' + loc, remote_scope: scope,
        employment_type: cat.commitment, posted_at: j.createdAt, apply_url: j.hostedUrl, source_url: j.hostedUrl,
        salary: j.salaryRange ? jrSalary(j.salaryRange.min, j.salaryRange.max, j.salaryRange.currency, j.salaryRange.interval) : '',
        description: [j.descriptionPlain, (j.lists || []).map(l => l.text + ': ' + jrText(l.content)).join('\n'), j.additionalPlain].filter(Boolean).join('\n') });
    }
  } else if (k === 'ats_ashby') {
    for (const j of (J().jobs || [])) {
      if (j.isListed === false) continue;
      const sec = (j.secondaryLocations || []).map(s => s.location).filter(Boolean);
      const locs = [j.location].concat(sec).join(', ');
      let scope = (j.workplaceType === 'OnSite' || j.workplaceType === 'Hybrid') ? 'restricted' : jrLocScope(locs);
      if (/bangladesh/i.test(locs)) scope = 'bd';
      const comp = j.compensation && (j.compensation.compensationTierSummary || j.compensation.scrapeableCompensationSalarySummary);
      jobs.push({ source_id: 'ashby:' + j.id, title: j.title, company: plan.company, location: (j.workplaceType || '') + ' ' + locs, remote_scope: scope,
        employment_type: j.employmentType, posted_at: j.publishedAt, apply_url: j.applyUrl || j.jobUrl, source_url: j.jobUrl, salary: comp || '',
        description: j.descriptionPlain || j.descriptionHtml });
    }
  } else if (k === 'ats_workable') {
    for (const j of (J().jobs || [])) {
      const locs = (j.locations || []).map(l => [l.city, l.country].filter(Boolean).join(', ')).join(' | ') || [j.city, j.country].filter(Boolean).join(', ');
      const remote = j.telecommuting === true || j.telecommuting === 'true';
      jobs.push({ source_id: 'workable:' + j.shortcode, title: j.title, company: plan.company, location: (remote ? 'Remote · ' : 'On-site · ') + locs,
        remote_scope: remote ? (/bangladesh/i.test(locs) ? 'bd' : 'unknown') : 'restricted', employment_type: j.employment_type,
        posted_at: j.published_on || j.created_at, apply_url: j.application_url || j.url, source_url: j.url, description: j.description || '' });
    }
  } else if (k === 'ats_recruitee') {
    for (const j of (J().offers || [])) {
      const loc = [j.location, j.country].filter(Boolean).join(', ');
      jobs.push({ source_id: 'recruitee:' + j.id, title: j.title, company: plan.company, location: (j.remote ? 'Remote · ' : '') + loc,
        remote_scope: j.remote ? jrLocScope(loc) : 'restricted', employment_type: j.employment_type_code, posted_at: j.published_at || j.created_at,
        apply_url: j.careers_apply_url || j.careers_url, source_url: j.careers_url, description: j.description });
    }
  } else if (k === 'hn') {
    const data = J();
    const story = Number(plan.token);
    for (const h of (data.hits || [])) {
      if (Number(h.parent_id) !== story) continue; // top-level posts only
      const raw = String(h.comment_text || '');
      const text = jrText(raw, 6000);
      if (!/remote/i.test(text)) continue;
      const first = text.split('\n')[0];
      const parts = first.split('|').map(x => x.trim()).filter(Boolean);
      const link = (jrDecode(raw).match(/href="([^"]+)"/i) || [])[1] || ('https://news.ycombinator.com/item?id=' + h.objectID);
      const roleGuess = parts.find(p => /developer|engineer|programmer|frontend|front-end|full[- ]?stack|shopify|wordpress|laravel|php|react/i.test(p)) || parts[1] || first.slice(0, 120);
      jobs.push({ source_id: 'hn:' + h.objectID, title: roleGuess, company: parts[0] || h.author, location: parts.filter(p => /remote|onsite|on-site|hybrid|worldwide|us|eu|europe/i.test(p)).join(' | '),
        posted_at: h.created_at, apply_url: link, source_url: 'https://news.ycombinator.com/item?id=' + h.objectID, description: text });
    }
  } else if (k === 'freelancer') {
    const res = (J().result || {});
    for (const p of (res.projects || [])) {
      const cur = (p.currency && p.currency.code) || '';
      const b = p.budget || {};
      const url = 'https://www.freelancer.com/projects/' + (p.seo_url || p.id);
      jobs.push({ source_id: 'fl:' + p.id, title: '[GIG] ' + p.title, company: 'Freelancer.com client', location: 'Remote (freelance)', remote_scope: 'worldwide',
        salary: jrSalary(b.minimum, b.maximum, cur, p.type === 'hourly' ? 'hr' : 'fixed') + (p.bid_stats ? ' · ' + p.bid_stats.bid_count + ' bids' : ''),
        employment_type: 'freelance ' + (p.type || ''), posted_at: p.time_submitted, apply_url: url, source_url: url,
        description: p.description || p.preview_description, tags: (p.jobs || []).map(x => x.name).join(', '), is_gig: true });
    }
  } else if (k === 'jobgether') {
    // Jobgether public API: aggregated remote jobs with a location-eligibility field ("Anywhere", "Anywhere, EMEA", countries)
    for (const j of (J().jobs || [])) {
      const loc = jrText(j.location, 200);
      const fr = /full remote/i.test(String(j.remote || ''));
      jobs.push({ source_id: 'jg:' + j.id, title: j.title, company: j.company, location: loc + (j.remote ? ' · ' + j.remote : ''),
        remote_scope: (() => { const sc = loc ? jrLocScope(loc) : 'unknown'; return !fr && j.remote ? 'unknown' : (sc === 'worldwide' ? 'unknown' : sc); })(), employment_type: j.contractType, posted_at: j.postedAt,
        apply_url: j.url, source_url: j.url, details: { seniority: j.experience || '', contract: j.contractType || '' },
        description: 'Jobgether listing (full description on the apply page). Region tag: ' + (loc || '?') + '. Remote: ' + (j.remote || '?') +
          '. Contract: ' + (j.contractType || '?') + '. Experience: ' + (j.experience || '?') + '. Functions: ' + (j.jobFunctions || []).join(', ') + '.',
        tags: (j.jobFunctions || []).join(', ') });
    }
  } else if (k === 'rocketship') {
    // Remote Rocketship (Next.js page data): jobs open to the chosen country incl. Worldwide/Asia, direct ATS apply links
    const m = String(body || '').match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    const pp = m ? ((JSON.parse(m[1]).props || {}).pageProps || {}) : {};
    for (const j of (pp.initialJobOpenings || [])) {
      if (j.dateDeleted) continue;
      const lc = (j.locationCountries || []).map(String);
      const loc = lc.length ? lc.join(', ') : String(j.location || '');
      const scope = lc.length ? (lc.some(c => /bangladesh/i.test(c)) ? 'bd' : 'restricted') : (j.locationType && j.locationType !== 'remote' ? 'unknown' : jrLocScope(loc));
      const lvl = ['isEntryLevel', 'isJunior', 'isMidLevel', 'isSenior', 'isLead'].filter(x => j[x]).map(x => x.slice(2).replace('Level', ''));
      const comp = j.company || {};
      jobs.push({ source_id: 'rr:' + j.id, title: j.roleTitle, company: comp.name || '', location: loc + (j.locationType && j.locationType !== 'remote' ? ' · ' + j.locationType : ''),
        remote_scope: scope, employment_type: j.employmentType, posted_at: j.created_at, apply_url: j.url, source_url: j.url,
        salary: j.salaryRange ? jrSalary(j.salaryRange.min, j.salaryRange.max, j.salaryRange.currencyCode || 'USD', j.salaryRange.salaryType === 'hourly' ? 'hr' : 'yr') : '',
        details: { seniority: lvl.join('/'), company_summary: comp.employeeRange ? comp.employeeRange.replace(',', '–') + ' employees' + (comp.homePageURL ? ' · ' + comp.homePageURL : '') : '', ghost_score: j.ghostScore },
        description: [j.twoLineJobDescriptionSummary || j.jobDescriptionSummary, 'Location: ' + loc + '. Type: ' + (j.employmentType || '?') + '. Level: ' + (lvl.join('/') || '?') + '. Languages: ' + (j.requiredLanguages || []).join(', ') + '.',
          'Tech: ' + (j.techStack || []).join(', ')].join('\n'), tags: (j.techStack || []).join(', ') });
    }
  } else if (k === 'bdjobs') {
    // bdjobs.com work-from-home search (Bangladesh employers + foreign companies hiring in BD); WorkPlace "Home" = fully remote
    for (const j of (J().data || [])) {
      const wp = String(j.WorkPlace || '');
      const url = 'https://bdjobs.com/h/details/' + j.Jobid;
      jobs.push({ source_id: 'bdj:' + j.Jobid, title: j.jobTitle, company: j.companyName, location: jrText(j.location, 120) + ' · workplace: ' + wp,
        remote_scope: /^home$/i.test(wp.trim()) ? 'bd' : 'unknown', salary: /\d/.test(String(j.Salary || '')) ? j.Salary : '', employment_type: j.JobType,
        posted_at: j.publishDate, apply_url: url, source_url: url, details: { deadline: j.deadlineDB || '', seniority: j.experience || '' },
        description: 'bdjobs.com job. Workplace: ' + wp + '. Experience: ' + (j.experience || '?') + '. Vacancies: ' + (j.Vacancies || '?') + '. Deadline: ' + (j.deadline || '?') +
          '.\n' + jrText(j.jobContext, 1500) + '\n' + jrText(j.jobDescription, 1500), tags: '' });
    }
  } else if (k === 'arc') {
    const m = String(body || '').match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    const pp = m ? ((JSON.parse(m[1]).props || {}).pageProps || {}) : {};
    for (const j of (pp.arcJobs || [])) {
      const rc = (j.requiredCountries || []).map(c => String(c && (c.name || c.code || c) || ''));
      const scope = !rc.length ? 'worldwide' : (rc.some(c => /bangladesh|^bd$/i.test(c)) ? 'bd' : 'restricted');
      const url = 'https://arc.dev/remote-jobs/details/' + j.urlString + '-' + j.randomKey;
      jobs.push({ source_id: 'arc:' + j.randomKey, title: j.title, company: 'Arc.dev client (apply via Arc)',
        location: (rc.length ? rc.join(', ') : 'Worldwide') + (j.overlapHours ? ' · ' + j.overlapHours + 'h overlap with ' + (j.timeZone || '') : ''), remote_scope: scope,
        salary: jrSalary(j.minAnnualSalary, j.maxAnnualSalary, 'USD', 'yr') || jrSalary(j.minHourlyRate, j.maxHourlyRate, 'USD', 'hr'), employment_type: j.jobType,
        posted_at: j.postedAt, apply_url: url, source_url: url, details: { timezone: j.overlapHours ? j.overlapHours + 'h overlap with ' + (j.timeZone || '?') : '', seniority: j.experienceLevel || '' },
        description: 'Arc.dev vetted job (apply needs a free Arc profile). Level: ' + (j.experienceLevel || '') + '. Skills: ' + (j.categories || []).map(c => c.name).join(', ') +
          '. Must overlap ' + (j.overlapHours || '?') + ' h with ' + (j.timeZone || '?') + '.', tags: (j.categories || []).map(c => c.name).join(', ') });
    }
  } else if (k === 'rss') {
    for (const it of jrRssItems(body)) {
      let title = it.title, company = it.company;
      // "Company: Role" (WWR) pattern
      const m = title.match(/^([^:]{2,60}):\s+(.+)$/);
      if (!company && m && /weworkremotely/i.test(plan.url)) { company = m[1]; title = m[2]; }
      if (!company) { const at = title.match(/^(.+?)\s+(?:at|@)\s+(.{2,60})$/i); if (at) { title = at[1]; company = at[2]; } }
      const isForum = /community\.n8n\.io|community\.make\.com|reddit\.com/i.test(plan.url);
      if (/⚲/.test(company || '')) { const pr = String(company).split(/(?:<br\s*\/?>)?\s*⚲\s*/); company = jrText(pr[0]); if (!it.region) it.region = jrText(pr[1] || ''); } // Jobspresso: "Company<br>⚲ Location"
      let loc = it.region, scope = it.region ? jrLocScope(it.region) : 'unknown';
      if (it.country && /anywhere/i.test(it.region || '')) { loc = it.region + ' (' + it.country + ')'; scope = JR_BD_RE.test(it.country.toLowerCase()) ? 'bd' : 'country'; } // WWR: "Anywhere" + country = that country
      if (!it.region && /realworkfromanywhere\.com/i.test(plan.url)) { loc = 'Work from anywhere'; scope = 'worldwide'; }
      jobs.push({ source_id: it.guid || it.link, title, company: company || (isForum ? 'Forum post' : ''), location: loc || (isForum ? 'see post' : ''),
        remote_scope: scope, salary: it.salary, employment_type: it.type, posted_at: it.pubDate,
        apply_url: it.link, source_url: it.link, description: it.description, tags: [it.category, it.skills].filter(Boolean).join(', '),
        is_gig: /reddit\.com/i.test(plan.url) });
    }
  }
  return jobs;
}

function jrParse(plan, resp, cfg) {
  const out = { source: plan.source, kind: plan.kind, url: plan.url || '', query: plan.query || '', http_status: Number(resp.statusCode) || 0, ok: false, error: '', fetched: 0, jobs: [] };
  if (plan.kind === 'skip') { out.error = plan.note || 'skipped'; return out; }
  if (resp.error) { out.error = String(resp.error).slice(0, 300); return out; }
  if (out.http_status && (out.http_status < 200 || out.http_status >= 300)) {
    out.error = 'HTTP ' + out.http_status + ' ' + jrText(String(resp.body || '').slice(0, 200), 150);
    return out;
  }
  try {
    const raw = jrParseBody(plan, resp.body);
    out.jobs = raw.map(o => jrMk(plan, o, cfg)).filter(j => j.title && j.apply_url);
    out.fetched = out.jobs.length;
    out.ok = true;
  } catch (e) {
    out.error = 'parse: ' + String(e && e.message || e).slice(0, 250);
  }
  return out;
}
