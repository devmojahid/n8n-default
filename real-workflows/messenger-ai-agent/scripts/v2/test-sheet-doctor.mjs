// FB-04 Sheet Doctor tests — append-only, owner wording preserved, values untouched.
import assert from 'node:assert/strict';
import { runCode } from './harness.mjs';
import { PLAN_CODE, NEW_ROWS, sheetDoctor } from './sheet-doctor.mjs';
import { NEW_CONFIG_KEYS, OWNER_TEXT_KEY } from './completion.mjs';
import { OPS_CONFIG_KEYS } from './operations.mjs';
const LANG4 = ['en', 'bn', 'banglish', 'hi'];
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
const plan = (rows) => runCode(PLAN_CODE, { input: rows.map((json) => ({ json })) }).map((i) => i.json);
const sheet = [{ key: 'botOn', value: true, description: 'x' }, { key: 'timezone', value: 'Asia/Dhaka', description: 'old' }, { key: 'transcribeModel', value: 'whisper-1', description: '' },
  { key: 'handoffAckText', value: 'Please wait, my colleague Rafi will reply.', description: '' }, { key: 'agentFallbackText', value: 'দুঃখিত, আবার বলবেন?', description: '' },
  { key: 'phoneNumberId', value: 123456789012345, description: '' }, { key: 'messengerWebhookPath', value: 'fb-messenger-v1', description: '' }];
const out = plan(sheet); const by = (op) => out.filter((r) => r.op === op); const appended = new Map(by('append').map((r) => [r.key, r]));
ok(!appended.has('timezone') && !appended.has('botOn'), 'existing keys are never appended again');
ok(appended.get('text_handoffAck_en').value === 'Please wait, my colleague Rafi will reply.' && appended.get('text_handoffAck_bn').value !== 'Please wait, my colleague Rafi will reply.', 'owner English wording seeds the English row only');
ok(appended.get('text_fallback_bn').value === 'দুঃখিত, আবার বলবেন?' && appended.get('text_fallback_en').value !== 'দুঃখিত, আবার বলবেন?', 'owner Bangla wording seeds the Bangla row only');
ok(by('describe').every((r) => !('value' in r)) && by('describe').some((r) => r.key === 'phoneNumberId'), 'description updates never touch the value cell');
ok(by('set').map((r) => r.key + '=' + r.value).sort().join() === 'messengerWebhookPath=fb-messenger-v2,transcribeModel=gpt-4o-transcribe', 'only the two planned value upgrades');
const up = plan([...sheet, { key: 'chatModel', value: 'gpt-5.4-mini', description: '' }, { key: 'utilityModel', value: 'gpt-5.4-nano', description: '' }, { key: 'visionModel', value: 'my-own-model', description: '' }]).filter((r) => r.op === 'set').map((r) => r.key + '=' + r.value).sort().join();
ok(up === 'chatModel=gpt-6.1-sol,messengerWebhookPath=fb-messenger-v2,transcribeModel=gpt-4o-transcribe,utilityModel=gpt-6-luna', 'old default models upgraded; owner-chosen values kept');
ok(plan([...sheet, { key: 'chatModel', value: 'gpt-6-luna', description: '' }]).every((r) => r.key !== 'chatModel' || r.op !== 'set'), 'an owner who picked another model keeps it');
ok(plan([...sheet, ...out.filter((r) => r.op === 'append').map((r) => ({ key: r.key, value: r.value, description: r.description }))]).filter((r) => r.op === 'append').length === 0, 'second run appends nothing (idempotent)');
assert.throws(() => plan([]), /could not be read/); ok(true, 'unreadable Config tab → stop, change nothing');
ok([...NEW_CONFIG_KEYS, ...OPS_CONFIG_KEYS].every((k) => NEW_ROWS.some((r) => r[0] === k) || k === 'transcribeFailText'), 'every new bot key is offered in the sheet');
ok(LANG4.every((l) => NEW_ROWS.some((r) => r[0] === 'text_offHoursHandoff_' + l && /\{opens\}/.test(r[1]))), 'off-hours handoff text in all 4 languages with {opens}');
ok(NEW_ROWS.filter((r) => r[0].startsWith('text_') || r[0].startsWith('chips_')).every((r) => OWNER_TEXT_KEY.test(r[0])), 'every text/chips row is a key the bot reads');
ok(NEW_ROWS.filter((r) => r[0].startsWith('chips_')).every((r) => r[1].split('|').every((c) => [...c.trim()].length <= 20)), 'default chips fit Messenger 20-char limit');
const wf = sheetDoctor({ id: 't', name: 'T', type: 'n8n-nodes-base.manualTrigger', typeVersion: 1, position: [0, 0], parameters: {} });
ok(wf.nodes.find((x) => x.name === 'Update Descriptions').parameters.columns.value.value === undefined, 'description node maps key + description only');
console.log(`\nsheet-doctor: ${n} checks passed`);
