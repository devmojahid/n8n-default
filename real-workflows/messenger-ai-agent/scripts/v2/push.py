#!/usr/bin/env python3
"""Back up the live v2 workflow, publish the local build, then prove published == build.

  python3 scripts/v2/push.py <backup-label>        # e.g. before-phase8-completion-2026-10-23

The n8n API key is read from ~/.local/share/n8n-mcp/.env (never printed). PUT re-publishes an active workflow.
"""
import json, os, sys, urllib.request

WF_ID = 'XdUtmM1YSfIRjoWW'
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BUILD = os.path.join(ROOT, 'v2.0.0-build', 'FB-MESSENGER-CUSTOMER-AUTOMATION.json')
env = dict(l.strip().split('=', 1) for l in open(os.path.expanduser('~/.local/share/n8n-mcp/.env')) if '=' in l and not l.startswith('#'))
BASE = env.get('N8N_API_URL', 'https://vibeacademy.cloud').rstrip('/').removesuffix('/api/v1')
KEY = env['N8N_API_KEY']

def call(method, path, body=None):
    req = urllib.request.Request(BASE + '/api/v1' + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'X-N8N-API-KEY': KEY, 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': 'curl/8.5.0'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read() or b'{}')

def shape(wf):
    nodes = sorted(({k: n.get(k) for k in ('name', 'type', 'typeVersion', 'parameters', 'credentials', 'disabled', 'onError', 'executeOnce', 'alwaysOutputData', 'webhookId')} for n in wf['nodes']), key=lambda n: n['name'])
    return json.dumps({'nodes': nodes, 'connections': wf['connections']}, sort_keys=True)

label = sys.argv[1] if len(sys.argv) > 1 else 'before-push'
live = call('GET', f'/workflows/{WF_ID}')
backup = os.path.join(ROOT, 'audit', 'backups', f'{WF_ID}-{label}.json')
with open(backup, 'w') as f: json.dump(live, f, indent=2)
print('backup:', os.path.relpath(backup, ROOT), '| live active:', live.get('active'), '| nodes:', len(live['nodes']))

build = json.load(open(BUILD))
settings = {**build.get('settings', {}), 'errorWorkflow': WF_ID}
call('PUT', f'/workflows/{WF_ID}', {'name': build['name'], 'nodes': build['nodes'], 'connections': build['connections'], 'settings': settings})
after = call('GET', f'/workflows/{WF_ID}')
same = shape(after) == shape(build)
print('pushed | active:', after.get('active'), '| nodes:', len(after['nodes']), '| published == build:', same, '| versionId:', after.get('versionId'))
sys.exit(0 if same and after.get('active') == live.get('active') else 1)
