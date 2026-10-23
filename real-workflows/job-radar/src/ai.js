// Aggregator boilerplate is not the employer's statement: Jobgether stamps "available from: Anywhere" on every post (often wrong)
function jrAiDesc(d) {
  return String(d || '').replace(/^Location eligibility \(Jobgether\):[^\n]*\n?/i, '').replace(/This a Full Remote job, the offer is available from:[^\n]*\n?/gi, '')
    .replace(/This offer from "[^"]*" has been enriched by Jobgether\.com[^\n]*/gi, '').replace(/^Jobgether listing[^\n]*/i, '').trim();
}

// Gemini (free tier) fit scoring: request builder + response parser with safe fallback.
const JR_RESUMES = ['Shopify App Developer', 'Shopify Theme Developer', 'WordPress Developer', 'Full Stack Laravel Developer'];

// The candidate's own button choices = learning signal for the AI
function jrFeedbackText(fb) {
  if (!fb) return '';
  const fmt = a => (a || []).slice(0, 10).map(r => '- ' + String(r.title).slice(0, 80) + ' @ ' + String(r.company).slice(0, 40) + (r.category ? ' [' + r.category + ']' : '')).join('\n');
  const parts = [];
  if (fb.liked && fb.liked.length) parts.push('JOBS THE CANDIDATE SAVED/APPLIED TO (prefer similar):\n' + fmt(fb.liked));
  if (fb.disliked && fb.disliked.length) parts.push('JOBS THE CANDIDATE MARKED NOT RELEVANT (score similar jobs lower):\n' + fmt(fb.disliked));
  return parts.length ? parts.join('\n') + '\n' : '';
}

function jrAiPrompt(job, cfg) {
  const sys = 'You are a strict technical recruiter screening remote jobs for ONE candidate who lives in Bangladesh (UTC+6). ' +
    'Judge only from the job text. Never invent facts. Reply with ONE JSON object only, no markdown.';
  const prompt = [
    'CANDIDATE PROFILE:', cfg.settings.candidate_profile, '',
    'AVAILABLE RESUMES: ' + JR_RESUMES.join(' | '), '',
    jrFeedbackText(cfg.feedback),
    'JOB:',
    'Title: ' + job.title,
    'Company: ' + job.company,
    'Location/remote info: ' + (job.location || 'n/a') + ' (pre-classified: ' + (job.eligibility || job.remote_scope || 'unknown') + ')',
    'Employment: ' + (job.employment_type || 'n/a') + ' · Salary: ' + (job.salary || 'n/a'),
    'Description:', jrAiDesc(job.description).slice(0, cfg.settings.desc_chars) || '(no description available; judge from title only and lower confidence)', '',
    'Return JSON with exactly these keys:',
    '{"fit_score": integer 0-100 (how well THIS candidate fits AND can realistically get hired; 85+ only for strong stack match + BD-eligible + matching seniority),',
    ' "bd_eligible": "yes" | "no" | "unclear" — be STRICT: "yes" ONLY if the text explicitly allows worldwide / anywhere / Asia / APAC / Bangladesh / contractors from any country, or the job is based in Bangladesh; "no" if it requires residence or work authorization in another country, a specific country/region (e.g. "remote in India", "US only", "EU", "LATAM", "EMEA"), or on-site/hybrid outside Bangladesh without relocation; "unclear" otherwise,',
    ' "relocation": "yes" | "no" | "unclear",',
    ' "fully_remote": "yes" | "no" | "unclear" ("no" if any on-site or hybrid days are required, even in Bangladesh),',
    ' "best_resume": one of the AVAILABLE RESUMES,',
    ' "seniority_fit": "good" | "stretch" | "too_senior" | "too_junior",',
    ' "reason": "max 180 chars, why it fits or not",',
    ' "missing_skills": ["max 4 short items the job wants that the candidate lacks"],',
    ' "pitch": "max 200 chars first-person opening line for the application, using only true facts from the profile",',
    ' "red_flags": ["max 3: scam signs, unpaid, vague company, payment requests, suspicious repo/take-home"],',
    ' "company_summary": "max 110 chars: what the company does, ONLY from the text, else empty",',
    ' "key_requirements": ["max 4 short must-haves from the job text"],',
    ' "timezone_requirement": "short, e.g. \'overlap 4h with EST\', \'CET business hours\', \'async / any\' or \'not stated\'",',
    ' "seniority": "junior" | "mid" | "senior" | "lead" | "unclear",',
    ' "contract_type": "full-time" | "part-time" | "contract" | "freelance" | "unclear",',
    ' "salary_text": "salary/rate ONLY if stated in the text, else empty"}'
  ].join('\n');
  return { sys, prompt };
}

function jrAiRequest(job, cfg) {
  const { sys, prompt } = jrAiPrompt(job, cfg);
  return {
    systemInstruction: { parts: [{ text: sys }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 2048 },
  };
}

// OpenAI Responses API body (primary provider). effort: '', 'low', 'medium', 'high'
function jrOpenAiRequest(job, cfg) {
  const { sys, prompt } = jrAiPrompt(job, cfg);
  const S = cfg.settings;
  const body = { model: S.openai_model, instructions: sys, input: prompt + '\nRespond with the JSON object only.',
    text: { format: { type: 'json_object' } }, max_output_tokens: 8000 };
  if (S.openai_reasoning) body.reasoning = { effort: S.openai_reasoning };
  return body;
}

// Text of a model reply: OpenAI Responses (output[].content[].text / output_text), Chat Completions (choices), or Gemini (candidates)
function jrAiText(r) {
  if (!r) return '';
  if (typeof r.output_text === 'string' && r.output_text) return r.output_text;
  if (Array.isArray(r.output)) {
    return r.output.filter(o => o && o.type === 'message').map(o => (o.content || []).filter(c => c && (c.type === 'output_text' || c.type === 'text')).map(c => c.text).join('')).join('');
  }
  if (Array.isArray(r.choices)) return String(((r.choices[0] || {}).message || {}).content || '');
  const parts = (((r.candidates || [])[0] || {}).content || {}).parts || [];
  return parts.filter(p => p.text && !p.thought).map(p => p.text).join('');
}

function jrAiParse(resp) {
  // resp: Gemini generateContent response (object or string) or error wrapper
  try {
    const r = typeof resp === 'string' ? JSON.parse(resp) : resp;
    if (!r || r.error) return { ok: false, error: (r && r.error && (r.error.message || r.error.status)) || 'empty response' };
    let txt = jrAiText(r).trim();
    txt = txt.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    const s = txt.indexOf('{'), e = txt.lastIndexOf('}');
    if (s < 0 || e < 0) return { ok: false, error: 'no JSON in AI reply' };
    const o = JSON.parse(txt.slice(s, e + 1));
    const fit = Math.max(0, Math.min(100, Math.round(Number(o.fit_score))));
    if (isNaN(fit)) return { ok: false, error: 'fit_score missing' };
    const arr = v => (Array.isArray(v) ? v : (v ? [v] : [])).map(x => String(x).trim()).filter(Boolean);
    return {
      ok: true,
      fit_score: fit,
      bd_eligible: ['yes', 'no', 'unclear'].includes(String(o.bd_eligible).toLowerCase()) ? String(o.bd_eligible).toLowerCase() : 'unclear',
      relocation: String(o.relocation || 'unclear').toLowerCase(),
      fully_remote: ['yes', 'no', 'unclear'].includes(String(o.fully_remote).toLowerCase()) ? String(o.fully_remote).toLowerCase() : 'unclear',
      best_resume: JR_RESUMES.includes(o.best_resume) ? o.best_resume : '',
      seniority_fit: String(o.seniority_fit || ''),
      reason: String(o.reason || '').slice(0, 300),
      missing_skills: arr(o.missing_skills).slice(0, 4).join(', ').slice(0, 200),
      pitch: String(o.pitch || '').slice(0, 300),
      red_flags: arr(o.red_flags).slice(0, 3).join('; ').slice(0, 250),
      details: {
        company_summary: String(o.company_summary || '').slice(0, 140),
        requirements: arr(o.key_requirements).slice(0, 4).map(x => x.slice(0, 60)),
        timezone: String(o.timezone_requirement || '').slice(0, 60),
        seniority: String(o.seniority || '').slice(0, 12),
        contract: String(o.contract_type || '').slice(0, 15),
        salary_text: String(o.salary_text || '').slice(0, 60),
      },
    };
  } catch (e) {
    return { ok: false, error: 'AI parse: ' + String(e && e.message || e).slice(0, 200) };
  }
}

// Combine rule + AI into final row update
function jrAiFinal(row, ai, cfg) {
  const S = cfg.settings;
  const rule = Number(row.rule_score) || 0;
  const elig = row.eligibility || row.remote_scope || 'unknown';
  const structOpen = ['bd', 'worldwide', 'apac'].includes(elig);
  if (!ai.ok) {
    const st = rule >= S.min_alert_score && structOpen ? 'queued' : 'low';
    return { final_score: rule, status: st, ai_status: 'fallback', ai_reason: String(ai.error || '').slice(0, 200), eligibility: elig };
  }
  let final = Math.round(S.ai_weight * ai.fit_score + (1 - S.ai_weight) * rule);
  let status = final >= S.min_alert_score ? 'queued' : 'low';
  let reason = ai.reason;
  if (ai.bd_eligible === 'no' && ai.relocation !== 'yes') { status = 'rejected'; reason = 'AI: not open to Bangladesh. ' + reason; }
  if (ai.seniority_fit === 'too_senior') final -= 8;
  if (ai.red_flags && /scam|fee|payment|deposit|crypto|telegram|whatsapp|repo/i.test(ai.red_flags)) final -= 15;
  final = Math.max(0, Math.min(100, final));
  if (status !== 'rejected') status = final >= S.min_alert_score ? 'queued' : 'low';
  // STRICT REMOTE GATE: queue only if the source says worldwide/BD/Asia OR the AI confirms Bangladesh is allowed
  let eligibility = elig;
  if (ai.bd_eligible === 'yes' && !structOpen) eligibility = 'ai_yes';
  // "unclear" = the post never names a country/region (common on boards and company pages). Sent with a ⚠️ check label when
  // allow_unclear_eligibility is on, scored a bit lower; one-country / region-only posts were already turned into "no" above.
  if (!structOpen && ai.bd_eligible === 'unclear' && S.allow_unclear_eligibility) {
    eligibility = 'ai_unclear';
    final = Math.max(0, final - (S.unclear_penalty || 0));
    if (status === 'queued' && final < S.min_alert_score) status = 'low';
  }
  if (status === 'queued' && !structOpen && ai.bd_eligible !== 'yes' && eligibility !== 'ai_unclear') { status = 'low'; reason = 'Bangladesh eligibility not confirmed. ' + reason; }
  if (status === 'queued' && ai.fully_remote === 'no' && ai.relocation !== 'yes') { status = 'low'; reason = 'Not fully remote (on-site/hybrid). ' + reason; }
  return {
    details_ai: ai.details || null,
    eligibility,
    final_score: final, status, ai_status: 'ok', ai_score: ai.fit_score, ai_reason: reason, ai_missing: ai.missing_skills,
    ai_pitch: ai.pitch, ai_flags: ai.red_flags, resume: ai.best_resume || row.resume, ai_bd: ai.bd_eligible,
  };
}


// ✍️ Cover letter on demand (OpenAI Responses API, plain text). Uses the FULL text of the chosen resume so nothing is invented.
function jrCoverRequest(job, cfg) {
  const S = cfg.settings;
  const resumeName = JR_RESUMES.includes(job.resume) ? job.resume : 'Full Stack Laravel Developer';
  const resume = (typeof JR_RESUME_TEXT !== 'undefined' && JR_RESUME_TEXT[resumeName]) || S.candidate_profile;
  const instructions = 'You write job applications for a real developer. Use ONLY facts from his resume – never invent experience, numbers or skills. ' +
    'Sound like a confident human engineer, not an AI. NEVER use: "I am writing to express", "excited to apply", "proven track record", "passionate", "thrilled", "leverage", "delve", "dynamic", "fast-paced", "I believe I would be a great fit". No em-dashes, short sentences, plain words.';
  const input = [
    'JOB:', 'Title: ' + job.title, 'Company: ' + job.company, 'Location: ' + (job.location || ''),
    'Description:', jrAiDesc(job.description).slice(0, 5000), '',
    'RESUME (' + resumeName + '):', resume, '',
    'Write, in plain text with these exact headings:',
    'SUBJECT: one line (role + strongest proof)',
    'PROOF LINKS (use 1-2 that fit): ' + (S.proof_links || ''),
    'COVER LETTER: 90-150 words, 3 short paragraphs: (1) the role + the single most relevant proof with a number, (2) 2-3 requirements from the job matched to specific resume projects + 1-2 proof links, (3) logistics: remote from Bangladesh (UTC+6) – 1-10 pm BD covers a full EU workday, mornings overlap US East; contractor via Deel/Remote/Payoneer is fine; ask for a short call.',
    'COMPANY HOOK: one line the candidate should personalise after a 2-minute look at the company (product, recent launch or customers) – write it as a fill-in template, do not invent facts.',
    'SHORT DM: 2-3 sentences for LinkedIn/email to the hiring manager.',
    'REFERRAL NOTE: under 300 characters (LinkedIn connection-request limit) to a developer at the company (ideally from Bangladesh/South Asia) asking if they would refer him; specific, polite, no flattery.',
    'CV KEYWORDS: up to 8 keywords from the job the CV should contain (only ones he truly has).',
    'LEAD WITH: the one project from the resume to mention first and why.',
    'GAPS: up to 3 requirements he lacks and one honest line on how to address each.'
  ].join('\n');
  const body = { model: S.openai_model, instructions, input, max_output_tokens: 6000 };
  if (S.openai_reasoning) body.reasoning = { effort: S.openai_reasoning === 'high' ? 'medium' : S.openai_reasoning };
  return body;
}

function jrCoverFormat(resp, job) {
  let txt = '';
  try { txt = jrAiText(typeof resp === 'string' ? JSON.parse(resp) : resp).trim(); } catch (e) { txt = ''; }
  if (!txt) return '';
  return ('✍️ <b>Application kit – ' + jrEsc(job.title) + ' @ ' + jrEsc(job.company) + '</b>\n📄 Resume: <b>' + jrEsc(job.resume || 'Full Stack Laravel Developer') + '</b>\n\n' +
    jrEsc(txt).replace(/^(SUBJECT|COVER LETTER|SHORT DM|REFERRAL NOTE|CV KEYWORDS|LEAD WITH|GAPS|COMPANY HOOK|PROOF LINKS):/gm, '<b>$1:</b>')).slice(0, 4000);
}

function jrOpenAiRequestFallback(job, cfg) { return jrCoverRequest(job, cfg); }
