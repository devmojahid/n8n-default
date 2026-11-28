// Shared helpers for building the Sumato central workflow JSON.
import { createHash } from 'node:crypto';

export const CRED = {
  sheets: { googleSheetsOAuth2Api: { id: '1DUh26Rx39IZx0PJ', name: 'Sumato - Google Sheets' } },
  drive: { googleDriveOAuth2Api: { id: 'DEDWL6JSVXERuR0i', name: 'Sumato - Google Drive' } },
  docs: { googleDocsOAuth2Api: { id: 'Lw4GgVp47HOVvDX5', name: 'Google Docs account' } },
  fbPage: { facebookGraphApi: { id: 'mwKcJkH6pXO7jzXG', name: 'Sumato - FB Page Token' } },
  fbApp: { facebookGraphAppApi: { id: 'SDxo663yp3BBKo9s', name: 'Facebook Graph (App) account' } },
  openai: { openAiApi: { id: 'WsO9jaSQyf4ALgcW', name: 'Sumato - OpenAI' } },
  openrouter: { openRouterApi: { id: 'ScLYom4hl8qdBymb', name: 'Sumato - OpenRouter' } },
  telegram: { telegramApi: { id: 'B57yomuzgukqtVw7', name: 'Sumato - Telegram' } },
};

// Deterministic node ids so rebuilds keep the same ids (n8n keeps canvas/history stable).
export const nid = (name) => {
  const h = createHash('sha1').update('sumato:' + name).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
};

export class WF {
  constructor() { this.nodes = []; this.connections = {}; this.groups = []; }
  add(name, type, typeVersion, position, parameters, extra = {}) {
    if (this.nodes.some((n) => n.name === name)) throw new Error('duplicate node ' + name);
    this.nodes.push({ id: nid(name), name, type, typeVersion, position, parameters, ...extra });
    return name;
  }
  // connect(from, to, {out, in, type})
  link(from, to, { out = 0, inp = 0, type = 'main' } = {}) {
    for (const n of [from, to]) if (!this.nodes.some((x) => x.name === n)) throw new Error('unknown node ' + n);
    const c = (this.connections[from] ??= {});
    const arr = (c[type] ??= []);
    while (arr.length <= out) arr.push([]);
    arr[out].push({ node: to, type, index: inp });
  }
  chain(...names) { for (let i = 0; i < names.length - 1; i++) this.link(names[i], names[i + 1]); }
  sticky(name, position, width, height, content, color = 7) {
    return this.add(name, 'n8n-nodes-base.stickyNote', 1, position, { content, width, height, color });
  }
}

// ---------- shared ids ----------
export const SHEET_ID = '1JVCyHeiB9ZTa8WcsSLmljcTk2jxM34LRosLF_lO_ZPc';
export const DOC_ID = '1TE4SPRio4LNDNYM-77-k13ti_BYWtlsGlaN_T7qG0wc';
export const APP_ID = '1123634143639838';

// ---------- param builders ----------
let cid = 0;
const cond = (leftValue, operator, rightValue) => ({ id: 'c' + ++cid, leftValue, rightValue: rightValue ?? '', operator });
export const OP = {
  isTrue: { type: 'boolean', operation: 'true', singleValue: true },
  isFalse: { type: 'boolean', operation: 'false', singleValue: true },
  eq: { type: 'string', operation: 'equals' },
  notEmpty: { type: 'string', operation: 'notEmpty', singleValue: true },
  gte: { type: 'number', operation: 'gte' },
  gt: { type: 'number', operation: 'gt' },
  startsWith: { type: 'string', operation: 'startsWith' },
};
export const conditions = (list, combinator = 'and') => ({
  options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
  conditions: list.map(([l, op, r]) => cond(l, op, r)),
  combinator,
});
export const ifParams = (list, combinator) => ({ conditions: conditions(list, combinator), looseTypeValidation: true, options: {} });
// rules: [[outputKey, [[left, op, right], ...]], ...]
export const switchParams = (rules, fallback = 'none') => ({
  rules: { values: rules.map(([key, list]) => ({ conditions: conditions(list), renameOutput: true, outputKey: key })) },
  looseTypeValidation: true,
  options: fallback === 'extra' ? { fallbackOutput: 'extra', renameFallbackOutput: 'Other' } : {},
});

const rl = (value, mode = 'id') => ({ __rl: true, mode, value });
const schemaOf = (cols) => cols.map((c) => ({ id: c, displayName: c, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true }));
export const sheetRead = (tab, extra = {}) => ({ documentId: rl(SHEET_ID), sheetName: rl(tab, 'name'), ...extra, options: extra.options ?? {} });
// mode: append | appendOrUpdate | update ; values: {col: expr}
export const sheetWrite = (operation, tab, values, match = []) => ({
  operation, documentId: rl(SHEET_ID), sheetName: rl(tab, 'name'),
  columns: { mappingMode: 'defineBelow', value: values, matchingColumns: match, schema: schemaOf(Object.keys(values)), attemptToConvertTypes: false, convertFieldsToString: true },
  options: operation === 'append' ? { useAppend: true } : {},
});

// Graph API call through HTTP Request + the Page token credential (FB node only lists up to v25.0).
export const graph = (method, pathExpr, cfg, { json, query, host = 'graph.facebook.com', multipart } = {}) => {
  const p = {
    method, url: `=https://${host}/{{ ${cfg}.graphApiVersion || 'v27.0' }}/${pathExpr}`,
    authentication: 'predefinedCredentialType', nodeCredentialType: 'facebookGraphApi',
    options: { timeout: 30000 },
  };
  if (query) Object.assign(p, { sendQuery: true, queryParameters: { parameters: Object.entries(query).map(([name, value]) => ({ name, value })) } });
  if (json) Object.assign(p, { sendBody: true, specifyBody: 'json', jsonBody: json });
  if (multipart) Object.assign(p, { sendBody: true, contentType: 'multipart-form-data', bodyParameters: { parameters: multipart } });
  return p;
};

// Telegram: HTML parse mode + escape the whole text, so customer text / ids with _ * [ never break formatting.
export const tgSend = (chatExpr, textExpr) => {
  if (!textExpr.startsWith('={{ ') || !textExpr.endsWith(' }}')) throw new Error('tgSend expects ={{ }} expression');
  const inner = textExpr.slice(4, -3);
  return {
    resource: 'message', operation: 'sendMessage', chatId: chatExpr,
    text: `={{ String(${inner}).slice(0, 4000).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }}`,
    additionalFields: { appendAttribution: false, disable_web_page_preview: true, parse_mode: 'HTML' },
  };
};
