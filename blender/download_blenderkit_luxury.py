r"""
Fast parallel downloader for free artist-sculpted Modern Luxury ArchViz .blend models
from BlenderKit API (skips >35MB files via HEAD check so it finishes in ~25s).
"""

import os
import json
import urllib.request
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

OUT_DIR = r"D:\Real Estate\ue5_export\blenderkit_luxury"
os.makedirs(OUT_DIR, exist_ok=True)
HEADERS = {"User-Agent": "BlenderKit/3.0"}
SCENE_UUID = "11111111-1111-1111-1111-111111111111"


def fetch_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode())


def get_content_length_mb(url):
    try:
        req = urllib.request.Request(url, headers=HEADERS, method="HEAD")
        with urllib.request.urlopen(req, timeout=12) as r:
            cl = r.headers.get("Content-Length")
            return int(cl) / (1024 * 1024) if cl else 10.0
    except Exception:
        return 10.0


def fetch_bk_asset(args):
    slot_name, query = args
    dest = os.path.join(OUT_DIR, f"{slot_name}.blend")
    if os.path.exists(dest) and os.path.getsize(dest) > 50000:
        print(f"  [CACHED] {slot_name}.blend ({os.path.getsize(dest)/(1024*1024):.1f} MB)")
        return True

    q = urllib.parse.quote(f"{query} asset_type:model is_free:true order:_score")
    url = f"https://www.blenderkit.com/api/v1/search/?query={q}&page_size=10"
    try:
        data = fetch_json(url)
        for item in data.get("results", []):
            files = item.get("files", [])
            blend_f = next((f for f in files if f.get("fileType") == "blend"), None)
            if not blend_f or not blend_f.get("downloadUrl"):
                continue
            meta = fetch_json(f"{blend_f['downloadUrl']}?scene_uuid={SCENE_UUID}")
            fp = meta.get("filePath")
            if not fp:
                continue
            mb = get_content_length_mb(fp)
            if mb > 35.0:
                continue
            tmp = dest + ".part"
            req = urllib.request.Request(fp, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=45) as r, open(tmp, "wb") as f:
                f.write(r.read())
            if os.path.exists(dest):
                os.remove(dest)
            os.rename(tmp, dest)
            print(f"  [OK] {slot_name}.blend <- '{item.get('name')}' ({mb:.1f} MB)")
            return True
    except Exception as e:
        print(f"  [ERR] {slot_name}: {e}")
    return False


ASSETS = [
    ("sofa_modern", "modern luxury sofa"),
    ("armchair_modern", "modern lounge armchair"),
    ("coffee_table", "modern marble coffee table"),
    ("dining_table", "modern wooden dining table"),
    ("king_bed", "modern double bed"),
    ("nightstand", "modern bedside table"),
    ("table_lamp", "modern table lamp"),
    ("chandelier", "modern chandelier pendant light"),
    ("console_table", "modern console table"),
    ("floor_mirror", "modern standing mirror"),
    ("indoor_plant", "potted indoor plant"),
    ("curtains", "window curtains"),
    ("tv_unit", "modern tv stand"),
    ("kitchen_island", "modern kitchen island"),
]

if __name__ == "__main__":
    bad = os.path.join(OUT_DIR, "dining_chair.blend")
    if os.path.exists(bad) and os.path.getsize(bad) < 1000:
        os.remove(bad)
    print("=== Parallel Downloading Real Modern Luxury .blend Assets ===")
    with ThreadPoolExecutor(max_workers=4) as ex:
        list(ex.map(fetch_bk_asset, ASSETS))
    print("DONE!")
