"""
Raamah ELLEMENTO — Ultra-Realistic 4K Blender Cycles OptiX ArchViz Builder & Lightmap Baker
-------------------------------------------------------------------------------------------
Run headless:
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" --background --python "d:\\Real Estate\\blender\\build_ellemento_cycles.py"

Outputs:
  - d:\\Real Estate\\blender\\raamah_ellemento.blend  (Editable Blender 5 project)
  - d:\\Real Estate\\blender\\ellemento-baked.glb     (4K Cycles OptiX-baked web-ready GLB)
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
OUTPUT_GLB = os.path.join(PROJECT_ROOT, "blender", "ellemento-baked.glb")
OUTPUT_BLEND = os.path.join(PROJECT_ROOT, "blender", "raamah_ellemento.blend")

WALL_H = 3.25


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def configure_cycles():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 80
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 5
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 4

    prefs = bpy.context.preferences.addons["cycles"].preferences
    gpu_enabled = False
    for device_type in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = device_type
            prefs.get_devices()
            for dev in prefs.devices:
                if dev.type == device_type:
                    dev.use = True
                    gpu_enabled = True
            if gpu_enabled:
                scene.cycles.device = "GPU"
                print(f"[Cycles] Enabled GPU acceleration: {device_type}")
                break
        except Exception:
            continue
    if not gpu_enabled:
        scene.cycles.device = "CPU"
        print("[Cycles] Using multi-threaded CPU + OpenImageDenoise")

    try:
        scene.view_settings.view_transform = "AgX"
    except Exception:
        scene.view_settings.view_transform = "Filmic"
    scene.view_settings.exposure = 0.15


def setup_world_hdri():
    scene = bpy.context.scene
    world = bpy.data.worlds.new("EllementoWorld")
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 1.65

    if os.path.exists(HDRI_PATH):
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(HDRI_PATH, check_existing=True)
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(125.0))
        texcoord = nt.nodes.new("ShaderNodeTexCoord")
        nt.links.new(texcoord.outputs["Generated"], mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    else:
        bg.inputs["Color"].default_value = (0.95, 0.82, 0.68, 1.0)

    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def make_pbr_material(
    name,
    base_color=(0.9, 0.88, 0.84, 1.0),
    roughness=0.5,
    metallic=0.0,
    diff_path=None,
    rough_path=None,
    norm_path=None,
    uv_scale=(1.0, 1.0),
    emission_color=None,
    emission_strength=0.0,
):
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic

    if emission_color and emission_strength > 0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = emission_color
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (uv_scale[0], uv_scale[1], 1.0)
    nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])

    if diff_path and os.path.exists(diff_path):
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(diff_path, check_existing=True)
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    if rough_path and os.path.exists(rough_path):
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(rough_path, check_existing=True)
        tex.image.colorspace_settings.name = "Non-Color"
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Roughness"])

    if norm_path and os.path.exists(norm_path):
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(norm_path, check_existing=True)
        tex.image.colorspace_settings.name = "Non-Color"
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = 0.45
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def three_to_blender(x, y, z):
    """Convert Three.js (X, Y-up, Z-front) to Blender (X, -Z-front, Y-up)."""
    return (x, -z, y)


def add_box(name, center, size, material, bevel=0.012, collection=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    (collection or bpy.context.scene.collection).objects.link(obj)

    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel,
            segments=2,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()

    for poly in mesh.polygons:
        poly.use_smooth = True

    obj.location = Vector(center)
    obj.data.materials.append(material)
    return obj


def add_cylinder(name, center, radius, depth, material, segments=24, collection=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    (collection or bpy.context.scene.collection).objects.link(obj)

    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=depth,
    )
    bm.to_mesh(mesh)
    bm.free()

    for poly in mesh.polygons:
        poly.use_smooth = True

    obj.location = Vector(center)
    obj.data.materials.append(material)
    return obj


def add_point_light(name, pos_three, energy=85.0, color=(1.0, 0.90, 0.76), radius=0.35):
    ldata = bpy.data.lights.new(name=name, type="POINT")
    ldata.energy = energy
    ldata.color = color
    ldata.shadow_soft_size = radius
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    bpy.context.scene.collection.objects.link(lobj)
    lobj.location = Vector(three_to_blender(*pos_three))
    return lobj


def add_area_light(name, pos_three, size_x=3.0, size_y=2.0, energy=120.0, color=(1.0, 0.93, 0.82), rot_deg=(0, 0, 0)):
    ldata = bpy.data.lights.new(name=name, type="AREA")
    ldata.shape = "RECTANGLE"
    ldata.size = size_x
    ldata.size_y = size_y
    ldata.energy = energy
    ldata.color = color
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    bpy.context.scene.collection.objects.link(lobj)
    lobj.location = Vector(three_to_blender(*pos_three))
    lobj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return lobj


def import_polyhaven_gltf(rel_path, location, rot_z_deg=0.0, target_height=None, target_width=None, name_prefix="Asset"):
    full_path = os.path.join(MODELS_DIR, rel_path)
    if not os.path.exists(full_path):
        print(f"[Warn] Missing model: {full_path}")
        return None

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=full_path)
    added = [o for o in bpy.data.objects if o not in before]
    if not added:
        return None

    parent = bpy.data.objects.new(name_prefix, None)
    bpy.context.scene.collection.objects.link(parent)
    for o in added:
        if o.parent is None:
            o.parent = parent

    bpy.context.view_layer.update()

    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for o in added:
        if o.type == "MESH":
            for corner in o.bound_box:
                wc = o.matrix_world @ Vector(corner)
                min_v.x = min(min_v.x, wc.x)
                min_v.y = min(min_v.y, wc.y)
                min_v.z = min(min_v.z, wc.z)
                max_v.x = max(max_v.x, wc.x)
                max_v.y = max(max_v.y, wc.y)
                max_v.z = max(max_v.z, wc.z)

    size = max_v - min_v
    scale = 1.0
    if target_height and size.z > 0.001:
        scale = target_height / size.z
    elif target_width and max(size.x, size.y) > 0.001:
        scale = target_width / max(size.x, size.y)

    parent.scale = (scale, scale, scale)
    parent.rotation_euler = (0.0, 0.0, math.radians(rot_z_deg))
    cx = (min_v.x + max_v.x) * 0.5 * scale
    cy = (min_v.y + max_v.y) * 0.5 * scale
    parent.location = (location[0] - cx, location[1] - cy, location[2] - min_v.z * scale)
    return parent


def add_luxury_bed(prefix, cx, cz, orient, mats, arch_col):
    """Add a plush king/queen bed with tufted headboard, duvet, pillows, nightstands & warm lamps."""
    # orient: 'x+' headboard on -x side facing +x; 'x-' headboard on +x side facing -x; 'z+' headboard on -z side facing +z
    if orient == "x+":
        add_box(f"{prefix}_Frame", three_to_blender(cx, 0.16, cz), (2.16, 1.92, 0.30), mats["walnut"], 0.02, arch_col)
        add_box(f"{prefix}_Mattress", three_to_blender(cx + 0.04, 0.40, cz), (2.04, 1.82, 0.28), mats["cream"], 0.08, arch_col)
        add_box(f"{prefix}_Duvet", three_to_blender(cx + 0.22, 0.44, cz), (1.58, 1.88, 0.26), mats["linen"], 0.09, arch_col)
        add_box(f"{prefix}_Throw", three_to_blender(cx + 0.72, 0.46, cz), (0.52, 1.90, 0.27), mats["olive"], 0.06, arch_col)
        add_box(f"{prefix}_Headboard", three_to_blender(cx - 1.02, 0.72, cz), (0.14, 2.30, 1.38), mats["taupe"], 0.03, arch_col)
        add_box(f"{prefix}_Pillow1", three_to_blender(cx - 0.72, 0.62, cz - 0.42), (0.42, 0.68, 0.18), mats["cream"], 0.06, arch_col)
        add_box(f"{prefix}_Pillow2", three_to_blender(cx - 0.72, 0.62, cz + 0.42), (0.42, 0.68, 0.18), mats["cream"], 0.06, arch_col)
        add_box(f"{prefix}_Rug", three_to_blender(cx + 0.15, 0.012, cz), (2.8, 2.9, 0.022), mats["rug"], 0.008, arch_col)
        for dz in (-1.28, 1.28):
            add_box(f"{prefix}_NS_{dz}", three_to_blender(cx - 0.80, 0.26, cz + dz), (0.46, 0.50, 0.48), mats["walnut"], 0.015, arch_col)
            add_cylinder(f"{prefix}_LampB_{dz}", three_to_blender(cx - 0.80, 0.58, cz + dz), 0.07, 0.16, mats["brass"], 18, arch_col)
            add_cylinder(f"{prefix}_LampS_{dz}", three_to_blender(cx - 0.80, 0.76, cz + dz), 0.12, 0.20, mats["lamp_glow"], 20, arch_col)
    elif orient == "x-":
        add_box(f"{prefix}_Frame", three_to_blender(cx, 0.16, cz), (2.16, 1.92, 0.30), mats["walnut"], 0.02, arch_col)
        add_box(f"{prefix}_Mattress", three_to_blender(cx - 0.04, 0.40, cz), (2.04, 1.82, 0.28), mats["cream"], 0.08, arch_col)
        add_box(f"{prefix}_Duvet", three_to_blender(cx - 0.22, 0.44, cz), (1.58, 1.88, 0.26), mats["linen"], 0.09, arch_col)
        add_box(f"{prefix}_Throw", three_to_blender(cx - 0.72, 0.46, cz), (0.52, 1.90, 0.27), mats["terracotta"], 0.06, arch_col)
        add_box(f"{prefix}_Headboard", three_to_blender(cx + 1.02, 0.72, cz), (0.14, 2.30, 1.38), mats["taupe"], 0.03, arch_col)
        add_box(f"{prefix}_Pillow1", three_to_blender(cx + 0.72, 0.62, cz - 0.42), (0.42, 0.68, 0.18), mats["cream"], 0.06, arch_col)
        add_box(f"{prefix}_Pillow2", three_to_blender(cx + 0.72, 0.62, cz + 0.42), (0.42, 0.68, 0.18), mats["cream"], 0.06, arch_col)
        add_box(f"{prefix}_Rug", three_to_blender(cx - 0.15, 0.012, cz), (2.8, 2.9, 0.022), mats["rug"], 0.008, arch_col)
        for dz in (-1.28, 1.28):
            add_box(f"{prefix}_NS_{dz}", three_to_blender(cx + 0.80, 0.26, cz + dz), (0.46, 0.50, 0.48), mats["walnut"], 0.015, arch_col)
            add_cylinder(f"{prefix}_LampB_{dz}", three_to_blender(cx + 0.80, 0.58, cz + dz), 0.07, 0.16, mats["brass"], 18, arch_col)
            add_cylinder(f"{prefix}_LampS_{dz}", three_to_blender(cx + 0.80, 0.76, cz + dz), 0.12, 0.20, mats["lamp_glow"], 20, arch_col)
    else:  # z+
        add_box(f"{prefix}_Frame", three_to_blender(cx, 0.16, cz), (1.80, 2.12, 0.30), mats["walnut"], 0.02, arch_col)
        add_box(f"{prefix}_Mattress", three_to_blender(cx, 0.40, cz + 0.04), (1.70, 2.00, 0.28), mats["cream"], 0.08, arch_col)
        add_box(f"{prefix}_Duvet", three_to_blender(cx, 0.44, cz + 0.22), (1.76, 1.54, 0.26), mats["linen"], 0.09, arch_col)
        add_box(f"{prefix}_Throw", three_to_blender(cx, 0.46, cz + 0.70), (1.78, 0.48, 0.27), mats["olive"], 0.06, arch_col)
        add_box(f"{prefix}_Headboard", three_to_blender(cx, 0.72, cz - 1.00), (2.15, 0.14, 1.35), mats["taupe"], 0.03, arch_col)
        add_box(f"{prefix}_Pillow1", three_to_blender(cx - 0.38, 0.62, cz - 0.70), (0.64, 0.40, 0.18), mats["cream"], 0.06, arch_col)
        add_box(f"{prefix}_Pillow2", three_to_blender(cx + 0.38, 0.62, cz - 0.70), (0.64, 0.40, 0.18), mats["cream"], 0.06, arch_col)
        add_box(f"{prefix}_Rug", three_to_blender(cx, 0.012, cz + 0.12), (2.6, 2.7, 0.022), mats["rug"], 0.008, arch_col)
        for dx in (-1.15, 1.15):
            add_box(f"{prefix}_NS_{dx}", three_to_blender(cx + dx, 0.26, cz - 0.78), (0.46, 0.46, 0.48), mats["walnut"], 0.015, arch_col)
            add_cylinder(f"{prefix}_LampS_{dx}", three_to_blender(cx + dx, 0.68, cz - 0.78), 0.10, 0.22, mats["lamp_glow"], 18, arch_col)


def add_curtain_drapes(prefix, x_start, x_end, z_pos, mat_sheer, arch_col):
    """Sculpted vertical sheer linen curtain folds framing floor-to-ceiling glazing."""
    folds = 6
    span = abs(x_end - x_start)
    step = span / max(folds, 1)
    for i in range(folds):
        fx = min(x_start, x_end) + (i + 0.5) * step
        fz = z_pos + (0.04 if i % 2 == 0 else -0.04)
        add_cylinder(
            f"{prefix}_Fold_{i}",
            three_to_blender(fx, WALL_H / 2 - 0.04, fz),
            step * 0.56,
            WALL_H - 0.10,
            mat_sheer,
            12,
            arch_col,
        )


def build_ellemento_architecture():
    mats = {
        "trav": make_pbr_material("Ellemento_Travertine_Floor", base_color=(0.86, 0.83, 0.77, 1.0), roughness=0.26, uv_scale=(6.0, 4.0)),
        "plaster": make_pbr_material(
            "Ellemento_Venetian_Plaster",
            base_color=(0.91, 0.88, 0.83, 1.0),
            roughness=0.76,
            diff_path=os.path.join(TEXTURES_DIR, "plaster", "diff.jpg"),
            rough_path=os.path.join(TEXTURES_DIR, "plaster", "rough.jpg"),
            norm_path=os.path.join(TEXTURES_DIR, "plaster", "nor.jpg"),
            uv_scale=(2.5, 1.2),
        ),
        "oak": make_pbr_material(
            "Ellemento_Oak_Woodwork",
            base_color=(0.64, 0.48, 0.34, 1.0),
            roughness=0.40,
            diff_path=os.path.join(TEXTURES_DIR, "herringbone", "diff.jpg"),
            rough_path=os.path.join(TEXTURES_DIR, "herringbone", "rough.jpg"),
            norm_path=os.path.join(TEXTURES_DIR, "herringbone", "nor.jpg"),
            uv_scale=(2.0, 2.0),
        ),
        "walnut": make_pbr_material("Ellemento_Smoked_Walnut", base_color=(0.24, 0.14, 0.08, 1.0), roughness=0.36),
        "brass": make_pbr_material("Ellemento_Brushed_Brass", base_color=(0.80, 0.65, 0.38, 1.0), roughness=0.22, metallic=0.92),
        "balcony": make_pbr_material("Ellemento_Balcony_Deck", base_color=(0.56, 0.54, 0.50, 1.0), roughness=0.72),
        "cream": make_pbr_material("Ellemento_Cream_Boucle", base_color=(0.90, 0.86, 0.80, 1.0), roughness=0.88),
        "linen": make_pbr_material("Ellemento_Warm_Linen", base_color=(0.84, 0.79, 0.72, 1.0), roughness=0.86),
        "taupe": make_pbr_material("Ellemento_Taupe_Velvet", base_color=(0.56, 0.50, 0.44, 1.0), roughness=0.82),
        "olive": make_pbr_material("Ellemento_Olive_Accent", base_color=(0.38, 0.40, 0.20, 1.0), roughness=0.84),
        "terracotta": make_pbr_material("Ellemento_Terracotta", base_color=(0.62, 0.34, 0.22, 1.0), roughness=0.82),
        "rug": make_pbr_material("Ellemento_Woven_Rug", base_color=(0.78, 0.73, 0.65, 1.0), roughness=0.94),
        "marble": make_pbr_material("Ellemento_Calacatta_Marble", base_color=(0.94, 0.92, 0.89, 1.0), roughness=0.16),
        "oled": make_pbr_material("Ellemento_OLED_Screen", base_color=(0.04, 0.04, 0.05, 1.0), roughness=0.08, metallic=0.15),
        "art_gold": make_pbr_material("Ellemento_Art_Gold", base_color=(0.68, 0.52, 0.32, 1.0), roughness=0.62),
        "sheer": make_pbr_material("Ellemento_Sheer_Curtain", base_color=(0.93, 0.90, 0.85, 1.0), roughness=0.90),
        "ceiling": make_pbr_material("Ellemento_Gypsum_Ceiling", base_color=(0.95, 0.93, 0.90, 1.0), roughness=0.84),
        "cove": make_pbr_material(
            "Ellemento_Warm_Cove",
            base_color=(1.0, 0.95, 0.85, 1.0),
            emission_color=(1.0, 0.86, 0.62, 1.0),
            emission_strength=10.0,
        ),
        "lamp_glow": make_pbr_material(
            "Ellemento_Lamp_Glow",
            base_color=(1.0, 0.96, 0.88, 1.0),
            emission_color=(1.0, 0.84, 0.56, 1.0),
            emission_strength=6.5,
        ),
    }

    arch_col = bpy.data.collections.new("Architecture_Bake")
    bpy.context.scene.collection.children.link(arch_col)

    ceil_col = bpy.data.collections.new("Ceiling_Bake")
    bpy.context.scene.collection.children.link(ceil_col)

    # 1. Floorplate (21.6m x 11.2m) + Cantilevered 5A Big Balcony + Baseboards
    add_box("Floor_Salon", three_to_blender(0, -0.1, 0), (21.6, 11.2, 0.2), mats["trav"], 0.005, arch_col)
    add_box("Balcony_5A_Deck", three_to_blender(1.0, -0.11, 6.85), (6.8, 2.5, 0.2), mats["balcony"], 0.005, arch_col)
    add_box("Balcony_Rail_Cap", three_to_blender(1.0, 1.06, 8.05), (6.8, 0.06, 0.04), mats["walnut"], 0.006, arch_col)

    # 2. Brochure Page 24 Walls (Exact 21.6m x 11.2m coordinates)
    walls = [
        ("Wall_Back", (0, WALL_H / 2, -5.6), (21.8, 0.2, WALL_H), mats["plaster"]),
        ("Wall_Left", (-10.8, WALL_H / 2, 0), (0.2, 11.2, WALL_H), mats["plaster"]),
        ("Wall_Parent_Living", (-4.8, WALL_H / 2, 3.65), (0.18, 3.9, WALL_H), mats["plaster"]),
        ("Wall_Parent_Foyer", (-7.8, WALL_H / 2, 0.4), (6.0, 0.18, WALL_H), mats["plaster"]),
        ("Wall_4A_Bath", (-8.8, WALL_H / 2, 3.8), (0.16, 3.6, WALL_H), mats["trav"]),
        ("Wall_Foyer_External_A", (-7.4, WALL_H / 2, -4.0), (0.16, 3.2, WALL_H), mats["plaster"]),
        ("Wall_Foyer_External_B", (-7.4, WALL_H / 2, -0.3), (0.16, 1.4, WALL_H), mats["plaster"]),
        ("Wall_Foyer_Kitchen", (-4.8, WALL_H / 2, -3.5), (0.18, 4.2, WALL_H), mats["plaster"]),
        ("Wall_Kitchen_Living", (-2.95, WALL_H / 2, 0.4), (3.7, 0.18, WALL_H), mats["plaster"]),
        ("Wall_Kitchen_Guest", (0.8, WALL_H / 2, -3.3), (0.18, 4.6, WALL_H), mats["plaster"]),
        ("Wall_Guest_North", (2.05, WALL_H / 2, -1.0), (2.5, 0.18, WALL_H), mats["plaster"]),
        ("Wall_Guest_Bath", (4.8, WALL_H / 2, -3.3), (0.18, 4.6, WALL_H), mats["trav"]),
        ("Wall_Dining_MasterBath", (4.8, WALL_H / 2, 3.4), (0.18, 4.4, WALL_H), mats["trav"]),
        ("Wall_MasterBath_Master", (6.8, WALL_H / 2, 4.1), (0.18, 3.0, WALL_H), mats["trav"]),
        ("Wall_MasterBath_South", (5.8, WALL_H / 2, 1.2), (2.0, 0.18, WALL_H), mats["trav"]),
        ("Wall_Master_Hall", (9.5, WALL_H / 2, 0.6), (2.6, 0.18, WALL_H), mats["plaster"]),
        ("Wall_Kids_Hall", (9.5, WALL_H / 2, -0.6), (2.6, 0.18, WALL_H), mats["plaster"]),
        ("Wall_Kids_Bath", (6.8, WALL_H / 2, -4.0), (0.16, 3.2, WALL_H), mats["trav"]),
    ]
    for wname, pos, sz, mat in walls:
        add_box(wname, three_to_blender(*pos), sz, mat, 0.008, arch_col)

    # 3. Formal Living (03): Fluted Oak Slats, Under-Lit Media Console, Display Niche, 75" OLED, Channel-Tufted Sectional & Interlocking Stone Coffee Table
    add_box("FeatureWall_Oak_Base", three_to_blender(-4.68, WALL_H / 2, 3.65), (0.05, 3.8, WALL_H), mats["oak"], 0.004, arch_col)
    for idx in range(18):
        sz_pos = 1.90 + idx * 0.205
        add_box(f"Oak_Slat_{idx}", three_to_blender(-4.63, WALL_H / 2, sz_pos), (0.04, 0.07, WALL_H - 0.10), mats["walnut"], 0.005, arch_col)
    # Floating taupe/stone media console + warm under-cabinet LED strip + decor (living-dining.jpg & duplex-penthouse.jpg)
    add_box("Media_Console_Living", three_to_blender(-4.36, 0.28, 3.65), (0.48, 3.45, 0.34), mats["taupe"], 0.014, arch_col)
    add_box("Media_Under_LED", three_to_blender(-4.36, 0.09, 3.65), (0.36, 3.30, 0.02), mats["cove"], 0.0)
    add_box("Media_Display_Niche", three_to_blender(-4.46, 1.65, 1.98), (0.32, 0.62, 2.45), mats["walnut"], 0.01, arch_col)
    add_box("Media_Decor_Book1", three_to_blender(-4.32, 0.48, 2.65), (0.28, 0.36, 0.05), mats["cream"], 0.005, arch_col)
    add_box("Media_Decor_Book2", three_to_blender(-4.32, 0.53, 2.65), (0.24, 0.30, 0.04), mats["walnut"], 0.005, arch_col)
    add_cylinder("Media_Sculpture_Sphere", three_to_blender(-4.30, 0.56, 4.45), 0.11, 0.18, mats["oled"], 18, arch_col)
    add_box("OLED_TV_Living", three_to_blender(-4.58, 1.52, 3.65), (0.04, 1.98, 1.14), mats["oled"], 0.006, arch_col)
    add_box("Living_Rug", three_to_blender(-2.20, 0.012, 3.70), (4.1, 3.6, 0.022), mats["rug"], 0.008, arch_col)

    # Channel-Tufted Cream Modular Sofa + Deep Lakefront Daybed Chaise (lounge-lakeview.jpg & living-dining.jpg)
    for seg in range(5):
        sz_c = 2.42 + seg * 0.64
        add_box(f"Living_Sofa_Seat_{seg}", three_to_blender(-0.85, 0.24, sz_c), (1.06, 0.60, 0.36), mats["cream"], 0.08, arch_col)
        add_box(f"Living_Sofa_Back_{seg}", three_to_blender(-0.40, 0.56, sz_c), (0.26, 0.60, 0.44), mats["cream"], 0.07, arch_col)
    # Deep daybed chaise & side wooden plinth
    add_box("Living_Daybed_Chaise", three_to_blender(-1.72, 0.24, 2.28), (1.65, 1.02, 0.36), mats["cream"], 0.09, arch_col)
    add_box("Living_Side_Plinth", three_to_blender(-0.85, 0.20, 1.68), (0.58, 0.52, 0.36), mats["walnut"], 0.015, arch_col)
    # Signature glowing cylindrical frosted-glass lamp next to sofa (lounge-lakeview.jpg!)
    add_cylinder("Living_Cylinder_Lamp", three_to_blender(-0.85, 0.56, 1.68), 0.12, 0.36, mats["lamp_glow"], 24)
    # Olive & Sky-Blue Velvet Accent Pillows
    add_box("Living_Pillow_1", three_to_blender(-0.62, 0.56, 2.65), (0.18, 0.48, 0.40), mats["olive"], 0.07, arch_col)
    add_box("Living_Pillow_2", three_to_blender(-0.62, 0.56, 3.65), (0.18, 0.48, 0.40), mats["terracotta"], 0.07, arch_col)
    add_box("Living_Pillow_3", three_to_blender(-0.62, 0.56, 4.65), (0.18, 0.48, 0.40), mats["taupe"], 0.07, arch_col)

    # Signature Two-Tier Interlocking Travertine & Smoked-Stone Coffee Tables (duplex-penthouse.jpg!)
    add_box("CoffeeTable_Trav_Plinth", three_to_blender(-2.78, 0.18, 3.32), (0.58, 0.54, 0.36), mats["trav"], 0.015, arch_col)
    add_box("CoffeeTable_Dark_Plinth", three_to_blender(-2.22, 0.14, 4.18), (0.68, 0.56, 0.28), mats["walnut"], 0.015, arch_col)
    add_cylinder("CoffeeTable_Top_Smoked", three_to_blender(-2.62, 0.38, 3.45), 0.52, 0.04, mats["walnut"], 32, arch_col)
    add_cylinder("CoffeeTable_Top_Marble", three_to_blender(-2.28, 0.31, 4.02), 0.62, 0.04, mats["marble"], 32, arch_col)
    add_box("CoffeeTable_Book_1", three_to_blender(-2.62, 0.42, 3.45), (0.30, 0.24, 0.04), mats["cream"], 0.005, arch_col)
    add_box("CoffeeTable_Book_2", three_to_blender(-2.24, 0.35, 4.05), (0.32, 0.24, 0.04), mats["cream"], 0.005, arch_col)
    add_cylinder("CoffeeTable_Bowl", three_to_blender(-2.12, 0.42, 3.85), 0.11, 0.10, mats["terracotta"], 20, arch_col)

    # 4. Family Dining (05): Geometric Oak Feature Wall, Dual-Pedestal Oval Table, 12-Globe Brass Chandelier & Gallery Art (living-dining.jpg!)
    add_box("Dining_Rug", three_to_blender(2.25, 0.012, 4.05), (3.5, 2.8, 0.022), mats["rug"], 0.008, arch_col)
    # Full-height warm oak feature paneling behind dining with recessed vertical accent battens
    add_box("Dining_Oak_Panel", three_to_blender(4.68, WALL_H / 2, 3.40), (0.05, 4.2, WALL_H), mats["oak"], 0.005, arch_col)
    for b_idx in range(9):
        bz = 1.65 + b_idx * 0.44
        add_box(f"Dining_Oak_Reveal_{b_idx}", three_to_blender(4.64, WALL_H / 2, bz), (0.025, 0.03, WALL_H - 0.12), mats["walnut"], 0.003, arch_col)
    add_box("Dining_Sideboard", three_to_blender(4.40, 0.42, 3.45), (0.50, 2.25, 0.78), mats["walnut"], 0.015, arch_col)
    add_box("Dining_Art_Frame", three_to_blender(4.63, 1.75, 3.45), (0.04, 1.65, 1.15), mats["brass"], 0.005, arch_col)
    add_box("Dining_Art_Canvas", three_to_blender(4.60, 1.75, 3.45), (0.03, 1.55, 1.05), mats["art_gold"], 0.004, arch_col)

    # Signature Multi-Globe Brass & Frosted-Glass Chandelier above Dining Table (living-dining.jpg!)
    add_cylinder("Chandelier_Downrod", three_to_blender(2.25, 2.75, 4.05), 0.014, 0.98, mats["brass"], 12)
    add_box("Chandelier_MainBar", three_to_blender(2.25, 2.26, 4.05), (1.95, 0.024, 0.024), mats["brass"], 0.004)
    for gx in (-0.82, -0.49, -0.16, 0.16, 0.49, 0.82):
        add_cylinder(f"Chandelier_Globe_A_{gx}", three_to_blender(2.25 + gx, 2.26, 3.86), 0.085, 0.17, mats["lamp_glow"], 16)
        add_cylinder(f"Chandelier_Globe_B_{gx}", three_to_blender(2.25 + gx, 2.18, 4.24), 0.085, 0.17, mats["lamp_glow"], 16)

    # 5. Kitchen (06): Calacatta Marble Counters, Smoked Walnut Cabinets, Brass Task Strip & Stools
    add_box("Kitchen_Base_Counter", three_to_blender(-2.0, 0.45, -3.78), (4.4, 0.68, 0.9), mats["marble"], 0.012, arch_col)
    add_box("Kitchen_Backsplash", three_to_blender(-2.0, 1.45, -4.08), (4.4, 0.06, 1.15), mats["marble"], 0.005, arch_col)
    add_box("Kitchen_Upper_Walnut", three_to_blender(-2.0, 2.52, -3.82), (4.4, 0.54, 0.96), mats["walnut"], 0.01, arch_col)
    add_box("Kitchen_Task_LED", three_to_blender(-2.0, 2.02, -3.96), (4.2, 0.04, 0.02), mats["cove"], 0.0)
    add_box("Kitchen_Peninsula", three_to_blender(-4.35, 0.45, -1.8), (0.68, 3.0, 0.9), mats["marble"], 0.012, arch_col)
    for sz in (-2.55, -1.80, -1.05):
        add_cylinder(f"Kitchen_Stool_Seat_{sz}", three_to_blender(-3.65, 0.68, sz), 0.18, 0.08, mats["taupe"], 20, arch_col)
        add_cylinder(f"Kitchen_Stool_Leg_{sz}", three_to_blender(-3.65, 0.34, sz), 0.035, 0.66, mats["brass"], 12, arch_col)

    # 6. All 4 Bedrooms Furnished + Built-In Wardrobes
    add_luxury_bed("MasterBed", 8.05, 3.25, "x+", mats, arch_col)
    add_box("Master_Wardrobe", three_to_blender(9.45, 1.38, 0.94), (2.2, 0.56, 2.75), mats["walnut"], 0.01, arch_col)

    add_luxury_bed("ParentBed", -6.05, 3.25, "x-", mats, arch_col)
    add_box("Parent_Wardrobe", three_to_blender(-7.25, 1.38, 0.74), (2.2, 0.56, 2.75), mats["walnut"], 0.01, arch_col)

    add_luxury_bed("KidsBed", 8.55, -3.15, "x+", mats, arch_col)
    add_box("Kids_Wardrobe", three_to_blender(9.45, 1.38, -0.94), (2.2, 0.56, 2.75), mats["walnut"], 0.01, arch_col)

    add_luxury_bed("GuestBed", 2.85, -3.45, "z+", mats, arch_col)
    add_box("Guest_Wardrobe", three_to_blender(1.22, 1.38, -3.35), (0.56, 2.0, 2.75), mats["walnut"], 0.01, arch_col)

    # 7. Master & Parent Bathrooms: Floating Travertine Vanities + Backlit Mirrors
    add_box("Master_Vanity", three_to_blender(5.20, 0.68, 4.35), (0.54, 1.85, 0.42), mats["marble"], 0.015, arch_col)
    add_box("Master_Mirror_Glow", three_to_blender(4.92, 1.65, 4.35), (0.04, 1.65, 1.05), mats["lamp_glow"], 0.008)
    add_box("Parent_Vanity", three_to_blender(-9.25, 0.68, 4.05), (0.54, 1.65, 0.42), mats["marble"], 0.015, arch_col)
    add_box("Parent_Mirror_Glow", three_to_blender(-8.92, 1.65, 4.05), (0.04, 1.45, 1.00), mats["lamp_glow"], 0.008)

    # 8. Sheer Floor-to-Ceiling Linen Curtains framing the Lakefront Glass
    add_curtain_drapes("Curtain_Living_L", -4.65, -3.75, 5.42, mats["sheer"], arch_col)
    add_curtain_drapes("Curtain_Master_L", 6.95, 7.75, 5.42, mats["sheer"], arch_col)
    add_curtain_drapes("Curtain_Parent_L", -8.65, -7.85, 5.42, mats["sheer"], arch_col)

    # 9. Architectural Gypsum Ceiling (separate mesh so Dollhouse hides it while Walkthrough/FPV shows it!)
    add_box("Ceiling_Main_Slab", three_to_blender(0, WALL_H + 0.08, 0), (21.8, 11.4, 0.16), mats["ceiling"], 0.005, ceil_col)
    add_box("Ceiling_Salon_Drop", three_to_blender(-0.2, WALL_H - 0.06, 3.2), (8.8, 4.6, 0.12), mats["ceiling"], 0.008, ceil_col)
    # Modern 3-Blade Architectural Ceiling Fans (living-dining.jpg) on toggleable ceiling!
    for fx, fz in [(-2.1, 3.6), (2.25, 2.1)]:
        add_cylinder(f"Ceiling_Fan_Hub_{fx}", three_to_blender(fx, WALL_H - 0.24, fz), 0.10, 0.16, mats["ceiling"], 16, ceil_col)
        add_box(f"Ceiling_Fan_BladeA_{fx}", three_to_blender(fx, WALL_H - 0.28, fz), (1.35, 0.12, 0.018), mats["ceiling"], 0.004, ceil_col)
        add_box(f"Ceiling_Fan_BladeB_{fx}", three_to_blender(fx, WALL_H - 0.28, fz), (0.12, 1.35, 0.018), mats["ceiling"], 0.004, ceil_col)
    # Balcony woven ottoman & coffee table (duplex-penthouse.jpg)
    add_cylinder("Balcony_Woven_Ottoman", three_to_blender(1.05, 0.22, 6.90), 0.44, 0.42, mats["cream"], 24, arch_col)
    # Warm Recessed Architectural Cove Strips (real Cycles emitters)
    add_box("Cove_Living", three_to_blender(-4.58, WALL_H - 0.05, 3.65), (0.08, 3.8, 0.04), mats["cove"], 0.0)
    add_box("Cove_Salon_Front", three_to_blender(-0.2, WALL_H - 0.05, 5.45), (8.6, 0.08, 0.04), mats["cove"], 0.0)
    add_box("Cove_Master", three_to_blender(8.5, WALL_H - 0.05, 5.42), (3.4, 0.08, 0.04), mats["cove"], 0.0)
    add_box("Cove_Parent", three_to_blender(-6.6, WALL_H - 0.05, 5.42), (3.2, 0.08, 0.04), mats["cove"], 0.0)

    # Recessed Ceiling Downlights (visible emitters on ceiling)
    for lx, lz in [
        (-2.6, 3.6), (0.0, 3.6), (2.4, 3.6), (-2.2, -1.8),
        (-6.2, 3.2), (8.4, 3.2), (8.4, -3.2), (2.8, -3.2), (-6.0, -2.5),
    ]:
        add_cylinder(f"Downlight_{lx}_{lz}", three_to_blender(lx, WALL_H - 0.015, lz), 0.065, 0.025, mats["lamp_glow"], 14)

    # 10. Real Poly Haven Photorealistic 3D Furniture Models
    import_polyhaven_gltf("mid_century_lounge_chair/mid_century_lounge_chair.gltf", three_to_blender(-2.65, 0.0, 1.45), 25, target_height=0.85, name_prefix="LoungeChair")
    import_polyhaven_gltf("modern_arm_chair_01/modern_arm_chair_01.gltf", three_to_blender(-0.25, 0.0, 6.75), -20, target_height=0.82, name_prefix="BalconyChair1")
    import_polyhaven_gltf("modern_arm_chair_01/modern_arm_chair_01.gltf", three_to_blender(2.35, 0.0, 6.75), 20, target_height=0.82, name_prefix="BalconyChair2")
    import_polyhaven_gltf("dining_table/dining_table.gltf", three_to_blender(2.25, 0.0, 4.05), 0, target_height=0.76, name_prefix="DiningTable")
    for cx in (-0.82, 0.0, 0.82):
        import_polyhaven_gltf("dining_chair_02/dining_chair_02.gltf", three_to_blender(2.25 + cx, 0.0, 3.35), 0, target_height=0.86, name_prefix="DiningChair")
        import_polyhaven_gltf("dining_chair_02/dining_chair_02.gltf", three_to_blender(2.25 + cx, 0.0, 4.75), 180, target_height=0.86, name_prefix="DiningChair")
    import_polyhaven_gltf("modern_wooden_cabinet/modern_wooden_cabinet.gltf", three_to_blender(-6.72, 0.0, -2.95), 90, target_height=0.62, name_prefix="FoyerCredenza")
    import_polyhaven_gltf("ceramic_vase_01/ceramic_vase_01.gltf", three_to_blender(2.25, 0.76, 4.05), 0, target_height=0.28, name_prefix="DiningTableVase")
    import_polyhaven_gltf("potted_plant_01/potted_plant_01.gltf", three_to_blender(4.1, 0.0, 1.8), 0, target_height=1.65, name_prefix="PlantSalon")
    import_polyhaven_gltf("potted_plant_04/potted_plant_04.gltf", three_to_blender(9.9, 0.0, 4.8), 0, target_height=1.15, name_prefix="PlantMaster")
    import_polyhaven_gltf("potted_plant_04/potted_plant_04.gltf", three_to_blender(-3.6, 0.0, 6.85), 0, target_height=1.10, name_prefix="PlantBalcony")

    # 11. Real Cycles Golden-Hour Sun + Warm Architectural Interior Area & Point Lights
    sun_data = bpy.data.lights.new(name="Sunset_Sun", type="SUN")
    sun_data.energy = 4.2
    sun_data.color = (1.0, 0.84, 0.64)
    sun_data.angle = math.radians(2.0)
    sun_obj = bpy.data.objects.new(name="Sunset_Sun", object_data=sun_data)
    bpy.context.scene.collection.objects.link(sun_obj)
    sun_obj.rotation_euler = (math.radians(58), math.radians(-16), math.radians(-32))

    # Warm soft interior fill lights so every room has luminous, realistic bounce illumination
    add_area_light("Area_Salon", (-1.2, 2.95, 3.6), size_x=4.5, size_y=2.8, energy=220.0, color=(1.0, 0.92, 0.80))
    add_area_light("Area_Dining", (2.4, 2.95, 3.8), size_x=3.2, size_y=2.4, energy=180.0, color=(1.0, 0.90, 0.76))
    add_area_light("Area_Kitchen", (-2.0, 2.95, -2.2), size_x=3.4, size_y=2.2, energy=150.0, color=(1.0, 0.94, 0.85))
    add_point_light("Light_Master", (8.2, 2.75, 3.2), energy=140.0, color=(1.0, 0.89, 0.74), radius=0.45)
    add_point_light("Light_Parent", (-6.2, 2.75, 3.2), energy=140.0, color=(1.0, 0.89, 0.74), radius=0.45)
    add_point_light("Light_Kids", (8.5, 2.75, -3.1), energy=120.0, color=(1.0, 0.91, 0.78), radius=0.4)
    add_point_light("Light_Guest", (2.8, 2.75, -3.2), energy=120.0, color=(1.0, 0.91, 0.78), radius=0.4)
    add_point_light("Light_Foyer", (-6.0, 2.75, -2.4), energy=95.0, color=(1.0, 0.88, 0.72), radius=0.35)
    add_point_light("Light_MasterBath", (5.8, 2.70, 3.6), energy=80.0, color=(1.0, 0.94, 0.84), radius=0.35)

    return arch_col, ceil_col


def bake_collection_combined(col, target_name, mat_name, img_name, resolution, emissive_strength=0.75):
    objs = [o for o in col.objects if o.type == "MESH"]
    if not objs:
        return None

    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    shell = bpy.context.view_layer.objects.active
    shell.name = target_name

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.012)
    bpy.ops.object.mode_set(mode="OBJECT")

    bake_img = bpy.data.images.new(img_name, width=resolution, height=resolution, alpha=False)
    for slot in shell.material_slots:
        mat = slot.material
        if not mat or not mat.node_tree:
            continue
        nt = mat.node_tree
        img_node = nt.nodes.new("ShaderNodeTexImage")
        img_node.image = bake_img
        nt.nodes.active = img_node

    print(f"[Cycles] Baking {resolution}x{resolution} Path-Traced GI for {target_name}...")
    bpy.context.scene.cycles.bake_type = "COMBINED"
    bpy.context.scene.render.bake.use_pass_direct = True
    bpy.context.scene.render.bake.use_pass_indirect = True
    bpy.context.scene.render.bake.use_pass_diffuse = True
    bpy.context.scene.render.bake.use_pass_glossy = False
    bpy.context.scene.render.bake.margin = 8
    bpy.ops.object.bake(type="COMBINED")

    baked_mat = bpy.data.materials.new(mat_name)
    nt = baked_mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.52
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bake_img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if "Emission Color" in bsdf.inputs:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emissive_strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    shell.data.materials.clear()
    shell.data.materials.append(baked_mat)
    bake_img.pack()
    print(f"[Cycles] Bake complete for {target_name}!")
    return shell


def main():
    clear_scene()
    configure_cycles()
    setup_world_hdri()
    arch_col, ceil_col = build_ellemento_architecture()

    # Bake 4K GI for the main architectural shell + furniture, and 1K GI for the toggleable ceiling
    bake_collection_combined(arch_col, "Ellemento_Baked_Architecture", "Ellemento_Cycles_Baked_Mat", "Ellemento_Cycles_GI_4K", 4096, 0.78)
    bake_collection_combined(ceil_col, "Ellemento_Baked_Ceiling", "Ellemento_Cycles_Baked_Ceiling_Mat", "Ellemento_Cycles_Ceil_1K", 1024, 0.76)

    os.makedirs(os.path.dirname(OUTPUT_BLEND), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=OUTPUT_BLEND)
    print(f"[Export] Saved editable Blender project: {OUTPUT_BLEND}")

    bpy.ops.export_scene.gltf(
        filepath=OUTPUT_GLB,
        export_format="GLB",
        export_image_format="JPEG",
        export_image_quality=88,
        export_materials="EXPORT",
        export_yup=True,
    )
    print(f"[Export] Exported 4K Cycles-baked GLB: {OUTPUT_GLB}")


if __name__ == "__main__":
    main()
