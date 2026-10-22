// ===== Job-alert email reader (LinkedIn / Upwork / Wellfound / Indeed / others) =====
// Input: one Gmail message (n8n Gmail Trigger with Simplify OFF: {html, text, subject, from, date, id}).
// Output: normalized raw jobs for jrMk(). Unknown formats degrade to "no jobs", never to an error.
const JR_EMAIL_PATTERNS = [
  { site: 'linkedin', re: /https?:\/\/(?:[a-z]{2,3}\.)?linkedin\.com\/(?:comm\/)?jobs\/view\/(?:[^"'\s<>]*?-)?(\d{6,})/i, canon: m => 'https://www.linkedin.com/jobs/view/' + m[1] + '/' },
  { site: 'upwork', re: /https?:\/\/(?:www\.)?upwork\.com\/(?:jobs|freelance-jobs\/apply)\/[^"'\s<>]*?(~0?[0-9a-z]{10,})/i, canon: m => 'https://www.upwork.com/jobs/' + m[1] },
  { site: 'wellfound', re: /https?:\/\/(?:www\.)?(?:wellfound|angel)\.co(?:m)?\/(?:company\/[^/"'\s<>]+\/)?jobs\/(\d{4,}[^"'\s<>?#]*)/i, canon: m => 'https://wellfound.com/jobs/' + m[1] },
  { site: 'indeed', re: /https?:\/\/cts\.indeed\.com\/v3\/([A-Za-z0-9_-]{20,})/i, canon: m => 'https://cts.indeed.com/v3/' + m[1] },
  { site: 'indeed', re: /https?:\/\/(?:[a-z]{2,3}\.)?indeed\.com\/(?:viewjob|rc\/clk|pagead\/clk)[^"'\s<>]*?[?&]jk=([0-9a-f]{12,})/i, canon: m => 'https://www.indeed.com/viewjob?jk=' + m[1] },
  { site: 'himalayas', re: /https?:\/\/himalayas\.app\/companies\/([a-z0-9-]+\/jobs\/[a-z0-9-]+)/i, canon: m => 'https://himalayas.app/companies/' + m[1] },
  { site: 'glassdoor', re: /glassdoor\.[a-z.]+\/partner\/jobListing\.htm\?[^"'\s<>]*?jobListingId=(\d{6,})/i, canon: m => 'https://www.glassdoor.com/partner/jobListing.htm?jobListingId=' + m[1] },
  { site: 'glassdoor', re: /https?:\/\/(?:www\.)?glassdoor\.[a-z.]+\/job-listing\/[^"'\s<>]*?jl=?(\d{6,})/i, canon: m => 'https://www.glassdoor.com/job-listing/?jl=' + m[1] },
];
const JR_EMAIL_GENERIC_TEXT = /^(view( job| details)?|apply( now)?|see (more|all|job)|easy apply|save|more jobs|learn more|job|jobs|unsubscribe|manage|view all jobs|see all jobs|\d+ new jobs?)$/i;

// Unwrap tracking redirects (awstrack.me, ?redirect=, ?url=) and percent-encoding (up to 3 levels)
function jrEmailUnwrap(u) {
  let x = jrDecode(String(u || ''));
  for (let i = 0; i < 4; i++) {
    const aws = x.match(/awstrack\.me\/L0\/([^/\s]+)\//); if (aws) x = aws[1];
    const red = x.match(/[?&](?:redirect|url|u|target)=([^&\s]+)/i); if (red && /%3A|https?:/i.test(red[1])) x = red[1];
    try { const d = decodeURIComponent(x); if (d === x) break; x = d; } catch (e) { break; }
  }
  return x;
}

function jrEmailMatch(u) {
  const x = jrEmailUnwrap(u);
  for (const p of JR_EMAIL_PATTERNS) { const m = x.match(p.re) || String(u).match(p.re); if (m) return { site: p.site, id: m[1], url: p.canon(m) }; }
  return null;
}

const JR_EMAIL_NOISE = /^(your job alert|job alert|new jobs? (for|match)|jobs? you may be interested|your other saved jobs|your top matches|top job picks|see all jobs|unsubscribe|this email was intended|view job|apply now|easy apply|learn more|recommended for you|saved jobs?|apply to your saved jobs)\b/i;
const JR_EMAIL_BADGE = /actively (hiring|recruiting)|top applicant|alumni|connections?$|apply with|promoted|be an early applicant|^\d+ (applicants?|people)|^(new|reposted)\b/i;

// Plain-text emails: every job link is preceded by its title/company/location lines
function jrParseEmailText(text) {
  const lines = String(text || '').split(/\r?\n/);
  const out = {}, order = [];
  lines.forEach((ln, i) => {
    const urls = ln.match(/https?:\/\/[^\s\]\)>"]+/g) || [];
    for (const u of urls) {
      const hit = jrEmailMatch(u);
      if (!hit || out[hit.url]) continue;
      const prev = [];
      for (let k = i - 1; k >= 0 && prev.length < 4 && i - k <= 8; k--) {
        let t = lines[k].replace(/\[https?:[^\]]*\]/g, '').replace(/https?:\/\/\S+/g, '').replace(/^view job:?/i, '').trim();
        if (!t || JR_EMAIL_NOISE.test(t)) { if (prev.length && /^-{3,}|^_{3,}/.test(lines[k].trim())) break; continue; }
        if (/^-{3,}$|^_{3,}$/.test(t)) break;
        if (JR_EMAIL_BADGE.test(t)) continue;
        prev.unshift(t);
      }
      if (!prev.length) continue;
      let title, company, location = '';
      if (hit.site === 'himalayas') { // email wraps long titles; the job URL slug is always clean: /companies/<company>/jobs/<title>-<id>
        const sl = hit.id.split('/jobs/'); const cap = x => x.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        title = cap(String(sl[1] || '').replace(/-\d{6,}$/, '')); company = cap(sl[0] || '');
      }
      else { const c3 = prev.slice(-3); if (c3.length === 3) { [title, company, location] = c3; } else { [title, company] = [c3[0], c3[1] || '']; } }
      if (!location && /\s[·•|]\s/.test(company || '')) { const pr = company.split(/\s[·•|]\s/); company = pr[0]; location = pr.slice(1).join(', '); }
      out[hit.url] = { site: hit.site, id: hit.id, url: hit.url, title, company, location }; order.push(hit.url);
    }
  });
  return order.map(u => out[u]);
}

function jrEmailFrom(msg) {
  const f = msg.from;
  if (!f) return '';
  if (typeof f === 'string') return f;
  const v = (f.value && f.value[0]) || {};
  return String(v.address || f.text || '');
}

// LinkedIn digest plain-text part: blocks separated by dashes: title / company / location / badges / "View job: <url>"
function jrParseLinkedInText(text) {
  const out = [];
  for (const block of String(text || '').split(/^-{5,}\s*$/m)) {
    const idm = block.match(/linkedin\.com\/(?:comm\/)?jobs\/view\/(?:[^\/?\s]*-)?(\d{6,})/i);
    if (!idm) continue;
    const lines = block.split(/\r?\n/).map(x => x.trim()).filter(x => x && !/^https?:/.test(x) && !/^(view job|voir l|ver empleo|stellenanzeige)/i.test(x));
    const badges = lines.filter(x => /actively (hiring|recruiting)|top applicant|alumni|connection|apply with|easy apply|applicants?|promoted/i.test(x));
    const core = lines.filter(x => !badges.includes(x) && !/^(your job alert|job alert|new jobs? (for|match)|jobs? you may be interested|see all jobs|unsubscribe|this email was intended)/i.test(x));
    if (core.length < 2) continue;
    const c3 = core.length >= 3 ? core.slice(-3) : core;   // title / company / location sit right above "View job"
    out.push({ id: idm[1], title: c3[0], company: c3[1], location: c3[2] || '', badges: badges.join(' · ') });
  }
  return out;
}

function jrParseAlertEmail(msg) {
  const html = String(msg.html || msg.textAsHtml || '');
  const text = String(msg.text || '');
  const from = jrEmailFrom(msg).toLowerCase();
  const subj = String(msg.subject || '');
  const jobs = {};
  if (/your application|application (was|has been) (sent|viewed)/i.test(subj)) return [];
  // Plain-text part first (LinkedIn digests/reminders, Himalayas): clean canonical URLs, tracking/otp tokens never stored
  const tj = jrParseEmailText(text).filter(j => j.title && j.title.length <= 140);
  if (tj.length) {
    return tj.map(j => ({ source_id: j.site + '-email:' + j.id, title: j.title, company: j.company, location: j.location,
      remote_scope: j.site === 'himalayas' ? 'unknown' : (j.location ? jrLocScope(j.location) : 'unknown'), posted_at: msg.date || '', apply_url: j.url, source_url: j.url,
      description: '', tags: 'email alert: ' + subj.slice(0, 80), is_gig: j.site === 'upwork', details: { via_email: from.slice(0, 60) }, site: j.site }));
  }
  // Wellfound: <h2>title</h2><p>Company / size</p><p>$pay | location | exp | type</p> … "Learn More" tracking link
  if (/wellfound/.test(from) || /links\.wellfound\.com/.test(html)) {
    const wf = [];
    const cardRe = /<h2[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2|$)/gi; let cm;
    while ((cm = cardRe.exec(html)) !== null) {
      const ps = (cm[2].match(/<p[^>]*>[\s\S]*?<\/p>/gi) || []).map(p => jrText(p, 200));
      const link = (cm[2].match(/href=["'](https:\/\/(?:links\.)?wellfound\.com\/[^"']+)["']/i) || [])[1];
      if (!link || !ps.length) continue;
      const company = (ps[0] || '').split('/')[0].trim();
      const meta = (ps[1] || '').split('|').map(x => x.trim());
      const loc = meta.find(x => /remote|onsite|on-site|,/.test(x.toLowerCase())) || '';
      wf.push({ source_id: 'wellfound-email:' + jrHash(link), title: jrText(cm[1], 140), company, location: loc, remote_scope: loc ? jrLocScope(loc.replace(/^remote,?\s*/i, 'remote in ')) : 'unknown',
        salary: meta.find(x => /\$|€|£|k\b/i.test(x)) || '', posted_at: msg.date || '', apply_url: jrDecode(link), source_url: jrDecode(link), description: ps.join(' | '),
        tags: 'email alert: ' + subj.slice(0, 80), is_gig: false, details: { via_email: from.slice(0, 60), company_size: (ps[0] || '').split('/')[1] || '' }, site: 'wellfound' });
    }
    if (wf.length) return wf;
  }
  // 1) anchors in HTML
  const aRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = aRe.exec(html)) !== null) {
    const hit = jrEmailMatch(m[1]);
    for (const p of hit ? [hit] : []) {
      const url = p.url;
      const j = jobs[url] = jobs[url] || { site: p.site, url, id: p.id, texts: [], after: '' };
      const t = jrText(m[2], 200);
      if (t && !JR_EMAIL_GENERIC_TEXT.test(t)) j.texts.push(t);
      if (!j.after) j.after = jrText(html.slice(aRe.lastIndex, aRe.lastIndex + 1200), 400);
      break;
    }
  }
  // 2) plain-text fallback ("Title\nCompany · Location\nhttps://...")
  if (!Object.keys(jobs).length && text) {
    const lines = text.split(/\r?\n/).map(x => x.trim());
    lines.forEach((ln, i) => {
      for (const p of JR_EMAIL_PATTERNS) {
        const mm = ln.match(p.re);
        if (!mm) continue;
        const url = p.canon(mm);
        const prev = lines.slice(Math.max(0, i - 4), i).filter(x => x && !/^https?:/.test(x) && !JR_EMAIL_GENERIC_TEXT.test(x));
        jobs[url] = jobs[url] || { site: p.site, url, id: mm[1], texts: prev.length ? [prev[0]] : [], after: prev.slice(1).join(' · ') };
      }
    });
  }
  const out = [];
  for (const j of Object.values(jobs)) {
    const title = j.texts.sort((a, b) => b.length - a.length).find(t => t.length >= 4 && t.length <= 140) || '';
    if (!title) continue;
    // first lines after the title link usually = company · location
    const parts = String(j.after || '').split(/\s*(?:·|\||\n|•|–| - )\s*/).map(x => x.trim()).filter(x => x && x.length < 80 && !JR_EMAIL_GENERIC_TEXT.test(x) && x !== title);
    const company = j.site === 'upwork' ? 'Upwork client' : (parts[0] || '');
    const location = j.site === 'upwork' ? 'Remote (Upwork, worldwide)' : (parts[1] || '');
    const isGig = j.site === 'upwork';
    out.push({
      source_id: j.site + '-email:' + j.id,
      title: isGig ? '[GIG] ' + title : title, company, location,
      remote_scope: isGig ? 'worldwide' : (location ? jrLocScope(location) : 'unknown'),
      posted_at: msg.date || '', apply_url: j.url, source_url: j.url,
      description: '', tags: 'email alert: ' + subj.slice(0, 80), is_gig: isGig,
      details: { via_email: from.slice(0, 60) },
      site: j.site,
    });
  }
  return out;
}
