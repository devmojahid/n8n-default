// Offline test harness: loads src/*.js into one context and runs them on real fixtures.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src'), FX = path.join(__dirname, 'fixtures');
const ctx = vm.createContext({ console });
for (const f of ['lib.js', 'defaults.js', 'build_config.js', 'plan.js', 'parse.js', 'score.js', 'resumes.js', 'ai.js', 'telegram.js', 'email.js']) {
  vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), ctx, { filename: f });
}
const run = code => vm.runInContext(code, ctx);
let failures = 0;
const assert = (cond, msg) => { if (!cond) { failures++; console.log('  ❌ ' + msg); } else console.log('  ✅ ' + msg); };

const NOW = Date.parse('2026-10-19T18:00:00Z');
ctx.NOW = NOW;
const cfg = run('jrBuildConfig({}, new Date(NOW).toISOString())');
ctx.cfg = cfg;
console.log('config:', cfg.sources.length, 'sources,', cfg.roles.length, 'roles,', cfg.rules.length, 'rules,', cfg.companies.length, 'companies; notes:', cfg.notes.length);
assert(cfg.settings.min_alert_score === 55 && cfg.settings.ai_enabled === true, 'defaults typed');

// plan
const ts = new Date(NOW-3600e3).toISOString();
const plan = run('jrPlan(cfg, [{run_id:"1",source:"linkedin", http_status:429, ts:"' + ts + '"},{run_id:"1",source:"linkedin", http_status:429, ts:"' + ts + '"},{run_id:"1",source:"linkedin", http_status:200, ts:"' + ts + '"}], 49922569, NOW)');
assert(plan.some(p => p.kind === 'skip' && p.source === 'linkedin'), 'LinkedIn cooldown when >=50% blocked');
const planOk = run('jrPlan(cfg, [{run_id:"1",source:"linkedin", http_status:429, ts:"' + ts + '"}].concat(Array(8).fill({run_id:"1",source:"linkedin", http_status:200, ts:"' + ts + '"})), 49922569, NOW)');
assert(!planOk.some(p => p.kind === 'skip'), 'single 429 out of 9 does not trigger cooldown');
const plan2 = run('jrPlan(cfg, [], 49922569, NOW)');
console.log('plan requests:', plan2.length, 'slow:', plan2.filter(p => p.pace === 'slow').length);
ctx.P = { source: 'linkedin', kind: 'linkedin', location: 'Worldwide', query: 'x' }; ctx.BODY = fs.readFileSync(path.join(FX, 'linkedin.html'), 'utf8');
assert(run('jrParse(P, {statusCode: 200, body: BODY}, cfg)').jobs.every(j => j.remote_scope !== 'restricted'), 'worldwide LinkedIn cards are not auto-rejected by city');
assert(!plan2.some(p => p.kind === 'freelancer'), 'gigs off by default');

const cases = [
  ['linkedin', 'linkedin.html', { source: 'linkedin', kind: 'linkedin', location: 'Bangladesh', query: 'developer' }],
  ['himalayas', 'himalayas.json', { source: 'himalayas', kind: 'himalayas' }],
  ['jobicy', 'jobicy.json', { source: 'jobicy', kind: 'jobicy' }],
  ['workingnomads', 'workingnomads.json', { source: 'workingnomads', kind: 'workingnomads' }],
  ['remoteok', 'remoteok.json', { source: 'remoteok', kind: 'remoteok' }],
  ['greenhouse', 'greenhouse.json', { source: 'ats:greenhouse:gitlab', kind: 'ats_greenhouse', company: 'GitLab' }],
  ['lever', 'lever.json', { source: 'ats:lever:gohighlevel', kind: 'ats_lever', company: 'HighLevel' }],
  ['ashby', 'ashby.json', { source: 'ats:ashby:n8n', kind: 'ats_ashby', company: 'n8n' }],
  ['workable', 'workable.json', { source: 'ats:workable:awesomemotive', kind: 'ats_workable', company: 'Awesome Motive' }],
  ['hn', 'hn.json', { source: 'hn-whoishiring', kind: 'hn', token: '49922569' }],
  ['freelancer', 'freelancer.json', { source: 'freelancer', kind: 'freelancer' }],
  ['wwr', 'wwr.xml', { source: 'wwr-fullstack', kind: 'rss', url: 'https://weworkremotely.com/x.rss' }],
  ['larajobs', 'larajobs.xml', { source: 'larajobs', kind: 'rss', url: 'https://larajobs.com/feed' }],
  ['wpjobs', 'wpjobs.xml', { source: 'wordpress-jobs', kind: 'rss', url: 'https://jobs.wordpress.net/feed/' }],
  ['n8n', 'n8n.rss', { source: 'n8n-community-jobs', kind: 'rss', url: 'https://community.n8n.io/c/jobs/13.rss' }],
  ['make', 'make.rss', { source: 'make-hire-a-pro', kind: 'rss', url: 'https://community.make.com/c/hire-a-pro/50.rss' }],
  ['remoteyeah', 'remoteyeah.xml', { source: 'remoteyeah', kind: 'rss', url: 'https://remoteyeah.com/rss.xml' }],
  ['remotefirst', 'rfj.xml', { source: 'remotefirst-webdev', kind: 'rss', url: 'https://remotefirstjobs.com/rss/jobs/react.rss' }],
];
ctx.cfg.settings.include_gigs = true; // allow gig parsing test
run('var ROLES = jrCompileRoles(cfg), RULES = jrCompileRules(cfg);');
const all = [];
for (const [name, file, p] of cases) {
  ctx.P = p; ctx.BODY = fs.readFileSync(path.join(FX, file), 'utf8');
  const r = run('jrParse(P, {statusCode: 200, body: BODY}, cfg)');
  const kept = r.jobs.filter(j => { ctx.J = j; return run('jrPrefilter(J, cfg, ROLES, RULES, NOW)').keep; });
  console.log(`\n[${name}] ok=${r.ok} err=${r.error} fetched=${r.fetched} kept=${kept.length}`);
  assert(r.ok && r.fetched > 0, name + ' parses jobs');
  const bad = r.jobs.filter(j => !/^https?:\/\//.test(j.apply_url) || !j.title || j.job_key.length !== 16);
  assert(bad.length === 0, name + ' all jobs have http apply_url, title, 16-char key');
  for (const j of kept.slice(0, 3)) console.log('   •', j.title.slice(0, 60), '|', j.company.slice(0, 30), '|', j.remote_scope, '|', j.posted_at.slice(0, 10), '|', j.apply_url.slice(0, 70));
  all.push(...kept);
}

// error handling
ctx.P = { source: 'x', kind: 'himalayas' };
const e1 = run('jrParse(P, {statusCode: 429, body: "Too many"}, cfg)');
assert(!e1.ok && e1.http_status === 429, 'HTTP 429 reported, not thrown');
const e2 = run('jrParse(P, {statusCode: 200, body: "<html>not json"}, cfg)');
assert(!e2.ok && /parse/.test(e2.error), 'bad JSON reported, not thrown');

// scoring
console.log('\n=== scoring all kept jobs:', all.length);
const scored = all.map(j => { ctx.J = Object.assign({}, j); const s = run('jrRuleScore(J, cfg, ROLES, RULES, NOW)'); ctx.S = s; return Object.assign({}, j, s, { next: run('jrAfterRules(S, cfg)') }); });
const byStatus = {}; for (const s of scored) byStatus[s.next] = (byStatus[s.next] || 0) + 1;
console.log('next status counts:', byStatus);
for (const s of scored.filter(x => x.next !== 'rejected').sort((a, b) => b.rule_score - a.rule_score).slice(0, 12)) console.log(`  ${s.rule_score} | ${s.title.slice(0, 50)} | ${s.company.slice(0, 22)} | ${s.eligibility} | ${s.resume} | ${s.source}`);
console.log('  sample rejects:'); for (const s of scored.filter(x => x.next === 'rejected').slice(0, 6)) console.log('   -', s.title.slice(0, 50), '→', s.reasons);

// synthetic rule checks
const mk = o => Object.assign({ title: '', company: 'X', location: '', tags: '', description: '', remote_scope: 'unknown', posted_at: new Date(NOW - 3600e3).toISOString(), salary: '', source: 't' }, o);
const sc = o => { ctx.J = mk(o); return run('jrRuleScore(J, cfg, ROLES, RULES, NOW)'); };
assert(sc({ title: 'Shopify App Developer', description: 'Remix Polaris GraphQL Admin API, remote, US only' }).status === 'rejected', 'US only rejected');
assert(sc({ title: 'Shopify App Developer', description: 'Remix Polaris GraphQL Admin API. Work from anywhere.' }).rule_score >= 70, 'strong Shopify worldwide scores >=70');
assert(sc({ title: 'Laravel Developer', remote_scope: 'bd', description: 'Laravel Filament MySQL' }).eligibility === 'bd', 'BD scope kept');
assert(sc({ title: 'Senior Java Engineer', description: 'Spring' }).status === 'rejected', 'Java rejected');
assert(sc({ title: 'WordPress Developer', description: 'Must be authorized to work in the United States' }).status === 'rejected', 'work auth rejected');
assert(sc({ title: 'WordPress Developer', remote_scope: 'restricted', location: 'Germany' }).status === 'rejected', 'restricted location rejected');

assert(sc({ title: 'MECHATRONICS & INDUSTRIAL AUTOMATION ENGINEER', remote_scope: 'bd' }).status === 'rejected', 'industrial automation rejected');
assert(sc({ title: 'E-commerce Executive - Inventory & Billing', remote_scope: 'bd' }).status === 'rejected', 'ecommerce executive rejected');
assert(sc({ title: 'Senior Full Stack Developer (Node.js + PHP)', remote_scope: 'worldwide', description: 'Ubicación: 100% Remoto – LATAM.' }).status === 'rejected', 'Spanish LATAM-only rejected');
assert(sc({ title: 'Backend engineer (PHP)', description: 'Platform used by over 25,000 companies worldwide.' }).eligibility === 'unknown', 'company-worldwide text is not eligibility');
assert(sc({ title: 'Laravel Developer', description: 'Fully remote. Work from anywhere.' }).eligibility === 'worldwide', 'work from anywhere = worldwide');
assert(sc({ title: 'Laravel Developer', remote_scope: 'worldwide', description: 'Available for meetings between 9 am to 12 pm EST' }).reasons.includes('−8'), 'EST meeting window penalised');
// AI parse
const fakeAI = { candidates: [{ content: { parts: [{ text: '```json\n{"fit_score": 88, "bd_eligible":"yes","relocation":"no","best_resume":"Shopify App Developer","seniority_fit":"good","reason":"Strong Shopify app match","missing_skills":["Hydrogen"],"pitch":"I shipped 3 Shopify apps","red_flags":[]}\n```' }] } }] };
ctx.A = fakeAI;
const ap = run('jrAiParse(A)');
assert(ap.ok && ap.fit_score === 88 && ap.best_resume === 'Shopify App Developer', 'AI JSON parsed (with code fence)');
ctx.AP = ap; const fin = run('jrAiFinal({rule_score: 70, resume: "x"}, AP, cfg)');
assert(fin.status === 'queued' && fin.final_score === Math.round(0.65 * 88 + 0.35 * 70), 'AI final blend');
ctx.AP = { ok: false, error: 'quota' }; const fb = run('jrAiFinal({rule_score: 64, eligibility: "worldwide"}, AP, cfg)');
assert(fb.status === 'queued' && fb.ai_status === 'fallback', 'AI failure falls back to rules (worldwide job)');
assert(run('jrAiFinal({rule_score: 90, eligibility: "unknown"}, AP, cfg)').status === 'low', 'GATE: AI down + unknown eligibility -> not sent');
// strict remote gate
ctx.AP = Object.assign({}, ap, { bd_eligible: 'unclear' });
const un = run('jrAiFinal({rule_score: 80, eligibility: "unknown"}, AP, cfg)');
assert(un.status === 'queued' && un.eligibility === 'ai_unclear', 'GATE: AI unclear + no country limit -> sent with ⚠️ check label');
assert(run('jrAiFinal({rule_score: 80, eligibility: "unknown"}, Object.assign({}, AP, {fully_remote: "no"}), cfg)').status === 'low', 'GATE: unclear but on-site/hybrid -> low');
assert(run('jrAiFinal({rule_score: 80, eligibility: "unknown"}, AP, Object.assign({}, cfg, {settings: Object.assign({}, cfg.settings, {allow_unclear_eligibility: false})}))').status === 'low', 'GATE: allow_unclear_eligibility=FALSE -> strict again');
ctx.TB = { Sources: [{ source: 'linkedin', enabled: 'FALSE', kind: 'linkedin', url: '' }], Companies: [{ company: 'X', ats: 'lever', token: 'x', enabled: 'TRUE' }] };
const mc = run('jrBuildConfig(TB, new Date(NOW).toISOString())');
assert(mc.sources.find(s => s.source === 'linkedin').enabled === false && mc.sources.length === cfg.sources.length, 'sheet rows win, missing built-in sources are added');
assert(mc.companies.length === cfg.companies.length + 1, 'missing built-in companies are added to sheet companies');
assert(run('jrAiFinal({rule_score: 80, eligibility: "worldwide"}, AP, cfg)').status === 'queued', 'GATE: worldwide source passes');
ctx.AP = Object.assign({}, ap, { bd_eligible: 'yes' });
const gy = run('jrAiFinal({rule_score: 80, eligibility: "unknown"}, AP, cfg)');
assert(gy.status === 'queued' && gy.eligibility === 'ai_yes', 'GATE: AI-confirmed Bangladesh passes as ai_yes');
assert(sc({ title: 'Shopify Developer', remote_scope: 'country', location: 'Indore, India' }).eligibility === 'country', 'LinkedIn city card = country scope');
ctx.S = sc({ title: 'Shopify Developer', remote_scope: 'country', location: 'Indore, India' }); assert(run('jrAfterRules(S, cfg)') === 'low', 'GATE: one-country remote never goes to AI/Telegram');
assert(sc({ title: 'Shopify Developer', remote_scope: 'country', location: 'Germany', description: 'Fully remote, work from anywhere in the world.' }).eligibility === 'worldwide', 'country card upgraded when text says work from anywhere');
ctx.L = 'Asia, China'; assert(run('jrLocScope(L)') === 'country', 'RemoteYeah "Asia, China" = one country');
ctx.L = 'APAC'; assert(run('jrLocScope(L)') === 'apac', 'plain APAC stays Asia-wide');
ctx.AP = Object.assign({}, ap, { bd_eligible: 'no' }); assert(run('jrAiFinal({rule_score: 90}, AP, cfg)').status === 'rejected', 'AI not-BD rejects');
ctx.REQ = run('jrAiRequest(mk_job = {title:"Shopify Dev", company:"A", description:"x"}, cfg)');
assert(ctx.REQ.contents[0].parts[0].text.includes('Shopify Dev') && ctx.REQ.generationConfig.responseMimeType === 'application/json', 'AI request built');

// OpenAI (primary) request + reply formats
const OB = run('jrOpenAiRequest({title:"Shopify Dev", company:"A", description:"x"}, cfg)');
assert(OB.model && OB.instructions && /JSON/.test(OB.input) && OB.text.format.type === 'json_object' && OB.reasoning.effort === 'high', 'OpenAI Responses body built (model, JSON mode, reasoning high)');
const J1 = '{"fit_score": 81, "bd_eligible":"yes","relocation":"no","best_resume":"WordPress Developer","seniority_fit":"good","reason":"WP match","missing_skills":[],"pitch":"p","red_flags":[]}';
ctx.A = { id: 'resp_1', object: 'response', output: [{ type: 'reasoning', summary: [] }, { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: J1 }] }] };
const o1 = run('jrAiParse(A)'); assert(o1.ok && o1.fit_score === 81 && o1.best_resume === 'WordPress Developer', 'OpenAI Responses output parsed');
ctx.A = { choices: [{ message: { content: J1 } }] }; assert(run('jrAiParse(A)').fit_score === 81, 'OpenAI chat-completions output parsed');
ctx.A = { error: { message: 'Incorrect API key provided' } }; assert(!run('jrAiParse(A)').ok, 'OpenAI error reported, not thrown');
ctx.A = fakeAI; assert(run('jrAiParse(A)').fit_score === 88, 'Gemini format still parsed (backup)');

// Telegram message & liveness
const top = scored.filter(x => x.next !== 'rejected').sort((a, b) => b.rule_score - a.rule_score)[0];
ctx.T = Object.assign({}, top, { final_score: top.rule_score, ai_status: 'ok', ai_reason: 'Good <fit> & "match"' });
const msg = run('jrMessage(T, {link_status:"live", why:"HTTP 200"}, cfg, NOW, "")');
console.log('\n--- message preview ---\n' + msg + '\n-----------------------');
assert(!/<fit>/.test(msg) && msg.includes('&lt;fit&gt;'), 'HTML escaped');
assert(msg.length < 4096, 'message under Telegram limit');
const live = (st, body, url) => { ctx.J = { apply_url: url || 'https://boards.greenhouse.io/x/jobs/1' }; ctx.R = { statusCode: st, body: body || '', finalUrl: url }; return run('jrLiveness(J, R)').link_status; };
assert(live(404) === 'expired', '404 → expired');
assert(live(429) === 'uncertain', '429 → uncertain');
assert(live(403, '', 'https://himalayas.app/companies/x/jobs/y') === 'live', 'Himalayas 403 = live via API');
assert(live(200, '<html>Just a moment...</html>') === 'uncertain', 'cloudflare → uncertain');
assert(live(200, '<html><p>This job is no longer available</p></html>') === 'expired', 'closed text → expired');
assert(live(200, '<html><h1>Senior Dev</h1><button>Apply</button></html>') === 'live', 'normal page → live');
assert(live(200, '<html>x</html>', 'https://job-boards.greenhouse.io/acme?error=true') === 'expired', 'greenhouse error=true → expired');
ctx.LD = fs.readFileSync(path.join(FX, 'linkedin_detail.html'), 'utf8');
const ld = run('jrLinkedInDetail(LD)');
console.log('linkedin detail: desc', ld.description.length, 'chars; criteria:', ld.criteria.slice(0, 120), '; closed:', ld.closed);
assert(ld.description.length > 200, 'LinkedIn detail description extracted');

// new commands
const rowsX = scored.map((j, i) => Object.assign({}, j, { status: i % 3 ? 'queued' : 'low', final_score: j.rule_score, first_seen: new Date(NOW - i * 3600e3).toISOString() }));
ctx.RX = rowsX;
assert(/Newest jobs/.test(run('jrCommandReply("recent", RX, cfg, NOW, "")')), '/recent lists newest jobs');
assert(/shopify – \d+ jobs/i.test(run('jrCommandReply("find", RX, cfg, NOW, "shopify")')), '/find shopify searches stored jobs');
assert(/low-score/.test(run('jrCommandReply("low", RX, cfg, NOW, "")')), '/low lists low-score jobs');
assert(/Sources/.test(run('jrCommandReply("sources", RX, cfg, NOW, "")')), '/sources shows per-source counts');
assert(/\/next/.test(run('jrCommandReply("top", RX, cfg, NOW, "")')), '/top tells you to use /next');
ctx.U = { message: { text: 'Next', chat: { id: 1 } } }; assert(run('jrRoute(U, cfg)').command === 'next', 'plain "Next" = /next');
ctx.U = { message: { text: '/next 3', chat: { id: 1 } } }; assert(run('jrRoute(U, cfg)').arg === '3', '/next 3 parsed');
ctx.J = { apply_url: 'https://www.linkedin.com/jobs/view/1/', first_seen: new Date().toISOString() }; ctx.R = { statusCode: 429, body: '' };
assert(run('jrLiveness(J, R)').link_status === 'live', 'fresh LinkedIn result + 429 = live (LinkedIn blocks checks)');
ctx.FB = { liked: [{ title: 'Shopify App Developer', company: 'A' }], disliked: [{ title: 'Sales Engineer', company: 'B' }] };
assert(/NOT RELEVANT[\s\S]*Sales Engineer/.test(run('jrFeedbackText(FB)')), 'button feedback goes into the AI prompt');

ctx.AP = Object.assign({}, ap, { bd_eligible: 'yes', fully_remote: 'no' });
assert(run('jrAiFinal({rule_score: 85, eligibility: "bd"}, AP, cfg)').status === 'low', 'GATE: on-site/hybrid (even Dhaka) never sent');
// classifier leaks found by research (live strings, 2026-10-22)
const LS = {
  'Anywhere in India': 'country', 'Anywhere in the US': 'country', 'Worldwide (US time zones)': 'country', 'Remote - Global, US citizens only': 'country',
  'Asia, Armenia, Azerbaijan, Georgia': 'country', 'Europe, LATAM, APAC, the U.S., Canada': 'apac', 'Europe, USA, Canada, APAC': 'apac',
  'Anywhere in the World': 'worldwide', 'Worldwide': 'worldwide', 'Remote, Global': 'worldwide', 'APAC': 'apac', 'South Asia': 'apac',
  'Dhaka, Bangladesh': 'bd', 'EMEA': 'restricted', 'Germany': 'restricted', 'Remote': 'unknown', 'Asia': 'apac', 'Asia, China': 'country',
  'Worldwide (UTC -11…+14)': 'worldwide' };
let bad = 0; for (const [k, v] of Object.entries(LS)) { ctx.L = k; const got = run('jrLocScope(L)'); if (got !== v) { bad++; console.log('     ', k, '→', got, '(want', v + ')'); } }
assert(bad === 0, 'location classifier: ' + Object.keys(LS).length + ' live strings classified correctly');
assert(sc({ title: 'Shopify Developer', remote_scope: 'country', location: 'USA', source: 'remoteyeah', description: 'You can work from anywhere in the United States.' }).eligibility === 'country', '"work from anywhere in the United States" does NOT upgrade');
assert(sc({ title: 'Laravel Developer', remote_scope: 'unknown', description: 'We hire worldwide, except Bangladesh and Pakistan.' }).eligibility !== 'bd', 'Bangladesh in an exclusion list is not a BD signal');
assert(sc({ title: 'Senior Developer (m/w/d)', remote_scope: 'worldwide', description: 'x' }).status === 'rejected', '(m/w/d) local-hire marker rejected');
const deText = 'Wir suchen einen Entwickler und du arbeitest mit uns für die Plattform der Zukunft und das Team mit der Firma und wir die das für mit und der die';
assert(sc({ title: 'Laravel Entwickler', remote_scope: 'worldwide', description: deText }).status === 'rejected', 'German-language posting rejected');
for (const [nm, file, P] of [['arc', 'arc.html', { source: 'arc-bangladesh', kind: 'arc' }], ['realworkfromanywhere', 'rwfa.xml', { source: 'realworkfromanywhere', kind: 'rss', url: 'https://www.realworkfromanywhere.com/rss.xml' }], ['jobspresso', 'jobspresso.xml', { source: 'jobspresso-worldwide', kind: 'rss', url: 'https://jobspresso.co/?feed=job_feed' }]]) {
  ctx.P = P; ctx.BODY = fs.readFileSync(path.join(FX, file), 'utf8'); const r = run('jrParse(P, {statusCode: 200, body: BODY}, cfg)');
  const sc2 = {}; for (const j of r.jobs) sc2[j.remote_scope] = (sc2[j.remote_scope] || 0) + 1;
  assert(r.ok && r.fetched > 0 && r.jobs.every(j => /^https?:\/\//.test(j.apply_url)), nm + ' parses ' + r.fetched + ' jobs ' + JSON.stringify(sc2));
}
{ ctx.P = { source: 'wwr-fullstack', kind: 'rss', url: 'https://weworkremotely.com/x.rss' }; ctx.BODY = fs.readFileSync(path.join(FX, 'wwr.xml'), 'utf8');
  const r = run('jrParse(P, {statusCode: 200, body: BODY}, cfg)'); const wc = r.jobs.filter(j => /Anywhere.*\(/.test(j.location));
  assert(wc.length === 0 || wc.every(j => j.remote_scope === 'country' || j.remote_scope === 'bd') && wc.length >= 5, 'WWR "Anywhere" + country list = country (' + wc.length + ' found)'); }
ctx.P = { source: 'ats:ashby:supabase', kind: 'ats_ashby', company: 'Supabase' }; ctx.BODY = JSON.stringify({ jobs: [{ id: '1', title: 'Frontend Engineer', isListed: true, isRemote: null, workplaceType: null, location: 'Remote, Global', jobUrl: 'https://jobs.ashbyhq.com/supabase/1', publishedAt: '2026-10-21' }] });
assert(run('jrParse(P, {statusCode: 200, body: BODY}, cfg)').jobs[0].remote_scope === 'worldwide', 'Ashby null workplaceType + "Remote, Global" = worldwide (was wrongly rejected)');

// v1.2 features
ctx.Q = [{source:'linkedin',final_score:90},{source:'linkedin',final_score:89},{source:'himalayas',final_score:80},{source:'ats:lever:x',final_score:70}];
const pk = run('jrPickDiverse(Q, 3)'); assert(pk.map(x => x.source).join(',') === 'linkedin,himalayas,ats:lever:x', 'diverse picker mixes sources');
const H = [{status:'applied',category:'Shopify App',title:'A',company:'X',apply_url:'https://a',acted_at:new Date(NOW-6*86400e3).toISOString(),eligibility:'worldwide'},
           {status:'interview',category:'Shopify App',title:'B',company:'Y',apply_url:'https://b',acted_at:new Date(NOW-86400e3).toISOString(),eligibility:'bd'},
           {status:'declined',category:'Laravel / PHP',title:'C',company:'Z',apply_url:'https://c',acted_at:new Date(NOW-86400e3).toISOString(),eligibility:'ai_yes'}];
ctx.H = H;
const hist = run('jrHistory(H, NOW)'); assert(/Applied: <b>3<\/b>/.test(hist) && /Response rate: <b>33%/.test(hist) && /Shopify App: 2 applied/.test(hist), '/history: totals, rate, by category');
assert(/Follow up on these \(1\)/.test(run('jrFollowups(H, NOW)')), '/followups: 5+ day old application listed');
assert(run('JR_ACTIONS.i') === 'interview' && run('JR_ACTIONS.d') === 'declined', 'interview / no-luck buttons mapped');
const CR = run('jrCoverRequest({title:"Shopify App Developer",company:"Acme",description:"Remix Polaris",resume:"Shopify App Developer"}, cfg)');
assert(/StarFlow/.test(CR.input) && CR.model && /COVER LETTER/.test(CR.input), 'cover letter uses the full Shopify App resume');
ctx.CRESP = { output: [{ type: 'message', content: [{ type: 'output_text', text: 'SUBJECT: x\nCOVER LETTER: Hi <team>' }] }] };
const cf = run('jrCoverFormat(CRESP, {title:"T",company:"C",resume:"Shopify App Developer"})');
assert(/<b>SUBJECT:<\/b>/.test(cf) && /&lt;team&gt;/.test(cf), 'cover letter formatted + escaped for Telegram');

// rich card facts
ctx.T2 = Object.assign({}, top, { final_score: 88, ai_status: 'ok', ai_reason: 'fit', reasons: 'title x · skills: laravel, php, mysql · eligibility: worldwide',
  details: JSON.stringify({ company_summary: 'Builds SaaS for clinics', requirements: ['Laravel 10', 'Vue 3'], timezone: 'overlap 4h with CET', seniority: 'mid', contract: 'contract', applicants: '35 applicants', expires: new Date(NOW + 5 * 86400e3).toISOString() }) });
const m2 = run('jrMessage(T2, {link_status:"live", why:"HTTP 200"}, cfg, NOW, "")');
assert(/Builds SaaS for clinics/.test(m2) && /📈 mid/.test(m2) && /💼 contract/.test(m2) && /🕐 overlap 4h with CET/.test(m2) && /👥 35 applicants/.test(m2) && /closes in 5d/.test(m2) && /Must-haves: Laravel 10 · Vue 3/.test(m2) && /You match: laravel, php, mysql/.test(m2), 'card shows company, level, contract, timezone, applicants, deadline, must-haves, matched skills');
assert(/linkedin\.com\/search\/results\/people/.test(run('jrHiringUrl({company:"Acme Inc"})')), 'hiring-team link built');
assert(run('jrAiParse({choices:[{message:{content:JSON.stringify({fit_score:70,bd_eligible:"yes",company_summary:"x",key_requirements:["a"],timezone_requirement:"CET",seniority:"mid",contract_type:"contract"})}}]})').details.timezone === 'CET', 'AI extracts card facts');

// email alerts
ctx.EM = { from: { value: [{ address: 'jobalerts-noreply@linkedin.com' }] }, subject: '"shopify developer": 3 new jobs', date: new Date(NOW - 3600e3).toISOString(),
  html: '<table><tr><td><a href="https://www.linkedin.com/comm/jobs/view/4481234567/?trackingId=abc&amp;refId=x">Shopify App Developer</a><p>Acme Commerce · Dhaka, Bangladesh</p><a href="https://www.linkedin.com/comm/jobs/view/4481234567/?x=1">View job</a></td></tr>' +
        '<tr><td><a href="https://www.linkedin.com/comm/jobs/view/4489999999/">Senior Laravel Engineer</a><p>Beta Ltd · United States (Remote)</p></td></tr>' +
        '<tr><td><a href="https://www.upwork.com/jobs/~01abcdef1234567890?source=rss">Build n8n workflow for Shopify orders</a></td></tr><a href="https://www.linkedin.com/comm/jobs/alerts">Manage</a></table>' };
const EJ = run('jrParseAlertEmail(EM)');
assert(EJ.length === 3, 'email: 3 jobs extracted from a LinkedIn/Upwork alert (' + EJ.length + ')');
assert(EJ[0].apply_url === 'https://www.linkedin.com/jobs/view/4481234567/' && EJ[0].title === 'Shopify App Developer' && EJ[0].company === 'Acme Commerce' && EJ[0].remote_scope === 'bd', 'email: LinkedIn job → canonical URL, title, company, BD scope');
assert(EJ[1].remote_scope === 'restricted', 'email: "United States (Remote)" stays restricted');
assert(EJ[2].is_gig && /^\[GIG\]/.test(EJ[2].title) && EJ[2].source_id === 'upwork-email:~01abcdef1234567890', 'email: Upwork job → gig');
ctx.EM2 = { subject: 'x', text: 'React Developer\nGamma Inc · Worldwide\nhttps://www.linkedin.com/jobs/view/react-developer-at-gamma-4470000001?trk=eml', html: '' };
assert(run('jrParseAlertEmail(EM2)')[0].remote_scope === 'worldwide', 'email: plain-text fallback works');

// email: real 2026 LinkedIn plain-text digest shape + Wellfound card + application-status mail ignored
ctx.EM3 = { from: { value: [{ address: 'jobalerts-noreply@linkedin.com' }] }, subject: 'Shopify Developer at Acme', date: new Date(NOW).toISOString(),
  text: 'Your job alert for shopify developer\n\nShopify Developer\nAcme Commerce\nBangladesh (Remote)\nThis company is actively hiring\nView job: https://www.linkedin.com/comm/jobs/view/4471112223/?trackingId=x&otpToken=SECRET\n\n---------------------------------------------------------\n\nWordPress Engineer\nBeta Agency\nUnited States\n3 connections\nView job: https://www.linkedin.com/comm/jobs/view/4471112224/?otpToken=SECRET2\n\n---------------------------------------------------------', html: '<a href="https://www.linkedin.com/comm/jobs/view/4471112223/?otpToken=SECRET">x</a>' };
const L3 = run('jrParseAlertEmail(EM3)');
assert(L3.length === 2 && L3[0].title === 'Shopify Developer' && L3[0].company === 'Acme Commerce' && L3[0].remote_scope === 'bd' && L3[1].remote_scope === 'restricted', 'email: LinkedIn plain-text digest parsed (title/company/location)');
assert(!JSON.stringify(L3).includes('SECRET'), 'email: LinkedIn auto-login otpToken is never stored');
ctx.EM4 = { from: { value: [{ address: 'team@hi.wellfound.com' }] }, subject: 'New jobs: Frontend Engineer at Zeta', html: '<h2>Frontend Engineer</h2><p>Zeta / 11-50 Employees</p><p>$60k – $90k | Remote | 3 years of exp | Full-time</p><a href="https://links.wellfound.com/s/c/abc123">Learn More</a>' };
const W4 = run('jrParseAlertEmail(EM4)'); assert(W4.length === 1 && W4[0].company === 'Zeta' && /60k/.test(W4[0].salary), 'email: Wellfound card parsed (company, salary)');
ctx.EM5 = { from: { value: [{ address: 'jobs-noreply@linkedin.com' }] }, subject: 'Your application was sent to Acme', text: 'View job: https://www.linkedin.com/comm/jobs/view/4471112223/' };
assert(run('jrParseAlertEmail(EM5)').length === 0, 'email: "your application was sent" mails ignored');

for (const [lbl, want] of [['▶️ Next job', 'next'], ['🔝 Top', 'top'], ['🔔 Follow-ups', 'followups'], ['📚 History', 'history'], ['📊 Stats', 'stats'], ['❓ Help', 'help']]) { ctx.U = { message: { text: lbl, chat: { id: 1 } } }; assert(run('jrRoute(U, cfg)').command === want, 'keyboard button "' + lbl + '" → ' + want); }

// routing
ctx.U = { callback_query: { id: '99', data: 's|abcdef0123456789', message: { message_id: 5, chat: { id: 123 } } } };
const rt = run('jrRoute(U, cfg)');
assert(rt.type === 'callback' && rt.action === 's' && rt.job_key === 'abcdef0123456789', 'callback routed');
ctx.U = { message: { text: '/stats', chat: { id: 123 } } };
assert(run('jrRoute(U, cfg)').command === 'stats', 'command routed');
assert(Buffer.byteLength('x|' + 'abcdef0123456789') <= 64, 'callback_data within 64 bytes');

ctx.FD = [{status:'rejected',reasons:'reject: region-restricted (US)'},{status:'low',eligibility:'country'},{status:'sent'},{status:'low',eligibility:'unknown',ai_reason:'weak'},{status:'queued',source_id:'linkedin-email:1'}];
const fun = run('jrFunnel(FD)');
assert(/2 good/.test(fun) && /1 not open/.test(fun) && /alert emails: 1/.test(fun), 'digest funnel explains where jobs went');

// new sources 2026-10-23
const planN = run('jrPlan(cfg, [], 0, NOW)');
const li = planN.filter(p => p.kind === 'linkedin');
assert(li.length === 9 && li.some(p => /start=20/.test(p.url)) && li.some(p => !/keywords=/.test(p.url)) && li.every(p => /f_TPR=r(604800|86400)/.test(p.url)), 'LinkedIn: 4 OR-queries, 9 paged requests (10 cards/page), catch-all has no keywords');
assert(planN.filter(p => p.kind === 'jobgether').length === 18 && planN.some(p => p.kind === 'bdjobs') && planN.some(p => p.source === 'arc-worldwide'), 'Jobgether ×18, bdjobs, Arc worldwide planned');
assert(planN.some(p => /himalayas.*q=developer.*page=2/.test(p.url)), 'Himalayas paging');
const pj = (src, kind, f, extra) => { ctx.P = Object.assign({ source: src, kind, url: '' }, extra || {}); ctx.BODY = fs.readFileSync(path.join(FX, f), 'utf8'); return run('jrParse(P, {statusCode: 200, body: BODY}, cfg)'); };
const jg = pj('jobgether', 'jobgether', 'jobgether.json');
assert(jg.ok && jg.jobs.length >= 20 && jg.jobs.every(j => /^https:\/\/jobgether\.com\/offer\//.test(j.apply_url)), 'Jobgether parsed: ' + jg.jobs.length + ' jobs');
const bj = pj('bdjobs-wfh', 'bdjobs', 'bdjobs.json');
assert(bj.ok && bj.jobs.length >= 10 && bj.jobs.some(j => j.remote_scope === 'bd') && bj.jobs.every(j => /bdjobs\.com\/h\/details\/\d+/.test(j.apply_url)), 'bdjobs parsed: ' + bj.jobs.length + ' jobs (Home = bd)');
const lo = pj('linkedin', 'linkedin', 'linkedin_or.html', { location: 'Bangladesh' });
assert(lo.ok && lo.jobs.length === 10, 'LinkedIn OR-query page parsed: ' + lo.jobs.length + ' cards');
const aw = pj('arc-worldwide', 'arc', 'arc_ww.html');
assert(aw.ok && aw.jobs.length >= 10, 'Arc worldwide parsed: ' + aw.jobs.length + ' (' + aw.jobs.filter(j => j.remote_scope === 'worldwide').length + ' worldwide)');
const jd = pj('jobicy-apac-dev', 'jobicy', 'jobicy_apacdev.json');
assert(jd.ok && jd.jobs.length >= 10, 'Jobicy apac+dev parsed: ' + jd.jobs.length);

ctx.OFFER = fs.readFileSync(path.join(FX, 'jobgether_offer.html'), 'utf8');
const jld = run('jrJobPostingLd(OFFER)');
assert(jld.description.length > 500 && jld.countries.length > 100, 'Jobgether offer page: JSON-LD description + country list extracted');
assert(run('jrForeignText(jrJobPostingLd(OFFER).description)') === true, 'German Jobgether "Anywhere" job detected as local hire');
assert(jg.jobs.every(j => j.remote_scope !== 'worldwide'), 'Jobgether "Anywhere" not trusted as worldwide (AI checks the real description)');

const rr = pj('rocketship', 'rocketship', 'rocketship.html');
assert(rr.ok && rr.jobs.length === 20 && rr.jobs.every(j => ['worldwide', 'apac', 'bd'].includes(j.remote_scope)) && rr.jobs.every(j => /^https?:\/\//.test(j.apply_url) && !/remoterocketship/.test(j.apply_url)), 'Rocketship parsed: 20 jobs, Worldwide/Asia scopes, direct company apply links');
assert(planN.filter(p => p.kind === 'rocketship').length === 16 && planN.some(p => /remote-jobs\/\?locations=Bangladesh&techStack=React$/.test(p.url)), 'Rocketship ×16 planned');

ctx.JR = { title: 'X', description: 'Location eligibility (Jobgether): Anywhere\nThis a Full Remote job, the offer is available from: Anywhere\nReal text. This offer from "Y" has been enriched by Jobgether.com and got a 0% flex score.' };
assert(run('jrAiDesc(JR.description)') === 'Real text.', 'Jobgether "Anywhere" boilerplate stripped before AI');
ctx.JR2 = jg.jobs[0];
assert(!/worldwide/.test(run('jrRuleScore(JR2, cfg, jrCompileRoles(cfg), jrCompileRules(cfg), NOW)').eligibility), 'Jobgether listing text does not upgrade eligibility to worldwide');

const pw = run('jrPlan(cfg, [], 0, 1.8e12)'); const wi = pw.map((r, i) => r.ats === 'workable' ? i : -1).filter(i => i >= 0);
assert(wi.length > 0 && wi.length < cfg.companies.filter(c => c.enabled && c.ats === 'workable').length && wi.slice(1).every((v, i) => v - wi[i] >= 8), 'Workable boards rotated (1/3 per hour) and spread out (no bursts → no Cloudflare 1015)');

console.log('\n' + (failures ? `❌ ${failures} FAILED` : '✅ ALL TESTS PASSED'));
process.exit(failures ? 1 : 0);
