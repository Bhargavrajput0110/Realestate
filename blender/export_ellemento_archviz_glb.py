"""
Raamah ELLEMENTO — Architectural-Grade 4B2HK GLB Builder & Cycles OptiX Lightmap Baker
Runs in Blender 5.3+ (headless):
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python blender/export_ellemento_archviz_glb.py

Coordinates match Three.js `Residence4BHK.tsx` & `houseColliders.ts` 1:1 (glTF exporter converts Blender Z-up -> Three.js Y-up cleanly:
  Blender (X, Y, Z) -> Three.js (X, Z, -Y), so Three.js (tx, ty, tz) = Blender (tx, -tz, ty)).
Exports:
  - public/models/ellemento-4bhk-archviz.glb  (sharp tiled PBR + sculpted architecture + real Poly Haven furniture)
  - public/lightmaps/4bhk_floor_lm.jpg        (2048x2048 Cycles OptiX RTX baked lighting on UV1)
  - public/lightmaps/4bhk_walls_lm.jpg        (2048x2048 Cycles OptiX RTX baked lighting on UV1)
  - public/lightmaps/4bhk_ceiling_lm.jpg      (1024x1024 Cycles OptiX RTX baked lighting on UV1)
"""

import bpy
import bmesh
import math
import os
from mathutils import Vector, Euler

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TEX_DIR = os.path.join(PROJECT_ROOT, "public", "textures")
MODELS_DIR = os.path.join(PROJECT_ROOT, "public", "models")
OUT_GLB = os.path.join(PROJECT_ROOT, "public", "models", "ellemento-4bhk-archviz.glb")
OUT_LM_DIR = os.path.join(PROJECT_ROOT, "public", "lightmaps")
os.makedirs(OUT_LM_DIR, exist_ok=True)

H = 3.25  # 4B2HK ceiling height in meters


def tj(x, y, z):
    """Convert Three.js (X, Y-up, Z-south/north) -> Blender (X, -Z, Y-up)."""
    return (x, -z, y)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def configure_cycles():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    device_set = False
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == backend]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type == backend
                scene.cycles.device = "GPU"
                print(f"[Cycles] Using {backend} GPU: {[d.name for d in gpus]}")
                device_set = True
                break
        except Exception:
            pass
    if not device_set:
        scene.cycles.device = "CPU"
        print("[Cycles] Fallback to CPU")

    scene.cycles.samples = 96
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 2
    scene.cycles.bake_type = "DIFFUSE"
    scene.render.bake.use_pass_direct = True
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.use_pass_color = False  # Pure lighting/GI/AO lightmap!
    scene.render.bake.margin = 16

    # World: Warm golden-hour sky + soft ambient fill
    world = bpy.data.worlds.new("EllementoWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.85, 0.88, 0.96, 1.0)
    bg.inputs["Strength"].default_value = 0.72
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def load_img(rel_path, colorspace="sRGB"):
    full = os.path.join(TEX_DIR, rel_path)
    if not os.path.exists(full):
        return None
    img = bpy.data.images.load(full, check_existing=True)
    try:
        img.colorspace_settings.name = colorspace
    except Exception:
        pass
    return img


def make_pbr_mat(name, base_color=(0.9, 0.88, 0.84, 1.0), diff=None, nor=None, rough=None,
                 roughness=0.5, metallic=0.0, coat=0.0, scale=(1.0, 1.0)):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat

    uv = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (scale[0], scale[1], 1.0)
    nt.links.new(uv.outputs["UV"], mapping.inputs["Vector"])

    if diff:
        img = load_img(diff, "sRGB")
        if img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = img
            nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
            # Tint subtly with base_color
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 0.22
            mix.inputs["B"].default_value = base_color
            nt.links.new(tex.outputs["Color"], mix.inputs["A"])
            nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])

    if rough:
        img = load_img(rough, "Non-Color")
        if img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = img
            nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Roughness"])

    if nor:
        img = load_img(nor, "Non-Color")
        if img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = img
            nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
            nrm = nt.nodes.new("ShaderNodeNormalMap")
            nrm.inputs["Strength"].default_value = 0.35
            nt.links.new(tex.outputs["Color"], nrm.inputs["Color"])
            nt.links.new(nrm.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def make_emissive_mat(name, color=(1.0, 0.88, 0.68, 1.0), strength=4.5):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Emission Color"].default_value = color
    bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def make_glass_mat(name="ArchGlass"):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.82, 0.90, 0.95, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.06
    bsdf.inputs["Alpha"].default_value = 0.16
    mat.blend_method = "BLEND" if hasattr(mat, "blend_method") else "OPAQUE"
    return mat


def add_box(name, tx, ty, tz, sx, sy, sz, mat, bevel=0.008, uv_scale=0.5):
    """Create a beveled box positioned in Three.js coordinates (center)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sz  # Three.js Z -> Blender Y
        v.co.z *= sy  # Three.js Y -> Blender Z
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, sx * 0.2, sy * 0.2, sz * 0.2), segments=2, affect="EDGES")
    # World-space box UV projection on UV0 so textures tile sharply without stretching
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                loop[uv_layer].uv = (co.x * uv_scale, co.y * uv_scale)
            elif ax >= ay:
                loop[uv_layer].uv = (co.y * uv_scale, co.z * uv_scale)
            else:
                loop[uv_layer].uv = (co.x * uv_scale, co.z * uv_scale)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = tj(tx, ty, tz)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def add_sculpted_curtain(name, tx, tz, width, height, mat):
    """Create realistic pleated architectural sheer linen curtain mesh."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    segs_x = 28
    segs_z = 6
    verts_grid = []
    for iz in range(segs_z + 1):
        row = []
        fz = iz / segs_z
        z_b = fz * height
        for ix in range(segs_x + 1):
            fx = ix / segs_x
            x_b = (fx - 0.5) * width
            # Deep architectural wave folds widening slightly near the floor
            amp = 0.055 + 0.025 * (1.0 - fz)
            y_b = math.sin(fx * math.pi * 10.0) * amp
            row.append(bm.verts.new((x_b, y_b, z_b)))
        verts_grid.append(row)
    for iz in range(segs_z):
        for ix in range(segs_x):
            bm.faces.new((
                verts_grid[iz][ix],
                verts_grid[iz][ix + 1],
                verts_grid[iz + 1][ix + 1],
                verts_grid[iz + 1][ix],
            ))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        f.smooth = True
        for l in f.loops:
            l[uv_layer].uv = (l.vert.co.x * 1.5, l.vert.co.z * 0.6)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = tj(tx, 0.02, tz)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def add_sculpted_bed(name, tx, tz, rot_y_deg, width, mat_wood, mat_fabric, mat_linen, mat_throw, mat_marble, mat_brass, mat_glow, mat_rug=None):
    """Build a properly proportioned ₹1-2 Cr luxury bed (pushed cleanly to wall) with floating nightstands & area rug."""
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, 0, tz)
    parent.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    bpy.context.collection.objects.link(parent)

    def child_box(cname, lx, ly, lz, sx, sy, sz, mat, bev=0.02):
        o = add_box(f"{name}_{cname}", 0, 0, 0, sx, sy, sz, mat, bevel=bev)
        o.parent = parent
        o.location = tj(lx, ly, lz)
        return o

    # Soft woven bedroom rug extending nicely under the bed
    if mat_rug is not None:
        child_box("rug", 0, 0.008, 0.25, width + 1.05, 0.015, 2.35, mat_rug, bev=0.004)

    # Slim walnut platform frame (real Indian king/queen scale: 1.52m-1.68m wide, 1.98m long)
    child_box("frame", 0, 0.13, 0, width + 0.12, 0.22, 2.02, mat_wood, bev=0.014)
    # Channel-tufted upholstered headboard (sleek proportions)
    head_w = width + 0.34
    panels = 6
    pw = head_w / panels
    for i in range(panels):
        px = -head_w / 2 + pw * (i + 0.5)
        child_box(f"hb_{i}", px, 0.66, -0.98, pw - 0.01, 1.04, 0.11, mat_fabric, bev=0.025)
    # Plush rounded mattress + crisp duvet
    child_box("mattress", 0, 0.35, 0.03, width, 0.28, 1.92, mat_linen, bev=0.06)
    # Draped foot throw blanket
    child_box("throw", 0, 0.39, 0.62, width + 0.03, 0.23, 0.62, mat_throw, bev=0.045)
    # 2 plush angled pillows
    for sx_sign, pid in ((-1, "L"), (1, "R")):
        p = child_box(f"pillow_{pid}", sx_sign * width * 0.23, 0.56, -0.70, width * 0.36, 0.24, 0.16, mat_linen, bev=0.05)
        p.rotation_euler = Euler((math.radians(-22), 0, 0), "XYZ")
    # Compact sleek floating nightstands (0.38m wide) + brass orb lamps
    for sx_sign, nid in ((-1, "L"), (1, "R")):
        nx = sx_sign * (width / 2 + 0.30)
        child_box(f"ns_{nid}", nx, 0.28, -0.74, 0.38, 0.34, 0.38, mat_marble, bev=0.01)
        child_box(f"lamp_base_{nid}", nx, 0.50, -0.74, 0.08, 0.11, 0.08, mat_brass, bev=0.025)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=0.07, location=(0, 0, 0))
        orb = bpy.context.active_object
        orb.name = f"{name}_orb_{nid}"
        orb.parent = parent
        orb.location = tj(nx, 0.61, -0.74)
        orb.data.materials.append(mat_glow)
    return parent


def add_wardrobe(name, tx, tz, rot_y_deg, width, mat_walnut, mat_bronze, mat_glass):
    """Floor-to-ceiling luxury walnut & tinted-glass wardrobe with champagne-bronze frame."""
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, 0, tz)
    parent.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    bpy.context.collection.objects.link(parent)

    def cbox(cname, lx, ly, lz, sx, sy, sz, mat, bev=0.006):
        o = add_box(f"{name}_{cname}", 0, 0, 0, sx, sy, sz, mat, bevel=bev)
        o.parent = parent
        o.location = tj(lx, ly, lz)
        return o

    cbox("body", 0, 1.48, 0, width, 2.96, 0.56, mat_walnut, bev=0.008)
    doors = max(2, int(round(width / 0.62)))
    dw = width / doors
    for i in range(doors):
        dx = -width / 2 + dw * (i + 0.5)
        cbox(f"frame_{i}", dx, 1.48, 0.285, dw - 0.02, 2.90, 0.025, mat_bronze, bev=0.004)
        cbox(f"pane_{i}", dx, 1.48, 0.295, dw - 0.07, 2.82, 0.015, mat_glass, bev=0)


def add_luxury_bathroom(name, center_x, back_wall_z, wc_wall_side, has_tub, mat_walnut, mat_quartz, mat_ceramic, mat_brass, mat_glass, mat_mirror_led, mat_mirror):
    """Build a wall-mounted ₹1–2 Cr hotel-grade ensuite bathroom (every fixture flush against its actual wall!)."""
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(center_x, 0, back_wall_z)
    bpy.context.collection.objects.link(parent)

    def cbox(cname, lx, ly, lz, sx, sy, sz, mat, bev=0.008, rot_y_deg=0):
        o = add_box(f"{name}_{cname}", 0, 0, 0, sx, sy, sz, mat, bevel=bev)
        o.parent = parent
        o.location = tj(lx, ly, lz)
        if rot_y_deg:
            o.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
        return o

    # 1. Floating Walnut & Marble Vanity + Vessel Basin + Brass Faucet + Backlit Mirror FLUSH on back wall (z = 0)
    cbox("vanity_cab", 0, 0.58, 0.26, 1.36, 0.42, 0.48, mat_walnut, bev=0.01)
    cbox("vanity_top", 0, 0.81, 0.26, 1.40, 0.04, 0.50, mat_quartz, bev=0.008)
    cbox("basin", 0, 0.89, 0.28, 0.48, 0.13, 0.34, mat_ceramic, bev=0.03)
    cbox("faucet_v", 0, 0.94, 0.08, 0.03, 0.20, 0.03, mat_brass, bev=0.006)
    cbox("faucet_h", 0, 1.03, 0.16, 0.03, 0.025, 0.16, mat_brass, bev=0.006)
    # Subtle warm halo strip behind dark reflective glass mirror (mirror is in FRONT of LED!)
    cbox("mirror_led", 0, 1.56, 0.018, 1.24, 0.94, 0.012, mat_mirror_led, bev=0)
    cbox("mirror_glass", 0, 1.56, 0.042, 1.16, 0.86, 0.02, mat_mirror, bev=0.005)

    # 2. Modern Wall-Hung Ceramic WC FLUSH against side travertine wall
    wc_x = -0.62 if wc_wall_side == "left" else 0.62
    wc_rot = 90 if wc_wall_side == "left" else -90
    cbox("wc_body", wc_x, 0.36, 1.55, 0.38, 0.34, 0.52, mat_ceramic, bev=0.05, rot_y_deg=wc_rot)
    cbox("wc_lid", wc_x, 0.54, 1.55, 0.36, 0.04, 0.46, mat_ceramic, bev=0.015, rot_y_deg=wc_rot)

    # 3. Walk-In Frosted Glass Rain Shower at far end (z = 2.55)
    cbox("shower_glass", -0.28, 1.12, 2.55, 1.18, 2.24, 0.025, mat_glass, bev=0)
    cbox("shower_arm", -0.55, 2.28, 3.25, 0.03, 0.03, 0.36, mat_brass, bev=0.005)
    cbox("shower_head", -0.55, 2.24, 3.10, 0.28, 0.025, 0.28, mat_brass, bev=0.008)

    # 4. Freestanding Sculpted Soaking Tub (Master Bath 10A)
    if has_tub:
        cbox("tub_outer", 0, 0.28, 3.55, 1.50, 0.56, 0.72, mat_ceramic, bev=0.10)
        cbox("tub_faucet", 0.66, 0.48, 3.55, 0.04, 0.76, 0.04, mat_brass, bev=0.01)


def add_door_portal(name, tx, tz, rot_y_deg, width, mat_plaster, mat_walnut):
    """Clean walnut architectural door frame + solid plaster transom header connecting walls to ceiling."""
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, 0, tz)
    parent.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    bpy.context.collection.objects.link(parent)
    door_h = 2.28
    hdr_h = H - door_h

    def cbox(cname, lx, ly, lz, sx, sy, sz, mat, bev=0.005):
        o = add_box(f"{name}_{cname}", 0, 0, 0, sx, sy, sz, mat, bevel=bev)
        o.parent = parent
        o.location = tj(lx, ly, lz)
        return o

    cbox("header", 0, door_h + hdr_h / 2, 0, width, hdr_h, 0.18, mat_plaster, bev=0.004)
    cbox("jambL", -width / 2 + 0.035, door_h / 2, 0, 0.07, door_h, 0.21, mat_walnut)
    cbox("jambR", width / 2 - 0.035, door_h / 2, 0, 0.07, door_h, 0.21, mat_walnut)
    cbox("lintel", 0, door_h - 0.035, 0, width, 0.07, 0.21, mat_walnut)


def add_bedroom_tv_console(name, tx, tz, rot_y_deg, width, mat_walnut, mat_oled):
    """Floating walnut media credenza + wall-mounted 55-inch OLED TV."""
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, 0, tz)
    parent.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    bpy.context.collection.objects.link(parent)

    def cbox(cname, lx, ly, lz, sx, sy, sz, mat, bev=0.008):
        o = add_box(f"{name}_{cname}", 0, 0, 0, sx, sy, sz, mat, bevel=bev)
        o.parent = parent
        o.location = tj(lx, ly, lz)
        return o

    cbox("console", 0, 0.36, 0, width, 0.30, 0.38, mat_walnut, bev=0.01)
    cbox("tv", 0, 1.28, -0.14, min(1.38, width * 0.78), 0.78, 0.03, mat_oled, bev=0.004)


_MODEL_CACHE = {}


def import_gltf_model(rel_path, name, tx, ty, tz, rot_y_deg=0, target_width=None, target_height=None):
    """Import a real sculpted CC0 Poly Haven .gltf model ONCE and instance its mesh data for repeats (5x smaller GLB!)."""
    cache_key = (rel_path, target_width, target_height)
    if cache_key in _MODEL_CACHE:
        src_mesh = _MODEL_CACHE[cache_key]
        obj = bpy.data.objects.new(name, src_mesh)
        bpy.context.collection.objects.link(obj)
        obj.location = tj(tx, ty, tz)
        obj.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
        return obj

    full = os.path.join(MODELS_DIR, rel_path)
    if not os.path.exists(full):
        print(f"[Warn] Missing model: {full}")
        return None

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=full)
    imported = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in imported if o.type == "MESH"]
    if not meshes:
        return None

    non_mesh_names = [o.name for o in imported if o.type != "MESH"]

    # Join meshes into one clean object so export & transforms are rock-solid
    bpy.ops.object.select_all(action="DESELECT")
    for m in meshes:
        m.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name

    # Remove leftover empty parent nodes from glTF import
    for nm in non_mesh_names:
        leftover = bpy.data.objects.get(nm)
        if leftover and leftover != obj:
            bpy.data.objects.remove(leftover, do_unlink=True)

    # Apply transforms so bounding box is in world space
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    bbox = [Vector(c) for c in obj.bound_box]
    min_x = min(v.x for v in bbox)
    max_x = max(v.x for v in bbox)
    min_y = min(v.y for v in bbox)
    max_y = max(v.y for v in bbox)
    min_z = min(v.z for v in bbox)
    max_z = max(v.z for v in bbox)

    cx = (min_x + max_x) / 2.0
    cy = (min_y + max_y) / 2.0
    width_x = max(0.01, max_x - min_x)
    height_z = max(0.01, max_z - min_z)

    scale = 1.0
    if target_width:
        scale = target_width / width_x
    elif target_height:
        scale = target_height / height_z

    # Center X/Y and ground Z=0 in mesh vertices
    for v in obj.data.vertices:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - min_z) * scale
    obj.data.update()

    # Light decimation on ultra-dense scanned assets (>12k tris) for silky 60 FPS mobile rendering
    if len(obj.data.polygons) > 12000:
        dec = obj.modifiers.new(name="OptDecimate", type="DECIMATE")
        dec.ratio = min(0.55, 8000.0 / len(obj.data.polygons))
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=dec.name)

    _MODEL_CACHE[cache_key] = obj.data
    obj.location = tj(tx, ty, tz)
    obj.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    return obj


def join_and_bake_group(objs, group_name, lm_filename, res=2048):
    """Join architectural group (Floor / Walls / Ceiling), add UV1 LightmapUV, and bake Cycles OptiX lighting."""
    valid = [o for o in objs if o and o.type == "MESH"]
    if not valid:
        return None
    bpy.ops.object.select_all(action="DESELECT")
    for o in valid:
        o.select_set(True)
    bpy.context.view_layer.objects.active = valid[0]
    if len(valid) > 1:
        bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = group_name

    # Add second UV channel 'LightmapUV' (UV1) for non-overlapping Cycles lightmap
    lm_uv = obj.data.uv_layers.new(name="LightmapUV")
    obj.data.uv_layers.active = lm_uv
    lm_uv.active_render = True

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.025)
    bpy.ops.object.mode_set(mode="OBJECT")

    # Create target bake image & temporarily attach an unconnected Image Texture node to every material on this object
    lm_img = bpy.data.images.new(name=f"{group_name}_LM", width=res, height=res, alpha=False)
    temp_nodes = []
    for mat in obj.data.materials:
        if not mat or not mat.use_nodes:
            continue
        nt = mat.node_tree
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = lm_img
        for n in nt.nodes:
            n.select = False
        node.select = True
        nt.nodes.active = node
        temp_nodes.append((nt, node))

    print(f"[Cycles Bake] Baking {group_name} ({res}x{res})...")
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=16)

    # Save lightmap as crisp JPEG
    out_path = os.path.join(OUT_LM_DIR, lm_filename)
    lm_img.filepath_raw = out_path
    lm_img.file_format = "JPEG"
    bpy.context.scene.render.image_settings.quality = 88
    lm_img.save()
    print(f"[Cycles Bake] Saved {out_path}")

    # Clean up temporary bake nodes & restore UV0 as primary display UV
    for nt, node in temp_nodes:
        nt.nodes.remove(node)
    if "UVMap" in obj.data.uv_layers:
        obj.data.uv_layers["UVMap"].active = True
        obj.data.uv_layers["UVMap"].active_render = True

    return obj


def build_scene():
    clear_scene()
    configure_cycles()

    # ===================== REAL 2K CC0 PBR MATERIALS =====================
    mat_marble = make_pbr_mat(
        "ItalianMarble", base_color=(0.95, 0.93, 0.89, 1.0),
        diff="marble/diff.jpg", nor="marble/nor.jpg", rough="marble/rough.jpg",
        roughness=0.22, coat=0.55, scale=(0.45, 0.45),
    )
    mat_plaster = make_pbr_mat(
        "VenetianPlaster", base_color=(0.98, 0.96, 0.93, 1.0),
        roughness=0.84,
    )
    mat_travertine = make_pbr_mat(
        "WarmTravertine", base_color=(0.91, 0.87, 0.80, 1.0),
        roughness=0.62,
    )
    mat_mirror = make_pbr_mat("BathMirror", base_color=(0.76, 0.82, 0.86, 1.0), roughness=0.08, metallic=0.82)
    mat_walnut = make_pbr_mat(
        "ArchitecturalWalnut", base_color=(0.68, 0.50, 0.36, 1.0),
        diff="walnut/diff.jpg", nor="walnut/nor.jpg", rough="walnut/rough.jpg",
        roughness=0.42, coat=0.25, scale=(0.6, 0.6),
    )
    mat_teak = make_pbr_mat(
        "FlutedTeak", base_color=(0.82, 0.64, 0.46, 1.0),
        diff="walnut/diff.jpg", nor="walnut/nor.jpg", rough="walnut/rough.jpg",
        roughness=0.46, scale=(0.8, 0.8),
    )
    mat_concrete = make_pbr_mat(
        "BalconyStone", base_color=(0.62, 0.60, 0.57, 1.0),
        diff="concrete/diff.jpg", nor="concrete/nor.jpg", rough="concrete/rough.jpg",
        roughness=0.76, scale=(0.6, 0.6),
    )
    mat_bronze = make_pbr_mat("ChampagneBronze", base_color=(0.18, 0.17, 0.16, 1.0), roughness=0.30, metallic=0.75)
    mat_brass = make_pbr_mat("BrushedBrass", base_color=(0.82, 0.66, 0.36, 1.0), roughness=0.22, metallic=0.90)
    mat_charcoal = make_pbr_mat("CharcoalMatte", base_color=(0.14, 0.14, 0.15, 1.0), roughness=0.45)
    mat_curtain = make_pbr_mat("SheerLinen", base_color=(0.94, 0.92, 0.88, 1.0), roughness=0.92)
    mat_fabric = make_pbr_mat("BoucleFabric", base_color=(0.88, 0.84, 0.78, 1.0), roughness=0.90)
    mat_linen = make_pbr_mat("CrispLinen", base_color=(0.97, 0.96, 0.93, 1.0), roughness=0.88)
    mat_throw_olive = make_pbr_mat("ThrowOlive", base_color=(0.50, 0.47, 0.32, 1.0), roughness=0.90)
    mat_throw_terra = make_pbr_mat("ThrowTerra", base_color=(0.68, 0.38, 0.25, 1.0), roughness=0.90)
    mat_throw_sage = make_pbr_mat("ThrowSage", base_color=(0.45, 0.54, 0.47, 1.0), roughness=0.90)
    mat_rug = make_pbr_mat("WovenRug", base_color=(0.84, 0.80, 0.74, 1.0), roughness=0.96)
    mat_quartz = make_pbr_mat("WhiteQuartz", base_color=(0.97, 0.96, 0.94, 1.0), roughness=0.18, coat=0.5)
    mat_oled = make_pbr_mat("OledScreen", base_color=(0.04, 0.04, 0.05, 1.0), roughness=0.10, coat=0.8)
    mat_cove_led = make_emissive_mat("CoveLED", color=(1.0, 0.86, 0.62, 1.0), strength=6.0)
    mat_lamp_glow = make_emissive_mat("LampGlow", color=(1.0, 0.90, 0.70, 1.0), strength=5.0)
    mat_glass = make_glass_mat("SlidingGlass")

    floor_objs = []
    wall_objs = []
    ceiling_objs = []

    # ===================== 1. FLOOR SLABS (Italian Veined Marble + Balcony Stone) =====================
    floor_objs.append(add_box("Floor_Main", 0, -0.05, 0, 21.6, 0.10, 11.2, mat_marble, bevel=0.004, uv_scale=0.35))
    floor_objs.append(add_box("Floor_Balcony", 1.0, -0.06, 6.85, 6.8, 0.10, 2.45, mat_concrete, bevel=0.004, uv_scale=0.5))
    # Woven area rugs (recessed nicely on marble)
    floor_objs.append(add_box("Rug_Formal", -3.15, 0.01, 3.7, 3.2, 0.018, 3.8, mat_rug, bevel=0.005))
    floor_objs.append(add_box("Rug_Dining", 1.25, 0.01, 3.35, 3.9, 0.018, 2.9, mat_rug, bevel=0.005))

    # ===================== 2. ARCHITECTURAL WALLS (Brochure Page 24 Exact CAD Coordinates) =====================
    def wall(wname, tx, tz, sx, sz, trav=False):
        m = mat_travertine if trav else mat_plaster
        wall_objs.append(add_box(wname, tx, H / 2, tz, sx, H, sz, m, bevel=0.008, uv_scale=0.4))
        # Subtle recessed baseboard skirting
        wall_objs.append(add_box(f"{wname}_base", tx, 0.045, tz, sx + 0.012, 0.09, sz + 0.012, mat_travertine, bevel=0.003))

    wall("W_Back", 0, -5.6, 21.8, 0.20)
    wall("W_LeftOuter", -10.8, 0, 0.20, 11.2)
    wall("W_LivingLeft", -4.8, 3.67, 0.18, 3.85)
    wall("W_ParentMid", -7.8, 0.4, 6.0, 0.18)
    wall("W_ParentBath", -8.8, 3.8, 0.16, 3.6, trav=True)
    wall("W_FoyerA", -7.4, -4.05, 0.16, 3.1)
    wall("W_FoyerB", -7.4, -0.3, 0.16, 1.4)
    wall("W_FoyerC", -4.8, -3.55, 0.18, 4.1)
    wall("W_KitchenFront", -3.0, 0.4, 3.6, 0.18)
    wall("W_KitchenBackA", -3.35, -3.8, 2.9, 0.16)
    wall("W_KitchenBackB", 0.1, -3.8, 1.4, 0.16)
    wall("W_GuestLeft", 0.8, -3.3, 0.18, 4.6)
    wall("W_GuestFront", 2.85, -1.0, 1.5, 0.18)
    wall("W_GuestRight", 4.8, -3.3, 0.18, 4.6, trav=True)
    wall("W_LivingRight", 4.8, 3.42, 0.18, 4.35, trav=True)
    wall("W_MasterBath", 6.8, 3.85, 0.18, 3.5, trav=True)
    wall("W_MasterBathFront", 5.8, 1.2, 2.0, 0.18, trav=True)
    # Solid North exterior privacy walls enclosing 10A Master Bath & 4A Parent's Bath (zero sky hole!)
    wall("W_MasterBathNorth", 5.8, 5.56, 2.0, 0.18, trav=True)
    wall("W_ParentBathNorth", -9.8, 5.56, 2.0, 0.18, trav=True)
    # Solid travertine wall closing 11A Kid's Bath from East Hallway & connecting flush to Kid's Bed doorway!
    wall("W_KidsBathHall", 5.8, -0.6, 2.0, 0.18, trav=True)
    # Solid corner pillar connecting Master Bed doorway jamb cleanly to 10A Bath corner
    wall("W_MasterDoorCorner", 6.8, 0.9, 0.18, 0.62, trav=True)
    wall("W_MasterDivA", 9.5, 0.6, 2.6, 0.18)
    wall("W_MasterDivB", 9.5, -0.6, 2.6, 0.18)
    wall("W_KidsBath", 6.8, -3.9, 0.16, 3.4, trav=True)

    # Clean walnut architectural doorway portals & top transom headers for Master, Kid's, Guest & Parent's bedrooms!
    add_door_portal("Door_Master", 7.5, 0.6, 0, 1.4, mat_plaster, mat_walnut)
    add_door_portal("Door_Kids", 7.5, -0.6, 0, 1.4, mat_plaster, mat_walnut)
    add_door_portal("Door_Guest", 1.5, -1.0, 0, 1.25, mat_plaster, mat_walnut)
    add_door_portal("Door_Parent", -4.8, 1.1, 90, 1.35, mat_plaster, mat_walnut)

    # Real 3D Physical Fluted Teak Wall Slats on Left & Right Salon Feature Walls!
    # Merged into 1 draw call (Arch_TeakSlats) for silky 60 FPS rendering!
    slat_objs = []
    for idx in range(28):
        z_pos = 1.9 + idx * 0.135
        slat_objs.append(add_box(f"SlatL_{idx}", -4.67, H / 2, z_pos, 0.045, H - 0.12, 0.085, mat_teak, bevel=0.004))
    for idx in range(30):
        z_pos = 1.45 + idx * 0.135
        slat_objs.append(add_box(f"SlatR_{idx}", 4.67, H / 2, z_pos, 0.045, H - 0.12, 0.085, mat_teak, bevel=0.004))
    bpy.ops.object.select_all(action="DESELECT")
    for s in slat_objs:
        s.select_set(True)
    bpy.context.view_layer.objects.active = slat_objs[0]
    bpy.ops.object.join()
    bpy.context.active_object.name = "Arch_TeakSlats"

    # Freestanding Charcoal TV Divider & 75" OLED Screen (between Formal Living & Dining)
    wall_objs.append(add_box("TV_Divider", -0.82, 1.48, 3.65, 0.14, 2.96, 2.25, mat_charcoal, bevel=0.012))
    add_box("TV_OLED", -0.90, 1.52, 3.65, 0.03, 1.08, 1.75, mat_oled, bevel=0.005)
    wall_objs.append(add_box("TV_Console", -1.12, 0.22, 3.65, 0.44, 0.36, 2.15, mat_walnut, bevel=0.01))

    # ===================== 3. RECESSED COVE CEILING + TEAK BALCONY SOFFIT =====================
    ceiling_objs.append(add_box("Ceiling_Main", 0, H + 0.06, 0, 21.8, 0.12, 11.4, mat_plaster, bevel=0.004))
    # Dropped perimeter gypsum soffit creating real 12cm recessed LED cove tray in Salon
    ceiling_objs.append(add_box("Cove_DropL", -4.42, H - 0.07, 3.0, 0.56, 0.14, 5.2, mat_plaster, bevel=0.005))
    ceiling_objs.append(add_box("Cove_DropR", 4.42, H - 0.07, 3.0, 0.56, 0.14, 5.2, mat_plaster, bevel=0.005))
    ceiling_objs.append(add_box("Cove_DropF", 0, H - 0.07, 5.32, 9.4, 0.14, 0.56, mat_plaster, bevel=0.005))
    # Teak Balcony Soffit
    ceiling_objs.append(add_box("Ceiling_BalconyTeak", 1.0, H + 0.05, 6.85, 6.9, 0.14, 2.5, mat_teak, bevel=0.005))
    # Glowing LED Cove Strips tucked inside tray
    add_box("LED_CoveL", -4.12, H - 0.02, 3.0, 0.04, 0.02, 4.9, mat_cove_led, bevel=0)
    add_box("LED_CoveR", 4.12, H - 0.02, 3.0, 0.04, 0.02, 4.9, mat_cove_led, bevel=0)
    add_box("LED_CoveF", 0, H - 0.02, 5.02, 8.2, 0.02, 0.04, mat_cove_led, bevel=0)

    # ===================== 4. GLASS FACADES, BALCONY RAILING & SCULPTED CURTAINS =====================
    def glass_wall(gname, x1, z1, x2, z2, mullions=3):
        cx, cz = (x1 + x2) / 2, (z1 + z2) / 2
        length = math.hypot(x2 - x1, z2 - z1)
        is_x = abs(x2 - x1) >= abs(z2 - z1)
        sx = length if is_x else 0.05
        sz = 0.05 if is_x else length
        add_box(f"{gname}_bot", cx, 0.03, cz, sx, 0.06, sz, mat_bronze, bevel=0.003)
        add_box(f"{gname}_top", cx, H - 0.03, cz, sx, 0.06, sz, mat_bronze, bevel=0.003)
        add_box(f"{gname}_pane", cx, H / 2, cz, sx * (0.99 if is_x else 0.3), H - 0.08, sz * (0.3 if is_x else 0.99), mat_glass, bevel=0)
        for i in range(mullions + 1):
            t = i / mullions
            mx = x1 + (x2 - x1) * t
            mz = z1 + (z2 - z1) * t
            add_box(f"{gname}_m{i}", mx, H / 2, mz, 0.05, H, 0.05, mat_bronze, bevel=0.003)

    glass_wall("GF_Parent", -8.8, 5.6, -4.8, 5.6, 2)
    glass_wall("GF_Living", -4.8, 5.6, -2.2, 5.6, 2)
    glass_wall("GF_Master", 4.8, 5.6, 10.8, 5.6, 3)
    glass_wall("GF_East", 10.8, -5.6, 10.8, 5.6, 6)

    # Balcony glass railing + bronze handrail
    add_box("Bal_GlassF", 1.0, 0.56, 8.05, 6.8, 1.08, 0.025, mat_glass, bevel=0)
    add_box("Bal_RailF", 1.0, 1.11, 8.05, 6.84, 0.04, 0.06, mat_bronze, bevel=0.004)
    add_box("Bal_GlassL", -2.4, 0.56, 6.85, 0.025, 1.08, 2.42, mat_glass, bevel=0)
    add_box("Bal_GlassR", 4.4, 0.56, 6.85, 0.025, 1.08, 2.42, mat_glass, bevel=0)

    # Sculpted pleated sheer curtains flanking the lakefront glass
    add_sculpted_curtain("Curtain_L", -4.25, 5.42, 0.85, H - 0.14, mat_curtain)
    add_sculpted_curtain("Curtain_R", 4.25, 5.42, 0.85, H - 0.14, mat_curtain)

    # ===================== 5. 16-ORB BRASS CHANDELIER & KITCHEN =====================
    # Chandelier over dining table (x=1.25, z=3.35)
    add_box("Chandelier_Rod", 1.25, 2.75, 3.35, 0.02, 1.0, 0.02, mat_brass, bevel=0.004)
    add_box("Chandelier_Bar", 1.25, 2.24, 3.35, 1.95, 0.028, 0.028, mat_brass, bevel=0.004)
    for idx, gx in enumerate((-0.82, -0.58, -0.35, -0.12, 0.12, 0.35, 0.58, 0.82)):
        for sgn, dy in ((1, 0.06), (-1, -0.05)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=0.072, location=tj(1.25 + gx, 2.24 + dy, 3.35 + sgn * 0.13))
            orb = bpy.context.active_object
            orb.name = f"Chandelier_Orb_{idx}_{sgn}"
            orb.data.materials.append(mat_lamp_glow)

    # 06 Walnut & Quartz Kitchen (z = -3.38)
    add_box("Kit_Base", -2.0, 0.44, -3.38, 4.4, 0.88, 0.68, mat_walnut, bevel=0.008)
    add_box("Kit_Counter", -2.0, 0.90, -3.38, 4.44, 0.04, 0.70, mat_quartz, bevel=0.006)
    add_box("Kit_Upper", -2.0, 2.52, -3.44, 4.4, 0.95, 0.54, mat_walnut, bevel=0.008)
    add_box("Kit_LED", -2.0, 2.02, -3.50, 4.1, 0.025, 0.04, mat_cove_led, bevel=0)
    add_box("Kit_Island", -1.9, 0.44, -1.25, 2.9, 0.88, 0.78, mat_quartz, bevel=0.012)

    # ===================== 6. REAL SCULPTED POLY HAVEN 3D FURNITURE =====================
    # Formal Living (Left Salon)
    import_gltf_model("sofa_03/sofa_03.gltf", "Sofa_Formal", -3.82, 0.02, 3.7, rot_y_deg=90, target_width=2.65)
    import_gltf_model("modern_coffee_table_01/modern_coffee_table_01.gltf", "CoffeeTable_Formal", -2.55, 0.02, 3.65, rot_y_deg=0, target_width=1.22)
    import_gltf_model("mid_century_lounge_chair/mid_century_lounge_chair.gltf", "LoungeChair_Formal", -2.45, 0.02, 2.15, rot_y_deg=35, target_height=0.84)
    import_gltf_model("potted_plant_04/potted_plant_04.gltf", "Plant_LivingL", -4.15, 0.02, 1.55, target_height=1.55)

    # Dining & Family Sitting (Right Salon)
    add_box("Dining_Top", 1.25, 0.76, 3.35, 2.25, 0.055, 1.05, mat_walnut, bevel=0.015)
    add_box("Dining_LegL", 0.55, 0.37, 3.35, 0.16, 0.74, 0.72, mat_walnut, bevel=0.012)
    add_box("Dining_LegR", 1.95, 0.37, 3.35, 0.16, 0.74, 0.72, mat_walnut, bevel=0.012)
    for i, cx in enumerate((0.52, 1.25, 1.98)):
        import_gltf_model("dining_chair_02/dining_chair_02.gltf", f"Chair_N_{i}", cx, 0.02, 2.68, rot_y_deg=0, target_height=0.86)
        import_gltf_model("dining_chair_02/dining_chair_02.gltf", f"Chair_S_{i}", cx, 0.02, 4.02, rot_y_deg=180, target_height=0.86)
    import_gltf_model("ceramic_vase_01/ceramic_vase_01.gltf", "Vase_Dining", 1.25, 0.79, 3.35, target_height=0.30)
    import_gltf_model("sofa_03/sofa_03.gltf", "Sofa_Family", 3.65, 0.02, 3.55, rot_y_deg=-90, target_width=2.35)
    import_gltf_model("modern_wooden_cabinet/modern_wooden_cabinet.gltf", "Credenza_Foyer", -6.1, 0.02, -3.2, rot_y_deg=90, target_width=1.45)

    # 5A Big Balcony
    import_gltf_model("modern_arm_chair_01/modern_arm_chair_01.gltf", "Balcony_ChairL", -0.35, 0.0, 6.85, rot_y_deg=25, target_height=0.82)
    import_gltf_model("modern_arm_chair_01/modern_arm_chair_01.gltf", "Balcony_ChairR", 2.35, 0.0, 6.85, rot_y_deg=-25, target_height=0.82)
    import_gltf_model("potted_plant_01/potted_plant_01.gltf", "Balcony_PlantL", -1.95, 0.0, 7.25, target_height=1.25)
    import_gltf_model("potted_plant_01/potted_plant_01.gltf", "Balcony_PlantR", 3.95, 0.0, 7.25, target_height=1.25)

    # ===================== 7. FOUR PROPERLY PROPORTIONED ₹1–2 CR LUXURY BEDROOM SUITES =====================
    # 04 Parent's Bedroom (x: -8.8..-4.8, z: 0.4..5.6 -> 4.0m x 5.2m): Bed flush against south wall + Wardrobe + TV + Window Chair + Plant
    add_sculpted_bed("Bed_Parent", -6.85, 1.55, 0, 1.56, mat_walnut, mat_fabric, mat_linen, mat_throw_olive, mat_marble, mat_brass, mat_lamp_glow, mat_rug)
    add_wardrobe("Wardrobe_Parent", -8.40, 3.65, 90, 2.2, mat_walnut, mat_bronze, mat_glass)
    add_bedroom_tv_console("TV_Parent", -5.08, 3.65, -90, 1.65, mat_walnut, mat_oled)
    import_gltf_model("mid_century_lounge_chair/mid_century_lounge_chair.gltf", "Chair_Parent", -6.2, 0.02, 4.75, rot_y_deg=155, target_height=0.82)
    add_sculpted_curtain("Curtain_Parent", -5.45, 5.42, 0.72, H - 0.14, mat_curtain)

    # 10 Master Bedroom (x: 6.8..10.8, z: 0.6..5.6 -> 4.0m x 5.0m): King bed flush against west bath wall facing East glass + Wardrobe + TV + Reading Chair + Plant
    add_sculpted_bed("Bed_Master", 7.98, 3.15, 90, 1.66, mat_walnut, mat_fabric, mat_linen, mat_throw_terra, mat_marble, mat_brass, mat_lamp_glow, mat_rug)
    add_wardrobe("Wardrobe_Master", 9.15, 0.98, 0, 2.1, mat_walnut, mat_bronze, mat_glass)
    add_bedroom_tv_console("TV_Master", 10.48, 3.15, -90, 1.75, mat_walnut, mat_oled)
    import_gltf_model("modern_arm_chair_01/modern_arm_chair_01.gltf", "Chair_Master", 9.85, 0.02, 4.75, rot_y_deg=-135, target_height=0.82)
    import_gltf_model("potted_plant_04/potted_plant_04.gltf", "Plant_Master", 7.35, 0.02, 5.05, target_height=1.35)
    add_sculpted_curtain("Curtain_Master", 10.15, 5.42, 0.78, H - 0.14, mat_curtain)

    # 11 Kid's Bedroom (x: 6.8..10.8, z: -5.6..-0.6 -> 4.0m x 5.0m): Queen bed flush against west wall + Wardrobe + Study Desk + Chair
    add_sculpted_bed("Bed_Kids", 7.95, -3.15, 90, 1.48, mat_walnut, mat_fabric, mat_linen, mat_throw_sage, mat_marble, mat_brass, mat_lamp_glow, mat_rug)
    add_wardrobe("Wardrobe_Kids", 9.15, -5.22, 0, 2.0, mat_walnut, mat_bronze, mat_glass)
    add_box("Kids_DeskTop", 9.75, 0.75, -1.02, 1.45, 0.05, 0.62, mat_walnut, bevel=0.008)
    add_box("Kids_DeskLegL", 9.08, 0.37, -1.02, 0.06, 0.74, 0.56, mat_bronze, bevel=0.004)
    add_box("Kids_DeskLegR", 10.42, 0.37, -1.02, 0.06, 0.74, 0.56, mat_bronze, bevel=0.004)
    import_gltf_model("dining_chair_02/dining_chair_02.gltf", "Chair_KidsDesk", 9.75, 0.02, -1.62, rot_y_deg=0, target_height=0.84)

    # 09 Guest Bedroom (x: 0.8..4.8, z: -5.6..-1.0 -> 4.0m x 4.6m): Queen bed flush against back wall + Wardrobe + TV Console
    add_sculpted_bed("Bed_Guest", 2.85, -4.45, 0, 1.52, mat_walnut, mat_fabric, mat_linen, mat_throw_olive, mat_marble, mat_brass, mat_lamp_glow, mat_rug)
    add_wardrobe("Wardrobe_Guest", 1.18, -3.35, 90, 2.1, mat_walnut, mat_bronze, mat_glass)
    add_bedroom_tv_console("TV_Guest", 4.52, -3.35, -90, 1.55, mat_walnut, mat_oled)

    # ===================== 7B. THREE WALL-MOUNTED LUXURY ENSUITE BATHROOMS (10A Master, 4A Parent's, 11A Kid's) =====================
    add_luxury_bathroom("Bath_Master", 5.8, 1.29, "left", True, mat_walnut, mat_quartz, mat_linen, mat_brass, mat_glass, mat_cove_led, mat_mirror)
    add_luxury_bathroom("Bath_Parent", -9.8, 0.49, "right", False, mat_walnut, mat_quartz, mat_linen, mat_brass, mat_glass, mat_cove_led, mat_mirror)
    add_luxury_bathroom("Bath_Kids", 5.8, -5.50, "left", False, mat_walnut, mat_quartz, mat_linen, mat_brass, mat_glass, mat_cove_led, mat_mirror)

    # ===================== 8. ARCHITECTURAL LIGHTING FOR CYCLES OPTIX BAKE =====================
    # Golden-hour Sun streaming through Lakefront (+Z) glass
    sun_data = bpy.data.lights.new("EllementoSun", type="SUN")
    sun_data.energy = 3.8
    sun_data.color = (1.0, 0.87, 0.72)
    sun_data.angle = math.radians(3.5)
    sun = bpy.data.objects.new("EllementoSun", sun_data)
    sun.location = tj(4.0, 10.0, 14.0)
    sun.rotation_euler = Euler((math.radians(-42), math.radians(15), math.radians(18)), "XYZ")
    bpy.context.collection.objects.link(sun)

    # Soft Architectural Area Portal Lights at the Lakefront Windows + Warm Room Fill Lights
    area_specs = [
        ("Portal_Salon", 0.0, 1.7, 6.2, 6.5, 2.6, 180.0, (0.95, 0.90, 0.84), (-90, 0, 0)),
        ("Portal_Master", 8.0, 1.7, 6.2, 4.0, 2.6, 120.0, (0.95, 0.90, 0.84), (-90, 0, 0)),
        ("Portal_Parent", -6.8, 1.7, 6.2, 3.5, 2.6, 100.0, (0.95, 0.90, 0.84), (-90, 0, 0)),
        ("Fill_Dining", 1.25, 2.85, 3.35, 2.2, 1.4, 95.0, (1.0, 0.88, 0.70), (0, 0, 0)),
        ("Fill_Formal", -2.8, 2.85, 3.5, 2.2, 2.2, 85.0, (1.0, 0.89, 0.74), (0, 0, 0)),
        ("Fill_Kitchen", -2.0, 2.85, -2.0, 2.5, 1.8, 80.0, (1.0, 0.91, 0.78), (0, 0, 0)),
        ("Fill_Master", 8.6, 2.85, 3.0, 2.2, 2.2, 70.0, (1.0, 0.89, 0.74), (0, 0, 0)),
        ("Fill_Parent", -6.8, 2.85, 3.0, 2.0, 2.0, 65.0, (1.0, 0.89, 0.74), (0, 0, 0)),
        ("Fill_Guest", 2.85, 2.85, -3.2, 2.0, 2.0, 65.0, (1.0, 0.89, 0.74), (0, 0, 0)),
        ("Fill_Kids", 8.6, 2.85, -3.0, 2.0, 2.0, 65.0, (1.0, 0.89, 0.74), (0, 0, 0)),
        ("Fill_Foyer", -6.0, 2.85, -2.0, 2.2, 2.2, 75.0, (1.0, 0.90, 0.76), (0, 0, 0)),
    ]
    for aname, ax, ay, az, aw, ah, energy, col, rot in area_specs:
        ldata = bpy.data.lights.new(aname, type="AREA")
        ldata.shape = "RECTANGLE"
        ldata.size = aw
        ldata.size_y = ah
        ldata.energy = energy
        ldata.color = col
        lobj = bpy.data.objects.new(aname, ldata)
        lobj.location = tj(ax, ay, az)
        lobj.rotation_euler = Euler(tuple(math.radians(a) for a in rot), "XYZ")
        bpy.context.collection.objects.link(lobj)

    # ===================== 9. BAKE CYCLES OPTIX LIGHTMAPS ON UV1 =====================
    join_and_bake_group(floor_objs, "Arch_Floor", "4bhk_floor_lm.jpg", res=1536)
    join_and_bake_group(wall_objs, "Arch_Walls", "4bhk_walls_lm.jpg", res=1536)
    join_and_bake_group(ceiling_objs, "Arch_Ceiling", "4bhk_ceiling_lm.jpg", res=1024)

    # Downscale any oversized (>1024px) embedded furniture textures before GLB export for fast web/mobile loading!
    for img in bpy.data.images:
        if img.size[0] > 1024 or img.size[1] > 1024:
            if not img.name.endswith("_LM"):
                try:
                    img.scale(min(1024, img.size[0]), min(1024, img.size[1]))
                except Exception:
                    pass

    # ===================== 10. EXPORT CLEAN COMPACT WEBP-TEXTURED GLB =====================
    print(f"[Export] Writing optimized {OUT_GLB}...")
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="WEBP",
        export_image_quality=76,
        export_apply=True,
        export_lights=False,
        export_cameras=False,
    )
    size_mb = os.path.getsize(OUT_GLB) / (1024 * 1024)
    print(f"[Export] DONE! {OUT_GLB} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    build_scene()
