import { randomUUID } from 'node:crypto';

// Pure transform: callers provide the two saved helper exports; no filesystem/network I/O.
export function consolidateLanes(workflow, configWorkflow, errorWorkflow, { workflowId = 'ZSKPOlm1YpkAw9Sn', maxAgeSeconds = 300 } = {}) {
  const w = structuredClone(workflow);
  const node = name => { const n = w.nodes.find(n => n.name === name); if (!n) throw new Error(`Missing ${name}`); return n; };
  const edge = name => ({ node: name, type: 'main', index: 0 });
  const chain = (from, ...to) => { w.connections[from] = { main: [to.map(edge)] }; };
  let layoutSlot=0;
  const add = n => {
    if (w.nodes.some(x => x.name === n.name)) throw new Error(`Duplicate ${n.name}`);
    do { n.position=[800+(layoutSlot%8)*320,4000+Math.floor(layoutSlot/8)*260]; layoutSlot++; }
    while(w.nodes.some(x=>JSON.stringify(x.position)===JSON.stringify(n.position)));
    n.id = randomUUID(); w.nodes.push(n); return n;
  };
  const code = (name, jsCode, position = [0, 2400]) => add({ name, type: 'n8n-nodes-base.code', typeVersion: 2, position,
    parameters: { mode: 'runOnceForAllItems', jsCode }, onError: 'stopWorkflow' });
  const helperNode = name => structuredClone(configWorkflow.nodes.find(n => n.name === name));
  const tableTemplate = helperNode('Cache Config');
  if (!tableTemplate) throw new Error('Missing helper cache schema');
  const snapshotKey = '__messengerSnapshotV1';
  // Only these merchant settings may enter the snapshot/execution. The verification
  // digest is non-secret and only exposed to GET verification, never business prompts.
  const safeConfigKeys = ['botOn','messengerOn','messengerPageId','messengerGraphApiVersion','messengerAdminPsid','messengerWebhookPath','configVersion','config_version','defaultLanguage','maxReplyChars','memoryWindow','typingIndicatorOn','markReadOn','quickRepliesOn','spamFilterOn','adminCommandsOn','escalationOn','confidenceThreshold','messagingWindowHours','minReplyDelaySeconds','maxReplyDelaySeconds','leaseSeconds','bufferSeconds','businessName','businessInfo','botName','chatModel','utilityModel','adminCommandPrefix','optOutKeywords','optInKeywords','optOutConfirmText','optInConfirmText','handoffKeywords','handoffAckText','handoffPauseMinutes','ownerPauseMinutes','pauseOnOwnerReply','agentFallbackText','unsupportedMediaText','maxMsgsPerCustomerPerDay','globalDailySendCap','messengerVerifyTokenHmac'];
  const readSnapshot = (name, position, onError = 'stopWorkflow') => add({ name, type: 'n8n-nodes-base.dataTable', typeVersion: 1.1,
    position, onError, alwaysOutputData: true, parameters: { operation: 'get', dataTableId: structuredClone(tableTemplate.parameters.dataTableId),
      matchType: 'allConditions', filters: { conditions: [{ keyName: 'key', keyValue: snapshotKey }] }, returnAll: true } });
  const maxAge = Math.max(60, Math.min(3600, Number(maxAgeSeconds) || 300));
  const decode = (lookup, dataset, fail = true) => `
const rows=$('${lookup}').all().map(i=>i.json||{}).filter(r=>r.key==='${snapshotKey}');
let snapshot;try{if(rows.length!==1)throw new Error('CONFIG_SNAPSHOT_MISSING_OR_DUPLICATED');snapshot=JSON.parse(rows[0].value);
const age=Date.now()-Date.parse(snapshot.synced_at||'');
if(!Number.isFinite(age)||age< -60000||age>${maxAge}*1000)throw new Error('CONFIG_SNAPSHOT_STALE');
if(snapshot.version!==1||!['config','quickReplies','knowledge','products'].every(k=>Array.isArray(snapshot[k]))||!snapshot.config.length)throw new Error('CONFIG_SNAPSHOT_INVALID');
}catch(error){${fail ? "throw new Error('MESSENGER_CONFIG_UNAVAILABLE: '+error.message);" : "return [{json:{}}];"}}
const data=snapshot.${dataset};return data.length?data.map(json=>({json})):[{json:{}}];`;

  const timer = helperNode('Every Minute'); timer.name = 'Cache · Every Minute'; timer.position = [0, 2400]; add(timer);
  add({ name: 'Cache · Refresh Now', type: 'n8n-nodes-base.manualTrigger', typeVersion: 1, parameters: {}, position: [0, 2590] });
  const datasets = [['Config', 'config'], ['Quick_Replies', 'quickReplies'], ['Knowledge', 'knowledge'], ['Products', 'products']];
  for (const [index, [tab]] of datasets.entries()) {
    const n = helperNode(`Read ${tab}`); n.name = `Cache · Read ${tab}`; n.position = [260 + index * 260, 2400];
    n.onError = 'stopWorkflow'; n.executeOnce = true; n.alwaysOutputData = true; n.retryOnFail = true; n.maxTries = 3; n.waitBetweenTries = 2000;
    add(n);
  }
  chain(timer.name, 'Cache · Read Config'); chain('Cache · Refresh Now', 'Cache · Read Config');
  for (let i=0;i<datasets.length-1;i++) chain(`Cache · Read ${datasets[i][0]}`, `Cache · Read ${datasets[i+1][0]}`);
  code('Cache · Build Complete Snapshot', `
const read=name=>{const rows=$(name).all().map(i=>i.json||{});if(rows.some(r=>r.error))throw new Error('CONFIG_SOURCE_READ_FAILED');return rows.filter(r=>Object.keys(r).length);};
const safeKeys=new Set(${JSON.stringify(safeConfigKeys)});
const config=read('Cache · Read Config').filter(r=>safeKeys.has(String(r.key||'').trim())).map(r=>({key:String(r.key).trim(),value:r.value}));
if(!config.length)throw new Error('CONFIG_SOURCE_EMPTY');
const snapshot={version:1,synced_at:new Date().toISOString(),config,
quickReplies:read('Cache · Read Quick_Replies'),knowledge:read('Cache · Read Knowledge'),products:read('Cache · Read Products')};
const value=JSON.stringify(snapshot);if(value.length>900000)throw new Error('CONFIG_SNAPSHOT_TOO_LARGE');
return [{json:{key:'${snapshotKey}',value,updated_at:snapshot.synced_at}}];`, [1330, 2400]);
  const save = structuredClone(tableTemplate); save.name = 'Cache · Publish Complete Snapshot'; save.position = [1600, 2400];
  save.parameters.filters.conditions = [{ keyName: 'key', keyValue: snapshotKey }];
  save.parameters.columns.value = { key: snapshotKey, value: '={{ $json.value }}', updated_at: '={{ $json.updated_at }}' };
  save.onError = 'stopWorkflow'; add(save);
  chain('Cache · Read Products', 'Cache · Build Complete Snapshot'); chain('Cache · Build Complete Snapshot', save.name);

  const hotRead = readSnapshot('13s · Read Complete Messenger Snapshot', [350, 0]);
  chain('13 · Read Messenger Override', hotRead.name); chain(hotRead.name, '13a · Read Messenger Config');
  const mainNames = ['13a · Read Messenger Config','13b · Read Messenger Quick Replies','13c · Read Messenger Knowledge','13d · Read Messenger Products'];
  mainNames.forEach((name, i) => {
    const n = node(name); n.type = 'n8n-nodes-base.code'; n.typeVersion = 2; n.parameters = { mode: 'runOnceForAllItems', jsCode: decode(hotRead.name, datasets[i][1]) };
    delete n.credentials; delete n.executeOnce; delete n.alwaysOutputData; n.onError = 'stopWorkflow';
  });
  const parser = node('14 · Expand Messenger Events');
  const oldStatus = "cfg.config_snapshot_status = 'ACTIVE_LIVE_SHEET';";
  if(!parser.parameters.jsCode.includes(oldStatus))throw new Error('Config snapshot metadata source drift');
  parser.parameters.jsCode = parser.parameters.jsCode.replace(oldStatus, `const snapshotRow=$('13s · Read Complete Messenger Snapshot').all().map(i=>i.json||{}).find(r=>r.key==='${snapshotKey}');
const snapshotMetadata=JSON.parse(snapshotRow.value);
cfg.config_snapshot_status = 'CACHED_VALIDATED';
cfg.config_synced_at=String(snapshotMetadata.synced_at);
cfg.config_snapshot_id='messenger-snapshot:'+cfg.config_synced_at;`);
  // Preserve GET digest selection separately from the customer/business config allowlist.
  const getRead = readSnapshot('03s · Read Verification Snapshot', [350, -350]);
  chain('02 · Messenger Verify HMAC', getRead.name); chain(getRead.name, '03 · Read Messenger Verify Config');
  const get = node('03 · Read Messenger Verify Config'); get.type = 'n8n-nodes-base.code'; get.typeVersion = 2;
  get.parameters = { mode: 'runOnceForAllItems', jsCode: decode(getRead.name, 'config').replace('const data=snapshot.config;', "const data=snapshot.config.filter(r=>String(r.key||'')==='messengerVerifyTokenHmac');") };
  delete get.credentials; delete get.executeOnce; delete get.alwaysOutputData;

  // The official Error Trigger supports a workflow using itself as its error workflow.
  const names = new Map(errorWorkflow.nodes.map(n => [n.name, `Error · ${n.name}`]));
  const rename = value => {
    if (typeof value === 'string') { for (const [old, name] of names) value = value.split(`$('${old}')`).join(`$('${name}')`); return value; }
    if (Array.isArray(value)) return value.map(rename);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, rename(v)]));
    return value;
  };
  for (const [i, original] of errorWorkflow.nodes.entries()) {
    const n = rename(structuredClone(original)); n.name = names.get(original.name); n.position = [i*260, 3000];
    if (n.type !== 'n8n-nodes-base.errorTrigger') n.onError = 'continueRegularOutput';
    n.retryOnFail = false; delete n.maxTries; delete n.waitBetweenTries; add(n);
  }
  for (const [from, types] of Object.entries(errorWorkflow.connections)) {
    w.connections[names.get(from)] = Object.fromEntries(Object.entries(types).map(([type, outputs]) => [type,
      outputs.map(slot=>slot.map(e=>({...e,node:names.get(e.node)})))]));
  }
  const errRead = readSnapshot('Error · Read Snapshot', [800, 3170], 'continueRegularOutput');
  chain('Error · Log Messenger Error', errRead.name); chain(errRead.name, 'Error · Read Messenger Config');
  const errConfig = node('Error · Read Messenger Config'); errConfig.type = 'n8n-nodes-base.code'; errConfig.typeVersion = 2;
  errConfig.parameters = { mode: 'runOnceForAllItems', jsCode: decode(errRead.name, 'config', false) }; delete errConfig.credentials; delete errConfig.executeOnce;
  node('Error · Format Error').parameters.jsCode = "// Prevent recursively alerting on an error-handler failure.\nif($input.all().some(i=>String(i.json?.execution?.lastNodeExecuted||'').startsWith('Error · ')))return [];\n" + node('Error · Format Error').parameters.jsCode;
  // Notifications must obey the operator's own response window, not the customer's window.
  const operatorState = structuredClone(node('90 · Read Final Messenger State'));
  operatorState.name = 'Error · Read Operator Window'; operatorState.position = [1330, 3170]; operatorState.onError = 'continueRegularOutput'; operatorState.alwaysOutputData = true;
  operatorState.parameters.filters.conditions = [{ keyName: 'wa_id', keyValue: "={{ 'messenger:' + $json.operator_page + ':' + $json.operator_psid }}" }]; add(operatorState);
  const build = node('Error · Build Operator Alert');
  build.parameters.jsCode = build.parameters.jsCode.replace('operator_psid:psid,', 'operator_psid:psid,operator_page:page,');
  code('Error · Enforce Operator Window', `
const sources=$('Error · Build Operator Alert').all().map(i=>i.json||{});const rows=$input.all().map(i=>i.json||{});
return sources.map(s=>{const key='messenger:'+s.operator_page+':'+s.operator_psid;const row=rows.find(r=>r.wa_id===key)||{};
const raw=row.last_inbound_at;const num=Number(raw);const at=Number.isFinite(num)&&num>0?(num<100000000000?num*1000:num):Date.parse(raw||'');
const open=Number.isFinite(at)&&at>0&&at<=Date.now()+60000&&Date.now()-at<24*3600000;
return {json:{...s,alert_ready:s.alert_ready===true&&open,alert_block_reason:open?s.alert_block_reason:'OPERATOR_RESPONSE_WINDOW_UNPROVEN'}};});`, [1600, 3170]);
  node('Error · Enforce Operator Window').onError = 'continueRegularOutput';
  chain(build.name, operatorState.name); chain(operatorState.name, 'Error · Enforce Operator Window'); chain('Error · Enforce Operator Window', 'Error · Alert Ready?');
  w.settings = { ...w.settings, errorWorkflow: workflowId };
  return w;
}
