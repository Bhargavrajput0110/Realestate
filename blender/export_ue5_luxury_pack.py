r"""
Generates sculpted, beveled, Dubai-luxury show-flat furniture meshes (FBX) for UE5:
  - Luxury_KingBed.fbx        (Tufted velvet headboard, upholstered platform, plush mattress, 4 pillows, folded duvet & throw)
  - Luxury_Kitchen.fbx        (Calacatta marble waterfall island + rear walnut/quartz modular cabinets + brass sink & hob)
  - Luxury_Curtains.fbx       (Floor-to-ceiling pleated sheer drapes on brushed brass rod)
  - Luxury_TV_Wall.fbx        (75-inch OLED TV + fluted walnut accent backdrop)
  - Luxury_AreaRug.fbx        (Beveled plush silk rug)
Exports cleanly to D:\Real Estate\ue5_export\luxury_pack\
"""

import bpy
import bmesh
import math
import os

OUT_DIR = r"D:\Real Estate\ue5_export\luxury_pack"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, rough=0.5, metal=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = metal
    return mat


def add_beveled_box(name, loc, size, mat, bevel=0.018, segs=3, rot_z=0.0):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=segs, affect='EDGES', clamp_overlap=True)
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for l in f.loops:
            l[uv].uv = (l.vert.co.x * 0.5, l.vert.co.y * 0.5)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = (0, 0, rot_z)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    for p in mesh.polygons:
        p.use_smooth = True
    return obj


def export_fbx(filename):
    bpy.ops.export_scene.fbx(
        filepath=os.path.join(OUT_DIR, filename),
        use_selection=False,
        global_scale=1.0,
        apply_unit_scale=True,
        apply_scale_options="FBX_SCALE_ALL",
        axis_forward="-Y",
        axis_up="Z",
        use_mesh_modifiers=True,
        mesh_smooth_type="FACE",
    )
    print(f"Exported {filename}")


def build_king_bed():
    clear_scene()
    m_walnut = make_mat("M_Bed_Walnut", (0.14, 0.08, 0.05, 1.0), rough=0.38)
    m_velvet = make_mat("M_Bed_VelvetTaupe", (0.58, 0.52, 0.46, 1.0), rough=0.82)
    m_linen = make_mat("M_Bed_WhiteLinen", (0.94, 0.92, 0.89, 1.0), rough=0.85)
    m_throw = make_mat("M_Bed_ChampagneThrow", (0.64, 0.50, 0.36, 1.0), rough=0.78)
    m_brass = make_mat("M_Bed_Brass", (0.78, 0.62, 0.34, 1.0), rough=0.25, metal=0.92)

    # Low luxury floating walnut plinth + brass trim
    add_beveled_box("Plinth", (0, 0, 0.12), (2.18, 2.28, 0.24), m_walnut, bevel=0.015)
    add_beveled_box("BrassTrim", (0, 0.02, 0.04), (2.20, 2.30, 0.03), m_brass, bevel=0.004)

    # Upholstered padded frame
    add_beveled_box("Frame", (0, 0, 0.27), (2.12, 2.22, 0.14), m_velvet, bevel=0.025)

    # Plush mattress + duvet
    add_beveled_box("Mattress", (0, 0.03, 0.46), (1.96, 2.08, 0.28), m_linen, bevel=0.05, segs=4)
    add_beveled_box("Duvet", (0, 0.25, 0.50), (2.02, 1.62, 0.24), m_linen, bevel=0.06, segs=4)
    add_beveled_box("ThrowBlanket", (0, 0.72, 0.53), (2.06, 0.62, 0.22), m_throw, bevel=0.05, segs=4)

    # Wide channel-tufted luxury headboard (7 vertical plush panels + brass vertical inlays)
    for i in range(7):
        px = -1.14 + i * 0.38
        add_beveled_box(f"HeadPanel_{i}", (px, -1.06, 0.76), (0.36, 0.12, 1.38), m_velvet, bevel=0.035, segs=4)
    add_beveled_box("HeadBrassL", (-1.34, -1.06, 0.76), (0.03, 0.13, 1.38), m_brass, bevel=0.005)
    add_beveled_box("HeadBrassR", (1.34, -1.06, 0.76), (0.03, 0.13, 1.38), m_brass, bevel=0.005)

    # 4 Plush pillows + 2 accent cushions
    for px in (-0.48, 0.48):
        add_beveled_box(f"PillowBack_{px}", (px, -0.82, 0.74), (0.76, 0.22, 0.44), m_linen, bevel=0.06, segs=4)
        add_beveled_box(f"PillowFront_{px}", (px, -0.62, 0.69), (0.64, 0.18, 0.34), m_throw, bevel=0.05, segs=4)

    export_fbx("Luxury_KingBed.fbx")


def build_kitchen():
    clear_scene()
    m_walnut = make_mat("M_Kit_Walnut", (0.14, 0.085, 0.05, 1.0), rough=0.35)
    m_quartz = make_mat("M_Kit_Quartz", (0.95, 0.93, 0.90, 1.0), rough=0.18)
    m_dark = make_mat("M_Kit_Induction", (0.04, 0.04, 0.05, 1.0), rough=0.08, metal=0.2)
    m_brass = make_mat("M_Kit_Brass", (0.78, 0.62, 0.34, 1.0), rough=0.22, metal=0.92)
    m_led = make_mat("M_Kit_LED", (1.0, 0.92, 0.76, 1.0), rough=0.2)

    # Rear modular counter (3.6m wide)
    add_beveled_box("BaseCab", (0, -0.95, 0.43), (3.6, 0.65, 0.86), m_walnut, bevel=0.008)
    add_beveled_box("CounterTop", (0, -0.95, 0.88), (3.64, 0.68, 0.045), m_quartz, bevel=0.006)
    add_beveled_box("Backsplash", (0, -1.26, 1.25), (3.64, 0.03, 0.72), m_quartz, bevel=0.003)
    add_beveled_box("UpperCab", (0, -1.08, 1.98), (3.6, 0.38, 0.78), m_walnut, bevel=0.008)
    add_beveled_box("UnderCabLED", (0, -1.16, 1.58), (3.4, 0.03, 0.015), m_led, bevel=0.002)

    # Induction hob + Sink
    add_beveled_box("Hob", (-0.75, -0.95, 0.91), (0.82, 0.52, 0.015), m_dark, bevel=0.004)
    add_beveled_box("SinkBasin", (0.75, -0.95, 0.905), (0.68, 0.44, 0.02), m_dark, bevel=0.004)
    add_beveled_box("FaucetStem", (0.75, -1.18, 1.06), (0.035, 0.035, 0.32), m_brass, bevel=0.006)
    add_beveled_box("FaucetSpout", (0.75, -1.07, 1.21), (0.03, 0.22, 0.03), m_brass, bevel=0.006)

    # Waterfall Calacatta Island (2.6m x 0.95m)
    add_beveled_box("IslandBody", (0, 0.55, 0.43), (2.46, 0.88, 0.86), m_walnut, bevel=0.01)
    add_beveled_box("IslandTop", (0, 0.55, 0.89), (2.62, 0.96, 0.06), m_quartz, bevel=0.008)
    add_beveled_box("IslandSideL", (-1.28, 0.55, 0.45), (0.06, 0.96, 0.90), m_quartz, bevel=0.008)
    add_beveled_box("IslandSideR", (1.28, 0.55, 0.45), (0.06, 0.96, 0.90), m_quartz, bevel=0.008)

    export_fbx("Luxury_Kitchen.fbx")


def build_curtains():
    clear_scene()
    m_sheer = make_mat("M_Curtain_Sheer", (0.95, 0.93, 0.89, 1.0), rough=0.88)
    m_drape = make_mat("M_Curtain_Taupe", (0.56, 0.51, 0.46, 1.0), rough=0.85)
    m_brass = make_mat("M_Curtain_Rod", (0.76, 0.60, 0.32, 1.0), rough=0.25, metal=0.92)

    add_beveled_box("Rod", (0, 0, 2.94), (3.8, 0.035, 0.035), m_brass, bevel=0.008)
    # Pleated left and right heavy drapes + soft center sheer pleats
    for side in (-1, 1):
        for i in range(6):
            px = side * (1.35 + i * 0.10)
            py = 0.04 * math.sin(i * 1.4)
            add_beveled_box(f"Drape_{side}_{i}", (px, py, 1.47), (0.11, 0.14, 2.92), m_drape, bevel=0.03, segs=3)
    for i in range(14):
        px = -1.25 + i * 0.19
        py = 0.03 * math.sin(i * 1.5)
        add_beveled_box(f"Sheer_{i}", (px, py + 0.06, 1.47), (0.17, 0.06, 2.90), m_sheer, bevel=0.02, segs=2)

    export_fbx("Luxury_Curtains.fbx")


def build_tv_wall():
    clear_scene()
    m_walnut = make_mat("M_TV_Walnut", (0.15, 0.09, 0.05, 1.0), rough=0.38)
    m_marble = make_mat("M_TV_Marble", (0.93, 0.91, 0.87, 1.0), rough=0.16)
    m_screen = make_mat("M_TV_OLED", (0.02, 0.02, 0.025, 1.0), rough=0.05, metal=0.15)
    m_brass = make_mat("M_TV_Brass", (0.78, 0.62, 0.34, 1.0), rough=0.24, metal=0.92)

    # Feature marble slab + fluted walnut side slats
    add_beveled_box("MarbleBackdrop", (0, 0, 1.50), (2.2, 0.05, 2.85), m_marble, bevel=0.008)
    for side in (-1, 1):
        for i in range(6):
            sx = side * (1.18 + i * 0.10)
            add_beveled_box(f"Slat_{side}_{i}", (sx, 0.01, 1.50), (0.055, 0.06, 2.85), m_walnut, bevel=0.008)
    add_beveled_box("TVBezel", (0, 0.055, 1.42), (1.72, 0.04, 0.98), m_brass, bevel=0.005)
    add_beveled_box("TVScreen", (0, 0.065, 1.42), (1.68, 0.03, 0.94), m_screen, bevel=0.002)

    export_fbx("Luxury_TV_Wall.fbx")


def build_area_rug():
    clear_scene()
    m_rug = make_mat("M_Rug_SilkCream", (0.84, 0.80, 0.74, 1.0), rough=0.92)
    m_border = make_mat("M_Rug_GoldBorder", (0.68, 0.58, 0.44, 1.0), rough=0.86)
    add_beveled_box("RugBase", (0, 0, 0.008), (3.4, 2.5, 0.016), m_rug, bevel=0.006)
    add_beveled_box("RugTrim", (0, 0, 0.006), (3.48, 2.58, 0.012), m_border, bevel=0.005)
    export_fbx("Luxury_AreaRug.fbx")


if __name__ == "__main__":
    build_king_bed()
    build_kitchen()
    build_curtains()
    build_tv_wall()
    build_area_rug()
    print("ALL LUXURY PACK FBX EXPORTED!")
