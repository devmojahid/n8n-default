// ===== Job-alert email reader (LinkedIn / Upwork / Wellfound / Indeed / others) =====
// Input: one Gmail message (n8n Gmail Trigger with Simplify OFF: {html, text, subject, from, date, id}).
// Output: normalized raw jobs for jrMk(). Unknown formats degrade to "no jobs", never to an error.
const JR_EMAIL_PATTERNS = [
  { site: 'linkedin', re: /https?:\/\/(?:[a-z]{2,3}\.)?linkedin\.com\/(?:comm\/)?jobs\/view\/(?:[^"'\s<>]*?-)?(\d{6,})/i, canon: m => 'https://www.linkedin.com/jobs/view/' + m[1] + '/' },
  { site: 'upwork', re: /https?:\/\/(?:www\.)?upwork\.com\/(?:jobs|freelance-jobs\/apply)\/[^"'\s<>]*?(~0?[0-9a-z]{10,})/i, canon: m => 'https://www.upwork.com/jobs/' + m[1] },
  { site: 'wellfound', re: /https?:\/\/(?:www\.)?(?:wellfound|angel)\.co(?:m)?\/(?:company\/[^/"'\s<>]+\/)?jobs\/(\d{4,}[^"'\s<>?#]*)/i, canon: m => 'https://wellfound.com/jobs/' + m[1] },
  { site: 'indeed', re: /https?:\/\/(?:[a-z]{2,3}\.)?indeed\.com\/(?:viewjob|rc\/clk|pagead\/clk)[^"'\s<>]*?[?&]jk=([0-9a-f]{12,})/i, canon: m => 'https://www.indeed.com/viewjob?jk=' + m[1] },
  { site: 'glassdoor', re: /https?:\/\/(?:www\.)?glassdoor\.[a-z.]+\/job-listing\/[^"'\s<>]*?jl=?(\d{6,})/i, canon: m => 'https://www.glassdoor.com/job-listing/?jl=' + m[1] },
];
const JR_EMAIL_GENERIC_TEXT = /^(view( job| details)?|apply( now)?|see (more|all|job)|easy apply|save|more jobs|learn more|job|jobs|unsubscribe|manage|view all jobs|see all jobs|\d+ new jobs?)$/i;

function jrEmailFrom(msg) {
  const f = msg.from;
  if (!f) return '';
  if (typeof f === 'string') return f;
  const v = (f.value && f.value[0]) || {};
  return String(v.address || f.text || '');
}

function jrParseAlertEmail(msg) {
  const html = String(msg.html || msg.textAsHtml || '');
  const text = String(msg.text || '');
  const from = jrEmailFrom(msg).toLowerCase();
  const subj = String(msg.subject || '');
  const jobs = {};
  // 1) anchors in HTML
  const aRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = aRe.exec(html)) !== null) {
    const href = jrDecode(m[1]);
    for (const p of JR_EMAIL_PATTERNS) {
      const mm = href.match(p.re);
      if (!mm) continue;
      const url = p.canon(mm);
      const j = jobs[url] = jobs[url] || { site: p.site, url, id: mm[1], texts: [], after: '' };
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
