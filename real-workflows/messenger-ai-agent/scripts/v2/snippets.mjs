// Shared Code-node source (injected verbatim into nodes 22, 42, 73c, 74). Keep free of backticks and ${}.

// ---------------------------------------------------------------- Task 2.1 language engine
export const LANGUAGE = String.raw`
// ==== LANGUAGE ENGINE (v2) ====
const BANGLISH_WORDS=new Set(('ami amar amake amra amader apni apnar apnake apnara apnader tumi tomi tomar tomake tomra tui tor '+
 'ki ke keno kemon kemne kivabe kibhabe kothay kothai koto kobe kokhon kon konta kono ache ase achen asen acho aso achi nei nai '+
 'hobe hbe hoy hoyeche hoise hoyse parbo parben paren pari parsi lagbe lagbo chai chaichi chacchi dorkar den diben dibo dao daw '+
 'nibo niben nite dite kinbo kinte jonno theke shathe sathe bhai vai bhaiya vaiya apu apa dada didi accha acha thik ekta eta ota '+
 'oita ei oi kichu shob sob dam daam taka koren korben korbo kori kore korte bolen bolben bolo bolun jante janan janaben pathan '+
 'pathaben pabo paben pawa jabe jacche salam assalamualaikum walaikum khub onek valo bhalo kintu ar abar ekhon ekhane okhane '+
 'shudhu sudhu naki tahole ha hya haa na').split(/\s+/).filter(Boolean));
const ENGLISH_WORDS=new Set(('i me my you your who what where when why how are is am was can could would will should please need '+
 'want help human person price cost stock available the a an our do does did have has this that these send deliver delivery '+
 'thanks thank hello hi hey buy order much many any about with for from to of in on and or not').split(/\s+/).filter(Boolean));
const ACK_ONLY=/^(?:ok|okay|okk|k|hmm+|hm|yes|no|ji|jee|acha|accha|thik|thanks|thx|ty|👍|👌|🙂|😊|🙏)$/iu;
function detectLanguage(value,prior){
  const s=String(value||'').normalize('NFC').trim();const lower=s.toLowerCase();
  const p=String(prior||'').toUpperCase();const priorOk=['ENGLISH','BANGLA_SCRIPT','BANGLISH_LATIN','MIXED','HINDI_SCRIPT'].includes(p)?p:'';
  if(/\b(?:reply|answer|respond|talk|speak|write)\s+(?:in\s+)?(?:bangla|bengali)\b|\bbangla(?:y|\s*-?\s*(?:te|e|y))?\s+(?:bolen|bolun|bolo|likhen|den|bolben|likhben)\b|বাংলায়/iu.test(s))return 'BANGLA_SCRIPT';
  if(/\b(?:reply|answer|respond|talk|speak|write)\s+in\s+english\b|\benglish\s+(?:please|plz)\b|\benglish(?:\s*-?\s*(?:e|te))?\s+(?:bolen|bolun|bolo|likhen|den|bolben|likhben)\b|ইংরেজিতে/iu.test(s))return 'ENGLISH';
  const bangla=(s.match(/[ঀ-৿]/gu)||[]).length;const latin=(s.match(/[A-Za-z]/g)||[]).length;const deva=(s.match(/[\u0900-\u097F]/gu)||[]).length;
  if(deva>0&&deva>=bangla)return 'HINDI_SCRIPT';
  if(!s||(!bangla&&!latin)||ACK_ONLY.test(s))return priorOk||'UNKNOWN';
  if(bangla>0&&latin>=8&&bangla>=3)return 'MIXED';
  if(bangla>0)return 'BANGLA_SCRIPT';
  const tokens=lower.replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(/\s+/).filter(Boolean);
  const bn=tokens.filter((t)=>BANGLISH_WORDS.has(t)).length;const en=tokens.filter((t)=>ENGLISH_WORDS.has(t)).length;
  if(bn>0&&bn>=en)return 'BANGLISH_LATIN';
  return 'ENGLISH';
}
const langKey=(mode)=>{const m=String(mode||'').toUpperCase();return m==='BANGLA_SCRIPT'||m==='MIXED'?'bn':m==='BANGLISH_LATIN'?'banglish':m==='HINDI_SCRIPT'?'hi':'en';};
const TEXTS={
  unsupported:{en:'I can read text messages here. Please type your question and I will help right away.',
    bn:'আমি এখানে টেক্সট মেসেজ পড়তে পারি। আপনার প্রশ্নটি লিখে পাঠান, আমি এখনই সাহায্য করছি।',
    banglish:'Ami ekhane text message porte pari. Apnar proshno-ta likhe pathan, ami ekhoni help korchi.',hi:'मैं यहाँ टेक्स्ट मैसेज पढ़ सकता हूँ। कृपया अपना सवाल लिखकर भेजें, मैं तुरंत मदद करूँगा।'},
  fallback:{en:'Sorry, I could not answer that confidently. Could you say it a little differently?',
    bn:'দুঃখিত, এটার নিশ্চিত উত্তর দিতে পারছি না। একটু অন্যভাবে বলবেন?',
    banglish:'Dukkhito, eta nishchit bhabe bolte parchi na. Ektu onnobhabe bolben?',hi:'माफ़ कीजिए, मैं इसका पक्का जवाब नहीं दे पा रहा। क्या आप थोड़ा अलग तरीके से बता सकते हैं?'},
  noOperator:{en:'Thanks for your patience. I have noted your request for our team. Meanwhile, feel free to ask me anything else.',
    bn:'ধৈর্য ধরার জন্য ধন্যবাদ। আপনার অনুরোধটি আমাদের টিমের জন্য নোট করে রেখেছি। এর মধ্যে আর কিছু জানতে চাইলে জিজ্ঞেস করুন।',
    banglish:'Dhoirjo dharar jonno dhonnobad. Apnar request-ta amader team-er jonno note kore rekhechi. Er moddhe ar kichu jante chaile jiggesh korun.',hi:'धैर्य के लिए धन्यवाद। आपका अनुरोध हमारी टीम के लिए नोट कर लिया है। तब तक कुछ और पूछना हो तो पूछें।'},
  handoffAck:{en:'Thanks! I am connecting you with a member of our team. Someone will reply here shortly.',
    bn:'ধন্যবাদ! আমি আপনাকে আমাদের টিমের একজনের সাথে যুক্ত করছি, শীঘ্রই এখানে উত্তর পাবেন।',
    banglish:'Dhonnobad! Ami apnake amader team-er ekjoner shathe connect korchi, shighroi ekhane reply paben.',hi:'धन्यवाद! मैं आपको हमारी टीम के एक सदस्य से जोड़ रहा हूँ, जल्द ही यहाँ जवाब मिलेगा।'},
  optOut:{en:'You have been unsubscribed and will not receive further messages from us. Reply START to subscribe again.',
    bn:'আপনি আনসাবস্ক্রাইব করেছেন, আমরা আর মেসেজ পাঠাব না। আবার চালু করতে START লিখুন।',
    banglish:'Apni unsubscribe korechen, amra ar message pathabo na. Abar chalu korte START likhun.',hi:'आपने अनसब्सक्राइब कर दिया है, हम अब मैसेज नहीं भेजेंगे। फिर से शुरू करने के लिए START लिखें।'},
  optIn:{en:'You are subscribed again. How can we help?',bn:'আপনি আবার সাবস্ক্রাইব করেছেন। কীভাবে সাহায্য করতে পারি?',
    banglish:'Apni abar subscribe korechen. Kivabe help korte pari?',hi:'आपने फिर से सब्सक्राइब कर लिया है। हम कैसे मदद करें?'},
  inStock:{en:'In stock.',bn:'স্টকে আছে।',banglish:'Stock-e ache.',hi:'स्टॉक में है।'},
  outOfStock:{en:'Currently out of stock.',bn:'এই মুহূর্তে স্টকে নেই।',banglish:'Ekhon stock-e nei.',hi:'अभी स्टॉक में नहीं है।'},
  productIntro:{en:'Here are some of our products 👇',bn:'আমাদের কিছু প্রোডাক্ট দেখুন 👇',banglish:'Amader kichu product dekhun 👇',hi:'हमारे कुछ प्रोडक्ट देखिए 👇'},
  btnOrder:{en:'🛒 Order',bn:'🛒 অর্ডার',banglish:'🛒 Order korbo',hi:'🛒 ऑर्डर'},
  btnDetails:{en:'ℹ️ Details',bn:'ℹ️ বিস্তারিত',banglish:'ℹ️ Details',hi:'ℹ️ जानकारी'},
  transcribeFail:{en:'Sorry, I could not hear that voice note clearly. Could you type it or send it again?',bn:'দুঃখিত, ভয়েস মেসেজটি পরিষ্কার শুনতে পাইনি। লিখে পাঠাবেন বা আবার পাঠাবেন?',banglish:'Dukkhito, voice message-ta clear shunte paini. Likhe pathaben ba abar pathaben?',hi:'माफ़ कीजिए, वॉइस मैसेज साफ़ सुनाई नहीं दिया। क्या आप लिखकर या दोबारा भेज सकते हैं?'},
  offHoursHandoff:{en:'Thanks! Our team is offline right now and will reply here {opens}. Meanwhile, I am happy to help with anything else.',
    bn:'ধন্যবাদ! আমাদের টিম এখন অফলাইনে আছে, {opens} এখানে উত্তর দেবে। এর মধ্যে আর কিছু জানতে চাইলে আমাকে বলুন।',
    banglish:'Dhonnobad! Amader team ekhon offline, {opens} ekhane reply debe. Er moddhe ar kichu jante chaile amake bolun.',
    hi:'धन्यवाद! हमारी टीम अभी ऑफ़लाइन है और {opens} यहाँ जवाब देगी। तब तक कुछ और जानना हो तो मुझसे पूछिए।'},
  photosIntro:{en:'Here are the photos 👇',bn:'ছবিগুলো দেখুন 👇',banglish:'Chobi gulo dekhun 👇',hi:'ये रहीं तस्वीरें 👇'},
};
const CHIPS={
  en:['🛍️ Products','🚚 Delivery','💳 Payment','👤 Talk to human'],
  bn:['🛍️ প্রোডাক্ট','🚚 ডেলিভারি','💳 পেমেন্ট','👤 মানুষের সাথে কথা'],
  banglish:['🛍️ Products','🚚 Delivery charge','💳 Payment','👤 Manush chai'],
  hi:['🛍️ प्रोडक्ट','🚚 डिलीवरी','💳 पेमेंट','👤 इंसान से बात']};
const chip=(title)=>({content_type:'text',title:String(title).slice(0,20),payload:'CHIP:'+String(title).slice(0,200)});
const defaultChips=(mode,cfg)=>{const k=langKey(mode);const own=cfg?String(cfg['chips_'+k]||'').split('|').map((x)=>x.trim()).filter(Boolean).slice(0,13):[];return (own.length?own:(CHIPS[k]||CHIPS.en)).map(chip);};
const CFG_TEXT_KEYS={handoffAck:'handoffAckText',fallback:'agentFallbackText',optOut:'optOutConfirmText',optIn:'optInConfirmText',transcribeFail:'transcribeFailText',unsupported:'unsupportedMediaText'};
// Business hours (Config businessHoursOn/Start/End/DaysOff, timezone). Closed → handoff text says when the team is back.
const DAY_KEYS=['sun','mon','tue','wed','thu','fri','sat'];
const DAY_NAMES={en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],bn:['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'],
  banglish:['Robibar','Sombar','Mongolbar','Budhbar','Brihospotibar','Shukrobar','Shonibar'],hi:['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार']};
function teamHours(cfg,ms){
  const c=cfg||{};if(String(c.businessHoursOn??'').toLowerCase()!=='true')return {on:false,open:true};
  const hm=(v,d)=>{const raw=String(v??'').trim();const n=Number(raw);if(raw&&Number.isFinite(n)&&n>0&&n<1)return Math.round(n*1440);
    const m=raw.match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/i);if(!m)return d;let h=Number(m[1]);const mi=Number(m[2]||0);
    if(m[3]){h=h%12+(m[3].toLowerCase()==='pm'?12:0);}return h<=24&&mi<60?(h*60+mi)%1440:d;};
  const start=hm(c.businessHoursStart,600),end=hm(c.businessHoursEnd,1320);
  const off=new Set(String(c.businessDaysOff||'').toLowerCase().split(/[|,\s]+/).map((d)=>d.slice(0,3)).filter((d)=>DAY_KEYS.includes(d)));
  let wd=0,mins=0;const t=Number(ms)||Date.now();
  try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:String(c.timezone||'Asia/Dhaka'),weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
      .formatToParts(new Date(t)).map((x)=>[x.type,x.value]));wd=DAY_KEYS.indexOf(String(p.weekday).toLowerCase().slice(0,3));mins=(Number(p.hour)%24)*60+Number(p.minute);}
  catch(e){const d=new Date(t+6*3600000);wd=d.getUTCDay();mins=d.getUTCHours()*60+d.getUTCMinutes();}
  const dayOpen=(d)=>!off.has(DAY_KEYS[((d%7)+7)%7]);const overnight=end<=start;
  const open=start===end?dayOpen(wd):overnight?((mins>=start&&dayOpen(wd))||(mins<end&&dayOpen(wd-1))):(dayOpen(wd)&&mins>=start&&mins<end);
  if(open)return {on:true,open:true};
  let add=1;for(let d=0;d<8;d++){if(!dayOpen(wd+d)||(d===0&&mins>=start))continue;add=d;break;}
  return {on:true,open:false,days:add,weekday:(wd+add)%7,time:String(Math.floor(start/60)).padStart(2,'0')+':'+String(start%60).padStart(2,'0')};
}
const teamOffline=(cfg,ms)=>{const h=teamHours(cfg,ms);return h.on&&!h.open;};
function opensText(h,k){const t=h.time;const [H,M]=t.split(':').map(Number);const en12=((H%12)||12)+':'+String(M).padStart(2,'0')+(H<12?' AM':' PM');
  if(k==='en')return h.days===0?'at '+en12+' today':h.days===1?'tomorrow at '+en12:'on '+DAY_NAMES.en[h.weekday]+' at '+en12;
  if(k==='bn')return (h.days===0?'আজ':h.days===1?'আগামীকাল':DAY_NAMES.bn[h.weekday])+' '+t+' টায়';
  if(k==='hi')return (h.days===0?'आज':h.days===1?'कल':DAY_NAMES.hi[h.weekday]+' को')+' '+t+' बजे';
  return (h.days===0?'aj':h.days===1?'kal':DAY_NAMES.banglish[h.weekday])+' '+t+' tay';}
function say(key,mode,cfg){
  if(key==='handoffAck'){const h=teamHours(cfg);if(h.on&&!h.open)return say('offHoursHandoff',mode,cfg).replace(/\{opens\}/g,opensText(h,langKey(mode)));}
  const k=langKey(mode);const exact=cfg?String(cfg['text_'+key+'_'+k]||'').trim():'';if(exact)return exact;
  const own=CFG_TEXT_KEYS[key]&&cfg?String(cfg[CFG_TEXT_KEYS[key]]||'').trim():'';
  const ownIsBangla=/[ঀ-৿]/u.test(own);
  if(own&&((k==='en'&&!ownIsBangla)||(k==='bn'&&ownIsBangla)))return own;
  return (TEXTS[key]||{})[k]||(TEXTS[key]||{}).en||'';
}
const scriptMatches=(text,mode)=>{const t=String(text||'');const hasBn=/[ঀ-৿]/u.test(t);const hasHi=/[\u0900-\u097F]/u.test(t);const k=langKey(mode);
  if(String(mode||'').toUpperCase()==='UNKNOWN')return true;return k==='bn'?hasBn:k==='hi'?hasHi:(!hasBn&&!hasHi);};
// ==== END LANGUAGE ENGINE ====
`;

// ---------------------------------------------------------------- Task 2.2 matcher
export const MATCH = String.raw`
// ==== MATCHER (v2): word-boundary, language-aware, conservative ====
const norm=(value)=>String(value||'').normalize('NFC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,' ').trim();
const hasPhrase=(q,phrase)=>{const k=norm(phrase);return Boolean(k)&&(' '+q+' ').includes(' '+k+' ');};
const isActive=(row)=>row&&(row.active===true||String(row.active).toLowerCase()==='true');
const splitList=(value)=>String(value||'').split(/[|,]/).map((x)=>x.trim()).filter(Boolean);
const rowLang=(row)=>{const l=String(row.language||'').trim().toLowerCase();return l==='bn'||l==='bangla'||l==='bengali'?'bn':l==='banglish'?'banglish':l==='en'||l==='english'?'en':l==='hi'||l==='hindi'?'hi':'';};
function pickQuick(text,rows,mode){
  const q=norm(text);if(!q)return null;
  const hits=(Array.isArray(rows)?rows:[]).filter(isActive).filter((row)=>{
    const type=String(row.match_type||'exact').toLowerCase();
    return splitList(row.trigger_phrases).some((t)=>type==='contains'?hasPhrase(q,t):q===norm(t));});
  if(!hits.length)return null;
  const want=langKey(mode);const order=want==='en'?['en']:want==='hi'?['hi']:want==='bn'?['bn','banglish']:['banglish','bn'];
  for(const lang of order){const row=hits.find((r)=>rowLang(r)===lang);if(row)return row;}
  const untagged=hits.find((r)=>!rowLang(r));
  return untagged&&scriptMatches(untagged.reply_text,mode)?untagged:null;
}
function pickFaq(text,rows,mode){
  const q=norm(text);if(!q)return null;const tokens=q.split(' ').length;const scored=[];
  for(const row of (Array.isArray(rows)?rows:[]).filter(isActive)){
    if(!String(row.answer||'').trim())continue;
    const exact=Boolean(norm(row.question))&&q===norm(row.question);
    const keys=splitList(row.keywords).filter((k)=>hasPhrase(q,k));
    const multi=keys.some((k)=>norm(k).split(' ').length>=2);
    const strong=exact||multi||keys.length>=2||(keys.length>=1&&tokens<=4);
    if(!strong)continue;
    const score=(exact?100:0)+keys.reduce((s,k)=>s+norm(k).split(' ').length,0);
    scored.push({row,score});
  }
  if(!scored.length)return null;scored.sort((a,b)=>b.score-a.score);
  if(scored.length>1&&scored[0].score===scored[1].score)return null;
  const best=scored[0].row;return scriptMatches(best.answer,mode)?best:null;
}
const isPlaceholderProduct=(p)=>/^sample\b/i.test(String(p&&p.name||'').trim())||/example\.(?:com|org|net)/i.test(String(p&&p.image_urls||''));
const realProducts=(rows)=>(Array.isArray(rows)?rows:[]).filter(isActive).filter((p)=>!isPlaceholderProduct(p));
const allImages=(p,max)=>String(p&&p.image_urls||'').split(/[|,\s]+/).map((x)=>x.trim()).filter((x)=>/^https:\/\/\S+$/i.test(x)).slice(0,max||10);
const firstImage=(p)=>allImages(p,1)[0]||'';
const PHOTO_REQUEST=/\b(?:photos?|pictures?|pics?|images?|chobi|chhobi|chobigulo|real pic)\b|ছবি|ফটো|तस्वीर|फोटो|फ़ोटो/iu;
const isListRequest=(text)=>norm(text).split(' ').filter(Boolean).length<=6&&LIST_REQUEST.test(String(text||''));
const LIST_REQUEST=/\b(?:products?|product list|catalog(?:ue)?|items|what do you (?:sell|have)|ki ki (?:ache|ase)|ki product|kon kon product)\b|প্রোডাক্ট|পণ্য/iu;
function pickProduct(text,rows,mode,cfg){
  const q=norm(text);if(!q)return null;
  const product=realProducts(rows).find((p)=>{const id=norm(p.id);const name=norm(p.name);
    if(id&&hasPhrase(q,id))return true;if(!name)return false;return name.split(' ').every((t)=>hasPhrase(q,t));});
  if(!product)return null;
  const k=langKey(mode);const price=product.price!==undefined&&String(product.price)!==''?String(product.price)+' '+String(product.currency||''):'';
  const stockRaw=product.stock;let stock='';
  if(stockRaw!==undefined&&String(stockRaw)!==''){stock=(String(stockRaw).toLowerCase()==='true'||Number(stockRaw)>0)?say('inStock',mode,cfg):say('outOfStock',mode,cfg);}
  const lead=k==='bn'?String(product.name||'')+' — দাম: '+price:k==='banglish'?String(product.name||'')+' — dam: '+price:k==='hi'?String(product.name||'')+' — कीमत: '+price:String(product.name||'')+' — '+price;
  const desc=k==='en'?String(product.description||''):'';
  return {id:String(product.id||''),product,reply:[lead.trim()+'.',desc,stock].filter(Boolean).join(' ').replace(/\s+/g,' ').trim()};
}
// ==== END MATCHER ====
`;
