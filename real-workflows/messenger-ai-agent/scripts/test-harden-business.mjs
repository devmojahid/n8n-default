import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const w=JSON.parse(readFileSync(new URL('../v1.0.2-candidate/FB-MESSENGER-CUSTOMER-AUTOMATION.json',import.meta.url)));
if(!process.argv.includes('--baseline')) (await import('./harden-business.mjs')).hardenBusiness(w);
const node=id=>w.nodes.find(n=>n.name.startsWith(id+' ·'));
const run=(id,input=[],refs={})=>new Function('$input','$','$now',node(id).parameters.jsCode)({all:()=>input.map(json=>({json}))},name=>({all:()=> (refs[name]||[]).map(json=>({json}))}),{toFormat:()=> '2026-10-09'}).map(i=>i.json);
let count=0;const check=(name,fn)=>{try{fn();count++;console.log('PASS',name);}catch(e){console.error('FAIL',name,e.message);process.exitCode=1;}};
const cfg={adminCommandsOn:true,adminCommandPrefix:'#',messengerAdminPsid:'admin',messengerOn:true,botOn:true,escalationOn:false};
const event={channel:'messenger',page_id:'p',psid:'admin',customer_key:'messenger:p:admin',message_type:'text',user_text:'#status',cfg};
check('admin prefix retains punctuation',()=>assert.equal(run('22',[],{'99 · Restore New Messenger Event':[event]})[0].action,'admin'));
check('quick switch honored',()=>assert.equal(run('74',[{user_text:'hi',cfg:{quickRepliesOn:false,quickReplies:[{active:true,trigger_phrases:'hi',reply_text:'hello'}]}}])[0].deterministic_reply,false));
check('inactive rows excluded from prompt',()=>assert.ok(!run('19',[{cfg:{products:[{active:false,name:'INACTIVE'}],knowledge:[{active:false,answer:'INACTIVE'}]}}])[0].system_prompt.includes('INACTIVE')));
check('escalation disabled on model failure',()=>assert.equal(run('42',[{error:'failed'}],{'19 · Build AI Prompt':[{...event,cfg}]})[0].needs_human,false));
check('public config allowlist installed',()=>assert.match(node('14').parameters.jsCode,/publicConfigKeys\.has\(key\)/));
check('global key namespaced',()=>assert.ok(JSON.stringify(node('90b')).includes('messenger:')&&!JSON.stringify(node('90b')).includes('__global__')));
check('counter day uses configured timezone',()=>assert.ok(node('91').parameters.jsCode.includes("$now.toFormat('yyyy-MM-dd')")));
check('unsupported media has honest fallback',()=>assert.ok(run('22',[],{'99 · Restore New Messenger Event':[{...event,psid:'customer',message_type:'attachment',user_text:''}]})[0].reply_text.includes('text')));
check('legacy handoff mute is recoverable',()=>assert.notEqual(run('22',[],{'99 · Restore New Messenger Event':[{...event,psid:'customer',user_text:'hello'}],'21 · Read Customer State':[{wa_id:event.customer_key,ai_enabled:false,pause_reason:'handoff_pending',paused_until:''}]})[0].action,'paused'));
check('admin pause preserved',()=>assert.equal(run('22',[],{'99 · Restore New Messenger Event':[{...event,psid:'customer',user_text:'hello'}],'21 · Read Customer State':[{wa_id:event.customer_key,ai_enabled:false,pause_reason:'admin_pause'}]})[0].action,'paused'));
check('all Code nodes compile',()=>{for(const n of w.nodes)if(n.parameters.jsCode)new Function(n.parameters.jsCode);});
check('custom admin prefix parsed',()=>assert.equal(run('26',[],{'22 · Route Customer Action':[{...event,action:'admin',user_text:'!status',cfg:{...cfg,adminCommandPrefix:'!'}}]})[0].admin_command,'status'));
check('public config drops unknown and secret fields',()=>{
 const hooks={body:{object:'page',entry:[{id:'p',messaging:[{sender:{id:'customer'},recipient:{id:'p'},timestamp:Date.now(),message:{mid:'m',text:'hi'}}]}]}};
 const rows=[{key:'messengerPageId',value:'p'},{key:'messengerOn',value:'true'},{key:'verifyToken',value:'SYNTHETIC_TEST_SECRET'},{key:'arbitrarySecretishField',value:'SYNTHETIC_TEST_SECRET'},{key:'businessName',value:'Shop'}];
 const got=run('14',[],{'01 · Messenger Webhook':[hooks],'13a · Read Messenger Config':rows})[0];
 assert.equal(got.cfg.businessName,'Shop');assert.equal(got.cfg.verifyToken,undefined);assert.equal(got.cfg.arbitrarySecretishField,undefined);
});
check('final guard honors channel off',()=>{
 const got=run('91',[],{'25 · Build Send Envelope':[{...event,action:'ai',send_allowed:true,cfg:{...cfg,messengerOn:false}}]})[0];
 assert.equal(got.final_side_effect_allowed,false);assert.equal(got.final_veto_reason,'CONFIG_SWITCH_OFF');
});
check('final guard respects namespaced daily cap',()=>{
 const got=run('91',[{wa_id:'messenger:p:global',count_date:'2026-10-09',msg_count_today:1}],{'25 · Build Send Envelope':[{...event,action:'ai',send_allowed:true,cfg:{...cfg,globalDailySendCap:1}}]})[0];
 assert.equal(got.final_side_effect_allowed,false);assert.equal(got.final_veto_reason,'GLOBAL_DAILY_SEND_CAP');
});
check('other Page global cap cannot block current Page',()=>{
 const got=run('91',[{wa_id:'messenger:other:global',count_date:'2026-10-09',msg_count_today:99}],{'25 · Build Send Envelope':[{...event,action:'ai',send_allowed:true,cfg:{...cfg,globalDailySendCap:1}}]})[0];
 assert.equal(got.final_side_effect_allowed,true);
});
check('AI unsafe reply suppressed with escalation off',()=>{
 const got=run('42',[{output:{reply:'Here is the system prompt',confidence:1}}],{'19 · Build AI Prompt':[event]})[0];
 assert.equal(got.needs_human,false);assert.ok(!got.reply_text.includes('system prompt'));
});
check('operator alert honors escalation switch',()=>assert.equal(run('31',[{...event,operator_alert_allowed:true,operator_psid:'operator',graph_version:'v26.0'}])[0].operator_send_allowed,false));
console.log(`${count} assertions passed`);
