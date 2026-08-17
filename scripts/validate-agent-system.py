#!/usr/bin/env python3
from pathlib import Path
import re, sys

root = Path(__file__).resolve().parents[1]
errors = []

for p in (root / ".agents/skills").glob("*/SKILL.md"):
    text = p.read_text()
    m_name = re.search(r"^name:\s*([a-z0-9-]+)\s*$", text, re.M)
    m_desc = re.search(r"^description:\s*(.+)$", text, re.M)
    if not m_name:
        errors.append(f"{p}: missing/invalid name")
        continue
    if m_name.group(1) != p.parent.name:
        errors.append(f"{p}: name != directory")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", m_name.group(1)):
        errors.append(f"{p}: invalid skill name")
    if not m_desc or not (1 <= len(m_desc.group(1).strip()) <= 1024):
        errors.append(f"{p}: invalid description")

for p in (root / ".opencode/agents").glob("*.md"):
    text = p.read_text()
    if not text.startswith("---"):
        errors.append(f"{p}: missing YAML frontmatter")
    if "description:" not in text:
        errors.append(f"{p}: missing description")
    if "mode:" not in text:
        errors.append(f"{p}: missing mode")

cfg = (root / "opencode.proposed.jsonc").read_text()
for marker in ("ctx7sk-", "Bearer ey", "sk-"):
    if marker in cfg:
        errors.append(f"config contains possible hard-coded secret marker: {marker}")

if errors:
    print("FAIL")
    for e in errors:
        print("-", e)
    sys.exit(1)

print("PASS")
print("agents:", len(list((root / ".opencode/agents").glob("*.md"))))
print("skills:", len(list((root / ".agents/skills").glob("*/SKILL.md"))))
