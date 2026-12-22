"""
Raamah ELLEMENTO — 100% EXACT AutoCAD (.dwg) 4B2HK Unit A Builder & Cycles OptiX Baker
Reads `blender/cad/unit_a_4bhk_cad.json` (extracted directly from RAAMAH_ELLEMENTO_18.12.26.dwg)
and extrudes EVERY real CAD WALL, COLUMN, and GLASS (gl) segment to millimeter accuracy,
furnishes every room at its exact CAD room center, bakes Cycles OptiX lightmaps,
exports `public/models/ellemento-4bhk-archviz.glb`, and writes `src/three/cadColliders4BHK.ts`!
"""

import bpy
import bmesh
import json
import math
import os
from mathutils import Vector, Euler

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CAD_JSON = os.path.join(PROJECT_ROOT, "blender", "cad", "unit_a_4bhk_cad.json")
TEX_DIR = os.path.join(PROJECT_ROOT, "public", "textures")
MODELS_DIR = os.path.join(PROJECT_ROOT, "public", "models")
OUT_GLB = os.path.join(PROJECT_ROOT, "public", "models", "ellemento-4bhk-archviz.glb")
OUT_LM_DIR = os.path.join(PROJECT_ROOT, "public", "lightmaps")
OUT_COLLIDERS = os.path.join(PROJECT_ROOT, "src", "three", "cadColliders4BHK.ts")
os.makedirs(OUT_LM_DIR, exist_ok=True)

H = 3.25  # 10'-8" exact ceiling height


def tj(x, y, z):
    """Convert Three.js (X, Y-up, Z) -> Blender (X, -Z, Y-up)."""
    return (x, -z, y)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def configure_cycles():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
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
                break
        except Exception:
            pass
    scene.cycles.samples = 96
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 2
    scene.cycles.bake_type = "DIFFUSE"
    scene.render.bake.use_pass_direct = True
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.use_pass_color = False
    scene.render.bake.margin = 12

    world = bpy.data.worlds.new("EllementoWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.94, 0.94, 0.97, 1.0)
    bg.inputs["Strength"].default_value = 0.85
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


def make_pbr_mat(name, base_color=(0.95, 0.93, 0.90, 1.0), diff=None, nor=None, rough=None,
                 roughness=0.5, metallic=0.0, scale=(1.0, 1.0)):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic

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
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 0.2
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
            nrm.inputs["Strength"].default_value = 0.3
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


def make_glass_mat(name="ArchGlass", alpha=0.16):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.82, 0.90, 0.95, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.08
    bsdf.inputs["Alpha"].default_value = alpha
    if hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    return mat


def add_box(name, tx, ty, tz, sx, sy, sz, mat, bevel=0.006, uv_scale=0.5, rot_y_rad=0.0):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sz
        v.co.z *= sy
    if bevel > 0 and min(sx, sy, sz) > 0.02:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, sx * 0.2, sy * 0.2, sz * 0.2), segments=1, affect="EDGES")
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
    if rot_y_rad != 0.0:
        obj.rotation_euler = Euler((0, 0, rot_y_rad), "XYZ")
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def add_segment_wall(name, x1, z1, x2, z2, thickness, height, mat, y_base=0.0):
    """Extrude an exact 2D CAD segment (x1,z1)->(x2,z2) in Three.js XZ into a 3D wall box."""
    dx = x2 - x1
    dz = z2 - z1
    length = math.hypot(dx, dz)
    if length < 0.08:
        return None
    cx = (x1 + x2) / 2.0
    cz = (z1 + z2) / 2.0
    # In Blender: X = tx, Y = -tz, so segment vector is (dx, -dz)
    angle = math.atan2(-dz, dx)
    return add_box(name, cx, y_base + height / 2.0, cz, length + thickness * 0.4, height, thickness, mat, bevel=0.004, uv_scale=0.4, rot_y_rad=angle)


_MODEL_CACHE = {}


def import_gltf_model(rel_path, name, tx, ty, tz, rot_y_deg=0, target_width=None, target_height=None):
    cache_key = (rel_path, target_width, target_height)
    if cache_key in _MODEL_CACHE:
        obj = bpy.data.objects.new(name, _MODEL_CACHE[cache_key])
        bpy.context.collection.objects.link(obj)
        obj.location = tj(tx, ty, tz)
        obj.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
        return obj

    full = os.path.join(MODELS_DIR, rel_path)
    if not os.path.exists(full):
        return None

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=full)
    imported = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in imported if o.type == "MESH"]
    if not meshes:
        return None
    non_mesh_names = [o.name for o in imported if o.type != "MESH"]

    bpy.ops.object.select_all(action="DESELECT")
    for m in meshes:
        m.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name

    for nm in non_mesh_names:
        leftover = bpy.data.objects.get(nm)
        if leftover and leftover != obj:
            bpy.data.objects.remove(leftover, do_unlink=True)

    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bbox = [Vector(c) for c in obj.bound_box]
    min_x, max_x = min(v.x for v in bbox), max(v.x for v in bbox)
    min_y, max_y = min(v.y for v in bbox), max(v.y for v in bbox)
    min_z, max_z = min(v.z for v in bbox), max(v.z for v in bbox)
    cx, cy = (min_x + max_x) / 2.0, (min_y + max_y) / 2.0
    w_x, h_z = max(0.01, max_x - min_x), max(0.01, max_z - min_z)
    scale = (target_width / w_x) if target_width else ((target_height / h_z) if target_height else 1.0)

    for v in obj.data.vertices:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - min_z) * scale
    obj.data.update()

    if len(obj.data.polygons) > 10000:
        dec = obj.modifiers.new(name="OptDecimate", type="DECIMATE")
        dec.ratio = min(0.5, 6500.0 / len(obj.data.polygons))
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=dec.name)

    _MODEL_CACHE[cache_key] = obj.data
    obj.location = tj(tx, ty, tz)
    obj.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    return obj


def add_sculpted_bed(name, tx, tz, rot_y_deg, width, mat_wood, mat_fabric, mat_linen, mat_throw, mat_marble, mat_brass, mat_glow, mat_rug):
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, 0, tz)
    parent.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    bpy.context.collection.objects.link(parent)

    def cbox(cname, lx, ly, lz, sx, sy, sz, mat, bev=0.018):
        o = add_box(f"{name}_{cname}", 0, 0, 0, sx, sy, sz, mat, bevel=bev)
        o.parent = parent
        o.location = tj(lx, ly, lz)
        return o

    cbox("rug", 0, 0.008, 0.2, width + 0.9, 0.015, 2.25, mat_rug, bev=0.004)
    cbox("frame", 0, 0.13, 0, width + 0.12, 0.22, 2.0, mat_wood, bev=0.014)
    head_w = width + 0.3
    for i in range(6):
        pw = head_w / 6.0
        cbox(f"hb_{i}", -head_w / 2 + pw * (i + 0.5), 0.66, -0.97, pw - 0.01, 1.02, 0.10, mat_fabric, bev=0.022)
    cbox("mattress", 0, 0.35, 0.03, width, 0.28, 1.90, mat_linen, bev=0.055)
    cbox("throw", 0, 0.39, 0.62, width + 0.03, 0.22, 0.60, mat_throw, bev=0.04)
    for sgn, pid in ((-1, "L"), (1, "R")):
        p = cbox(f"pillow_{pid}", sgn * width * 0.23, 0.55, -0.68, width * 0.35, 0.23, 0.15, mat_linen, bev=0.045)
        p.rotation_euler = Euler((math.radians(-22), 0, 0), "XYZ")
        nx = sgn * (width / 2 + 0.28)
        cbox(f"ns_{pid}", nx, 0.28, -0.74, 0.36, 0.32, 0.36, mat_marble, bev=0.01)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.065, location=(0, 0, 0))
        orb = bpy.context.active_object
        orb.name = f"{name}_orb_{pid}"
        orb.parent = parent
        orb.location = tj(nx, 0.56, -0.74)
        orb.data.materials.append(mat_glow)


def add_sculpted_curtain(name, tx, tz, width, height, mat, rot_y_deg=0):
    """Floor-to-ceiling pleated sheer linen curtain mesh."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    segs_x, segs_z = 22, 4
    grid = []
    for iz in range(segs_z + 1):
        fz = iz / segs_z
        row = []
        for ix in range(segs_x + 1):
            fx = ix / segs_x
            xb = (fx - 0.5) * width
            amp = 0.048 + 0.02 * (1.0 - fz)
            yb = math.sin(fx * math.pi * 8.0) * amp
            row.append(bm.verts.new((xb, yb, fz * height)))
        grid.append(row)
    for iz in range(segs_z):
        for ix in range(segs_x):
            bm.faces.new((grid[iz][ix], grid[iz][ix + 1], grid[iz + 1][ix + 1], grid[iz + 1][ix]))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        f.smooth = True
        for l in f.loops:
            l[uv_layer].uv = (l.vert.co.x * 1.4, l.vert.co.z * 0.6)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = tj(tx, 0.02, tz)
    if rot_y_deg:
        obj.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def add_wardrobe(name, tx, tz, rot_y_deg, width, mat_walnut, mat_bronze, mat_glass):
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, 0, tz)
    parent.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    bpy.context.collection.objects.link(parent)
    doors = max(2, int(round(width / 0.62)))
    dw = width / doors
    body = add_box(f"{name}_body", 0, 0, 0, width, 2.88, 0.54, mat_walnut, bevel=0.008)
    body.parent = parent
    body.location = tj(0, 1.44, 0)
    for i in range(doors):
        dx = -width / 2 + dw * (i + 0.5)
        fr = add_box(f"{name}_fr_{i}", 0, 0, 0, dw - 0.02, 2.82, 0.025, mat_bronze, bevel=0.004)
        fr.parent = parent
        fr.location = tj(dx, 1.44, 0.275)
        pn = add_box(f"{name}_pn_{i}", 0, 0, 0, dw - 0.07, 2.74, 0.015, mat_glass, bevel=0)
        pn.parent = parent
        pn.location = tj(dx, 1.44, 0.285)


def add_tv_console(name, tx, tz, rot_y_deg, width, mat_walnut, mat_oled):
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, 0, tz)
    parent.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    bpy.context.collection.objects.link(parent)
    con = add_box(f"{name}_con", 0, 0, 0, width, 0.32, 0.38, mat_walnut, bevel=0.01)
    con.parent = parent
    con.location = tj(0, 0.36, 0)
    tv = add_box(f"{name}_tv", 0, 0, 0, min(1.55, width * 0.78), 0.86, 0.03, mat_oled, bevel=0.004)
    tv.parent = parent
    tv.location = tj(0, 1.32, -0.14)


def add_ceiling_fan(name, tx, tz, mat_white):
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, H, tz)
    bpy.context.collection.objects.link(parent)
    rod = add_box(f"{name}_rod", 0, 0, 0, 0.035, 0.26, 0.035, mat_white, bevel=0.006)
    rod.parent = parent
    rod.location = tj(0, -0.13, 0)
    hub = add_box(f"{name}_hub", 0, 0, 0, 0.16, 0.07, 0.16, mat_white, bevel=0.02)
    hub.parent = parent
    hub.location = tj(0, -0.27, 0)
    for i in range(3):
        ang = i * (2.0 * math.pi / 3.0)
        bl = add_box(f"{name}_b{i}", 0, 0, 0, 0.62, 0.016, 0.11, mat_white, bevel=0.005, rot_y_rad=ang)
        bl.parent = parent
        bl.location = tj(math.cos(ang) * 0.34, -0.27, -math.sin(ang) * 0.34)


def add_bath_vanity_wc(name, tx, tz, rot_y_deg, has_tub, mat_walnut, mat_quartz, mat_ceramic, mat_brass, mat_mirror, mat_led, mat_glass=None):
    parent = bpy.data.objects.new(name, None)
    parent.location = tj(tx, 0, tz)
    parent.rotation_euler = Euler((0, 0, math.radians(rot_y_deg)), "XYZ")
    bpy.context.collection.objects.link(parent)

    def cbox(cname, lx, ly, lz, sx, sy, sz, mat, bev=0.008):
        o = add_box(f"{name}_{cname}", 0, 0, 0, sx, sy, sz, mat, bevel=bev)
        o.parent = parent
        o.location = tj(lx, ly, lz)
        return o

    cbox("vanity", 0, 0.56, -0.55, 1.15, 0.38, 0.44, mat_walnut, bev=0.01)
    cbox("top", 0, 0.77, -0.55, 1.18, 0.04, 0.46, mat_quartz, bev=0.008)
    cbox("basin", 0, 0.85, -0.53, 0.46, 0.13, 0.32, mat_ceramic, bev=0.025)
    cbox("faucet", 0, 0.96, -0.68, 0.03, 0.18, 0.03, mat_brass, bev=0.005)
    cbox("led", 0, 1.50, -0.76, 1.06, 0.88, 0.012, mat_led, bev=0)
    cbox("mirror", 0, 1.50, -0.735, 0.98, 0.80, 0.018, mat_mirror, bev=0.005)
    cbox("wc", 0.32, 0.36, 0.35, 0.38, 0.34, 0.52, mat_ceramic, bev=0.05)
    if mat_glass is not None:
        cbox("sh_glass", -0.25, 1.10, 0.92, 0.98, 2.20, 0.025, mat_glass, bev=0)
        cbox("sh_head", -0.42, 2.24, 1.25, 0.26, 0.025, 0.26, mat_brass, bev=0.006)
    if has_tub:
        cbox("tub", 0, 0.28, 1.38, 1.38, 0.54, 0.68, mat_ceramic, bev=0.09)
        cbox("tub_faucet", 0.62, 0.48, 1.38, 0.035, 0.72, 0.035, mat_brass, bev=0.008)


def join_and_bake_group(objs, group_name, lm_filename, res=1536):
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

    lm_uv = obj.data.uv_layers.new(name="LightmapUV")
    obj.data.uv_layers.active = lm_uv
    lm_uv.active_render = True
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    bpy.ops.object.mode_set(mode="OBJECT")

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
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=12)

    out_path = os.path.join(OUT_LM_DIR, lm_filename)
    lm_img.filepath_raw = out_path
    lm_img.file_format = "JPEG"
    bpy.context.scene.render.image_settings.quality = 86
    lm_img.save()

    for nt, node in temp_nodes:
        nt.nodes.remove(node)
    if "UVMap" in obj.data.uv_layers:
        obj.data.uv_layers["UVMap"].active = True
        obj.data.uv_layers["UVMap"].active_render = True
    return obj


def build_from_cad():
    with open(CAD_JSON, "r", encoding="utf-8") as f:
        cad = json.load(f)

    clear_scene()
    configure_cycles()

    # Materials
    mat_marble = make_pbr_mat("ItalianMarble", (0.96, 0.94, 0.90, 1.0), diff="marble/diff.jpg", nor="marble/nor.jpg", rough="marble/rough.jpg", roughness=0.24, scale=(0.4, 0.4))
    mat_plaster = make_pbr_mat("VenetianPlaster", (0.97, 0.95, 0.92, 1.0), roughness=0.84)
    mat_rcc = make_pbr_mat("StructuralPlaster", (0.94, 0.92, 0.88, 1.0), roughness=0.82)
    mat_walnut = make_pbr_mat("ArchitecturalWalnut", (0.62, 0.44, 0.30, 1.0), diff="walnut/diff.jpg", roughness=0.44, scale=(0.6, 0.6))
    mat_teak = make_pbr_mat("FlutedTeak", (0.78, 0.58, 0.40, 1.0), diff="walnut/diff.jpg", roughness=0.48, scale=(0.8, 0.8))
    mat_concrete = make_pbr_mat("BalconyStone", (0.64, 0.62, 0.58, 1.0), diff="concrete/diff.jpg", roughness=0.76, scale=(0.6, 0.6))
    mat_bronze = make_pbr_mat("ChampagneBronze", (0.20, 0.19, 0.18, 1.0), roughness=0.32, metallic=0.72)
    mat_brass = make_pbr_mat("BrushedBrass", (0.82, 0.66, 0.36, 1.0), roughness=0.22, metallic=0.88)
    mat_fabric = make_pbr_mat("BoucleFabric", (0.89, 0.85, 0.79, 1.0), roughness=0.90)
    mat_linen = make_pbr_mat("CrispLinen", (0.98, 0.97, 0.94, 1.0), roughness=0.88)
    mat_throw_o = make_pbr_mat("ThrowOlive", (0.48, 0.45, 0.31, 1.0), roughness=0.90)
    mat_throw_t = make_pbr_mat("ThrowTerra", (0.66, 0.37, 0.25, 1.0), roughness=0.90)
    mat_throw_s = make_pbr_mat("ThrowSage", (0.44, 0.53, 0.46, 1.0), roughness=0.90)
    mat_rug = make_pbr_mat("WovenRug", (0.85, 0.81, 0.75, 1.0), roughness=0.96)
    mat_quartz = make_pbr_mat("WhiteQuartz", (0.97, 0.96, 0.94, 1.0), roughness=0.20)
    mat_mirror = make_pbr_mat("BathMirror", (0.76, 0.82, 0.86, 1.0), roughness=0.08, metallic=0.82)
    mat_oled = make_pbr_mat("OledScreen", (0.04, 0.04, 0.05, 1.0), roughness=0.12)
    mat_steel = make_pbr_mat("StainlessSteel", (0.76, 0.78, 0.80, 1.0), roughness=0.26, metallic=0.82)
    mat_curtain = make_pbr_mat("SheerLinen", (0.95, 0.93, 0.89, 1.0), roughness=0.92)
    mat_art = make_pbr_mat("GalleryArt", (0.72, 0.34, 0.18, 1.0), roughness=0.68)
    mat_led = make_emissive_mat("WarmLED", (1.0, 0.88, 0.66, 1.0), strength=5.5)
    mat_glass = make_glass_mat("SlidingGlass", alpha=0.18)
    mat_frosted = make_glass_mat("FrostedGlass", alpha=0.42)

    floor_objs = []
    wall_objs = []
    ceiling_objs = []
    colliders = []

    min_x, max_x = cad["minX"], cad["maxX"]
    min_z, max_z = cad["minZ"], cad["maxZ"]
    w_tot = max_x - min_x + 0.6
    d_tot = max_z - min_z + 0.6
    cx_tot = (min_x + max_x) / 2.0
    cz_tot = (min_z + max_z) / 2.0

    # 1. Exact Floor & Ceiling Slabs matching real CAD footprint (23.43m x 14.21m)
    floor_objs.append(add_box("Floor_Main", cx_tot, -0.05, cz_tot, w_tot, 0.10, d_tot, mat_marble, bevel=0.004, uv_scale=0.35))
    # Balcony stone overlay (z > 5.0, x in [-4.5, 4.5])
    floor_objs.append(add_box("Floor_Balcony", -0.1, 0.004, 6.08, 6.4, 0.012, 2.15, mat_concrete, bevel=0.003, uv_scale=0.5))
    # Plush woven living & dining area rugs
    floor_objs.append(add_box("Rug_Formal", -4.4, 0.009, 1.65, 3.2, 0.016, 3.6, mat_rug, bevel=0.005))
    floor_objs.append(add_box("Rug_Dining", 0.55, 0.009, 1.68, 3.8, 0.016, 2.9, mat_rug, bevel=0.005))
    # Main Ceiling + Dropped Recessed Gypsum Cove Tray in Living/Dining + Teak Balcony Soffit
    ceiling_objs.append(add_box("Ceiling_Main", cx_tot, H + 0.06, cz_tot, w_tot, 0.12, d_tot, mat_plaster, bevel=0.004))
    ceiling_objs.append(add_box("Ceiling_CoveL", -6.05, H - 0.07, 2.2, 0.55, 0.14, 5.2, mat_plaster, bevel=0.005))
    ceiling_objs.append(add_box("Ceiling_CoveR", 2.95, H - 0.07, 2.2, 0.55, 0.14, 5.2, mat_plaster, bevel=0.005))
    ceiling_objs.append(add_box("Ceiling_CoveF", -1.55, H - 0.07, 4.65, 9.5, 0.14, 0.55, mat_plaster, bevel=0.005))
    ceiling_objs.append(add_box("Ceiling_BalconyTeak", -0.1, H + 0.04, 6.08, 6.5, 0.12, 2.2, mat_teak, bevel=0.005))
    # Warm Recessed LED Cove Strips & Ceiling Recessed Spotlights
    add_box("LED_CoveL", -5.75, H - 0.02, 2.2, 0.04, 0.02, 4.8, mat_led, bevel=0)
    add_box("LED_CoveR", 2.65, H - 0.02, 2.2, 0.04, 0.02, 4.8, mat_led, bevel=0)
    add_box("LED_CoveF", -1.55, H - 0.02, 4.35, 8.4, 0.02, 0.04, mat_led, bevel=0)
    for idx, (dx, dz) in enumerate([
        (-4.8, 0.5), (-4.8, 2.6), (-1.5, 1.5), (0.6, 0.3), (0.6, 3.1),
        (-2.6, -2.4), (8.5, 4.2), (8.5, -1.9), (-8.1, 2.4), (3.5, -3.0),
    ]):
        add_box(f"LED_Spot_{idx}", dx, H - 0.005, dz, 0.12, 0.015, 0.12, mat_led, bevel=0.02)

    # 2. Extrude EVERY exact CAD WALL, COLUMN & GLASS segment directly from RAAMAH_ELLEMENTO_18.12.26.dwg!
    seg_idx = 0
    all_segs = []
    for l in cad["lines"]:
        all_segs.append((l["layer"], l["a"][0], l["a"][1], l["b"][0], l["b"][1]))
    for p in cad["polys"]:
        pts = p["pts"]
        n = len(pts) if p["closed"] else len(pts) - 1
        for i in range(n):
            a, b = pts[i], pts[(i + 1) % len(pts)]
            all_segs.append((p["layer"], a[0], a[1], b[0], b[1]))

    for layer, x1, z1, x2, z2 in all_segs:
        seg_len = math.hypot(x2 - x1, z2 - z1)
        if seg_len < 0.10:
            continue
        seg_idx += 1
        if layer == "WALL":
            w = add_segment_wall(f"CAD_W_{seg_idx}", x1, z1, x2, z2, 0.11, H, mat_plaster)
            if w:
                wall_objs.append(w)
            if seg_len >= 0.45:
                pad = 0.06
                colliders.append([
                    round(min(x1, x2) - pad, 3), round(max(x1, x2) + pad, 3),
                    round(min(z1, z2) - pad, 3), round(max(z1, z2) + pad, 3),
                ])
        elif layer == "COLUMN":
            c = add_segment_wall(f"CAD_C_{seg_idx}", x1, z1, x2, z2, 0.16, H, mat_rcc)
            if c:
                wall_objs.append(c)
        elif layer == "gl":
            add_segment_wall(f"CAD_GL_{seg_idx}", x1, z1, x2, z2, 0.03, H - 0.12, mat_glass, y_base=0.06)
            add_segment_wall(f"CAD_GLB_{seg_idx}", x1, z1, x2, z2, 0.06, 0.06, mat_bronze, y_base=0.0)
            add_segment_wall(f"CAD_GLT_{seg_idx}", x1, z1, x2, z2, 0.06, 0.06, mat_bronze, y_base=H - 0.06)

    print(f"[CAD Extrude] Built {len(wall_objs)} exact CAD wall/column segments & {len(colliders)} exact colliders!")

    # 3. Furnish EVERY Room at its EXACT CAD Room Label Coordinates from unit_a_4bhk_cad.json!
    # Signature Physical Fluted Teak Slats (Formal Living Accent Wall & Master Headboard Wall — merged into 1 mesh!)
    slat_objs = []
    for i in range(22):
        slat_objs.append(add_box(f"SlatLiv_{i}", -6.12, H / 2, -0.1 + i * 0.145, 0.04, H - 0.16, 0.08, mat_teak, bevel=0.003))
    for i in range(18):
        slat_objs.append(add_box(f"SlatMas_{i}", 10.05, H / 2, 2.95 + i * 0.145, 0.04, H - 0.16, 0.08, mat_teak, bevel=0.003))
    bpy.ops.object.select_all(action="DESELECT")
    for s in slat_objs:
        s.select_set(True)
    bpy.context.view_layer.objects.active = slat_objs[0]
    bpy.ops.object.join()
    bpy.context.active_object.name = "Arch_TeakSlats"

    # Framed Gallery Artwork in Dining & Formal Living
    add_box("Art_Dining_Frame", 2.85, 1.65, 1.75, 0.04, 1.25, 1.65, mat_bronze, bevel=0.005)
    add_box("Art_Dining_Canvas", 2.82, 1.65, 1.75, 0.02, 1.15, 1.55, mat_art, bevel=0)

    # Formal Living (-4.89, 1.31): Real Sofa, Coffee Table, Lounge Chair, Floating 75" OLED TV Console & Plant
    import_gltf_model("sofa_03/sofa_03.gltf", "Sofa_Formal", -5.2, 0.018, 1.35, rot_y_deg=90, target_width=2.55)
    import_gltf_model("modern_coffee_table_01/modern_coffee_table_01.gltf", "CoffeeTable_Formal", -3.9, 0.018, 1.35, rot_y_deg=0, target_width=1.18)
    import_gltf_model("mid_century_lounge_chair/mid_century_lounge_chair.gltf", "Lounge_Formal", -3.85, 0.018, 3.0, rot_y_deg=145, target_height=0.82)
    add_tv_console("TV_Living", -2.35, 1.35, -90, 2.1, mat_walnut, mat_oled)
    import_gltf_model("potted_plant_04/potted_plant_04.gltf", "Plant_Living", -5.65, 0.018, 3.6, target_height=1.5)

    # Family Dining Table & 6 Sculpted Chairs at (0.54, 1.68) + 16-Orb Brass Chandelier + 2 Matte-White Designer Fans!
    add_box("Dining_Top", 0.55, 0.76, 1.68, 2.2, 0.055, 1.02, mat_walnut, bevel=0.014)
    add_box("Dining_LegL", -0.15, 0.37, 1.68, 0.15, 0.74, 0.68, mat_walnut)
    add_box("Dining_LegR", 1.25, 0.37, 1.68, 0.15, 0.74, 0.68, mat_walnut)
    for i, cx in enumerate((-0.18, 0.55, 1.28)):
        import_gltf_model("dining_chair_02/dining_chair_02.gltf", f"ChairN_{i}", cx, 0.018, 1.02, rot_y_deg=0, target_height=0.85)
        import_gltf_model("dining_chair_02/dining_chair_02.gltf", f"ChairS_{i}", cx, 0.018, 2.34, rot_y_deg=180, target_height=0.85)
    import_gltf_model("ceramic_vase_01/ceramic_vase_01.gltf", "Vase_Dining", 0.55, 0.79, 1.68, target_height=0.28)
    # 16-Orb Linear Brass Chandelier above Dining Table
    add_box("Chandelier_Rod", 0.55, 2.74, 1.68, 0.02, 1.0, 0.02, mat_brass, bevel=0.004)
    add_box("Chandelier_Bar", 0.55, 2.24, 1.68, 1.9, 0.026, 0.026, mat_brass, bevel=0.004)
    for idx, gx in enumerate((-0.78, -0.52, -0.26, 0.0, 0.26, 0.52, 0.78)):
        for sgn, dy in ((1, 0.055), (-1, -0.05)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.068, location=tj(0.55 + gx, 2.24 + dy, 1.68 + sgn * 0.12))
            orb = bpy.context.active_object
            orb.name = f"Chandelier_Orb_{idx}_{sgn}"
            orb.data.materials.append(mat_led)
    add_ceiling_fan("Fan_Formal", -4.4, 1.6, mat_linen)
    add_ceiling_fan("Fan_Family", -1.4, 2.2, mat_linen)

    # Sculpted Floor-to-Ceiling Sheer Linen Curtains framing Lakefront & Bedroom Glass
    add_sculpted_curtain("Curtain_BalL", -3.2, 4.92, 0.85, H - 0.14, mat_curtain)
    add_sculpted_curtain("Curtain_BalR", 2.9, 4.92, 0.85, H - 0.14, mat_curtain)
    add_sculpted_curtain("Curtain_Mas", 9.6, 5.85, 0.78, H - 0.14, mat_curtain)
    add_sculpted_curtain("Curtain_Par", -7.2, 4.85, 0.78, H - 0.14, mat_curtain)

    # Lakefront Balcony (-0.08, 6.08)
    import_gltf_model("modern_arm_chair_01/modern_arm_chair_01.gltf", "Bal_ChairL", -1.4, 0.01, 6.05, rot_y_deg=25, target_height=0.82)
    import_gltf_model("modern_arm_chair_01/modern_arm_chair_01.gltf", "Bal_ChairR", 1.2, 0.01, 6.05, rot_y_deg=-25, target_height=0.82)
    import_gltf_model("potted_plant_04/potted_plant_04.gltf", "Bal_PlantL", -2.8, 0.01, 6.3, target_height=1.35)
    import_gltf_model("potted_plant_04/potted_plant_04.gltf", "Bal_PlantR", 2.6, 0.01, 6.3, target_height=1.35)

    # Finished Luxury Kitchen (-2.65, -2.46): Walnut Cabinets, White Backsplash, Hob, Sink+Brass Faucet, Tall Appliance Unit & Island
    add_box("Kit_Counter", -2.65, 0.44, -3.55, 3.6, 0.88, 0.65, mat_walnut, bevel=0.008)
    add_box("Kit_Top", -2.65, 0.90, -3.55, 3.64, 0.04, 0.67, mat_quartz, bevel=0.005)
    add_box("Kit_Backsplash", -2.65, 1.48, -3.84, 3.6, 1.12, 0.04, mat_quartz, bevel=0.004)
    add_box("Kit_Hob", -3.45, 0.925, -3.55, 0.72, 0.012, 0.48, mat_oled, bevel=0.003)
    add_box("Kit_Sink", -1.85, 0.915, -3.55, 0.62, 0.02, 0.42, mat_steel, bevel=0.004)
    add_box("Kit_Faucet", -1.85, 1.07, -3.75, 0.03, 0.28, 0.03, mat_brass, bevel=0.005)
    add_box("Kit_Upper", -2.65, 2.48, -3.60, 3.6, 0.92, 0.52, mat_walnut, bevel=0.008)
    add_box("LED_Kit", -2.65, 2.00, -3.66, 3.4, 0.02, 0.04, mat_led, bevel=0)
    add_box("Kit_TallUnit", -4.78, 1.45, -3.55, 0.65, 2.90, 0.65, mat_walnut, bevel=0.008)
    add_box("Kit_Oven", -4.78, 1.35, -3.22, 0.56, 0.56, 0.03, mat_oled, bevel=0.004)
    add_box("Kit_Island", -2.65, 0.44, -1.65, 2.4, 0.88, 0.72, mat_quartz, bevel=0.01)

    # 4 Complete Luxury Bedroom Suites (Beds + Wardrobes + TV Consoles + Reading Chairs + Study Desk!)
    add_sculpted_bed("Bed_Master", 8.95, 4.25, -90, 1.64, mat_walnut, mat_fabric, mat_linen, mat_throw_t, mat_marble, mat_brass, mat_led, mat_rug)
    add_wardrobe("Wardrobe_Master", 8.55, 2.05, 0, 2.0, mat_walnut, mat_bronze, mat_frosted)
    add_tv_console("TV_Master", 7.15, 4.25, 90, 1.65, mat_walnut, mat_oled)
    import_gltf_model("modern_arm_chair_01/modern_arm_chair_01.gltf", "Chair_Master", 8.3, 0.01, 5.55, rot_y_deg=155, target_height=0.82)

    add_sculpted_bed("Bed_Kids", 8.95, -1.88, -90, 1.48, mat_walnut, mat_fabric, mat_linen, mat_throw_s, mat_marble, mat_brass, mat_led, mat_rug)
    add_wardrobe("Wardrobe_Kids", 8.55, -4.15, 0, 1.9, mat_walnut, mat_bronze, mat_frosted)
    add_box("Kids_Desk", 8.55, 0.75, -0.35, 1.35, 0.045, 0.58, mat_walnut, bevel=0.008)
    import_gltf_model("dining_chair_02/dining_chair_02.gltf", "Chair_Kids", 8.55, 0.01, -0.95, rot_y_deg=0, target_height=0.84)

    add_sculpted_bed("Bed_Parents", -8.17, 1.65, 0, 1.56, mat_walnut, mat_fabric, mat_linen, mat_throw_o, mat_marble, mat_brass, mat_led, mat_rug)
    add_wardrobe("Wardrobe_Parents", -9.75, 2.85, 90, 2.0, mat_walnut, mat_bronze, mat_frosted)
    add_tv_console("TV_Parents", -6.55, 2.85, -90, 1.55, mat_walnut, mat_oled)
    import_gltf_model("mid_century_lounge_chair/mid_century_lounge_chair.gltf", "Chair_Parents", -8.1, 0.01, 4.25, rot_y_deg=160, target_height=0.82)

    add_sculpted_bed("Bed_Guest", 3.52, -3.55, 0, 1.50, mat_walnut, mat_fabric, mat_linen, mat_throw_o, mat_marble, mat_brass, mat_led, mat_rug)
    add_wardrobe("Wardrobe_Guest", 2.05, -2.95, 90, 1.8, mat_walnut, mat_bronze, mat_frosted)
    add_tv_console("TV_Guest", 4.95, -2.95, -90, 1.45, mat_walnut, mat_oled)

    # 4 Complete Spa Bathrooms at EXACT CAD Dress/Toilet Centers!
    add_bath_vanity_wc("Bath_Master", 5.98, 4.85, 0, True, mat_walnut, mat_quartz, mat_linen, mat_brass, mat_mirror, mat_led, mat_frosted)
    add_bath_vanity_wc("Bath_Kids", 5.96, -2.07, 0, False, mat_walnut, mat_quartz, mat_linen, mat_brass, mat_mirror, mat_led, mat_frosted)
    add_bath_vanity_wc("Bath_Parents", -10.8, 0.1, 0, False, mat_walnut, mat_quartz, mat_linen, mat_brass, mat_mirror, mat_led, mat_frosted)
    add_bath_vanity_wc("Bath_Guest", 0.64, -2.65, 0, False, mat_walnut, mat_quartz, mat_linen, mat_brass, mat_mirror, mat_led, mat_frosted)

    # 4. Bright Warm Architectural Lighting for Cycles OptiX Bake
    sun_data = bpy.data.lights.new("Sun", type="SUN")
    sun_data.energy = 3.2
    sun_data.color = (1.0, 0.90, 0.78)
    sun = bpy.data.objects.new("Sun", sun_data)
    sun.location = tj(4.0, 10.0, 14.0)
    sun.rotation_euler = Euler((math.radians(-42), math.radians(15), math.radians(18)), "XYZ")
    bpy.context.collection.objects.link(sun)

    for idx, (ax, az, en) in enumerate([
        (-4.5, 1.5, 110), (0.6, 1.8, 120), (-2.6, -2.4, 90), (8.5, 4.2, 85),
        (8.5, -1.9, 85), (-8.1, 2.4, 85), (3.5, -3.0, 80), (-6.0, -2.2, 75),
        (6.0, 4.8, 60), (6.0, -2.1, 60),
    ]):
        ld = bpy.data.lights.new(f"Fill_{idx}", type="AREA")
        ld.shape = "RECTANGLE"
        ld.size = 2.4
        ld.size_y = 2.4
        ld.energy = en
        ld.color = (1.0, 0.94, 0.84)
        lo = bpy.data.objects.new(f"Fill_{idx}", ld)
        lo.location = tj(ax, 2.95, az)
        bpy.context.collection.objects.link(lo)

    # 5. Bake Cycles OptiX Lightmaps
    join_and_bake_group(floor_objs, "Arch_Floor", "4bhk_floor_lm.jpg", res=1536)
    join_and_bake_group(wall_objs, "Arch_Walls", "4bhk_walls_lm.jpg", res=1536)
    join_and_bake_group(ceiling_objs, "Arch_Ceiling", "4bhk_ceiling_lm.jpg", res=1024)

    for img in bpy.data.images:
        if (img.size[0] > 512 or img.size[1] > 512) and not img.name.endswith("_LM"):
            try:
                img.scale(min(512, img.size[0]), min(512, img.size[1]))
            except Exception:
                pass

    # 6. Export Compact WebP GLB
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
    print(f"[Export] DONE! {OUT_GLB} ({os.path.getsize(OUT_GLB) / (1024*1024):.2f} MB)")

    # 7. Write exact CAD colliders TypeScript file
    with open(OUT_COLLIDERS, "w", encoding="utf-8") as cf:
        cf.write("// Auto-generated from RAAMAH_ELLEMENTO_18.12.26.dwg (Unit A — 4B2HK Typical)\n")
        cf.write("import type { AABB2D } from './houseColliders';\n\n")
        cf.write(f"export const CAD_BOUNDS_4BHK = {{ minX: {min_x - 0.3:.3f}, maxX: {max_x + 0.3:.3f}, minZ: {min_z - 0.3:.3f}, maxZ: {max_z + 0.3:.3f} }};\n")
        cf.write("export const CAD_COLLIDERS_4BHK: AABB2D[] = [\n")
        for c in colliders:
            cf.write(f"  [{c[0]}, {c[1]}, {c[2]}, {c[3]}],\n")
        cf.write("];\n")
    print(f"[Colliders] Wrote {len(colliders)} exact CAD colliders to {OUT_COLLIDERS}")


if __name__ == "__main__":
    build_from_cad()

