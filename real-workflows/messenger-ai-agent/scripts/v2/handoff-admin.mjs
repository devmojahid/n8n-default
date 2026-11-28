// Phase 5 — human handoff done properly: reliable own-echo detection (no self-pause), owner-reply pause,
// actionable operator alerts. Admin commands (#status/#off/#confirm off/#on/#pause/#resume/#handoff) come from v1.0.3.
import { node, patchCode } from '../lib/wf.mjs';

export const PAGE_INBOX_APP_ID = '263902037430900';
export const DEFAULT_APP_ID = '920700863915655'; // "Test page hear app" — override with Config messengerAppId

export function handoffAdmin(wf) {
  // ---- every bot send carries a bot tag, so its echo is recognised immediately (no table race)
  patchCode(wf, '25 · Build Send Envelope', 'const message=quick&&quick.length?{text,quick_replies:quick}:{text};',
    "const botTag='bot:'+String(j.trace_id || 'reply').slice(0,180);const message=quick&&quick.length?{text,quick_replies:quick,metadata:botTag}:{text,metadata:botTag};");
  patchCode(wf, '25 · Build Send Envelope', "payload:{template_type:'generic',elements}}}}:null;",
    "payload:{template_type:'generic',elements}},metadata:botTag}}:null;");
  for (const n of ['33 · Send Operator Alert', 'Error · Send Operator Alert']) {
    const p = node(wf, n).parameters;
    const find = 'message:{text:$json.operator_text}';
    if (!p.jsonBody.includes("metadata:'bot:operator-alert'")) {
      if (p.jsonBody.split(find).length !== 2) throw new Error(n + ': operator alert body anchor');
      p.jsonBody = p.jsonBody.replace(find, "message:{text:$json.operator_text,metadata:'bot:operator-alert'}");
    }
  }

  // ---- parser exposes who sent an echo
  patchCode(wf, '14 · Expand Messenger Events',
    "if (echo) {out.push({json:{...common,event_kind:'owner_echo',event_id:rawId,event_key:eventKey,",
    "if (echo) {out.push({json:{...common,event_kind:'owner_echo',event_id:rawId,event_key:eventKey,echo_app_id:String(msg.app_id || ''),echo_metadata:String(msg.metadata || '').slice(0,200),");
  for (const n of ['14 · Expand Messenger Events', 'Cache · Build Complete Snapshot'])
    patchCode(wf, n, '"mediaUnderstandingOn"]', '"mediaUnderstandingOn","messengerAppId"]');

  // ---- own send = bot tag OR our app id OR already-recorded mid; anything else is a human reply → pause that customer
  patchCode(wf, '61b · Decide Owner Pause', "const ownSend=key!==''&&known.has(key);",
    "const appId=String(cfg.messengerAppId||'" + DEFAULT_APP_ID + "');const echoApp=String(e.echo_app_id||'');\n" +
    "  const ownSend=(key!==''&&known.has(key))||/^bot:/.test(String(e.echo_metadata||''))||(echoApp!==''&&echoApp===appId);\n" +
    "  const humanSource=echoApp==='" + PAGE_INBOX_APP_ID + "'?'page_inbox':echoApp===''?'unknown_human':'other_app';");
  patchCode(wf, '61b · Decide Owner Pause', "outcome:ownSend?'IGNORED_OWN_ECHO':(shouldPause?'OWNER_REPLY_PAUSE':'OWNER_ECHO_NO_PAUSE')}});",
    "owner_echo_source:ownSend?'bot':humanSource,outcome:ownSend?'IGNORED_OWN_ECHO':(shouldPause?'OWNER_REPLY_PAUSE':'OWNER_ECHO_NO_PAUSE')}});");

  // ---- operator alert: everything the owner needs, including copy-ready commands
  patchCode(wf, '31 · Build Operator Alert',
    "const operatorText=['Messenger human handoff requested.','Customer name: '+String(j.name || 'customer'),\n    'Intent: '+String(j.intent || 'customer_request'),'Message: '+preview,'Trace: '+String(j.trace_id || '')].join('\\n');",
    "const cust=String(j.psid || '').trim();const mins=Number(cfg.handoffPauseMinutes||0);\n" +
    "  const operatorText=['🙋 A customer needs a human ('+String(cfg.businessName || 'Messenger')+')',\n" +
    "    'Customer: '+String(j.name || 'Messenger customer')+' · ID '+cust,\n" +
    "    'They said: '+(preview || '(no text)'),\n" +
    "    'Reason: '+String(j.action_reason || j.intent || 'customer request'),\n" +
    "    mins>0?'The bot is paused for this customer for '+mins+' min.':'The bot keeps answering this customer until you pause it.',\n" +
    "    'Reply to them from the Page inbox (Meta Business Suite) - the bot pauses automatically when you reply.',\n" +
    "    'Commands: #pause '+cust+'  |  #resume '+cust+'  |  #handoff '+cust+' resolve'].join('\\n');");
  return wf;
}
