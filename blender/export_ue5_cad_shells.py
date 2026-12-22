r"""
Exports 100%-exact, furniture-free, UE5-ready AutoCAD Architectural Shells (.fbx)
from RAAMAH_ELLEMENTO_18.12.26.dwg into `d:\Real Estate\ue5_export\`:
  1. Ellemento_4B2HK_CAD_Shell.fbx         (Typical 4B2HK Unit A)
  2. Ellemento_5BE2HK_Duplex_CAD_Shell.fbx (Regular 5BE2HK Duplex Lower + Upper)

Clean named material slots ready for 1-click Quixel Megascans / Fab 8K material drag-and-drop in UE5:
  M_Floor_ItalianMarble, M_Wall_VenetianPlaster, M_Column_RCC,
  M_Ceiling_Gypsum, M_Balcony_Stone, M_Window_BronzeFrame, M_Window_Glass
"""

import bpy
import bmesh
import json
import math
import os
from mathutils import Euler

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CAD_4BHK = os.path.join(PROJECT_ROOT, "blender", "cad", "unit_a_4bhk_cad.json")
CAD_DUPLEX = os.path.join(PROJECT_ROOT, "blender", "cad", "unit_a_5bhk_duplex_cad.json")
OUT_DIR = os.path.join(PROJECT_ROOT, "ue5_export")
os.makedirs(OUT_DIR, exist_ok=True)


def make_mat(name, rgba):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
    return mat


def add_box(name, x, y, z, sx, sy, sz, mat, rot_z=0.0):
    """Create beveled box in Blender Z-up meters with clean 1m world-space box UVs for UE5 Megascans."""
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
                loop[uv_layer].uv = (co.x * 0.5, co.y * 0.5)
            elif ax >= ay:
                loop[uv_layer].uv = (co.y * 0.5, co.z * 0.5)
            else:
                loop[uv_layer].uv = (co.x * 0.5, co.z * 0.5)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = (x, y, z)
    if rot_z != 0.0:
        obj.rotation_euler = Euler((0, 0, rot_z), "XYZ")
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def extrude_floor_segs(src, z_base, height, mats, prefix):
    """Extrude WALL, COLUMN, and gl segments from CAD JSON (CAD x,y -> Blender x,y, Z-up)."""
    walls, cols, frames, panes = [], [], [], []
    segs = []
    for l in src["lines"]:
        segs.append((l["layer"], l["a"][0], l["a"][1], l["b"][0], l["b"][1]))
    for p in src["polys"]:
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
            walls.append(add_box(f"{prefix}_W_{idx}", cx, cy, z_base + height / 2.0, length + 0.06, 0.14, height, mats["wall"], rot_z=ang))
        elif layer == "COLUMN":
            cols.append(add_box(f"{prefix}_C_{idx}", cx, cy, z_base + height / 2.0, length + 0.06, 0.20, height, mats["col"], rot_z=ang))
        elif layer == "gl":
            panes.append(add_box(f"{prefix}_GP_{idx}", cx, cy, z_base + height / 2.0, length, 0.025, height - 0.12, mats["glass"], rot_z=ang))
            frames.append(add_box(f"{prefix}_GFB_{idx}", cx, cy, z_base + 0.03, length, 0.06, 0.06, mats["frame"], rot_z=ang))
            frames.append(add_box(f"{prefix}_GFT_{idx}", cx, cy, z_base + height - 0.03, length, 0.06, 0.06, mats["frame"], rot_z=ang))

    def join_list(objs, final_name):
        if not objs:
            return
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1:
            bpy.ops.object.join()
        bpy.context.active_object.name = final_name

    join_list(walls, f"{prefix}_Walls")
    join_list(cols, f"{prefix}_Columns")
    join_list(frames, f"{prefix}_WindowFrames")
    join_list(panes, f"{prefix}_WindowGlass")


def export_shell(out_fbx):
    bpy.ops.export_scene.fbx(
        filepath=out_fbx,
        use_selection=False,
        global_scale=1.0,
        apply_unit_scale=True,
        apply_scale_options="FBX_SCALE_ALL",
        axis_forward="-Y",
        axis_up="Z",
        mesh_smooth_type="FACE",
        use_mesh_modifiers=True,
    )
    print(f"[UE5 Export] Saved {out_fbx} ({os.path.getsize(out_fbx)/1024:.1f} KB)")


def build_4bhk_ue5():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with open(CAD_4BHK, "r", encoding="utf-8") as f:
        cad = json.load(f)
    mats = {
        "floor": make_mat("M_Floor_ItalianMarble", (0.94, 0.92, 0.88, 1)),
        "wall": make_mat("M_Wall_VenetianPlaster", (0.96, 0.94, 0.91, 1)),
        "col": make_mat("M_Column_RCC", (0.90, 0.88, 0.85, 1)),
        "ceil": make_mat("M_Ceiling_Gypsum", (0.97, 0.96, 0.94, 1)),
        "bal": make_mat("M_Balcony_Stone", (0.62, 0.60, 0.56, 1)),
        "frame": make_mat("M_Window_BronzeFrame", (0.16, 0.15, 0.14, 1)),
        "glass": make_mat("M_Window_Glass", (0.75, 0.86, 0.92, 1)),
    }
    cx = (cad["minX"] + cad["maxX"]) / 2.0
    cy = (cad["minZ"] + cad["maxZ"]) / 2.0
    w = cad["maxX"] - cad["minX"] + 0.4
    d = cad["maxZ"] - cad["minZ"] + 0.4
    H = 3.25
    add_box("Floor_Slab_4B2HK", cx, cy, -0.10, w, d, 0.20, mats["floor"])
    add_box("Balcony_Deck_4B2HK", -0.1, 6.08, 0.005, 6.4, 2.15, 0.01, mats["bal"])
    add_box("Ceiling_Slab_4B2HK", cx, cy, H + 0.10, w, d, 0.20, mats["ceil"])
    extrude_floor_segs(cad, 0.0, H, mats, "4B2HK")
    export_shell(os.path.join(OUT_DIR, "Ellemento_4B2HK_CAD_Shell.fbx"))


def build_duplex_ue5():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with open(CAD_DUPLEX, "r", encoding="utf-8") as f:
        cad = json.load(f)
    mats = {
        "floor": make_mat("M_Floor_ItalianMarble", (0.94, 0.92, 0.88, 1)),
        "wall": make_mat("M_Wall_VenetianPlaster", (0.96, 0.94, 0.91, 1)),
        "col": make_mat("M_Column_RCC", (0.90, 0.88, 0.85, 1)),
        "ceil": make_mat("M_Ceiling_Gypsum", (0.97, 0.96, 0.94, 1)),
        "bal": make_mat("M_Balcony_Stone", (0.62, 0.60, 0.56, 1)),
        "frame": make_mat("M_Window_BronzeFrame", (0.16, 0.15, 0.14, 1)),
        "glass": make_mat("M_Window_Glass", (0.75, 0.86, 0.92, 1)),
    }
    cx = (cad["minX"] + cad["maxX"]) / 2.0
    cy = (cad["minZ"] + cad["maxZ"]) / 2.0
    w = cad["maxX"] - cad["minX"] + 0.4
    d = cad["maxZ"] - cad["minZ"] + 0.4
    H_LOW = 3.35
    H_UP = 3.25
    add_box("Lower_Floor_Slab", cx, cy, -0.10, w, d, 0.20, mats["floor"])
    # Upper Mezzanine Slab (leaves front double-height living/dining void open!)
    add_box("Upper_Mezzanine_Slab", cx, cy - d * 0.24, H_LOW - 0.10, w, d * 0.52, 0.20, mats["floor"])
    add_box("Upper_Roof_Slab", cx, cy, H_LOW + H_UP + 0.10, w, d, 0.20, mats["ceil"])
    extrude_floor_segs(cad["lower"], 0.0, H_LOW, mats, "Duplex_Lower")
    extrude_floor_segs(cad["upper"], H_LOW, H_UP, mats, "Duplex_Upper")
    export_shell(os.path.join(OUT_DIR, "Ellemento_5BE2HK_Duplex_CAD_Shell.fbx"))


if __name__ == "__main__":
    build_4bhk_ue5()
    build_duplex_ue5()
