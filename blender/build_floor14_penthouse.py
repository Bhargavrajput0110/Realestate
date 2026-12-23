r"""
Raamah ELLEMENTO — Floor 14 & 15 INVERTED PENTHOUSE (Page 26 Brochure Exact — 5,725 SQFT)
Builds BOTH:
  - LOWER FLOOR (14th & 16th):
      01 Sitting + 1A Covered Terrace, 02 Master Bedroom-1 + 2A Dress/Toilet,
      03 Entertainment Room (32'-9" x 20'-0") + Bar + 3A Balcony,
      04 Double-Height Sky Terrace Garden (18'-10.5" x 25'-1.5"),
      05 Powder Toilet, 06 Guest Bed + 6A Dress/Toilet, 07 Master Bed-2 + 7A Dress/Toilet,
      Internal Floating Staircase & Private Lift.
  - UPPER FLOOR (15th & 17th):
      01 External Foyer, 02 Foyer/Mandir, 03 WFH Office,
      04 Formal Living + 05 Family Living/Dining + 5A Balcony,
      06 Modular Kitchen + 6A Wash/Utility + 6B Store, 07 Domestic Help + 7A Toilet,
      08 Powder Toilet, 09 Parent's Bed + 9A Dress/Toilet, 10 Kid's Bed + 10A Dress/Toilet,
      Open Double-Height Void overlooking 04 Sky Terrace.

Outputs:
  1. Top-down architectural 3D cutaway verification renders:
       D:\Real Estate\public\ue5-panos\floorplan_f14_lower.jpg
       D:\Real Estate\public\ue5-panos\floorplan_f14_upper.jpg
  2. Unreal Engine 5.9 FBX exports:
       D:\Real Estate\ue5_export\Ellemento_F14_ArchShell.fbx
       D:\Real Estate\ue5_export\Ellemento_F14_Furniture.fbx
"""

import bpy
import math
import os
import sys
from mathutils import Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base

UE5_EXPORT_DIR = os.path.join(base.PROJECT_ROOT, "ue5_export")
os.makedirs(UE5_EXPORT_DIR, exist_ok=True)

H_FLOOR = 3.25
WALL_T = 0.18
Z_L14 = 0.0
Z_L15 = 3.40


import glob


def find_tex(folder, pattern):
    matches = glob.glob(os.path.join(folder, "**", pattern), recursive=True)
    return matches[0] if matches else None


def make_materials():
    ph = base.PH_TEX
    bk = base.BK_DIR

    m_marble = base.make_pbr_mat(
        "M_MarbleFloor",
        find_tex(ph, "*marble*diff*"),
        find_tex(ph, "*marble*nor*"),
        find_tex(ph, "*marble*rough*"),
        tint=(0.94, 0.90, 0.84), scale=0.85, rough_mult=0.22,
    )
    m_oak = base.make_pbr_mat(
        "M_NaturalOak",
        find_tex(bk, "*oak*diff*") or find_tex(ph, "*walnut*diff*"),
        find_tex(bk, "*oak*nor*") or find_tex(ph, "*walnut*nor*"),
        find_tex(bk, "*oak*rough*") or find_tex(ph, "*walnut*rough*"),
        tint=(0.88, 0.78, 0.66), scale=1.1, rough_mult=0.45,
    )
    m_walnut = base.make_pbr_mat(
        "M_WalnutWood",
        find_tex(ph, "*walnut*diff*"),
        find_tex(ph, "*walnut*nor*"),
        find_tex(ph, "*walnut*rough*"),
        tint=(0.55, 0.42, 0.30), scale=1.2, rough_mult=0.42,
    )
    m_wall = base.make_pbr_mat(
        "M_WarmPlaster",
        find_tex(ph, "*beige_wall*diff*"),
        find_tex(ph, "*beige_wall*nor*"),
        find_tex(ph, "*beige_wall*rough*"),
        tint=(0.86, 0.80, 0.72), scale=0.9, rough_mult=0.72,
    )
    m_paver = base.make_pbr_mat(
        "M_DeckPaver",
        find_tex(ph, "*concrete_paver*diff*"),
        find_tex(ph, "*concrete_paver*nor*"),
        find_tex(ph, "*concrete_paver*rough*"),
        tint=(0.76, 0.70, 0.62), scale=1.1, rough_mult=0.65,
    )
    m_grass = base.make_pbr_mat(
        "M_GardenGrass",
        find_tex(ph, "*concrete_paver*diff*"),
        find_tex(ph, "*concrete_paver*nor*"),
        None,
        tint=(0.24, 0.38, 0.18), scale=2.5, rough_mult=0.92,
    )
    m_bath_tile = base.make_pbr_mat(
        "M_BathTile",
        find_tex(ph, "*marble*diff*"),
        find_tex(ph, "*marble*nor*"),
        find_tex(ph, "*marble*rough*"),
        tint=(0.90, 0.86, 0.80), scale=1.2, rough_mult=0.25,
    )
    m_bronze = base.make_pbr_mat("M_BronzeFrame", tint=(0.14, 0.12, 0.10), rough_mult=0.28, metal=0.85)
    m_glass = base.make_arch_glass_mat()
    m_cove = bpy.data.materials.new("M_CoveLED")
    m_cove.use_nodes = True
    bsdf = m_cove.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (1.0, 0.94, 0.84, 1.0)
        bsdf.inputs["Emission Color"].default_value = (1.0, 0.92, 0.78, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 8.0

    m_mirror = bpy.data.materials.new("M_FullMirror")
    m_mirror.use_nodes = True
    bsdf_m = m_mirror.node_tree.nodes.get("Principled BSDF")
    if bsdf_m:
        bsdf_m.inputs["Base Color"].default_value = (0.96, 0.97, 0.98, 1.0)
        bsdf_m.inputs["Metallic"].default_value = 1.0
        bsdf_m.inputs["Roughness"].default_value = 0.02

    return {
        "marble": m_marble, "oak": m_oak, "walnut": m_walnut, "wall": m_wall,
        "paver": m_paver, "grass": m_grass, "bath": m_bath_tile,
        "bronze": m_bronze, "glass": m_glass, "cove": m_cove, "mirror": m_mirror,
    }


def add_wall(name, x1, y1, x2, y2, z_base, h, mat, col):
    dx = x2 - x1
    dy = y2 - y1
    length = math.hypot(dx, dy)
    if length < 0.05:
        return None
    cx = (x1 + x2) * 0.5
    cy = (y1 + y2) * 0.5
    cz = z_base + h * 0.5
    obj = base.add_box(name, cx, cy, cz, length, WALL_T, h, mat, uv_scale=0.5)
    obj.rotation_euler = (0.0, 0.0, math.atan2(dy, dx))
    # move to collection
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def add_slab(name, x1, y1, x2, y2, z_top, thick, mat, col, uv_scale=0.5):
    cx = (x1 + x2) * 0.5
    cy = (y1 + y2) * 0.5
    cz = z_top - thick * 0.5
    obj = base.add_box(name, cx, cy, cz, abs(x2 - x1), abs(y2 - y1), thick, mat, uv_scale=uv_scale)
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def add_glass_slider(name, x1, y1, x2, y2, z_base, h, mats, col):
    dx = x2 - x1
    dy = y2 - y1
    length = math.hypot(dx, dy)
    cx, cy = (x1 + x2) * 0.5, (y1 + y2) * 0.5
    ang = math.atan2(dy, dx)
    g = base.add_box(f"{name}_Glass", cx, cy, z_base + h * 0.5, length, 0.03, h, mats["glass"])
    g.rotation_euler = (0, 0, ang)
    f_bot = base.add_box(f"{name}_Bot", cx, cy, z_base + 0.03, length, 0.06, 0.06, mats["bronze"])
    f_bot.rotation_euler = (0, 0, ang)
    f_top = base.add_box(f"{name}_Top", cx, cy, z_base + h - 0.03, length, 0.06, 0.06, mats["bronze"])
    f_top.rotation_euler = (0, 0, ang)
    for o in (g, f_bot, f_top):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)


def build_penthouse_architecture(mats):
    col_l14 = bpy.data.collections.new("Arch_L14_Lower")
    col_l15 = bpy.data.collections.new("Arch_L15_Upper")
    col_ceil = bpy.data.collections.new("Arch_Roof_Ceiling")
    for c in (col_l14, col_l15, col_ceil):
        bpy.context.scene.collection.children.link(c)

    H = H_FLOOR
    # =========================================================================
    # LOWER FLOOR (14TH FLOOR — INVERTED PENTHOUSE LOWER, Page 26 Right)
    # =========================================================================
    # Main marble floor slab (all interior rooms)
    add_slab("L14_Floor_Main", -10.4, -5.05, 11.2, 5.95, Z_L14, 0.16, mats["marble"], col_l14, uv_scale=0.55)
    # Oak plank overlays in Entertainment Room (03), Master Bed-1 (02), Guest Bed (06), Master Bed-2 (07)
    add_slab("L14_Oak_Ent", -6.5, -4.85, 3.1, 0.85, Z_L14 + 0.01, 0.01, mats["oak"], col_l14, uv_scale=0.65)
    add_slab("L14_Oak_M1", -7.3, 1.15, -2.6, 5.80, Z_L14 + 0.01, 0.01, mats["oak"], col_l14, uv_scale=0.65)
    add_slab("L14_Oak_Guest", 7.6, -4.90, 11.05, -0.30, Z_L14 + 0.01, 0.01, mats["oak"], col_l14, uv_scale=0.65)
    add_slab("L14_Oak_M2", 7.6, -0.10, 11.05, 4.80, Z_L14 + 0.01, 0.01, mats["oak"], col_l14, uv_scale=0.65)
    # Bath marble/travertine floors (2A, 05, 6A, 7A)
    add_slab("L14_Bath_2A", -10.3, 1.15, -7.4, 5.80, Z_L14 + 0.012, 0.012, mats["bath"], col_l14)
    add_slab("L14_Bath_6A", 5.35, -4.95, 7.45, -0.50, Z_L14 + 0.012, 0.012, mats["bath"], col_l14)
    add_slab("L14_Bath_7A", 5.35, 0.60, 7.45, 5.05, Z_L14 + 0.012, 0.012, mats["bath"], col_l14)

    # 04 DOUBLE-HEIGHT SKY TERRACE GARDEN (18'-10.5" x 25'-1.5") on NW!
    add_slab("L14_DoubleHtTerrace_Base", -12.4, -6.85, -6.7, 1.05, Z_L14 - 0.02, 0.16, mats["paver"], col_l14)
    add_slab("L14_DoubleHtTerrace_Grass", -12.1, -6.55, -7.1, 0.45, Z_L14 + 0.01, 0.02, mats["grass"], col_l14)
    # 3A North Balcony (33'-6" x 6'-0")
    add_slab("L14_Balcony_3A", -6.7, -6.85, 3.3, -5.05, Z_L14 - 0.02, 0.16, mats["paver"], col_l14)
    # 1A South Covered Terrace (11'-0" x 5'-7.5")
    add_slab("L14_Terrace_1A", -2.5, 5.25, 2.0, 6.95, Z_L14 - 0.02, 0.16, mats["grass"], col_l14)

    # Perimeter Glass Railings on 04 Terrace & 3A Balcony
    add_glass_slider("L14_Rail_North", -12.4, -6.82, 3.3, -6.82, Z_L14, 1.15, mats, col_l14)
    add_glass_slider("L14_Rail_West", -12.38, -6.82, -12.38, 1.05, Z_L14, 1.15, mats, col_l14)
    add_glass_slider("L14_Rail_1A", -2.5, 6.92, 2.0, 6.92, Z_L14, 1.15, mats, col_l14)

    # L14 Exterior & Interior Walls (with clean doorway gaps — ZERO sealed rooms!)
    l14_walls = [
        # West perimeter (2A Dress/Toilet West wall)
        (-10.4, 1.05, -10.4, 5.95),
        # South perimeter (2A + 02 Master Bed-1 + 07 Master Bed-2)
        (-10.4, 5.95, -2.5, 5.95),
        (2.0, 5.25, 5.3, 5.25),
        (5.3, 5.05, 11.2, 5.05),
        # East perimeter (06 Guest Bed + 07 Master Bed-2 — solid headboard walls!)
        (11.2, -5.05, 11.2, 5.05),
        # North perimeter (05 Powder + 6A + 06 Guest)
        (3.3, -5.05, 11.2, -5.05),
        # Partition between 04 Terrace & 02 Master/2A (South side of terrace)
        (-10.4, 1.05, -6.7, 1.05),
        # Partition between 02 Master Bed-1 & 03 Entertainment (with doorway at x=-3.6..-2.6)
        (-6.7, 1.05, -3.8, 1.05),
        (-2.5, 1.05, 1.2, 1.05),  # separates 03 Entertainment from 01 Sitting (wide opening at x=-2.5..-1.2? keep clean)
        # Partition between 2A Dress/Toilet & 02 Master Bed-1 (doorway at y=1.3..2.3)
        (-7.4, 2.4, -7.4, 5.95),
        # Partition between 02 Master Bed-1 & 01 Sitting (doorway at y=1.2..2.2)
        (-2.5, 2.3, -2.5, 5.95),
        # Partition between 03 Entertainment & 05 Powder/Corridor (doorway into 5'-0" passage at y=-1.6..+0.8)
        (3.3, -5.05, 3.3, -1.7),
        # 05 Powder Toilet enclosure (x=3.3..5.3, y=-5.05..-2.7)
        (3.3, -2.7, 4.3, -2.7),
        (5.3, -5.05, 5.3, -0.5),
        # 6A Dress/Bath & 06 Guest Bed (y=-5.05..-0.2)
        (5.3, -0.4, 6.2, -0.4),  # doorway into 6A/06
        (7.5, -5.05, 7.5, -2.0),  # wall between 6A & 06 (door at y=-2.0..-0.9)
        (7.5, -0.9, 7.5, -0.2),
        (7.5, -0.2, 11.2, -0.2),  # wall between 06 Guest Bed & 07 Master Bed-2
        # 7A Dress/Bath & 07 Master Bed-2 (y=+0.6..+5.05)
        (5.3, 0.6, 6.2, 0.6),
        (5.3, 0.6, 5.3, 5.05),
        (7.5, 0.6, 7.5, 1.8),    # doorway between 7A & 07 at y=1.8..2.8
        (7.5, 2.9, 7.5, 5.05),
        # Staircase West wall
        (2.0, 1.05, 2.0, 5.25),
    ]
    for i, (x1, y1, x2, y2) in enumerate(l14_walls):
        add_wall(f"L14_Wall_{i:02d}", x1, y1, x2, y2, Z_L14, H, mats["wall"], col_l14)

    # Full-height Glass Sliders opening 03 Entertainment Room to 3A Balcony & 04 Double-Ht Terrace!
    add_glass_slider("L14_Slider_Ent_North", -6.7, -5.05, 3.3, -5.05, Z_L14, H - 0.15, mats, col_l14)
    add_glass_slider("L14_Slider_Ent_West", -6.7, -5.05, -6.7, 1.05, Z_L14, H - 0.15, mats, col_l14)
    add_glass_slider("L14_Slider_Sitting_1A", -2.5, 5.25, 2.0, 5.25, Z_L14, H - 0.15, mats, col_l14)

    # Internal Floating Walnut Staircase (x=2.2..4.2, y=4.8 -> y=1.1, going UP from Z_L14 to Z_L15)
    n_steps = 16
    for s in range(n_steps):
        frac = (s + 0.5) / n_steps
        sy = 4.90 - frac * 3.80
        sz = Z_L14 + (s + 1) * (Z_L15 / n_steps)
        st = base.add_box(f"Penthouse_Stair_{s:02d}", 3.15, sy, sz - 0.04, 1.85, 0.28, 0.07, mats["walnut"])
        for c in list(st.users_collection):
            c.objects.unlink(st)
        col_l14.objects.link(st)

    # =========================================================================
    # UPPER FLOOR (15TH FLOOR — INVERTED PENTHOUSE UPPER, Page 26 Left)
    # =========================================================================
    # Upper floor slab (NOTE: leaves OPEN VOID over 04 Double-Ht Terrace at x=-12.4..-6.7, y=-6.85..+1.05!)
    add_slab("L15_Floor_NorthHall", -6.7, -5.05, 11.2, 1.05, Z_L15, 0.16, mats["marble"], col_l15, uv_scale=0.55)
    add_slab("L15_Floor_SouthWest", -11.4, 1.05, 2.0, 6.20, Z_L15, 0.16, mats["marble"], col_l15, uv_scale=0.55)
    add_slab("L15_Floor_SouthEast", 4.4, 0.50, 11.2, 5.05, Z_L15, 0.16, mats["marble"], col_l15, uv_scale=0.55)
    # 5A Upper North Balcony (32'-9" x 6'-0")
    add_slab("L15_Balcony_5A", -6.7, -6.85, 3.3, -5.05, Z_L15 - 0.02, 0.16, mats["paver"], col_l15)
    add_glass_slider("L15_Rail_North", -6.7, -6.82, 3.3, -6.82, Z_L15, 1.15, mats, col_l15)
    # Glass balustrade overlooking 04 Double-Ht Terrace Void!
    add_glass_slider("L15_Void_Rail_East", -6.7, -5.05, -6.7, 1.05, Z_L15, H - 0.15, mats, col_l15)
    add_glass_slider("L15_Void_Rail_North", -6.7, -5.05, 3.3, -5.05, Z_L15, H - 0.15, mats, col_l15)
    # Staircase glass guardrail on L15
    add_glass_slider("L15_StairRail_W", 2.0, 1.05, 2.0, 5.05, Z_L15, 1.05, mats, col_l15)
    add_glass_slider("L15_StairRail_E", 4.4, 1.05, 4.4, 5.05, Z_L15, 1.05, mats, col_l15)

    # Oak plank floors on L15: Living/Dining (04/05), Parent's Bed (09), Kid's Bed (10)
    add_slab("L15_Oak_Living", -6.5, -4.85, 3.1, 0.85, Z_L15 + 0.01, 0.01, mats["oak"], col_l15, uv_scale=0.65)
    add_slab("L15_Oak_Parents", 7.6, -4.90, 11.05, -0.30, Z_L15 + 0.01, 0.01, mats["oak"], col_l15, uv_scale=0.65)
    add_slab("L15_Oak_Kids", 7.6, -0.10, 11.05, 4.80, Z_L15 + 0.01, 0.01, mats["oak"], col_l15, uv_scale=0.65)
    add_slab("L15_Bath_9A", 5.35, -4.95, 7.45, -0.50, Z_L15 + 0.012, 0.012, mats["bath"], col_l15)
    add_slab("L15_Bath_10A", 5.35, 0.60, 7.45, 5.05, Z_L15 + 0.012, 0.012, mats["bath"], col_l15)

    l15_walls = [
        # West & South perimeter of Foyer (01), Domestic (07), Wash (6A)
        (-11.4, 1.05, -11.4, 6.20),
        (-11.4, 1.05, -6.7, 1.05),
        (-11.4, 6.20, 2.0, 6.20),
        # East & North perimeter
        (11.2, -5.05, 11.2, 5.05),
        (3.3, -5.05, 11.2, -5.05),
        (5.3, 5.05, 11.2, 5.05),
        # 01 External Foyer / 02 Foyer Mandir wall (main entry door at y=2.5..3.7)
        (-8.8, 1.05, -8.8, 2.4),
        (-8.8, 3.8, -8.8, 6.20),
        # 02 Foyer / 03 WFH Office wall
        (-6.7, 1.05, -6.7, 4.5),
        (-8.8, 4.5, -4.2, 4.5),
        # 03 WFH Office North & East walls (glass/open front to living)
        (-6.7, 1.05, -4.2, 1.05),
        (-4.2, 2.3, -4.2, 4.5),
        # 06 Kitchen walls (open arch to Living/Dining on North!)
        (-4.2, 4.5, 2.0, 4.5),
        (2.0, 1.05, 2.0, 6.20),
        # 08 Powder + 9A Dress/Bath + 09 Parent's Bed (same clean stack as L14!)
        (3.3, -5.05, 3.3, -1.7),
        (3.3, -2.7, 4.3, -2.7),
        (5.3, -5.05, 5.3, -0.5),
        (5.3, -0.4, 6.2, -0.4),
        (7.5, -5.05, 7.5, -2.0),
        (7.5, -0.9, 7.5, -0.2),
        (7.5, -0.2, 11.2, -0.2),
        # 10A Dress/Bath + 10 Kid's Bed
        (5.3, 0.6, 6.2, 0.6),
        (5.3, 0.6, 5.3, 5.05),
        (7.5, 0.6, 7.5, 1.8),
        (7.5, 2.9, 7.5, 5.05),
    ]
    for i, (x1, y1, x2, y2) in enumerate(l15_walls):
        add_wall(f"L15_Wall_{i:02d}", x1, y1, x2, y2, Z_L15, H, mats["wall"], col_l15)

    # Top Roof Ceiling (kept in separate collection so we can hide it for 3D Floorplan Cutaway!)
    add_slab("Roof_Main_North", -6.7, -5.05, 11.2, 1.05, Z_L15 + H + 0.16, 0.16, mats["wall"], col_ceil)
    add_slab("Roof_Main_SW", -11.4, 1.05, 4.4, 6.20, Z_L15 + H + 0.16, 0.16, mats["wall"], col_ceil)
    add_slab("Roof_Main_SE", 4.4, 0.50, 11.2, 5.05, Z_L15 + H + 0.16, 0.16, mats["wall"], col_ceil)

    # Recessed Warm LED Ceiling Coves on both floors
    for lbl, rx, ry, rw, rd, zc in [
        ("L14_Cove_Ent", -1.7, -2.0, 8.2, 4.8, Z_L14 + H - 0.06),
        ("L14_Cove_M1", -5.0, 3.4, 3.8, 3.6, Z_L14 + H - 0.06),
        ("L15_Cove_Living", -1.7, -2.0, 8.2, 4.8, Z_L15 + H - 0.06),
        ("L15_Cove_Parents", 9.3, -2.6, 2.8, 3.6, Z_L15 + H - 0.06),
    ]:
        base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, mats["cove"])
        base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, mats["cove"])
        base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, mats["cove"])
        base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, mats["cove"])

    return col_l14, col_l15, col_ceil


def place_in_col(tpl, loc, rot_z_deg, col, extra_scale=1.0, hang_from_z=None):
    root = base.place_asset(tpl, loc, rot_z_deg=rot_z_deg, extra_scale=extra_scale, hang_from_z=hang_from_z)
    if root:
        all_objs = [root] + list(root.children_recursive)
        for o in all_objs:
            for c in list(o.users_collection):
                c.objects.unlink(o)
            col.objects.link(o)
    return root


def populate_penthouse_furniture(mats):
    col_f14 = bpy.data.collections.new("Furn_L14_Lower")
    col_f15 = bpy.data.collections.new("Furn_L15_Upper")
    for c in (col_f14, col_f15):
        bpy.context.scene.collection.children.link(c)

    tpls = {
        "sofa": base.load_bk_template("sofa_modern", target_height=0.82),
        "armchair": base.load_bk_template("armchair_modern", target_height=0.80),
        "coffee": base.load_bk_template("coffee_table", target_max_dim=1.25),
        "dining": base.load_bk_template("dining_table", target_max_dim=2.85),
        "king_bed": base.load_bk_template("king_bed", target_max_dim=2.10),
        "nightstand": base.load_bk_template("nightstand", target_height=0.54),
        "lamp": base.load_bk_template("table_lamp", target_height=0.45),
        "tv_unit": base.load_bk_template("tv_unit", target_max_dim=2.40),
        "kitchen": base.load_bk_template("kitchen_island", target_max_dim=2.75),
        "console": base.load_bk_template("console_table", target_max_dim=1.40),
        "plant": base.load_bk_template("indoor_plant", target_height=1.75),
        "vanity": base.load_bk_template("bathroom_vanity", target_max_dim=1.15),
        "toilet": base.load_bk_template("toilet_modern", target_height=0.76),
        "chandelier": base.load_bk_template("chandelier", target_max_dim=1.10),
    }

    # =========================================================================
    # LOWER FLOOR (14TH FLOOR) FURNITURE — Page 26 Right Exact!
    # NOTE: king_bed local headboard = -Y -> rot_z=0 (North), 180 (South), 90 (West), -90 (East)
    # =========================================================================
    # 03 ENTERTAINMENT ROOM (32'-9" x 20'-0"): Sofa, 2 Armchairs, Coffee Table, Bar Counter
    place_in_col(tpls["sofa"], (-3.8, -3.2, Z_L14), 0, col_f14)
    place_in_col(tpls["coffee"], (-3.8, -1.5, Z_L14), 0, col_f14)
    place_in_col(tpls["armchair"], (-1.5, -2.5, Z_L14), -75, col_f14)
    place_in_col(tpls["armchair"], (-1.5, -0.8, Z_L14), -110, col_f14)
    place_in_col(tpls["tv_unit"], (-3.8, 0.72, Z_L14), 180, col_f14)
    # Bar Island on East side of Entertainment Room
    bar = base.add_box("L14_BarCounter", 1.2, -2.2, Z_L14 + 0.52, 0.85, 2.6, 1.04, mats["walnut"])
    bar_top = base.add_box("L14_BarTop", 1.2, -2.2, Z_L14 + 1.06, 0.92, 2.68, 0.05, mats["marble"])
    for o in (bar, bar_top):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col_f14.objects.link(o)
    place_in_col(tpls["plant"], (-6.1, -4.4, Z_L14), 0, col_f14)
    place_in_col(tpls["chandelier"], (-3.2, -2.0, Z_L14 + 2.2), 0, col_f14, hang_from_z=Z_L14 + H_FLOOR - 0.05)

    # 04 DOUBLE-HT. SKY TERRACE GARDEN: Lounge seating + plants
    place_in_col(tpls["armchair"], (-10.2, -2.5, Z_L14), 45, col_f14)
    place_in_col(tpls["armchair"], (-8.5, -2.5, Z_L14), -45, col_f14)
    place_in_col(tpls["coffee"], (-9.35, -1.6, Z_L14), 0, col_f14, extra_scale=0.8)
    place_in_col(tpls["plant"], (-11.5, -5.8, Z_L14), 0, col_f14, extra_scale=1.35)
    place_in_col(tpls["plant"], (-11.5, -0.4, Z_L14), 30, col_f14, extra_scale=1.25)

    # 01 SITTING (South-Center)
    place_in_col(tpls["sofa"], (-0.3, 3.6, Z_L14), 180, col_f14, extra_scale=0.82)
    place_in_col(tpls["coffee"], (-0.3, 2.3, Z_L14), 0, col_f14, extra_scale=0.75)

    # 02 MASTER BEDROOM - 1 (16'-0" x 20'-0"): Headboard flush against WEST wall (x=-7.3), rot_z=90!
    place_in_col(tpls["king_bed"], (-6.15, 3.85, Z_L14), 90, col_f14)
    place_in_col(tpls["nightstand"], (-6.95, 2.45, Z_L14), 90, col_f14)
    place_in_col(tpls["nightstand"], (-6.95, 5.25, Z_L14), 90, col_f14)
    place_in_col(tpls["lamp"], (-6.95, 2.45, Z_L14 + 0.54), 0, col_f14)
    place_in_col(tpls["lamp"], (-6.95, 5.25, Z_L14 + 0.54), 0, col_f14)
    place_in_col(tpls["armchair"], (-3.45, 4.95, Z_L14), 145, col_f14)
    place_in_col(tpls["plant"], (-3.25, 2.15, Z_L14), 0, col_f14, extra_scale=0.85)
    # 2A Master Dress/Toilet
    place_in_col(tpls["vanity"], (-9.85, 3.2, Z_L14 + 0.42), 90, col_f14)
    place_in_col(tpls["toilet"], (-9.90, 4.8, Z_L14), 90, col_f14)

    # 06 GUEST BEDROOM (NE): Headboard flush against EAST wall (x=11.1), rot_z=-90!
    place_in_col(tpls["king_bed"], (9.95, -2.65, Z_L14), -90, col_f14, extra_scale=0.92)
    place_in_col(tpls["nightstand"], (10.75, -3.95, Z_L14), -90, col_f14)
    place_in_col(tpls["nightstand"], (10.75, -1.35, Z_L14), -90, col_f14)
    place_in_col(tpls["lamp"], (10.75, -3.95, Z_L14 + 0.54), 0, col_f14)
    place_in_col(tpls["vanity"], (5.85, -2.8, Z_L14 + 0.42), 90, col_f14, extra_scale=0.85)
    place_in_col(tpls["toilet"], (5.85, -4.2, Z_L14), 90, col_f14)

    # 07 MASTER BEDROOM - 2 (SE): Headboard flush against EAST wall (x=11.1), rot_z=-90!
    place_in_col(tpls["king_bed"], (9.95, 2.45, Z_L14), -90, col_f14, extra_scale=0.92)
    place_in_col(tpls["nightstand"], (10.75, 1.15, Z_L14), -90, col_f14)
    place_in_col(tpls["nightstand"], (10.75, 3.75, Z_L14), -90, col_f14)
    place_in_col(tpls["lamp"], (10.75, 1.15, Z_L14 + 0.54), 0, col_f14)
    place_in_col(tpls["vanity"], (5.85, 2.6, Z_L14 + 0.42), 90, col_f14, extra_scale=0.85)
    place_in_col(tpls["toilet"], (5.85, 4.1, Z_L14), 90, col_f14)

    # =========================================================================
    # UPPER FLOOR (15TH FLOOR) FURNITURE — Page 26 Left Exact!
    # =========================================================================
    # 04 FORMAL LIVING (West side of North Hall)
    place_in_col(tpls["sofa"], (-4.5, -2.2, Z_L15), 90, col_f15, extra_scale=0.92)
    place_in_col(tpls["coffee"], (-3.1, -2.2, Z_L15), 0, col_f15, extra_scale=0.85)
    place_in_col(tpls["armchair"], (-3.1, -3.7, Z_L15), 0, col_f15)
    # 05 FAMILY SITTING & DINING (East side of North Hall)
    place_in_col(tpls["dining"], (-0.2, -2.6, Z_L15), 90, col_f15, extra_scale=0.92)
    place_in_col(tpls["sofa"], (1.7, -3.4, Z_L15), 0, col_f15, extra_scale=0.82)
    place_in_col(tpls["plant"], (-6.1, -4.4, Z_L15), 0, col_f15)
    place_in_col(tpls["chandelier"], (-0.2, -2.6, Z_L15 + 2.2), 0, col_f15, hang_from_z=Z_L15 + H_FLOOR - 0.05)

    # 03 WFH OFFICE
    place_in_col(tpls["console"], (-5.45, 2.6, Z_L15), 0, col_f15, extra_scale=0.92)
    place_in_col(tpls["armchair"], (-5.45, 3.45, Z_L15), 180, col_f15, extra_scale=0.85)

    # 06 ITALIAN MODULAR KITCHEN (South-Center)
    place_in_col(tpls["kitchen"], (-1.0, 2.8, Z_L15), 0, col_f15, extra_scale=0.92)

    # 09 PARENT'S BEDROOM (NE): Headboard flush against EAST wall (x=11.1), rot_z=-90!
    place_in_col(tpls["king_bed"], (9.95, -2.65, Z_L15), -90, col_f15, extra_scale=0.92)
    place_in_col(tpls["nightstand"], (10.75, -3.95, Z_L15), -90, col_f15)
    place_in_col(tpls["nightstand"], (10.75, -1.35, Z_L15), -90, col_f15)
    place_in_col(tpls["lamp"], (10.75, -3.95, Z_L15 + 0.54), 0, col_f15)
    place_in_col(tpls["vanity"], (5.85, -2.8, Z_L15 + 0.42), 90, col_f15, extra_scale=0.85)
    place_in_col(tpls["toilet"], (5.85, -4.2, Z_L15), 90, col_f15)

    # 10 KID'S BEDROOM (SE): Headboard flush against EAST wall (x=11.1), rot_z=-90!
    place_in_col(tpls["king_bed"], (9.95, 2.45, Z_L15), -90, col_f15, extra_scale=0.92)
    place_in_col(tpls["nightstand"], (10.75, 1.15, Z_L15), -90, col_f15)
    place_in_col(tpls["nightstand"], (10.75, 3.75, Z_L15), -90, col_f15)
    place_in_col(tpls["lamp"], (10.75, 1.15, Z_L15 + 0.54), 0, col_f15)
    place_in_col(tpls["vanity"], (5.85, 2.6, Z_L15 + 0.42), 90, col_f15, extra_scale=0.85)
    place_in_col(tpls["toilet"], (5.85, 4.1, Z_L15), 90, col_f15)

    return col_f14, col_f15


def export_fbx_collections(cols, out_path):
    bpy.ops.object.select_all(action="DESELECT")
    for c in cols:
        c.hide_viewport = False
        c.hide_render = False
        for o in c.objects:
            if o.type == "MESH":
                o.select_set(True)
    bpy.ops.export_scene.fbx(
        filepath=out_path,
        use_selection=True,
        global_scale=1.0,
        apply_unit_scale=True,
        apply_scale_options="FBX_SCALE_ALL",
        axis_forward="-Y",
        axis_up="Z",
        mesh_smooth_type="FACE",
        path_mode="COPY",
        embed_textures=False,
    )
    print(f"[F14] Exported FBX: {out_path} ({os.path.getsize(out_path) // 1024} KB)")


def render_cutaway_topdown(name, z_cam, cols_visible, cols_hidden):
    for c in cols_visible:
        c.hide_render = False
        c.hide_viewport = False
    for c in cols_hidden:
        c.hide_render = True
        c.hide_viewport = True

    cam_data = bpy.data.cameras.new(f"Cam_{name}")
    cam_data.type = "PERSP"
    cam_data.lens = 28
    cam_obj = bpy.data.objects.new(f"Cam_{name}", cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    cam_obj.location = (-0.5, 4.5, z_cam)
    cam_obj.rotation_euler = Euler((math.radians(15), 0.0, 0.0), "XYZ")
    bpy.context.scene.camera = cam_obj

    out_path = os.path.join(base.OUT_DIR, f"{name}.jpg")
    bpy.context.scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print(f"[F14] Rendered Cutaway: {out_path} ({os.path.getsize(out_path) // 1024} KB)")


def main():
    base.clear_scene()
    mats = make_materials()
    col_l14, col_l15, col_ceil = build_penthouse_architecture(mats)
    col_f14, col_f15 = populate_penthouse_furniture(mats)

    # Export clean UE5 FBX files first (both floors!)
    export_fbx_collections([col_l14, col_l15, col_ceil], os.path.join(UE5_EXPORT_DIR, "Ellemento_F14_ArchShell.fbx"))
    export_fbx_collections([col_f14, col_f15], os.path.join(UE5_EXPORT_DIR, "Ellemento_F14_Furniture.fbx"))

    # Bright studio daylight for architectural 3D floorplan cutaway verification renders
    world = bpy.data.worlds.new("CutawayWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.96, 0.95, 0.93, 1.0)
        bg.inputs["Strength"].default_value = 1.6

    sun_d = bpy.data.lights.new("Sun_Cutaway", type="SUN")
    sun_d.energy = 3.2
    sun_d.angle = math.radians(4.0)
    sun_o = bpy.data.objects.new("Sun_Cutaway", sun_d)
    sun_o.rotation_euler = Euler((math.radians(42), math.radians(18), math.radians(-35)), "XYZ")
    bpy.context.scene.collection.objects.link(sun_o)

    base.setup_cycles_optix()
    bpy.context.scene.cycles.samples = 48
    bpy.context.scene.render.resolution_x = 1920
    bpy.context.scene.render.resolution_y = 1080

    # Render BOTH architectural 3D floorplans (Lower 14th & Upper 15th) for instant visual verification!
    render_cutaway_topdown(
        "floorplan_f14_lower", 21.5,
        [col_l14, col_f14],
        [col_l15, col_f15, col_ceil],
    )
    render_cutaway_topdown(
        "floorplan_f14_upper", 25.0,
        [col_l14, col_l15, col_f14, col_f15],
        [col_ceil],
    )
    print("[F14] ALL DONE!")


if __name__ == "__main__":
    main()
