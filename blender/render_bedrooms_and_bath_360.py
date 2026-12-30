r"""
Renders the 5 sorted, clean, luxury 4B2HK rooms on RTX 3050 Cycles OptiX:
  - 05_master.jpg      (Headboard flush against solid North wall, facing lake balcony!)
  - 06_parents.jpg     (Headboard flush against solid West wall, clean open view!)
  - 07_guest.jpg       (Headboard flush against solid South wall, facing North window!)
  - 08_kids.jpg        (Headboard flush against solid South wall, armchair & plant!)
  - 09_master_bath.jpg (Modern Bathroom Vanity + Sink, Backlit Mirror, Wall-Hung WC, Glass Shower!)
Saves directly into D:\Real Estate\public\ue5-panos\
"""

import bpy
import math
import os
import sys
from mathutils import Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base


def main():
    base.clear_scene()
    base.build_cad_architecture()

    # Add extra oak floors for Guest & Kid's bedrooms + recessed ceiling coves + backlit bathroom mirror
    m_oak = bpy.data.materials.get("M_NaturalOak")
    m_cove = bpy.data.materials.get("M_CoveLED")
    m_mirror = bpy.data.materials.get("M_FullMirror")
    m_glass = bpy.data.materials.get("M_ArchGlass")
    m_bronze = bpy.data.materials.get("M_BronzeFrame")

    if m_oak:
        base.add_box("Floor_Oak_Guest", 3.1, -2.8, 0.004, 3.6, 4.2, 0.008, m_oak, uv_scale=0.65)
        base.add_box("Floor_Oak_Kids", 9.2, -1.8, 0.004, 4.4, 3.8, 0.008, m_oak, uv_scale=0.65)
    if m_cove:
        for lbl, rx, ry, rw, rd in [
            ("GuestCove", 3.1, -2.8, 2.8, 3.0),
            ("KidsCove", 9.2, -1.8, 3.2, 2.8),
            ("BathCove", 5.8, 3.1, 1.5, 2.4),
        ]:
            H = 3.10
            base.add_box(f"{lbl}_N", rx, ry - rd / 2, H - 0.06, rw, 0.04, 0.02, m_cove)
            base.add_box(f"{lbl}_S", rx, ry + rd / 2, H - 0.06, rw, 0.04, 0.02, m_cove)
            base.add_box(f"{lbl}_E", rx + rw / 2, ry, H - 0.06, 0.04, rd, 0.02, m_cove)
            base.add_box(f"{lbl}_W", rx - rw / 2, ry, H - 0.06, 0.04, rd, 0.02, m_cove)

    # Master Bath: Backlit vanity mirror + frameless glass shower partition
    if m_mirror and m_cove and m_glass and m_bronze:
        base.add_box("Bath_MirrorBackLED", 6.52, 3.40, 1.55, 0.03, 1.24, 1.04, m_cove)
        base.add_box("Bath_Mirror", 6.49, 3.40, 1.55, 0.02, 1.18, 0.98, m_mirror)
        base.add_box("Bath_ShowerGlass", 5.75, 3.95, 1.15, 1.55, 0.025, 2.30, m_glass)
        base.add_box("Bath_ShowerFrame", 5.75, 3.95, 2.31, 1.58, 0.04, 0.03, m_bronze)

    # Load real artist-sculpted modern models
    tpls = {
        "king_bed": base.load_bk_template("king_bed", target_max_dim=2.15),
        "nightstand": base.load_bk_template("nightstand", target_height=0.54),
        "lamp": base.load_bk_template("table_lamp", target_height=0.45),
        "armchair": base.load_bk_template("armchair_modern", target_height=0.80),
        "mirror": base.load_bk_template("floor_mirror", target_height=2.05),
        "plant": base.load_bk_template("indoor_plant", target_height=1.70),
        "chandelier": base.load_bk_template("chandelier", target_max_dim=0.95),
        "console": base.load_bk_template("console_table", target_max_dim=1.35),
        "vanity": base.load_bk_template("bathroom_vanity", target_max_dim=1.20),
        "toilet": base.load_bk_template("toilet_modern", target_height=0.76),
    }

    # 1. MASTER BEDROOM SUITE — Headboard flush against SOLID NORTH WALL (y=1.45), facing South Lake Balcony!
    base.place_asset(tpls["king_bed"], (9.0, 2.65, 0.0), rot_z_deg=180)
    base.place_asset(tpls["nightstand"], (7.55, 1.90, 0.0), rot_z_deg=0)
    base.place_asset(tpls["nightstand"], (10.45, 1.90, 0.0), rot_z_deg=0)
    base.place_asset(tpls["lamp"], (7.55, 1.90, 0.54), rot_z_deg=0)
    base.place_asset(tpls["lamp"], (10.45, 1.90, 0.54), rot_z_deg=0)
    base.place_asset(tpls["armchair"], (10.15, 4.75, 0.0), rot_z_deg=140)
    base.place_asset(tpls["mirror"], (7.35, 4.65, 0.0), rot_z_deg=-45)
    base.place_asset(tpls["plant"], (10.35, 3.65, 0.0), rot_z_deg=0, extra_scale=0.90)
    base.place_asset(tpls["chandelier"], (9.0, 3.4, 2.0), hang_from_z=3.08)

    # 2. PARENT'S BEDROOM SUITE — Headboard flush against SOLID WEST WALL (x=-10.45), facing East + South Lake Window!
    base.place_asset(tpls["king_bed"], (-9.25, 2.15, 0.0), rot_z_deg=90)
    base.place_asset(tpls["nightstand"], (-10.05, 0.75, 0.0), rot_z_deg=90)
    base.place_asset(tpls["nightstand"], (-10.05, 3.55, 0.0), rot_z_deg=90)
    base.place_asset(tpls["lamp"], (-10.05, 0.75, 0.54), rot_z_deg=0)
    base.place_asset(tpls["lamp"], (-10.05, 3.55, 0.54), rot_z_deg=0)
    base.place_asset(tpls["armchair"], (-7.45, 3.85, 0.0), rot_z_deg=145)
    base.place_asset(tpls["plant"], (-7.35, 4.45, 0.0), rot_z_deg=30, extra_scale=0.88)
    base.place_asset(tpls["chandelier"], (-8.6, 2.35, 2.0), hang_from_z=3.08)

    # 3. GUEST BEDROOM — Headboard flush against SOLID SOUTH WALL (y=-0.78), facing North Window!
    base.place_asset(tpls["king_bed"], (3.1, -1.95, 0.0), rot_z_deg=0)
    base.place_asset(tpls["nightstand"], (1.72, -1.20, 0.0), rot_z_deg=180)
    base.place_asset(tpls["nightstand"], (4.48, -1.20, 0.0), rot_z_deg=180)
    base.place_asset(tpls["lamp"], (1.72, -1.20, 0.54), rot_z_deg=0)
    base.place_asset(tpls["lamp"], (4.48, -1.20, 0.54), rot_z_deg=0)
    base.place_asset(tpls["armchair"], (1.95, -4.15, 0.0), rot_z_deg=-40)
    base.place_asset(tpls["plant"], (4.35, -4.35, 0.0), rot_z_deg=0, extra_scale=0.85)
    base.place_asset(tpls["chandelier"], (3.1, -2.7, 2.0), hang_from_z=3.08)

    # 4. KID'S BEDROOM — Headboard flush against SOLID SOUTH WALL (y=-3.48), clean open floor!
    base.place_asset(tpls["king_bed"], (9.2, -2.35, 0.0), rot_z_deg=180, extra_scale=0.90)
    base.place_asset(tpls["nightstand"], (7.85, -3.05, 0.0), rot_z_deg=0)
    base.place_asset(tpls["nightstand"], (10.55, -3.05, 0.0), rot_z_deg=0)
    base.place_asset(tpls["lamp"], (7.85, -3.05, 0.54), rot_z_deg=0)
    base.place_asset(tpls["console"], (9.2, -0.25, 0.0), rot_z_deg=180, extra_scale=0.88)
    base.place_asset(tpls["plant"], (7.6, -0.55, 0.0), rot_z_deg=20, extra_scale=0.85)
    base.place_asset(tpls["chandelier"], (9.2, -1.8, 2.0), hang_from_z=3.08)

    # 5. MASTER LUXURY SPA BATHROOM — Vanity + Backlit Mirror + Wall-Hung WC + Glass Shower!
    base.place_asset(tpls["vanity"], (6.20, 3.40, 0.0), rot_z_deg=-90)
    base.place_asset(tpls["toilet"], (6.25, 2.10, 0.0), rot_z_deg=-90)
    base.place_asset(tpls["plant"], (5.20, 4.35, 0.0), rot_z_deg=0, extra_scale=0.68)

    base.setup_world_and_lighting()

    # Add dedicated soft warm ceiling area lights for Guest, Kids, and Master Bath
    for name, loc, watts, sx, sy in [
        ("Area_Guest", (3.1, -2.8, 2.98), 80, 1.8, 1.8),
        ("Area_Kids", (9.2, -1.8, 2.98), 85, 1.8, 1.8),
        ("Area_MasterBath", (5.8, 3.0, 2.98), 75, 1.2, 1.8),
    ]:
        ld = bpy.data.lights.new(name, type="AREA")
        ld.shape = "RECTANGLE"
        ld.size = sx
        ld.size_y = sy
        ld.energy = watts
        ld.color = (1.0, 0.94, 0.86)
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        bpy.context.collection.objects.link(lo)

    base.setup_cycles_optix()
    bpy.context.scene.cycles.samples = 64
    bpy.context.scene.render.resolution_x = 2560
    bpy.context.scene.render.resolution_y = 1280

    cam_data = bpy.data.cameras.new("PanoCam")
    cam_data.type = "PANO"
    cam_data.panorama_type = "EQUIRECTANGULAR"
    cam_obj = bpy.data.objects.new("PanoCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj

    rooms = [
        ("05_master", (8.75, 4.55, 1.55)),
        ("07_guest", (3.10, -3.75, 1.55)),
        ("08_kids", (9.15, -0.85, 1.55)),
    ]
    for rid, loc in rooms:
        cam_obj.location = loc
        cam_obj.rotation_euler = Euler((math.radians(90), 0, math.radians(-90)), "XYZ")
        out_path = os.path.join(base.OUT_DIR, f"{rid}.jpg")
        bpy.context.scene.render.filepath = out_path
        print(f"[Sorted360] Rendering {rid} at {loc}...")
        bpy.ops.render.render(write_still=True)
        kb = os.path.getsize(out_path) // 1024 if os.path.exists(out_path) else 0
        print(f"[Sorted360] DONE {rid}.jpg ({kb} KB)")


if __name__ == "__main__":
    main()

