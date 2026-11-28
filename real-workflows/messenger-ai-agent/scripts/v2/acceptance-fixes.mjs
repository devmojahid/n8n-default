// Phase 7 — fixes from the first real-message acceptance test (2026-10-22).
import { patchCode } from '../lib/wf.mjs';

export function acceptanceFixes(wf) {
  // AI suggestion chips must be in the customer's language/script (Banglish chat got Bangla-script chips).
  patchCode(wf, '42 · Normalize AI', '.filter((s)=>s&&s.length<=20).slice(0,3):[];',
    '.filter((s)=>s&&s.length<=20&&scriptMatches(s,mode)).slice(0,3):[];');
  // Never promise pictures/cards that are not attached ("পণ্য দেখাও" → "showing products", nothing shown).
  patchCode(wf, '19 · Build AI Prompt',
    "products.length?'PRODUCTS TAB (authoritative JSON; overrides the catalog above if they differ):\\n'+JSON.stringify(products):'',",
    "products.length?'PRODUCTS TAB (authoritative JSON; overrides the catalog above if they differ):\\n'+JSON.stringify(products):'',\n" +
    "    withImages?'PRODUCT CARDS: picture cards can be shown with show_products. Only say you are showing products or pictures when you put their ids in show_products.'" +
    ":'PRODUCT CARDS: no product pictures are configured, so you cannot show pictures or cards. When the customer wants to see products, list up to 5 relevant products as short lines (name - price) from the catalog above, then ask which one interests them. Never say you are showing pictures.',");
  return wf;
}
