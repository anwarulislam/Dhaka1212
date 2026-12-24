"""Build /Game/Compare/Dhaka with the two baked comparison scenes.

Run after export-scene.mjs. Validate the input without Unreal using
python3 experiments/old-dhaka/import_unreal.py --check
To import, launch UnrealEditor with DhakaCompare.uproject and
-ExecutePythonScript="/absolute/path/to/import_unreal.py" -unattended -nop4
"""
import json
from pathlib import Path
import struct
import sys

try:
    import unreal as ue
except ImportError:
    ue = None


PROJECT = (Path(ue.Paths.convert_relative_path_to_full(ue.Paths.project_dir())).resolve()
           if ue else Path(__file__).resolve().parent / "Unreal")
ASSETS = PROJECT.parents[2] / "tmp/compare12/assets"
MAP = "/Game/Compare/Dhaka"
TAGS = ("Street", "Tea")


def require(condition, reason):
    if not condition:
        raise RuntimeError(reason)


def source(tag):
    return ASSETS / (tag.lower() + ".glb")


def read_scene(path):
    """Read only the embedded JSON. Interchange reads the actual geometry."""
    with path.open("rb") as f:
        magic, version, length, size, kind = struct.unpack("<4sIII4s", f.read(20))
        require((magic, version, kind) == (b"glTF", 2, b"JSON") and
                length == path.stat().st_size and size <= length - 20, f"Invalid GLB: {path}")
        data = json.loads(f.read(size))
        size, kind = struct.unpack("<I4s", f.read(8))
        require(kind == b"BIN\x00" and size + f.tell() == length, f"Invalid binary chunk: {path}")
    require(len(data["meshes"]) == 1, f"{path} must contain one baked mesh")
    names = [m["name"] for m in data["materials"]]
    require(len(set(names)) == len(names), "Imported material names must be unique")
    bounds = []
    indices = set()
    triangles = 0
    for part in data["meshes"][0]["primitives"]:
        attrs = part["attributes"]
        require(part.get("mode", 4) == 4 and {"POSITION", "NORMAL", "COLOR_0", "TEXCOORD_0"} <= attrs.keys(),
                f"{path} expects triangles with baked positions, normals, colors and UVs")
        position = data["accessors"][attrs["POSITION"]]
        bounds.extend((position["min"], position["max"]))
        count = data["accessors"][part["indices"]]["count"] if "indices" in part else position["count"]
        require(count and count % 3 == 0, f"Invalid triangle count: {path}")
        triangles += count // 3
        indices.add(part["material"])
    for index in indices:
        m = data["materials"][index]
        base = m["pbrMetallicRoughness"].get("baseColorTexture")
        require(m.get("emissiveTexture", base) == base, "Expected the same image for glow and albedo")
        for ref in (base, m.get("normalTexture")):
            if ref is not None:
                tex = data["textures"][ref["index"]]
                image = data["images"][tex["source"]]
                require("bufferView" in image and image["mimeType"] in ("image/png", "image/jpeg"),
                        f"Expected an embedded texture in {path}")
    # glTF +Y up and -Z camera forward in metres to UE +Z up and +X forward in cm.
    target = box([(-100*z, 100*x, 100*y) for x, y, z in bounds])
    return data, {"bounds_cm": target, "materials": len(indices), "triangles": triangles}


def box(points):
    return [tuple(fn(axis) for axis in zip(*points)) for fn in (min, max)]


def alignment(imports, stats):
    # UE import settings can change the front axis. Resolve one shared yaw
    # from both sets of bounds, including their *offset* from the origin.
    fits = []
    for yaw, c, s in ((0, 1, 0), (90, 0, 1), (-90, 0, -1), (180, -1, 0)):
        errors = []
        for tag, bounds in imports.items():
            rotated = box([(c*x-s*y, s*x+c*y, z) for x, y, z in bounds])
            for a, b in zip(rotated, stats[tag]["bounds_cm"]):
                errors.extend(abs(i-j) for i, j in zip(a, b))
        fits.append((max(errors), yaw))
    fits.sort()
    require(fits[0][0] < 2 and fits[1][0] > 2, f"Unexpected or ambiguous GLB axis/scale (cm): {fits}")
    return fits[0][1]


def import_assets(tag):
    # Explicitly keep colors on reimport. No Nanite, collision, or costly
    # lightmap repacking for the dynamically lit reference scene.
    pipeline = ue.InterchangeGenericAssetsPipeline()
    meshes = pipeline.get_editor_property("mesh_pipeline")
    for prop, value in (("import_static_meshes", True), ("collision", False),
                        ("build_nanite", False), ("generate_lightmap_u_vs", False),
                        ("combine_static_meshes_behavior", ue.InterchangeCombineStaticMeshesBehavior.ALL)):
        meshes.set_editor_property(prop, value)
    common = pipeline.get_editor_property("common_meshes_properties")
    common.set_editor_property("vertex_color_import_option", ue.InterchangeVertexColorImportOption.IVCIO_REPLACE)
    common.set_editor_property("keep_sections_separate", True)
    # Repeated roadway texture coordinates exceed 128 tiles. Quantizing to
    # half floats here can shift those UVs by over 60 texels in a 1K map.
    common.set_editor_property("use_full_precision_u_vs", True)
    common.set_editor_property("recompute_normals", False)
    common.set_editor_property("recompute_tangents", True)
    materials = pipeline.get_editor_property("material_pipeline")
    # Preserve the named GLB mesh slots. Generating Interchange materials
    # here causes 5.9's legacy MF_Default_Body to reject AlphaMode. We
    # construct the final shader for every slot in set_material below.
    materials.set_editor_property("import_materials", False)
    images = materials.get_editor_property("texture_pipeline")
    images.set_editor_property("import_textures", True)
    # These are named, embedded 2D images, including a 4096 x 5120 atlas
    # and narrow Bangla signs. The numeric suffixes are IDs, not UDIMs.
    images.set_editor_property("allow_non_power_of_two", True)
    images.set_editor_property("detect_long_lat_cubemap", False)
    images.set_editor_property("import_udi_ms", False)
    params = ue.ImportAssetParameters()
    params.set_editor_property("is_automated", True)
    params.set_editor_property("replace_existing", True)
    params.set_editor_property("override_pipelines", [ue.SoftObjectPath(pipeline.get_path_name())])
    manager = ue.InterchangeManager.get_interchange_manager_scripted()
    payload = ue.InterchangeManager.create_source_data(str(source(tag)))
    assets = manager.import_asset("/Game/Compare/" + tag, payload, params) or []
    models = [a for a in assets if isinstance(a, ue.StaticMesh)]
    require(len(models) == 1, f"{tag}: expected a single imported static mesh, got {len(models)}")
    return models[0], [a for a in assets if isinstance(a, ue.Texture2D)]


def set_material(tag, spec, data, textures, original):
    """Build a lit material explicitly so COLOR_0 always modulates the atlas."""
    api = ue.MaterialEditingLibrary
    folder = "/Game/Compare/" + tag + "/Shaders"
    name = "M_" + spec["name"]
    path = folder + "/" + name
    if ue.EditorAssetLibrary.does_asset_exist(path):
        mat = ue.EditorAssetLibrary.load_asset(path)
        require(isinstance(mat, ue.Material), f"Unexpected asset at {path}")
        api.delete_all_material_expressions(mat)
    else:
        mat = ue.AssetToolsHelpers.get_asset_tools().create_asset(name, folder, ue.Material, ue.MaterialFactoryNew())
        require(mat, f"Could not create {path}")
    alpha = spec.get("alphaMode", "OPAQUE")
    mat.set_editor_property("blend_mode", {"OPAQUE": ue.BlendMode.BLEND_OPAQUE, "MASK": ue.BlendMode.BLEND_MASKED,
                                           "BLEND": ue.BlendMode.BLEND_TRANSLUCENT}[alpha])
    mat.set_editor_property("two_sided", spec.get("doubleSided", False))
    mat.set_editor_property("opacity_mask_clip_value", spec.get("alphaCutoff", .5))

    def node(kind, x, y, **props):
        expr = api.create_material_expression(mat, kind, x, y)
        for k, value in props.items():
            expr.set_editor_property(k, value)
        return expr

    def output(expr, prop):
        require(api.connect_material_property(expr, "", prop), f"{name}: failed to connect {prop}")

    def multiply(a, b, x, y, channel=""):
        result = node(ue.MaterialExpressionMultiply, x, y)
        require(api.connect_material_expressions(a, "", result, "A") and
                api.connect_material_expressions(b, channel, result, "B"), f"{name}: failed multiply")
        return result

    def sample(ref, normal=False):
        tex = data["textures"][ref["index"]]
        image = data["images"][tex["source"]]
        key = tex.get("name") or image["name"]
        matches = [t for t in textures if key.lower() in t.get_name().lower()]
        # Some Interchange naming presets use generated image names. In that
        # case use the original slot's own references, never the file order.
        if not matches and original:
            candidates = api.get_material_used_textures(original)
            matches = [t for t in candidates if isinstance(t, ue.Texture2D)
                       and t.get_path_name().startswith("/Game/Compare/" + tag + "/")
                       and (t.get_editor_property("compression_settings") ==
                            ue.TextureCompressionSettings.TC_NORMALMAP) == normal]
        require(len(matches) == 1, f"{name}: expected one {key} in {[t.get_name() for t in textures]}")
        texture = matches[0]
        sampler = data["samplers"][tex["sampler"]] if "sampler" in tex else {}
        wrap = {10497: ue.TextureAddress.TA_WRAP, 33071: ue.TextureAddress.TA_CLAMP, 33648: ue.TextureAddress.TA_MIRROR}
        for axis, field in (("address_x", "wrapS"), ("address_y", "wrapT")):
            texture.set_editor_property(axis, wrap[sampler.get(field, 10497)])
        # Follow the glTF slot instead of guessing from the image's hue.
        encoding = ue.TextureCompressionSettings
        texture.set_editor_property("compression_settings", encoding.TC_NORMALMAP if normal else encoding.TC_DEFAULT)
        if normal:
            texture.set_editor_property("flip_green_channel", True)
        texture.set_editor_property("srgb", not normal)
        texture.set_editor_property("virtual_texture_streaming", False)
        mode = ue.MaterialSamplerType
        return node(ue.MaterialExpressionTextureSample, -670, 810 if normal else 40,
                    texture=texture, sampler_type=mode.SAMPLERTYPE_NORMAL if normal else mode.SAMPLERTYPE_COLOR)

    pbr = spec["pbrMetallicRoughness"]
    red, green, blue, opacity = pbr.get("baseColorFactor", [1, 1, 1, 1])
    color = node(ue.MaterialExpressionVertexColor, -1120, -400)
    tint = node(ue.MaterialExpressionConstant3Vector, -1120, -160, constant=ue.LinearColor(red, green, blue, 1))
    color = multiply(color, tint, -845, -300)
    atlas = None
    if "baseColorTexture" in pbr:
        atlas = sample(pbr["baseColorTexture"])
        color = multiply(color, atlas, -360, -200)
    prop = ue.MaterialProperty
    output(color, prop.MP_BASE_COLOR)
    output(node(ue.MaterialExpressionConstant, -350, 30, r=float(pbr.get("metallicFactor", 1))), prop.MP_METALLIC)
    output(node(ue.MaterialExpressionConstant, -350, 175, r=float(pbr.get("roughnessFactor", 1))), prop.MP_ROUGHNESS)
    if alpha != "OPAQUE":
        amount = node(ue.MaterialExpressionConstant, -670, 420, r=float(opacity))
        if atlas:
            amount = multiply(amount, atlas, -350, 410, "A")
        output(amount, prop.MP_OPACITY_MASK if alpha == "MASK" else prop.MP_OPACITY)
    if any(spec.get("emissiveFactor", [])):
        glow = node(ue.MaterialExpressionConstant3Vector, -670, 590,
                    constant=ue.LinearColor(*spec["emissiveFactor"], 1))
        if "emissiveTexture" in spec:
            glow = multiply(glow, atlas, -350, 590)
        output(glow, prop.MP_EMISSIVE_COLOR)
    if "normalTexture" in spec:
        normal = sample(spec["normalTexture"], normal=True)
        strength = spec["normalTexture"].get("scale", 1)
        if strength != 1:
            scale = node(ue.MaterialExpressionConstant3Vector, -670, 1120,
                         constant=ue.LinearColor(strength, strength, 1, 1))
            direction = multiply(normal, scale, -350, 850)
            normal = node(ue.MaterialExpressionNormalize, -120, 850)
            require(api.connect_material_expressions(direction, "", normal, ""), "Normal scale failed")
        output(normal, prop.MP_NORMAL)
    errors = api.recompile_material(mat)
    require(not errors, f"{name}: material compilation failed: {errors}")
    return mat


def build_scene(tag, data, stats):
    mesh, textures = import_assets(tag)
    stats["imported_triangles"] = mesh.get_num_triangles(0)
    require(stats["imported_triangles"] > 0, f"{tag}: imported mesh has no geometry")
    require(ue.get_editor_subsystem(ue.StaticMeshEditorSubsystem).has_vertex_colors(mesh),
            f"{tag}: Interchange discarded the vertex colors")
    stats["textures"] = len(textures)
    # Calling SetMaterial per slot rebuilds the complete street 37 times.
    # Edit copies to preserve slot names/UV data and commit them as one edit.
    slots = [s.copy() for s in mesh.get_editor_property("static_materials")]
    assigned = []
    require(len(slots) == stats["materials"], f"{tag}: material slot count changed during import")
    for i, slot in enumerate(slots):
        original = slot.get_editor_property("material_interface")
        names = [str(slot.get_editor_property(p)) for p in ("material_slot_name", "imported_material_slot_name")]
        if original:
            names.append(original.get_name())
        matches = [m for m in data["materials"] if m["name"].lower() in " ".join(names).lower()]
        require(len(matches) == 1, f"{tag}: can't identify source for slot {i} ({names})")
        custom = set_material(tag, matches[0], data, textures, original)
        slot.set_editor_property("material_interface", custom)
        assigned.append(custom)
    mesh.set_editor_property("static_materials", slots)
    require([mesh.get_material(i) for i in range(len(slots))] == assigned,
            f"{tag}: custom material assignment failed")
    if tag == "Tea":
        # The engine's Nanite placeholder renders magenta on a regular mesh.
        # Hide the baked shopkeeper only after the live rig is registered.
        set_material(tag, {"name": "KeeperHidden", "alphaMode": "MASK", "alphaCutoff": .5,
                           "pbrMetallicRoughness": {"baseColorFactor": [0, 0, 0, 0]}},
                     data, textures, None)
    require(ue.EditorAssetLibrary.save_directory("/Game/Compare/" + tag), f"Failed to save {tag}")
    stats["mesh"] = mesh.get_path_name()
    b = mesh.get_bounding_box()
    return mesh, [(v.x, v.y, v.z) for v in (b.min, b.max)]


def build_map(scenes, stats):
    manifest = PROJECT / "Saved/DhakaImport.json"
    manifest.unlink(missing_ok=True)
    models, bounds = {}, {}
    for tag in TAGS:
        models[tag], bounds[tag] = build_scene(tag, scenes[tag], stats[tag])
    yaw = alignment(bounds, stats)
    levels = ue.get_editor_subsystem(ue.LevelEditorSubsystem)
    actors = ue.get_editor_subsystem(ue.EditorActorSubsystem)
    if (PROJECT / "Content/Compare/Dhaka.umap").is_file():
        require(levels.load_level(MAP), "Could not reopen comparison map")
    else:
        require(levels.new_level(MAP), "Could not create comparison map")
    for tag, model in models.items():
        found = [a for a in actors.get_all_level_actors() if isinstance(a, ue.StaticMeshActor) and a.actor_has_tag(tag)]
        require(len(found) < 2, f"Duplicate actors tagged {tag}")
        actor = found[0] if found else actors.spawn_actor_from_class(ue.StaticMeshActor, ue.Vector(0, 0, 0))
        actor.set_actor_label("Dhaka " + tag)
        actor.set_editor_property("tags", [ue.Name(tag)])
        part = actor.get_component_by_class(ue.StaticMeshComponent)
        part.set_mobility(ue.ComponentMobility.MOVABLE)
        part.set_static_mesh(model)
        part.set_collision_enabled(ue.CollisionEnabled.NO_COLLISION)
        actor.set_actor_location_and_rotation(ue.Vector(0, 0, 0), ue.Rotator(yaw=yaw), False, True)
        actor.set_actor_scale3d(ue.Vector(1, 1, 1))
    require(levels.save_current_level(), "Could not save comparison map")
    manifest.parent.mkdir(exist_ok=True)
    manifest.write_text(json.dumps({"map": MAP, "yaw": yaw, "scenes": stats}, indent=2), encoding="utf-8")
    ue.log(f"Dhaka import complete: {manifest}")


def main():
    require((PROJECT / "DhakaCompare.uproject").is_file(), "Run this in the DhakaCompare project only")
    scenes, stats = {}, {}
    for tag in TAGS:
        scenes[tag], stats[tag] = read_scene(source(tag))
    if "--check" in sys.argv:
        print(json.dumps(stats, indent=2))
    else:
        require(ue is not None, "Run in Unreal Editor, or pass --check for GLB input validation only")
        build_map(scenes, stats)


if __name__ == "__main__":
    main()
