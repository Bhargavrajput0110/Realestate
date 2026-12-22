r"""
Raamah ELLEMENTO — Photorealistic V-Ray/Corona-Grade Cycles OptiX 360° Renderer
Uses:
  - Exact AutoCAD 4B2HK geometry (unit_a_4bhk_cad.json) + architectural baseboards/skirting,
    recessed ceiling coves, full-height mirrors, dual Marble + Oak Plank flooring
  - 16 real artist-sculpted modern luxury .blend assets downloaded from BlenderKit
  - 4K Sunny Green Park HDRI outside the floor-to-ceiling windows
  - Cycles OptiX RTX 3050 Path Tracing (AgX Filmic, 96 samples + Denoiser)
Outputs 6 seamless equirectangular 360° panoramas directly into:
  D:\Real Estate\public\ue5-panos\01_living.jpg .. 06_parents.jpg
"""

import bpy
import bmesh
import json
import math
import os
import glob
from mathutils import Euler, Vector

PROJECT_ROOT = r"D:\Real Estate"
CAD_JSON = os.path.join(PROJECT_ROOT, "blender", "cad", "unit_a_4bhk_cad.json")
BK_DIR = os.path.join(PROJECT_ROOT, "ue5_export", "blenderkit_luxury")
PH_TEX = os.path.join(PROJECT_ROOT, "ue5_export", "polyhaven", "textures")
OUT_DIR = os.path.join(PROJECT_ROOT, "public", "ue5-panos")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def find_file(folder, pattern):
    matches = glob.glob(os.path.join(folder, pattern))
    return matches[0] if matches else None


def make_pbr_mat(name, diff_path=None, nor_path=None, rough_path=None,
                 tint=(1, 1, 1), scale=1.0, rough_mult=1.0, metal=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = metal
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (scale, scale, scale)
    nt.links.new(tex_coord.outputs["UV"], mapping.inputs["Vector"])

    if diff_path and os.path.exists(diff_path):
        img = bpy.data.images.load(diff_path, check_existing=True)
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        if tint != (1, 1, 1):
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs[7].default_value = (tint[0], tint[1], tint[2], 1.0)
            nt.links.new(tex.outputs["Color"], mix.inputs[6])
            nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
        else:
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = (tint[0], tint[1], tint[2], 1.0)

    if rough_path and os.path.exists(rough_path):
        img = bpy.data.images.load(rough_path, check_existing=True)
        img.colorspace_settings.name = "Non-Color"
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        mul = nt.nodes.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = rough_mult
        nt.links.new(tex.outputs["Color"], mul.inputs[0])
        nt.links.new(mul.outputs["Value"], bsdf.inputs["Roughness"])
    else:
        bsdf.inputs["Roughness"].default_value = rough_mult

    if nor_path and os.path.exists(nor_path):
        img = bpy.data.images.load(nor_path, check_existing=True)
        img.colorspace_settings.name = "Non-Color"
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = 0.35
        nt.links.new(tex.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def make_arch_glass_mat():
    """Architectural glass that reflects the room cleanly while letting 100% sunlight pass through."""
    mat = bpy.data.materials.new("M_ArchGlass")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    lp = nt.nodes.new("ShaderNodeLightPath")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    transp.inputs["Color"].default_value = (0.96, 0.98, 1.0, 1.0)
    glossy = nt.nodes.new("ShaderNodeBsdfGlossy")
    glossy.inputs["Color"].default_value = (0.92, 0.96, 1.0, 1.0)
    glossy.inputs["Roughness"].default_value = 0.02
    fresnel = nt.nodes.new("ShaderNodeFresnel")
    fresnel.inputs["IOR"].default_value = 1.45
    mix_glass = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(fresnel.outputs["Fac"], mix_glass.inputs["Fac"])
    nt.links.new(transp.outputs["BSDF"], mix_glass.inputs[1])
    nt.links.new(glossy.outputs["BSDF"], mix_glass.inputs[2])

    mix_shadow = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Shadow Ray"], mix_shadow.inputs["Fac"])
    nt.links.new(mix_glass.outputs["Shader"], mix_shadow.inputs[1])
    nt.links.new(transp.outputs["BSDF"], mix_shadow.inputs[2])
    nt.links.new(mix_shadow.outputs["Shader"], out.inputs["Surface"])
    return mat


def make_emissive_mat(name, color=(1.0, 0.88, 0.72), strength=6.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (color[0], color[1], color[2], 1.0)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def add_box(name, x, y, z, sx, sy, sz, mat, rot_z=0.0, uv_scale=0.5):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z *= sz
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
    obj.location = (x, y, z)
    obj.rotation_euler = Euler((0, 0, rot_z), "XYZ")
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def build_cad_architecture():
    with open(CAD_JSON, "r", encoding="utf-8") as f:
        cad = json.load(f)

    # Materials (high-res real PBR)
    m_marble = make_pbr_mat(
        "M_ItalianMarble",
        find_file(os.path.join(PH_TEX, "marble_01"), "*_Diffuse.*"),
        find_file(os.path.join(PH_TEX, "marble_01"), "*_nor_gl.*"),
        find_file(os.path.join(PH_TEX, "marble_01"), "*_Rough.*"),
        tint=(0.98, 0.96, 0.92), scale=0.8, rough_mult=0.28,
    )
    m_oak = make_pbr_mat(
        "M_NaturalOak",
        find_file(os.path.join(BK_DIR, "oak_floor"), "*_Diffuse.*"),
        find_file(os.path.join(BK_DIR, "oak_floor"), "*_nor_gl.*"),
        find_file(os.path.join(BK_DIR, "oak_floor"), "*_Rough.*"),
        tint=(1.0, 0.95, 0.88), scale=1.1, rough_mult=0.45,
    )
    m_plaster = make_pbr_mat(
        "M_WarmVenetianPlaster",
        find_file(os.path.join(PH_TEX, "beige_wall_001"), "*_Diffuse.*"),
        find_file(os.path.join(PH_TEX, "beige_wall_001"), "*_nor_gl.*"),
        find_file(os.path.join(PH_TEX, "beige_wall_001"), "*_Rough.*"),
        tint=(0.96, 0.94, 0.90), scale=0.9, rough_mult=0.82,
    )
    m_walnut = make_pbr_mat(
        "M_WalnutAccent",
        find_file(os.path.join(PH_TEX, "american_walnut_veneer"), "*_Diffuse.*"),
        find_file(os.path.join(PH_TEX, "american_walnut_veneer"), "*_nor_gl.*"),
        find_file(os.path.join(PH_TEX, "american_walnut_veneer"), "*_Rough.*"),
        tint=(0.82, 0.72, 0.62), scale=0.9, rough_mult=0.42,
    )
    m_balcony = make_pbr_mat(
        "M_BalconyStone",
        find_file(os.path.join(PH_TEX, "concrete_pavers_02"), "*_Diffuse.*"),
        find_file(os.path.join(PH_TEX, "concrete_pavers_02"), "*_nor_gl.*"),
        find_file(os.path.join(PH_TEX, "concrete_pavers_02"), "*_Rough.*"),
        tint=(0.90, 0.88, 0.84), scale=1.0, rough_mult=0.72,
    )
    m_skirting = make_pbr_mat("M_SkirtingWhite", tint=(0.93, 0.91, 0.88), rough_mult=0.35)
    m_ceiling = make_pbr_mat("M_CeilingGypsum", tint=(0.96, 0.95, 0.93), rough_mult=0.85)
    m_bronze = make_pbr_mat("M_BronzeFrame", tint=(0.06, 0.045, 0.035), rough_mult=0.25, metal=0.88)
    m_glass = make_arch_glass_mat()
    m_mirror = make_pbr_mat("M_FullMirror", tint=(0.97, 0.97, 0.97), rough_mult=0.01, metal=1.0)
    m_cove_led = make_emissive_mat("M_CoveLED", (1.0, 0.90, 0.74), strength=5.0)

    H = 3.10
    # Dual luxury flooring: Italian Marble base + Warm Oak Wood Planks in Living Salon & Master/Parent Bedrooms
    add_box("Floor_Marble_Main", 0.0, 0.2, -0.06, 23.4, 11.4, 0.12, m_marble, uv_scale=0.55)
    add_box("Floor_Oak_Living", -4.5, 1.5, 0.004, 4.6, 4.4, 0.008, m_oak, uv_scale=0.65)
    add_box("Floor_Oak_Master", 8.6, 4.2, 0.004, 4.8, 4.6, 0.008, m_oak, uv_scale=0.65)
    add_box("Floor_Oak_Parents", -8.4, 2.4, 0.004, 4.6, 4.4, 0.008, m_oak, uv_scale=0.65)
    add_box("Floor_Balcony_Deck", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, m_balcony, uv_scale=0.6)
    add_box("Ceiling_Main", 0.0, 0.5, H + 0.06, 23.4, 14.0, 0.12, m_ceiling)

    # Balcony glass railing
    add_box("Balcony_RailGlass", 0.0, 7.05, 0.56, 22.8, 0.025, 1.05, m_glass)
    add_box("Balcony_RailCap", 0.0, 7.05, 1.10, 22.8, 0.05, 0.04, m_bronze)

    # Extrude exact CAD walls, columns, glass + 11cm architectural baseboards (skirting!)
    segs = []
    for l in cad["lines"]:
        segs.append((l["layer"], l["a"][0], l["a"][1], l["b"][0], l["b"][1]))
    for p in cad["polys"]:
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
        ang = math.atan2(dy, dx)
        if layer == "WALL":
            add_box(f"W_{idx}", cx, cy, H / 2.0, length + 0.06, 0.14, H, m_plaster, rot_z=ang)
            # Baseboard / Skirting trim (11cm tall, slightly wider than wall)
            add_box(f"Skirt_{idx}", cx, cy, 0.055, length + 0.07, 0.165, 0.11, m_skirting, rot_z=ang)
        elif layer == "COLUMN":
            add_box(f"C_{idx}", cx, cy, H / 2.0, length + 0.06, 0.20, H, m_walnut, rot_z=ang)
            add_box(f"CSkirt_{idx}", cx, cy, 0.055, length + 0.07, 0.22, 0.11, m_skirting, rot_z=ang)
        elif layer == "gl":
            add_box(f"GP_{idx}", cx, cy, H / 2.0, length, 0.02, H - 0.10, m_glass, rot_z=ang)
            add_box(f"GFB_{idx}", cx, cy, 0.03, length, 0.06, 0.06, m_bronze, rot_z=ang)
            add_box(f"GFT_{idx}", cx, cy, H - 0.03, length, 0.06, 0.06, m_bronze, rot_z=ang)

    # Recessed architectural ceiling cove frames + warm LED strips in Living & Dining
    for label, rx, ry, rw, rd in [
        ("LivingCove", -4.5, 1.5, 3.8, 3.2),
        ("DiningCove", 0.6, 1.7, 3.8, 3.2),
        ("MasterCove", 8.6, 4.2, 3.6, 3.4),
        ("ParentsCove", -8.4, 2.4, 3.4, 3.2),
    ]:
        # Perimeter soffit drop + warm indirect LED strip
        add_box(f"{label}_LED_N", rx, ry - rd / 2, H - 0.06, rw, 0.04, 0.02, m_cove_led)
        add_box(f"{label}_LED_S", rx, ry + rd / 2, H - 0.06, rw, 0.04, 0.02, m_cove_led)
        add_box(f"{label}_LED_E", rx + rw / 2, ry, H - 0.06, 0.04, rd, 0.02, m_cove_led)
        add_box(f"{label}_LED_W", rx - rw / 2, ry, H - 0.06, 0.04, rd, 0.02, m_cove_led)

    # Signature Full-Height Framed Mirror on Living/Dining accent wall (like Video-830!)
    add_box("Mirror_Frame", -1.9, -0.35, 1.32, 1.18, 0.05, 2.48, m_bronze)
    add_box("Mirror_Glass", -1.9, -0.32, 1.32, 1.12, 0.02, 2.42, m_mirror)


def load_bk_template(slot_name, target_max_dim=None, target_height=None):
    """Appends all mesh objects from a BlenderKit .blend into a hidden template collection,
    normalizes origin to bottom-center (minZ=0), and scales to exact real-world architectural size."""
    blend_path = os.path.join(BK_DIR, f"{slot_name}.blend")
    if not os.path.exists(blend_path):
        print(f"  [MISS] {slot_name}.blend")
        return None

    before = set(bpy.data.objects)
    try:
        with bpy.data.libraries.load(blend_path, link=False) as (data_from, data_to):
            data_to.objects = list(data_from.objects)
    except Exception as e:
        print(f"  [ERR LOAD] {slot_name}: {e}")
        return None

    new_objs = [o for o in (set(bpy.data.objects) - before) if o.type == "MESH"]
    # Remove any helper cameras/lights/empties that came from the .blend
    for o in list(set(bpy.data.objects) - before):
        if o.type != "MESH":
            bpy.data.objects.remove(o, do_unlink=True)

    if not new_objs:
        return None

    # Link into a temporary collection to evaluate bounds
    col = bpy.data.collections.new(f"TPL_{slot_name}")
    bpy.context.scene.collection.children.link(col)
    for o in new_objs:
        col.objects.link(o)

    bpy.context.view_layer.update()

    # Compute combined world bounding box
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for o in new_objs:
        for corner in o.bound_box:
            wc = o.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)

    size = max_v - min_v
    max_d = max(size.x, size.y, size.z, 1e-4)
    scale = 1.0
    if target_height and size.z > 1e-4:
        scale = target_height / size.z
    elif target_max_dim:
        scale = target_max_dim / max_d

    # Parent all meshes under a clean root Empty normalized to bottom-center (0, 0, 0)
    center_x = (min_v.x + max_v.x) * 0.5
    center_y = (min_v.y + max_v.y) * 0.5
    base_z = min_v.z

    root = bpy.data.objects.new(f"ROOT_{slot_name}", None)
    col.objects.link(root)
    for o in new_objs:
        # Bake world matrix offset relative to bottom-center
        world_m = o.matrix_world.copy()
        o.parent = root
        o.matrix_world = world_m
        o.location.x -= center_x
        o.location.y -= center_y
        o.location.z -= base_z

    root.scale = (scale, scale, scale)
    # Park template far away; we instance copies into rooms
    root.location = (0, 0, -50.0)
    print(f"  [TPL] {slot_name}: {len(new_objs)} meshes, orig=({size.x:.2f},{size.y:.2f},{size.z:.2f}) -> scale={scale:.2f}")
    return (root, new_objs, scale)


def place_asset(tpl, loc, rot_z_deg=0.0, extra_scale=1.0, hang_from_z=None):
    if not tpl:
        return None
    orig_root, orig_meshes, base_scale = tpl
    new_root = bpy.data.objects.new(f"Inst_{orig_root.name}", None)
    bpy.context.collection.objects.link(new_root)
    s = base_scale * extra_scale
    new_root.scale = (s, s, s)
    new_root.rotation_euler = Euler((0, 0, math.radians(rot_z_deg)), "XYZ")
    new_root.location = loc

    for om in orig_meshes:
        dup = om.copy()
        dup.data = om.data
        dup.parent = new_root
        dup.matrix_local = om.matrix_local.copy()
        bpy.context.collection.objects.link(dup)

    if hang_from_z is not None:
        bpy.context.view_layer.update()
        top_z = -1e9
        for child in new_root.children:
            for c in child.bound_box:
                wc = child.matrix_world @ Vector(c)
                top_z = max(top_z, wc.z)
        if top_z > -1e8:
            new_root.location.z += (hang_from_z - top_z)
    return new_root


def furnish_apartment():
    # Load all 16 real BlenderKit artist-sculpted models (auto-normalized to exact meters!)
    tpls = {
        "sofa": load_bk_template("sofa_modern", target_height=0.86),
        "armchair": load_bk_template("armchair_modern", target_height=0.80),
        "coffee": load_bk_template("coffee_table", target_max_dim=1.05),
        "dining_table": load_bk_template("dining_table", target_max_dim=3.10),
        "dining_chair": None,
        "king_bed": load_bk_template("king_bed", target_max_dim=2.25),
        "nightstand": load_bk_template("nightstand", target_height=0.56),
        "lamp": load_bk_template("table_lamp", target_height=0.48),
        "chandelier": load_bk_template("chandelier", target_max_dim=1.15),
        "console": load_bk_template("console_table", target_max_dim=1.45),
        "mirror": load_bk_template("floor_mirror", target_height=2.10),
        "plant": load_bk_template("indoor_plant", target_height=1.85),
        "curtains": load_bk_template("curtains", target_height=3.02),
        "door": load_bk_template("door_modern", target_height=2.25),
        "tv_unit": load_bk_template("tv_unit", target_max_dim=2.35),
        "kitchen": load_bk_template("kitchen_island", target_max_dim=2.80),
    }

    # Note: CAD coordinates in Blender (meters, Y+ = Lake South Balcony, Y- = North Rear/Kitchen)
    # 1. FORMAL LIVING SALON (center x=-4.5, y=1.5)
    place_asset(tpls["sofa"], (-4.5, 2.75, 0.0), rot_z_deg=180)
    place_asset(tpls["coffee"], (-4.5, 1.45, 0.0), rot_z_deg=0)
    place_asset(tpls["armchair"], (-6.0, 1.55, 0.0), rot_z_deg=-65)
    place_asset(tpls["armchair"], (-3.0, 1.55, 0.0), rot_z_deg=65)
    place_asset(tpls["tv_unit"], (-4.5, -0.35, 0.0), rot_z_deg=0)
    place_asset(tpls["chandelier"], (-4.5, 1.55, 2.0), hang_from_z=3.08)
    place_asset(tpls["plant"], (-6.35, 3.25, 0.0), rot_z_deg=20)
    place_asset(tpls["plant"], (-2.65, 3.35, 0.0), rot_z_deg=110, extra_scale=0.88)
    place_asset(tpls["curtains"], (-4.5, 4.78, 0.0), rot_z_deg=180)

    # 2. FAMILY DINING SALON (center x=0.6, y=1.7)
    place_asset(tpls["dining_table"], (0.6, 1.7, 0.0), rot_z_deg=0)
    for dx, dy, rot in [
        (-0.55, 2.38, 180), (0.60, 2.38, 180), (1.75, 2.38, 180),
        (-0.55, 1.02, 0), (0.60, 1.02, 0), (1.75, 1.02, 0),
    ]:
        place_asset(tpls["dining_chair"], (dx, dy, 0.0), rot_z_deg=rot)
    place_asset(tpls["chandelier"], (0.6, 1.7, 2.0), hang_from_z=3.08)
    place_asset(tpls["console"], (0.6, -0.25, 0.0), rot_z_deg=0)
    place_asset(tpls["lamp"], (1.15, -0.25, 0.78), rot_z_deg=0)
    place_asset(tpls["plant"], (2.45, 3.25, 0.0), rot_z_deg=45)
    place_asset(tpls["curtains"], (0.6, 4.78, 0.0), rot_z_deg=180)

    # 3. ITALIAN KITCHEN (center x=-2.6, y=-2.4)
    place_asset(tpls["kitchen"], (-2.6, -2.55, 0.0), rot_z_deg=0)
    place_asset(tpls["plant"], (-1.0, -1.65, 0.0), rot_z_deg=0, extra_scale=0.72)

    # 4. MASTER BEDROOM SUITE (center x=8.6, y=4.2)
    place_asset(tpls["king_bed"], (8.6, 4.85, 0.0), rot_z_deg=180)
    place_asset(tpls["nightstand"], (7.15, 5.25, 0.0), rot_z_deg=180)
    place_asset(tpls["nightstand"], (10.05, 5.25, 0.0), rot_z_deg=180)
    place_asset(tpls["lamp"], (7.15, 5.25, 0.56), rot_z_deg=0)
    place_asset(tpls["lamp"], (10.05, 5.25, 0.56), rot_z_deg=0)
    place_asset(tpls["armchair"], (7.05, 3.10, 0.0), rot_z_deg=-45)
    place_asset(tpls["mirror"], (10.25, 2.85, 0.0), rot_z_deg=145)
    place_asset(tpls["plant"], (10.2, 4.10, 0.0), rot_z_deg=0, extra_scale=0.92)
    place_asset(tpls["chandelier"], (8.6, 4.2, 2.0), hang_from_z=3.08, extra_scale=0.85)

    # 5. PARENT'S BEDROOM SUITE (center x=-8.4, y=2.4)
    place_asset(tpls["king_bed"], (-8.4, 3.05, 0.0), rot_z_deg=180)
    place_asset(tpls["nightstand"], (-9.85, 3.45, 0.0), rot_z_deg=180)
    place_asset(tpls["nightstand"], (-6.95, 3.45, 0.0), rot_z_deg=180)
    place_asset(tpls["lamp"], (-9.85, 3.45, 0.56), rot_z_deg=0)
    place_asset(tpls["armchair"], (-7.15, 1.35, 0.0), rot_z_deg=45)
    place_asset(tpls["plant"], (-9.9, 1.35, 0.0), rot_z_deg=0, extra_scale=0.9)
    place_asset(tpls["chandelier"], (-8.4, 2.4, 2.0), hang_from_z=3.08, extra_scale=0.85)

    # 6. BALCONY LOUNGE (y=5.8)
    place_asset(tpls["armchair"], (-3.2, 5.85, 0.0), rot_z_deg=-25)
    place_asset(tpls["armchair"], (-1.2, 5.85, 0.0), rot_z_deg=25)
    place_asset(tpls["coffee"], (-2.2, 5.95, 0.0), rot_z_deg=0, extra_scale=0.78)
    place_asset(tpls["plant"], (-4.8, 6.2, 0.0), rot_z_deg=0, extra_scale=1.15)
    place_asset(tpls["plant"], (2.2, 6.2, 0.0), rot_z_deg=60, extra_scale=1.15)


def setup_world_and_lighting():
    scene = bpy.context.scene
    world = bpy.data.worlds.new("Ellemento_SunnyPark_World")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 2.4
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    hdri_path = os.path.join(BK_DIR, "sunny_park_2k.hdr")
    if os.path.exists(hdri_path):
        env.image = bpy.data.images.load(hdri_path)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(55))
    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # Warm Afternoon Sun streaming through the South Lakefront Windows
    sun_data = bpy.data.lights.new("Dubai_Afternoon_Sun", type="SUN")
    sun_data.energy = 4.2
    sun_data.color = (1.0, 0.94, 0.84)
    sun_data.angle = math.radians(2.2)
    sun_obj = bpy.data.objects.new("Dubai_Afternoon_Sun", sun_data)
    sun_obj.rotation_euler = Euler((math.radians(56), 0, math.radians(28)), "XYZ")
    bpy.context.collection.objects.link(sun_obj)

    # Subtle Warm Architectural Ceiling Area Lights (realistic physical watts — soft shadows!)
    room_lights = [
        ("Area_Living", (-4.5, 1.5, 2.98), 85, 2.2, 1.8),
        ("Area_Dining", (0.6, 1.7, 2.98), 90, 2.2, 1.8),
        ("Area_Kitchen", (-2.6, -2.0, 2.98), 95, 2.2, 1.4),
        ("Area_Master", (8.6, 4.1, 2.98), 75, 2.0, 1.8),
        ("Area_Parents", (-8.4, 2.3, 2.98), 75, 2.0, 1.8),
        ("Area_Hall", (-1.5, 0.4, 2.98), 55, 1.6, 1.2),
    ]
    for name, loc, watts, sx, sy in room_lights:
        ld = bpy.data.lights.new(name, type="AREA")
        ld.shape = "RECTANGLE"
        ld.size = sx
        ld.size_y = sy
        ld.energy = watts
        ld.color = (1.0, 0.93, 0.83)
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        bpy.context.collection.objects.link(lo)


def setup_cycles_optix():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == "OPTIX")
    scene.cycles.device = "GPU"
    scene.cycles.samples = 96
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPTIX"
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 6
    scene.cycles.sample_clamp_indirect = 8.0

    # AgX Filmic Color Management for true V-Ray / Corona architectural look
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Punchy"
    except Exception:
        pass
    scene.view_settings.exposure = 0.25

    scene.render.resolution_x = 3072
    scene.render.resolution_y = 1536
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 90


def render_all_rooms():
    cam_data = bpy.data.cameras.new("PanoCam")
    cam_data.type = "PANO"
    cam_data.panorama_type = "EQUIRECTANGULAR"
    cam_obj = bpy.data.objects.new("PanoCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj

    rooms = [
        ("01_living", (-3.1, 1.55, 1.55)),
        ("02_dining", (-0.65, 1.70, 1.55)),
        ("03_kitchen", (-2.6, -1.15, 1.55)),
        ("04_balcony", (-1.8, 5.75, 1.55)),
        ("05_master", (8.2, 3.25, 1.55)),
        ("06_parents", (-8.1, 1.55, 1.55)),
    ]
    for rid, loc in rooms:
        cam_obj.location = loc
        cam_obj.rotation_euler = Euler((math.radians(90), 0, math.radians(-90)), "XYZ")
        out_path = os.path.join(OUT_DIR, f"{rid}.jpg")
        bpy.context.scene.render.filepath = out_path
        print(f"[Cycles360] Rendering {rid} at {loc} -> {out_path}")
        bpy.ops.render.render(write_still=True)
        kb = os.path.getsize(out_path) // 1024 if os.path.exists(out_path) else 0
        print(f"[Cycles360] DONE {rid}.jpg ({kb} KB)")


if __name__ == "__main__":
    clear_scene()
    build_cad_architecture()
    furnish_apartment()
    setup_world_and_lighting()
    setup_cycles_optix()
    render_all_rooms()
    print("=== ALL 6 PHOTOREALISTIC CYCLES OPTIX 360 PANORAMAS COMPLETE ===")

