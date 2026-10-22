// ===== Job Radar shared library (inlined into every Code node by build.py) =====
const JR_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36';

function jrDecode(s) {
  if (s === null || s === undefined) return '';
  return String(s)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch (e) { return ''; } })
    .replace(/&#(\d+);/g, (_, d) => { try { return String.fromCodePoint(parseInt(d, 10)); } catch (e) { return ''; } })
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

// HTML (possibly entity-encoded) -> plain text
function jrText(s, max) {
  let t = jrDecode(s);
  if (/&lt;|&gt;/.test(t)) t = jrDecode(t); // double-encoded feeds (RemoteOK, Greenhouse content)
  t = t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t\r\f\v]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  if (max && t.length > max) t = t.slice(0, max);
  return t;
}

// Escape for Telegram parse_mode=HTML (& first)
function jrEsc(s) {
  return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 64-bit-ish FNV-1a (two seeds) -> 16 hex chars, pure JS (no modules)
function jrHash(str) {
  const s = String(str);
  let h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c; h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= c; h2 = Math.imul(h2, 0x5bd1e995) >>> 0; h2 ^= h2 >>> 13;
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

function jrNorm(s) {
  return String(s || '').toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\b(remote|hybrid|worldwide|anywhere|full[- ]?time|part[- ]?time|contract|m\/f\/d|f\/m\/d)\b/g, ' ')
    .replace(/[^a-z0-9+#.]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function jrCompanyNorm(s) {
  return jrNorm(s).replace(/\b(inc|llc|ltd|limited|gmbh|corp|corporation|co|plc|bv|pty|sa|srl|ag)\b\.?/g, ' ').replace(/\s+/g, ' ').trim();
}

function jrKey(company, title) {
  return jrHash(jrCompanyNorm(company) + '|' + jrNorm(title));
}

// Anything date-like -> ISO string ('' if unknown)
function jrISO(v) {
  if (v === null || v === undefined || v === '') return '';
  let d;
  if (typeof v === 'number' || /^\d{9,13}$/.test(String(v))) {
    const n = Number(v);
    d = new Date(n < 1e12 ? n * 1000 : n);
  } else {
    d = new Date(String(v).trim());
  }
  return isNaN(d.getTime()) ? '' : d.toISOString();
}

function jrAgeHours(iso, nowMs) {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (isNaN(t)) return null;
  return Math.max(0, (nowMs - t) / 3600000);
}

function jrTag(block, tag) {
  const re = new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + tag + '>', 'i');
  const m = block.match(re);
  return m ? jrDecode(m[1]).trim() : '';
}

// Tolerant RSS/Atom item parser (regex based: survives malformed XML)
function jrRssItems(xml) {
  const out = [];
  const body = String(xml || '');
  const re = /<(item|entry)[\s>][\s\S]*?<\/\1>/gi;
  let m;
  while ((m = re.exec(body)) !== null) {
    const b = m[0];
    let link = jrTag(b, 'link');
    if (!link) { const lm = b.match(/<link[^>]*href="([^"]+)"/i); if (lm) link = jrDecode(lm[1]); }
    out.push({
      title: jrTag(b, 'title'),
      link: link || jrTag(b, 'guid'),
      guid: jrTag(b, 'guid') || jrTag(b, 'id'),
      pubDate: jrTag(b, 'pubDate') || jrTag(b, 'published') || jrTag(b, 'updated') || jrTag(b, 'dc:date'),
      description: jrTag(b, 'description') || jrTag(b, 'content:encoded') || jrTag(b, 'content') || jrTag(b, 'summary'),
      category: jrTag(b, 'category'),
      region: jrTag(b, 'region') || jrTag(b, 'job:location') || jrTag(b, 'job_listing:location') || jrTag(b, 'location'),
      country: jrTag(b, 'country'),
      company: jrTag(b, 'job:company') || jrTag(b, 'company') || jrTag(b, 'dc:creator') || jrTag(b, 'author'),
      type: jrTag(b, 'type') || jrTag(b, 'job:type'),
      salary: jrTag(b, 'job:salary') || jrTag(b, 'salary'),
      skills: jrTag(b, 'skills') || jrTag(b, 'job:tags'),
    });
  }
  return out;
}

function jrList(v) {
  if (Array.isArray(v)) return v.map(x => String(x).trim()).filter(Boolean);
  return String(v || '').split(/[,\n;|]/).map(x => x.trim()).filter(Boolean);
}

function jrBool(v, dflt) {
  if (v === true || v === false) return v;
  const s = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
  if (['true', 'yes', 'y', '1', 'on', 'enabled'].includes(s)) return true;
  if (['false', 'no', 'n', '0', 'off', 'disabled'].includes(s)) return false;
  return dflt;
}

function jrNum(v, dflt) {
  const n = Number(v);
  return v === '' || v === null || v === undefined || isNaN(n) ? dflt : n;
}

function jrRegex(p) {
  try { return new RegExp(p, 'i'); } catch (e) {
    return new RegExp(String(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
}

// Escape a plain term for use inside a word-bounded regex
function jrTermRe(term) {
  const t = String(term).trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '[\\s-]?');
  return new RegExp('(^|[^a-z0-9])' + t + '($|[^a-z0-9])', 'i');
}
// ===== end lib =====
