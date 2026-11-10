"""Renders the try-on head: Blender's CC0 'Head (Sculpting) - Realistic' base mesh, front view,
warm skin with the site's violet rim light, transparent background.

blender -b --factory-startup --python blender/render_head.py -- <bundle.blend> <out.png> [percent] [samples]
"""
import bpy, math, sys
from mathutils import Vector

def log(*a):
    print("HEAD:", *a, flush=True)

argv = sys.argv[sys.argv.index("--") + 1:]
BUNDLE, OUT = argv[0], argv[1]
PCT = int(argv[2]) if len(argv) > 2 else 100
SAMPLES = int(argv[3]) if len(argv) > 3 else 64

scn = bpy.context.scene
for o in list(scn.objects):
    bpy.data.objects.remove(o, do_unlink=True)
log("cleared")

with bpy.data.libraries.load(BUNDLE, link=False) as (src, dst):
    dst.collections = ["Head (Sculpting) - Realistic"]
col = dst.collections[0]
scn.collection.children.link(col)
objs = [o for o in col.all_objects if o is not None]
log("loaded", [(o.name, o.type, len(o.data.polygons) if o.type == "MESH" else 0, [m.type for m in o.modifiers]) for o in objs])

for o in objs:
    o.hide_render = False
    for m in o.modifiers:
        if m.type == "MULTIRES":
            m.levels = 0
            m.render_levels = min(1, m.total_levels)
        if m.type == "SUBSURF":
            m.levels = 0
            m.render_levels = min(1, m.render_levels)

def mat(name, base, rough, sss=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*base, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.2)
    b.inputs["Subsurface Scale"].default_value = 0.01
    b.inputs["Coat Weight"].default_value = coat
    return m

SKIN = mat("Head_Skin", (0.3, 0.18, 0.13), 0.5, sss=0.2)
HAIR = mat("Head_Hair", (0.014, 0.011, 0.012), 0.78)
EYE = mat("Head_Eye", (0.02, 0.016, 0.018), 0.08, coat=1.0)
for o in objs:
    if o.type != "MESH":
        continue
    o.data.materials.clear()
    o.data.materials.append(EYE if "eye" in o.name.lower() else SKIN)
log("materials")

# Frame the head: bounds of every mesh (update first: the bundle places the head off to the side,
# and matrix_world is stale until the scene is evaluated)
bpy.context.view_layer.update()
pts =[o.matrix_world @ Vector(c) for o in objs if o.type == "MESH" for c in o.bound_box]
lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
size = hi - lo
centre = (lo + hi) / 2
log("bounds", tuple(round(v, 3) for v in lo), tuple(round(v, 3) for v in hi))


# --- Hair: a short black cap grown from the head's own surface, plus a samurai topknot ---
import bmesh
head = next(o for o in objs if o.name == "GEO-head_sculpting_realistic")
dg = bpy.context.evaluated_depsgraph_get()
for m in head.modifiers:
    if m.type == "MULTIRES": m.levels = min(2, m.total_levels)
dg.update()
cap_me = bpy.data.meshes.new_from_object(head.evaluated_get(dg))
for m in head.modifiers:
    if m.type == "MULTIRES": m.levels = 0
cap = bpy.data.objects.new("Head_HairCap", cap_me)
HAIR_CAP = False  # from the front the side hair only read as stray marks; the shaved crown + topknot reads cleanly
if HAIR_CAP: scn.collection.objects.link(cap)
cap.matrix_world = head.matrix_world.copy()
bm = bmesh.new(); bm.from_mesh(cap_me)
mw = head.matrix_world
cx, yf, yb, ztop = centre.x, lo.y, hi.y, hi.z
def hair_z(v):
    p = mw @ v.co
    t = min(1.0, max(0.0, (p.y - yf) / (yb - yf)))
    side = min(1.0, abs(p.x - cx) / (size.x * 0.5))
    # metres below the crown: ~5 cm at the forehead, down to the nape at the back, a little lower at the temples
    return ztop - (0.05 + 0.12 * t ** 1.4 + 0.02 * side ** 2)
def shaved(v):
    # sakayaki: the crown is shaved from the forehead back; hair stays on the sides and back
    p = mw @ v.co
    t = (p.y - yf) / (yb - yf)
    side = abs(p.x - cx) / (size.x * 0.5)
    return t < 0.62 and side < 0.62
keep = {v for v in bm.verts if (mw @ v.co).z > hair_z(v) and not shaved(v)}
bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(v in keep for v in f.verts)], context="FACES")
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
for v in bm.verts:
    v.co += v.normal * 0.0035 / head.matrix_world.to_scale().x
bm.to_mesh(cap_me); bm.free()
for p in cap_me.polygons: p.use_smooth = True
sol = cap.modifiers.new("Thick", "SOLIDIFY"); sol.thickness = 0.004; sol.offset = 1
cap.data.materials.clear(); cap.data.materials.append(HAIR)
for p in cap_me.polygons: p.material_index = 0
# topknot (chonmage): a small bound tail lying forward over the crown
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.013, depth=0.07, location=(cx, yf + (yb - yf) * 0.48, ztop + 0.002))
knot = bpy.context.object; knot.name = "Head_Topknot"; knot.rotation_euler = (math.radians(80), 0, 0)
bpy.ops.object.shade_smooth(); knot.data.materials.append(HAIR)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.017, location=(cx, yf + (yb - yf) * 0.6, ztop - 0.008))
bun = bpy.context.object; bun.name = "Head_TopknotBase"; bpy.ops.object.shade_smooth(); bun.data.materials.append(HAIR)
log("hair", len(cap_me.polygons))

w = bpy.data.worlds.new("Head_World"); w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0.03, 0.02, 0.04, 1); bg.inputs["Strength"].default_value = 0.15
scn.world = w

tg = bpy.data.objects.new("Head_Target", None); scn.collection.objects.link(tg); tg.location = centre
H = max(size.x, size.z)
def area(name, off, energy, color, sz):
    L = bpy.data.lights.new(name, "AREA"); L.energy = energy; L.color = color; L.size = sz * H
    o = bpy.data.objects.new(name, L); o.location = centre + Vector(off) * H; scn.collection.objects.link(o)
    c = o.constraints.new("TRACK_TO"); c.target = tg; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
k = H * H  # light energy scales with distance squared
area("Key", (-1.3, -2.0, 1.1), 110 * k, (1, 0.84, 0.7), 1.2)
area("Fill", (1.5, -1.8, 0.0), 30 * k, (0.8, 0.7, 1), 1.6)
area("RimL", (-1.8, 1.3, 0.5), 700 * k, (0.62, 0.32, 1), 0.6)
area("RimR", (1.8, 1.3, 0.5), 700 * k, (0.62, 0.32, 1), 0.6)
area("Top", (0, 0.3, 2.2), 70 * k, (1, 0.92, 0.85), 1.0)

# Front camera (faces -Y), framed on the whole head and neck
cd = bpy.data.cameras.new("Head_Cam"); cd.lens = 85; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36
cam = bpy.data.objects.new("Head_Cam", cd); scn.collection.objects.link(cam)
frame_h = size.z * 1.08
dist = frame_h * cd.lens / cd.sensor_height
cam.location = (centre.x, lo.y - dist, centre.z)
cam.rotation_euler = (math.radians(90), 0, 0)
scn.camera = cam
log("camera", tuple(round(v, 3) for v in cam.location))

r = scn.render
r.engine = "CYCLES"
scn.cycles.samples = SAMPLES; scn.cycles.use_denoising = True
r.resolution_x, r.resolution_y, r.resolution_percentage = 800, int(800 * size.z * 1.08 / max(size.x * 1.15, 1e-6)), PCT
r.film_transparent = True
r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"
scn.view_settings.view_transform = "AgX"
r.filepath = OUT
log("rendering", r.resolution_x, r.resolution_y)
bpy.ops.render.render(write_still=True)
log("done", OUT)
