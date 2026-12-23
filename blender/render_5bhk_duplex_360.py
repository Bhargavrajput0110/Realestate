r"""
Renders 6 Photorealistic RTX Cycles OptiX 4K 360° Rooms for the Page-25
Brochure-Exact 5BE2HK Duplex Penthouse directly into D:\Real Estate\public\ue5-panos\:
  - d1_salon.jpg        (Lower Double-Height Living & Minotti Dining Salon)
  - d2_kitchen.jpg      (Lower Open Italian Kitchen & WFH Office)
  - d3_terrace.jpg      (Lower 32-ft Lakefront Sky Terrace)
  - d4_upper_lounge.jpg (Upper Entertainment Room overlooking Double-Height Void)
  - d5_upper_master.jpg (Upper 05 Grand Master Bedroom Suite)
  - d6_upper_kids.jpg   (Upper 03 Kid's Bedroom Suite)
"""

import bpy
import json
import math
import os
import sys
from mathutils import Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base
import render_3d_floorplan_5bhk_duplex as dplan

CAD_DUPLEX = os.path.join(base.PROJECT_ROOT, "blender", "cad", "unit_a_5bhk_duplex_cad.json")


def main():
    with open(CAD_DUPLEX, "r", encoding="utf-8") as f:
        cad = json.load(f)

    base.clear_scene()
    Z2 = 3.25
    H1, H2 = 3.20, 3.10

    # Build Lower + Upper brochure-exact Page-25 Duplex architecture WITH ceiling + LED coves!
    m_marble = base.make_pbr_mat(
        "M_ItalianMarble",
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Rough.*"),
        tint=(0.98, 0.96, 0.92), scale=0.8, rough_mult=0.28,
    )
    m_oak = base.make_pbr_mat(
        "M_NaturalOak",
        base.find_file(os.path.join(base.BK_DIR, "oak_floor"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.BK_DIR, "oak_floor"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.BK_DIR, "oak_floor"), "*_Rough.*"),
        tint=(1.0, 0.95, 0.88), scale=1.1, rough_mult=0.45,
    )
    m_plaster = base.make_pbr_mat(
        "M_WarmVenetianPlaster",
        base.find_file(os.path.join(base.PH_TEX, "beige_wall_001"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.PH_TEX, "beige_wall_001"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.PH_TEX, "beige_wall_001"), "*_Rough.*"),
        tint=(0.96, 0.94, 0.90), scale=0.9, rough_mult=0.82,
    )
    m_walnut = base.make_pbr_mat(
        "M_WalnutAccent",
        base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_Rough.*"),
        tint=(0.82, 0.72, 0.62), scale=0.9, rough_mult=0.42,
    )
    m_balcony = base.make_pbr_mat(
        "M_BalconyStone",
        base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_Rough.*"),
        tint=(0.90, 0.88, 0.84), scale=1.0, rough_mult=0.72,
    )
    m_skirting = base.make_pbr_mat("M_SkirtingWhite", tint=(0.94, 0.93, 0.90), rough_mult=0.35)
    m_ceiling = base.make_pbr_mat("M_CeilingGypsum", tint=(0.96, 0.95, 0.93), rough_mult=0.85)
    m_bronze = base.make_pbr_mat("M_BronzeFrame", tint=(0.06, 0.045, 0.035), rough_mult=0.25, metal=0.88)
    m_glass = base.make_arch_glass_mat()
    m_cove = base.make_emissive_mat("M_CoveLED", (1.0, 0.90, 0.74), strength=5.0)

    # Lower slabs + Oak
    base.add_box("Floor_Lower_Marble", 0.0, -0.2, -0.06, 23.4, 11.4, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Floor_Lower_Balcony", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, m_balcony, uv_scale=0.6)
    base.add_box("Oak_L1", -2.2, 2.2, 0.006, 6.2, 4.4, 0.012, m_oak, uv_scale=0.65)
    base.add_box("Oak_L2", -8.6, 2.4, 0.006, 4.4, 4.4, 0.012, m_oak, uv_scale=0.65)
    base.add_box("Oak_L3", 8.8, 3.2, 0.006, 4.6, 4.6, 0.012, m_oak, uv_scale=0.65)
    base.add_box("Oak_L4", 8.8, -2.2, 0.006, 4.6, 4.2, 0.012, m_oak, uv_scale=0.65)

    # Floating Walnut Staircase
    for i in range(14):
        base.add_box(f"Stair_{i}", 4.1, -3.1 + i * 0.26, 0.14 + i * 0.22, 1.15, 0.25, 0.06, m_walnut)

    # Upper slabs (Page 25 Exact) + Top Roof Ceiling
    base.add_box("Up_Left_Kids", -8.6, 2.2, Z2 - 0.06, 6.4, 5.6, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Center_Ent", -0.2, -2.5, Z2 - 0.06, 10.6, 5.4, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Right_Master", 8.4, -1.9, Z2 - 0.06, 6.8, 5.8, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Right_Terrace", 8.6, 3.3, Z2 - 0.06, 6.2, 4.6, 0.12, m_balcony, uv_scale=0.6)
    base.add_box("Oak_UM", 9.0, -2.0, Z2 + 0.006, 4.4, 4.6, 0.012, m_oak, uv_scale=0.65)
    base.add_box("Oak_UK", -8.2, 2.2, Z2 + 0.006, 4.2, 4.4, 0.012, m_oak, uv_scale=0.65)
    base.add_box("Oak_UE", -0.5, -2.5, Z2 + 0.006, 6.4, 4.2, 0.012, m_oak, uv_scale=0.65)
    base.add_box("Ceiling_Top", 0.0, 0.4, Z2 + H2 + 0.06, 23.4, 14.0, 0.12, m_ceiling)

    # Railings
    base.add_box("BalRailGlass", 0.0, 7.05, 0.56, 22.8, 0.025, 1.05, m_glass)
    base.add_box("BalRailCap", 0.0, 7.05, 1.10, 22.8, 0.05, 0.04, m_bronze)
    base.add_box("VoidRailGlass", -0.2, -0.05, Z2 + 0.55, 9.4, 0.025, 1.05, m_glass)
    base.add_box("VoidRailCap", -0.2, -0.05, Z2 + 1.08, 9.4, 0.05, 0.04, m_bronze)

    # Extrude Lower & Upper walls
    def extrude_lvl(fd, zb, h, pfx):
        segs = []
        for l in fd.get("lines", []):
            segs.append((l["layer"], l["a"][0], l["a"][1], l["b"][0], l["b"][1]))
        for p in fd.get("polys", []):
            pts = p["pts"]
            n = len(pts) if p["closed"] else len(pts) - 1
            for i in range(n):
                a, b = pts[i], pts[(i + 1) % len(pts)]
                segs.append((p["layer"], a[0], a[1], b[0], b[1]))
        for idx, (layer, x1, y1, x2, y2) in enumerate(segs):
            dx, dy = x2 - x1, y2 - y1
            length = math.hypot(dx, dy)
            if length < 0.08:
                continue
            cx, cy = (x1 + x2) / 2.0, (y1 + y2) / 2.0
            ang = math.atan2(dy, dx)
            if layer == "WALL":
                base.add_box(f"{pfx}_W_{idx}", cx, cy, zb + h / 2.0, length + 0.06, 0.14, h, m_plaster, rot_z=ang)
                base.add_box(f"{pfx}_S_{idx}", cx, cy, zb + 0.055, length + 0.07, 0.165, 0.11, m_skirting, rot_z=ang)
            elif layer == "COLUMN":
                base.add_box(f"{pfx}_C_{idx}", cx, cy, zb + h / 2.0, length + 0.06, 0.20, h, m_walnut, rot_z=ang)
            elif layer == "gl":
                base.add_box(f"{pfx}_GP_{idx}", cx, cy, zb + h / 2.0, length, 0.02, h - 0.10, m_glass, rot_z=ang)
                base.add_box(f"{pfx}_GFB_{idx}", cx, cy, zb + 0.03, length, 0.06, 0.06, m_bronze, rot_z=ang)

    extrude_lvl(cad["lower"], 0.0, H1, "L")
    extrude_lvl(cad["upper"], Z2, H2, "U")

    # LED ceiling coves on Upper Roof
    for lbl, rx, ry, rw, rd, zc in [
        ("SalonCove", -0.5, 2.4, 7.6, 3.8, Z2 + H2 - 0.06),
        ("EntCove", -0.5, -2.5, 5.2, 3.2, Z2 + H2 - 0.06),
        ("UMasterCove", 9.0, -2.0, 3.4, 3.4, Z2 + H2 - 0.06),
        ("UKidsCove", -8.2, 2.2, 3.4, 3.2, Z2 + H2 - 0.06),
    ]:
        base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
        base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
        base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
        base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)

    t = dplan.load_all_tpls()
    t["chandelier"] = base.load_bk_template("chandelier", target_max_dim=1.25)
    t["lamp"] = base.load_bk_template("table_lamp", target_height=0.45)

    # Place Lower & Upper Furniture
    base.place_asset(t["console"], (-3.6, -2.6, 0.0), 0, 1.0)
    base.place_asset(t["armchair"], (-3.6, -1.7, 0.0), 180, 0.85)
    base.place_asset(t["kitchen"], (-0.2, -2.6, 0.0), 0)
    base.place_asset(t["sofa"], (-3.0, 2.8, 0.0), 180)
    base.place_asset(t["coffee"], (-3.0, 1.5, 0.0), 0)
    base.place_asset(t["armchair"], (-4.4, 1.6, 0.0), -65)
    base.place_asset(t["armchair"], (-1.6, 1.6, 0.0), 65)
    base.place_asset(t["dining_table"], (1.6, 2.1, 0.0), 0)
    base.place_asset(t["chandelier"], (-0.5, 2.2, 4.5), 0, 1.35, hang_from_z=Z2 + H2 - 0.05)

    base.place_asset(t["armchair"], (-3.0, 5.8, 0.0), -25)
    base.place_asset(t["armchair"], (-1.0, 5.8, 0.0), 25)
    base.place_asset(t["coffee"], (-2.0, 5.9, 0.0), 0, 0.78)
    base.place_asset(t["plant"], (-4.8, 6.2, 0.0), 0, 1.1)
    base.place_asset(t["plant"], (2.4, 6.2, 0.0), 60, 1.1)

    # Upper Entertainment + 05 Master + 03 Kid's + 06 Terrace
    base.place_asset(t["sofa"], (-0.6, -1.6, Z2), 0)
    base.place_asset(t["coffee"], (-0.6, -2.7, Z2), 0)
    base.place_asset(t["tv_unit"], (-0.6, -4.4, Z2), 180)
    base.place_asset(t["armchair"], (-2.2, -2.6, Z2), -60)
    base.place_asset(t["armchair"], (1.0, -2.6, Z2), 60)
    base.place_asset(t["plant"], (2.5, -1.2, Z2), 0, 0.95)
    base.place_asset(t["chandelier"], (-0.6, -2.5, Z2 + 2.0), 0, 0.9, hang_from_z=Z2 + H2 - 0.05)

    base.place_asset(t["king_bed"], (9.1, -2.0, Z2), 180)
    base.place_asset(t["nightstand"], (7.75, -2.7, Z2), 0)
    base.place_asset(t["nightstand"], (10.45, -2.7, Z2), 0)
    base.place_asset(t["lamp"], (7.75, -2.7, Z2 + 0.54), 0)
    base.place_asset(t["lamp"], (10.45, -2.7, Z2 + 0.54), 0)
    base.place_asset(t["armchair"], (10.2, -0.3, Z2), 140)
    base.place_asset(t["plant"], (7.5, -0.4, Z2), 0, 0.85)
    base.place_asset(t["chandelier"], (9.0, -1.8, Z2 + 2.0), 0, 0.85, hang_from_z=Z2 + H2 - 0.05)

    base.place_asset(t["king_bed"], (-8.5, 2.2, Z2), 90, 0.92)
    base.place_asset(t["nightstand"], (-9.3, 0.9, Z2), 90)
    base.place_asset(t["nightstand"], (-9.3, 3.5, Z2), 90)
    base.place_asset(t["lamp"], (-9.3, 0.9, Z2 + 0.54), 0)
    base.place_asset(t["lamp"], (-9.3, 3.5, Z2 + 0.54), 0)
    base.place_asset(t["plant"], (-7.1, 3.8, Z2), 0, 0.85)
    base.place_asset(t["chandelier"], (-8.2, 2.2, Z2 + 2.0), 0, 0.85, hang_from_z=Z2 + H2 - 0.05)

    base.setup_world_and_lighting()
    for name, loc, watts in [
        ("Area_DSalon", (-0.5, 2.2, Z2 + H2 - 0.15), 140),
        ("Area_DKitchen", (-0.2, -2.2, 2.98), 95),
        ("Area_DEnt", (-0.5, -2.5, Z2 + H2 - 0.15), 95),
        ("Area_DUMaster", (9.0, -1.8, Z2 + H2 - 0.15), 85),
        ("Area_DUKids", (-8.2, 2.2, Z2 + H2 - 0.15), 85),
    ]:
        ld = bpy.data.lights.new(name, type="AREA")
        ld.shape = "RECTANGLE"
        ld.size = 2.0
        ld.size_y = 1.8
        ld.energy = watts
        ld.color = (1.0, 0.94, 0.85)
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        bpy.context.collection.objects.link(lo)

    base.setup_cycles_optix()
    bpy.context.scene.cycles.samples = 64
    bpy.context.scene.render.resolution_x = 2560
    bpy.context.scene.render.resolution_y = 1280

    cam_d = bpy.data.cameras.new("PanoCam")
    cam_d.type = "PANO"
    cam_d.panorama_type = "EQUIRECTANGULAR"
    cam_o = bpy.data.objects.new("PanoCam", cam_d)
    bpy.context.collection.objects.link(cam_o)
    bpy.context.scene.camera = cam_o

    rooms = [
        ("d1_salon", (-0.8, 2.0, 1.55)),
        ("d2_kitchen", (-0.2, -1.2, 1.55)),
        ("d3_terrace", (-1.5, 5.75, 1.55)),
        ("d4_upper_lounge", (-0.5, -2.2, Z2 + 1.55)),
        ("d5_upper_master", (9.0, -0.35, Z2 + 1.55)),
        ("d6_upper_kids", (-7.1, 2.2, Z2 + 1.55)),
    ]
    for rid, loc in rooms:
        cam_o.location = loc
        cam_o.rotation_euler = Euler((math.radians(90), 0, math.radians(-90)), "XYZ")
        out_path = os.path.join(base.OUT_DIR, f"{rid}.jpg")
        bpy.context.scene.render.filepath = out_path
        print(f"[Duplex360] Rendering {rid} at {loc}...")
        bpy.ops.render.render(write_still=True)
        print(f"[Duplex360] DONE {rid}.jpg ({os.path.getsize(out_path)//1024} KB)")


if __name__ == "__main__":
    main()

