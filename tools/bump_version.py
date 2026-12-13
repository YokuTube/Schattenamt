"""Raise the game version before each upload, so browsers load fresh files (GitHub Pages caches 10 minutes).
Updates SA.VERSION in js/config.js and the ?v= suffix of every local css/js file in index.html."""
import pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
cfg = root / 'js' / 'config.js'
s = cfg.read_text(encoding='utf-8')
m = re.search(r"SA\.VERSION = (\d+);", s)
ver = int(m.group(1)) + 1 if m else 1
if m:
    s = s.replace(m.group(0), f"SA.VERSION = {ver};")
else:
    s = s.replace("(function (SA) {\n", f"(function (SA) {{\n  SA.VERSION = {ver}; // raised by tools/bump_version.py\n", 1)
cfg.write_text(s, encoding='utf-8')
idx = root / 'index.html'
h = idx.read_text(encoding='utf-8')
h = re.sub(r'((?:src|href)="(?:js|css)/[^"?]+)(\?v=\d+)?"', lambda mm: f'{mm.group(1)}?v={ver}"', h)
idx.write_text(h, encoding='utf-8')
print('Version', ver)
