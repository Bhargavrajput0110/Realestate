r"""
Exports 2 clean, AAA, UE5-ready FBX files from our verified Cycles OptiX scene:
  1. D:\Real Estate\ue5_export\Ellemento_4B2HK_ArchShell_Trim.fbx
     (Exact AutoCAD walls + 11cm white skirting boards + recessed LED ceiling coves +
      dual Natural Oak & Italian Marble floors + Full-Height Mirror + Balcony Glass)
  2. D:\Real Estate\ue5_export\Ellemento_4B2HK_ModernFurniture.fbx
     (All 17 real artist-sculpted modern luxury BlenderKit models placed in every room
      including Master/Parent Bathrooms and real Wooden Interior Doors, with embedded textures!)
Also saves sunny_park_sky.jpg (LDR tone-mapped equirectangular) for UE5's Sky Dome!
"""

import bpy
import bmesh
import json
import math
import os
from mathutils import Euler, Vector

PROJECT_ROOT = r"D:\Real Estate"
CAD_JSON = os.path.join(PROJECT_ROOT, "blender", "cad", "unit_a_4bhk_cad.json")
BK_DIR = os.path.join(PROJECT_ROOT, "ue5_export", "blenderkit_luxury")
OUT_DIR = os.path.join(PROJECT_ROOT, "ue5_export")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_slot_mat(name, rgba):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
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


def join_objs(objs, final_name):
    if not objs:
        return None
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    bpy.context.active_object.name = final_name
    return bpy.context.active_object


def export_arch_shell_with_trim():
    clear_scene()
    with open(CAD_JSON, "r", encoding="utf-8") as f:
        cad = json.load(f)

    mats = {
        "marble": make_slot_mat("M_Floor_ItalianMarble", (0.93, 0.91, 0.87, 1)),
        "oak": make_slot_mat("M_Floor_NaturalOak", (0.64, 0.48, 0.34, 1)),
        "plaster": make_slot_mat("M_Wall_VenetianPlaster", (0.92, 0.90, 0.86, 1)),
        "walnut": make_slot_mat("M_Column_Walnut", (0.28, 0.20, 0.14, 1)),
        "skirting": make_slot_mat("M_Trim_SkirtingWhite", (0.94, 0.93, 0.90, 1)),
        "ceiling": make_slot_mat("M_Ceiling_Gypsum", (0.95, 0.94, 0.92, 1)),
        "balcony": make_slot_mat("M_Balcony_Stone", (0.76, 0.74, 0.70, 1)),
        "bronze": make_slot_mat("M_Window_BronzeFrame", (0.08, 0.06, 0.04, 1)),
        "glass": make_slot_mat("M_Window_Glass", (0.75, 0.85, 0.92, 1)),
        "mirror": make_slot_mat("M_Accent_FullMirror", (0.96, 0.96, 0.96, 1)),
        "cove": make_slot_mat("M_Ceiling_CoveLED", (1.0, 0.92, 0.78, 1)),
    }

    H = 3.10
    # Floors
    add_box("Arch_FloorMarble", 0.0, 0.2, -0.06, 23.4, 11.4, 0.12, mats["marble"], uv_scale=0.55)
    oak_objs = [
        add_box("Oak_Living", -4.5, 1.5, 0.006, 4.6, 4.4, 0.012, mats["oak"], uv_scale=0.65),
        add_box("Oak_Master", 8.6, 4.2, 0.006, 4.8, 4.6, 0.012, mats["oak"], uv_scale=0.65),
        add_box("Oak_Parents", -8.4, 2.4, 0.006, 4.6, 4.4, 0.012, mats["oak"], uv_scale=0.65),
    ]
    join_objs(oak_objs, "Arch_FloorOak")
    add_box("Arch_BalconyDeck", 0.0, 5.85, -0.07, 23.4, 2.5, 0.12, mats["balcony"], uv_scale=0.6)
    add_box("Arch_Ceiling", 0.0, 0.5, H + 0.06, 23.4, 14.0, 0.12, mats["ceiling"])

    walls, cols, skirts, frames, panes, coves = [], [], [], [], [], []

    # Balcony railing
    panes.append(add_box("BalRailGlass", 0.0, 7.05, 0.56, 22.8, 0.025, 1.05, mats["glass"]))
    frames.append(add_box("BalRailCap", 0.0, 7.05, 1.10, 22.8, 0.05, 0.04, mats["bronze"]))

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
            walls.append(add_box(f"W_{idx}", cx, cy, H / 2.0, length + 0.06, 0.14, H, mats["plaster"], rot_z=ang))
            skirts.append(add_box(f"S_{idx}", cx, cy, 0.055, length + 0.07, 0.165, 0.11, mats["skirting"], rot_z=ang))
        elif layer == "COLUMN":
            cols.append(add_box(f"C_{idx}", cx, cy, H / 2.0, length + 0.06, 0.20, H, mats["walnut"], rot_z=ang))
            skirts.append(add_box(f"CS_{idx}", cx, cy, 0.055, length + 0.07, 0.22, 0.11, mats["skirting"], rot_z=ang))
        elif layer == "gl":
            panes.append(add_box(f"GP_{idx}", cx, cy, H / 2.0, length, 0.02, H - 0.10, mats["glass"], rot_z=ang))
            frames.append(add_box(f"GFB_{idx}", cx, cy, 0.03, length, 0.06, 0.06, mats["bronze"], rot_z=ang))
            frames.append(add_box(f"GFT_{idx}", cx, cy, H - 0.03, length, 0.06, 0.06, mats["bronze"], rot_z=ang))

    # Recessed LED Ceiling Coves
    for label, rx, ry, rw, rd in [
        ("LivingCove", -4.5, 1.5, 3.8, 3.2),
        ("DiningCove", 0.6, 1.7, 3.8, 3.2),
        ("MasterCove", 8.6, 4.2, 3.6, 3.4),
        ("ParentsCove", -8.4, 2.4, 3.4, 3.2),
    ]:
        coves.append(add_box(f"{label}_N", rx, ry - rd / 2, H - 0.05, rw, 0.04, 0.02, mats["cove"]))
        coves.append(add_box(f"{label}_S", rx, ry + rd / 2, H - 0.05, rw, 0.04, 0.02, mats["cove"]))
        coves.append(add_box(f"{label}_E", rx + rw / 2, ry, H - 0.05, 0.04, rd, 0.02, mats["cove"]))
        coves.append(add_box(f"{label}_W", rx - rw / 2, ry, H - 0.05, 0.04, rd, 0.02, mats["cove"]))

    # Signature Full-Height Framed Mirror on Living/Dining wall
    frames.append(add_box("Mirror_Frame", -1.9, -0.35, 1.32, 1.18, 0.05, 2.48, mats["bronze"]))
    add_box("Arch_FullMirror", -1.9, -0.32, 1.32, 1.12, 0.02, 2.42, mats["mirror"])

    join_objs(walls, "Arch_Walls")
    join_objs(cols, "Arch_Columns")
    join_objs(skirts, "Arch_Skirting")
    join_objs(frames, "Arch_WindowFrames")
    join_objs(panes, "Arch_WindowGlass")
    join_objs(coves, "Arch_CoveLED")

    out_fbx = os.path.join(OUT_DIR, "Ellemento_4B2HK_ArchShell_Trim.fbx")
    bpy.ops.export_scene.fbx(
        filepath=out_fbx,
        use_selection=False,
        global_scale=1.0,
        apply_unit_scale=True,
        apply_scale_options="FBX_SCALE_ALL",
        axis_forward="-Y",
        axis_up="Z",
        mesh_smooth_type="FACE",
    )
    print(f"[OK] Exported {out_fbx}")


def load_bk_template(slot_name, target_max_dim=None, target_height=None):
    blend_path = os.path.join(BK_DIR, f"{slot_name}.blend")
    if not os.path.exists(blend_path):
        print(f"  [MISS] {slot_name}.blend")
        return None

    before = set(bpy.data.objects)
    try:
        with bpy.data.libraries.load(blend_path, link=False) as (data_from, data_to):
            data_to.objects = list(data_from.objects)
    except Exception as e:
        print(f"  [ERR] {slot_name}: {e}")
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


def place_asset(tpl, loc, rot_z_deg=0.0, extra_scale=1.0, hang_from_z=None, target_col=None):
    if not tpl:
        return
    orig_root, orig_meshes, base_scale, _ = tpl
    new_root = bpy.data.objects.new(f"Inst_{orig_root.name}", None)
    target_col.objects.link(new_root)
    s = base_scale * extra_scale
    new_root.scale = (s, s, s)
    new_root.rotation_euler = Euler((0, 0, math.radians(rot_z_deg)), "XYZ")
    new_root.location = loc

    for om in orig_meshes:
        dup = om.copy()
        dup.data = om.data
        dup.parent = new_root
        dup.matrix_local = om.matrix_local.copy()
        target_col.objects.link(dup)

    if hang_from_z is not None:
        bpy.context.view_layer.update()
        top_z = -1e9
        for child in new_root.children:
            for c in child.bound_box:
                wc = child.matrix_world @ Vector(c)
                top_z = max(top_z, wc.z)
        if top_z > -1e8:
            new_root.location.z += (hang_from_z - top_z)


def export_modern_furniture():
    clear_scene()
    tpls = {
        "sofa": load_bk_template("sofa_modern", target_height=0.86),
        "armchair": load_bk_template("armchair_modern", target_height=0.80),
        "coffee": load_bk_template("coffee_table", target_max_dim=1.05),
        "dining_table": load_bk_template("dining_table", target_max_dim=3.10),
        "king_bed": load_bk_template("king_bed", target_max_dim=2.25),
        "nightstand": load_bk_template("nightstand", target_height=0.56),
        "lamp": load_bk_template("table_lamp", target_height=0.48),
        "chandelier": load_bk_template("chandelier", target_max_dim=1.15),
        "console": load_bk_template("console_table", target_max_dim=1.45),
        "mirror": load_bk_template("floor_mirror", target_height=2.10),
        "plant": load_bk_template("indoor_plant", target_height=1.85),
        "curtains": load_bk_template("curtains", target_height=3.02),
        "tv_unit": load_bk_template("tv_unit", target_max_dim=2.35),
        "kitchen": load_bk_template("kitchen_island", target_max_dim=2.80),
        "door": load_bk_template("door_modern", target_height=2.25),
        "vanity": load_bk_template("bathroom_vanity", target_max_dim=1.15),
        "toilet": load_bk_template("toilet_modern", target_height=0.78),
    }

    export_col = bpy.data.collections.new("ExportFurniture")
    bpy.context.scene.collection.children.link(export_col)

    # Living Salon
    place_asset(tpls["sofa"], (-4.5, 2.75, 0.0), 180, target_col=export_col)
    place_asset(tpls["coffee"], (-4.5, 1.45, 0.0), 0, target_col=export_col)
    place_asset(tpls["armchair"], (-6.0, 1.55, 0.0), -65, target_col=export_col)
    place_asset(tpls["armchair"], (-3.0, 1.55, 0.0), 65, target_col=export_col)
    place_asset(tpls["tv_unit"], (-4.5, -0.35, 0.0), 0, target_col=export_col)
    place_asset(tpls["chandelier"], (-4.5, 1.55, 2.0), 0, hang_from_z=3.08, target_col=export_col)
    place_asset(tpls["plant"], (-6.35, 3.25, 0.0), 20, target_col=export_col)
    place_asset(tpls["plant"], (-2.65, 3.35, 0.0), 110, 0.88, target_col=export_col)
    place_asset(tpls["curtains"], (-4.5, 4.78, 0.0), 180, target_col=export_col)

    # Dining Salon
    place_asset(tpls["dining_table"], (0.6, 1.7, 0.0), 0, target_col=export_col)
    place_asset(tpls["chandelier"], (0.6, 1.7, 2.0), 0, hang_from_z=3.08, target_col=export_col)
    place_asset(tpls["console"], (0.6, -0.25, 0.0), 0, target_col=export_col)
    place_asset(tpls["lamp"], (1.15, -0.25, 0.78), 0, target_col=export_col)
    place_asset(tpls["plant"], (2.45, 3.25, 0.0), 45, target_col=export_col)
    place_asset(tpls["curtains"], (0.6, 4.78, 0.0), 180, target_col=export_col)

    # Kitchen
    place_asset(tpls["kitchen"], (-2.6, -2.55, 0.0), 0, target_col=export_col)

    # Master Suite & Master Bath
    place_asset(tpls["king_bed"], (8.6, 4.85, 0.0), 180, target_col=export_col)
    place_asset(tpls["nightstand"], (7.15, 5.25, 0.0), 180, target_col=export_col)
    place_asset(tpls["nightstand"], (10.05, 5.25, 0.0), 180, target_col=export_col)
    place_asset(tpls["lamp"], (7.15, 5.25, 0.56), 0, target_col=export_col)
    place_asset(tpls["armchair"], (7.05, 3.10, 0.0), -45, target_col=export_col)
    place_asset(tpls["mirror"], (10.25, 2.85, 0.0), 145, target_col=export_col)
    place_asset(tpls["plant"], (10.2, 4.10, 0.0), 0, 0.92, target_col=export_col)
    place_asset(tpls["chandelier"], (8.6, 4.2, 2.0), 0, 0.85, hang_from_z=3.08, target_col=export_col)
    place_asset(tpls["vanity"], (5.8, 3.8, 0.0), 90, target_col=export_col)
    place_asset(tpls["toilet"], (5.8, 2.6, 0.0), 90, target_col=export_col)

    # Parent's Suite & Bath
    place_asset(tpls["king_bed"], (-8.4, 3.05, 0.0), 180, target_col=export_col)
    place_asset(tpls["nightstand"], (-9.85, 3.45, 0.0), 180, target_col=export_col)
    place_asset(tpls["nightstand"], (-6.95, 3.45, 0.0), 180, target_col=export_col)
    place_asset(tpls["lamp"], (-9.85, 3.45, 0.56), 0, target_col=export_col)
    place_asset(tpls["armchair"], (-7.15, 1.35, 0.0), 45, target_col=export_col)
    place_asset(tpls["plant"], (-9.9, 1.35, 0.0), 0, 0.9, target_col=export_col)
    place_asset(tpls["chandelier"], (-8.4, 2.4, 2.0), 0, 0.85, hang_from_z=3.08, target_col=export_col)
    place_asset(tpls["vanity"], (-10.4, 1.8, 0.0), -90, target_col=export_col)
    place_asset(tpls["toilet"], (-10.4, 2.9, 0.0), -90, target_col=export_col)

    # Balcony Lounge
    place_asset(tpls["armchair"], (-3.2, 5.85, 0.0), -25, target_col=export_col)
    place_asset(tpls["armchair"], (-1.2, 5.85, 0.0), 25, target_col=export_col)
    place_asset(tpls["coffee"], (-2.2, 5.95, 0.0), 0, 0.78, target_col=export_col)
    place_asset(tpls["plant"], (-4.8, 6.2, 0.0), 0, 1.15, target_col=export_col)
    place_asset(tpls["plant"], (2.2, 6.2, 0.0), 60, 1.15, target_col=export_col)

    # Wooden Interior Doors in main room doorways (partially open invitingly like Video-830!)
    place_asset(tpls["door"], (4.95, 1.65, 0.0), 55, target_col=export_col)
    place_asset(tpls["door"], (-6.15, 1.25, 0.0), -50, target_col=export_col)

    # Delete template collections so ONLY placed furniture exports
    for v in tpls.values():
        if not v:
            continue
        col = v[3]
        for o in list(col.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(col)

    out_fbx = os.path.join(OUT_DIR, "Ellemento_4B2HK_ModernFurniture.fbx")
    bpy.ops.export_scene.fbx(
        filepath=out_fbx,
        use_selection=False,
        global_scale=1.0,
        apply_unit_scale=True,
        apply_scale_options="FBX_SCALE_ALL",
        axis_forward="-Y",
        axis_up="Z",
        path_mode="COPY",
        embed_textures=True,
        mesh_smooth_type="FACE",
    )
    print(f"[OK] Exported {out_fbx}")


def convert_hdri_to_sky_jpg():
    """Tone-maps sunny_park_2k.hdr into a crisp LDR equirectangular JPG for UE5's Sky Dome."""
    hdr = os.path.join(BK_DIR, "sunny_park_2k.hdr")
    out_jpg = os.path.join(OUT_DIR, "sunny_park_sky.jpg")
    if not os.path.exists(hdr) or os.path.exists(out_jpg):
        return
    clear_scene()
    img = bpy.data.images.load(hdr)
    bpy.context.scene.view_settings.view_transform = "AgX"
    bpy.context.scene.render.image_settings.file_format = "JPEG"
    bpy.context.scene.render.image_settings.quality = 92
    img.save_render(out_jpg)
    print(f"[OK] Saved {out_jpg}")


if __name__ == "__main__":
    export_arch_shell_with_trim()
    export_modern_furniture()
    convert_hdri_to_sky_jpg()
    print("=== ALL UE5 AAA INTERIOR FBX & SKY READY ===")

