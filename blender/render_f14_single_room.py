r"""
Ultra-Safe Single-Room Photorealistic 4K 360° Renderer for Floor 14-15 Inverted Penthouse (Page 26).
CRITICAL CRASH-PREVENTION:
  - Loads ONLY the 2-4 furniture models visible inside the ONE target room (< 0.5 GB VRAM!).
  - Uses 256px GPU tiling + max 2 CPU threads + 40 OptiX denoised samples (2560x1280 crisp 4K 360°).
  - Exits immediately after 1 room to flush 100% RAM/VRAM.

Usage:
  blender --background --python render_f14_single_room.py -- --room kitchen
  blender --background --python render_f14_single_room.py -- --room wfh
  blender --background --python render_f14_single_room.py -- --room kids
  blender --background --python render_f14_single_room.py -- --room bath9a
"""

import bpy
import math
import os
import sys
from mathutils import Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base
import build_floor14_penthouse as f14


def get_room_arg():
    argv = sys.argv
    if "--room" in argv:
        idx = argv.index("--room")
        if idx + 1 < len(argv):
            return argv[idx + 1].lower()
    return "kitchen"


def add_cove(lbl, rx, ry, rw, rd, zc, mat):
    base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, mat)
    base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, mat)
    base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, mat)
    base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, mat)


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
    print(f"[F14_Single] === Rendering Ultra-Safe Single Room: {room} ===")

    base.clear_scene()
    mats = f14.make_materials()
    col_l14, col_l15, col_ceil = f14.build_penthouse_architecture(mats)
    for c in (col_l14, col_l15, col_ceil):
        c.hide_render = False
        c.hide_viewport = False

    Z15 = f14.Z_L15
    H = f14.H_FLOOR
    cam_loc = (-0.8, 1.8, Z15 + 1.55)
    out_name = "f14_5_upper_kitchen"
    exposure = -0.20

    if room == "kitchen":
        # Load ONLY kitchen + dining (visible through open arch) + plant = tiny VRAM!
        t_kitchen = base.load_bk_template("kitchen_island", target_max_dim=2.95)
        t_dining = base.load_bk_template("dining_table", target_max_dim=2.85)
        t_chandelier = base.load_bk_template("chandelier", target_max_dim=0.95)
        t_plant = base.load_bk_template("indoor_plant", target_height=1.65)

        # Kitchen pushed snugly against South wall (y=4.4) with full Calacatta marble backsplash & under-cabinet LED!
        base.place_asset(t_kitchen, (-1.15, 2.95, Z15), rot_z_deg=0, extra_scale=0.96)
        base.place_asset(t_dining, (-0.2, -2.6, Z15), rot_z_deg=90, extra_scale=0.92)
        base.place_asset(t_chandelier, (-1.15, 2.75, Z15 + 2.3), rot_z_deg=0, hang_from_z=Z15 + H - 0.05)
        base.place_asset(t_plant, (-3.65, 3.95, Z15), rot_z_deg=25, extra_scale=0.88)

        # Full-height Calacatta Marble Backsplash on South kitchen wall + Walnut feature panel on West wall!
        base.add_box("Kitchen_MarbleBacksplash", -1.1, 4.38, Z15 + 1.60, 5.8, 0.04, 3.10, mats["marble"], uv_scale=0.75)
        base.add_box("Kitchen_WalnutPantryWall", -4.08, 2.80, Z15 + 1.60, 0.05, 3.1, 3.10, mats["walnut"], uv_scale=0.85)
        # Warm under-cabinet & backsplash LED strip + full bright ceiling cove!
        base.add_box("Kitchen_BacksplashLED", -1.1, 4.32, Z15 + 1.48, 3.2, 0.03, 0.025, mats["cove"])
        add_cove("L15_Cove_Kitchen", -1.1, 2.75, 5.2, 3.1, Z15 + H - 0.06, mats["cove"])

        # Bright warm showroom kitchen lighting (eliminates dim/dark kitchen!)
        add_area("Area_Kitchen_Main", (-1.1, 2.65, Z15 + H - 0.12), 185, 3.2, 2.2, (1.0, 0.96, 0.90))
        add_area("Area_Kitchen_Island", (-1.1, 1.95, Z15 + H - 0.12), 95, 2.4, 1.2, (1.0, 0.94, 0.86))
        add_area("Area_Living_Fill", (-1.8, -2.2, Z15 + H - 0.12), 120, 3.8, 2.4, (1.0, 0.95, 0.88))

        cam_loc = (-1.10, 1.55, Z15 + 1.52)
        out_name = "f14_5_upper_kitchen"
        exposure = -0.10

    elif room == "wfh":
        # 15F WFH Office (03: x=-6.7..-4.2, y=1.05..4.5)
        t_console = base.load_bk_template("console_table", target_max_dim=1.55)
        t_chair = base.load_bk_template("armchair_modern", target_height=0.80)
        t_lamp = base.load_bk_template("table_lamp", target_height=0.45)
        t_plant = base.load_bk_template("indoor_plant", target_height=1.60)

        # Warm oak floor overlay + walnut bookshelf accent wall behind executive desk
        base.add_box("L15_Oak_WFH", -5.45, 2.75, Z15 + 0.008, 2.45, 3.35, 0.016, mats["oak"], uv_scale=0.65)
        base.add_box("WFH_WalnutAccent", -5.45, 4.38, Z15 + 1.60, 2.35, 0.05, 3.10, mats["walnut"], uv_scale=0.85)
        base.place_asset(t_console, (-5.45, 3.25, Z15), rot_z_deg=0, extra_scale=1.0)
        base.place_asset(t_lamp, (-4.95, 3.25, Z15 + 0.76), rot_z_deg=0)
        base.place_asset(t_chair, (-5.45, 3.92, Z15), rot_z_deg=180, extra_scale=0.88)
        base.place_asset(t_chair, (-5.45, 2.25, Z15), rot_z_deg=0, extra_scale=0.82)
        base.place_asset(t_plant, (-6.25, 3.95, Z15), rot_z_deg=30, extra_scale=0.82)

        add_cove("L15_Cove_WFH", -5.45, 2.75, 2.0, 2.8, Z15 + H - 0.06, mats["cove"])
        add_area("Area_WFH_Main", (-5.45, 2.75, Z15 + H - 0.12), 140, 1.8, 2.4, (1.0, 0.96, 0.90))

        cam_loc = (-5.45, 1.55, Z15 + 1.52)
        out_name = "f14_7_upper_wfh"
        exposure = -0.15

    elif room == "kids":
        # 15F Kid's Bedroom Suite (10: x=7.5..11.2, y=-0.2..5.05) — Bed flush against East wall (x=11.1, rot=-90)
        t_bed = base.load_bk_template("king_bed", target_max_dim=2.05)
        t_ns = base.load_bk_template("nightstand", target_height=0.54)
        t_lamp = base.load_bk_template("table_lamp", target_height=0.45)
        t_plant = base.load_bk_template("indoor_plant", target_height=1.60)

        base.add_box("Kids_WalnutHeadboardWall", 11.08, 2.45, Z15 + 1.60, 0.05, 3.2, 3.10, mats["walnut"], uv_scale=0.85)
        base.place_asset(t_bed, (9.95, 2.45, Z15), rot_z_deg=-90, extra_scale=0.92)
        base.place_asset(t_ns, (10.75, 1.15, Z15), rot_z_deg=-90)
        base.place_asset(t_ns, (10.75, 3.75, Z15), rot_z_deg=-90)
        base.place_asset(t_lamp, (10.75, 1.15, Z15 + 0.54), rot_z_deg=0)
        base.place_asset(t_lamp, (10.75, 3.75, Z15 + 0.54), rot_z_deg=0)
        base.place_asset(t_plant, (8.15, 4.35, Z15), rot_z_deg=20, extra_scale=0.85)

        add_cove("L15_Cove_Kids", 9.3, 2.45, 2.9, 3.8, Z15 + H - 0.06, mats["cove"])
        add_area("Area_Kids_Main", (9.2, 2.45, Z15 + H - 0.12), 145, 2.2, 2.6, (1.0, 0.96, 0.90))

        cam_loc = (8.15, 2.45, Z15 + 1.52)
        out_name = "f14_8_upper_kids"
        exposure = -0.15

    elif room == "bath9a":
        # 15F Parent's Spa Bathroom (9A: x=5.3..7.5, y=-5.05..-0.4)
        t_vanity = base.load_bk_template("bathroom_vanity", target_max_dim=1.18)
        t_toilet = base.load_bk_template("toilet_modern", target_height=0.76)

        m_clear = bpy.data.materials.new("M_ClearShowerGlass")
        m_clear.use_nodes = True
        bsdf_g = m_clear.node_tree.nodes.get("Principled BSDF")
        if bsdf_g:
            bsdf_g.inputs["Base Color"].default_value = (0.95, 0.99, 1.0, 1.0)
            bsdf_g.inputs["Roughness"].default_value = 0.02
            bsdf_g.inputs["IOR"].default_value = 1.48
            if "Transmission Weight" in bsdf_g.inputs:
                bsdf_g.inputs["Transmission Weight"].default_value = 0.94
            bsdf_g.inputs["Alpha"].default_value = 0.18

        # Marble accent walls + backlit mirror + clear walk-in rain shower!
        base.add_box("Bath9A_MarbleWallW", 5.41, -2.75, Z15 + 1.60, 0.04, 4.4, 3.10, mats["marble"], uv_scale=0.85)
        base.add_box("Bath9A_MirrorLED", 5.45, -2.55, Z15 + 1.58, 0.03, 1.24, 1.04, mats["cove"])
        base.add_box("Bath9A_Mirror", 5.48, -2.55, Z15 + 1.58, 0.02, 1.18, 0.98, mats["mirror"])
        base.add_box("Bath9A_ShowerGlass", 6.15, -3.75, Z15 + 1.12, 1.35, 0.018, 2.24, m_clear)
        base.add_box("Bath9A_ShowerRail", 6.15, -3.75, Z15 + 2.25, 1.38, 0.03, 0.025, mats["bronze"])
        base.add_box("Bath9A_ShowerHead", 5.85, -4.45, Z15 + 2.22, 0.28, 0.28, 0.02, mats["bronze"])

        base.place_asset(t_vanity, (5.82, -2.55, Z15 + 0.42), rot_z_deg=90, extra_scale=0.92)
        base.place_asset(t_toilet, (5.80, -1.25, Z15), rot_z_deg=90)

        add_cove("L15_Cove_Bath9A", 6.4, -2.75, 1.6, 3.8, Z15 + H - 0.06, mats["cove"])
        add_area("Area_Bath9A", (6.4, -2.75, Z15 + H - 0.12), 160, 1.4, 3.0, (1.0, 0.97, 0.92))

        cam_loc = (6.85, -2.35, Z15 + 1.50)
        out_name = "f14_9_upper_bath"
        exposure = -0.10

    base.setup_world_and_lighting()
    base.setup_cycles_optix()

    scene = bpy.context.scene
    scene.cycles.use_auto_tile = True
    scene.cycles.tile_size = 256
    scene.cycles.samples = 40
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 2
    scene.view_settings.exposure = exposure
    scene.render.resolution_x = 2560
    scene.render.resolution_y = 1280

    cam_data = bpy.data.cameras.new("PanoCam")
    cam_data.type = "PANO"
    cam_data.panorama_type = "EQUIRECTANGULAR"
    cam_obj = bpy.data.objects.new("PanoCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj
    cam_obj.location = cam_loc
    cam_obj.rotation_euler = Euler((math.radians(90), 0.0, math.radians(-90)), "XYZ")

    out_path = os.path.join(base.OUT_DIR, f"{out_name}.jpg")
    scene.render.filepath = out_path
    print(f"[F14_Single] Rendering {out_name}.jpg at {cam_loc}...")
    bpy.ops.render.render(write_still=True)
    kb = os.path.getsize(out_path) // 1024 if os.path.exists(out_path) else 0
    print(f"[F14_Single] DONE {out_name}.jpg ({kb} KB)")


if __name__ == "__main__":
    main()

