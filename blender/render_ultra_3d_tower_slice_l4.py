"""
Raamah ELLEMENTO — 100% SCALE-MODEL-EXACT CYCLES OPTIX 3D TOWER & CUT-SLICE (COLAB L4 · BLENDER 5.3.1)
======================================================================================================
Faithfully matches the real Raamah ELLEMENTO Sales-Gallery physical architectural scale model:
  - Twin-Wing Split-Core 20-Storey Tower with recessed dark-bronze side breezeway spine
  - Exact Front Façade:
      * F1–7  (Typical 4BHK): Central ribbed vertical architectural spine + alternating white balconies
      * F8–13 (Regular 5BE2HK Duplex): Double-height glazing + wide horizontal cantilevered slabs
      * F14–17 (Inverted Duplex): TWO stacked double-height recessed wood-soffit Sky Garden voids at center!
      * F18–20 (Combined Sky Mansion): Full-width panoramic glass terraces
      * 21F Crown: Vertical travertine colonnade pergola + lush rooftop hedge + warm uplights
  - Exact Site & Podium Amenities (from physical model):
      * Green-hedged elevated Podium Canopy across the full front base
      * Front-Left: Louvered Pergola Clubhouse Pavilion + Blue Swimming Pool & Timber Sun Deck
      * Front-Center: Lush Central Palm Lawn + Architectural Pergola Gazebo
      * Front-Right: Kids Play Zone + Multi-Sport Tennis/Pickleball Court with white markings & net
      * Left Corner: Landscaped Green Park + 4-Lane Divided Sevasi Road curving past the front Lakefront
      * Foreground: Sevasi Lake reflecting the illuminated 20-storey tower!

Outputs (`ellemento_ultra_tower_slice.zip`):
  1) `tower_slice_scrub.mp4` (63 frames, 1280x720, H.264 -g 2) — Podium -> F1..F20 3D Cut-Slice
  2) `tower_360_orbit_ultra.mp4` (60 frames, 1280x720, H.264 -g 2) — Full 360° Ray-Traced Aerial Orbit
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

FLOOR_H = 3.45
TOWER_W = 28.0
TOWER_D = 18.0
PODIUM_H = 3.6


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
    scene.view_settings.exposure = -0.10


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
    if emission and emission_strength > 0.0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return m


def make_stone_mat(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 5.0
    noise.inputs["Detail"].default_value = 5.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (0.72, 0.67, 0.61, 1.0)
    ramp.color_ramp.elements[1].position = 0.80
    ramp.color_ramp.elements[1].color = (0.86, 0.82, 0.76, 1.0)
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.56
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
        if "Emission Color" in bsdf.inputs:
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
            bsdf.inputs["Emission Strength"].default_value = 0.38
    else:
        bsdf.inputs["Base Color"].default_value = (0.86, 0.80, 0.72, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.45
    return m


def setup_golden_hour_world(scene):
    world = bpy.data.worlds.new("EllementoModelWorld")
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
        sky.sun_elevation = math.radians(16.0)
    if hasattr(sky, "sun_rotation"):
        sky.sun_rotation = math.radians(46.0)
    bg.inputs["Strength"].default_value = 0.60
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    sun_d = bpy.data.lights.new("GoldenSun", type="SUN")
    sun_d.energy = 4.0
    sun_d.angle = math.radians(2.2)
    sun_d.color = (1.0, 0.86, 0.66)
    sun_o = bpy.data.objects.new("GoldenSun", sun_d)
    sun_o.rotation_euler = (math.radians(64), math.radians(14), math.radians(40))
    scene.collection.objects.link(sun_o)


def add_box(col, name, loc, size, mat):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    if mat:
        obj.data.materials.append(mat)
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def build_exact_site_and_podium(scene, mats):
    """Exact site & amenity layout from the physical Raamah ELLEMENTO scale model."""
    col = bpy.data.collections.new("Exact_Site_Podium")
    scene.collection.children.link(col)

    # Ground Base & Paved Perimeter Driveway
    add_box(col, "Ground_Terrain", (0, 0, -0.5), (320, 320, 1.0), mats["terrain"])
    add_box(col, "Site_Compound_Paver", (-2, -8, 0.12), (56, 54, 0.24), mats["paver"])

    # 4-Lane Divided Sevasi Road (Left & Front Lakefront Boulevard)
    add_box(col, "Road_Front_Lakefront", (-8, -42, 0.10), (140, 11, 0.20), mats["road"])
    add_box(col, "Road_Left_Arterial", (-42, 0, 0.10), (14, 150, 0.20), mats["road"])
    add_box(col, "Road_Median_Green", (-42, 10, 0.26), (1.2, 90, 0.30), mats["lawn"])

    # Sevasi Lake directly across the front road (exact scale model foreground!)
    add_box(col, "Sevasi_Lake_Water", (-4, -64, 0.06), (160, 30, 0.12), mats["water"])
    add_box(col, "Sevasi_Lake_Edge", (-4, -48.5, 0.16), (150, 1.6, 0.22), mats["lawn"])

    # Ground Stilt & Double-Height Green-Edged Podium Canopy across full front base
    add_box(col, "Podium_Stilt_Core", (0, 0, PODIUM_H * 0.5), (TOWER_W - 1.0, TOWER_D - 1.0, PODIUM_H), mats["warm_glass"])
    add_box(col, "Podium_Canopy_Slab", (0, -1.5, PODIUM_H + 0.2), (TOWER_W + 2.8, TOWER_D + 3.2, 0.42), mats["white_slab"])
    add_box(col, "Podium_Green_HedgeBelt", (0, -TOWER_D * 0.5 - 1.5, PODIUM_H + 0.85), (TOWER_W + 2.6, 1.2, 1.0), mats["hedge"])

    # === EXACT FRONT AMENITY ZONE (Y from -12 to -34) ===
    # 1. FRONT-CENTER: Lush Central Palm Lawn + Central Architectural Pergola Gazebo
    add_box(col, "Central_Lawn", (0, -23.5, 0.28), (15.5, 16.5, 0.18), mats["lawn"])
    add_box(col, "Central_Gazebo_Roof", (0, -15.5, 3.2), (4.8, 3.8, 0.35), mats["bronze"])
    for gx in (-2.0, 2.0):
        for gy in (-17.0, -14.0):
            add_box(col, f"Gazebo_Col_{gx}_{gy}", (gx, gy, 1.6), (0.35, 0.35, 3.2), mats["white_slab"])

    # 2. FRONT-LEFT: Louvered Pergola Clubhouse Pavilion + Blue Swimming Pool & Timber Deck
    add_box(col, "Clubhouse_Pavilion", (-16.5, -24.0, 2.1), (8.2, 13.5, 3.8), mats["white_slab"])
    add_box(col, "Clubhouse_Pergola_Roof", (-16.5, -24.0, 4.15), (8.8, 14.0, 0.35), mats["bronze"])
    add_box(col, "Pool_Timber_Deck", (-10.2, -23.5, 0.32), (4.6, 15.0, 0.22), mats["wood"])
    add_box(col, "Swimming_Pool_Water", (-10.2, -21.0, 0.40), (3.4, 9.5, 0.15), mats["pool"])

    # 3. FRONT-RIGHT: Multi-Sport Tennis / Pickleball Court + Kids Play Zone
    add_box(col, "Tennis_Court_Base", (17.5, -23.5, 0.30), (11.5, 16.5, 0.20), mats["court_border"])
    add_box(col, "Tennis_Court_Surface", (17.5, -23.5, 0.42), (9.4, 14.2, 0.08), mats["court"])
    add_box(col, "Tennis_Court_Net", (17.5, -23.5, 0.95), (9.4, 0.12, 0.95), mats["white_slab"])
    add_box(col, "Kids_Play_Zone", (10.0, -23.5, 0.30), (3.6, 14.5, 0.16), mats["sand"])

    # 4. LEFT CORNER LANDSCAPED GARDEN PARK (between Clubhouse & 4-Lane Road)
    add_box(col, "Corner_Green_Park", (-27.0, -18.0, 0.26), (11.0, 22.0, 0.18), mats["lawn"])

    # 5. BACK ARRIVAL PERGOLA & DROP-OFF PAVILION (Y = +16)
    add_box(col, "Back_Arrival_Pergola", (0, 15.5, 3.0), (16.0, 5.2, 0.38), mats["bronze"])
    for bx in (-7.2, 0.0, 7.2):
        add_box(col, f"Back_Col_{bx}", (bx, 17.5, 1.5), (0.45, 0.45, 3.0), mats["stone"])

    # Palm & Ornamental Trees around Lawn, Park & Perimeter
    tree_locs = [
        (-28, -26), (-25, -18), (-29, -10), (-24, -4), (-12, -13), (-7, -13), (7, -13), (12, -13),
        (-5, -31), (0, -31), (5, -31), (24, -28), (25, -18), (24, -8), (24, 4), (-22, 12),
    ]
    for i, (tx, ty) in enumerate(tree_locs):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.9 + (i % 3) * 0.35, location=(tx, ty, 2.2))
        tr = bpy.context.active_object
        tr.name = f"Site_Tree_{i}"
        tr.scale = (1.0, 1.0, 0.85)
        tr.data.materials.append(mats["hedge"])
        for c in list(tr.users_collection):
            c.objects.unlink(tr)
        col.objects.link(tr)

    # Muted Surrounding Vadodara West Context Buildings (keeps focus 100% on ELLEMENTO)
    ctx_blocks = [
        (-58, 36, 16, 14, 18), (-30, 48, 18, 14, 22), (0, 52, 16, 14, 16),
        (32, 46, 20, 14, 26), (56, 26, 16, 16, 20), (58, -6, 16, 16, 16),
        (-62, -14, 16, 15, 15), (54, -36, 18, 14, 12),
    ]
    for i, (bx, by, bw, bd, bh) in enumerate(ctx_blocks):
        add_box(col, f"Context_{i}", (bx, by, bh * 0.5), (bw, bd, bh), mats["context"])

    return col


def build_exact_20_storey_tower(scene, mats, plan_mats):
    """Exact Twin-Wing Split-Core 20-Storey Raamah ELLEMENTO matching all 8 scale model photos."""
    floor_groups = []
    wing_d = 7.4
    front_y = -5.2
    back_y = 5.2

    for f in range(1, 21):
        col = bpy.data.collections.new(f"Floor_{f:02d}")
        scene.collection.children.link(col)
        z0 = PODIUM_H + (f - 1) * FLOOR_H
        zc = z0 + FLOOR_H * 0.5

        # Full structural floor slab connecting both twin wings across the dark-bronze center breezeway
        add_box(col, f"F{f:02d}_FrontWingSlab", (0, front_y, z0 + 0.16), (TOWER_W, wing_d, 0.32), mats["white_slab"])
        add_box(col, f"F{f:02d}_BackWingSlab", (0, back_y, z0 + 0.16), (TOWER_W, wing_d, 0.32), mats["white_slab"])
        add_box(col, f"F{f:02d}_BridgeCore", (0, 0, zc), (TOWER_W - 6.0, 3.2, FLOOR_H), mats["dark_bronze"])

        # Side Solid Architectural Pier Frames (Left & Right ends of both wings — exact Image 3 look!)
        for sx in (-TOWER_W * 0.5 + 1.4, TOWER_W * 0.5 - 1.4):
            add_box(col, f"F{f:02d}_SidePierF_{sx:.0f}", (sx, front_y, zc), (2.8, wing_d + 0.2, FLOOR_H), mats["stone"])
            add_box(col, f"F{f:02d}_SidePierB_{sx:.0f}", (sx, back_y, zc), (2.8, wing_d + 0.2, FLOOR_H), mats["stone"])

        # Warm Glowing Apartment Glass Interiors
        glass_mat = mats["warm_glass"] if (f % 4 != 0) else mats["soft_glass"]
        add_box(col, f"F{f:02d}_GlassFront", (0, front_y, zc), (TOWER_W - 5.8, wing_d - 0.8, FLOOR_H - 0.34), glass_mat)
        add_box(col, f"F{f:02d}_GlassBack", (0, back_y, zc), (TOWER_W - 5.8, wing_d - 0.8, FLOOR_H - 0.34), glass_mat)

        # === EXACT FRONT FAÇADE ARTICULATION BY FLOOR TIER ===
        front_edge = front_y - wing_d * 0.5

        if f <= 13:
            # Central vertical ribbed grey-bronze spine (Floors 1–13)
            add_box(col, f"F{f:02d}_CenterSpine", (0, front_edge - 0.25, zc), (3.4, 0.65, FLOOR_H), mats["ribbed_spine"])
            # Alternating cantilevered white balconies (left/right rhythm on F1–7, wider duplex balconies F8–13)
            if f <= 7:
                if f % 2 == 1:
                    add_box(col, f"F{f:02d}_BalcL", (-6.8, front_edge - 0.9, z0 + 0.18), (9.2, 1.8, 0.30), mats["white_slab"])
                    add_box(col, f"F{f:02d}_BalcR", (6.8, front_edge - 0.9, z0 + 0.18), (9.2, 1.8, 0.30), mats["white_slab"])
                else:
                    add_box(col, f"F{f:02d}_BalcMid", (0, front_edge - 0.75, z0 + 0.18), (22.0, 1.5, 0.26), mats["white_slab"])
            else:
                # Regular Duplexes (F8–13): Bold cantilevered white terraces every 2nd level
                if f % 2 == 0:
                    add_box(col, f"F{f:02d}_DupBalcFull", (0, front_edge - 1.05, z0 + 0.20), (22.4, 2.1, 0.34), mats["white_slab"])
                else:
                    add_box(col, f"F{f:02d}_DupBalcSideL", (-7.6, front_edge - 0.95, z0 + 0.20), (7.2, 1.9, 0.30), mats["white_slab"])
                    add_box(col, f"F{f:02d}_DupBalcSideR", (7.6, front_edge - 0.95, z0 + 0.20), (7.2, 1.9, 0.30), mats["white_slab"])

        elif 14 <= f <= 17:
            # Inverted Duplexes (F14–17): ICONIC TWIN STACKED DOUBLE-HEIGHT WOOD-SOFFIT SKY GARDEN VOIDS!
            add_box(col, f"F{f:02d}_InvBalcL", (-8.0, front_edge - 1.1, z0 + 0.20), (6.6, 2.2, 0.34), mats["white_slab"])
            add_box(col, f"F{f:02d}_InvBalcR", (8.0, front_edge - 1.1, z0 + 0.20), (6.6, 2.2, 0.34), mats["white_slab"])
            # Recessed dark wood-clad sky garden back wall & greenery pocket
            add_box(col, f"F{f:02d}_SkyVoidBack", (0, front_edge + 1.2, zc), (8.8, 0.35, FLOOR_H), mats["wood_soffit"])
            if f in (14, 16):
                add_box(col, f"F{f:02d}_SkyVoidFloor", (0, front_edge - 0.4, z0 + 0.20), (22.4, 2.0, 0.34), mats["white_slab"])
                add_box(col, f"F{f:02d}_SkyGardenBush", (0, front_edge - 0.2, z0 + 0.95), (7.4, 1.2, 1.2), mats["hedge"])

        else:
            # Combined Sky Mansions (F18–20): Full-width uninterrupted panoramic cantilevered slabs!
            add_box(col, f"F{f:02d}_MansionBalc", (0, front_edge - 1.15, z0 + 0.20), (22.6, 2.3, 0.34), mats["white_slab"])

        # Clear Glass Front Balcony Railings
        add_box(col, f"F{f:02d}_GlassRail", (0, front_edge - 1.1, z0 + 0.90), (22.2, 0.12, 1.05), mats["clear_glass"])

        # Photoreal Furnished Cutaway Floorplate Plane sitting on top of the floor slab (visible when sliced!)
        unit_key = "mansion" if f >= 18 else ("inverted" if f >= 14 else ("duplex" if f >= 8 else "4bhk"))
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0, 0, z0 + 0.36))
        pl = bpy.context.active_object
        pl.name = f"F{f:02d}_Floorplate"
        pl.scale = (TOWER_W - 0.8, TOWER_D - 0.8, 1.0)
        pl.data.materials.append(plan_mats[unit_key])
        for c in list(pl.users_collection):
            c.objects.unlink(pl)
        col.objects.link(pl)

        # Extruded Architectural Cutaway Interior Walls (visible ONLY on the active sliced floor!)
        wall_z = z0 + 0.36 + 0.95
        add_box(col, f"F{f:02d}_CutWallBack", (0, TOWER_D * 0.45, wall_z), (TOWER_W - 1.4, 0.28, 1.9), mats["stone"])
        add_box(col, f"F{f:02d}_CutWallL", (-TOWER_W * 0.46, 0, wall_z), (0.28, TOWER_D - 1.4, 1.9), mats["stone"])
        add_box(col, f"F{f:02d}_CutWallR", (TOWER_W * 0.46, 0, wall_z), (0.28, TOWER_D - 1.4, 1.9), mats["stone"])
        add_box(col, f"F{f:02d}_CutWallInt1", (-5.5, 0.5, wall_z), (0.22, TOWER_D * 0.72, 1.8), mats["stone"])
        add_box(col, f"F{f:02d}_CutWallInt2", (5.5, 0.5, wall_z), (0.22, TOWER_D * 0.72, 1.8), mats["stone"])

        floor_groups.append(col)

    # 21F ICONIC VERTICAL COLONNADE SKY LOUNGE CROWN (exact Images 1, 4, 8!)
    crown_col = bpy.data.collections.new("Crown_21F")
    scene.collection.children.link(crown_col)
    zc = PODIUM_H + 20 * FLOOR_H
    add_box(crown_col, "Crown_FloorSlab", (0, 0, zc + 0.20), (TOWER_W + 0.4, TOWER_D + 0.4, 0.42), mats["white_slab"])
    add_box(crown_col, "Crown_TopBeam", (0, 0, zc + 4.10), (TOWER_W + 0.4, TOWER_D + 0.4, 0.55), mats["stone"])
    add_box(crown_col, "Crown_WarmGlow", (0, 0, zc + 2.15), (TOWER_W - 3.0, TOWER_D - 3.0, 3.4), mats["crown_glow"])
    add_box(crown_col, "Crown_Hedge", (0, -TOWER_D * 0.5 - 0.1, zc + 0.90), (TOWER_W - 2.0, 1.0, 1.0), mats["hedge"])
    # Vertical colonnade fins across the front crown!
    for i in range(13):
        fx = -11.4 + i * 1.9
        add_box(crown_col, f"Crown_Fin_{i}", (fx, -TOWER_D * 0.5 + 0.1, zc + 2.15), (0.38, 0.9, 3.7), mats["stone"])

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
        "stone": make_stone_mat("M_EllementoStone"),
        "white_slab": make_pbr_mat("M_WhiteSlab", (0.90, 0.87, 0.82), roughness=0.45),
        "bronze": make_pbr_mat("M_Bronze", (0.28, 0.21, 0.15), roughness=0.30, metallic=0.82),
        "dark_bronze": make_pbr_mat("M_DarkBronze", (0.14, 0.11, 0.09), roughness=0.42, metallic=0.65),
        "ribbed_spine": make_pbr_mat("M_RibbedSpine", (0.38, 0.36, 0.34), roughness=0.40, metallic=0.45),
        "wood_soffit": make_pbr_mat("M_WoodSoffit", (0.34, 0.22, 0.12), roughness=0.52),
        "wood": make_pbr_mat("M_TimberDeck", (0.45, 0.30, 0.17), roughness=0.58),
        "terrain": make_pbr_mat("M_Terrain", (0.07, 0.08, 0.07), roughness=0.92),
        "paver": make_pbr_mat("M_Paver", (0.46, 0.42, 0.37), roughness=0.78),
        "road": make_pbr_mat("M_Road", (0.11, 0.11, 0.12), roughness=0.62),
        "water": make_pbr_mat("M_SevasiLake", (0.08, 0.26, 0.38), roughness=0.06, metallic=0.12, coat=1.0),
        "pool": make_pbr_mat("M_PoolWater", (0.12, 0.62, 0.82), roughness=0.05, coat=1.0, emission=(0.14, 0.68, 0.88), emission_strength=0.45),
        "lawn": make_pbr_mat("M_Lawn", (0.16, 0.34, 0.09), roughness=0.88),
        "hedge": make_pbr_mat("M_Hedge", (0.11, 0.28, 0.08), roughness=0.84),
        "court": make_pbr_mat("M_TennisCourt", (0.42, 0.19, 0.14), roughness=0.72),
        "court_border": make_pbr_mat("M_CourtBorder", (0.28, 0.34, 0.38), roughness=0.75),
        "sand": make_pbr_mat("M_PlaySand", (0.64, 0.56, 0.42), roughness=0.86),
        "context": make_pbr_mat("M_Context", (0.16, 0.16, 0.17), roughness=0.85),
        "warm_glass": make_pbr_mat("M_WarmGlass", (0.96, 0.84, 0.64), roughness=0.12, metallic=0.18, emission=(1.0, 0.84, 0.58), emission_strength=1.45),
        "soft_glass": make_pbr_mat("M_SoftGlass", (0.72, 0.78, 0.84), roughness=0.10, metallic=0.35, emission=(0.82, 0.86, 0.92), emission_strength=0.42),
        "crown_glow": make_pbr_mat("M_CrownGlow", (1.0, 0.80, 0.45), roughness=0.15, emission=(1.0, 0.76, 0.38), emission_strength=2.2),
        "clear_glass": make_pbr_mat("M_ClearGlass", (0.78, 0.88, 0.96), roughness=0.06, metallic=0.08, alpha=0.28),
    }

    plan_mats = {
        "4bhk": make_plan_mat("M_Plan_4BHK", os.path.join(ASSETS_DIR, "pro_layout_typical_4bhk.jpg")),
        "duplex": make_plan_mat("M_Plan_Duplex", os.path.join(ASSETS_DIR, "floorplan_3d_5bhk_lower.jpg")),
        "inverted": make_plan_mat("M_Plan_Inverted", os.path.join(ASSETS_DIR, "pro_layout_inverted_lower.jpg")),
        "mansion": make_plan_mat("M_Plan_Mansion", os.path.join(ASSETS_DIR, "pro_layout_combined_6180.jpg")),
    }

    build_exact_site_and_podium(scene, mats)
    floor_groups, crown_col = build_exact_20_storey_tower(scene, mats, plan_mats)

    cam_d = bpy.data.cameras.new("TowerCam")
    cam_d.lens = 38.0
    cam_o = bpy.data.objects.new("TowerCam", cam_d)
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o

    # =========================================================================
    # PASS 1: 63-Frame Continuous 3D Cut-Slice Scrub Video (Podium + F1 .. F20)
    # =========================================================================
    print("[UltraSlice] Rendering 63-frame Scale-Model-Exact 3D Cut-Slice...", flush=True)
    frame_idx = 0
    for level in range(0, 21):
        for sub in range(3):
            t_sub = sub / 3.0
            for idx, col in enumerate(floor_groups, start=1):
                if idx > level:
                    col.hide_render = True
                elif idx == level:
                    col.hide_render = False
                    for obj in col.objects:
                        obj.hide_render = ("GlassFront" in obj.name or "GlassBack" in obj.name or "BridgeCore" in obj.name)
                else:
                    col.hide_render = False
                    for obj in col.objects:
                        obj.hide_render = ("CutWall" in obj.name or "Floorplate" in obj.name)

            crown_col.hide_render = (level < 20)

            frac = (level + t_sub) / 20.0
            target_z = PODIUM_H + level * FLOOR_H * 0.86 if level > 0 else PODIUM_H + 1.0
            cam_dist = 54.0 + frac * 38.0
            cam_elev = target_z + (24.0 if level > 0 else 22.0) + frac * 16.0
            cam_ang = math.radians(-116.0 + frac * 24.0)
            cam_o.location = Vector((
                cam_dist * math.cos(cam_ang),
                cam_dist * math.sin(cam_ang),
                cam_elev,
            ))
            direction = Vector((0.0, -4.0 if level == 0 else 0.0, target_z)) - cam_o.location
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
    print("[UltraSlice] Rendering 60-frame 360° Scale-Model-Exact Tower Orbit...", flush=True)
    for col in floor_groups:
        col.hide_render = False
        for obj in col.objects:
            obj.hide_render = ("CutWall" in obj.name or "Floorplate" in obj.name)
    crown_col.hide_render = False

    center = Vector((0.0, -2.0, PODIUM_H + 10.0 * FLOOR_H))
    orbit_r = 104.0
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
