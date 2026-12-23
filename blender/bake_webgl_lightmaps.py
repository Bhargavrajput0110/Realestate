r"""
Exports ellemento-4bhk-archviz.glb WITH REAL CYCLES OPTIX RAY-TRACED LIGHTMAPS
baked onto UV1 (4bhk_floor_lm.jpg, 4bhk_walls_lm.jpg, 4bhk_ceiling_lm.jpg) so
Three.js WebGL Free Walk has REAL architectural shadows, soft corner AO, and
sunlight bounce (NOT flat unshaded plastic walls!) while running at 60 FPS!
Also removes the black FullMirror slab and broken floating curtain rail.
"""

import bpy
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import export_webgl_luxury_4bhk as base

LM_DIR = os.path.join(base.PROJECT_ROOT, "public", "lightmaps")
os.makedirs(LM_DIR, exist_ok=True)


def add_uv1_lightmap(obj):
    if obj.type != "MESH" or not obj.data:
        return
    if "UVLightmap" not in obj.data.uv_layers:
        obj.data.uv_layers.new(name="UVLightmap")
    obj.data.uv_layers.active = obj.data.uv_layers["UVLightmap"]
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.lightmap_pack(PREF_CONTEXT="ALL_FACES", PREF_PACK_IN_ONE=True, PREF_NEW_UVLAYER=False, PREF_BOX_DIV=12, PREF_MARGIN_DIV=0.12)
    bpy.ops.object.mode_set(mode="OBJECT")
    # Restore UVMap as render-active so glTF exports UV0=UVMap, UV1=UVLightmap
    if "UVMap" in obj.data.uv_layers:
        obj.data.uv_layers.active = obj.data.uv_layers["UVMap"]


def setup_bake_lighting():
    scene = bpy.context.scene
    world = bpy.data.worlds.new("BakeWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.92, 0.95, 1.0, 1.0)
    bg.inputs["Strength"].default_value = 1.6
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # Warm sun through South balcony windows
    sd = bpy.data.lights.new("BakeSun", type="SUN")
    sd.energy = 3.2
    sd.color = (1.0, 0.94, 0.85)
    sd.angle = 0.08
    so = bpy.data.objects.new("BakeSun", sd)
    so.rotation_euler = (0.95, 0.0, 0.45)
    bpy.context.collection.objects.link(so)

    # Soft architectural ceiling area lights in each room
    for name, loc, w in [
        ("BL_Living", (-4.5, -1.5, 2.95), 95),
        ("BL_Dining", (0.6, -1.7, 2.95), 100),
        ("BL_Kitchen", (-2.6, 2.0, 2.95), 95),
        ("BL_Master", (8.6, -4.1, 2.95), 85),
        ("BL_Parents", (-8.4, -2.3, 2.95), 85),
        ("BL_Hall", (-1.5, -0.4, 2.95), 60),
    ]:
        ld = bpy.data.lights.new(name, type="AREA")
        ld.shape = "RECTANGLE"
        ld.size = 2.2
        ld.size_y = 1.8
        ld.energy = w
        ld.color = (1.0, 0.94, 0.86)
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        bpy.context.collection.objects.link(lo)

    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == "OPTIX")
    scene.cycles.device = "GPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPTIX"
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 3
    scene.cycles.bake_type = "DIFFUSE"
    scene.render.bake.use_pass_direct = True
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.use_pass_color = False  # Pure lighting + shadows!
    scene.render.bake.margin = 4


def bake_obj_lightmap(obj, out_jpg, res=512):
    if not obj or obj.type != "MESH":
        return
    add_uv1_lightmap(obj)
    img = bpy.data.images.new(os.path.basename(out_jpg), width=res, height=res, alpha=False)
    img.colorspace_settings.name = "sRGB"

    # Temporarily insert active Image Texture node referencing UVLightmap in each material
    temp_nodes = []
    for mat in obj.data.materials:
        if not mat or not mat.use_nodes:
            continue
        nt = mat.node_tree
        uv_n = nt.nodes.new("ShaderNodeUVMap")
        uv_n.uv_map = "UVLightmap"
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        tex_n.image = img
        nt.links.new(uv_n.outputs["UV"], tex_n.inputs["Vector"])
        for n in nt.nodes:
            n.select = False
        tex_n.select = True
        nt.nodes.active = tex_n
        temp_nodes.append((nt, uv_n, tex_n))

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    print(f"[BakeLM] Baking {obj.name} ({res}x{res})...")
    bpy.ops.object.bake(type="DIFFUSE")

    img.filepath_raw = out_jpg
    img.file_format = "JPEG"
    bpy.context.scene.render.image_settings.quality = 88
    img.save_render(out_jpg)
    print(f"[BakeLM] Saved {out_jpg}")

    for nt, uv_n, tex_n in temp_nodes:
        nt.nodes.remove(tex_n)
        nt.nodes.remove(uv_n)


def main():
    base.clear_scene()
    base.build_architecture()

    # Remove black mirror slab so it never appears
    for nm in ("FullMirror", "MirFrame"):
        o = bpy.data.objects.get(nm)
        if o:
            bpy.data.objects.remove(o, do_unlink=True)

    # Load all real luxury models (skip curtains so no floating rod!)
    tpls = {
        "sofa": base.load_bk_template("sofa_modern", target_height=0.86, max_polys=3500),
        "armchair": base.load_bk_template("armchair_modern", target_height=0.80, max_polys=2500),
        "coffee": base.load_bk_template("coffee_table", target_max_dim=1.05, max_polys=1500),
        "dining_table": base.load_bk_template("dining_table", target_max_dim=3.10, max_polys=2000),
        "king_bed": base.load_bk_template("king_bed", target_max_dim=2.25, max_polys=3500),
        "nightstand": base.load_bk_template("nightstand", target_height=0.56, max_polys=1000),
        "lamp": base.load_bk_template("table_lamp", target_height=0.48, max_polys=1000),
        "chandelier": base.load_bk_template("chandelier", target_max_dim=1.15, max_polys=1200),
        "console": base.load_bk_template("console_table", target_max_dim=1.45, max_polys=1200),
        "mirror": base.load_bk_template("floor_mirror", target_height=2.10, max_polys=1000),
        "plant": base.load_ph_plant_template(target_height=1.55),
        "tv_unit": base.load_bk_template("tv_unit", target_max_dim=2.35, max_polys=1500),
        "kitchen": base.load_bk_template("kitchen_island", target_max_dim=2.80, max_polys=2500),
        "door": base.load_bk_template("door_modern", target_height=2.25, max_polys=1200),
        "vanity": base.load_bk_template("bathroom_vanity", target_max_dim=1.15, max_polys=1800),
        "toilet": base.load_bk_template("toilet_modern", target_height=0.78, max_polys=1500),
    }

    # Place furniture
    base.place_asset(tpls["sofa"], (-4.5, 2.75, 0.0), 180)
    base.place_asset(tpls["coffee"], (-4.5, 1.45, 0.0), 0)
    base.place_asset(tpls["armchair"], (-6.0, 1.55, 0.0), -65)
    base.place_asset(tpls["armchair"], (-3.0, 1.55, 0.0), 65)
    base.place_asset(tpls["tv_unit"], (-4.5, -0.35, 0.0), 0)
    base.place_asset(tpls["chandelier"], (-4.5, 1.55, 2.0), 0, hang_from_z=3.08)
    base.place_asset(tpls["plant"], (-6.35, 3.25, 0.0), 20)
    base.place_asset(tpls["plant"], (-2.65, 3.35, 0.0), 110, 0.88)

    base.place_asset(tpls["dining_table"], (0.6, 1.7, 0.0), 0)
    base.place_asset(tpls["chandelier"], (0.6, 1.7, 2.0), 0, hang_from_z=3.08)
    base.place_asset(tpls["console"], (0.6, -0.25, 0.0), 0)
    base.place_asset(tpls["lamp"], (1.15, -0.25, 0.78), 0)
    base.place_asset(tpls["plant"], (2.45, 3.25, 0.0), 45)

    base.place_asset(tpls["kitchen"], (-2.6, -2.55, 0.0), 0)

    base.place_asset(tpls["king_bed"], (8.6, 4.85, 0.0), 180)
    base.place_asset(tpls["nightstand"], (7.15, 5.25, 0.0), 180)
    base.place_asset(tpls["nightstand"], (10.05, 5.25, 0.0), 180)
    base.place_asset(tpls["lamp"], (7.15, 5.25, 0.56), 0)
    base.place_asset(tpls["armchair"], (7.05, 3.10, 0.0), -45)
    base.place_asset(tpls["plant"], (10.2, 4.10, 0.0), 0, 0.92)
    base.place_asset(tpls["chandelier"], (8.6, 4.2, 2.0), 0, 0.85, hang_from_z=3.08)
    base.place_asset(tpls["vanity"], (5.8, 3.8, 0.0), 90)
    base.place_asset(tpls["toilet"], (5.8, 2.6, 0.0), 90)

    base.place_asset(tpls["king_bed"], (-8.4, 3.05, 0.0), 180)
    base.place_asset(tpls["nightstand"], (-9.85, 3.45, 0.0), 180)
    base.place_asset(tpls["nightstand"], (-6.95, 3.45, 0.0), 180)
    base.place_asset(tpls["lamp"], (-9.85, 3.45, 0.56), 0)
    base.place_asset(tpls["armchair"], (-7.15, 1.35, 0.0), 45)
    base.place_asset(tpls["plant"], (-9.9, 1.35, 0.0), 0, 0.9)
    base.place_asset(tpls["chandelier"], (-8.4, 2.4, 2.0), 0, 0.85, hang_from_z=3.08)
    base.place_asset(tpls["vanity"], (-10.4, 1.8, 0.0), -90)
    base.place_asset(tpls["toilet"], (-10.4, 2.9, 0.0), -90)

    base.place_asset(tpls["armchair"], (-3.2, 5.85, 0.0), -25)
    base.place_asset(tpls["armchair"], (-1.2, 5.85, 0.0), 25)
    base.place_asset(tpls["coffee"], (-2.2, 5.95, 0.0), 0, 0.78)
    base.place_asset(tpls["plant"], (-4.8, 6.2, 0.0), 0, 1.15)
    base.place_asset(tpls["plant"], (2.2, 6.2, 0.0), 60, 1.15)

    base.place_asset(tpls["door"], (4.95, 1.65, 0.0), 55)
    base.place_asset(tpls["door"], (-6.15, 1.25, 0.0), -50)

    for v in tpls.values():
        if not v:
            continue
        col = v[3]
        for o in list(col.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(col)

    # Bake real Cycles OptiX RTX ray-traced lightmaps onto UV1 of Floor, Walls, and Ceiling!
    setup_bake_lighting()
    bake_obj_lightmap(bpy.data.objects.get("Floor_Marble"), os.path.join(LM_DIR, "4bhk_floor_lm.jpg"), 512)
    bake_obj_lightmap(bpy.data.objects.get("Arch_Walls"), os.path.join(LM_DIR, "4bhk_walls_lm.jpg"), 512)
    bake_obj_lightmap(bpy.data.objects.get("Ceiling_Main"), os.path.join(LM_DIR, "4bhk_ceiling_lm.jpg"), 512)

    base.downscale_all_images(512)
    bpy.ops.export_scene.gltf(
        filepath=base.OUT_GLB,
        export_format="GLB",
        export_image_format="AUTO",
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
    )
    print(f"[OK] Exported Lightmapped Luxury GLB -> {base.OUT_GLB} ({os.path.getsize(base.OUT_GLB)/(1024*1024):.2f} MB)")


if __name__ == "__main__":
    main()

