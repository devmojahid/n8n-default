import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve('real-workflows/whatsapp-ai-agent');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const wa01 = read('v1.2.0-phase3/WA-01-gateway-brain-media.json');
const sub2 = read('v1.2.0-phase3/SUB-2-understand-media.json');
const sub2Gemini = read('v1.2.0-phase3/SUB-2-understand-media-gemini-candidate.json');
const wa04 = read('v1.2.0-phase3/WA-04-config-sync-products.json');
const harness = read('v1.2.0-phase3/TEST-03-provider-harness.json');
const node = (workflow, name) => {
  const value = workflow.nodes.find((candidate) => candidate.name === name);
  assert(value, 'missing node: ' + name);
  return value;
};
const code = (workflow, name) => node(workflow, name).parameters.jsCode;
const input = (items) => ({ all: () => items.map((json) => ({ json })), first: () => ({ json: items[0] || {} }) });
const run = (source, args) => {
  const names = Object.keys(args);
  return new Function(...names, source)(...names.map((name) => args[name]));
};

assert.equal(wa01.name.includes('INACTIVE'), true);
assert.equal(sub2.name.includes('INACTIVE'), true);
assert.equal(sub2Gemini.name.includes('INACTIVE'), true);
assert.equal(wa04.name.includes('INACTIVE'), true);
assert.equal(harness.name.includes('INACTIVE'), true);
assert.equal(wa01.settings.saveDataSuccessExecution, 'none');
assert.equal(wa01.settings.saveDataErrorExecution, 'none');
assert.equal(wa01.settings.saveManualExecutions, false);
assert.match(node(wa01, '📥 Buffer Insert').parameters.columns.value.content, /JSON\.stringify\(\{ v: 1/);
assert.equal(node(wa01, '💾 Upsert Message Status').parameters.dataTableId.value, 'qs196N0zzqGnFKGL');
assert.equal(node(wa01, '🔬 Understand Media (SUB-2)').parameters.workflowId.value, '6Ge4MJ3DgB9xKEYo');
assert.equal(node(wa01, '📨 Send Product Image (SUB-1)').parameters.workflowId.value, 'UauPWBGKfCHRD2SH');
assert.match(node(wa01, '📨 Send Product Image (SUB-1)').parameters.workflowInputs.value.delay_seconds, /Math\.max\(7/);
assert.match(node(wa01, '📐 Output Schema').parameters.inputSchema, /product_ids/);
assert.match(node(wa01, '📊 Log AI Chat').parameters.columns.value.content, /media_audit/);
assert.doesNotMatch(node(wa01, '📊 Log AI Chat').parameters.columns.value.content, /media_text/);
assert.match(code(wa04, '🧰 Pack Products Safely'), /__SYNC_OK__/);
assert.match(code(wa04, '🧰 Pack Products Safely'), /if \(invalid\.length\) return \[\]/);

const geminiNodes = sub2Gemini.nodes.filter((candidate) => candidate.type === '@n8n/n8n-nodes-langchain.googleGemini');
assert.equal(geminiNodes.length, 4);
for (const candidate of geminiNodes) {
  assert.equal(candidate.typeVersion, 1.2);
  assert.equal(candidate.parameters.inputType, 'binary');
  assert.equal(candidate.parameters.binaryPropertyName, 'data');
  assert.equal(candidate.credentials.googlePalmApi.id, 'gppnwTgJ8ScU6OOr');
  assert.equal(candidate.credentials.googlePalmApi.name, 'Google Gemini Phase 3');
  assert.equal(candidate.onError, 'continueErrorOutput');
}
assert.match(node(sub2Gemini, '🌗 Gemini Fallback Enabled?').parameters.conditions.conditions[0].leftValue, /fallback_provider/);
assert.match(node(sub2Gemini, '🌗 Gemini Fallback Enabled?').parameters.conditions.conditions[1].leftValue, /gemini_configured/);
assert.doesNotMatch(JSON.stringify(sub2Gemini), /x-goog-api-key|data:image\/(?:png|jpeg);base64/);
assert.equal(harness.nodes.length, 16);
assert.equal(node(harness, '🔬 Execute SUB-2').parameters.workflowId.value, '6Ge4MJ3DgB9xKEYo');
assert.match(code(harness, '🧭 Normalize Test Request'), /gpt-transcribe/);
assert.equal(node(harness, '✨ Direct Gemini Vision').parameters.options.maxOutputTokens, 4096);
assert.equal(node(harness, '✨ Direct Gemini Transcribe').parameters.options.thinkingBudget, 0);
assert.equal(node(harness, '📤 Upload Test Media').credentials.httpHeaderAuth.id, 'eL36ihFfPyij7xSw');
assert.doesNotMatch(JSON.stringify(harness), /Bearer\s+|x-goog-api-key|sk-[A-Za-z0-9]/);

for (const workflow of [wa01, sub2, sub2Gemini, wa04, harness]) {
  const names = new Set(workflow.nodes.map((candidate) => candidate.name));
  assert.equal(names.size, workflow.nodes.length, 'duplicate node names');
  for (const [source, outputs] of Object.entries(workflow.connections)) {
    assert(names.has(source), 'unknown source: ' + source);
    for (const lists of Object.values(outputs)) for (const list of lists || []) for (const target of list || [])
      assert(names.has(target.node), 'unknown target: ' + target.node);
  }
  const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
  for (const candidate of workflow.nodes) {
    const source = candidate.parameters && candidate.parameters.jsCode;
    if (!source) continue;
    if (/\bawait\b/.test(source)) new AsyncFunction(source); else new Function(source);
  }
  for (const candidate of workflow.nodes.filter((value) => value.onError === 'continueErrorOutput')) {
    assert((workflow.connections[candidate.name]?.main || []).length >= 2, 'unwired error output: ' + candidate.name);
  }
}

const baseMedia = {
  message_type:'audio',caption:'',wamid:'wamid.test',turn_id:'turn.test',media_index:0,
  openai_stt_model:'gpt-transcribe',openai_vision_model:'gpt-5.6-luna',
  gemini_audio_model:'gemini-3.6-flash',gemini_vision_model:'gemini-3.6-flash',language_hint:'bn',
  fallback_provider:'gemini',gemini_configured:true
};
const nodeRef = (values) => (name) => ({first: () => values[name]});
const transientStt = run(code(sub2Gemini, '🧭 Classify STT Retry Error'), {
  $json:{error:{statusCode:503,message:'temporary provider failure'}},
  $:nodeRef({'✅ Validate Inputs':{json:baseMedia}})
});
assert.equal(transientStt[0].json.retryable, true);
assert.equal(transientStt[0].json.provider, 'openai');
const authStt = run(code(sub2Gemini, '🧭 Classify STT Retry Error'), {
  $json:{error:{statusCode:401,message:'bad credential'}},
  $:nodeRef({'✅ Validate Inputs':{json:baseMedia}})
});
assert.equal(authStt[0].json.retryable, false);
const throttledGemini = run(code(sub2Gemini, '🧭 Classify Gemini Error'), {
  $json:{error:{statusCode:429,message:'rate limited'}},
  $:nodeRef({'✅ Validate Inputs':{json:baseMedia}})
});
assert.equal(throttledGemini[0].json.retryable, true);
assert.equal(throttledGemini[0].json.provider, 'gemini');

const validatedAudio = {...baseMedia,actual_mime:'audio/ogg',codec:'opus',file_size:1234};
for (const reattachNode of ['🧬 Reattach Binary for STT Retry','🧬 Reattach Media for Gemini','🧬 Reattach Media for Gemini Retry']) {
  const reattached = run(code(sub2Gemini, reattachNode), {
    $:nodeRef({
      '✅ Validate Inputs':{json:baseMedia},
      '🔍 Validate MIME Size Codec':{json:validatedAudio,binary:{data:{id:'binary-ref',mimeType:'application/octet-stream'}}}
    })
  });
  assert.equal(reattached[0].json.actual_mime, 'audio/ogg');
  assert.equal(reattached[0].json.codec, 'opus');
  assert.equal(reattached[0].binary.data.id, 'binary-ref');
  assert.equal(reattached[0].binary.data.mimeType, 'audio/ogg');
  assert.equal(reattached[0].binary.data.fileName, 'media.ogg');
}

const normalizedGeminiAudio = run(code(sub2Gemini, '🧾 Normalize Gemini Result'), {
  $input:input([{content:{parts:[{text:'আমি নীল শার্ট চাই'}]}}]),
  $:nodeRef({'✅ Validate Inputs':{json:baseMedia}})
});
assert.equal(normalizedGeminiAudio[0].json.ok, true);
assert.equal(normalizedGeminiAudio[0].json.media_text, 'আমি নীল শার্ট চাই');
assert.equal(normalizedGeminiAudio[0].json.provider, 'gemini');

const imageBase = {...baseMedia,message_type:'image',actual_mime:'image/jpeg'};
const normalizedGeminiImage = run(code(sub2Gemini, '🧾 Normalize Gemini Result'), {
  $input:input([{content:{parts:[{text:JSON.stringify({visible_objects:['shirt'],colors:['blue'],price:'999',human_review_required:false})}]}}]),
  $:nodeRef({'✅ Validate Inputs':{json:imageBase}})
});
assert.equal(normalizedGeminiImage[0].json.ok, true);
assert.match(normalizedGeminiImage[0].json.media_text, /Visible: shirt/);
assert.doesNotMatch(normalizedGeminiImage[0].json.media_text, /999|Price/);

const emptyGemini = run(code(sub2Gemini, '🧾 Normalize Gemini Result'), {
  $input:input([{content:{parts:[]}}]),
  $:nodeRef({'✅ Validate Inputs':{json:baseMedia}})
});
assert.equal(emptyGemini[0].json.ok, false);
assert.equal(emptyGemini[0].json.retryable, true);

const applySource = code(wa01, '📝 Apply Media Context');
const normal = run(applySource, {
  $input: input([{raw_text:'hello',user_text:'hello',events:[{type:'text',text:'hello',media_index:0}],media_items:[],unsupported_items:[],cfg:{}}])
});
assert.equal(normal[0].json.user_text, 'hello');
assert.equal(normal[0].json.had_media, false);

const captionFallback = run(applySource, {
  $input: input([{raw_text:'',user_text:'',events:[{type:'image',caption:'Is this blue?',media_index:0}],media_items:[{type:'image'}],
    unsupported_items:[],media_results:[{media_index:0,ok:false,error_code:'openai_vision_503'}],cfg:{agentFallbackText:'retry'}}])
});
assert.equal(captionFallback[0].json.forced_reply, '');
assert.match(captionFallback[0].json.user_text, /Customer image caption: Is this blue\?/);
assert.equal(captionFallback[0].json.media_processing_skipped, true);

const failedVoice = run(applySource, {
  $input: input([{raw_text:'',user_text:'',events:[{type:'audio',caption:'',media_index:0}],media_items:[{type:'audio'}],
    unsupported_items:[],media_results:[{media_index:0,ok:false,error_code:'openai_stt_503'}],cfg:{transcribeFailText:'type it'}}])
});
assert.equal(failedVoice[0].json.forced_reply, 'type it');

const unsupported = run(applySource, {
  $input: input([{raw_text:'',user_text:'',events:[{type:'sticker',media_index:0}],media_items:[],unsupported_items:[{type:'sticker'}],
    cfg:{unsupportedMediaText:'unsupported'}}])
});
assert.equal(unsupported[0].json.forced_reply, 'unsupported');

const quickSource = code(wa01, '⚡ Quick Match');
const forced = run(quickSource, {
  $input: input([{forced_reply:'deterministic',quick_source_text:'',cfg:{quickRepliesOn:true,quickReplies:[]}}])
});
assert.equal(forced[0].json.quick_hit, true);
assert.equal(forced[0].json.quick_reason, 'deterministic_media');

const extractSource = code(wa01, '🧾 Extract & Clean');
const productCfg = {escalationOn:true,confidenceThreshold:0.5,maxReplyChars:900,minReplyDelaySeconds:0,maxReplyDelaySeconds:0,
  maxProductImages:1,productImageGapSeconds:7,products:[
    {id:'SKU-1',active:true,stock:2,name:'One',image_urls:['https://cdn.example.com/one.jpg']},
    {id:'SKU-0',active:true,stock:0,name:'Zero',image_urls:['https://cdn.example.com/zero.jpg']}
  ]};
const extracted = run(extractSource, {
  $input: input([{output:{reply:'ok',needs_human:false,confidence:1,product_ids:['UNKNOWN','SKU-0','SKU-1','SKU-1']}}]),
  $: (name) => ({all: () => name === '🧠 Build Prompt' ? [{json:{wa_id:'1',phone_number_id:'2',last_wamid:'3',cfg:productCfg}}] : []})
});
assert.deepEqual(extracted[0].json.safe_products.map((p) => p.id), ['SKU-1']);

const winnerSource = code(wa01, '🏁 Winner + Merge');
const envelope = (type,text,wamid,timestamp) => JSON.stringify({v:1,type,text,caption:'',media_id:'',mime_type:'',wamid,timestamp});
const drained = [
  {id:2,wa_id:'880',wamid:'b',kind:'text',content:envelope('text','second','b','200'),name:'A'},
  {id:1,wa_id:'880',wamid:'a',kind:'text',content:envelope('text','first','a','100'),name:'A'}
];
const winner = run(winnerSource, {
  $input: input(drained),
  $: (name) => ({all: () => name === '📥 Buffer Insert' ? drained.map((json) => ({json}))
    : name === '🚻 Gatekeeper' ? [{json:{route:'proceed',wa_id:'880',phone_number_id:'p',cfg:{}}}] : []})
});
assert.equal(winner[0].json.raw_text, 'first\nsecond');
assert.equal(winner[0].json.last_wamid, 'b');

console.log(JSON.stringify({passed:62,workflows:{wa01_nodes:wa01.nodes.length,sub2_live_nodes:sub2.nodes.length,sub2_gemini_candidate_nodes:sub2Gemini.nodes.length,wa04_nodes:wa04.nodes.length,harness_nodes:harness.nodes.length}}));
