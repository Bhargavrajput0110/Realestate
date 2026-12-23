r"""
Renders 6 photorealistic 4K 360° panoramas of the exact Page-26 Floor 14 & 15 INVERTED PENTHOUSE (5,725 SQFT)
using Cycles OptiX RTX 3050 + 4K Sunny Park HDRI + warm interior area lights:
  - f14_1_ent_room.jpg     (14F Grand Entertainment Room + Bar + Sky Terrace view)
  - f14_2_sky_garden.jpg   (14F Double-Height Sky Terrace Garden)
  - f14_3_master1.jpg      (14F Primary Master Suite 16'x20')
  - f14_4_upper_living.jpg (15F Formal Living & Dining Hall)
  - f14_5_upper_kitchen.jpg(15F Italian Modular Kitchen)
  - f14_6_upper_parents.jpg(15F Parent's Bedroom Suite)
"""

import bpy
import math
import os
import sys
from mathutils import Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base
import build_floor14_penthouse as f14


def main():
    base.clear_scene()
    mats = f14.make_materials()
    col_l14, col_l15, col_ceil = f14.build_penthouse_architecture(mats)
    f14.populate_penthouse_furniture(mats)

    # Keep top roof visible for realistic enclosed interior 360° reflections & GI!
    for c in (col_l14, col_l15, col_ceil):
        c.hide_render = False
        c.hide_viewport = False

    # Add walnut architectural feature panel behind the 14F Entertainment Room TV wall
    base.add_box("L14_TV_WalnutPanel", -3.8, 0.94, f14.Z_L14 + f14.H_FLOOR * 0.5, 3.2, 0.04, f14.H_FLOOR - 0.12, mats["walnut"])

    # 4K Sunny Green Park HDRI + Afternoon Sun
    base.setup_world_and_lighting()

    # Dedicated warm architectural ceiling area lights (balanced for rich luxury contrast, no washout!)
    for name, loc, watts, sx, sy in [
        ("Area_F14_Ent", (-2.0, -2.0, f14.Z_L14 + f14.H_FLOOR - 0.12), 75, 3.6, 2.4),
        ("Area_F14_Bar", (1.2, -2.0, f14.Z_L14 + f14.H_FLOOR - 0.12), 55, 1.8, 2.2),
        ("Area_F14_M1", (-5.0, 3.6, f14.Z_L14 + f14.H_FLOOR - 0.12), 75, 2.2, 2.2),
        ("Area_F14_Sit", (-0.3, 3.0, f14.Z_L14 + f14.H_FLOOR - 0.12), 55, 2.0, 2.0),
        ("Area_F15_Living", (-2.2, -2.2, f14.Z_L15 + f14.H_FLOOR - 0.12), 80, 3.8, 2.4),
        ("Area_F15_Kitchen", (-1.0, 2.8, f14.Z_L15 + f14.H_FLOOR - 0.12), 75, 2.4, 2.0),
        ("Area_F15_Parents", (9.2, -2.6, f14.Z_L15 + f14.H_FLOOR - 0.12), 75, 2.0, 2.2),
    ]:
        ld = bpy.data.lights.new(name, type="AREA")
        ld.shape = "RECTANGLE"
        ld.size = sx
        ld.size_y = sy
        ld.energy = watts
        ld.color = (1.0, 0.93, 0.84)
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        bpy.context.collection.objects.link(lo)

    base.setup_cycles_optix()
    bpy.context.scene.view_settings.exposure = -0.35
    bpy.context.scene.cycles.samples = 48
    bpy.context.scene.render.resolution_x = 2560
    bpy.context.scene.render.resolution_y = 1280

    cam_data = bpy.data.cameras.new("PanoCam")
    cam_data.type = "PANO"
    cam_data.panorama_type = "EQUIRECTANGULAR"
    cam_obj = bpy.data.objects.new("PanoCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj

    rooms = [
        ("f14_1_ent_room", (-1.5, -1.6, f14.Z_L14 + 1.55)),
        ("f14_2_sky_garden", (-9.4, -3.8, f14.Z_L14 + 1.55)),
        ("f14_3_master1", (-3.8, 3.6, f14.Z_L14 + 1.55)),
        ("f14_4_upper_living", (-1.8, -1.4, f14.Z_L15 + 1.55)),
        ("f14_5_upper_kitchen", (-0.8, 1.5, f14.Z_L15 + 1.55)),
        ("f14_6_upper_parents", (8.2, -2.6, f14.Z_L15 + 1.55)),
    ]

    for rid, loc in rooms:
        cam_obj.location = loc
        cam_obj.rotation_euler = Euler((math.radians(90), 0.0, math.radians(-90)), "XYZ")
        out_path = os.path.join(base.OUT_DIR, f"{rid}.jpg")
        bpy.context.scene.render.filepath = out_path
        print(f"[F14_360] Rendering {rid} at {loc}...")
        bpy.ops.render.render(write_still=True)
        kb = os.path.getsize(out_path) // 1024 if os.path.exists(out_path) else 0
        print(f"[F14_360] DONE {rid}.jpg ({kb} KB)")


if __name__ == "__main__":
    main()

