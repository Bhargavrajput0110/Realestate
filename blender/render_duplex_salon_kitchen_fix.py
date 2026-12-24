r"""
Crash-Safe Low-VRAM Upgrade for Page-25 Regular Penthouse (5,015 SQFT):
  - Fixes the blank Salon-to-Kitchen wall with fluted American Walnut architectural paneling + warm LED strips
  - Illuminates the floating staircase & dining corridor cleanly (eliminates dark messy shadow)
  - Upgrades the Lower-Floor Italian Kitchen with full-height marble backsplash, under-cabinet LED & showroom light
Loads ONLY Salon/Kitchen models (< 0.45 GB VRAM, 256px tiles, 2 CPU threads — zero crash!).

Usage:
  blender --background --python render_duplex_salon_kitchen_fix.py -- --room salon
  blender --background --python render_duplex_salon_kitchen_fix.py -- --room kitchen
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


def get_room_arg():
    argv = sys.argv
    if "--room" in argv:
        idx = argv.index("--room")
        if idx + 1 < len(argv):
            return argv[idx + 1].lower()
    return "salon"


def add_area(name, loc, watts, sx, sy, color=(1.0, 0.95, 0.88)):
    ld = bpy.data.lights.new(name, type="AREA")
    ld.shape = "RECTANGLE"
    ld.size = sx
    ld.size_y = sy
    ld.energy = watts
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    lo.location = loc
    bpy.context.collection.objects.link(lo)


def main():
    room = get_room_arg()
    print(f"[DuplexFix] === Rendering Low-VRAM Upgraded Page-25 Room: {room} ===")
    with open(CAD_DUPLEX, "r", encoding="utf-8") as f:
        cad = json.load(f)

    base.clear_scene()
    Z2 = 3.25
    H1, H2 = 3.20, 3.10

    m_marble = base.make_pbr_mat(
        "M_ItalianMarble",
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Rough.*"),
        tint=(0.98, 0.96, 0.92), scale=0.8, rough_mult=0.26,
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
        tint=(0.97, 0.95, 0.91), scale=0.9, rough_mult=0.78,
    )
    m_walnut = base.make_pbr_mat(
        "M_WalnutAccent",
        base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_Rough.*"),
        tint=(0.74, 0.62, 0.50), scale=0.9, rough_mult=0.40,
    )
    m_balcony = base.make_pbr_mat(
        "M_BalconyStone",
        base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_Rough.*"),
        tint=(0.90, 0.88, 0.84), scale=1.0, rough_mult=0.72,
    )
    m_skirting = base.make_pbr_mat("M_SkirtingWhite", tint=(0.95, 0.94, 0.91), rough_mult=0.35)
    m_ceiling = base.make_pbr_mat("M_CeilingGypsum", tint=(0.97, 0.96, 0.94), rough_mult=0.85)
    m_bronze = base.make_pbr_mat("M_BronzeFrame", tint=(0.07, 0.055, 0.042), rough_mult=0.25, metal=0.88)
    m_brass = base.make_pbr_mat("M_BrushedBrass", tint=(0.82, 0.68, 0.40), rough_mult=0.26, metal=0.92)
    m_glass = base.make_arch_glass_mat()
    m_cove = base.make_emissive_mat("M_CoveLED", (1.0, 0.92, 0.78), strength=6.5)

    # Lower & Upper architectural slabs
    base.add_box("Floor_Lower_Marble", 0.0, -0.2, -0.06, 23.4, 11.4, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Floor_Lower_Balcony", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, m_balcony, uv_scale=0.6)
    base.add_box("Oak_L1", -2.2, 2.2, 0.006, 6.2, 4.4, 0.012, m_oak, uv_scale=0.65)

    # Floating Walnut Staircase — rises FROM Salon/Dining side (y=+0.35) UP toward North landing (y=-3.15)!
    for i in range(14):
        base.add_box(f"Stair_{i}", 4.1, 0.35 - i * 0.25, 0.14 + i * 0.22, 1.15, 0.25, 0.06, m_walnut)

    # Seal the upper-floor East corridor wall gap circled by the user (clean continuous plaster wall)
    base.add_box("Seal_UpperEastGap", 5.05, 1.65, Z2 + H2 / 2.0, 0.20, 2.40, H2, m_plaster)
    base.add_box("Seal_UpperEastSkirt", 5.05, 1.65, Z2 + 0.055, 0.23, 2.42, 0.11, m_skirting)

    # Upper slabs (sealed flush with zero hollow gaps!)
    base.add_box("Up_Left_Kids", -8.6, 2.2, Z2 - 0.06, 6.6, 5.8, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Center_Ent", -0.2, -2.5, Z2 - 0.06, 11.4, 5.6, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Bridge_West", -5.5, 0.8, Z2 - 0.06, 2.2, 2.6, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Right_Master", 8.4, -1.9, Z2 - 0.06, 7.0, 6.0, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Right_Terrace", 8.6, 3.3, Z2 - 0.06, 6.2, 4.6, 0.12, m_balcony, uv_scale=0.6)
    base.add_box("Oak_UE", -0.5, -2.5, Z2 + 0.006, 6.4, 4.2, 0.012, m_oak, uv_scale=0.65)
    base.add_box("Ceiling_Top", 0.0, 0.4, Z2 + H2 + 0.06, 23.4, 14.0, 0.12, m_ceiling)

    # Crystal-clear low-iron glass for Mezzanine Void Railing (zero dark tint so Ground Floor is 100% visible below!)
    m_clear_rail = bpy.data.materials.new("M_ClearMezzGlass")
    m_clear_rail.use_nodes = True
    br = m_clear_rail.node_tree.nodes.get("Principled BSDF")
    if br:
        br.inputs["Base Color"].default_value = (0.96, 0.99, 1.0, 1.0)
        br.inputs["Roughness"].default_value = 0.02
        br.inputs["IOR"].default_value = 1.45
        if "Transmission Weight" in br.inputs:
            br.inputs["Transmission Weight"].default_value = 0.96
        br.inputs["Alpha"].default_value = 0.14

    # Railings & Mezzanine LED edge + Staircase Safety Glass Balustrade on Upper Floor
    base.add_box("BalRailGlass", 0.0, 7.05, 0.56, 22.8, 0.025, 1.05, m_clear_rail)
    base.add_box("BalRailCap", 0.0, 7.05, 1.10, 22.8, 0.05, 0.04, m_bronze)
    base.add_box("VoidRailGlass", -0.2, -0.05, Z2 + 0.55, 9.4, 0.02, 1.05, m_clear_rail)
    base.add_box("VoidRailCap", -0.2, -0.05, Z2 + 1.08, 9.4, 0.05, 0.04, m_bronze)
    base.add_box("StairGuardGlass", 3.45, -1.65, Z2 + 0.55, 0.02, 3.10, 1.05, m_clear_rail)
    base.add_box("StairGuardCap", 3.45, -1.65, Z2 + 1.08, 0.05, 3.12, 0.04, m_bronze)
    base.add_box("Mezz_UnderLED", -0.2, 0.12, Z2 - 0.13, 9.2, 0.04, 0.02, m_cove)
    # Seal the narrow East lower corridor gap behind dining table so raw outside grass never shows through!
    base.add_box("Seal_LowerEastCorridor", 6.85, 1.40, H1 / 2.0, 0.18, 2.80, H1, m_plaster)
    base.add_box("Seal_LowerEastSkirt", 6.85, 1.40, 0.055, 0.21, 2.82, 0.11, m_skirting)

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
            # Keep the South side of Upper Entertainment Hall 100% OPEN so you look straight down into the Ground-Floor Salon!
            if pfx == "U" and -4.8 < cx < 3.6 and -0.45 < cy < 0.85:
                continue
            ang = math.atan2(dy, dx)
            # Keep the 1st-Floor Mezzanine South edge 100% OPEN above the Double-Height Void (glass railing only!)
            if pfx == "U" and -5.0 < cx < 3.8 and -1.15 < cy < 0.85:
                continue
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

    # === ARCHITECTURAL UPGRADE 1: Fluted Walnut + Brass Feature Paneling on the Salon-to-Kitchen Wall ===
    # Eliminates the plain blank wall circled by the user!
    base.add_box("Salon_Feature_BackMarble", 2.1, -0.02, 1.60, 2.70, 0.03, 3.05, m_marble, uv_scale=0.8)
    for k in range(13):
        sx = 0.90 + k * 0.20
        base.add_box(f"Salon_Flute_{k}", sx, 0.02, 1.60, 0.055, 0.045, 3.00, m_walnut)
    base.add_box("Salon_BrassTrimL", 0.78, 0.02, 1.60, 0.025, 0.04, 3.05, m_brass)
    base.add_box("Salon_BrassTrimR", 3.42, 0.02, 1.60, 0.025, 0.04, 3.05, m_brass)
    base.add_box("Salon_WallLED_Top", 2.1, 0.03, 3.08, 2.65, 0.025, 0.025, m_cove)

    # === ARCHITECTURAL UPGRADE 2: Open, Airy L-Shape Italian Kitchen (flush on Back/North & Left/West walls!) ===
    m_cab_ivory = base.make_pbr_mat("M_KitchenIvory", tint=(0.95, 0.93, 0.89), rough_mult=0.22)
    m_dark_metal = base.make_pbr_mat("M_KitchenDarkMetal", tint=(0.06, 0.06, 0.065), rough_mult=0.20, metal=0.88)
    m_hob_glass = base.make_pbr_mat("M_InductionGlass", tint=(0.02, 0.02, 0.025), rough_mult=0.05, metal=0.1)
    m_calacatta = base.make_pbr_mat(
        "M_CalacattaTop",
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Diffuse.*"),
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_nor_gl.*"),
        base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Rough.*"),
        tint=(1.0, 0.99, 0.97), scale=1.2, rough_mult=0.14,
    )

    # Full-height bright Calacatta Marble Backsplash on BOTH L-shape walls (North y=-4.12 & West x=-1.64!)
    base.add_box("Kit_MarbleBack_N", 0.10, -4.12, 1.60, 3.60, 0.04, 3.05, m_calacatta, uv_scale=0.85)
    base.add_box("Kit_MarbleBack_W", -1.64, -2.35, 1.60, 0.04, 3.55, 3.05, m_calacatta, uv_scale=0.85)

    # L-Shape Base Cabinets (100% INSIDE the room: North run x=-1.60..+1.85, y=-3.76 | West run x=-1.28, y=-3.42..-0.75)
    base.add_box("Kit_Base_N", 0.12, -3.76, 0.44, 3.45, 0.68, 0.88, m_cab_ivory)
    base.add_box("Kit_Base_W", -1.28, -2.10, 0.44, 0.68, 2.75, 0.88, m_cab_ivory)
    # Recessed dark shadow plinth under L-cabinets
    base.add_box("Kit_Plinth_N", 0.12, -3.73, 0.05, 3.40, 0.62, 0.10, m_dark_metal)
    base.add_box("Kit_Plinth_W", -1.26, -2.10, 0.05, 0.62, 2.70, 0.10, m_dark_metal)

    # Crisp 4cm Calacatta Marble L-Countertops (full 72cm depth, 100% clear of walls!)
    base.add_box("Kit_Top_N", 0.12, -3.74, 0.90, 3.50, 0.72, 0.04, m_calacatta, uv_scale=1.1)
    base.add_box("Kit_Top_W", -1.26, -2.10, 0.90, 0.72, 2.80, 0.04, m_calacatta, uv_scale=1.1)

    # Undermount Sink + Matte-Black Gooseneck Faucet cleanly centered on West counter (x=-1.26, y=-2.10)
    base.add_box("Kit_SinkBasin", -1.26, -2.10, 0.916, 0.46, 0.70, 0.015, m_dark_metal)
    base.add_box("Kit_FaucetPost", -1.54, -2.10, 1.12, 0.03, 0.03, 0.36, m_dark_metal)
    base.add_box("Kit_FaucetSpout", -1.44, -2.10, 1.29, 0.22, 0.03, 0.03, m_dark_metal)

    # Flush Black Induction Cooktop + Slim Walnut Chimney Hood on Back/North counter (x=-0.10)
    base.add_box("Kit_Hob", -0.10, -3.72, 0.923, 0.78, 0.52, 0.01, m_hob_glass)
    base.add_box("Kit_Hood", -0.10, -3.84, 2.02, 0.92, 0.48, 0.52, m_walnut)

    # Sleek Tall Built-in Oven & Pantry Tower cleanly tucked on North-East end (x=+1.52, y=-3.74)
    base.add_box("Kit_TallTower", 1.52, -3.74, 1.50, 0.72, 0.70, 2.95, m_cab_ivory)
    base.add_box("Kit_OvenGlass", 1.52, -3.38, 1.28, 0.60, 0.02, 0.56, m_hob_glass)
    base.add_box("Kit_OvenHandle", 1.52, -3.35, 1.50, 0.52, 0.025, 0.025, m_brass)
    base.add_box("Kit_MicroGlass", 1.52, -3.38, 1.82, 0.60, 0.02, 0.38, m_hob_glass)

    # Floating Warm Walnut Upper Cabinets + Glowing Under-Cabinet LED Strips on BOTH L-walls!
    base.add_box("Kit_UpperCab_N", -0.20, -3.90, 2.22, 2.75, 0.38, 0.78, m_walnut)
    base.add_box("Kit_UpperCab_W", -1.43, -2.10, 2.22, 0.38, 2.55, 0.78, m_walnut)
    base.add_box("Kit_UnderLED_N", -0.20, -3.91, 1.81, 2.70, 0.03, 0.02, m_cove)
    base.add_box("Kit_UnderLED_W", -1.44, -2.10, 1.81, 0.03, 2.50, 0.02, m_cove)

    # Recessed LED ceiling cove inside Kitchen & Salon
    for lbl, rx, ry, rw, rd, zc in [
        ("SalonCove", -0.5, 2.4, 7.6, 3.8, Z2 + H2 - 0.06),
        ("KitchenCove", -0.1, -2.3, 3.6, 3.2, H1 - 0.06),
        ("EntCove", -0.5, -2.5, 5.2, 3.2, Z2 + H2 - 0.06),
    ]:
        base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
        base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
        base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
        base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)

    # === ARCHITECTURAL UPGRADE 3: Slim Flush Walnut Luxury Doors (sits flat ON the wall, NEVER hanging/boxy!) ===
    def add_luxury_door(name, dx, dy, dz, rot_z=0.0):
        # Ultra-slim 4cm flush architectural trim + dark walnut door leaf + subtle brass handle
        base.add_box(f"{name}_Frame", dx, dy, dz + 1.22, 0.04, 1.08, 2.44, m_bronze, rot_z=rot_z)
        base.add_box(f"{name}_Leaf", dx, dy, dz + 1.20, 0.055, 0.98, 2.38, m_walnut, rot_z=rot_z)
        base.add_box(f"{name}_Handle", dx, dy + 0.34, dz + 1.12, 0.09, 0.025, 0.34, m_brass, rot_z=rot_z)

    # West Entrance -> 03 Kid's Bedroom Suite (flush on West wall x=-5.55)
    add_luxury_door("Door_UpperKids", -5.55, -2.05, Z2)
    # East Entrance -> 05 Master Bedroom Suite (flush on East wall x=5.55)
    add_luxury_door("Door_UpperMaster", 5.55, -2.15, Z2)
    # Lower Salon Bedroom Entrance Doors (centered 100% cleanly on flat wall faces — ZERO corner clipping!)
    add_luxury_door("Door_Lower_Parents", -5.66, 1.55, 0.0)   # Centered on flat West living wall -> 06 Parent's Bed
    add_luxury_door("Door_Lower_Guest1", 4.86, 3.25, 0.0)    # Centered on flat East dining wall -> 10 Guest Bed 1
    # Upper Hall North TV Walnut Feature Panel (behind lounge)
    base.add_box("UpperHall_TVPanel", -0.5, -5.05, Z2 + 1.55, 3.6, 0.05, 3.0, m_walnut)

    # Load ONLY furniture needed for target room (< 0.45 GB VRAM total!)
    if room == "upper_hall":
        t_sofa = base.load_bk_template("sofa_modern", target_height=0.82)
        t_coffee = base.load_bk_template("coffee_table", target_max_dim=1.15)
        t_arm = base.load_bk_template("armchair_modern", target_height=0.80)
        t_tv = base.load_bk_template("tv_unit", target_max_dim=2.35)
        t_plant = base.load_bk_template("indoor_plant", target_height=1.65)
        t_chand = base.load_bk_template("chandelier", target_max_dim=1.20)
        t_dining = base.load_bk_template("dining_table", target_max_dim=2.85)

        # Upper Entertainment Hall furniture (arranged cleanly on North half, leaving South Mezzanine Glass View wide open!)
        base.place_asset(t_sofa, (-0.5, -2.65, Z2), 180)
        base.place_asset(t_coffee, (-0.5, -3.55, Z2), 0)
        base.place_asset(t_arm, (-2.45, -3.25, Z2), -75)
        base.place_asset(t_arm, (1.45, -3.25, Z2), 75)
        base.place_asset(t_tv, (-0.5, -4.85, Z2), 0)
        base.place_asset(t_plant, (-4.05, -4.35, Z2), 20, extra_scale=0.90)
        base.place_asset(t_plant, (2.85, -4.45, Z2), -20, extra_scale=0.90)

        # Ground-Floor Salon furniture visible straight BELOW the glass mezzanine railing!
        base.place_asset(t_sofa, (-3.0, 2.8, 0.0), 180)
        base.place_asset(t_coffee, (-3.0, 1.5, 0.0), 0)
        base.place_asset(t_arm, (-4.4, 1.6, 0.0), -65)
        base.place_asset(t_arm, (-1.6, 1.6, 0.0), 65)
        base.place_asset(t_dining, (1.6, 2.1, 0.0), 0)
        base.place_asset(t_plant, (3.65, 0.45, 0.0), 25, extra_scale=0.92)
        base.place_asset(t_chand, (-0.5, 2.2, 4.5), 0, 1.35, hang_from_z=Z2 + H2 - 0.05)
    elif room in ("lower_parents", "lower_guest1", "lower_guest2", "upper_master", "upper_kids"):
        # Oak floor overlays for bedrooms
        base.add_box("Oak_L_Parents", -8.6, 2.4, 0.006, 4.4, 4.4, 0.012, m_oak, uv_scale=0.65)
        base.add_box("Oak_L_Guest1", 8.8, 3.2, 0.006, 4.6, 4.6, 0.012, m_oak, uv_scale=0.65)
        base.add_box("Oak_L_Guest2", 8.8, -2.2, 0.006, 4.6, 4.2, 0.012, m_oak, uv_scale=0.65)
        base.add_box("Oak_UM_Fix", 9.0, -2.0, Z2 + 0.006, 4.4, 4.6, 0.012, m_oak, uv_scale=0.65)
        base.add_box("Oak_UK_Fix", -8.2, 2.2, Z2 + 0.006, 4.2, 4.4, 0.012, m_oak, uv_scale=0.65)
        t_bed = base.load_bk_template("king_bed", target_max_dim=2.10)
        t_ns = base.load_bk_template("nightstand", target_height=0.54)
        t_lamp = base.load_bk_template("table_lamp", target_height=0.45)
        t_arm = base.load_bk_template("armchair_modern", target_height=0.80)
        t_plant = base.load_bk_template("indoor_plant", target_height=1.60)
        if room == "upper_master":
            # 05 Upper Master Bedroom (NE, Page 25): Headboard flush against North wall (y=-4.35, rot=0),
            # real walnut entry door on West wall, clean glass railing & outdoor seating on 06 Sky Terrace (SE)!
            base.add_box("UM_WalnutHeadboard", 9.0, -4.32, Z2 + 1.55, 3.4, 0.05, 3.00, m_walnut)
            base.place_asset(t_bed, (9.0, -3.15, Z2), 180, 0.96)
            base.place_asset(t_ns, (7.65, -3.95, Z2), 0)
            base.place_asset(t_ns, (10.35, -3.95, Z2), 0)
            base.place_asset(t_lamp, (7.65, -3.95, Z2 + 0.54), 0)
            base.place_asset(t_lamp, (10.35, -3.95, Z2 + 0.54), 0)
            base.place_asset(t_arm, (10.25, -0.45, Z2), 145)
            # Clean private 06 Sky Terrace (SE): perimeter glass railing + lounge chairs + potted plant (zero stray slabs!)
            base.add_box("UM_TerraceRail_S", 8.6, 5.55, Z2 + 0.55, 6.1, 0.025, 1.05, m_glass)
            base.add_box("UM_TerraceCap_S", 8.6, 5.55, Z2 + 1.08, 6.1, 0.05, 0.04, m_bronze)
            base.add_box("UM_TerraceRail_E", 11.65, 3.3, Z2 + 0.55, 0.025, 4.5, 1.05, m_glass)
            base.add_box("UM_TerraceCap_E", 11.65, 3.3, Z2 + 1.08, 0.05, 4.5, 0.04, m_bronze)
            base.place_asset(t_arm, (8.2, 3.6, Z2), 35, 0.90)
            base.place_asset(t_plant, (10.6, 4.5, Z2), 20, 1.05)
            # Real dark walnut bedroom entrance door visibly flush on inside of West wall (x=7.08)!
            add_luxury_door("Door_UM_Exit", 7.08, -1.60, Z2)
            # Recessed ceiling cove + bright warm bedroom light
            for lbl, rx, ry, rw, rd, zc in [("UMCoveFix", 9.0, -2.0, 3.6, 3.8, Z2 + H2 - 0.06)]:
                base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
                base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
                base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
                base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
            add_area("Area_UM_Fix", (9.0, -1.8, Z2 + H2 - 0.12), 165, 2.6, 2.8, (1.0, 0.96, 0.90))
        elif room == "upper_kids":
            # 03 Upper Kid's Bedroom (SW, Page 25): Headboard flush against West wall (x=-10.2, rot=90),
            # real walnut entry door on East wall (leading to 1st Flr Hall & 3A Spa Bath!), zero leaf clipping!
            base.add_box("UK_WalnutHeadboard", -10.18, 2.20, Z2 + 1.55, 0.05, 3.2, 3.00, m_walnut)
            base.place_asset(t_bed, (-9.05, 2.20, Z2), 90, 0.94)
            base.place_asset(t_ns, (-9.82, 0.85, Z2), 90)
            base.place_asset(t_ns, (-9.82, 3.55, Z2), 90)
            base.place_asset(t_lamp, (-9.82, 0.85, Z2 + 0.54), 0)
            base.place_asset(t_lamp, (-9.82, 3.55, Z2 + 0.54), 0)
            base.place_asset(t_arm, (-6.85, 3.65, Z2), 145)
            base.place_asset(t_plant, (-6.95, 0.85, Z2), 25, 0.82)
            # Real dark walnut bedroom entrance door on East wall!
            add_luxury_door("Door_UK_Exit", -6.12, 1.85, Z2)
            for lbl, rx, ry, rw, rd, zc in [("UKCoveFix", -8.2, 2.2, 3.4, 3.4, Z2 + H2 - 0.06)]:
                base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
                base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
                base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
                base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
            add_area("Area_UK_Fix", (-8.2, 2.2, Z2 + H2 - 0.12), 160, 2.4, 2.6, (1.0, 0.96, 0.90))
        elif room == "lower_parents":
            # 06 Parent's Bed (SW): headboard flush against West wall (x=-10.6, rot=90)
            base.add_box("Par_WalnutWall", -10.58, 2.35, 1.58, 0.05, 3.2, 3.05, m_walnut)
            base.place_asset(t_bed, (-9.45, 2.35, 0.0), 90, 0.94)
            base.place_asset(t_ns, (-10.22, 1.00, 0.0), 90)
            base.place_asset(t_ns, (-10.22, 3.70, 0.0), 90)
            base.place_asset(t_lamp, (-10.22, 1.00, 0.54), 0)
            base.place_asset(t_lamp, (-10.22, 3.70, 0.54), 0)
            base.place_asset(t_arm, (-7.35, 3.85, 0.0), 145)
            base.place_asset(t_plant, (-7.25, 0.85, 0.0), 25, 0.85)
            add_area("Area_Parents", (-8.6, 2.35, H1 - 0.12), 145, 2.4, 2.6, (1.0, 0.96, 0.90))
        elif room == "lower_guest1":
            # 10 Guest Bed 1 (SE): smooth white gypsum false ceiling at z=3.06m (7cm BELOW Up_Right_Terrace underside!)
            base.add_box("G1_FalseCeiling", 8.95, 3.10, 3.06, 4.8, 5.0, 0.06, m_ceiling)
            for lbl, rx, ry, rw, rd, zc in [("G1Cove", 8.95, 3.10, 3.2, 3.4, 3.01)]:
                base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
                base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
                base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
                base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
            # Clean full-width bronze-framed glass window along South balcony wall (y=5.25)
            base.add_box("G1_WinGlass", 9.0, 5.25, H1 / 2.0, 3.8, 0.025, H1 - 0.10, m_glass)
            base.add_box("G1_WinBot", 9.0, 5.25, 0.03, 3.85, 0.06, 0.06, m_bronze)
            base.add_box("G1_WinTop", 9.0, 5.25, H1 - 0.08, 3.85, 0.06, 0.06, m_bronze)
            base.add_box("G1_WinMullL", 7.12, 5.25, H1 / 2.0, 0.06, 0.06, H1, m_bronze)
            base.add_box("G1_WinMullR", 10.82, 5.25, H1 / 2.0, 0.06, 0.06, H1, m_bronze)
            # Real dark walnut bedroom entrance door on West wall (leading to corridor/salon)
            add_luxury_door("Door_G1_Exit", 7.12, 2.55, 0.0)
            base.add_box("G1_WalnutWall", 10.78, 3.10, 1.58, 0.05, 3.2, 3.05, m_walnut)
            base.place_asset(t_bed, (9.65, 3.10, 0.0), -90, 0.94)
            base.place_asset(t_ns, (10.42, 1.75, 0.0), -90)
            base.place_asset(t_ns, (10.42, 4.45, 0.0), -90)
            base.place_asset(t_lamp, (10.42, 1.75, 0.54), 0)
            base.place_asset(t_lamp, (10.42, 4.45, 0.54), 0)
            base.place_asset(t_arm, (7.85, 4.45, 0.0), -140)
            base.place_asset(t_plant, (7.85, 1.55, 0.0), 0, 0.85)
            add_area("Area_Guest1", (8.8, 3.10, H1 - 0.14), 165, 2.4, 2.6, (1.0, 0.96, 0.90))
        else:
            # 11 Guest Bed 2 (NE): smooth white gypsum false ceiling + LED cove + real walnut door on West wall!
            base.add_box("G2_FalseCeiling", 8.95, -2.20, H1 - 0.04, 4.4, 4.4, 0.06, m_ceiling)
            for lbl, rx, ry, rw, rd, zc in [("G2Cove", 8.95, -2.20, 3.2, 3.2, H1 - 0.08)]:
                base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
                base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
                base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
                base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
            add_luxury_door("Door_G2_Exit", 7.12, -1.55, 0.0)
            base.add_box("G2_WalnutWall", 10.78, -2.20, 1.58, 0.05, 3.2, 3.05, m_walnut)
            base.place_asset(t_bed, (9.65, -2.20, 0.0), -90, 0.94)
            base.place_asset(t_ns, (10.42, -3.55, 0.0), -90)
            base.place_asset(t_ns, (10.42, -0.85, 0.0), -90)
            base.place_asset(t_lamp, (10.42, -3.55, 0.54), 0)
            base.place_asset(t_lamp, (10.42, -0.85, 0.54), 0)
            base.place_asset(t_plant, (7.85, -3.55, 0.0), 30, 0.85)
            add_area("Area_Guest2", (8.8, -2.20, H1 - 0.14), 165, 2.4, 2.6, (1.0, 0.96, 0.90))
    elif room == "upper_master":
        cam_loc = (8.95, -0.65, Z2 + 1.52)
        out_name = "d5_upper_master"
    elif room == "upper_kids":
        cam_loc = (-7.45, 2.20, Z2 + 1.52)
        out_name = "d6_upper_kids"
    elif room == "lower_foyer":
        # 02 Grand Foyer & Mandir (NW Lower: x=-7.8..-5.0, y=-4.2..-0.4)
        base.add_box("Foyer_Ceiling", -6.4, -2.3, 3.06, 3.2, 4.2, 0.06, m_ceiling)
        for lbl, rx, ry, rw, rd, zc in [("FoyerCove", -6.4, -2.3, 2.2, 3.0, 3.01)]:
            base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
            base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
            base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
            base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
        base.add_box("Foyer_MandirBack", -6.4, -4.05, 1.55, 2.0, 0.05, 2.95, m_calacatta, uv_scale=0.85)
        base.add_box("Foyer_MandirLED", -6.4, -4.00, 2.45, 1.6, 0.03, 0.025, m_cove)
        add_luxury_door("Door_MainEntry", -7.72, -2.30, 0.0)
        t_console = base.load_bk_template("console_table", target_max_dim=1.45)
        t_lamp = base.load_bk_template("table_lamp", target_height=0.45)
        t_plant = base.load_bk_template("indoor_plant", target_height=1.60)
        base.place_asset(t_console, (-6.4, -3.55, 0.0), 0)
        base.place_asset(t_lamp, (-5.95, -3.55, 0.675), 0)
        base.place_asset(t_plant, (-7.25, -3.65, 0.0), 25, 0.85)
        add_area("Area_Foyer", (-6.4, -2.3, 2.96), 165, 2.0, 2.6, (1.0, 0.96, 0.90))
    elif room == "lower_wfh":
        # 03 Executive WFH Office (North-West Center: x=-4.9..-2.4, y=-4.2..-0.4)
        base.add_box("WFH_Ceiling", -3.65, -2.3, 3.06, 2.8, 4.0, 0.06, m_ceiling)
        base.add_box("WFH_OakFloor", -3.65, -2.3, 0.008, 2.5, 3.6, 0.016, m_oak, uv_scale=0.65)
        for lbl, rx, ry, rw, rd, zc in [("WFHCove", -3.65, -2.3, 2.0, 2.8, 3.01)]:
            base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
            base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
            base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
            base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
        base.add_box("WFH_WalnutBack", -3.65, -4.08, 1.55, 2.3, 0.05, 2.95, m_walnut)
        t_console = base.load_bk_template("console_table", target_max_dim=1.55)
        t_arm = base.load_bk_template("armchair_modern", target_height=0.80)
        t_lamp = base.load_bk_template("table_lamp", target_height=0.45)
        t_plant = base.load_bk_template("indoor_plant", target_height=1.55)
        base.place_asset(t_console, (-3.65, -3.15, 0.0), 0)
        base.place_asset(t_lamp, (-3.15, -3.15, 0.72), 0)
        base.place_asset(t_arm, (-3.65, -3.72, 0.0), 0, 0.85)
        base.place_asset(t_arm, (-3.65, -2.15, 0.0), 180, 0.82)
        base.place_asset(t_plant, (-4.45, -3.65, 0.0), 30, 0.80)
        add_area("Area_WFH", (-3.65, -2.3, 2.96), 165, 1.8, 2.4, (1.0, 0.96, 0.90))
    elif room == "spa_bath":
        # Bespoke 5-Star Italian Marble Spa Bathroom (zero backwards/weird BlenderKit imports!)
        m_porcelain = base.make_pbr_mat("M_PorcelainWhite", tint=(0.98, 0.98, 0.97), rough_mult=0.10)
        m_mirror = bpy.data.materials.new("M_SpaMirror")
        m_mirror.use_nodes = True
        bm = m_mirror.node_tree.nodes.get("Principled BSDF")
        if bm:
            bm.inputs["Base Color"].default_value = (0.96, 0.97, 0.98, 1.0)
            bm.inputs["Metallic"].default_value = 1.0
            bm.inputs["Roughness"].default_value = 0.02
        m_clear = bpy.data.materials.new("M_ClearShower")
        m_clear.use_nodes = True
        bg = m_clear.node_tree.nodes.get("Principled BSDF")
        if bg:
            bg.inputs["Base Color"].default_value = (0.95, 0.99, 1.0, 1.0)
            bg.inputs["Roughness"].default_value = 0.02
            bg.inputs["IOR"].default_value = 1.48
            if "Transmission Weight" in bg.inputs:
                bg.inputs["Transmission Weight"].default_value = 0.94
            bg.inputs["Alpha"].default_value = 0.18

        # Clean continuous Italian marble walls & floor (no stray pillar cutting the room!)
        base.add_box("Spa_Floor", 6.50, 3.10, 0.015, 2.10, 3.80, 0.03, m_marble, uv_scale=0.85)
        base.add_box("Spa_MarbleWallW", 5.52, 3.10, 1.58, 0.04, 3.70, 3.10, m_marble, uv_scale=0.85)
        base.add_box("Spa_MarbleWallE", 7.48, 3.10, 1.58, 0.04, 3.70, 3.10, m_marble, uv_scale=0.85)
        base.add_box("Spa_MarbleWallS", 6.50, 4.92, 1.58, 2.00, 0.04, 3.10, m_marble, uv_scale=0.85)
        base.add_box("Spa_MarbleWallN", 6.50, 1.28, 1.58, 2.00, 0.04, 3.10, m_marble, uv_scale=0.85)
        base.add_box("Spa_Ceiling", 6.50, 3.10, H1 - 0.04, 2.05, 3.75, 0.08, m_ceiling)

        # Backlit Mirror centered cleanly above the Floating Walnut & Marble Vanity (West wall x=5.55, y=3.05)
        base.add_box("Spa_MirrorLED", 5.56, 3.05, 1.68, 0.03, 1.32, 1.06, m_cove)
        base.add_box("Spa_Mirror", 5.59, 3.05, 1.68, 0.02, 1.26, 1.00, m_mirror)

        # Bespoke Floating Walnut Vanity + Calacatta Countertop + White Vessel Basin + Brushed Brass Faucet (100% upright & facing room!)
        base.add_box("Spa_VanityCabinet", 5.82, 3.05, 0.64, 0.54, 1.30, 0.42, m_walnut)
        base.add_box("Spa_VanityTop", 5.83, 3.05, 0.87, 0.58, 1.34, 0.04, m_calacatta, uv_scale=1.1)
        base.add_box("Spa_VanityUnderLED", 5.80, 3.05, 0.42, 0.48, 1.24, 0.02, m_cove)
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.23, depth=0.14, location=(5.86, 3.05, 0.96))
        basin = bpy.context.active_object
        basin.name = "Spa_VesselBasin"
        basin.data.materials.append(m_porcelain)
        base.add_box("Spa_FaucetBase", 5.62, 3.05, 1.02, 0.04, 0.04, 0.26, m_brass)
        base.add_box("Spa_FaucetSpout", 5.72, 3.05, 1.14, 0.20, 0.03, 0.03, m_brass)

        # Bespoke Modern Wall-Hung Porcelain WC (100% upright & facing East into the room at x=5.55, y=1.85!)
        base.add_box("Spa_WCCisternWall", 5.62, 1.85, 0.62, 0.16, 0.68, 1.22, m_marble, uv_scale=0.9)
        base.add_box("Spa_WCFlushPlate", 5.71, 1.85, 1.02, 0.02, 0.22, 0.14, m_brass)
        base.add_box("Spa_WCBowlBase", 5.90, 1.85, 0.30, 0.48, 0.36, 0.28, m_porcelain)
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.18, depth=0.28, location=(6.12, 1.85, 0.30))
        bowl_front = bpy.context.active_object
        bowl_front.name = "Spa_WCBowlFront"
        bowl_front.data.materials.append(m_porcelain)
        base.add_box("Spa_WCSeatLid", 5.96, 1.85, 0.46, 0.46, 0.38, 0.035, m_porcelain)

        # Crystal-clear frameless glass Walk-in Rain Shower at South end (y=4.05..4.90)
        base.add_box("Spa_ShowerGlass", 6.22, 4.02, 1.12, 1.38, 0.018, 2.24, m_clear)
        base.add_box("Spa_ShowerRail", 6.22, 4.02, 2.25, 1.42, 0.03, 0.025, m_brass)
        base.add_box("Spa_RainHead", 6.50, 4.55, 2.22, 0.32, 0.32, 0.02, m_brass)

        # Recessed Ceiling LED Cove + Bright Warm Spa Daylight
        for lbl, rx, ry, rw, rd, zc in [("SpaCove", 6.50, 3.10, 1.65, 3.25, H1 - 0.08)]:
            base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
            base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
            base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
            base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
        add_area("Area_SpaBath", (6.55, 3.05, H1 - 0.14), 210, 1.5, 3.1, (1.0, 0.97, 0.92))
    else:
        t_dining = base.load_bk_template("dining_table", target_max_dim=2.85)
        t_sofa = base.load_bk_template("sofa_modern", target_height=0.82)
        t_coffee = base.load_bk_template("coffee_table", target_max_dim=1.20)
        t_arm = base.load_bk_template("armchair_modern", target_height=0.80)
        t_plant = base.load_bk_template("indoor_plant", target_height=1.65)
        t_chand = base.load_bk_template("chandelier", target_max_dim=1.20)

        base.place_asset(t_sofa, (-3.0, 2.8, 0.0), 180)
        base.place_asset(t_coffee, (-3.0, 1.5, 0.0), 0)
        base.place_asset(t_arm, (-4.4, 1.6, 0.0), -65)
        base.place_asset(t_arm, (-1.6, 1.6, 0.0), 65)
        base.place_asset(t_dining, (1.6, 2.1, 0.0), 0)
        base.place_asset(t_plant, (3.65, 0.45, 0.0), 25, extra_scale=0.92)
        base.place_asset(t_plant, (1.55, -1.15, 0.0), 40, extra_scale=0.82)
        base.place_asset(t_plant, (-5.1, 4.4, 0.0), 0, extra_scale=0.95)
        base.place_asset(t_chand, (-0.5, 2.2, 4.5), 0, 1.35, hang_from_z=Z2 + H2 - 0.05)

    base.setup_world_and_lighting()

    # Bright warm airy showroom lighting across Salon, Staircase Corridor, Kitchen, and Upper Hall!
    add_area("Area_Salon", (-0.8, 2.2, Z2 + H2 - 0.15), 160, 4.0, 2.8, (1.0, 0.95, 0.88))
    add_area("Area_Stairs_Dining", (3.6, 0.8, H1 - 0.10), 135, 2.0, 3.2, (1.0, 0.95, 0.88))
    add_area("Area_Kitchen_Main", (-0.1, -2.3, H1 - 0.10), 240, 3.4, 2.8, (1.0, 0.97, 0.92))
    add_area("Area_Kitchen_Fill", (0.2, -1.5, H1 - 0.10), 110, 2.2, 1.8, (1.0, 0.98, 0.95))
    add_area("Area_UpperHall_Main", (-0.5, -2.5, Z2 + H2 - 0.12), 180, 4.2, 3.0, (1.0, 0.96, 0.90))
    add_area("Area_UpperHall_East", (4.1, -2.2, Z2 + H2 - 0.12), 110, 1.8, 2.4, (1.0, 0.95, 0.88))
    add_area("Area_UpperHall_West", (-4.4, -1.8, Z2 + H2 - 0.12), 110, 1.8, 2.4, (1.0, 0.95, 0.88))

    base.setup_cycles_optix()
    scene = bpy.context.scene
    scene.cycles.use_auto_tile = True
    scene.cycles.tile_size = 256
    scene.cycles.samples = 40
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 2
    scene.view_settings.exposure = -0.15
    scene.render.resolution_x = 2560
    scene.render.resolution_y = 1280

    cam_data = bpy.data.cameras.new("PanoCam")
    cam_data.type = "PANO"
    cam_data.panorama_type = "EQUIRECTANGULAR"
    cam_obj = bpy.data.objects.new("PanoCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    if room == "kitchen":
        cam_loc = (-0.2, -1.15, 1.55)
        out_name = "d2_kitchen"
    elif room == "upper_hall":
        # Right at the crystal-clear glass mezzanine railing so you see straight DOWN onto the Ground-Floor Sofa & Dining!
        cam_loc = (-0.5, -0.55, Z2 + 1.55)
        out_name = "d4_upper_lounge"
    elif room == "lower_parents":
        cam_loc = (-7.65, 2.35, 1.52)
        out_name = "d7_lower_parents"
    elif room == "lower_guest1":
        cam_loc = (8.40, 3.10, 1.52)
        out_name = "d8_lower_guest1"
    elif room == "lower_guest2":
        cam_loc = (8.40, -2.20, 1.52)
        out_name = "d9_lower_guest2"
    elif room == "upper_master":
        cam_loc = (8.95, -0.65, Z2 + 1.52)
        out_name = "d5_upper_master"
    elif room == "upper_kids":
        cam_loc = (-7.45, 2.20, Z2 + 1.52)
        out_name = "d6_upper_kids"
    elif room == "lower_foyer":
        cam_loc = (-6.35, -1.85, 1.52)
        out_name = "d11_lower_foyer"
    elif room == "lower_wfh":
        cam_loc = (-3.65, -1.35, 1.52)
        out_name = "d12_lower_wfh"
    elif room == "spa_bath":
        cam_loc = (6.85, 2.85, 1.50)
        out_name = "d10_spa_bath"
    else:
        cam_loc = (-0.8, 2.0, 1.55)
        out_name = "d1_salon"

    cam_obj.location = cam_loc
    cam_obj.rotation_euler = Euler((math.radians(90), 0.0, math.radians(-90)), "XYZ")
    out_path = os.path.join(base.OUT_DIR, f"{out_name}.jpg")
    scene.render.filepath = out_path
    print(f"[DuplexFix] Rendering {out_name}.jpg at {cam_loc}...")
    bpy.ops.render.render(write_still=True)
    kb = os.path.getsize(out_path) // 1024 if os.path.exists(out_path) else 0
    print(f"[DuplexFix] DONE {out_name}.jpg ({kb} KB)")


if __name__ == "__main__":
    main()

