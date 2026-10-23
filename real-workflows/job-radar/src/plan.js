// Turn config into a list of HTTP fetch requests (one item per request).
function jrAtsUrl(ats, token) {
  const t = encodeURIComponent(token);
  switch (ats) {
    case 'greenhouse': return 'https://boards-api.greenhouse.io/v1/boards/' + t + '/jobs?content=true';
    case 'lever': return 'https://api.lever.co/v0/postings/' + t + '?mode=json';
    case 'ashby': return 'https://api.ashbyhq.com/posting-api/job-board/' + t + '?includeCompensation=true';
    case 'workable': return 'https://apply.workable.com/api/v1/widget/accounts/' + t + '?details=true';
    case 'recruitee': return 'https://' + t + '.recruitee.com/api/offers/';
    default: return '';
  }
}

function jrPlan(cfg, recentRuns, hnStoryId, nowMs) {
  const reqs = [];
  const S = cfg.settings;
  const enabled = cfg.sources.filter(s => s.enabled);
  const gigKinds = new Set(['freelancer']);

  // LinkedIn cooldown: skip LinkedIn when, inside the cooldown window, a run had >= half of its LinkedIn requests blocked
  let liBlocked = false;
  const liRuns = {};
  for (const r of recentRuns || []) {
    if (String(r.source) !== 'linkedin') continue;
    const age = jrAgeHours(r.ts, nowMs);
    if (age === null || age >= S.linkedin_cooldown_hours) continue;
    const k = String(r.run_id || 'x');
    const st = Number(r.http_status);
    liRuns[k] = liRuns[k] || { n: 0, blocked: 0 };
    liRuns[k].n++;
    if (st === 429 || st === 999 || st === 403) liRuns[k].blocked++;
  }
  for (const k of Object.keys(liRuns)) if (liRuns[k].blocked > 0 && liRuns[k].blocked * 2 >= liRuns[k].n) liBlocked = true;
  // LinkedIn is polled less often than the other sources (it rate-limits): skip if a real LinkedIn fetch happened recently
  let liRecent = false;
  for (const r of recentRuns || []) {
    if (String(r.source) !== 'linkedin' || !Number(r.http_status)) continue;
    const age = jrAgeHours(r.ts, nowMs);
    if (age !== null && age < (S.linkedin_min_hours || 5)) liRecent = true;
  }

  for (const src of enabled) {
    if (gigKinds.has(src.kind) && !S.include_gigs) continue;
    const base = { source: src.source, kind: src.kind, pace: 'fast', query: '', location: '', company: '', ats: '', token: '', url: '' };
    if (src.kind === 'linkedin') {
      if (liBlocked) { reqs.push(Object.assign({}, base, { kind: 'skip', note: 'linkedin cooldown after 429' })); continue; }
      if (liRecent) continue; // not an error: LinkedIn just ran
      // Guest search returns 10 cards per page (2026-10): page with start=0,10,20. query "*" = no keywords (catch-all, titles filtered locally).
      const TPR = { day: 'r86400', week: 'r604800', month: 'r2592000' };
      for (const q of cfg.searches.filter(x => x.enabled && x.source === 'linkedin')) {
        for (let p = 0; p < Math.max(1, Math.min(4, q.pages || 1)); p++) {
          const url = 'https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?' + (q.query === '*' ? '' : 'keywords=' + encodeURIComponent(q.query) + '&') +
            'location=' + encodeURIComponent(q.location || 'Bangladesh') + '&f_WT=2&f_TPR=' + (TPR[q.window] || 'r86400') + '&sortBy=DD&start=' + (p * 10);
          reqs.push(Object.assign({}, base, { pace: 'slow', query: q.query + (p ? ' p' + (p + 1) : ''), location: q.location || 'Bangladesh', url }));
        }
      }
    } else if (src.kind === 'himalayas' && src.url) {
      reqs.push(Object.assign({}, base, { url: src.url }));
    } else if (src.kind === 'himalayas') {
      for (const q of cfg.searches.filter(x => x.enabled && x.source === 'himalayas')) {
        for (let p = 1; p <= Math.max(1, Math.min(4, q.pages || 1)); p++) {
          let url = 'https://himalayas.app/jobs/api/search?q=' + encodeURIComponent(q.query) + '&sort=recent';
          if (q.location) url += '&country=' + encodeURIComponent(q.location);
          if (p > 1) url += '&page=' + p;
          reqs.push(Object.assign({}, base, { query: q.query + (p > 1 ? ' p' + p : ''), location: q.location, url }));
        }
      }
    } else if (src.kind === 'jobgether') {
      for (const q of cfg.searches.filter(x => x.enabled && x.source === 'jobgether')) {
        const url = 'https://jobgether.com/api/v1/jobs?keyword=' + encodeURIComponent(q.query) + '&locations=' + encodeURIComponent((q.location || 'bangladesh').toLowerCase()) + '&sort=date&limit=25&page=1';
        reqs.push(Object.assign({}, base, { query: q.query, location: q.location || 'bangladesh', url }));
      }
    } else if (src.kind === 'rocketship') {
      // query = extra URL params (techStack=React | keywords=shopify | * for none); location = eligibility country (includes Worldwide/Asia)
      for (const q of cfg.searches.filter(x => x.enabled && x.source === 'rocketship')) {
        const url = 'https://www.remoterocketship.com/remote-jobs/?locations=' + encodeURIComponent(q.location || 'Bangladesh') + (q.query && q.query !== '*' ? '&' + q.query.split('=').map(encodeURIComponent).join('=') : '');
        reqs.push(Object.assign({}, base, { query: q.query, location: q.location || 'Bangladesh', url }));
      }
    } else if (src.kind === 'freelancer') {
      for (const q of cfg.searches.filter(x => x.enabled && x.source === 'freelancer')) {
        const url = 'https://www.freelancer.com/api/projects/0.1/projects/active/?query=' + encodeURIComponent(q.query) +
          '&limit=30&full_description=true&job_details=true&sort_field=time_updated';
        reqs.push(Object.assign({}, base, { query: q.query, url }));
      }
    } else if (src.kind === 'ats') {
      // Workable rate-limits bursts (Cloudflare 1015): each Workable board is fetched every 3rd hour (a third per run)
      const hour = Math.floor((nowMs || Date.now()) / 3600e3);
      let wk = 0;
      for (const c of cfg.companies.filter(x => x.enabled)) {
        if (c.ats === 'workable' && (wk++ % 3) !== hour % 3) continue;
        const url = jrAtsUrl(c.ats, c.token);
        if (url) reqs.push(Object.assign({}, base, { kind: 'ats_' + c.ats, source: 'ats:' + c.ats + ':' + c.token, company: c.company, ats: c.ats, token: c.token, url }));
      }
    } else if (src.kind === 'hn') {
      if (hnStoryId) reqs.push(Object.assign({}, base, { url: 'https://hn.algolia.com/api/v1/search?tags=comment,story_' + hnStoryId + '&hitsPerPage=1000', token: String(hnStoryId) }));
      else reqs.push(Object.assign({}, base, { kind: 'skip', note: 'HN thread id not found' }));
    } else if (src.kind === 'rss_slow') {
      if (src.url) reqs.push(Object.assign({}, base, { kind: 'rss', pace: 'slow', url: src.url }));
    } else if (src.url) {
      reqs.push(Object.assign({}, base, { url: src.url }));
    }
  }
  // spread Workable requests evenly between the others (the fast lane sends 4 at a time)
  const wkReqs = reqs.filter(r => r.ats === 'workable'), rest = reqs.filter(r => r.ats !== 'workable');
  if (!wkReqs.length) return reqs;
  const out = [], step = Math.max(1, Math.floor(rest.length / wkReqs.length));
  rest.forEach((r, i) => { out.push(r); if (i % step === step - 1 && wkReqs.length) out.push(wkReqs.shift()); });
  return out.concat(wkReqs);
}
