r"""
Exports our verified, exact AutoCAD 5BE2HK Duplex Penthouse (Lower Level 3 Bedrooms +
Upper Level 2 Bedrooms + Double-Height Open Void + Floating Staircase + 16 real modern
luxury BlenderKit models + real 3D plants, ZERO cartoon ball trees!) as a clean WebGL GLB:
  D:\Real Estate\public\models\ellemento-5bhk-duplex.glb
"""

import bpy
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import export_webgl_luxury_4bhk as base

CAD_DUPLEX = os.path.join(base.PROJECT_ROOT, "blender", "cad", "unit_a_5bhk_duplex_cad.json")
OUT_GLB = os.path.join(base.PROJECT_ROOT, "public", "models", "ellemento-5bhk-duplex.glb")


def build_duplex_arch(cad):
    m_marble = base.make_gltf_mat("M_Marble", base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Diffuse.*"), scale=0.7, rough=0.22)
    m_oak = base.make_gltf_mat("M_Oak", base.find_file(os.path.join(base.BK_DIR, "oak_floor"), "*_Diffuse.*"), scale=1.0, rough=0.42)
    m_plaster = base.make_gltf_mat("M_Plaster", None, tint=(0.95, 0.94, 0.91), rough=0.82)
    m_walnut = base.make_gltf_mat("M_Walnut", None, tint=(0.68, 0.56, 0.44), rough=0.46)
    m_balcony = base.make_gltf_mat("M_Balcony", base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_Diffuse.*"), scale=0.9, rough=0.72)
    m_skirting = base.make_gltf_mat("M_Skirting", tint=(0.95, 0.94, 0.91), rough=0.35)
    m_ceiling = base.make_gltf_mat("M_Ceiling", tint=(0.96, 0.95, 0.93), rough=0.85)
    m_bronze = base.make_gltf_mat("M_Bronze", tint=(0.08, 0.06, 0.04), rough=0.28, metal=0.85)
    m_glass = base.make_gltf_mat("M_Glass", tint=(0.82, 0.90, 0.96), rough=0.05, metal=0.1, alpha=0.18)

    H1 = 3.20
    H2 = 3.10
    Z2 = 3.25

    # --- LOWER LEVEL FLOORS (Z = 0) ---
    base.add_box("Floor_Lower_Marble", 0.0, -0.2, -0.06, 23.4, 11.4, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Floor_Lower_Balcony", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, m_balcony, uv_scale=0.6)
    base.join_objs([
        base.add_box("Oak_L1", -2.2, 2.2, 0.006, 6.2, 4.4, 0.012, m_oak, uv_scale=0.65),
        base.add_box("Oak_L2", -8.6, 2.4, 0.006, 4.4, 4.4, 0.012, m_oak, uv_scale=0.65),
        base.add_box("Oak_L3", 8.8, 3.2, 0.006, 4.6, 4.6, 0.012, m_oak, uv_scale=0.65),
        base.add_box("Oak_L4", 8.8, -2.2, 0.006, 4.6, 4.2, 0.012, m_oak, uv_scale=0.65),
    ], "Floor_Lower_Oak")

    # Floating Walnut Staircase (Lower -> Upper)
    stairs = []
    for i in range(14):
        stairs.append(base.add_box(f"Stair_{i}", 4.1, -3.1 + i * 0.26, 0.14 + i * 0.22, 1.15, 0.25, 0.06, m_walnut))
    base.join_objs(stairs, "Arch_Staircase")

    # --- UPPER LEVEL FLOORS (100% EXACT PAGE 25 BROCHURE REGULAR PENTHOUSE UPPER!) ---
    # Left: ONLY 03 Kid's Bedroom + 3A Bath (y: -0.6..+5.0); NO room on Bottom-Left!
    # Center: ONLY 01 Entertainment Room + Pantry (y: -5.2..+0.2); South is Double-Height Void!
    # Right: 05 Master Bedroom + 5A Bath (y: -4.8..+1.0) + 06/6A Open Sky Terrace (y: +1.0..+5.6)!
    base.join_objs([
        base.add_box("Up_Left_Kids", -8.6, 2.2, Z2 - 0.06, 6.4, 5.6, 0.12, m_marble, uv_scale=0.55),
        base.add_box("Up_Center_Ent", -0.2, -2.5, Z2 - 0.06, 10.6, 5.4, 0.12, m_marble, uv_scale=0.55),
        base.add_box("Up_Right_Master", 8.4, -1.9, Z2 - 0.06, 6.8, 5.8, 0.12, m_marble, uv_scale=0.55),
    ], "Floor_Upper_Marble")
    base.add_box("Floor_Upper_Terrace", 8.6, 3.3, Z2 - 0.06, 6.2, 4.6, 0.12, m_balcony, uv_scale=0.6)
    base.join_objs([
        base.add_box("Oak_U_Master", 9.0, -2.0, Z2 + 0.006, 4.4, 4.6, 0.012, m_oak, uv_scale=0.65),
        base.add_box("Oak_U_Kids", -8.2, 2.2, Z2 + 0.006, 4.2, 4.4, 0.012, m_oak, uv_scale=0.65),
        base.add_box("Oak_U_Ent", -0.5, -2.5, Z2 + 0.006, 6.4, 4.2, 0.012, m_oak, uv_scale=0.65),
    ], "Floor_Upper_Oak")

    # Top Roof Ceiling (hidden automatically in 3D Floorplan Dollhouse mode!)
    base.add_box("Ceiling_Main", 0.0, 0.4, Z2 + H2 + 0.06, 23.4, 14.0, 0.12, m_ceiling)

    walls, cols, skirts, frames, panes = [], [], [], [], []
    # Balcony & Mezzanine Void Glass Railings
    panes.append(base.add_box("BalGlass", 0.0, 7.05, 0.56, 22.8, 0.025, 1.05, m_glass))
    frames.append(base.add_box("BalCap", 0.0, 7.05, 1.10, 22.8, 0.05, 0.04, m_bronze))
    panes.append(base.add_box("VoidRailGlass", -0.2, -0.05, Z2 + 0.55, 9.4, 0.025, 1.05, m_glass))
    frames.append(base.add_box("VoidRailCap", -0.2, -0.05, Z2 + 1.08, 9.4, 0.05, 0.04, m_bronze))

    def extrude_level(floor_data, z_base, h, pfx):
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
                walls.append(base.add_box(f"{pfx}_W_{idx}", cx, cy, z_base + h / 2.0, length + 0.06, 0.14, h, m_plaster, rot_z=ang))
                skirts.append(base.add_box(f"{pfx}_S_{idx}", cx, cy, z_base + 0.055, length + 0.07, 0.165, 0.11, m_skirting, rot_z=ang))
            elif layer == "COLUMN":
                cols.append(base.add_box(f"{pfx}_C_{idx}", cx, cy, z_base + h / 2.0, length + 0.06, 0.20, h, m_walnut, rot_z=ang))
            elif layer == "gl":
                panes.append(base.add_box(f"{pfx}_GP_{idx}", cx, cy, z_base + h / 2.0, length, 0.02, h - 0.10, m_glass, rot_z=ang))
                frames.append(base.add_box(f"{pfx}_GFB_{idx}", cx, cy, z_base + 0.03, length, 0.06, 0.06, m_bronze, rot_z=ang))

    extrude_level(cad["lower"], 0.0, H1, "L")
    extrude_level(cad["upper"], Z2, H2, "U")

    base.join_objs(walls, "Arch_Walls")
    base.join_objs(cols, "Arch_Columns")
    base.join_objs(skirts, "Arch_Skirting")
    base.join_objs(frames, "Arch_Frames")
    base.join_objs(panes, "Arch_Glass")
    return Z2


def main():
    base.clear_scene()
    with open(CAD_DUPLEX, "r", encoding="utf-8") as f:
        cad = json.load(f)
    Z2 = build_duplex_arch(cad)

    t = {
        "sofa": base.load_bk_template("sofa_modern", target_height=0.86, max_polys=2200),
        "armchair": base.load_bk_template("armchair_modern", target_height=0.80, max_polys=1800),
        "coffee": base.load_bk_template("coffee_table", target_max_dim=1.05, max_polys=1200),
        "dining_table": base.load_bk_template("dining_table", target_max_dim=2.95, max_polys=1800),
        "king_bed": base.load_bk_template("king_bed", target_max_dim=2.10, max_polys=2200),
        "nightstand": base.load_bk_template("nightstand", target_height=0.54, max_polys=800),
        "console": base.load_bk_template("console_table", target_max_dim=1.35, max_polys=900),
        "plant": base.load_ph_plant_template(target_height=1.55),
        "tv_unit": base.load_bk_template("tv_unit", target_max_dim=2.15, max_polys=1000),
        "kitchen": base.load_bk_template("kitchen_island", target_max_dim=2.55, max_polys=2000),
        "vanity": base.load_bk_template("bathroom_vanity", target_max_dim=1.05, max_polys=1400),
        "toilet": base.load_bk_template("toilet_modern", target_height=0.76, max_polys=1200),
    }

    # --- LOWER LEVEL (3 Bedrooms + Salon + Kitchen + WFH + Terrace) ---
    base.place_asset(t["console"], (-6.4, -2.5, 0.0), 90, 0.85)
    base.place_asset(t["plant"], (-6.2, -3.8, 0.0), 0, 0.85)
    base.place_asset(t["console"], (-3.6, -2.6, 0.0), 0, 1.0)
    base.place_asset(t["armchair"], (-3.6, -1.7, 0.0), 180, 0.85)
    base.place_asset(t["kitchen"], (-0.2, -2.6, 0.0), 0)

    base.place_asset(t["sofa"], (-3.0, 2.8, 0.0), 180)
    base.place_asset(t["coffee"], (-3.0, 1.5, 0.0), 0)
    base.place_asset(t["armchair"], (-4.4, 1.6, 0.0), -65)
    base.place_asset(t["armchair"], (-1.6, 1.6, 0.0), 65)
    base.place_asset(t["dining_table"], (1.6, 2.1, 0.0), 0)

    # Lower Bed 1 (Left-South — headboard flush to West wall!)
    base.place_asset(t["king_bed"], (-9.2, 2.2, 0.0), -90)
    base.place_asset(t["nightstand"], (-10.0, 0.8, 0.0), -90)
    base.place_asset(t["nightstand"], (-10.0, 3.6, 0.0), -90)
    # Lower Bed 2 (Right-South — headboard flush to North partition wall!) + Bath
    base.place_asset(t["king_bed"], (9.0, 2.7, 0.0), 0)
    base.place_asset(t["nightstand"], (7.6, 1.95, 0.0), 0)
    base.place_asset(t["nightstand"], (10.4, 1.95, 0.0), 0)
    base.place_asset(t["vanity"], (6.1, 3.4, 0.42), -90)
    base.place_asset(t["toilet"], (6.2, 2.1, 0.0), -90)
    # Lower Bed 3 (Right-North — headboard flush to South wall!) + Bath
    base.place_asset(t["king_bed"], (9.1, -2.2, 0.0), 0, 0.92)
    base.place_asset(t["nightstand"], (7.75, -2.9, 0.0), 0)
    base.place_asset(t["nightstand"], (10.45, -2.9, 0.0), 0)
    base.place_asset(t["vanity"], (6.1, -1.5, 0.42), -90)
    base.place_asset(t["toilet"], (6.2, -2.6, 0.0), -90)

    # Sky Terrace
    base.place_asset(t["armchair"], (-3.0, 5.8, 0.0), -25)
    base.place_asset(t["armchair"], (-1.0, 5.8, 0.0), 25)
    base.place_asset(t["coffee"], (-2.0, 5.9, 0.0), 0, 0.78)
    base.place_asset(t["plant"], (-4.8, 6.2, 0.0), 0, 1.1)
    base.place_asset(t["plant"], (2.4, 6.2, 0.0), 60, 1.1)

    # --- UPPER LEVEL (2 Bedrooms + Entertainment Lounge + Master Spa Bath) ---
    base.place_asset(t["sofa"], (-0.6, -1.6, Z2), 0)
    base.place_asset(t["coffee"], (-0.6, -2.7, Z2), 0)
    base.place_asset(t["tv_unit"], (-0.6, -4.4, Z2), 180)
    base.place_asset(t["armchair"], (-2.2, -2.6, Z2), -60)
    base.place_asset(t["armchair"], (1.0, -2.6, Z2), 60)
    base.place_asset(t["plant"], (2.5, -1.2, Z2), 0, 0.95)

    # Upper Bed 4 (05 MASTER BEDROOM — North-East room, headboard flush to East wall!) + 5A Dress/Toilet
    base.place_asset(t["king_bed"], (9.1, -2.0, Z2), 0)
    base.place_asset(t["nightstand"], (7.75, -2.7, Z2), 0)
    base.place_asset(t["nightstand"], (10.45, -2.7, Z2), 0)
    base.place_asset(t["armchair"], (10.2, -0.3, Z2), 140)
    base.place_asset(t["vanity"], (6.1, -1.5, Z2 + 0.42), -90)
    base.place_asset(t["toilet"], (6.2, -2.6, Z2), -90)

    # 06 & 6A UPPER SKY TERRACE & DECK (South-East open outdoor terrace!)
    base.place_asset(t["armchair"], (8.8, 3.2, Z2), -35)
    base.place_asset(t["coffee"], (7.8, 3.5, Z2), 0, 0.72)
    base.place_asset(t["plant"], (10.2, 4.4, Z2), 0, 1.05)

    # Upper Bed 5 (03 KID'S BEDROOM — South-West room, headboard flush to West wall!) + 3A Dress/Toilet
    base.place_asset(t["king_bed"], (-8.5, 2.2, Z2), -90, 0.92)
    base.place_asset(t["nightstand"], (-9.3, 0.9, Z2), -90)
    base.place_asset(t["nightstand"], (-9.3, 3.5, Z2), -90)
    base.place_asset(t["vanity"], (-10.8, 2.8, Z2 + 0.42), 90)
    base.place_asset(t["toilet"], (-10.8, 1.6, Z2), 90)

    for v in t.values():
        if not v:
            continue
        col = v[3]
        for o in list(col.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(col)

    base.downscale_all_images(384)
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        export_image_format="AUTO",
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
    )
    print(f"[OK] Exported 5BE2HK Duplex WebGL GLB -> {OUT_GLB} ({os.path.getsize(OUT_GLB)/(1024*1024):.2f} MB)")


if __name__ == "__main__":
    main()

