// Phase 6 — Code-node sources for business features (leads, orders, customers, analytics, follow-ups).
import { LANGUAGE } from './snippets.mjs';

export const BUSINESS = String.raw`
// ==== BUSINESS HELPERS (v2) ====
const BN_DIGITS='০১২৩৪৫৬৭৮৯';
const asciiDigits=(s)=>String(s||'').replace(/[০-৯]/g,(d)=>String(BN_DIGITS.indexOf(d)));
function findPhone(text){const t=asciiDigits(text).replace(/[\s().-]/g,'');const m=t.match(/(?<!\d)(?:\+?880|0)1[3-9]\d{8}(?!\d)/);if(!m)return '';const digits=m[0].replace(/\D/g,'');return '0'+digits.slice(-10);}
function findEmail(text){const m=String(text||'').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/);return m?m[0].toLowerCase():'';}
const BUY_INTENT=/\b(?:order|buy|purchase|kinbo|kinte|kinmu|nibo|niba|nite chai|order korbo|order dibo|confirm|cash on delivery|cod)\b|অর্ডার|কিনব|কিনতে|নিব|নেব|নিতে চাই/iu;
function leadScore(f){let s=0;if(f.phone)s+=40;if(f.address)s+=25;if(f.buyIntent)s+=20;if(f.email)s+=10;if(f.productInterest)s+=10;if(f.name)s+=5;return Math.min(100,s);}
const leadTier=(score,orderReady)=>orderReady?'ORDER':score>=70?'HOT':score>=40?'WARM':'COLD';
const TIER_RANK={'':0,COLD:1,WARM:2,HOT:3,ORDER:4};
const clip=(v,n)=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,' ').trim().slice(0,n);
function parseSnapshotCfg(value){let snap={};try{snap=JSON.parse(String(value||'{}'));}catch(e){}
  const cfg={};for(const r of Array.isArray(snap.config)?snap.config:[]){const k=String(r&&r.key||'').trim();if(!k)continue;const s=String(r.value??'').trim();
    cfg[k]=/^(true|false)$/i.test(s)?s.toLowerCase()==='true':(s!==''&&s.length<=12&&/^-?\d+(?:\.\d+)?$/.test(s)&&!/^0\d/.test(s))?Number(s):s;}
  cfg.__synced_at=String(snap.synced_at||'');return cfg;}
const dhakaParts=(ms,tz)=>{try{const f=new Intl.DateTimeFormat('en-CA',{timeZone:String(tz||'Asia/Dhaka'),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
  const p=Object.fromEntries(f.formatToParts(new Date(Number(ms))).map((x)=>[x.type,x.value]));return {date:p.year+'-'+p.month+'-'+p.day,hour:Number(p.hour)%24};}
  catch(e){const d=new Date(Number(ms)+6*3600000);return {date:d.toISOString().slice(0,10),hour:d.getUTCHours()};}};
function inQuietHours(cfg,ms){const start=Number(cfg.quietHoursStart),end=Number(cfg.quietHoursEnd);if(!Number.isFinite(start)||!Number.isFinite(end)||start===end)return false;
  const h=dhakaParts(ms,cfg.timezone).hour;return start>end?(h>=start||h<end):(h>=start&&h<end);}
const FOLLOWUP={
  en:(name,product)=>'Hi'+(name?' '+name:'')+'! 😊 Just checking in'+(product?' about the '+product:'')+' — would you like to go ahead? I can help with delivery, payment or any question.',
  bn:(name,product)=>'আসসালামু আলাইকুম'+(name?' '+name:'')+'! 😊 '+(product?product+' নিয়ে ':'')+'আর কিছু জানতে চান? অর্ডার করতে চাইলে জানান, আমি সাহায্য করব।',
  banglish:(name,product)=>'Hi'+(name?' '+name:'')+'! 😊 '+(product?product+' niye ':'')+'ar kichu jante chan? Order korte chaile janan, ami help korbo.',
  hi:(name,product)=>'नमस्ते'+(name?' '+name:'')+'! 😊 '+(product?product+' के बारे में ':'')+'कुछ और जानना है? ऑर्डर करना हो तो बताइए, मैं मदद करूँगा।'};
const followupText=(cfg,k,name,product)=>{const own=String(cfg&&cfg['text_followup_'+k]||'').trim();
  return own?own.replace(/\{name\}/g,name||'').replace(/\{product\}/g,product||'').replace(/\s+([!?.,])/g,'$1').replace(/\s{2,}/g,' ').trim():(FOLLOWUP[k]||FOLLOWUP.en)(name,product);};
// ==== END BUSINESS HELPERS ====
`;

// ---- P1: facts for one accepted turn → customer row, events, lead, order, follow-up, opt-out
export const TURN_FACTS_CODE = LANGUAGE + BUSINESS + String.raw`
const turns=$('53 · Provider Accepted?').all(0).map((i)=>i.json||{});
const profiles=new Map($input.all().map((i)=>i.json||{}).filter((r)=>r&&r.customer_key).map((r)=>[String(r.customer_key),r]));
const now=new Date();const nowIso=now.toISOString();const out=[];
for(const t of turns){
  const key=String(t.customer_key||t.wa_id||'');if(!key)continue;
  const cfg=t.cfg||{};const prof=profiles.get(key)||{};const action=String(t.action||'');
  const conversational=t.buffer_consolidated===true;const text=String(t.user_text||'');
  const order=t.order&&typeof t.order==='object'?t.order:{};
  const phone=findPhone(text)||findPhone(order.phone)||findPhone(t.lead_contact)||String(prof.phone||'');
  const email=findEmail(text)||findEmail(t.lead_contact);
  const address=clip(order.address,300)||String(prof.address||'');
  const name=clip(order.customer_name||t.lead_name||prof.name||t.name,120);
  const product=clip(order.product,200)||String(prof.last_product||'');
  const qty=Math.max(0,Math.min(999,Number(order.quantity)||0));
  const buyIntent=BUY_INTENT.test(text)||Boolean(clip(order.product,200));
  const productInterest=['product','product_list'].includes(String(t.intent||''))||Boolean(product);
  const orderReady=conversational&&order.ready===true&&Boolean(clip(order.product,200))&&Boolean(phone)&&Boolean(address);
  const score=leadScore({phone,email,address,name,buyIntent,productInterest});
  const prevTier=String(prof.lead_tier||'');let tier=leadTier(score,orderReady);if(TIER_RANK[prevTier]>TIER_RANK[tier])tier=prevTier;
  const newContact=Boolean((phone&&phone!==String(prof.phone||''))||(address&&address!==String(prof.address||''))||(email&&!String(prof.phone||'')));
  const leadDetected=conversational&&(orderReady||((phone||email)&&(newContact||buyIntent))||(t.is_lead===true&&Boolean(phone||email)));
  const optedOut=action==='opt_out'?true:action==='opt_in'?false:prof.opted_out===true;
  const lang=String(t.language_mode||t.language||prof.language||'');
  const rawTs=Number(t.event_timestamp||0);const inboundMs=rawTs>0?(rawTs<100000000000?rawTs*1000:rawTs):now.getTime();
  const orderSummary=orderReady?[clip(order.product,200)+(qty?' x'+qty:''),'Name: '+(name||'-'),'Phone: '+phone,'Address: '+address].join(' | '):'';
  // follow-up: only real buying interest that did not finish as an order
  const delayH=Math.max(1,Math.min(23,Number(cfg.followupDelayHours)||20));
  const eligible=conversational&&!optedOut&&!orderReady&&action!=='handoff'&&!t.needs_human&&(buyIntent||productInterest||leadDetected);
  const followup=(conversational||action==='opt_out'||action==='handoff')?{customer_key:key,psid:String(t.psid||''),status:eligible?'pending':'cancelled',
    due_at:new Date(Math.min(inboundMs+delayH*3600000,inboundMs+23*3600000)).toISOString(),last_inbound_at:new Date(inboundMs).toISOString(),
    language:lang,product,name,last_error:'',updated_at:nowIso}:null;
  const eventType=action==='opt_out'?'optout':action==='opt_in'?'optin':action==='handoff'?'handoff':action==='admin'?'admin':
    conversational?(t.deterministic_reply===true?'quick_reply':'ai_reply'):'control';
  const events=[{ts:nowIso,customer_key:key,type:eventType,intent:clip(t.intent,60),language:lang,tier,detail:clip((t.media_kind?'['+t.media_kind+'] ':'')+text,300)}];
  if(leadDetected)events.push({ts:nowIso,customer_key:key,type:orderReady?'order':'lead',intent:clip(t.intent,60),language:lang,tier,detail:orderReady?orderSummary:clip([phone,email,address,product].filter(Boolean).join(' | '),300)});
  out.push({json:{...t,biz_conversational:conversational,lead_detected:leadDetected,lead_score:score,lead_tier:tier,lead_phone:phone,lead_email:email,
    lead_address:address,lead_name_final:name,lead_product:product,order_ready:orderReady,order_summary:orderSummary,
    biz_events:events,notable_events:events.filter((e)=>['lead','order','handoff','optout','optin'].includes(e.type)),
    followup_row:followup,optout_change:action==='opt_out'||action==='opt_in',
    customer_row:{customer_key:key,psid:String(t.psid||''),name,first_seen:String(prof.first_seen||'')||nowIso,last_seen:nowIso,language:lang,
      messages:Number(prof.messages||0)+(conversational?1:0),last_intent:clip(t.intent||action,60),lead_tier:tier,lead_score:Math.max(score,Number(prof.lead_score||0)),
      phone,address,last_product:product,opted_out:optedOut,updated_at:nowIso}}});
}
return out;
`;

export const EVENT_ROWS_CODE = String.raw`
return $input.all().flatMap((i)=>(Array.isArray(i.json.biz_events)?i.json.biz_events:[]).map((e)=>({json:e})));
`;
export const NOTABLE_ROWS_CODE = String.raw`
return $input.all().flatMap((i)=>(Array.isArray(i.json.notable_events)?i.json.notable_events:[]).map((e)=>({json:e})));
`;
export const ORDER_ALERT_CODE = String.raw`
return $input.all().map((i)=>{const j=i.json||{};const cfg=j.cfg||{};const admin=String(cfg.messengerAdminPsid||'').trim();
  const text=['🛒 New order ('+String(cfg.businessName||'Messenger')+')',String(j.order_summary||''),'Customer ID: '+String(j.psid||''),
    'Please call the customer to confirm. Lead tier: '+String(j.lead_tier||'')].join('\n').slice(0,1900);
  return {json:{...j,order_alert_allowed:Boolean(admin)&&admin!==String(j.psid||'')&&Boolean(j.provider_url),
    order_alert_payload:JSON.stringify({recipient:{id:admin},messaging_type:'UPDATE',message:{text,metadata:'bot:order-alert'}})}};});
`;

// ---- F lane: follow-ups (every 15 min)
export const PLAN_FOLLOWUPS_CODE = LANGUAGE + BUSINESS + String.raw`
const cfg=parseSnapshotCfg(($('F1 · Read Snapshot').first()||{json:{}}).json.value);
const nowMs=Date.now();
if(cfg.followupsOn!==true||cfg.messengerOn!==true||cfg.botOn!==true||!cfg.messengerPageId||!cfg.messengerGraphApiVersion)return [];
const max=Math.max(0,Number(cfg.maxFollowupsPerCustomer)||2);const quiet=inQuietHours(cfg,nowMs);
const url='https://graph.facebook.com/'+encodeURIComponent(String(cfg.messengerGraphApiVersion))+'/'+encodeURIComponent(String(cfg.messengerPageId))+'/messages';
const out=[];
for(const r of $input.all().map((i)=>i.json||{})){
  if(String(r.status||'')!=='pending'||!r.customer_key)continue;
  const due=Date.parse(String(r.due_at||''))||0;const last=Date.parse(String(r.last_inbound_at||''))||0;
  const windowOpen=last>0&&nowMs-last<23.5*3600000;const attempts=Number(r.attempts||0);
  if(!windowOpen){out.push({json:{...r,fu_action:'close',fu_status:'expired',fu_error:'OUTSIDE_24H_WINDOW'}});continue;}
  if(attempts>=max){out.push({json:{...r,fu_action:'close',fu_status:'cancelled',fu_error:'MAX_FOLLOWUPS_REACHED'}});continue;}
  if(due>nowMs||quiet)continue;
  const k=langKey(r.language);const text=followupText(cfg,k,String(r.name||'').split(/\s+/)[0]||'',String(r.product||''));
  out.push({json:{...r,fu_action:'send',provider_url:url,fu_text:text,
    fu_payload:JSON.stringify({recipient:{id:String(r.psid||'')},messaging_type:'UPDATE',message:{text,metadata:'bot:followup'}})}});
}
return out;
`;
// per item: plan (from F4) + customer state row ($json from F5)
export const FINAL_FOLLOWUP_CHECK_CODE = String.raw`
const plan=$('F4 · Send Or Close?').item.json;const s=$json||{};
const paused=s.ai_enabled===false||(Date.parse(String(s.paused_until||''))||0)>Date.now();
const ok=s.opt_out!==true&&!paused&&Boolean(plan.psid);
return {json:{...plan,fu_ok:ok,fu_status:ok?plan.fu_status:'cancelled',fu_error:ok?'':(s.opt_out===true?'OPTED_OUT':'PAUSED')}};
`;
// per item: send result (from F8) → follow-up row update
export const FOLLOWUP_RESULT_CODE = String.raw`
const plan=$('F6 · Final Follow-up Check').item.json;const r=$json||{};const body=r.body&&typeof r.body==='object'?r.body:{};
const sent=Number(r.statusCode)>=200&&Number(r.statusCode)<300&&Boolean(body.message_id);
const err=body.error?String(body.error.message||body.error.type||'').slice(0,200):(sent?'':'SEND_FAILED');
const nowIso=new Date().toISOString();
return {json:{...plan,fu_sent:sent,fu_status:sent?'sent':'failed',fu_error:err,attempts:Number(plan.attempts||0)+1,sent_at:sent?nowIso:null,updated_at:nowIso}};
`;

// ---- R lane: Customers sheet sync (hourly)
export const CHANGED_CUSTOMERS_CODE = String.raw`
const rows=$input.all().map((i)=>i.json||{}).filter((r)=>r&&r.customer_key);
const changed=rows.filter((r)=>!r.sheet_synced_at||(Date.parse(String(r.updated_at||''))||0)>(Date.parse(String(r.sheet_synced_at||''))||0));
return changed.slice(0,200).map((r)=>({json:{...r,
  sheet_notes:[r.phone?'📞 '+r.phone:'',r.address?'🏠 '+r.address:'',r.language?'🗣 '+r.language:'','💬 '+Number(r.messages||0)+' msgs'].filter(Boolean).join(' · ').slice(0,500),
  sheet_tags:[r.lead_tier,r.last_product?'product: '+r.last_product:'',r.last_intent?'intent: '+r.last_intent:''].filter(Boolean).join(', ').slice(0,300)}}));
`;

// ---- D lane: daily analytics (00:10 Dhaka, for yesterday)
export const DAILY_REPORT_CODE = BUSINESS + String.raw`
const cfg=parseSnapshotCfg(($('D1 · Read Snapshot').first()||{json:{}}).json.value);
const today=dhakaParts(Date.now(),cfg.timezone).date;const y=new Date(Date.parse(today+'T00:00:00Z')-86400000).toISOString().slice(0,10);
const inDay=(ts)=>{const ms=Date.parse(String(ts||''));return ms>0&&dhakaParts(ms,cfg.timezone).date===y;};
const ev=$('D2 · Read Recent Events').all().map((i)=>i.json||{}).filter((e)=>e.type&&inDay(e.ts));
const errs=$('D3 · Read Recent Errors').all().map((i)=>i.json||{}).filter((e)=>/messenger/i.test(String(e.workflow_name||''))&&inDay(e.ts||e.createdAt));
const count=(t)=>ev.filter((e)=>e.type===t).length;const conv=ev.filter((e)=>['quick_reply','ai_reply'].includes(e.type));
const row={date:y,messages_in:conv.length,messages_out:ev.filter((e)=>['quick_reply','ai_reply','handoff','optout','optin','admin','control','followup'].includes(e.type)).length,
  unique_users:new Set(conv.map((e)=>e.customer_key)).size,quick_replies:count('quick_reply'),ai_replies:count('ai_reply'),
  leads:count('lead')+count('order'),hot_leads:ev.filter((e)=>['lead','order'].includes(e.type)&&['HOT','ORDER'].includes(String(e.tier))).length,
  handoffs:count('handoff'),spam:count('spam'),errors:errs.length};
const admin=String(cfg.messengerAdminPsid||'').trim();
const text=['📊 Messenger report for '+y,'Conversations: '+row.messages_in+' from '+row.unique_users+' customers','Instant answers: '+row.quick_replies+' · AI answers: '+row.ai_replies,
  'Leads: '+row.leads+' (hot/orders: '+row.hot_leads+') · Orders: '+count('order'),'Handoffs: '+row.handoffs+' · Follow-ups sent: '+count('followup')+' · Errors: '+row.errors].join('\n');
return [{json:{...row,report_text:text,report_allowed:cfg.dailyReportOn!==false&&Boolean(admin)&&Boolean(cfg.messengerPageId)&&Boolean(cfg.messengerGraphApiVersion),
  provider_url:'https://graph.facebook.com/'+encodeURIComponent(String(cfg.messengerGraphApiVersion||''))+'/'+encodeURIComponent(String(cfg.messengerPageId||''))+'/messages',
  report_payload:JSON.stringify({recipient:{id:admin},messaging_type:'UPDATE',message:{text,metadata:'bot:daily-report'}})}}];
`;
