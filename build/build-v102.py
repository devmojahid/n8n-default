#!/usr/bin/env python3
"""Build FB Messenger v1.0.2 from the LIVE v1.0.1 readback.
NEVER build from the repo export (see M2-P0-06). Idempotent: re-runnable."""
import json, copy, sys

SRC = "/tmp/claude-1000/-home-mojahid-dev-n8n/db146462-3a69-4846-8d96-b7748e82ffbd/scratchpad/live-Y2PjUf1n7qsvk8VW.json"
DST = "build/v1.0.2.json"
NAME = "FB Messenger · Customer Automation Control Plane — v1.0.2 (CANDIDATE)"

wf = json.load(open(SRC))
N = {n["name"]: n for n in wf["nodes"]}
applied = []

def sub(node, old, new, tag):
    js = N[node]["parameters"]["jsCode"]
    assert old in js, f"{tag}: anchor not found in {node}"
    N[node]["parameters"]["jsCode"] = js.replace(old, new, 1)
    applied.append(tag)

# ---------- B6: explicit webhook branch index (POST = output 1) ----------
sub("14 · Expand Messenger Events",
    "const allHooks = $('01 · Messenger Webhook').all();",
    "const allHooks = $('01 · Messenger Webhook').all(1);",
    "B6 node14 .all(1)")

# ---------- B24: classify entry[].standby[] instead of dropping it ----------
sub("14 · Expand Messenger Events",
    "const out=[]; let sequence=0;\nfor (const entry of body.entry) {",
    "const out=[]; let sequence=0;\n"
    "for (const entry of body.entry) {\n"
    "  // B24: another app (e.g. Page Inbox) owns this thread - log and stay silent.\n"
    "  for (const sb of Array.isArray(entry.standby)?entry.standby:[]) {\n"
    "    const sbPage=safe(entry && entry.id,160);\n"
    "    const sbPsid=safe(sb && sb.sender && sb.sender.id,160);\n"
    "    out.push({json:{channel:'messenger',event_kind:'unsupported',\n"
    "      unsupported_reason:'STANDBY_THREAD_NOT_OWNED',page_id:sbPage,psid:sbPsid,\n"
    "      event_key:keyFor(sbPage||'unknown',safe(sb&&sb.message&&sb.message.mid,512)||('standby-'+(sb&&sb.timestamp||'unknown'))),\n"
    "      trace_id:trace(),config_version:cfg.config_version}});\n"
    "  }",
    "B24 standby")

# ---------- B3/B4: kill the permanent-mute trap ----------
n29 = N["29 · Persist Handoff State"]["parameters"]["columns"]["value"]
assert n29.get("ai_enabled") is False and n29.get("paused_until") == "", "B3: node 29 shape changed"
del n29["ai_enabled"]                       # never clobber the customer's AI flag
gate = ("(Number(($json.cfg||{}).handoffPauseMinutes||0)>0 "
        "&& String($json.operator_psid||'').trim()!=='')")
n29["paused_until"] = "={{ %s ? $now.plus({minutes: Number($json.cfg.handoffPauseMinutes)}).toISO() : '' }}" % gate
n29["pause_reason"] = "={{ %s ? 'handoff' : '' }}" % gate
applied.append("B3 node29 time-bounded pause, ai_enabled untouched")

sub("91 · Decide Final Messenger Ownership",
    "const pauseActive=until>Date.now() || ['admin','manual_reply','handoff','handoff_pending'].includes(String(state.pause_reason || '').toLowerCase());",
    "const pauseActive=until>Date.now();",
    "B4 node91 pause is time-driven only")

# ---------- B5: pair results against the node that actually fed the HTTP call ----------
sub("52 · Classify Provider Result",
    "const bases=$('25 · Build Send Envelope').all().map((item)=>item.json || {});",
    "const bases=$('94b · Restore Messenger Send Context').all().map((item)=>item.json || {});",
    "B5 node52 pair vs 94b")
sub("34 · Classify Operator Result",
    "const bases = $('31 · Build Operator Alert').all().map((item) => item.json || {});",
    "const bases = $('32 · Operator Route Allowed?').all(0).map((item) => item.json || {});",
    "B5 node34 pair vs 32.all(0)")

# ---------- B9: retries on the two business-critical sends only ----------
for nm in ["50 · Send Messenger Reply", "33 · Send Operator Alert"]:
    N[nm].update({"retryOnFail": True, "maxTries": 3, "waitBetweenTries": 2000})
    applied.append(f"B9 retries on {nm}")

# ---------- B14: populate columns.schema on 56 (58 already correct live) ----------
def schema_for(node):
    return [{"id": k, "displayName": k, "type": "string", "required": False,
             "display": True, "defaultMatch": False, "canBeUsedToMatch": True}
            for k in N[node]["parameters"]["columns"]["value"].keys()]
assert not (N["56 · Log Conversation"]["parameters"]["columns"].get("schema") or [])
N["56 · Log Conversation"]["parameters"]["columns"]["schema"] = schema_for("56 · Log Conversation")
applied.append("B14 node56 schema (%d cols)" % len(N["56 · Log Conversation"]["parameters"]["columns"]["schema"]))

# ---------- B19: AI Agent fallback model ----------
N["37 · Messenger AI Agent"]["parameters"]["needsFallback"] = True
brain = N["38 · Brain Model"]
fb = copy.deepcopy(brain)
fb.update({"id": "fb00b1a5-0000-4000-8000-0000000038b0", "name": "38b · Fallback Model",
           "position": [brain["position"][0] - 240, brain["position"][1] + 170]})
fb["parameters"] = copy.deepcopy(brain["parameters"])
fb["parameters"]["model"] = {"__rl": True, "mode": "id",
                             "value": "={{ $json.utility_model || 'gpt-5.4-nano' }}"}
wf["nodes"].append(fb)
wf["connections"]["38b · Fallback Model"] = {"ai_languageModel": [[
    {"node": "37 · Messenger AI Agent", "type": "ai_languageModel", "index": 1}]]}
applied.append("B19 fallback model wired at ai_languageModel index 1")

# ---------- B12: stop discarding uncorrelated provider status ----------
log62 = N["62 · Log Unsupported Event"]
n97b = copy.deepcopy(log62)
n97b.update({"id": "97b00000-0000-4000-8000-000000097b00", "name": "97b · Log Unmatched Status",
             "position": [N["98 · Persist Messenger Status Context"]["position"][0],
                          N["98 · Persist Messenger Status Context"]["position"][1] + 190]})
n97b["parameters"] = copy.deepcopy(log62["parameters"])
n97b["parameters"]["columns"]["value"] = {
    "workflow_name": NAME, "node": "96 · Reconcile Messenger Status",
    "error_message": "={{ $json.status_correlation_reason || 'UNMATCHED_PROVIDER_STATUS' }}",
    "execution_id": "={{ $execution.id }}", "execution_url": "={{ $execution.url }}",
    "ts": "={{ $now.toISO() }}"}
wf["nodes"].append(n97b)
c97 = wf["connections"]["97 · Messenger Status Correlated?"]["main"]
while len(c97) < 2:
    c97.append([])
c97[1] = [{"node": "97b · Log Unmatched Status", "type": "main", "index": 0}]
applied.append("B12 wired 97 false branch -> 97b")

# ---------- B13: never strand a lease ----------
wf["connections"].setdefault("81 · Log Messenger Lease Busy", {"main": [[]]})
wf["connections"]["81 · Log Messenger Lease Busy"]["main"][0] = [
    {"node": "82 · Release Messenger Lease", "type": "main", "index": 0}]
applied.append("B13 81 -> 82 lease release")

# ---------- identity / hygiene ----------
wf["name"] = NAME
wf["active"] = False
for k in ("id", "shared", "triggerCount", "versionCounter", "activeVersionId",
          "sourceWorkflowId", "versionId", "createdAt", "updatedAt", "meta",
          "pinData", "staticData", "isArchived", "tags", "nodeGroups"):
    wf.pop(k, None)
wf["nodes"] = [n for n in wf["nodes"]]
for n in wf["nodes"]:
    if n["type"] == "n8n-nodes-base.webhook":
        n["parameters"]["path"] = "fb-messenger-v2"       # N9: one webhook per path+method
        n.pop("webhookId", None)
        applied.append("path -> fb-messenger-v2 (v1.0.1 still holds fb-messenger-v1)")
# node 62 still names the old workflow in its log rows
N["62 · Log Unsupported Event"]["parameters"]["columns"]["value"]["workflow_name"] = NAME
for nm, nd in N.items():
    cols = (nd.get("parameters") or {}).get("columns") or {}
    v = cols.get("value") or {}
    if isinstance(v, dict) and v.get("workflow_name", "").startswith("FB Messenger"):
        v["workflow_name"] = NAME

json.dump(wf, open(DST, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("wrote", DST, "| nodes:", len(wf["nodes"]), "| connection sources:", len(wf["connections"]))
print("\nmutations applied (%d):" % len(applied))
for a in applied:
    print("  ✓", a)
