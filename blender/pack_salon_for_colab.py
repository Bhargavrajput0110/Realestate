r"""
Packs the complete 5BE2HK 2-Ht. Salon scene (all 6 BlenderKit models + 2K PBR textures + HDRI + lights)
into a single self-contained .blend file at D:\Real Estate\colab\ellemento_salon_scene.blend
with ZERO GPU rendering on the local laptop! Takes ~5 seconds.
"""

import bpy
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import export_salon_3dgs_dataset as ds

OUT_BLEND = os.path.join(ds.COLAB_DIR, "ellemento_salon_scene.blend")
os.makedirs(ds.COLAB_DIR, exist_ok=True)

ds.build_salon_scene()
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND, compress=True)
mb = os.path.getsize(OUT_BLEND) / (1024 * 1024)
print(f"[PackColab] DONE! Saved {OUT_BLEND} ({mb:.2f} MB) — 0% local GPU used!")

