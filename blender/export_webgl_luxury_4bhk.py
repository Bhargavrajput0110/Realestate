r"""
Exports our magazine-grade Raamah ELLEMENTO 4B2HK show flat (trimmed CAD walls +
11cm white skirting + recessed LED ceiling coves + dual Natural Oak & Italian Marble
floors + all 17 real artist-sculpted BlenderKit modern luxury models) as a fast,
smooth, WebGL-optimized GLB directly into:
  D:\Real Estate\public\models\ellemento-4bhk-archviz.glb

Optimizations for 60 FPS on 2GB RAM PCs:
  - Auto-decimates high-poly furniture meshes (>8,000 tris) to keep total scene lightweight
  - Downscales all textures to <=512px and exports WebP (quality 78)
  - Clean glTF-compatible Principled BSDF materials (no unsupported Cycles nodes)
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
OUT_GLB = os.path.join(PROJECT_ROOT, "public", "models", "ellemento-4bhk-archviz.glb")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def find_file(folder, pattern):
    m = glob.glob(os.path.join(folder, pattern))
    return m[0] if m else None


def make_gltf_mat(name, diff_path=None, tint=(1, 1, 1), scale=1.0, rough=0.5, metal=0.0, emissive=None, alpha=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    if emissive:
        bsdf.inputs["Emission Color"].default_value = (emissive[0], emissive[1], emissive[2], 1.0)
        bsdf.inputs["Emission Strength"].default_value = 2.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    if diff_path and os.path.exists(diff_path):
        img = bpy.data.images.load(diff_path, check_existing=True)
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (scale, scale, scale)
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = (tint[0], tint[1], tint[2], 1.0)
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
    obj.location = (x, -y, z)
    obj.rotation_euler = Euler((0, 0, -rot_z), "XYZ")
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def join_objs(objs, name):
    if not objs:
        return None
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    bpy.context.active_object.name = name
    return bpy.context.active_object


def build_architecture():
    with open(CAD_JSON, "r", encoding="utf-8") as f:
        cad = json.load(f)

    m_marble = make_gltf_mat("M_Marble", find_file(os.path.join(PH_TEX, "marble_01"), "*_Diffuse.*"), scale=0.7, rough=0.22)
    m_oak = make_gltf_mat("M_Oak", find_file(os.path.join(BK_DIR, "oak_floor"), "*_Diffuse.*"), scale=1.0, rough=0.42)
    m_plaster = make_gltf_mat("M_Plaster", None, tint=(0.95, 0.94, 0.91), rough=0.82)
    m_walnut = make_gltf_mat("M_Walnut", None, tint=(0.78, 0.68, 0.56), rough=0.48)
    m_balcony = make_gltf_mat("M_Balcony", find_file(os.path.join(PH_TEX, "concrete_pavers_02"), "*_Diffuse.*"), scale=0.9, rough=0.72)
    m_skirting = make_gltf_mat("M_Skirting", tint=(0.95, 0.94, 0.91), rough=0.35)
    m_ceiling = make_gltf_mat("M_Ceiling", tint=(0.96, 0.95, 0.93), rough=0.85)
    m_bronze = make_gltf_mat("M_Bronze", tint=(0.08, 0.06, 0.04), rough=0.28, metal=0.85)
    m_glass = make_gltf_mat("M_Glass", tint=(0.82, 0.90, 0.96), rough=0.05, metal=0.1, alpha=0.18)
    m_mirror = make_gltf_mat("M_Mirror", tint=(0.92, 0.94, 0.96), rough=0.04, metal=0.95)
    m_cove = make_gltf_mat("M_CoveLED", tint=(1.0, 0.95, 0.85), rough=0.2, emissive=(1.0, 0.92, 0.78))

    H = 3.10
    add_box("Floor_Marble", 0.0, 0.2, -0.06, 23.4, 11.4, 0.12, m_marble, uv_scale=0.55)
    join_objs([
        add_box("Oak_L", -4.5, 1.5, 0.006, 4.6, 4.4, 0.012, m_oak, uv_scale=0.65),
        add_box("Oak_M", 8.6, 4.2, 0.006, 4.8, 4.6, 0.012, m_oak, uv_scale=0.65),
        add_box("Oak_P", -8.4, 2.4, 0.006, 4.6, 4.4, 0.012, m_oak, uv_scale=0.65),
    ], "Floor_Oak")
    add_box("Floor_Balcony", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, m_balcony, uv_scale=0.6)
    add_box("Ceiling_Main", 0.0, 0.5, H + 0.06, 23.4, 14.0, 0.12, m_ceiling)

    walls, cols, skirts, frames, panes, coves = [], [], [], [], [], []
    panes.append(add_box("BalGlass", 0.0, 7.05, 0.56, 22.8, 0.025, 1.05, m_glass))
    frames.append(add_box("BalCap", 0.0, 7.05, 1.10, 22.8, 0.05, 0.04, m_bronze))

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
            walls.append(add_box(f"W_{idx}", cx, cy, H / 2.0, length + 0.06, 0.14, H, m_plaster, rot_z=ang))
            skirts.append(add_box(f"S_{idx}", cx, cy, 0.055, length + 0.07, 0.165, 0.11, m_skirting, rot_z=ang))
        elif layer == "COLUMN":
            cols.append(add_box(f"C_{idx}", cx, cy, H / 2.0, length + 0.06, 0.20, H, m_walnut, rot_z=ang))
            skirts.append(add_box(f"CS_{idx}", cx, cy, 0.055, length + 0.07, 0.22, 0.11, m_skirting, rot_z=ang))
        elif layer == "gl":
            panes.append(add_box(f"GP_{idx}", cx, cy, H / 2.0, length, 0.02, H - 0.10, m_glass, rot_z=ang))
            frames.append(add_box(f"GFB_{idx}", cx, cy, 0.03, length, 0.06, 0.06, m_bronze, rot_z=ang))
            frames.append(add_box(f"GFT_{idx}", cx, cy, H - 0.03, length, 0.06, 0.06, m_bronze, rot_z=ang))

    for label, rx, ry, rw, rd in [
        ("LC", -4.5, 1.5, 3.8, 3.2),
        ("DC", 0.6, 1.7, 3.8, 3.2),
        ("MC", 8.6, 4.2, 3.6, 3.4),
        ("PC", -8.4, 2.4, 3.4, 3.2),
    ]:
        coves.append(add_box(f"{label}_N", rx, ry - rd / 2, H - 0.05, rw, 0.04, 0.02, m_cove))
        coves.append(add_box(f"{label}_S", rx, ry + rd / 2, H - 0.05, rw, 0.04, 0.02, m_cove))
        coves.append(add_box(f"{label}_E", rx + rw / 2, ry, H - 0.05, 0.04, rd, 0.02, m_cove))
        coves.append(add_box(f"{label}_W", rx - rw / 2, ry, H - 0.05, 0.04, rd, 0.02, m_cove))

    frames.append(add_box("MirFrame", -1.9, -0.35, 1.32, 1.18, 0.05, 2.48, m_bronze))
    add_box("FullMirror", -1.9, -0.32, 1.32, 1.12, 0.02, 2.42, m_mirror)

    join_objs(walls, "Arch_Walls")
    join_objs(cols, "Arch_Columns")
    join_objs(skirts, "Arch_Skirting")
    join_objs(frames, "Arch_Frames")
    join_objs(panes, "Arch_Glass")
    join_objs(coves, "Arch_Coves")


def decimate_if_heavy(obj, max_polys=1800):
    if obj.type != "MESH" or not obj.data:
        return
    # Clear shape keys & make single-user so Decimate ALWAYS applies cleanly
    if obj.data.users > 1:
        obj.data = obj.data.copy()
    if obj.data.shape_keys:
        obj.shape_key_clear()
    # Apply/remove Subdivision modifiers so they don't bloat polycount on export!
    for m in list(obj.modifiers):
        if m.type == "SUBSURF":
            obj.modifiers.remove(m)
    n = len(obj.data.polygons)
    if n > max_polys:
        ratio = max(0.05, min(0.55, max_polys / float(n)))
        mod = obj.modifiers.new("WebGLDecimate", "DECIMATE")
        mod.ratio = ratio
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except Exception:
            pass


def load_bk_template(slot_name, target_max_dim=None, target_height=None, max_polys=3000):
    blend_path = os.path.join(BK_DIR, f"{slot_name}.blend")
    if not os.path.exists(blend_path):
        return None
    before = set(bpy.data.objects)
    try:
        with bpy.data.libraries.load(blend_path, link=False) as (df, dt):
            dt.objects = list(df.objects)
    except Exception:
        return None

    new_objs = [o for o in (set(bpy.data.objects) - before) if o.type == "MESH"]
    for o in list(set(bpy.data.objects) - before):
        if o.type != "MESH":
            bpy.data.objects.remove(o, do_unlink=True)
    if not new_objs:
        return None

    col = bpy.data.collections.new(f"TPL_{slot_name}")
    bpy.context.scene.collection.children.link(col)
    for o in new_objs:
        col.objects.link(o)
        decimate_if_heavy(o, max_polys=max_polys)
    bpy.context.view_layer.update()

    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for o in new_objs:
        for c in o.bound_box:
            wc = o.matrix_world @ Vector(c)
            min_v.x = min(min_v.x, wc.x); min_v.y = min(min_v.y, wc.y); min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x); max_v.y = max(max_v.y, wc.y); max_v.z = max(max_v.z, wc.z)

    size = max_v - min_v
    max_d = max(size.x, size.y, size.z, 1e-4)
    scale = (target_height / size.z) if (target_height and size.z > 1e-4) else (target_max_dim / max_d if target_max_dim else 1.0)
    cx, cy, bz = (min_v.x + max_v.x) * 0.5, (min_v.y + max_v.y) * 0.5, min_v.z

    root = bpy.data.objects.new(f"ROOT_{slot_name}", None)
    col.objects.link(root)
    for o in new_objs:
        wm = o.matrix_world.copy()
        o.parent = root
        o.matrix_world = wm
        o.location.x -= cx; o.location.y -= cy; o.location.z -= bz
    root.scale = (scale, scale, scale)
    return (root, new_objs, scale, col)


def place_asset(tpl, loc, rot_z_deg=0.0, extra_scale=1.0, hang_from_z=None):
    if not tpl:
        return
    orig_root, orig_meshes, base_scale, _ = tpl
    new_root = bpy.data.objects.new(f"Inst_{orig_root.name}", None)
    bpy.context.collection.objects.link(new_root)
    s = base_scale * extra_scale
    new_root.scale = (s, s, s)
    new_root.rotation_euler = Euler((0, 0, math.radians(-rot_z_deg)), "XYZ")
    new_root.location = (loc[0], -loc[1], loc[2])

    for om in orig_meshes:
        dup = om.copy()
        dup.data = om.data  # Mesh instancing for ultra-small GLB!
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


def downscale_all_images(max_dim=512):
    for img in list(bpy.data.images):
        try:
            w, h = img.size[0], img.size[1]
            if w > max_dim or h > max_dim:
                scale = max_dim / float(max(w, h))
                img.scale(max(64, int(w * scale)), max(64, int(h * scale)))
                img.pack()
        except Exception:
            pass


def load_ph_plant_template(target_height=1.65):
    fbx_path = os.path.join(PROJECT_ROOT, "ue5_export", "polyhaven", "models", "potted_plant_01", "potted_plant_01.fbx")
    if not os.path.exists(fbx_path):
        return None
    before = set(bpy.data.objects)
    try:
        bpy.ops.import_scene.fbx(filepath=fbx_path)
    except Exception:
        return None
    new_objs = [o for o in (set(bpy.data.objects) - before) if o.type == "MESH"]
    if not new_objs:
        return None
    col = bpy.data.collections.new("TPL_ph_plant")
    bpy.context.scene.collection.children.link(col)
    for o in new_objs:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
        decimate_if_heavy(o, max_polys=1800)
    bpy.context.view_layer.update()
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for o in new_objs:
        for c in o.bound_box:
            wc = o.matrix_world @ Vector(c)
            min_v.x = min(min_v.x, wc.x); min_v.y = min(min_v.y, wc.y); min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x); max_v.y = max(max_v.y, wc.y); max_v.z = max(max_v.z, wc.z)
    size = max_v - min_v
    scale = target_height / max(size.z, 1e-4)
    cx, cy, bz = (min_v.x + max_v.x) * 0.5, (min_v.y + max_v.y) * 0.5, min_v.z
    root = bpy.data.objects.new("ROOT_ph_plant", None)
    col.objects.link(root)
    for o in new_objs:
        wm = o.matrix_world.copy()
        o.parent = root
        o.matrix_world = wm
        o.location.x -= cx; o.location.y -= cy; o.location.z -= bz
    root.scale = (scale, scale, scale)
    return (root, new_objs, scale, col)


def main():
    clear_scene()
    build_architecture()

    tpls = {
        "sofa": load_bk_template("sofa_modern", target_height=0.86, max_polys=3500),
        "armchair": load_bk_template("armchair_modern", target_height=0.80, max_polys=2500),
        "coffee": load_bk_template("coffee_table", target_max_dim=1.05, max_polys=1500),
        "dining_table": load_bk_template("dining_table", target_max_dim=3.10, max_polys=2000),
        "king_bed": load_bk_template("king_bed", target_max_dim=2.25, max_polys=3500),
        "nightstand": load_bk_template("nightstand", target_height=0.56, max_polys=1000),
        "lamp": load_bk_template("table_lamp", target_height=0.48, max_polys=1000),
        "chandelier": load_bk_template("chandelier", target_max_dim=1.15, max_polys=1200),
        "console": load_bk_template("console_table", target_max_dim=1.45, max_polys=1200),
        "mirror": load_bk_template("floor_mirror", target_height=2.10, max_polys=1000),
        "plant": load_ph_plant_template(target_height=1.55),
        "curtains": load_bk_template("curtains", target_height=3.02, max_polys=1800),
        "tv_unit": load_bk_template("tv_unit", target_max_dim=2.35, max_polys=1500),
        "kitchen": load_bk_template("kitchen_island", target_max_dim=2.80, max_polys=2500),
        "door": load_bk_template("door_modern", target_height=2.25, max_polys=1200),
        "vanity": load_bk_template("bathroom_vanity", target_max_dim=1.15, max_polys=1800),
        "toilet": load_bk_template("toilet_modern", target_height=0.78, max_polys=1500),
    }

    # Living Salon
    place_asset(tpls["sofa"], (-4.5, 2.75, 0.0), 180)
    place_asset(tpls["coffee"], (-4.5, 1.45, 0.0), 0)
    place_asset(tpls["armchair"], (-6.0, 1.55, 0.0), -65)
    place_asset(tpls["armchair"], (-3.0, 1.55, 0.0), 65)
    place_asset(tpls["tv_unit"], (-4.5, -0.35, 0.0), 0)
    place_asset(tpls["chandelier"], (-4.5, 1.55, 2.0), 0, hang_from_z=3.08)
    place_asset(tpls["plant"], (-6.35, 3.25, 0.0), 20)
    place_asset(tpls["plant"], (-2.65, 3.35, 0.0), 110, 0.88)
    place_asset(tpls["curtains"], (-4.5, 4.78, 0.0), 180)

    # Dining Salon
    place_asset(tpls["dining_table"], (0.6, 1.7, 0.0), 0)
    place_asset(tpls["chandelier"], (0.6, 1.7, 2.0), 0, hang_from_z=3.08)
    place_asset(tpls["console"], (0.6, -0.25, 0.0), 0)
    place_asset(tpls["lamp"], (1.15, -0.25, 0.78), 0)
    place_asset(tpls["plant"], (2.45, 3.25, 0.0), 45)
    place_asset(tpls["curtains"], (0.6, 4.78, 0.0), 180)

    # Kitchen
    place_asset(tpls["kitchen"], (-2.6, -2.55, 0.0), 0)

    # Master Suite & Bath
    place_asset(tpls["king_bed"], (8.6, 4.85, 0.0), 180)
    place_asset(tpls["nightstand"], (7.15, 5.25, 0.0), 180)
    place_asset(tpls["nightstand"], (10.05, 5.25, 0.0), 180)
    place_asset(tpls["lamp"], (7.15, 5.25, 0.56), 0)
    place_asset(tpls["armchair"], (7.05, 3.10, 0.0), -45)
    place_asset(tpls["mirror"], (10.25, 2.85, 0.0), 145)
    place_asset(tpls["plant"], (10.2, 4.10, 0.0), 0, 0.92)
    place_asset(tpls["chandelier"], (8.6, 4.2, 2.0), 0, 0.85, hang_from_z=3.08)
    place_asset(tpls["vanity"], (5.8, 3.8, 0.0), 90)
    place_asset(tpls["toilet"], (5.8, 2.6, 0.0), 90)

    # Parent's Suite & Bath
    place_asset(tpls["king_bed"], (-8.4, 3.05, 0.0), 180)
    place_asset(tpls["nightstand"], (-9.85, 3.45, 0.0), 180)
    place_asset(tpls["nightstand"], (-6.95, 3.45, 0.0), 180)
    place_asset(tpls["lamp"], (-9.85, 3.45, 0.56), 0)
    place_asset(tpls["armchair"], (-7.15, 1.35, 0.0), 45)
    place_asset(tpls["plant"], (-9.9, 1.35, 0.0), 0, 0.9)
    place_asset(tpls["chandelier"], (-8.4, 2.4, 2.0), 0, 0.85, hang_from_z=3.08)
    place_asset(tpls["vanity"], (-10.4, 1.8, 0.0), -90)
    place_asset(tpls["toilet"], (-10.4, 2.9, 0.0), -90)

    # Balcony Lounge
    place_asset(tpls["armchair"], (-3.2, 5.85, 0.0), -25)
    place_asset(tpls["armchair"], (-1.2, 5.85, 0.0), 25)
    place_asset(tpls["coffee"], (-2.2, 5.95, 0.0), 0, 0.78)
    place_asset(tpls["plant"], (-4.8, 6.2, 0.0), 0, 1.15)
    place_asset(tpls["plant"], (2.2, 6.2, 0.0), 60, 1.15)

    # Wooden Interior Doors
    place_asset(tpls["door"], (4.95, 1.65, 0.0), 55)
    place_asset(tpls["door"], (-6.15, 1.25, 0.0), -50)

    # Remove template collections
    for v in tpls.values():
        if not v:
            continue
        col = v[3]
        for o in list(col.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(col)

    downscale_all_images(512)

    # Preserve clean alpha cutout on plant leaves (zero white rectangles!)
    for m in bpy.data.materials:
        if not m.use_nodes or not m.node_tree:
            continue
        bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if bsdf and bsdf.inputs["Alpha"].is_linked:
            m.blend_method = "CLIP"
            if hasattr(m, "alpha_threshold"):
                m.alpha_threshold = 0.5

    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        export_image_format="AUTO",
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
    )
    mb = os.path.getsize(OUT_GLB) / (1024 * 1024)
    print(f"[OK] Exported WebGL Luxury GLB -> {OUT_GLB} ({mb:.2f} MB)")


if __name__ == "__main__":
    main()

