"""
Raamah ELLEMENTO — Photorealistic Blender 5.3 Cycles OptiX 360° Equirectangular ArchViz Renderer
------------------------------------------------------------------------------------------------
Renders 7 true ray-traced 360° equirectangular panoramas (3840x1920, AgX Filmic, OpenImageDenoise,
real glass reflections, marble veining, volumetric sunset light shafts, Poly Haven 3D furniture):
  4B2HK Typical Apartment (Brochure Page 24 + Video 1:37-1:55):
    1. 4bhk-salon.jpg     (Formal Living + Terracotta Dining + 16-Orb Brass Chandelier + Chevron Oak)
    2. 4bhk-kitchen.jpg   (Handleless Walnut Kitchen + White Quartz + White Tile Backsplash)
    3. 4bhk-balcony.jpg   (Big Balcony + Teak Plank Soffit + Woven Rattan + Sunset Lake Horizon)
    4. 4bhk-master.jpg    (Lakefront Corner Master Suite + Upholstered King Bed + Travertine Lamps)
  5BE2HK + WFH Double-Height Duplex Penthouse (Brochure Pages 25-26 + Video 1:27-1:35):
    5. 5bhk-salon.jpg     (5.85m Double-Height Void + 6 Teardrop Pendants + Aqua Chairs + Mezzanine)
    6. 5bhk-terrace.jpg   (Cantilevered Double-Height Sky Terrace + 2-Storey Trees + Teak Lounge)
    7. 5bhk-mezzanine.jpg (Cantilevered Glass Mezzanine Overlook + 85" Cinema Entertainment Lounge)

Run headless:
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" --background --python "d:\\Real Estate\\blender\\render_ellemento_360_cycles.py"
"""

import bpy
import bmesh
import math
import os
from mathutils import Vector

PROJECT_ROOT = r"d:\Real Estate"
PUBLIC_DIR = os.path.join(PROJECT_ROOT, "public")
MODELS_DIR = os.path.join(PUBLIC_DIR, "models")
TEXTURES_DIR = os.path.join(PUBLIC_DIR, "textures")
HDRI_PATH = os.path.join(PUBLIC_DIR, "hdri", "sunset_1k.hdr")
OUT_DIR = os.path.join(PROJECT_ROOT, "blender", "panoramas_out")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def configure_cycles_360(res_x=3200, res_y=1600, samples=96):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92

    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    except Exception:
        pass
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 6
    scene.cycles.sample_clamp_indirect = 8.0

    prefs = bpy.context.preferences.addons["cycles"].preferences
    gpu_ok = False
    for dev_type in ("OPTIX", "CUDA", "HIP"):
        try:
            prefs.compute_device_type = dev_type
            prefs.get_devices()
            for d in prefs.devices:
                if d.type == dev_type:
                    d.use = True
                    gpu_ok = True
            if gpu_ok:
                scene.cycles.device = "GPU"
                print(f"[Cycles 360] GPU Acceleration Active: {dev_type}")
                break
        except Exception:
            continue
    if not gpu_ok:
        scene.cycles.device = "CPU"
        print("[Cycles 360] Fallback CPU + OpenImageDenoise")

    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        try:
            scene.view_settings.view_transform = "Filmic"
        except Exception:
            pass
    scene.view_settings.exposure = 0.35


def setup_world_sunset():
    scene = bpy.context.scene
    world = bpy.data.worlds.new("EllementoSunset")
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 2.4

    if os.path.exists(HDRI_PATH):
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(HDRI_PATH, check_existing=True)
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(140.0))
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    else:
        bg.inputs["Color"].default_value = (1.0, 0.85, 0.70, 1.0)

    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def three_to_blender(x, y, z):
    """Three.js (X, Y-up, Z-front) -> Blender (X, -Z-front, Y-up)."""
    return (x, -z, y)


def make_marble_material(name, base_a=(0.90, 0.86, 0.80, 1.0), base_b=(0.74, 0.69, 0.62, 1.0), roughness=0.14, coat=0.45):
    """Procedural photorealistic Italian Travertine / Calacatta veined marble with glossy clearcoat."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.08

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.45, 0.45, 0.45)
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "DIAGONAL"
    wave.inputs["Scale"].default_value = 1.6
    wave.inputs["Distortion"].default_value = 7.5
    wave.inputs["Detail"].default_value = 6.0
    wave.inputs["Detail Roughness"].default_value = 0.65

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = base_b
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = base_a

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.035

    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], wave.inputs["Vector"])
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_wood_material(name, col_a=(0.36, 0.22, 0.12, 1.0), col_b=(0.20, 0.11, 0.06, 1.0), roughness=0.34, scale=(1.0, 5.0, 1.0)):
    """Procedural Cycles fine-grain architectural oak / walnut wood with subtle satin sheen."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.18
        bsdf.inputs["Coat Roughness"].default_value = 0.22

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 6.0
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Distortion"].default_value = 1.4

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.30
    ramp.color_ramp.elements[0].color = col_b
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = col_a

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.06

    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_fabric_material(name, base_color=(0.86, 0.82, 0.76, 1.0), roughness=0.88, sheen=0.45):
    """Tactile woven boucle / velvet / linen upholstery material with fine weave micro-bump."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Roughness"].default_value = roughness
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = sheen
        bsdf.inputs["Sheen Roughness"].default_value = 0.55

    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 65.0
    noise.inputs["Detail"].default_value = 6.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.14
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_glass_material(name, tint=(0.90, 0.95, 0.98, 1.0), roughness=0.03):
    """True Cycles ray-traced architectural glass with realistic reflections & crisp transparency."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    transp.inputs["Color"].default_value = tint
    glossy = nt.nodes.new("ShaderNodeBsdfGlossy")
    glossy.inputs["Color"].default_value = (0.96, 0.98, 1.0, 1.0)
    glossy.inputs["Roughness"].default_value = roughness
    fresnel = nt.nodes.new("ShaderNodeLayerWeight")
    fresnel.inputs["Blend"].default_value = 0.14
    nt.links.new(fresnel.outputs["Fresnel"], mix.inputs["Fac"])
    nt.links.new(transp.outputs["BSDF"], mix.inputs[1])
    nt.links.new(glossy.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def make_simple_pbr(name, color, roughness=0.5, metallic=0.0, emission_color=None, emission_strength=0.0, coat=0.0):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if coat > 0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission_color and emission_strength > 0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = emission_color
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_plaster_material(name):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.92, 0.89, 0.84, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.72
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 8.0
    noise.inputs["Detail"].default_value = 5.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.04
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def add_box(name, pos_three, size_three, material, bevel=0.015, rot_deg=(0, 0, 0)):
    """Add beveled box using Three.js dimensions (W_x, H_y, D_z) & Three.js center."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector((size_three[0], size_three[2], size_three[1])), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=3, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj.location = Vector(three_to_blender(*pos_three))
    obj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    obj.data.materials.append(material)
    return obj


def add_cyl(name, pos_three, r1, r2, height, material, segs=32, scale_xyz=(1, 1, 1)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r1, radius2=r2, depth=height)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj.location = Vector(three_to_blender(*pos_three))
    obj.scale = scale_xyz
    obj.data.materials.append(material)
    return obj


def add_sphere(name, pos_three, radius, material, scale_xyz=(1, 1, 1)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=radius)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj.location = Vector(three_to_blender(*pos_three))
    obj.scale = scale_xyz
    obj.data.materials.append(material)
    return obj


def add_area_light(name, pos_three, sx, sy, energy, color=(1.0, 0.92, 0.80), rot_deg=(0, 0, 0)):
    ld = bpy.data.lights.new(name, type="AREA")
    ld.shape = "RECTANGLE"
    ld.size = sx
    ld.size_y = sy
    ld.energy = energy
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(lo)
    lo.location = Vector(three_to_blender(*pos_three))
    lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return lo


def add_point_light(name, pos_three, energy, color=(1.0, 0.90, 0.76), radius=0.25):
    ld = bpy.data.lights.new(name, type="POINT")
    ld.energy = energy
    ld.color = color
    ld.shadow_soft_size = radius
    lo = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(lo)
    lo.location = Vector(three_to_blender(*pos_three))
    return lo


def add_sun(energy=5.2, rot_deg=(62, -18, -34), color=(1.0, 0.82, 0.60)):
    sd = bpy.data.lights.new("SunsetSun", type="SUN")
    sd.energy = energy
    sd.color = color
    sd.angle = math.radians(1.8)
    so = bpy.data.objects.new("SunsetSun", sd)
    bpy.context.scene.collection.objects.link(so)
    so.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return so


def import_gltf_at(rel_path, pos_three, rot_z_deg=0.0, target_height=0.85, prefix="Asset"):
    full = os.path.join(MODELS_DIR, rel_path)
    if not os.path.exists(full):
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=full)
    added = [o for o in bpy.data.objects if o not in before]
    if not added:
        return None
    parent = bpy.data.objects.new(prefix, None)
    bpy.context.scene.collection.objects.link(parent)
    for o in added:
        if o.parent is None:
            o.parent = parent
    bpy.context.view_layer.update()

    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for o in added:
        if o.type == "MESH":
            for c in o.bound_box:
                wc = o.matrix_world @ Vector(c)
                min_v.x, min_v.y, min_v.z = min(min_v.x, wc.x), min(min_v.y, wc.y), min(min_v.z, wc.z)
                max_v.x, max_v.y, max_v.z = max(max_v.x, wc.x), max(max_v.y, wc.y), max(max_v.z, wc.z)
    sz = max_v - min_v
    sc = target_height / sz.z if sz.z > 0.001 else 1.0
    parent.scale = (sc, sc, sc)
    parent.rotation_euler = (0.0, 0.0, math.radians(rot_z_deg))
    cx = (min_v.x + max_v.x) * 0.5 * sc
    cy = (min_v.y + max_v.y) * 0.5 * sc
    loc = three_to_blender(*pos_three)
    parent.location = (loc[0] - cx, loc[1] - cy, loc[2] - min_v.z * sc)
    return parent


def create_material_library():
    return {
        "marble": make_marble_material("Travertine_Marble", (0.91, 0.87, 0.81, 1.0), (0.76, 0.71, 0.64, 1.0), roughness=0.14, coat=0.45),
        "calacatta": make_marble_material("Calacatta_White", (0.97, 0.96, 0.94, 1.0), (0.80, 0.78, 0.75, 1.0), roughness=0.10, coat=0.55),
        "plaster": make_plaster_material("Venetian_Plaster"),
        "ceiling": make_simple_pbr("Matte_Ceiling", (0.96, 0.94, 0.91, 1.0), roughness=0.84),
        "oak": make_wood_material("Chevron_Oak", (0.58, 0.41, 0.26, 1.0), (0.40, 0.26, 0.15, 1.0), roughness=0.36, scale=(0.8, 0.8, 4.0)),
        "walnut": make_wood_material("American_Walnut", (0.28, 0.16, 0.09, 1.0), (0.14, 0.08, 0.04, 1.0), roughness=0.30, scale=(1.0, 4.0, 1.0)),
        "teak": make_wood_material("Teak_Soffit", (0.48, 0.30, 0.16, 1.0), (0.30, 0.17, 0.08, 1.0), roughness=0.40, scale=(0.6, 5.0, 1.0)),
        "slate": make_simple_pbr("Balcony_Slate", (0.44, 0.43, 0.40, 1.0), roughness=0.68),
        "cream": make_fabric_material("Cream_Boucle", (0.90, 0.86, 0.80, 1.0), roughness=0.90, sheen=0.4),
        "greige": make_fabric_material("Greige_Linen", (0.76, 0.72, 0.66, 1.0), roughness=0.88, sheen=0.45),
        "olive": make_fabric_material("Olive_Velvet", (0.36, 0.38, 0.14, 1.0), roughness=0.72, sheen=0.85),
        "terracotta": make_fabric_material("Terracotta_Velvet", (0.64, 0.30, 0.16, 1.0), roughness=0.70, sheen=0.85),
        "aqua": make_fabric_material("Aqua_Velvet", (0.22, 0.50, 0.62, 1.0), roughness=0.68, sheen=0.88),
        "royalblue": make_fabric_material("RoyalBlue_Velvet", (0.12, 0.26, 0.52, 1.0), roughness=0.68, sheen=0.88),
        "rug": make_fabric_material("Wool_Rug", (0.78, 0.73, 0.66, 1.0), roughness=0.96, sheen=0.25),
        "brass": make_simple_pbr("Brushed_Brass", (0.85, 0.68, 0.38, 1.0), roughness=0.20, metallic=0.94),
        "bronze": make_simple_pbr("Dark_Bronze", (0.22, 0.19, 0.16, 1.0), roughness=0.28, metallic=0.82),
        "charcoal": make_simple_pbr("Matte_Charcoal", (0.14, 0.14, 0.15, 1.0), roughness=0.38, metallic=0.25),
        "oled": make_simple_pbr("OLED_Screen", (0.02, 0.02, 0.03, 1.0), roughness=0.05, metallic=0.1, coat=0.8),
        "glass": make_glass_material("Arch_Glass", (0.92, 0.96, 0.99, 1.0), roughness=0.02),
        "smoked_glass": make_glass_material("Smoked_Glass", (0.32, 0.26, 0.22, 1.0), roughness=0.04),
        "sheer": make_fabric_material("Sheer_Curtain", (0.95, 0.92, 0.87, 1.0), roughness=0.92, sheen=0.3),
        "foliage": make_simple_pbr("Tree_Foliage", (0.18, 0.34, 0.12, 1.0), roughness=0.65),
        "cove": make_simple_pbr("Warm_Cove_LED", (1.0, 0.95, 0.86, 1.0), emission_color=(1.0, 0.84, 0.56, 1.0), emission_strength=14.0),
        "globe": make_simple_pbr("Frosted_Globe", (1.0, 0.97, 0.90, 1.0), roughness=0.22, emission_color=(1.0, 0.88, 0.68, 1.0), emission_strength=7.5),
        "cloud_pendant": make_simple_pbr("Cloud_Pendant", (0.99, 0.97, 0.92, 1.0), roughness=0.35, emission_color=(1.0, 0.90, 0.72, 1.0), emission_strength=4.8),
        "tile_white": make_simple_pbr("White_Tile", (0.95, 0.94, 0.91, 1.0), roughness=0.22, coat=0.4),
    }


def add_curtain_drapes(prefix, x_start, x_end, z_pos, height, mat_sheer):
    folds = 7
    span = abs(x_end - x_start)
    step = span / folds
    for i in range(folds):
        fx = min(x_start, x_end) + (i + 0.5) * step
        fz = z_pos + (0.045 if i % 2 == 0 else -0.045)
        add_cyl(f"{prefix}_{i}", (fx, height / 2, fz), step * 0.54, step * 0.54, height - 0.04, mat_sheer, 14)


def add_fluted_wall(prefix, x_pos, z_start, z_end, height, mat_base, mat_slat, count=22, normal_x=1):
    z_mid = (z_start + z_end) / 2
    span = abs(z_end - z_start)
    add_box(f"{prefix}_Base", (x_pos, height / 2, z_mid), (0.05, height, span), mat_base, 0.004)
    step = span / count
    for i in range(count):
        sz = min(z_start, z_end) + (i + 0.5) * step
        add_box(f"{prefix}_Slat_{i}", (x_pos + normal_x * 0.035, height / 2, sz), (0.035, height - 0.04, step * 0.52), mat_slat, 0.004)


def add_mullion_glass_wall(prefix, x_start, x_end, z_pos, height, panels, mats):
    span = abs(x_end - x_start)
    x_mid = (x_start + x_end) / 2
    add_box(f"{prefix}_Bot", (x_mid, 0.03, z_pos), (span, 0.06, 0.07), mats["bronze"], 0.004)
    add_box(f"{prefix}_Top", (x_mid, height - 0.03, z_pos), (span, 0.06, 0.07), mats["bronze"], 0.004)
    for i in range(panels + 1):
        mx = min(x_start, x_end) + (span / panels) * i
        add_box(f"{prefix}_Mul_{i}", (mx, height / 2, z_pos), (0.055, height, 0.065), mats["bronze"], 0.004)
    add_box(f"{prefix}_Glass", (x_mid, height / 2, z_pos), (span - 0.04, height - 0.08, 0.015), mats["glass"], 0.0)


def add_velvet_chair(prefix, pos_three, rot_y_deg, mat_velvet, mat_walnut):
    cx, cy, cz = pos_three
    rad = math.radians(rot_y_deg)
    cos_a, sin_a = math.cos(rad), math.sin(rad)

    def local(lx, ly, lz):
        return (cx + lx * cos_a - lz * sin_a, cy + ly, cz + lx * sin_a + lz * cos_a)

    for lx, lz in ((-0.19, -0.18), (0.19, -0.18), (-0.19, 0.18), (0.19, 0.18)):
        add_cyl(f"{prefix}_Leg_{lx}_{lz}", local(lx, 0.22, lz), 0.016, 0.012, 0.44, mat_walnut, 10)
    add_box(f"{prefix}_Seat", local(0, 0.46, 0), (0.48, 0.09, 0.46), mat_velvet, 0.035, (0, 0, -rot_y_deg))
    add_box(f"{prefix}_Back", local(0, 0.70, -0.20), (0.48, 0.38, 0.09), mat_velvet, 0.035, (0, 0, -rot_y_deg))


def add_sky_tree(prefix, pos_three, height, mats):
    x, y, z = pos_three
    add_cyl(f"{prefix}_Pot", (x, y + 0.36, z), 0.36, 0.42, 0.72, mats["bronze"], 24)
    add_cyl(f"{prefix}_T1", (x - 0.07, y + height * 0.42, z), 0.06, 0.035, height * 0.76, mats["walnut"], 10)
    add_cyl(f"{prefix}_T2", (x + 0.08, y + height * 0.48, z + 0.06), 0.05, 0.03, height * 0.84, mats["walnut"], 10)
    for idx, (dx, dy, dz, r) in enumerate([
        (0, height * 0.84, 0, 0.72),
        (-0.36, height * 0.74, 0.22, 0.56),
        (0.38, height * 0.78, -0.18, 0.58),
        (0.10, height * 0.95, 0.15, 0.52),
    ]):
        add_sphere(f"{prefix}_Leaf_{idx}", (x + dx, y + dy, z + dz), r, mats["foliage"])


def render_360_shot(name, pos_three, yaw_deg=0.0):
    """Place a true Equirectangular 360° camera at pos_three and render with Cycles OptiX."""
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.new(f"Cam_{name}")
    cam_data.type = "PANO"
    try:
        cam_data.panorama_type = "EQUIRECTANGULAR"
    except Exception:
        cam_data.cycles.panorama_type = "EQUIRECTANGULAR"
    cam_obj = bpy.data.objects.new(f"Cam_{name}", cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector(three_to_blender(*pos_three))
    # Horizontal eye-level panoramic camera (X = 90° pitches horizontal)
    cam_obj.rotation_euler = (math.radians(90.0), 0.0, math.radians(yaw_deg))
    scene.camera = cam_obj

    out_path = os.path.join(OUT_DIR, f"{name}.jpg")
    scene.render.filepath = out_path
    print(f"[Cycles 360] Rendering {name}.jpg at {pos_three}...")
    bpy.ops.render.render(write_still=True)
    print(f"[Cycles 360] Saved {out_path}")


# ==============================================================================
# SCENE 1: RAAMAH ELLEMENTO 4B2HK TYPICAL APARTMENT (Brochure P24 + Video 1:37-1:55)
# ==============================================================================
def build_and_render_4bhk():
    clear_scene()
    configure_cycles_360(3200, 1600, samples=88)
    setup_world_sunset()
    mats = create_material_library()
    H = 3.25

    # Floor & Ceiling (with subtle recessed cove tray!)
    add_box("Floor", (0, -0.1, 0), (21.6, 0.2, 11.2), mats["marble"], 0.005)
    add_box("BalconyFloor", (1.0, -0.1, 6.85), (6.8, 0.2, 2.5), mats["slate"], 0.005)
    add_box("Ceiling", (0, H + 0.08, 0), (21.8, 0.16, 11.4), mats["ceiling"], 0.005)
    add_box("SalonDropCeiling", (0, H - 0.06, 3.0), (8.6, 0.12, 4.6), mats["ceiling"], 0.01)
    add_box("BalconyTeakSoffit", (1.0, H + 0.06, 6.85), (7.0, 0.14, 2.6), mats["teak"], 0.008)

    # Recessed Warm Perimeter Cove Strips
    add_box("Cove_L", (-4.56, H - 0.03, 3.0), (0.05, 0.03, 4.8), mats["cove"], 0.0)
    add_box("Cove_R", (4.56, H - 0.03, 3.0), (0.05, 0.03, 4.8), mats["cove"], 0.0)
    add_box("Cove_F", (0, H - 0.03, 5.42), (8.8, 0.03, 0.05), mats["cove"], 0.0)

    # Brochure Page 24 Walls
    for idx, (pos, sz, m) in enumerate([
        ((0, H / 2, -5.6), (21.8, H, 0.2), mats["plaster"]),
        ((-10.8, H / 2, 0), (0.2, H, 11.2), mats["plaster"]),
        ((-4.8, H / 2, 3.67), (0.18, H, 3.85), mats["plaster"]),
        ((-7.8, H / 2, 0.4), (6.0, H, 0.18), mats["plaster"]),
        ((-8.8, H / 2, 3.8), (0.16, H, 3.6), mats["marble"]),
        ((-4.8, H / 2, -3.55), (0.18, H, 4.1), mats["plaster"]),
        ((-3.0, H / 2, 0.4), (3.6, H, 0.18), mats["plaster"]),
        ((-3.35, H / 2, -3.8), (2.9, H, 0.16), mats["plaster"]),
        ((0.1, H / 2, -3.8), (1.4, H, 0.16), mats["plaster"]),
        ((0.8, H / 2, -3.3), (0.18, H, 4.6), mats["plaster"]),
        ((2.85, H / 2, -1.0), (1.5, H, 0.18), mats["plaster"]),
        ((4.8, H / 2, -3.3), (0.18, H, 4.6), mats["marble"]),
        ((4.8, H / 2, 3.42), (0.18, H, 4.35), mats["marble"]),
        ((6.8, H / 2, 3.85), (0.18, H, 3.5), mats["marble"]),
        ((5.8, H / 2, 1.2), (2.0, H, 0.18), mats["marble"]),
        ((9.5, H / 2, 0.6), (2.6, H, 0.18), mats["plaster"]),
        ((9.5, H / 2, -0.6), (2.6, H, 0.18), mats["plaster"]),
    ]):
        add_box(f"Wall4_{idx}", pos, sz, m, 0.008)

    # Glass Facades + Balcony Glass Railings + Sheer Curtains
    add_mullion_glass_wall("GF_L", -8.8, -4.8, 5.6, H, 2, mats)
    add_mullion_glass_wall("GF_C", -4.8, -2.2, 5.6, H, 2, mats)
    add_mullion_glass_wall("GF_R", 4.8, 10.8, 5.6, H, 3, mats)
    # East wing panoramic glass for Master Bedroom
    add_box("EastGlass", (10.76, H / 2, 0), (0.02, H - 0.1, 11.1), mats["glass"], 0.0)
    for mz in (-5.5, -2.8, 0.0, 2.8, 5.5):
        add_box(f"EastMul_{mz}", (10.76, H / 2, mz), (0.06, H, 0.06), mats["bronze"], 0.004)
    # Balcony frameless glass rail
    add_box("BalGlassF", (1.0, 0.56, 8.05), (6.8, 1.08, 0.025), mats["glass"], 0.0)
    add_box("BalRailF", (1.0, 1.11, 8.05), (6.84, 0.04, 0.055), mats["bronze"], 0.006)
    add_curtain_drapes("Curt_L", -4.65, -3.75, 5.42, H - 0.04, mats["sheer"])
    add_curtain_drapes("Curt_R", 3.85, 4.65, 5.42, H - 0.04, mats["sheer"])
    add_curtain_drapes("Curt_M", 6.95, 7.85, 5.42, H - 0.04, mats["sheer"])

    # Signature Fluted Oak Feature Walls on Left & Right of Salon
    add_fluted_wall("OakWallL", -4.67, 1.80, 5.50, H, mats["oak"], mats["oak"], 22, normal_x=1)
    add_fluted_wall("OakWallR", 4.67, 1.35, 5.50, H, mats["oak"], mats["oak"], 24, normal_x=-1)

    # 03 FORMAL LIVING (Left): Cream L-Sectional + Olive Pillows + Twin Travertine Pedestals + Freestanding Charcoal TV Divider
    add_box("RugL", (-3.15, 0.012, 3.7), (3.0, 0.024, 3.6), mats["rug"], 0.008)
    for seg in range(4):
        sz = 2.65 + seg * 0.68
        add_box(f"SofaL_S_{seg}", (-3.75, 0.22, sz), (0.96, 0.36, 0.65), mats["cream"], 0.07)
        add_box(f"SofaL_B_{seg}", (-4.16, 0.54, sz), (0.24, 0.44, 0.65), mats["cream"], 0.07)
    add_box("SofaL_Chaise", (-3.25, 0.22, 4.78), (1.30, 0.36, 0.92), mats["cream"], 0.08)
    for i, pz in enumerate((2.85, 3.85, 4.65)):
        add_box(f"PilL_{i}", (-3.95, 0.55, pz), (0.16, 0.36, 0.42), mats["cream"] if i == 1 else mats["olive"], 0.06)
    add_cyl("TravT1_Top", (-2.78, 0.24, 3.32), 0.38, 0.38, 0.04, mats["marble"], 32)
    add_cyl("TravT1_Leg", (-2.78, 0.11, 3.32), 0.14, 0.14, 0.22, mats["marble"], 24)
    add_cyl("TravT2_Top", (-2.42, 0.34, 3.78), 0.26, 0.26, 0.04, mats["marble"], 28)
    add_cyl("TravT2_Leg", (-2.42, 0.16, 3.78), 0.11, 0.11, 0.32, mats["marble"], 22)
    # Freestanding Charcoal TV Console Divider (panoramic-salon.jpg!)
    add_box("TVConsole", (-1.65, 0.20, 3.60), (0.48, 0.36, 2.25), mats["charcoal"], 0.015)
    add_box("TVScreen", (-1.65, 0.98, 3.65), (0.04, 0.96, 1.65), mats["oled"], 0.008)

    # CENTER DINING: Walnut Table + 6 Terracotta Velvet Chairs + 16-Orb Brass Chandelier (Video 1:37-1:47!)
    add_box("DiningTop", (0.75, 0.76, 4.05), (2.35, 0.06, 1.06), mats["walnut"], 0.02)
    for lx, lz in ((-0.2, 3.68), (1.7, 3.68), (-0.2, 4.42), (1.7, 4.42)):
        add_cyl(f"DLeg_{lx}_{lz}", (lx, 0.37, lz), 0.025, 0.036, 0.74, mats["walnut"], 14)
    for cx in (0.0, 0.75, 1.50):
        add_velvet_chair(f"ChA_{cx}", (cx, 0, 3.36), 0, mats["terracotta"], mats["walnut"])
        add_velvet_chair(f"ChB_{cx}", (cx, 0, 4.74), 180, mats["terracotta"], mats["walnut"])
    # 16-Orb Linear Brass & Frosted Milk-Glass Chandelier
    add_cyl("ChandRod", (0.75, 2.75, 4.05), 0.012, 0.012, 1.0, mats["brass"], 12)
    add_box("ChandBar", (0.75, 2.24, 4.05), (1.95, 0.024, 0.024), mats["brass"], 0.004)
    for i, gx in enumerate((-0.82, -0.58, -0.35, -0.12, 0.12, 0.35, 0.58, 0.82)):
        add_sphere(f"OrbA_{i}", (0.75 + gx, 2.28, 4.05 + (0.13 if i % 2 == 0 else -0.13)), 0.072, mats["globe"])
        add_sphere(f"OrbB_{i}", (0.75 + gx, 2.16, 4.05 + (-0.13 if i % 2 == 0 else 0.13)), 0.072, mats["globe"])

    # 05 FAMILY SITTING (Right): Cream L-Sectional + Olive Pillows + Smoked-Glass Round Table + Glowing Pebble Lamp
    add_box("RugR", (3.4, 0.012, 3.6), (2.9, 0.024, 3.6), mats["rug"], 0.008)
    for seg in range(4):
        sz = 2.45 + seg * 0.68
        add_box(f"SofaR_S_{seg}", (3.95, 0.22, sz), (0.98, 0.36, 0.65), mats["cream"], 0.07)
        add_box(f"SofaR_B_{seg}", (4.38, 0.54, sz), (0.24, 0.44, 0.65), mats["cream"], 0.07)
    add_box("SofaR_Chaise", (3.30, 0.22, 4.72), (1.55, 0.36, 0.92), mats["cream"], 0.08)
    for i, pz in enumerate((2.6, 3.55, 4.45)):
        add_box(f"PilR_{i}", (4.15, 0.55, pz), (0.16, 0.36, 0.42), mats["cream"] if i == 1 else mats["olive"], 0.06)
    add_box("SideShelfR", (2.22, 0.18, 4.72), (0.56, 0.34, 0.52), mats["walnut"], 0.014)
    add_sphere("PebbleLamp", (2.22, 0.48, 4.72), 0.14, mats["globe"])
    add_cyl("SmokedTop", (2.85, 0.35, 3.25), 0.56, 0.56, 0.025, mats["smoked_glass"], 36)
    add_cyl("SmokedBase", (2.85, 0.17, 3.25), 0.22, 0.18, 0.32, mats["charcoal"], 24)

    # Two Matte-White 3-Blade Designer Ceiling Fans (Video 1:45!)
    for fx in (-2.65, 2.85):
        add_cyl(f"FanRod_{fx}", (fx, H - 0.15, 3.45), 0.018, 0.018, 0.28, mats["ceiling"], 12)
        add_cyl(f"FanHub_{fx}", (fx, H - 0.28, 3.45), 0.095, 0.095, 0.07, mats["ceiling"], 18)
        for ang in (0, 120, 240):
            r = math.radians(ang)
            add_box(f"FanB_{fx}_{ang}", (fx + math.cos(r) * 0.36, H - 0.28, 3.45 + math.sin(r) * 0.36), (0.68, 0.016, 0.11), mats["ceiling"], 0.004, (0, 0, -ang))

    # 06 MODULAR KITCHEN (flush at z = -3.38 in front of -3.8 wall!)
    add_box("KitBase", (-2.0, 0.44, -3.38), (4.4, 0.88, 0.68), mats["walnut"], 0.012)
    add_box("KitTop", (-2.0, 0.90, -3.38), (4.44, 0.04, 0.72), mats["calacatta"], 0.008)
    add_box("KitBack", (-2.0, 1.48, -3.68), (4.4, 1.15, 0.05), mats["tile_white"], 0.004)
    add_box("KitUp", (-2.0, 2.52, -3.43), (4.4, 0.95, 0.56), mats["walnut"], 0.01)
    add_box("KitLED", (-2.0, 2.02, -3.55), (4.2, 0.025, 0.04), mats["cove"], 0.0)
    add_box("KitHob", (-1.1, 0.93, -3.38), (0.78, 0.015, 0.50), mats["oled"], 0.004)
    add_box("KitPen", (-4.35, 0.45, -1.85), (0.68, 0.90, 3.05), mats["walnut"], 0.012)
    add_box("KitPenTop", (-4.35, 0.91, -1.85), (0.72, 0.04, 3.08), mats["calacatta"], 0.008)

    # 10 MASTER BEDROOM (East Lakefront Corner)
    add_box("MasterRug", (8.75, 0.012, 3.25), (3.2, 0.024, 3.4), mats["rug"], 0.008)
    add_box("MasterFrame", (7.95, 0.14, 3.25), (2.16, 0.24, 1.94), mats["walnut"], 0.02)
    add_box("MasterMat", (7.98, 0.36, 3.25), (2.02, 0.30, 1.82), mats["cream"], 0.08)
    add_box("MasterThrow", (8.62, 0.41, 3.25), (0.68, 0.26, 1.86), mats["terracotta"], 0.06)
    add_box("MasterHead", (6.95, 0.78, 3.25), (0.14, 1.24, 2.30), mats["cream"], 0.04)
    add_box("MasterWardrobe", (9.45, 1.38, 0.92), (2.1, 2.75, 0.56), mats["oak"], 0.01)
    for dz in (-1.28, 1.28):
        add_box(f"MNS_{dz}", (7.22, 0.24, 3.25 + dz), (0.46, 0.48, 0.46), mats["marble"], 0.015)
        add_cyl(f"MLB_{dz}", (7.22, 0.56, 3.25 + dz), 0.055, 0.045, 0.14, mats["brass"], 16)
        add_sphere(f"MLG_{dz}", (7.22, 0.69, 3.25 + dz), 0.09, mats["globe"])

    # Real Poly Haven Photorealistic Furniture Accents
    import_gltf_at("ceramic_vase_01/ceramic_vase_01.gltf", (0.75, 0.79, 4.05), 0, 0.32, "VaseDining")
    import_gltf_at("modern_arm_chair_01/modern_arm_chair_01.gltf", (-0.15, 0.0, 6.85), -25, 0.84, "BalChair1")
    import_gltf_at("modern_arm_chair_01/modern_arm_chair_01.gltf", (2.15, 0.0, 6.85), 25, 0.84, "BalChair2")
    import_gltf_at("mid_century_lounge_chair/mid_century_lounge_chair.gltf", (9.85, 0.0, 4.75), -140, 0.85, "MasterChair")
    import_gltf_at("potted_plant_01/potted_plant_01.gltf", (-1.85, 0.0, 7.25), 0, 1.72, "BalPlant1")
    import_gltf_at("potted_plant_01/potted_plant_01.gltf", (3.85, 0.0, 7.25), 0, 1.72, "BalPlant2")
    import_gltf_at("potted_plant_04/potted_plant_04.gltf", (10.1, 0.0, 2.05), 0, 1.15, "MasterPlant")

    # ArchViz Sunset Lighting (Golden Sun + Exterior Window Portal Area Lights + Warm Interior Bounce!)
    add_sun(energy=5.8, rot_deg=(64, -15, -28), color=(1.0, 0.82, 0.58))
    add_area_light("Portal_Salon", (0.5, 1.8, 7.8), 7.5, 2.8, 420.0, (1.0, 0.90, 0.76), (82, 0, 0))
    add_area_light("Portal_Master", (11.5, 1.8, 3.2), 4.6, 2.8, 280.0, (1.0, 0.90, 0.78), (85, 0, -90))
    add_area_light("Fill_Salon", (0.4, 2.95, 3.4), 6.5, 3.2, 220.0, (1.0, 0.93, 0.82), (0, 0, 0))
    add_area_light("Fill_Kitchen", (-2.0, 2.95, -2.0), 3.6, 2.4, 180.0, (1.0, 0.95, 0.86), (0, 0, 0))
    add_point_light("Fill_Master", (8.8, 2.75, 3.2), 160.0, (1.0, 0.90, 0.76), 0.45)

    # Render all 4 Ray-Traced 360° Rooms for 4B2HK!
    render_360_shot("4bhk-salon", (0.25, 1.52, 2.15), yaw_deg=180.0)
    render_360_shot("4bhk-kitchen", (-1.55, 1.52, -1.65), yaw_deg=0.0)
    render_360_shot("4bhk-balcony", (1.0, 1.52, 6.75), yaw_deg=180.0)
    render_360_shot("4bhk-master", (9.15, 1.50, 2.85), yaw_deg=90.0)


# ==============================================================================
# SCENE 2: RAAMAH ELLEMENTO 5BE2HK + WFH DOUBLE-HEIGHT DUPLEX (Brochure P25-26 + Video 1:27-1:35)
# ==============================================================================
def build_and_render_5bhk_duplex():
    clear_scene()
    configure_cycles_360(3200, 1600, samples=88)
    setup_world_sunset()
    mats = create_material_library()
    upperY = 3.35
    lowerH = 3.29
    voidH = 5.85

    # Floorplate + 32'-9" Double-Height Sky Terrace + Double-Height Roof Slab
    add_box("Floor", (0, -0.1, 0), (21.6, 0.2, 11.2), mats["marble"], 0.005)
    add_box("TerraceFloor", (0.15, -0.1, 6.85), (8.8, 0.2, 2.5), mats["slate"], 0.005)
    add_box("VoidRoof", (0, voidH + 0.08, 0), (21.8, 0.16, 11.4), mats["ceiling"], 0.005)
    add_box("TerraceTeakRoof", (0.15, voidH + 0.04, 6.85), (9.0, 0.14, 2.6), mats["teak"], 0.008)

    # Lower Level Walls (capped at 3.29m)
    for idx, (pos, sz, m) in enumerate([
        ((0, lowerH / 2, -5.6), (21.8, lowerH, 0.2), mats["plaster"]),
        ((-10.8, lowerH / 2, 0), (0.2, lowerH, 11.2), mats["plaster"]),
        ((-4.8, lowerH / 2, 3.72), (0.18, lowerH, 3.75), mats["plaster"]),
        ((-7.8, lowerH / 2, 0.4), (6.0, lowerH, 0.18), mats["plaster"]),
        ((-4.8, lowerH / 2, -4.2), (0.18, lowerH, 2.8), mats["plaster"]),
        ((3.0, lowerH / 2, -3.12), (0.18, lowerH, 4.95), mats["plaster"]),
        ((4.8, lowerH / 2, -3.12), (0.18, lowerH, 4.95), mats["marble"]),
        ((4.8, lowerH / 2, 3.42), (0.18, lowerH, 4.35), mats["marble"]),
    ]):
        add_box(f"LWall_{idx}", pos, sz, m, 0.008)

    # Full 2-Storey Sculpted Geometric Vertical Teak-Slat Feature Walls flanking Double-Height Void (Video 1:35!)
    add_box("VoidSideL", (-4.8, upperY + 1.25, 3.03), (0.18, 2.5, 5.15), mats["plaster"], 0.008)
    add_box("VoidSideR", (4.8, upperY + 1.25, 3.03), (0.18, 2.5, 5.15), mats["plaster"], 0.008)
    add_fluted_wall("TeakVoidR", 4.66, 1.25, 5.50, voidH, mats["teak"], mats["walnut"], 28, normal_x=-1)
    add_fluted_wall("TeakVoidL", -4.66, 1.85, 5.50, voidH, mats["teak"], mats["walnut"], 24, normal_x=1)
    add_box("VoidCoveR", (4.55, voidH - 0.04, 3.4), (0.06, 0.03, 4.3), mats["cove"], 0.0)
    add_box("VoidCoveL", (-4.55, voidH - 0.04, 3.65), (0.06, 0.03, 3.8), mats["cove"], 0.0)

    # 2-Storey Bronze Clerestory Glazing + Sky Terrace Glass Railings
    add_mullion_glass_wall("DupClere", -4.65, 4.65, 5.6, voidH, 4, mats)
    add_box("DupTransom", (0.0, upperY, 5.6), (9.4, 0.12, 0.10), mats["bronze"], 0.006)
    add_box("TerGlassF", (0.15, 0.56, 8.05), (8.8, 1.08, 0.025), mats["glass"], 0.0)
    add_box("TerRailF", (0.15, 1.11, 8.05), (8.84, 0.04, 0.055), mats["bronze"], 0.006)
    add_curtain_drapes("DCurtL", -4.6, -3.7, 5.42, voidH - 0.05, mats["sheer"])
    add_curtain_drapes("DCurtR", 3.75, 4.6, 5.42, voidH - 0.05, mats["sheer"])

    # 6 Dramatic Suspended White Sculptural Organic Teardrop Pendants (Video 1:35!)
    for idx, (px, py, pz, sx, sy, sz, rot) in enumerate([
        (-1.4, 4.95, 3.15, 1.15, 0.22, 0.72, 20),
        (0.35, 4.45, 3.85, 0.98, 0.20, 0.62, -25),
        (1.85, 5.05, 3.35, 1.08, 0.22, 0.68, 12),
        (1.05, 3.95, 2.35, 0.76, 0.18, 0.48, 48),
        (-0.35, 3.72, 2.10, 0.68, 0.17, 0.44, -34),
        (2.45, 4.25, 4.35, 0.74, 0.18, 0.50, 28),
    ]):
        add_cyl(f"PendWire_{idx}", (px, (voidH + py) / 2, pz), 0.004, 0.004, voidH - py, mats["charcoal"], 6)
        add_sphere(f"Pend_{idx}", (px, py, pz), 0.52, mats["cloud_pendant"], scale_xyz=(sx, sz, sy))

    # Foreground Greige Sectional + Royal-Blue Pillows + Sculptural Tiered Travertine/Walnut/Marble Coffee Table (Video 1:35!)
    add_box("DupRug", (-2.35, 0.012, 3.6), (3.9, 0.024, 3.6), mats["rug"], 0.008)
    for seg in range(4):
        sx = -3.65 + seg * 0.70
        add_box(f"DSofa_S_{seg}", (sx, 0.22, 4.40), (0.68, 0.36, 1.02), mats["greige"], 0.07)
        add_box(f"DSofa_B_{seg}", (sx, 0.54, 4.82), (0.68, 0.44, 0.24), mats["greige"], 0.07)
    for i, px in enumerate((-3.45, -2.55, -1.75)):
        add_box(f"DPil_{i}", (px, 0.55, 4.58), (0.42, 0.36, 0.16), mats["cream"] if i == 1 else mats["royalblue"], 0.06)
    # Tiered Coffee Table
    add_box("CT_TravCube", (-2.88, 0.18, 2.71), (0.55, 0.36, 0.52), mats["marble"], 0.018)
    add_cyl("CT_WalTop", (-2.74, 0.38, 2.80), 0.48, 0.48, 0.04, mats["walnut"], 36)
    add_box("CT_WalBase", (-2.18, 0.14, 3.03), (0.64, 0.28, 0.50), mats["walnut"], 0.018)
    add_cyl("CT_MarbOval", (-2.24, 0.31, 3.01), 0.48, 0.48, 0.04, mats["calacatta"], 36, scale_xyz=(1.25, 0.85, 1.0))

    # Center Oval Walnut Dining Table on Twin Conical Timber Pedestals + 6 Aqua Velvet Chairs (Video 1:35!)
    add_cyl("DupDinTop", (1.85, 0.76, 3.45), 0.88, 0.88, 0.06, mats["walnut"], 40, scale_xyz=(1.45, 0.68, 1.0))
    add_cyl("DupDinPed1", (1.10, 0.37, 3.45), 0.26, 0.14, 0.74, mats["walnut"], 28)
    add_cyl("DupDinPed2", (2.60, 0.37, 3.45), 0.26, 0.14, 0.74, mats["walnut"], 28)
    for cx in (1.07, 1.85, 2.63):
        add_velvet_chair(f"AqA_{cx}", (cx, 0, 2.72), 0, mats["aqua"], mats["walnut"])
        add_velvet_chair(f"AqB_{cx}", (cx, 0, 4.18), 180, mats["aqua"], mats["walnut"])

    # Open Walnut Kitchen tucked cleanly beneath Teak Mezzanine Soffit (Video 1:35!)
    add_box("DK_Base", (0.25, 0.44, -4.15), (4.4, 0.88, 0.68), mats["walnut"], 0.012)
    add_box("DK_Top", (0.25, 0.90, -4.15), (4.44, 0.04, 0.72), mats["calacatta"], 0.008)
    add_box("DK_Back", (0.25, 1.50, -4.44), (4.4, 1.15, 0.05), mats["tile_white"], 0.004)
    add_box("DK_Up", (0.25, 2.52, -4.20), (4.4, 0.95, 0.56), mats["walnut"], 0.01)
    add_box("DK_LED", (0.25, 2.02, -4.30), (4.2, 0.025, 0.04), mats["cove"], 0.0)
    add_box("DK_Island", (0.05, 0.44, -1.95), (3.1, 0.88, 0.78), mats["calacatta"], 0.015)

    # Rear Core Floating Walnut Staircase (x: 3.2..4.65, z: -0.65 -> -4.55)
    for i in range(13):
        add_box(f"Stair_{i}", (3.92, (i + 1) * 0.24 - 0.03, -0.65 - (i + 0.5) * 0.30), (1.22, 0.06, 0.30), mats["walnut"], 0.01)

    # Sky Terrace Outdoor Teak Lounge + 2 Full-Height Ornamental Trees (Video 1:27-1:35 & 1:57!)
    add_box("TerSofaS", (0.15, 0.24, 6.73), (2.1, 0.34, 0.84), mats["cream"], 0.07)
    add_box("TerSofaB", (0.15, 0.50, 6.37), (2.1, 0.38, 0.18), mats["cream"], 0.06)
    add_cyl("TerOttoman", (0.15, 0.20, 7.45), 0.42, 0.40, 0.36, mats["greige"], 28)
    add_sky_tree("SkyTreeL", (-3.5, 0, 7.30), 4.4, mats)
    add_sky_tree("SkyTreeR", (3.8, 0, 7.30), 4.4, mats)

    # UPPER MEZZANINE GALLERY (y = 3.35m — White Fascia, Teak Underside Soffit, Frameless Glass + Bronze Top Rail!)
    add_box("MezSlabL", (-3.825, upperY - 0.06, -2.575), (13.95, 0.16, 6.05), mats["marble"], 0.008)
    add_box("MezSlabR", (7.75, upperY - 0.06, -2.575), (6.1, 0.16, 6.05), mats["marble"], 0.008)
    add_box("MezBridgeF", (3.925, upperY - 0.06, -0.10), (1.55, 0.16, 1.10), mats["marble"], 0.008)
    add_box("MezBridgeR", (3.925, upperY - 0.06, -5.075), (1.55, 0.16, 1.05), mats["marble"], 0.008)
    add_box("MezFascia", (0, upperY - 0.05, 0.45), (12.2, 0.26, 0.09), mats["ceiling"], 0.008)
    add_box("MezSoffitL", (-3.825, upperY - 0.15, -2.575), (13.95, 0.03, 6.0), mats["teak"], 0.004)
    add_box("MezSoffitR", (7.75, upperY - 0.15, -2.575), (6.1, 0.03, 6.0), mats["teak"], 0.004)
    add_box("MezSoffitF", (3.925, upperY - 0.15, -0.10), (1.55, 0.03, 1.1), mats["teak"], 0.004)
    # Continuous Frameless Glass Overlook Balustrade + Bronze Top Rail
    add_box("MezGlass", (0, upperY + 0.54, 0.36), (12.0, 1.04, 0.025), mats["glass"], 0.0)
    add_box("MezRail", (0, upperY + 1.07, 0.36), (12.04, 0.04, 0.055), mats["bronze"], 0.006)
    # Upper Mezzanine Perimeter Enclosure & Entertainment Cinema Room (01)
    add_box("UpBack", (0, upperY + 1.24, -5.6), (21.8, 2.48, 0.2), mats["plaster"], 0.008)
    add_box("UpWallL", (-6.0, upperY + 1.24, -3.82), (0.18, 2.48, 3.55), mats["plaster"], 0.008)
    add_box("UpWallR", (6.0, upperY + 1.24, -3.52), (0.18, 2.48, 4.15), mats["plaster"], 0.008)
    add_box("EntMediaWall", (-1.4, upperY + 1.24, -5.40), (5.6, 2.44, 0.06), mats["walnut"], 0.006)
    add_box("EntOLED", (-1.4, upperY + 1.38, -5.33), (2.25, 1.22, 0.04), mats["oled"], 0.008)
    add_box("EntConsole", (-1.4, upperY + 0.22, -5.10), (3.6, 0.34, 0.44), mats["charcoal"], 0.015)
    add_box("EntRug", (-1.4, upperY + 0.012, -2.85), (5.4, 0.024, 3.6), mats["rug"], 0.008)
    add_box("EntSofaS", (-1.4, upperY + 0.24, -1.45), (3.4, 0.38, 1.02), mats["cream"], 0.08)
    add_box("EntSofaB", (-1.4, upperY + 0.54, -1.01), (3.4, 0.42, 0.22), mats["cream"], 0.07)
    add_box("EntPil1", (-2.55, upperY + 0.56, -1.23), (0.42, 0.34, 0.14), mats["royalblue"], 0.06)
    add_box("EntPil2", (-0.25, upperY + 0.56, -1.23), (0.42, 0.34, 0.14), mats["brass"], 0.06)
    add_cyl("EntTable", (-1.4, upperY + 0.18, -2.90), 0.66, 0.60, 0.36, mats["calacatta"], 32)

    # Imported Poly Haven Models
    import_gltf_at("ceramic_vase_01/ceramic_vase_01.gltf", (1.85, 0.79, 3.45), 0, 0.32, "DupVase")
    import_gltf_at("modern_arm_chair_01/modern_arm_chair_01.gltf", (-1.65, 0.0, 6.95), -28, 0.84, "TerChairL")
    import_gltf_at("modern_arm_chair_01/modern_arm_chair_01.gltf", (1.95, 0.0, 6.95), 28, 0.84, "TerChairR")
    import_gltf_at("mid_century_lounge_chair/mid_century_lounge_chair.gltf", (-3.55, upperY, -2.65), 65, 0.84, "EntChair")
    import_gltf_at("potted_plant_01/potted_plant_01.gltf", (1.15, upperY, -4.65), 0, 1.55, "EntPlant")

    # Double-Height Golden Sunset Lighting
    add_sun(energy=6.2, rot_deg=(60, -18, -32), color=(1.0, 0.81, 0.56))
    add_area_light("Portal_DupVoid", (0.15, 2.9, 7.8), 8.6, 5.2, 620.0, (1.0, 0.89, 0.74), (82, 0, 0))
    add_area_light("Fill_VoidTop", (0.2, 5.4, 3.4), 7.2, 3.4, 280.0, (1.0, 0.92, 0.80), (0, 0, 0))
    add_area_light("Fill_DupKit", (0.25, 2.95, -2.6), 4.0, 2.6, 220.0, (1.0, 0.94, 0.85), (0, 0, 0))
    add_area_light("Fill_Mez", (-1.4, upperY + 2.2, -2.6), 5.0, 3.0, 240.0, (1.0, 0.92, 0.80), (0, 0, 0))

    # Render all 3 Ray-Traced 360° Duplex Penthouse Panoramas!
    render_360_shot("5bhk-salon", (-0.65, 1.60, 1.95), yaw_deg=180.0)
    render_360_shot("5bhk-terrace", (0.15, 1.55, 6.65), yaw_deg=180.0)
    render_360_shot("5bhk-mezzanine", (-1.15, upperY + 1.52, -0.55), yaw_deg=180.0)


def main():
    build_and_render_4bhk()
    build_and_render_5bhk_duplex()
    print("[Cycles 360] ALL 7 PHOTOREALISTIC 360° PANORAMAS COMPLETE!")


if __name__ == "__main__":
    main()

