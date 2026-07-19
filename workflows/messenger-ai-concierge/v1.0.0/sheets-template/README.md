# Google Sheets template

Create **one** Google Spreadsheet, then create these **tabs** (exact names — the workflow targets them by name). The first row of each tab must be the headers below. Import each CSV here as a tab, or just type the headers.

| Tab (exact name) | Purpose | Headers (row 1) | Written by |
|---|---|---|---|
| **Config** | **All business settings — the one place to change anything** | `key, value, description` | you (fill it) |
| **Knowledge** | FAQ the AI answers from | `question, answer, keywords, category` | you (fill it) |
| **Leads** | Captured leads + AI score | `timestamp, psid, name, contact, intent, score, tier, notes` | 🧾 Save Lead (P3) |
| **Conversations** | Per-user state + pause flag + memory | `psid, name, last_user_msg, last_intent, language, paused_until, pause_reason, history, updated_at` | 🗂️ Update State (P3), pause logic (P4) |
| **Analytics_Log** | Raw event log (one row per event) | `timestamp, psid, type, tier, language` | logger (P5) |
| **Daily_Analytics** | Daily rollup | `date, messages, unique_users, leads, hot_leads, handoffs, spam` | 📊 rollup workflow (P5) |

## Setup
1. Create the spreadsheet, add the 5 tabs above with the exact names and headers.
2. Copy the **spreadsheet ID** (the long string in the URL between `/d/` and `/edit`) into the **⚙️ Settings → `sheetId`** field in the workflow.
3. **Share** the spreadsheet with the Google account behind your n8n **Google Sheets** credential (Editor access).
4. Fill the **Knowledge** tab with your real FAQ. The other tabs fill themselves.

> Tip: keep `paused_until` as plain text (ISO timestamps). The workflow compares it as a string/date — don't format the column as a Google "date" type.
