r"""
Renders TWO 100%-centered, architect-grade TOP-DOWN 3D CUTAWAY FLOORPLANS
of the exact AutoCAD 5BE2HK Duplex Penthouse (RAAMAH_ELLEMENTO_18.12.26.dwg):
  1. D:\Real Estate\public\ue5-panos\floorplan_3d_5bhk_lower.jpg (Lower Level — 3 Bedrooms + Salon + Kitchen + WFH + Terrace)
  2. D:\Real Estate\public\ue5-panos\floorplan_3d_5bhk_upper.jpg (Upper Level — 2 Bedrooms + Master Spa + Entertainment + Double-Height Void)
"""

import bpy
import json
import math
import os
import sys
from mathutils import Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base

CAD_DUPLEX = os.path.join(base.PROJECT_ROOT, "blender", "cad", "unit_a_5bhk_duplex_cad.json")


def build_duplex_floor_shell(floor_data, is_upper=False):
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
    m_bronze = base.make_pbr_mat("M_BronzeFrame", tint=(0.06, 0.045, 0.035), rough_mult=0.25, metal=0.88)
    m_glass = base.make_arch_glass_mat()
    m_void = base.make_pbr_mat("M_DoubleHeightVoid", tint=(0.82, 0.85, 0.88), rough_mult=0.9)

    H = 2.65  # Cutaway architectural wall height for crisp 3D floorplan readability!

    if not is_upper:
        base.add_box("Floor_Marble_Main", 0.0, -0.2, -0.06, 23.4, 11.4, 0.12, m_marble, uv_scale=0.55)
        base.add_box("Floor_Balcony_Deck", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, m_balcony, uv_scale=0.6)
        # Oak zones: Living Salon + 3 Bedrooms
        base.add_box("Floor_Oak_Living", -2.2, 2.2, 0.005, 6.2, 4.4, 0.01, m_oak, uv_scale=0.65)
        base.add_box("Floor_Oak_Bed1", -8.6, 2.4, 0.005, 4.4, 4.4, 0.01, m_oak, uv_scale=0.65)
        base.add_box("Floor_Oak_Bed2", 8.8, 3.2, 0.005, 4.6, 4.6, 0.01, m_oak, uv_scale=0.65)
        base.add_box("Floor_Oak_Bed3", 8.8, -2.2, 0.005, 4.6, 4.2, 0.01, m_oak, uv_scale=0.65)
        # Floating walnut staircase steps (x=3.5..4.7, y=-3.2..0.2)
        for i in range(12):
            base.add_box(f"Stair_{i}", 4.1, -3.0 + i * 0.28, 0.14 + i * 0.20, 1.15, 0.26, 0.06, m_walnut)
    else:
        # Upper Level: Left wing + North bridge + Right Master Wing, with Double-Height Void in Center-South!
        base.add_box("Floor_Upper_Left", -8.4, 0.2, -0.06, 6.8, 12.2, 0.12, m_marble, uv_scale=0.55)
        base.add_box("Floor_Upper_North", 0.0, -2.8, -0.06, 11.0, 5.4, 0.12, m_marble, uv_scale=0.55)
        base.add_box("Floor_Upper_Right", 8.4, 0.2, -0.06, 6.8, 12.2, 0.12, m_marble, uv_scale=0.55)
        base.add_box("Floor_Oak_MasterUp", 8.8, 3.2, 0.005, 4.6, 4.8, 0.01, m_oak, uv_scale=0.65)
        base.add_box("Floor_Oak_Bed5Up", -8.6, 2.4, 0.005, 4.4, 4.4, 0.01, m_oak, uv_scale=0.65)
        base.add_box("Floor_Oak_EntUp", -0.5, -2.6, 0.005, 6.4, 4.2, 0.01, m_oak, uv_scale=0.65)
        # Subtle recessed slab showing Double-Height Void below + glass balustrade!
        base.add_box("DoubleHeight_VoidFloor", -0.2, 2.9, -0.35, 9.6, 5.6, 0.08, m_void)
        base.add_box("Void_GlassRail_N", -0.2, 0.0, 0.55, 9.4, 0.03, 1.05, m_glass)
        base.add_box("Void_RailCap_N", -0.2, 0.0, 1.08, 9.4, 0.05, 0.04, m_bronze)

    # Extrude exact CAD walls, columns, and glass
    segs = []
    for l in floor_data.get("lines", []):
        segs.append((l["layer"], l["a"][0], l["a"][1], l["b"][0], l["b"][1]))
    for p in floor_data.get("polys", []):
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
            base.add_box(f"W_{idx}", cx, cy, H / 2.0, length + 0.06, 0.14, H, m_plaster, rot_z=ang)
            base.add_box(f"S_{idx}", cx, cy, 0.055, length + 0.07, 0.165, 0.11, m_skirting, rot_z=ang)
        elif layer == "COLUMN":
            base.add_box(f"C_{idx}", cx, cy, H / 2.0, length + 0.06, 0.20, H, m_walnut, rot_z=ang)
            base.add_box(f"CS_{idx}", cx, cy, 0.055, length + 0.07, 0.22, 0.11, m_skirting, rot_z=ang)
        elif layer == "gl":
            base.add_box(f"GP_{idx}", cx, cy, H / 2.0, length, 0.02, H - 0.10, m_glass, rot_z=ang)
            base.add_box(f"GFB_{idx}", cx, cy, 0.03, length, 0.06, 0.06, m_bronze, rot_z=ang)


def setup_studio_and_ortho(out_path):
    scene = bpy.context.scene
    world = bpy.data.worlds.new("PlanWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.94, 0.93, 0.90, 1.0)
        bg.inputs["Strength"].default_value = 1.4

    sun_d = bpy.data.lights.new("PlanSun", type="SUN")
    sun_d.energy = 2.5
    sun_d.color = (1.0, 0.96, 0.90)
    sun_d.angle = math.radians(10.0)
    sun_o = bpy.data.objects.new("PlanSun", sun_d)
    sun_o.rotation_euler = Euler((math.radians(32), math.radians(15), math.radians(35)), "XYZ")
    bpy.context.collection.objects.link(sun_o)

    base.setup_cycles_optix()
    scene.cycles.samples = 40
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1200

    # 100% CENTERED TOP-DOWN ORTHOGRAPHIC 3D FLOORPLAN (zero cropping!)
    cam_d = bpy.data.cameras.new("PlanCam")
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = 26.0
    cam_o = bpy.data.objects.new("PlanCam", cam_d)
    cam_o.location = (0.0, 0.2, 24.0)
    cam_o.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    bpy.context.collection.objects.link(cam_o)
    scene.camera = cam_o

    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print(f"[OK] Saved {out_path}")


def load_all_tpls():
    return {
        "sofa": base.load_bk_template("sofa_modern", target_height=0.86),
        "armchair": base.load_bk_template("armchair_modern", target_height=0.80),
        "coffee": base.load_bk_template("coffee_table", target_max_dim=1.05),
        "dining_table": base.load_bk_template("dining_table", target_max_dim=2.95),
        "king_bed": base.load_bk_template("king_bed", target_max_dim=2.10),
        "nightstand": base.load_bk_template("nightstand", target_height=0.54),
        "console": base.load_bk_template("console_table", target_max_dim=1.35),
        "plant": base.load_bk_template("indoor_plant", target_height=1.60),
        "tv_unit": base.load_bk_template("tv_unit", target_max_dim=2.15),
        "kitchen": base.load_bk_template("kitchen_island", target_max_dim=2.55),
        "vanity": base.load_bk_template("bathroom_vanity", target_max_dim=1.05),
        "toilet": base.load_bk_template("toilet_modern", target_height=0.76),
    }


def render_lower(cad):
    base.clear_scene()
    build_duplex_floor_shell(cad["lower"], is_upper=False)
    t = load_all_tpls()

    # Entrance Foyer (Left-North)
    base.place_asset(t["console"], (-6.4, -2.5, 0.0), 90, 0.85)
    base.place_asset(t["plant"], (-6.2, -3.8, 0.0), 0, 0.85)

    # WFH Home Office (Center-North-Left)
    base.place_asset(t["console"], (-3.6, -2.6, 0.0), 0, 1.0)
    base.place_asset(t["armchair"], (-3.6, -1.7, 0.0), 180, 0.85)

    # Open Italian Kitchen with Island (Center-North)
    base.place_asset(t["kitchen"], (-0.2, -2.6, 0.0), 0)

    # Double-Height Grand Living & Dining Salon (Center-South)
    base.place_asset(t["sofa"], (-3.0, 2.8, 0.0), 180)
    base.place_asset(t["coffee"], (-3.0, 1.5, 0.0), 0)
    base.place_asset(t["armchair"], (-4.4, 1.6, 0.0), -65)
    base.place_asset(t["armchair"], (-1.6, 1.6, 0.0), 65)
    base.place_asset(t["dining_table"], (1.6, 2.1, 0.0), 0)

    # Bedroom 1 (Parent's Suite — Left-South, headboard flush to West wall)
    base.place_asset(t["king_bed"], (-9.2, 2.2, 0.0), 90)
    base.place_asset(t["nightstand"], (-10.0, 0.8, 0.0), 90)
    base.place_asset(t["nightstand"], (-10.0, 3.6, 0.0), 90)

    # Bedroom 2 (Lower Guest Suite 1 — Right-South, headboard flush to North wall)
    base.place_asset(t["king_bed"], (9.0, 2.7, 0.0), 180)
    base.place_asset(t["nightstand"], (7.6, 1.95, 0.0), 0)
    base.place_asset(t["nightstand"], (10.4, 1.95, 0.0), 0)
    base.place_asset(t["vanity"], (6.1, 3.4, 0.42), -90)
    base.place_asset(t["toilet"], (6.2, 2.1, 0.0), -90)

    # Bedroom 3 (Lower Guest Suite 2 — Right-North, headboard flush to South wall)
    base.place_asset(t["king_bed"], (9.1, -2.2, 0.0), 180, 0.92)
    base.place_asset(t["nightstand"], (7.75, -2.9, 0.0), 0)
    base.place_asset(t["nightstand"], (10.45, -2.9, 0.0), 0)
    base.place_asset(t["vanity"], (6.1, -1.5, 0.42), -90)
    base.place_asset(t["toilet"], (6.2, -2.6, 0.0), -90)

    # 32-ft Lakefront Sky Terrace
    base.place_asset(t["armchair"], (-3.0, 5.8, 0.0), -25)
    base.place_asset(t["armchair"], (-1.0, 5.8, 0.0), 25)
    base.place_asset(t["coffee"], (-2.0, 5.9, 0.0), 0, 0.78)
    base.place_asset(t["plant"], (-4.8, 6.2, 0.0), 0, 1.1)
    base.place_asset(t["plant"], (2.4, 6.2, 0.0), 60, 1.1)

    setup_studio_and_ortho(os.path.join(base.OUT_DIR, "floorplan_3d_5bhk_lower.jpg"))


def render_upper(cad):
    base.clear_scene()
    build_duplex_floor_shell(cad["upper"], is_upper=True)
    t = load_all_tpls()

    # Upper Entertainment & Family Lounge (Center-North overlooking Double-Height Void!)
    base.place_asset(t["sofa"], (-0.6, -1.6, 0.0), 0)
    base.place_asset(t["coffee"], (-0.6, -2.7, 0.0), 0)
    base.place_asset(t["tv_unit"], (-0.6, -4.4, 0.0), 180)
    base.place_asset(t["armchair"], (-2.2, -2.6, 0.0), -60)
    base.place_asset(t["armchair"], (1.0, -2.6, 0.0), 60)
    base.place_asset(t["plant"], (2.5, -1.2, 0.0), 0, 0.95)

    # Bedroom 4 (Grand Upper Master Suite — Right-South, headboard flush to North wall)
    base.place_asset(t["king_bed"], (9.0, 2.7, 0.0), 180)
    base.place_asset(t["nightstand"], (7.6, 1.95, 0.0), 0)
    base.place_asset(t["nightstand"], (10.4, 1.95, 0.0), 0)
    base.place_asset(t["armchair"], (10.1, 4.75, 0.0), 140)
    base.place_asset(t["plant"], (10.3, 3.65, 0.0), 0, 0.85)
    base.place_asset(t["vanity"], (6.1, 3.4, 0.42), -90)
    base.place_asset(t["toilet"], (6.2, 2.1, 0.0), -90)

    # Bedroom 5 (Upper Suite — Left-South, headboard flush to West wall)
    base.place_asset(t["king_bed"], (-9.2, 2.2, 0.0), 90)
    base.place_asset(t["nightstand"], (-10.0, 0.8, 0.0), 90)
    base.place_asset(t["nightstand"], (-10.0, 3.6, 0.0), 90)
    base.place_asset(t["armchair"], (-7.4, 3.8, 0.0), 145)
    base.place_asset(t["vanity"], (-6.6, -1.6, 0.42), 90)
    base.place_asset(t["toilet"], (-6.6, -2.7, 0.0), 90)

    setup_studio_and_ortho(os.path.join(base.OUT_DIR, "floorplan_3d_5bhk_upper.jpg"))


if __name__ == "__main__":
    with open(CAD_DUPLEX, "r", encoding="utf-8") as f:
        cad = json.load(f)
    render_lower(cad)
    render_upper(cad)
    print("=== BOTH 5BE2HK DUPLEX 3D FLOORPLANS COMPLETE ===")

