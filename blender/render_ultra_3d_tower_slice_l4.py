"""
Raamah ELLEMENTO — ULTRA-REAL CYCLES OPTIX 3D TOWER & CUT-SLICE RENDERER (COLAB L4 · BLENDER 5.3.1)
====================================================================================================
Builds a cinema-grade architectural 20-Storey Raamah ELLEMENTO tower + Podium Clubhouse + Infinity Pool
+ Palm Drop-Off + Sevasi Lakefront reflection + surrounding muted Vadodara West urban massing, and renders:

  1) `tower_slice_scrub.mp4` (64 frames, 1280x720, H.264 -g 2):
     Continuous 3D Cut-Slice animation from Podium (frame 0) -> Floor 1 .. Floor 20 + 21F Sky Crown,
     physically lifting/slicing upper storeys off to expose the photoreal furnished floorplate &
     extruded cutaway walls in real Cycles ray-traced golden-hour light!

  2) `tower_360_orbit_ultra.mp4` (60 frames, 1280x720, H.264 -g 2):
     Full 360-degree photoreal Cycles aerial orbit around the completed 20-storey tower, podium
     clubhouse, infinity pool & Sevasi Lakefront reflection!

Total runtime on Colab NVIDIA L4 (22.5 GB VRAM): ~3.5–4.5 minutes.
"""
import bpy
import math
import os
import subprocess
import time
import zipfile
from mathutils import Vector

ASSETS_DIR = "/content/slice_assets"
OUT_DIR = "/content/ultra_tower_slice"
SLICE_FRAMES = os.path.join(OUT_DIR, "slice_frames")
ORBIT_FRAMES = os.path.join(OUT_DIR, "orbit_frames")
ZIP_OUT = "/content/ellemento_ultra_tower_slice.zip"

os.makedirs(SLICE_FRAMES, exist_ok=True)
os.makedirs(ORBIT_FRAMES, exist_ok=True)

FLOOR_H = 3.55
TOWER_W = 24.0
TOWER_D = 15.2
PODIUM_H = 3.4


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_cycles_l4(scene):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "GPU"
    scene.render.use_persistent_data = True
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.refresh_devices()
            gpus = [d for d in prefs.devices if d.type == backend]
            if gpus:
                for d in prefs.devices:
                    d.use = (d.type == backend)
                print(f"[UltraSlice] Using Cycles GPU: {backend} ({len(gpus)} GPU)", flush=True)
                break
        except Exception:
            pass

    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92
    scene.cycles.samples = 28
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 4
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Punchy"
    except Exception:
        pass
    scene.view_settings.exposure = -0.15


def make_pbr_mat(name, color, roughness=0.5, metallic=0.0, emission=None, emission_strength=0.0, alpha=1.0, coat=0.0):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0 and "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
    if coat > 0.0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission and emission_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return m


def make_travertine_mat(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 4.5
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.65
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (0.64, 0.56, 0.46, 1.0)
    ramp.color_ramp.elements[1].position = 0.78
    ramp.color_ramp.elements[1].color = (0.82, 0.76, 0.67, 1.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Roughness"].default_value = 0.58
    return m


def make_plan_mat(name, img_path):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if os.path.exists(img_path):
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(img_path)
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        # Slight self-illumination so the sliced interior floorplan glows crisply like a luxury diorama!
        if "Emission Color" in bsdf.inputs:
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
            bsdf.inputs["Emission Strength"].default_value = 0.35
    else:
        bsdf.inputs["Base Color"].default_value = (0.84, 0.78, 0.68, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.45
    return m


def setup_golden_hour_world(scene):
    world = bpy.data.worlds.new("EllementoGoldenHour")
    scene.world = world
    try:
        world.use_nodes = True
    except Exception:
        pass
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    sky = nt.nodes.new("ShaderNodeTexSky")
    try:
        sky.sky_type = "MULTIPLE_SCATTERING"
    except Exception:
        try:
            sky.sky_type = "PREETHAM"
        except Exception:
            pass
    if hasattr(sky, "sun_elevation"):
        sky.sun_elevation = math.radians(15.5)
    if hasattr(sky, "sun_rotation"):
        sky.sun_rotation = math.radians(48.0)
    bg.inputs["Strength"].default_value = 0.62
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # Warm Golden-Hour Architectural Key Sun
    sun_d = bpy.data.lights.new("GoldenSun", type="SUN")
    sun_d.energy = 4.2
    sun_d.angle = math.radians(2.2)
    sun_d.color = (1.0, 0.84, 0.62)
    sun_o = bpy.data.objects.new("GoldenSun", sun_d)
    sun_o.rotation_euler = (math.radians(66), math.radians(12), math.radians(42))
    scene.collection.objects.link(sun_o)


def add_box(col, name, loc, size, mat):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    if mat:
        obj.data.materials.append(mat)
    # Move to target collection
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def build_podium_and_context(scene, mats):
    col = bpy.data.collections.new("Podium_Context")
    scene.collection.children.link(col)

    # Dark Architectural Ground Terrain
    add_box(col, "Ground_Terrain", (0, 0, -0.5), (320, 320, 1.0), mats["terrain"])

    # Sevasi Lakefront Reflective Water Basin in Foreground (-Y side)
    add_box(col, "Sevasi_Lake", (0, -42.0, 0.08), (190, 56, 0.16), mats["water"])

    # Sweeping 40m Sevasi Arterial Road (Left / -X)
    add_box(col, "Sevasi_Arterial_Road", (-52, -10, 0.12), (14, 240, 0.18), mats["road"])

    # Landscaped Podium Base + Travertine Plinth
    add_box(col, "Podium_Plinth", (0, 0, PODIUM_H * 0.5), (56, 38, PODIUM_H), mats["dark_stone"])
    add_box(col, "Podium_Deck", (0, 0, PODIUM_H + 0.12), (54.4, 36.4, 0.24), mats["travertine"])
    add_box(col, "Podium_GoldTrim", (0, 0, PODIUM_H + 0.26), (54.8, 36.8, 0.14), mats["bronze"])

    # Infinity Edge Pool (Left Podium)
    add_box(col, "Infinity_Pool_Rim", (-19.5, -9.5, PODIUM_H + 0.32), (11.5, 16.5, 0.35), mats["travertine"])
    add_box(col, "Infinity_Pool_Water", (-19.5, -9.5, PODIUM_H + 0.44), (10.6, 15.6, 0.22), mats["pool"])

    # Podium Clubhouse Pavilion (Right Podium)
    add_box(col, "Clubhouse_Body", (19.5, -7.5, PODIUM_H + 2.2), (11.0, 15.0, 4.2), mats["travertine"])
    add_box(col, "Clubhouse_Glass", (19.5, -15.05, PODIUM_H + 2.1), (9.6, 0.2, 3.4), mats["warm_glass"])
    add_box(col, "Clubhouse_Canopy", (19.5, -7.5, PODIUM_H + 4.45), (12.2, 16.2, 0.38), mats["bronze"])

    # Yoga Lawn & Landscaped Sports Courts (Back-Left Podium)
    add_box(col, "Yoga_Lawn", (-19.5, 10.0, PODIUM_H + 0.28), (12.5, 12.0, 0.16), mats["foliage"])

    # Grand Palm Arrival Portico (Front Center)
    add_box(col, "Arrival_Canopy", (0, -14.2, PODIUM_H + 3.2), (14.5, 7.2, 0.42), mats["bronze"])
    for px in (-6.2, 6.2):
        add_box(col, f"Arrival_Pillar_{px}", (px, -17.0, PODIUM_H + 1.6), (0.65, 0.65, 3.2), mats["travertine"])

    # Lush Green Tree Canopies around Podium & Lake Edge
    tree_spots = [
        (-26, -21), (-21, -22), (-14, -22), (14, -22), (21, -22), (26, -21),
        (-30, -8), (-31, 4), (-29, 16), (30, -6), (31, 8), (28, 18),
        (-12, 22), (0, 23), (12, 22),
    ]
    for i, (tx, ty) in enumerate(tree_spots):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=2.6 + (i % 3) * 0.5, location=(tx, ty, 2.5))
        tr = bpy.context.active_object
        tr.name = f"Canopy_Tree_{i}"
        tr.scale = (1.1, 1.1, 0.78)
        tr.data.materials.append(mats["foliage"])
        for c in list(tr.users_collection):
            c.objects.unlink(tr)
        col.objects.link(tr)

    # Surrounding Muted Architectural Context Massing (Bandra Heights / Vadodara West skyline)
    city_blocks = [
        (-48, 34, 16, 14, 18), (-28, 42, 18, 13, 24), (-6, 46, 16, 14, 15),
        (18, 42, 20, 14, 28), (44, 34, 16, 16, 20), (54, 10, 15, 18, 22),
        (56, -12, 16, 15, 14), (-56, 12, 15, 16, 19), (46, -34, 18, 14, 12),
        (-44, -36, 16, 14, 11), (74, 26, 20, 16, 32), (-74, 24, 18, 16, 26),
    ]
    for i, (bx, by, bw, bd, bh) in enumerate(city_blocks):
        add_box(col, f"Context_Bldg_{i}", (bx, by, bh * 0.5), (bw, bd, bh), mats["context"])

    return col


def build_20_storey_tower(scene, mats, plan_mats):
    floor_groups = []
    for f in range(1, 21):
        col = bpy.data.collections.new(f"Floor_{f:02d}")
        scene.collection.children.link(col)
        z0 = PODIUM_H + (f - 1) * FLOOR_H
        zc = z0 + FLOOR_H * 0.5

        # Structural Slab & Travertine Overhang Balcony Plate
        add_box(col, f"F{f:02d}_Slab", (0, 0, z0 + 0.16), (TOWER_W + 1.2, TOWER_D + 1.4, 0.32), mats["travertine"])
        add_box(col, f"F{f:02d}_BronzeTrim", (0, 0, z0 + 0.34), (TOWER_W + 1.32, TOWER_D + 1.52, 0.10), mats["bronze"])

        # Recessed Warm Illuminated Interior Core (gives luxury golden apartment glow!)
        core_mat = mats["warm_glass"] if (f % 3 != 0) else mats["cool_glass"]
        add_box(col, f"F{f:02d}_GlassCore", (0, 0, zc), (TOWER_W - 1.2, TOWER_D - 1.4, FLOOR_H - 0.35), core_mat)

        # Signature Monumental Travertine & Bronze Vertical Corner Piers / Fins
        for px in (-TOWER_W * 0.5 - 0.2, -TOWER_W * 0.22, TOWER_W * 0.22, TOWER_W * 0.5 + 0.2):
            for py in (-TOWER_D * 0.5 - 0.2, TOWER_D * 0.5 + 0.2):
                add_box(col, f"F{f:02d}_Pier_{px:.1f}_{py:.1f}", (px, py, zc), (1.1, 0.9, FLOOR_H), mats["travertine"])
                add_box(col, f"F{f:02d}_Fin_{px:.1f}_{py:.1f}", (px, py * 1.04, zc), (0.28, 0.45, FLOOR_H), mats["bronze"])

        # Front & Back Low-Iron Glass Balcony Railings
        add_box(col, f"F{f:02d}_RailFront", (0, -TOWER_D * 0.5 - 0.55, z0 + 0.92), (TOWER_W + 0.6, 0.12, 1.1), mats["clear_glass"])
        add_box(col, f"F{f:02d}_RailBack", (0, TOWER_D * 0.5 + 0.55, z0 + 0.92), (TOWER_W + 0.6, 0.12, 1.1), mats["clear_glass"])

        # Signature Double-Height Green Sky Garden Pockets on Floors 12–16
        if 12 <= f <= 16:
            add_box(col, f"F{f:02d}_SkyGarden", (0, -TOWER_D * 0.5 - 0.15, z0 + 1.1), (6.4, 1.8, 1.6), mats["foliage"])

        # Photoreal Furnished Cutaway Floorplate Plane sitting on top of the floor slab (visible when sliced!)
        unit_key = "mansion" if f >= 18 else ("inverted" if f >= 14 else ("duplex" if f >= 8 else "4bhk"))
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0, 0, z0 + 0.38))
        pl = bpy.context.active_object
        pl.name = f"F{f:02d}_Floorplate"
        pl.scale = (TOWER_W - 0.4, TOWER_D - 0.4, 1.0)
        pl.data.materials.append(plan_mats[unit_key])
        for c in list(pl.users_collection):
            c.objects.unlink(pl)
        col.objects.link(pl)

        # Extruded Architectural Cutaway Interior Walls on Top of the Floorplate (visible when sliced!)
        wall_z = z0 + 0.38 + 0.95
        add_box(col, f"F{f:02d}_CutWallBack", (0, TOWER_D * 0.46, wall_z), (TOWER_W - 0.8, 0.28, 1.9), mats["cut_wall"])
        add_box(col, f"F{f:02d}_CutWallL", (-TOWER_W * 0.46, 0, wall_z), (0.28, TOWER_D - 0.8, 1.9), mats["cut_wall"])
        add_box(col, f"F{f:02d}_CutWallR", (TOWER_W * 0.46, 0, wall_z), (0.28, TOWER_D - 0.8, 1.9), mats["cut_wall"])
        add_box(col, f"F{f:02d}_CutWallInt1", (-TOWER_W * 0.16, 1.0, wall_z), (0.22, TOWER_D * 0.72, 1.8), mats["cut_wall"])
        add_box(col, f"F{f:02d}_CutWallInt2", (TOWER_W * 0.18, 0.5, wall_z), (0.22, TOWER_D * 0.78, 1.8), mats["cut_wall"])

        floor_groups.append(col)

    # 21F Architectural Sky Lounge Crown
    crown_col = bpy.data.collections.new("Crown_21F")
    scene.collection.children.link(crown_col)
    zc = PODIUM_H + 20 * FLOOR_H
    add_box(crown_col, "Crown_Slab", (0, 0, zc + 0.25), (TOWER_W + 1.8, TOWER_D + 1.8, 0.5), mats["travertine"])
    add_box(crown_col, "Crown_Lounge", (0, 0, zc + 2.2), (TOWER_W - 2.2, TOWER_D - 2.2, 3.6), mats["warm_glass"])
    add_box(crown_col, "Crown_Pergola", (0, 0, zc + 4.3), (TOWER_W + 2.2, TOWER_D + 2.2, 0.65), mats["bronze"])
    add_box(crown_col, "Crown_GardenL", (-TOWER_W * 0.36, -TOWER_D * 0.38, zc + 1.1), (5.0, 3.5, 1.4), mats["foliage"])
    add_box(crown_col, "Crown_GardenR", (TOWER_W * 0.36, -TOWER_D * 0.38, zc + 1.1), (5.0, 3.5, 1.4), mats["foliage"])

    return floor_groups, crown_col


def encode_mp4(frame_pattern, out_mp4):
    subprocess.run(
        [
            "ffmpeg", "-y", "-framerate", "24",
            "-i", frame_pattern,
            "-c:v", "libx264", "-crf", "19", "-g", "2",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            out_mp4,
        ],
        check=True,
    )


def main():
    t0 = time.time()
    clear_scene()
    scene = bpy.context.scene
    setup_cycles_l4(scene)
    setup_golden_hour_world(scene)

    mats = {
        "travertine": make_travertine_mat("M_Travertine"),
        "bronze": make_pbr_mat("M_Bronze", (0.28, 0.21, 0.14), roughness=0.28, metallic=0.88),
        "dark_stone": make_pbr_mat("M_DarkStone", (0.12, 0.11, 0.10), roughness=0.68, metallic=0.12),
        "terrain": make_pbr_mat("M_Terrain", (0.07, 0.08, 0.07), roughness=0.92),
        "road": make_pbr_mat("M_Road", (0.09, 0.09, 0.10), roughness=0.62),
        "water": make_pbr_mat("M_SevasiLake", (0.05, 0.13, 0.19), roughness=0.06, metallic=0.15, coat=1.0),
        "pool": make_pbr_mat("M_InfinityPool", (0.10, 0.56, 0.72), roughness=0.05, coat=1.0, emission=(0.15, 0.65, 0.85), emission_strength=0.45),
        "foliage": make_pbr_mat("M_Foliage", (0.12, 0.25, 0.10), roughness=0.85),
        "context": make_pbr_mat("M_Context", (0.16, 0.16, 0.17), roughness=0.84),
        "warm_glass": make_pbr_mat("M_WarmGlass", (0.95, 0.78, 0.52), roughness=0.12, metallic=0.25, emission=(1.0, 0.76, 0.44), emission_strength=1.35),
        "cool_glass": make_pbr_mat("M_CoolGlass", (0.35, 0.46, 0.56), roughness=0.10, metallic=0.45, emission=(0.65, 0.75, 0.90), emission_strength=0.22),
        "clear_glass": make_pbr_mat("M_ClearGlass", (0.72, 0.85, 0.95), roughness=0.06, metallic=0.1, alpha=0.32),
        "cut_wall": make_pbr_mat("M_CutWall", (0.82, 0.77, 0.68), roughness=0.55),
    }

    plan_mats = {
        "4bhk": make_plan_mat("M_Plan_4BHK", os.path.join(ASSETS_DIR, "pro_layout_typical_4bhk.jpg")),
        "duplex": make_plan_mat("M_Plan_Duplex", os.path.join(ASSETS_DIR, "floorplan_3d_5bhk_lower.jpg")),
        "inverted": make_plan_mat("M_Plan_Inverted", os.path.join(ASSETS_DIR, "pro_layout_inverted_lower.jpg")),
        "mansion": make_plan_mat("M_Plan_Mansion", os.path.join(ASSETS_DIR, "pro_layout_combined_6180.jpg")),
    }

    build_podium_and_context(scene, mats)
    floor_groups, crown_col = build_20_storey_tower(scene, mats, plan_mats)

    cam_d = bpy.data.cameras.new("TowerCam")
    cam_d.lens = 38.0
    cam_o = bpy.data.objects.new("TowerCam", cam_d)
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o

    # =========================================================================
    # PASS 1: 63-Frame Continuous 3D Cut-Slice Scrub Video (Podium + F1 .. F20)
    # 3 frames per level (0..20 -> 21 levels * 3 = 63 frames) for silky scrubbing!
    # =========================================================================
    print("[UltraSlice] Rendering 63-frame 3D Cut-Slice sequence...", flush=True)
    frame_idx = 0
    for level in range(0, 21):
        for sub in range(3):
            t_sub = sub / 3.0
            # Hide floors strictly above `level`; hide the active floor's roof/glass core so cutaway shines!
            for idx, col in enumerate(floor_groups, start=1):
                if idx > level:
                    col.hide_render = True
                elif idx == level:
                    col.hide_render = False
                    for obj in col.objects:
                        obj.hide_render = ("GlassCore" in obj.name)
                else:
                    col.hide_render = False
                    for obj in col.objects:
                        obj.hide_render = ("CutWall" in obj.name or "Floorplate" in obj.name)

            crown_col.hide_render = (level < 20)

            # Smoothly track camera elevation & angle as we slice from Podium -> Floor 20!
            frac = (level + t_sub) / 20.0
            target_z = PODIUM_H + level * FLOOR_H * 0.86 if level > 0 else PODIUM_H + 1.0
            cam_dist = 46.0 + frac * 34.0
            cam_elev = target_z + (22.0 if level > 0 else 18.0) + frac * 14.0
            cam_ang = math.radians(-118.0 + frac * 26.0)
            cam_o.location = Vector((
                cam_dist * math.cos(cam_ang),
                cam_dist * math.sin(cam_ang),
                cam_elev,
            ))
            direction = Vector((0.0, 0.0, target_z)) - cam_o.location
            cam_o.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

            scene.render.filepath = os.path.join(SLICE_FRAMES, f"slice_{frame_idx:03d}.jpg")
            bpy.ops.render.render(write_still=True)
            frame_idx += 1

        if level % 5 == 0:
            print(f"[UltraSlice] Cut-Slice Level {level}/20 done ({time.time()-t0:.1f}s)", flush=True)

    slice_mp4 = os.path.join(OUT_DIR, "tower_slice_scrub.mp4")
    encode_mp4(os.path.join(SLICE_FRAMES, "slice_%03d.jpg"), slice_mp4)
    print(f"[UltraSlice] Encoded {slice_mp4} ({os.path.getsize(slice_mp4)/1048576:.2f} MB)", flush=True)

    # =========================================================================
    # PASS 2: 60-Frame Full 360° Ultra-Real Cycles Aerial Orbit of Completed Tower
    # =========================================================================
    print("[UltraSlice] Rendering 60-frame 360° Ultra-Real Tower Orbit...", flush=True)
    for col in floor_groups:
        col.hide_render = False
        for obj in col.objects:
            obj.hide_render = ("CutWall" in obj.name or "Floorplate" in obj.name)
    crown_col.hide_render = False

    center = Vector((0.0, 0.0, PODIUM_H + 10.5 * FLOOR_H))
    orbit_r = 96.0
    orbit_z = PODIUM_H + 14.5 * FLOOR_H
    for i in range(60):
        ang = math.radians(-90.0) + (i / 60.0) * math.tau
        cam_o.location = Vector((orbit_r * math.cos(ang), orbit_r * math.sin(ang), orbit_z))
        direction = center - cam_o.location
        cam_o.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(ORBIT_FRAMES, f"orbit_{i:03d}.jpg")
        bpy.ops.render.render(write_still=True)
        if (i + 1) % 15 == 0:
            print(f"[UltraSlice] 360° Orbit {i+1}/60 done ({time.time()-t0:.1f}s)", flush=True)

    orbit_mp4 = os.path.join(OUT_DIR, "tower_360_orbit_ultra.mp4")
    encode_mp4(os.path.join(ORBIT_FRAMES, "orbit_%03d.jpg"), orbit_mp4)
    print(f"[UltraSlice] Encoded {orbit_mp4} ({os.path.getsize(orbit_mp4)/1048576:.2f} MB)", flush=True)

    with zipfile.ZipFile(ZIP_OUT, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.write(slice_mp4, os.path.basename(slice_mp4))
        zf.write(orbit_mp4, os.path.basename(orbit_mp4))

    print(f"[UltraSlice] ALL DONE -> {ZIP_OUT} ({os.path.getsize(ZIP_OUT)/1048576:.2f} MB) in {time.time()-t0:.1f}s", flush=True)


if __name__ == "__main__":
    main()
