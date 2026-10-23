// Build one normalized config object from Google Sheet tabs (any tab may be missing -> defaults).
function jrBuildConfig(tabs, nowISO) {
  const D = JR_DEFAULTS;
  const notes = [];
  const pick = (name, dflt) => {
    const rows = (tabs[name] || []).filter(r => r && Object.keys(r).length);
    if (!rows.length) { notes.push(name + ': sheet empty/unreachable -> defaults'); return dflt; }
    return rows;
  };
  // Sheet rows win; built-in rows the sheet does not have yet are added (new sources/companies switch on without editing the sheet).
  // To turn a built-in row off, keep it in the sheet with enabled = FALSE.
  const merge = (name, dflt, keyOf) => {
    const rows = pick(name, dflt);
    if (rows === dflt) return rows;
    const have = new Set(rows.map(keyOf));
    const extra = dflt.filter(r => !have.has(keyOf(r)));
    if (extra.length) notes.push(name + ': ' + extra.length + ' built-in rows added (not in sheet yet)');
    return rows.concat(extra);
  };
  const low = v => String(v || '').trim().toLowerCase();

  // Settings: key/value rows
  const settings = Object.assign({}, D.settings);
  const sRows = tabs.Settings || [];
  if (!sRows.length) notes.push('Settings: sheet empty/unreachable -> defaults');
  for (const r of sRows) {
    const k = String(r.key || '').trim();
    if (k && r.value !== undefined && r.value !== null && String(r.value).trim() !== '') settings[k] = r.value;
  }
  const S = {
    paused: jrBool(settings.paused, false),
    telegram_chat_id: String(settings.telegram_chat_id || '').trim(),
    min_alert_score: jrNum(settings.min_alert_score, 60),
    urgent_score: jrNum(settings.urgent_score, 85),
    allow_unclear_eligibility: jrBool(settings.allow_unclear_eligibility, true),
    unclear_penalty: Math.max(0, Math.min(30, jrNum(settings.unclear_penalty, 5))),
    max_age_days: jrNum(settings.max_age_days, 10),
    send_per_tick: Math.max(1, Math.min(10, jrNum(settings.send_per_tick, 2))),
    quiet_start_hour: jrNum(settings.quiet_start_hour, 23),
    quiet_end_hour: jrNum(settings.quiet_end_hour, 8),
    ai_enabled: jrBool(settings.ai_enabled, true),
    openai_enabled: jrBool(settings.openai_enabled, true),
    openai_model: String(settings.openai_model || 'gpt-6.1-sol').trim(),
    openai_reasoning: ['', 'none', 'minimal', 'low', 'medium', 'high', 'xhigh'].includes(String(settings.openai_reasoning || '').trim().toLowerCase()) ? String(settings.openai_reasoning || '').trim().toLowerCase().replace('none', '') : 'high',
    ai_model: String(settings.ai_model || 'gemini-flash-lite-latest').trim(),
    ai_model_fallback: String(settings.ai_model_fallback || 'gemini-2.5-flash').trim(),
    ai_min_rule_score: jrNum(settings.ai_min_rule_score, 40),
    ai_per_tick: Math.max(0, Math.min(20, jrNum(settings.ai_per_tick, 6))),
    ai_weight: Math.max(0, Math.min(1, jrNum(settings.ai_weight, 0.65))),
    linkedin_cooldown_hours: jrNum(settings.linkedin_cooldown_hours, 12),
    linkedin_min_hours: jrNum(settings.linkedin_min_hours, 5),
    openai_usd_per_mtok: jrNum(settings.openai_usd_per_mtok, 0),
    proof_links: String(settings.proof_links || D.settings.proof_links || ''),
    include_gigs: jrBool(settings.include_gigs, false),
    desc_chars: Math.max(800, Math.min(8000, jrNum(settings.desc_chars, 3500))),
    candidate_profile: String(settings.candidate_profile || D.settings.candidate_profile),
  };

  const sources = merge('Sources', D.sources, r => low(r.source)).map(r => ({
    source: String(r.source || '').trim(),
    enabled: jrBool(r.enabled, false),
    kind: String(r.kind || '').trim().toLowerCase(),
    url: String(r.url || '').trim(),
  })).filter(r => r.source && r.kind);

  const searches = merge('Searches', D.searches, r => low(r.source) + '|' + low(r.query) + '|' + low(r.location)).map(r => ({
    source: String(r.source || '').trim(),
    query: String(r.query || '').trim(),
    location: String(r.location || '').trim(),
    enabled: jrBool(r.enabled, false),
    pages: Math.max(1, Math.min(4, jrNum(r.pages, 1))),
    window: String(r.window || 'day').trim().toLowerCase(),
  })).filter(r => r.source && r.query);

  const roles = pick('Roles', D.roles).map(r => ({
    category: String(r.category || '').trim(),
    priority: jrNum(r.priority, 2),
    resume: String(r.resume || '').trim(),
    enabled: jrBool(r.enabled, true),
    title_terms: jrList(r.title_terms).map(x => x.toLowerCase()),
    skill_terms: jrList(r.skill_terms).map(x => x.toLowerCase()),
  })).filter(r => r.category && r.title_terms.length);

  const rules = pick('Rules', D.rules).map(r => ({
    type: String(r.type || '').trim(),
    pattern: String(r.pattern || ''),
    weight: jrNum(r.weight, 0),
    enabled: jrBool(r.enabled, true),
    notes: String(r.notes || ''),
  })).filter(r => r.type && r.pattern);

  const companies = merge('Companies', D.companies, r => low(r.ats) + ':' + low(r.token)).map(r => ({
    company: String(r.company || r.token || '').trim(),
    ats: String(r.ats || '').trim().toLowerCase(),
    token: String(r.token || '').trim(),
    enabled: jrBool(r.enabled, true),
  })).filter(r => r.ats && r.token);

  return { version: 1, built_at: nowISO, settings: S, sources, searches, roles, rules, companies, notes };
}
