"""Give the demo's CSS and JS a new version in both pages, so browsers fetch the new files at once.

    python3 tools/audit_version.py          # version = today's date and time, e.g. 202612081245

Run it after every change to assets/audit/, assets/css/audit-site.css or assets/js/audit-sky.js.
"""
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = [ROOT / "it/dove-serve-ai/index.html", ROOT / "en/where-ai-helps/index.html"]
ASSET = re.compile(r'((?:href|src)="/assets/(?:audit/[\w.-]+|css/audit-site\.css|js/audit-sky\.js))(?:\?v=\w+)?"')

version = sys.argv[1] if len(sys.argv) > 1 else datetime.now().strftime("%Y%m%d%H%M")
for page in PAGES:
    text, n = ASSET.subn(lambda m: f'{m.group(1)}?v={version}"', page.read_text(encoding="utf-8"))
    page.write_text(text, encoding="utf-8")
    print(f"{page.relative_to(ROOT)}: {n} files at v={version}")
