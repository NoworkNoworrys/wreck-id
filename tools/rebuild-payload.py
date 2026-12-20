#!/usr/bin/env python3
"""Merge data/photos.json into data/dashboard.json and re-inject the payload
into dashboard/index.html.

Run after editing either file:
    python3 tools/rebuild-payload.py

The page keeps its data inline in <script id="payload">, so the HTML must be
rewritten for any data change to show up.
"""
import io, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DASH = os.path.join(ROOT, "data", "dashboard.json")
PHOTOS = os.path.join(ROOT, "data", "photos.json")
HTML = os.path.join(ROOT, "dashboard", "index.html")

d = json.load(open(DASH))
ph = json.load(open(PHOTOS))["by_wreck_id"]

missing = []
attached = 0
for w in d["wrecks"]:
    shots = ph.get(str(w["id"]))
    if not shots:
        w.pop("photos", None)
        continue
    for s in shots:
        p = os.path.join(ROOT, "dashboard", s["file"])
        if not os.path.exists(p):
            missing.append(s["file"])
    w["photos"] = shots
    attached += len(shots)

unused = set(ph) - {str(w["id"]) for w in d["wrecks"]}
if unused:
    sys.exit("photos.json references wreck ids not in dashboard.json: %s" % sorted(unused))
if missing:
    sys.exit("image files missing from dashboard/: %s" % missing)

d["stats"]["photos"] = attached
d["stats"]["photo_wrecks"] = sum(1 for w in d["wrecks"] if w.get("photos"))
json.dump(d, open(DASH, "w"), ensure_ascii=False)

payload = json.dumps(d, ensure_ascii=False, separators=(",", ":"))
s = io.open(HTML, encoding="utf-8").read()
pat = re.compile(r'(<script id="payload" type="application/json">).*?(</script>)', re.S)
if not pat.search(s):
    sys.exit("payload script tag not found in %s" % HTML)
# only "</" needs neutralising inside a JSON script block; "\\/" is a legal JSON escape for "/".
s = pat.sub(lambda m: m.group(1) + payload.replace("</", "<\\/") + m.group(2), s, count=1)
io.open(HTML, "w", encoding="utf-8").write(s)

print("payload rebuilt: %d wrecks, %d photographs on %d wrecks"
      % (len(d["wrecks"]), attached, d["stats"]["photo_wrecks"]))
