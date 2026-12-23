r"""
Exports our Page-25 brochure-exact 5BE2HK Duplex Penthouse (Lower 3-Bed + Upper 2-Bed +
Double-Height Void + Staircase + 06/6A Sky Terrace + 16 real modern luxury BlenderKit models)
as 2 clean UE5-ready FBX files:
  1. D:\Real Estate\ue5_export\Ellemento_5BE2HK_ArchShell_Trim.fbx
  2. D:\Real Estate\ue5_export\Ellemento_5BE2HK_ModernFurniture.fbx
"""

import bpy
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import export_ue5_aaa_interior as ue5_base

CAD_DUPLEX = os.path.join(ue5_base.PROJECT_ROOT, "blender", "cad", "unit_a_5bhk_duplex_cad.json")


def export_duplex_arch(cad):
    ue5_base.clear_scene()
    mats = {
        "marble": ue5_base.make_slot_mat("M_Floor_ItalianMarble", (0.93, 0.91, 0.87, 1)),
        "oak": ue5_base.make_slot_mat("M_Floor_NaturalOak", (0.64, 0.48, 0.34, 1)),
        "plaster": ue5_base.make_slot_mat("M_Wall_VenetianPlaster", (0.95, 0.94, 0.91, 1)),
        "walnut": ue5_base.make_slot_mat("M_Column_Walnut", (0.28, 0.20, 0.14, 1)),
        "skirting": ue5_base.make_slot_mat("M_Trim_SkirtingWhite", (0.95, 0.94, 0.91, 1)),
        "ceiling": ue5_base.make_slot_mat("M_Ceiling_Gypsum", (0.96, 0.95, 0.93, 1)),
        "balcony": ue5_base.make_slot_mat("M_Balcony_Stone", (0.76, 0.74, 0.70, 1)),
        "bronze": ue5_base.make_slot_mat("M_Window_BronzeFrame", (0.08, 0.06, 0.04, 1)),
        "glass": ue5_base.make_slot_mat("M_Window_Glass", (0.75, 0.85, 0.92, 1)),
    }

    H1, H2, Z2 = 3.20, 3.10, 3.25
    # Lower floors
    ue5_base.add_box("Arch_FloorMarble_L", 0.0, -0.2, -0.06, 23.4, 11.4, 0.12, mats["marble"], uv_scale=0.55)
    ue5_base.join_objs([
        ue5_base.add_box("Bal_L", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, mats["balcony"], uv_scale=0.6),
        ue5_base.add_box("Bal_U", 8.6, 3.3, Z2 - 0.06, 6.2, 4.6, 0.12, mats["balcony"], uv_scale=0.6),
    ], "Arch_BalconyDeck")

    # Upper floors (Page 25 brochure exact!)
    ue5_base.join_objs([
        ue5_base.add_box("Up_Left_Kids", -8.6, 2.2, Z2 - 0.06, 6.4, 5.6, 0.12, mats["marble"], uv_scale=0.55),
        ue5_base.add_box("Up_Center_Ent", -0.2, -2.5, Z2 - 0.06, 10.6, 5.4, 0.12, mats["marble"], uv_scale=0.55),
        ue5_base.add_box("Up_Right_Master", 8.4, -1.9, Z2 - 0.06, 6.8, 5.8, 0.12, mats["marble"], uv_scale=0.55),
    ], "Arch_FloorMarble_U")

    # Oak zones (Lower + Upper)
    ue5_base.join_objs([
        ue5_base.add_box("Oak_L1", -2.2, 2.2, 0.006, 6.2, 4.4, 0.012, mats["oak"], uv_scale=0.65),
        ue5_base.add_box("Oak_L2", -8.6, 2.4, 0.006, 4.4, 4.4, 0.012, mats["oak"], uv_scale=0.65),
        ue5_base.add_box("Oak_L3", 8.8, 3.2, 0.006, 4.6, 4.6, 0.012, mats["oak"], uv_scale=0.65),
        ue5_base.add_box("Oak_L4", 8.8, -2.2, 0.006, 4.6, 4.2, 0.012, mats["oak"], uv_scale=0.65),
        ue5_base.add_box("Oak_UM", 9.0, -2.0, Z2 + 0.006, 4.4, 4.6, 0.012, mats["oak"], uv_scale=0.65),
        ue5_base.add_box("Oak_UK", -8.2, 2.2, Z2 + 0.006, 4.2, 4.4, 0.012, mats["oak"], uv_scale=0.65),
        ue5_base.add_box("Oak_UE", -0.5, -2.5, Z2 + 0.006, 6.4, 4.2, 0.012, mats["oak"], uv_scale=0.65),
    ], "Arch_FloorOak")

    # Top roof ceiling (toggle visibility in UE5 Outliner for instant 3D Floorplan Cutaway!)
    ue5_base.add_box("Arch_Ceiling", 0.0, 0.4, Z2 + H2 + 0.06, 23.4, 14.0, 0.12, mats["ceiling"])

    # Floating Walnut Staircase
    cols = []
    for i in range(14):
        cols.append(ue5_base.add_box(f"Stair_{i}", 4.1, -3.1 + i * 0.26, 0.14 + i * 0.22, 1.15, 0.25, 0.06, mats["walnut"]))

    walls, skirts, frames, panes = [], [], [], []
    panes.append(ue5_base.add_box("BalRailGlass", 0.0, 7.05, 0.56, 22.8, 0.025, 1.05, mats["glass"]))
    frames.append(ue5_base.add_box("BalRailCap", 0.0, 7.05, 1.10, 22.8, 0.05, 0.04, mats["bronze"]))
    panes.append(ue5_base.add_box("VoidRailGlass", -0.2, -0.05, Z2 + 0.55, 9.4, 0.025, 1.05, mats["glass"]))
    frames.append(ue5_base.add_box("VoidRailCap", -0.2, -0.05, Z2 + 1.08, 9.4, 0.05, 0.04, mats["bronze"]))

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
                walls.append(ue5_base.add_box(f"{pfx}_W_{idx}", cx, cy, zb + h / 2.0, length + 0.06, 0.14, h, mats["plaster"], rot_z=ang))
                skirts.append(ue5_base.add_box(f"{pfx}_S_{idx}", cx, cy, zb + 0.055, length + 0.07, 0.165, 0.11, mats["skirting"], rot_z=ang))
            elif layer == "COLUMN":
                cols.append(ue5_base.add_box(f"{pfx}_C_{idx}", cx, cy, zb + h / 2.0, length + 0.06, 0.20, h, mats["walnut"], rot_z=ang))
            elif layer == "gl":
                panes.append(ue5_base.add_box(f"{pfx}_GP_{idx}", cx, cy, zb + h / 2.0, length, 0.02, h - 0.10, mats["glass"], rot_z=ang))
                frames.append(ue5_base.add_box(f"{pfx}_GFB_{idx}", cx, cy, zb + 0.03, length, 0.06, 0.06, mats["bronze"], rot_z=ang))

    extrude_lvl(cad["lower"], 0.0, H1, "L")
    extrude_lvl(cad["upper"], Z2, H2, "U")

    ue5_base.join_objs(walls, "Arch_Walls")
    ue5_base.join_objs(cols, "Arch_Columns")
    ue5_base.join_objs(skirts, "Arch_Skirting")
    ue5_base.join_objs(frames, "Arch_WindowFrames")
    ue5_base.join_objs(panes, "Arch_WindowGlass")

    out_fbx = os.path.join(ue5_base.OUT_DIR, "Ellemento_5BE2HK_ArchShell_Trim.fbx")
    bpy.ops.export_scene.fbx(
        filepath=out_fbx, use_selection=False, global_scale=1.0,
        apply_unit_scale=True, apply_scale_options="FBX_SCALE_ALL",
        axis_forward="-Y", axis_up="Z", mesh_smooth_type="FACE",
    )
    print(f"[OK] Exported {out_fbx}")


def export_duplex_furniture():
    ue5_base.clear_scene()
    Z2 = 3.25
    t = {
        "sofa": ue5_base.load_bk_template("sofa_modern", target_height=0.86),
        "armchair": ue5_base.load_bk_template("armchair_modern", target_height=0.80),
        "coffee": ue5_base.load_bk_template("coffee_table", target_max_dim=1.05),
        "dining_table": ue5_base.load_bk_template("dining_table", target_max_dim=2.95),
        "king_bed": ue5_base.load_bk_template("king_bed", target_max_dim=2.10),
        "nightstand": ue5_base.load_bk_template("nightstand", target_height=0.54),
        "console": ue5_base.load_bk_template("console_table", target_max_dim=1.35),
        "plant": ue5_base.load_bk_template("indoor_plant", target_height=1.60),
        "tv_unit": ue5_base.load_bk_template("tv_unit", target_max_dim=2.15),
        "kitchen": ue5_base.load_bk_template("kitchen_island", target_max_dim=2.55),
        "vanity": ue5_base.load_bk_template("bathroom_vanity", target_max_dim=1.05),
        "toilet": ue5_base.load_bk_template("toilet_modern", target_height=0.76),
    }

    col = bpy.data.collections.new("ExportDuplexFurn")
    bpy.context.scene.collection.children.link(col)

    # Lower Level (3 Bedrooms + Salon + Kitchen + WFH + Sky Terrace)
    ue5_base.place_asset(t["console"], (-6.4, -2.5, 0.0), 90, 0.85, target_col=col)
    ue5_base.place_asset(t["plant"], (-6.2, -3.8, 0.0), 0, 0.85, target_col=col)
    ue5_base.place_asset(t["console"], (-3.6, -2.6, 0.0), 0, 1.0, target_col=col)
    ue5_base.place_asset(t["armchair"], (-3.6, -1.7, 0.0), 180, 0.85, target_col=col)
    ue5_base.place_asset(t["kitchen"], (-0.2, -2.6, 0.0), 0, target_col=col)
    ue5_base.place_asset(t["sofa"], (-3.0, 2.8, 0.0), 180, target_col=col)
    ue5_base.place_asset(t["coffee"], (-3.0, 1.5, 0.0), 0, target_col=col)
    ue5_base.place_asset(t["armchair"], (-4.4, 1.6, 0.0), -65, target_col=col)
    ue5_base.place_asset(t["armchair"], (-1.6, 1.6, 0.0), 65, target_col=col)
    ue5_base.place_asset(t["dining_table"], (1.6, 2.1, 0.0), 0, target_col=col)

    # Lower Bed 1, 2, 3
    ue5_base.place_asset(t["king_bed"], (-9.2, 2.2, 0.0), 90, target_col=col)
    ue5_base.place_asset(t["nightstand"], (-10.0, 0.8, 0.0), 90, target_col=col)
    ue5_base.place_asset(t["nightstand"], (-10.0, 3.6, 0.0), 90, target_col=col)

    ue5_base.place_asset(t["king_bed"], (9.0, 2.7, 0.0), 180, target_col=col)
    ue5_base.place_asset(t["nightstand"], (7.6, 1.95, 0.0), 0, target_col=col)
    ue5_base.place_asset(t["nightstand"], (10.4, 1.95, 0.0), 0, target_col=col)
    ue5_base.place_asset(t["vanity"], (6.1, 3.4, 0.42), -90, target_col=col)
    ue5_base.place_asset(t["toilet"], (6.2, 2.1, 0.0), -90, target_col=col)

    ue5_base.place_asset(t["king_bed"], (9.1, -2.2, 0.0), 180, 0.92, target_col=col)
    ue5_base.place_asset(t["nightstand"], (7.75, -2.9, 0.0), 0, target_col=col)
    ue5_base.place_asset(t["nightstand"], (10.45, -2.9, 0.0), 0, target_col=col)
    ue5_base.place_asset(t["vanity"], (6.1, -1.5, 0.42), -90, target_col=col)
    ue5_base.place_asset(t["toilet"], (6.2, -2.6, 0.0), -90, target_col=col)

    # Lower Sky Terrace
    ue5_base.place_asset(t["armchair"], (-3.0, 5.8, 0.0), -25, target_col=col)
    ue5_base.place_asset(t["armchair"], (-1.0, 5.8, 0.0), 25, target_col=col)
    ue5_base.place_asset(t["coffee"], (-2.0, 5.9, 0.0), 0, 0.78, target_col=col)
    ue5_base.place_asset(t["plant"], (-4.8, 6.2, 0.0), 0, 1.1, target_col=col)
    ue5_base.place_asset(t["plant"], (2.4, 6.2, 0.0), 60, 1.1, target_col=col)

    # Upper Level (Page 25 Exact: 01 Entertainment, 03 Kid's SW, 05 Master NE, 06/6A Terrace SE)
    ue5_base.place_asset(t["sofa"], (-0.6, -1.6, Z2), 0, target_col=col)
    ue5_base.place_asset(t["coffee"], (-0.6, -2.7, Z2), 0, target_col=col)
    ue5_base.place_asset(t["tv_unit"], (-0.6, -4.4, Z2), 180, target_col=col)
    ue5_base.place_asset(t["armchair"], (-2.2, -2.6, Z2), -60, target_col=col)
    ue5_base.place_asset(t["armchair"], (1.0, -2.6, Z2), 60, target_col=col)

    ue5_base.place_asset(t["king_bed"], (9.1, -2.0, Z2), 180, target_col=col)
    ue5_base.place_asset(t["nightstand"], (7.75, -2.7, Z2), 0, target_col=col)
    ue5_base.place_asset(t["nightstand"], (10.45, -2.7, Z2), 0, target_col=col)
    ue5_base.place_asset(t["armchair"], (10.2, -0.3, Z2), 140, target_col=col)
    ue5_base.place_asset(t["vanity"], (6.1, -1.5, Z2 + 0.42), -90, target_col=col)
    ue5_base.place_asset(t["toilet"], (6.2, -2.6, Z2), -90, target_col=col)

    ue5_base.place_asset(t["armchair"], (8.8, 3.2, Z2), -35, target_col=col)
    ue5_base.place_asset(t["coffee"], (7.8, 3.5, Z2), 0, 0.72, target_col=col)
    ue5_base.place_asset(t["plant"], (10.2, 4.4, Z2), 0, 1.05, target_col=col)

    ue5_base.place_asset(t["king_bed"], (-8.5, 2.2, Z2), 90, 0.92, target_col=col)
    ue5_base.place_asset(t["nightstand"], (-9.3, 0.9, Z2), 90, target_col=col)
    ue5_base.place_asset(t["nightstand"], (-9.3, 3.5, Z2), 90, target_col=col)
    ue5_base.place_asset(t["vanity"], (-10.8, 2.8, Z2 + 0.42), 90, target_col=col)
    ue5_base.place_asset(t["toilet"], (-10.8, 1.6, Z2), 90, target_col=col)

    for v in t.values():
        if not v:
            continue
        c = v[3]
        for o in list(c.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(c)

    out_fbx = os.path.join(ue5_base.OUT_DIR, "Ellemento_5BE2HK_ModernFurniture.fbx")
    bpy.ops.export_scene.fbx(
        filepath=out_fbx, use_selection=False, global_scale=1.0,
        apply_unit_scale=True, apply_scale_options="FBX_SCALE_ALL",
        axis_forward="-Y", axis_up="Z", path_mode="COPY",
        embed_textures=True, mesh_smooth_type="FACE",
    )
    print(f"[OK] Exported {out_fbx}")


if __name__ == "__main__":
    with open(CAD_DUPLEX, "r", encoding="utf-8") as f:
        cad = json.load(f)
    export_duplex_arch(cad)
    export_duplex_furniture()
    print("=== 5BE2HK DUPLEX UE5 FBX READY ===")

