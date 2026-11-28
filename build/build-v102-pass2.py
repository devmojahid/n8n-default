#!/usr/bin/env python3
"""v1.0.2 pass 2 — B8 send caps (+daily reset bug), B15 policy enforcement.
Reads the LIVE v1.0.2 and writes build/v1.0.2-pass2.json"""
import json, copy
S="/tmp/claude-1000/-home-mojahid-dev-n8n/db146462-3a69-4846-8d96-b7748e82ffbd/scratchpad"
wf=json.load(open(f"{S}/live-v102.json"))
N={n["name"]:n for n in wf["nodes"]}
applied=[]
def sub(node,old,new,tag):
    js=N[node]["parameters"]["jsCode"]; assert old in js, f"{tag}: anchor missing in {node}"
    N[node]["parameters"]["jsCode"]=js.replace(old,new,1); applied.append(tag)

# ---------- B8a: carry count_date so the daily counter can actually reset ----------
sub("22 · Route Customer Action",
    "customer_key:customerKey,msg_count_today:Number(state.msg_count_today || 0),state_read_ok:true,",
    "customer_key:customerKey,msg_count_today:Number(state.msg_count_today || 0),"
    "count_date_prev:String(state.count_date || ''),state_read_ok:true,",
    "B8a node22 carries count_date_prev")

# ---------- B8b: 55 must RESET the counter on a new day, not increment forever ----------
v55=N["55 · Touch Customer State"]["parameters"]["columns"]["value"]
assert v55["msg_count_today"]=="={{ Number($json.msg_count_today || 0) + 1 }}"
v55["msg_count_today"]=("={{ String($json.count_date_prev || '') === $now.toFormat('yyyy-MM-dd') "
                        "? Number($json.msg_count_today || 0) + 1 : 1 }}")
applied.append("B8b node55 daily counter resets across days")

# ---------- B8c: read the global counter row ----------
n90=N["90 · Read Final Messenger State"]
n90b=copy.deepcopy(n90)
n90b.update({"id":"90b00000-0000-4000-8000-0000000090b0","name":"90b · Read Global Send Count",
             "position":[n90["position"][0],n90["position"][1]+190],
             "alwaysOutputData":True,"onError":"continueRegularOutput"})
n90b["parameters"]=copy.deepcopy(n90["parameters"])
n90b["parameters"]["filters"]={"conditions":[{"keyName":"wa_id","keyValue":"__global__"}]}
wf["nodes"].append(n90b)
wf["connections"]["90 · Read Final Messenger State"]["main"][0]=[
    {"node":"90b · Read Global Send Count","type":"main","index":0}]
wf["connections"]["90b · Read Global Send Count"]={"main":[[
    {"node":"91 · Decide Final Messenger Ownership","type":"main","index":0}]]}
applied.append("B8c node90b global counter read, wired 90->90b->91")

# ---------- B8d: enforce both caps in the final ownership veto ----------
sub("91 · Decide Final Messenger Ownership",
    "const rows=$input.all().map((item)=>item.json || {});const byCustomer=new Map();",
    "const rows=$('90 · Read Final Messenger State').all().map((item)=>item.json || {});const byCustomer=new Map();\n"
    "const today=new Date().toISOString().slice(0,10);\n"
    "const globalRow=$input.all().map((i)=>i.json||{}).find((r)=>String(r.wa_id||'')==='__global__') || {};\n"
    "const globalUsed=String(globalRow.count_date||'')===today?Number(globalRow.msg_count_today||0):0;",
    "B8d node91 reads customer + global counters")
sub("91 · Decide Final Messenger Ownership",
    "const blocked=!control&&(state.opt_out===true||state.ai_enabled===false||pauseActive||source.handoff_active===true);\n"
    "  const veto=source.send_allowed!==true || blocked;",
    "const blocked=!control&&(state.opt_out===true||state.ai_enabled===false||pauseActive||source.handoff_active===true);\n"
    "  // B8: anti-ban send caps. Control/policy replies (opt-out ack, admin, handoff ack) are exempt.\n"
    "  const cfg=source.cfg||{};\n"
    "  const perCustomerCap=Number(cfg.maxMsgsPerCustomerPerDay||0);\n"
    "  const globalCap=Number(cfg.globalDailySendCap||0);\n"
    "  const usedToday=String(state.count_date||'')===today?Number(state.msg_count_today||0):0;\n"
    "  const customerCapped=!control&&perCustomerCap>0&&usedToday>=perCustomerCap;\n"
    "  const globalCapped=!control&&globalCap>0&&globalUsed>=globalCap;\n"
    "  const veto=source.send_allowed!==true || blocked || customerCapped || globalCapped;",
    "B8d node91 cap veto")
sub("91 · Decide Final Messenger Ownership",
    "final_veto_reason:source.send_allowed!==true?String(source.no_send_reason || 'ENVELOPE_NOT_SENDABLE'):blocked?'FINAL_STATE_OR_OWNER_VETO':'',",
    "final_veto_reason:source.send_allowed!==true?String(source.no_send_reason || 'ENVELOPE_NOT_SENDABLE')"
    ":blocked?'FINAL_STATE_OR_OWNER_VETO'"
    ":customerCapped?'CUSTOMER_DAILY_SEND_CAP'"
    ":globalCapped?'GLOBAL_DAILY_SEND_CAP':'',"
    "customer_sends_today:usedToday,global_sends_today:globalUsed,",
    "B8d node91 cap veto reasons")

# ---------- B8e: increment the global counter after an accepted send ----------
n55=N["55 · Touch Customer State"]
n55b=copy.deepcopy(n55)
n55b.update({"id":"55b00000-0000-4000-8000-0000000055b0","name":"55b · Update Global Send Count",
             "position":[n55["position"][0],n55["position"][1]+190]})
n55b["parameters"]=copy.deepcopy(n55["parameters"])
n55b["parameters"]["filters"]={"conditions":[{"keyName":"wa_id","keyValue":"__global__"}]}
n55b["parameters"]["columns"]["value"]={
  "wa_id":"__global__",
  "msg_count_today":"={{ String($json.global_count_date || '') === $now.toFormat('yyyy-MM-dd') ? Number($json.global_sends_today || 0) + 1 : 1 }}",
  "count_date":"={{ $now.toFormat('yyyy-MM-dd') }}",
  "last_inbound_at":"={{ $now.toISO() }}"}
wf["nodes"].append(n55b)
wf["connections"]["53 · Provider Accepted?"]["main"][0].append(
    {"node":"55b · Update Global Send Count","type":"main","index":0})
applied.append("B8e node55b global counter increment on accepted send")

# ---------- B15: surface Meta's pre-block warning instead of discarding it ----------
sub("14 · Expand Messenger Events",
    "    const msg=event && event.message && typeof event.message==='object'?event.message:{};",
    "    const pol=event && event['policy-enforcement'] && typeof event['policy-enforcement']==='object'\n"
    "      ? event['policy-enforcement'] : null;\n"
    "    if (pol) { out.push({json:{channel:'messenger',event_kind:'config_error',\n"
    "      error_code:'MESSAGING_POLICY_ENFORCEMENT',\n"
    "      unsupported_reason:'POLICY_'+safe(pol.action,40).toUpperCase()+': '+safe(pol.reason,200),\n"
    "      page_id:entryPage,trace_id:trace(),config_version:cfg.config_version}}); continue; }\n"
    "    const msg=event && event.message && typeof event.message==='object'?event.message:{};",
    "B15 messaging_policy_enforcement surfaced")

json.dump(wf,open("build/v1.0.2-pass2.json","w",encoding="utf-8"),ensure_ascii=False,indent=2)
print("nodes:",len(wf["nodes"]),"| connection sources:",len(wf["connections"]))
print("\nmutations (%d):"%len(applied))
for a in applied: print("  ✓",a)
