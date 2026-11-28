#!/usr/bin/env python3
"""v1.0.2 pass 3 — B10 typing order, B11 owner-reply pause, B21 agent-failure alarm."""
import json, copy
wf=json.load(open("/tmp/v102-cur.json")); N={n["name"]:n for n in wf["nodes"]}
C=wf["connections"]; applied=[]
def sub(node,old,new,tag):
    js=N[node]["parameters"]["jsCode"]; assert old in js, f"{tag}: anchor missing in {node}"
    N[node]["parameters"]["jsCode"]=js.replace(old,new,1); applied.append(tag)
def mk(nid,name,src,pos,**over):
    n=copy.deepcopy(N[src]); n["id"]=nid; n["name"]=name; n["position"]=pos
    n["parameters"]=copy.deepcopy(N[src]["parameters"]); n.update(over); wf["nodes"].append(n); return n

# ================= B10: make the typing indicator actually visible =================
# was: 92 -> 44(delay) -> 46 -> 47 -> 48 -> 49 -> 94a -> 94(off) -> 94b -> 50
# now: 92 -> 46 -> 47 -> 48 -> 49 -> 94a -> 44(delay, typing showing) -> 94(off) -> 94b -> 50
C["92 · Final Messenger Send?"]["main"][0]=[{"node":"46 · Mark Read?","type":"main","index":0}]
C["94a · Restore Messenger Typing Context"]["main"][0]=[{"node":"44 · Human Delay","type":"main","index":0}]
C["44 · Human Delay"]["main"][0]=[{"node":"94 · Messenger Typing Off","type":"main","index":0}]
applied.append("B10 delay moved inside typing_on..typing_off")

# length-proportional delay, clamped to the configured min/max (research: ~50ms/char)
sub("25 · Build Send Envelope",
    "const delay=min+Math.floor(Math.random()*(bounded-min+1));",
    "const typed=Math.round(text.length*0.05);"
    "const delay=Math.max(min,Math.min(bounded,typed||min))+Math.floor(Math.random()*2);",
    "B10 delay proportional to reply length")

# ================= B11: pause the bot when a human replies from Page Inbox =================
mk("61a00000-0000-4000-8000-0000000061a0","61a · Check Own Send","95 · Read Messenger Provider Context",
   [N["61 · Ignore Owner Echo"]["position"][0]+224, N["61 · Ignore Owner Echo"]["position"][1]],
   alwaysOutputData=True, onError="continueRegularOutput")
N2={n["name"]:n for n in wf["nodes"]}
N2["61a · Check Own Send"]["parameters"]["filters"]={"conditions":[
    {"keyName":"provider_message_id","keyValue":"={{ $json.provider_message_id || $json.event_key }}"}]}

owner_js = r'''
// B11 / requirement F3.2: a human replied from Page Inbox -> pause the bot for THAT customer only.
// An echo whose mid we already recorded in wa_provider_context_p4 is our OWN send - ignore it.
const echoes=$('61 · Ignore Owner Echo').all().map((i)=>i.json||{});
const known=new Set($input.all().map((i)=>String((i.json||{}).provider_message_id||'')).filter(Boolean));
const out=[];
for(const e of echoes){
  const cfg=e.cfg||{};
  const key=String(e.provider_message_id||e.event_key||'');
  const ownSend=key!==''&&known.has(key);
  const minutes=Number(cfg.ownerPauseMinutes||0);
  const enabled=String(cfg.pauseOnOwnerReply??'').toLowerCase()==='true'||cfg.pauseOnOwnerReply===true;
  const shouldPause=!ownSend&&enabled&&minutes>0;
  out.push({json:{...e,
    owner_echo_own_send:ownSend,
    owner_pause_applied:shouldPause,
    owner_pause_minutes:minutes,
    owner_pause_until:shouldPause?new Date(Date.now()+minutes*60000).toISOString():'',
    outcome:ownSend?'IGNORED_OWN_ECHO':(shouldPause?'OWNER_REPLY_PAUSE':'OWNER_ECHO_NO_PAUSE')}});
}
return out;
'''
mk("61b00000-0000-4000-8000-0000000061b0","61b · Decide Owner Pause","61 · Ignore Owner Echo",
   [N["61 · Ignore Owner Echo"]["position"][0]+448, N["61 · Ignore Owner Echo"]["position"][1]])
N2={n["name"]:n for n in wf["nodes"]}
N2["61b · Decide Owner Pause"]["parameters"]={"mode":"runOnceForAllItems","jsCode":owner_js}

mk("61c00000-0000-4000-8000-0000000061c0","61c · Pause For Owner Reply","55 · Touch Customer State",
   [N["61 · Ignore Owner Echo"]["position"][0]+672, N["61 · Ignore Owner Echo"]["position"][1]])
N2={n["name"]:n for n in wf["nodes"]}
p61c=N2["61c · Pause For Owner Reply"]["parameters"]
p61c["filters"]={"conditions":[{"keyName":"wa_id","keyValue":"={{ $json.customer_key || $json.wa_id }}"}]}
p61c["columns"]["value"]={
    "wa_id":"={{ $json.customer_key || $json.wa_id }}",
    "paused_until":"={{ $json.owner_pause_until }}",
    "pause_reason":"={{ $json.owner_pause_applied ? 'manual_reply' : '' }}"}

ifn=copy.deepcopy(N["43 · AI Needs Human?"])
ifn.update({"id":"61d00000-0000-4000-8000-0000000061d0","name":"61d · Owner Pause Needed?",
            "position":[N["61 · Ignore Owner Echo"]["position"][0]+560,
                        N["61 · Ignore Owner Echo"]["position"][1]]})
ifn["parameters"]={"conditions":{"options":{"caseSensitive":True,"typeValidation":"loose","version":2},
    "combinator":"and","conditions":[{"id":"pause","leftValue":"={{ $json.owner_pause_applied }}",
    "rightValue":"","operator":{"type":"boolean","operation":"true","singleValue":True}}]},"options":{}}
wf["nodes"].append(ifn)

C["61 · Ignore Owner Echo"]={"main":[[{"node":"61a · Check Own Send","type":"main","index":0}]]}
C["61a · Check Own Send"]={"main":[[{"node":"61b · Decide Owner Pause","type":"main","index":0}]]}
C["61b · Decide Owner Pause"]={"main":[[{"node":"61d · Owner Pause Needed?","type":"main","index":0}]]}
C["61d · Owner Pause Needed?"]={"main":[[{"node":"61c · Pause For Owner Reply","type":"main","index":0}],[]]}
applied.append("B11 owner-reply pause: 61 -> 61a -> 61b -> 61d -> 61c")

# ================= B21: an agent fallback in production is a P1 alarm (lesson L4) =================
sub("42 · Normalize AI",
    "out.push({json:{...source,...result,action:needs?'handoff':'ai',",
    "out.push({json:{...source,...result,agent_failed:modelError,action:needs?'handoff':'ai',",
    "B21 node42 emits agent_failed")
ifa=copy.deepcopy(N["43 · AI Needs Human?"])
ifa.update({"id":"42a00000-0000-4000-8000-0000000042a0","name":"42a · Agent Failed?",
            "position":[N["42 · Normalize AI"]["position"][0],N["42 · Normalize AI"]["position"][1]+190]})
ifa["parameters"]={"conditions":{"options":{"caseSensitive":True,"typeValidation":"loose","version":2},
    "combinator":"and","conditions":[{"id":"failed","leftValue":"={{ $json.agent_failed }}",
    "rightValue":"","operator":{"type":"boolean","operation":"true","singleValue":True}}]},"options":{}}
wf["nodes"].append(ifa)
mk("42b00000-0000-4000-8000-0000000042b0","42b · Log Agent Failure","62 · Log Unsupported Event",
   [N["42 · Normalize AI"]["position"][0]+224,N["42 · Normalize AI"]["position"][1]+190])
N2={n["name"]:n for n in wf["nodes"]}
N2["42b · Log Agent Failure"]["parameters"]["columns"]["value"]={
    "workflow_name":wf["name"],"node":"37 · Messenger AI Agent",
    "error_message":"={{ 'AGENT_FALLBACK_SERVED: ' + ($json.action_reason || 'AI_MODEL_FAILED') }}",
    "execution_id":"={{ $execution.id }}","execution_url":"={{ $execution.url }}","ts":"={{ $now.toISO() }}"}
C["42 · Normalize AI"]["main"][0].append({"node":"42a · Agent Failed?","type":"main","index":0})
C["42a · Agent Failed?"]={"main":[[{"node":"42b · Log Agent Failure","type":"main","index":0}],[]]}
applied.append("B21 agent-failure alarm: 42 -> 42a -> 42b (parallel, non-blocking)")

json.dump(wf,open("build/v1.0.2-pass3.json","w",encoding="utf-8"),ensure_ascii=False,indent=2)
print("nodes:",len(wf["nodes"]),"| connection sources:",len(wf["connections"]))
for a in applied: print("  ✓",a)
