r"""
Renders a crisp, bright, high-resolution TOP-DOWN 3D CUTAWAY FLOORPLAN of the
4B2HK Unit A (ceiling hidden!) with ALL walls, partitions, entrance foyer,
kitchen, living, dining, 4 bedrooms, and 4 bathrooms clearly visible so we can
verify 100% of every wall & furniture placement BEFORE rendering 360° views!
Outputs: D:\Real Estate\public\ue5-panos\floorplan_3d_4bhk.jpg
"""

import bpy
import math
import os
import sys
from mathutils import Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base


def main():
    base.clear_scene()
    base.build_cad_architecture()

    # Hide ceiling & ceiling coves so we get a clean architectural 3D Dollhouse Cutaway!
    for o in list(bpy.data.objects):
        if o.name.startswith("Ceiling_") or "Cove" in o.name:
            o.hide_render = True

    # Add oak floors for Guest & Kid's bedrooms
    m_oak = bpy.data.materials.get("M_NaturalOak")
    if m_oak:
        base.add_box("Floor_Oak_Guest", 3.1, -2.8, 0.004, 3.6, 4.2, 0.008, m_oak, uv_scale=0.65)
        base.add_box("Floor_Oak_Kids", 9.2, -1.8, 0.004, 4.4, 3.8, 0.008, m_oak, uv_scale=0.65)

    # Load all real artist-sculpted modern models
    tpls = {
        "sofa": base.load_bk_template("sofa_modern", target_height=0.86),
        "armchair": base.load_bk_template("armchair_modern", target_height=0.80),
        "coffee": base.load_bk_template("coffee_table", target_max_dim=1.05),
        "dining_table": base.load_bk_template("dining_table", target_max_dim=3.00),
        "king_bed": base.load_bk_template("king_bed", target_max_dim=2.10),
        "nightstand": base.load_bk_template("nightstand", target_height=0.54),
        "lamp": base.load_bk_template("table_lamp", target_height=0.45),
        "console": base.load_bk_template("console_table", target_max_dim=1.35),
        "mirror": base.load_bk_template("floor_mirror", target_height=2.05),
        "plant": base.load_bk_template("indoor_plant", target_height=1.65),
        "tv_unit": base.load_bk_template("tv_unit", target_max_dim=2.20),
        "kitchen": base.load_bk_template("kitchen_island", target_max_dim=2.60),
        "vanity": base.load_bk_template("bathroom_vanity", target_max_dim=1.10),
        "toilet": base.load_bk_template("toilet_modern", target_height=0.76),
    }

    # --- ENTRANCE FOYER (x=-7..-5, y=-4..-1) ---
    base.place_asset(tpls["console"], (-6.4, -2.2, 0.0), rot_z_deg=90, extra_scale=0.85)
    base.place_asset(tpls["plant"], (-6.2, -3.5, 0.0), rot_z_deg=0, extra_scale=0.85)

    # --- FORMAL LIVING SALON (x=-4.5, y=1.5) ---
    base.place_asset(tpls["sofa"], (-4.5, 2.75, 0.0), rot_z_deg=180)
    base.place_asset(tpls["coffee"], (-4.5, 1.45, 0.0), rot_z_deg=0)
    base.place_asset(tpls["armchair"], (-5.9, 1.55, 0.0), rot_z_deg=-65)
    base.place_asset(tpls["armchair"], (-3.1, 1.55, 0.0), rot_z_deg=65)
    base.place_asset(tpls["tv_unit"], (-4.5, -0.35, 0.0), rot_z_deg=0)
    base.place_asset(tpls["plant"], (-6.2, 3.25, 0.0), rot_z_deg=20)

    # --- FAMILY DINING SALON (x=0.6, y=1.7) ---
    base.place_asset(tpls["dining_table"], (0.6, 1.7, 0.0), rot_z_deg=0)
    base.place_asset(tpls["console"], (0.6, -0.25, 0.0), rot_z_deg=0)
    base.place_asset(tpls["lamp"], (1.15, -0.25, 0.78), rot_z_deg=0)
    base.place_asset(tpls["plant"], (2.5, 3.3, 0.0), rot_z_deg=45)

    # --- ITALIAN KITCHEN (x=-2.6, y=-2.8) — Centered cleanly inside kitchen walls! ---
    base.place_asset(tpls["kitchen"], (-2.6, -2.85, 0.0), rot_z_deg=0)

    # --- MASTER BEDROOM (x=7.2..10.8, y=1.4..5.5) — Headboard flush against North wall y=1.5! ---
    base.place_asset(tpls["king_bed"], (9.0, 2.65, 0.0), rot_z_deg=180)
    base.place_asset(tpls["nightstand"], (7.60, 1.90, 0.0), rot_z_deg=0)
    base.place_asset(tpls["nightstand"], (10.40, 1.90, 0.0), rot_z_deg=0)
    base.place_asset(tpls["armchair"], (10.1, 4.75, 0.0), rot_z_deg=140)
    base.place_asset(tpls["plant"], (10.35, 3.65, 0.0), rot_z_deg=0, extra_scale=0.85)

    # --- MASTER SPA BATHROOM (x=5.0..6.8, y=1.6..4.4) — Floating vanity at z=0.42m! ---
    base.place_asset(tpls["vanity"], (6.15, 3.45, 0.42), rot_z_deg=-90)
    base.place_asset(tpls["toilet"], (6.25, 2.15, 0.0), rot_z_deg=-90)

    # --- PARENT'S BEDROOM (x=-10.5..-6.8, y=0.5..4.9) — Headboard flush against West wall x=-10.4! ---
    base.place_asset(tpls["king_bed"], (-9.25, 2.15, 0.0), rot_z_deg=90)
    base.place_asset(tpls["nightstand"], (-10.05, 0.75, 0.0), rot_z_deg=90)
    base.place_asset(tpls["nightstand"], (-10.05, 3.55, 0.0), rot_z_deg=90)
    base.place_asset(tpls["armchair"], (-7.45, 3.85, 0.0), rot_z_deg=145)

    # --- GUEST BEDROOM (x=1.4..4.8, y=-4.9..-0.7) — Headboard flush against South wall y=-0.8! ---
    base.place_asset(tpls["king_bed"], (3.1, -1.95, 0.0), rot_z_deg=0)
    base.place_asset(tpls["nightstand"], (1.72, -1.20, 0.0), rot_z_deg=180)
    base.place_asset(tpls["nightstand"], (4.48, -1.20, 0.0), rot_z_deg=180)
    base.place_asset(tpls["armchair"], (1.95, -4.15, 0.0), rot_z_deg=-40)

    # --- KID'S BEDROOM (x=7.2..11.5, y=-3.6..0.1) — Headboard flush against South wall y=-3.5! ---
    base.place_asset(tpls["king_bed"], (9.2, -2.35, 0.0), rot_z_deg=180, extra_scale=0.90)
    base.place_asset(tpls["nightstand"], (7.85, -3.05, 0.0), rot_z_deg=0)
    base.place_asset(tpls["nightstand"], (10.55, -3.05, 0.0), rot_z_deg=0)
    base.place_asset(tpls["console"], (9.2, -0.25, 0.0), rot_z_deg=180, extra_scale=0.88)

    # --- BALCONY LOUNGE (y=5.8) ---
    base.place_asset(tpls["armchair"], (-3.2, 5.85, 0.0), rot_z_deg=-25)
    base.place_asset(tpls["armchair"], (-1.2, 5.85, 0.0), rot_z_deg=25)
    base.place_asset(tpls["coffee"], (-2.2, 5.95, 0.0), rot_z_deg=0, extra_scale=0.78)
    base.place_asset(tpls["plant"], (-4.8, 6.2, 0.0), rot_z_deg=0, extra_scale=1.1)
    base.place_asset(tpls["plant"], (2.2, 6.2, 0.0), rot_z_deg=60, extra_scale=1.1)

    # Clean bright studio lighting for architectural 3D floorplan render
    scene = bpy.context.scene
    world = bpy.data.worlds.new("PlanWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.94, 0.93, 0.90, 1.0)
        bg.inputs["Strength"].default_value = 1.35

    sun_d = bpy.data.lights.new("PlanSun", type="SUN")
    sun_d.energy = 2.6
    sun_d.color = (1.0, 0.96, 0.90)
    sun_d.angle = math.radians(8.0)
    sun_o = bpy.data.objects.new("PlanSun", sun_d)
    sun_o.rotation_euler = Euler((math.radians(38), math.radians(15), math.radians(30)), "XYZ")
    bpy.context.collection.objects.link(sun_o)

    base.setup_cycles_optix()
    scene.cycles.samples = 48
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1200

    # Slightly angled top-down 3D architectural floorplan camera
    cam_d = bpy.data.cameras.new("PlanCam")
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = 26.5
    cam_o = bpy.data.objects.new("PlanCam", cam_d)
    cam_o.location = (0.0, 4.2, 22.0)
    cam_o.rotation_euler = Euler((math.radians(11), 0, 0), "XYZ")
    bpy.context.collection.objects.link(cam_o)
    scene.camera = cam_o

    out_path = os.path.join(base.OUT_DIR, "floorplan_3d_4bhk.jpg")
    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print(f"[OK] Saved Top-Down 3D Floorplan -> {out_path}")


if __name__ == "__main__":
    main()

