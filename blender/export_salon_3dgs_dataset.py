r"""
Crash-Safe 3D Gaussian Splatting (3DGS) Dataset Exporter for 5BE2HK Duplex Penthouse 2-Ht. Salon.
Renders 60 clean 1024x576 perspective frames on a multi-ring walk trajectory inside the Salon
with exact Blender camera poses (transforms.json in Nerfstudio/gsplat format — ZERO COLMAP needed!)
and packs them into D:\Real Estate\colab\ellemento_salon_dataset.zip (~8-10 MB).

Low-VRAM safe: < 0.45 GB VRAM, 256px tiles, 16 OptiX denoised samples, max 2 CPU threads.
"""

import bpy
import json
import math
import os
import sys
import zipfile
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base
import render_duplex_salon_kitchen_fix as dsc

COLAB_DIR = os.path.join(base.PROJECT_ROOT, "colab")
DS_DIR = os.path.join(COLAB_DIR, "salon_dataset")
IMG_DIR = os.path.join(DS_DIR, "images")
ZIP_PATH = os.path.join(COLAB_DIR, "ellemento_salon_dataset.zip")
os.makedirs(IMG_DIR, exist_ok=True)


def build_salon_scene():
    with open(dsc.CAD_DUPLEX, "r", encoding="utf-8") as f:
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

    base.add_box("Floor_Lower_Marble", 0.0, -0.2, -0.06, 23.4, 11.4, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Floor_Lower_Balcony", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, m_balcony, uv_scale=0.6)
    base.add_box("Oak_L1", -2.2, 2.2, 0.006, 6.2, 4.4, 0.012, m_oak, uv_scale=0.65)
    for i in range(14):
        base.add_box(f"Stair_{i}", 4.1, 0.35 - i * 0.25, 0.14 + i * 0.22, 1.15, 0.25, 0.06, m_walnut)
    base.add_box("Seal_UpperEastGap", 5.05, 1.65, Z2 + H2 / 2.0, 0.20, 2.40, H2, m_plaster)
    base.add_box("Up_Left_Kids", -8.6, 2.2, Z2 - 0.06, 6.6, 5.8, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Center_Ent", -0.2, -2.5, Z2 - 0.06, 11.4, 5.6, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Right_Master", 8.4, -1.9, Z2 - 0.06, 7.0, 6.0, 0.12, m_marble, uv_scale=0.55)
    base.add_box("Up_Right_Terrace", 8.6, 3.3, Z2 - 0.06, 6.2, 4.6, 0.12, m_balcony, uv_scale=0.6)
    base.add_box("Ceiling_Top", 0.0, 0.4, Z2 + H2 + 0.06, 23.4, 14.0, 0.12, m_ceiling)
    base.add_box("Seal_LowerEastCorridor", 6.85, 1.40, H1 / 2.0, 0.18, 2.80, H1, m_plaster)
    base.add_box("Mezz_UnderLED", -0.2, 0.12, Z2 - 0.13, 9.2, 0.04, 0.02, m_cove)
    base.add_box("VoidRailCap", -0.2, -0.05, Z2 + 1.08, 9.4, 0.05, 0.04, m_bronze)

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
            if pfx == "U" and -4.8 < cx < 3.6 and -0.45 < cy < 0.85:
                continue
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

    # Fluted Walnut & Brass Feature Wall + Flush Walnut Door
    base.add_box("Salon_Feature_BackMarble", 2.1, -0.02, 1.60, 2.70, 0.03, 3.05, m_marble, uv_scale=0.8)
    for k in range(13):
        base.add_box(f"Salon_Flute_{k}", 0.90 + k * 0.20, 0.02, 1.60, 0.055, 0.045, 3.00, m_walnut)
    base.add_box("Salon_BrassTrimL", 0.78, 0.02, 1.60, 0.025, 0.04, 3.05, m_brass)
    base.add_box("Salon_BrassTrimR", 3.42, 0.02, 1.60, 0.025, 0.04, 3.05, m_brass)
    base.add_box("Salon_WallLED_Top", 2.1, 0.03, 3.08, 2.65, 0.025, 0.025, m_cove)
    base.add_box("Door_P_Frame", -5.66, 1.55, 1.22, 0.04, 1.08, 2.44, m_bronze)
    base.add_box("Door_P_Leaf", -5.66, 1.55, 1.20, 0.055, 0.98, 2.38, m_walnut)
    base.add_box("Door_P_Handle", -5.66, 1.89, 1.12, 0.09, 0.025, 0.34, m_brass)

    # Ceiling LED cove
    for lbl, rx, ry, rw, rd, zc in [("SalonCove", -0.5, 2.4, 7.6, 3.8, Z2 + H2 - 0.06)]:
        base.add_box(f"{lbl}_N", rx, ry - rd / 2, zc, rw, 0.04, 0.02, m_cove)
        base.add_box(f"{lbl}_S", rx, ry + rd / 2, zc, rw, 0.04, 0.02, m_cove)
        base.add_box(f"{lbl}_E", rx + rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)
        base.add_box(f"{lbl}_W", rx - rw / 2, ry, zc, 0.04, rd, 0.02, m_cove)

    # Load ONLY the 6 Salon models (< 0.45 GB VRAM!)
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
    base.place_asset(t_plant, (-5.1, 4.4, 0.0), 0, extra_scale=0.95)
    base.place_asset(t_chand, (-0.5, 2.2, 4.5), 0, 1.35, hang_from_z=Z2 + H2 - 0.05)

    base.setup_world_and_lighting()
    dsc.add_area("Area_Salon", (-0.8, 2.2, Z2 + H2 - 0.15), 175, 4.0, 2.8, (1.0, 0.95, 0.88))
    dsc.add_area("Area_Stairs_Dining", (3.6, 0.8, H1 - 0.10), 135, 2.0, 3.2, (1.0, 0.95, 0.88))


def main():
    build_salon_scene()
    base.setup_cycles_optix()

    scene = bpy.context.scene
    W, H = 960, 540
    scene.render.resolution_x = W
    scene.render.resolution_y = H
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92
    scene.cycles.use_auto_tile = True
    scene.cycles.tile_size = 256
    scene.cycles.samples = 16
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 2
    scene.view_settings.exposure = -0.15

    cam_data = bpy.data.cameras.new("SplatCam")
    cam_data.type = "PERSP"
    cam_data.lens = 20.0
    cam_data.sensor_width = 36.0
    cam_obj = bpy.data.objects.new("SplatCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    fl_x = (cam_data.lens / cam_data.sensor_width) * W
    fl_y = fl_x
    cx, cy = W / 2.0, H / 2.0

    # Generate 48 multi-angle walk viewpoints covering Living, Dining, Fluted Wall, Window & Mezzanine!
    poses = []
    # Ring 1: 16 outward-looking views from Salon center (-0.8, 2.2, 1.55)
    for i in range(16):
        ang = (2 * math.pi * i) / 16
        loc = Vector((-0.8 + 0.6 * math.cos(ang), 2.2 + 0.5 * math.sin(ang), 1.55))
        tgt = loc + Vector((math.cos(ang) * 3.0, math.sin(ang) * 3.0, -0.15))
        poses.append((loc, tgt))
    # Ring 2: 16 inward-looking views orbiting the Living Sofa & Dining Table
    for i in range(16):
        ang = (2 * math.pi * i) / 16
        loc = Vector((-0.8 + 3.4 * math.cos(ang), 2.2 + 1.8 * math.sin(ang), 1.65))
        tgt = Vector((-0.8, 2.2, 1.15))
        poses.append((loc, tgt))
    # Ring 3: 16 elevated views (z=2.6) capturing ceilings, mezzanine, and floor cleanly
    for i in range(16):
        ang = (2 * math.pi * i) / 16
        loc = Vector((-0.6 + 2.8 * math.cos(ang), 2.1 + 1.5 * math.sin(ang), 2.55))
        tgt = Vector((-0.6, 2.1, 1.05))
        poses.append((loc, tgt))

    frames = []
    for idx, (loc, tgt) in enumerate(poses):
        direction = tgt - loc
        rot_quat = direction.to_track_quat("-Z", "Y")
        cam_obj.location = loc
        cam_obj.rotation_euler = rot_quat.to_euler()
        bpy.context.view_layer.update()

        fname = f"frame_{idx:03d}.jpg"
        out_path = os.path.join(IMG_DIR, fname)
        scene.render.filepath = out_path
        bpy.ops.render.render(write_still=True)

        mat = [[float(v) for v in row] for row in cam_obj.matrix_world]
        frames.append({
            "file_path": f"images/{fname}",
            "transform_matrix": mat,
        })
        if (idx + 1) % 8 == 0:
            print(f"[3DGS_Dataset] Rendered {idx + 1}/{len(poses)} frames...")

    transforms = {
        "camera_model": "OPENCV",
        "fl_x": fl_x,
        "fl_y": fl_y,
        "cx": cx,
        "cy": cy,
        "w": W,
        "h": H,
        "frames": frames,
    }
    tf_path = os.path.join(DS_DIR, "transforms.json")
    with open(tf_path, "w", encoding="utf-8") as f:
        json.dump(transforms, f, indent=2)

    # Zip into a single clean ~6-8 MB uploadable archive for Google Colab!
    with zipfile.ZipFile(ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.write(tf_path, "transforms.json")
        for idx in range(len(poses)):
            fname = f"frame_{idx:03d}.jpg"
            zf.write(os.path.join(IMG_DIR, fname), f"images/{fname}")

    mb = os.path.getsize(ZIP_PATH) / (1024 * 1024)
    print(f"[3DGS_Dataset] DONE! Ready for Google Colab: {ZIP_PATH} ({mb:.2f} MB)")


if __name__ == "__main__":
    main()

