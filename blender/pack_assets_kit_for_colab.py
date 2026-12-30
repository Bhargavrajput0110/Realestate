"""
Packs ALL 12 real BlenderKit luxury furniture models + 2K PBR architectural materials
(Italian Marble, Natural Oak, Venetian Plaster, American Walnut, Balcony Concrete Pavers,
Bronze, Arch Glass) into ONE reusable, self-contained Colab Pro kit:
  D:\Real Estate\colab\ellemento_assets_kit.blend
Runs in --background with 0% GPU in ~5 seconds!
"""
import bpy
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_ellemento_photoreal_360 as base

OUT_BLEND = os.path.join(base.PROJECT_ROOT, "colab", "ellemento_assets_kit.blend")
os.makedirs(os.path.dirname(OUT_BLEND), exist_ok=True)


def main():
    base.clear_scene()

    # 1. Build all 2K PBR materials and mark fake_user=True so they survive save
    mats = [
        base.make_pbr_mat(
            "M_ItalianMarble",
            base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Diffuse.*"),
            base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_nor_gl.*"),
            base.find_file(os.path.join(base.PH_TEX, "marble_01"), "*_Rough.*"),
            tint=(0.98, 0.96, 0.92), scale=0.8, rough_mult=0.28,
        ),
        base.make_pbr_mat(
            "M_NaturalOak",
            base.find_file(os.path.join(base.BK_DIR, "oak_floor"), "*_Diffuse.*"),
            base.find_file(os.path.join(base.BK_DIR, "oak_floor"), "*_nor_gl.*"),
            base.find_file(os.path.join(base.BK_DIR, "oak_floor"), "*_Rough.*"),
            tint=(1.0, 0.95, 0.88), scale=1.1, rough_mult=0.45,
        ),
        base.make_pbr_mat(
            "M_WarmVenetianPlaster",
            base.find_file(os.path.join(base.PH_TEX, "beige_wall_001"), "*_Diffuse.*"),
            base.find_file(os.path.join(base.PH_TEX, "beige_wall_001"), "*_nor_gl.*"),
            base.find_file(os.path.join(base.PH_TEX, "beige_wall_001"), "*_Rough.*"),
            tint=(0.96, 0.94, 0.90), scale=0.9, rough_mult=0.82,
        ),
        base.make_pbr_mat(
            "M_WalnutAccent",
            base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_Diffuse.*"),
            base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_nor_gl.*"),
            base.find_file(os.path.join(base.PH_TEX, "american_walnut_veneer"), "*_Rough.*"),
            tint=(0.82, 0.72, 0.62), scale=0.9, rough_mult=0.42,
        ),
        base.make_pbr_mat(
            "M_BalconyStone",
            base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_Diffuse.*"),
            base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_nor_gl.*"),
            base.find_file(os.path.join(base.PH_TEX, "concrete_pavers_02"), "*_Rough.*"),
            tint=(0.90, 0.88, 0.84), scale=1.0, rough_mult=0.72,
        ),
        base.make_pbr_mat("M_SkirtingWhite", tint=(0.94, 0.93, 0.90), rough_mult=0.35),
        base.make_pbr_mat("M_BronzeFrame", tint=(0.06, 0.045, 0.035), rough_mult=0.25, metal=0.88),
        base.make_arch_glass_mat(),
    ]
    for m in mats:
        if m:
            m.use_fake_user = True

    # 2. Load all 12 real BlenderKit luxury templates into named collections ("KIT_<name>")
    specs = [
        ("sofa", "sofa_modern", dict(target_height=0.86)),
        ("armchair", "armchair_modern", dict(target_height=0.80)),
        ("coffee", "coffee_table", dict(target_max_dim=1.05)),
        ("dining_table", "dining_table", dict(target_max_dim=2.95)),
        ("king_bed", "king_bed", dict(target_max_dim=2.10)),
        ("nightstand", "nightstand", dict(target_height=0.54)),
        ("console", "console_table", dict(target_max_dim=1.35)),
        ("plant", "indoor_plant", dict(target_height=1.60)),
        ("tv_unit", "tv_unit", dict(target_max_dim=2.15)),
        ("kitchen", "kitchen_island", dict(target_max_dim=2.55)),
        ("vanity", "bathroom_vanity", dict(target_max_dim=1.05)),
        ("toilet", "toilet_modern", dict(target_height=0.76)),
    ]

    kit_root = bpy.data.collections.new("ELLEMENTO_ASSET_KIT")
    bpy.context.scene.collection.children.link(kit_root)

    for key, folder, kwargs in specs:
        res = base.load_bk_template(folder, **kwargs)
        root = res[0] if isinstance(res, tuple) else res
        objs = [root] + list(getattr(root, "children_recursive", []))
        col = bpy.data.collections.new(f"KIT_{key}")
        kit_root.children.link(col)
        for o in objs:
            if not hasattr(o, "users_collection"):
                continue
            for c in list(o.users_collection):
                c.objects.unlink(o)
            col.objects.link(o)
        print(f"[PackKit] Packed KIT_{key}: {len(objs)} objects", flush=True)

    # Embed AutoCAD DWG JSONs directly inside the .blend as Text datablocks!
    cad_dir = os.path.join(base.PROJECT_ROOT, "blender", "cad")
    for fname in ("unit_a_4bhk_cad.json", "unit_a_5bhk_duplex_cad.json"):
        fpath = os.path.join(cad_dir, fname)
        if os.path.exists(fpath):
            txt = bpy.data.texts.new(fname)
            txt.from_string(open(fpath, "r", encoding="utf-8").read())
            txt.use_fake_user = True
            print(f"[PackKit] Embedded CAD JSON: {fname}", flush=True)

    # Hide kit collection from render so it only appears when instanced!
    kit_root.hide_render = True
    kit_root.hide_viewport = True

    # 3. Pack all external PBR & furniture textures into the .blend file
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND, compress=True)
    size_mb = os.path.getsize(OUT_BLEND) / 1e6
    print(f"[PackKit] SAVED {OUT_BLEND} ({size_mb:.2f} MB) — 0% GPU used!", flush=True)


if __name__ == "__main__":
    main()
