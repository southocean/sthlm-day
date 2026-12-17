"""Turn full-size generated art into the site's comic panels.
   python tools/panels.py SRC_DIR name[=newname] ...   ->  art/s-<newname>.webp, 1200 px wide"""
import os, sys
from PIL import Image
src, out = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'art')
for a in sys.argv[2:]:
    n, _, new = a.partition('=')
    im = Image.open(os.path.join(src, n + '.png')).convert('RGB'); im.thumbnail((1200, 1200), Image.LANCZOS)
    f = os.path.join(out, f's-{new or n}.webp'); im.save(f, 'WEBP', quality=80, method=6)
    print(os.path.basename(f), os.path.getsize(f) // 1024, 'KB')
