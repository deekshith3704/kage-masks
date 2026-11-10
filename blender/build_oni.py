"""Builds the KAGE Murasaki Oni mask scene procedurally (run inside Blender).

exec(open(r"C:/Users/LUCKY/Desktop/c-w/blender/build_oni.py").read())
"""
import bpy, bmesh, math
from mathutils import Vector

# ---------------------------------------------------------------- scene
if "KAGE_Oni" in bpy.data.scenes:
    old = bpy.data.scenes["KAGE_Oni"]
    for o in list(old.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.scenes.remove(old)
for m in [m for m in bpy.data.materials if m.name.startswith("Oni_")]:
    bpy.data.materials.remove(m)
scn = bpy.data.scenes.new("KAGE_Oni")
bpy.context.window.scene = scn
col = scn.collection
root = bpy.data.objects.new("Oni_Root", None); col.objects.link(root)

# ---------------------------------------------------------------- face shape
A_TAB = [(-1.35, 0.32), (-1.1, 0.58), (-0.7, 0.84), (-0.2, 0.98), (0.3, 1.0), (0.8, 0.94), (1.12, 0.82)]
def half_w(z):
    if z <= A_TAB[0][0]: return A_TAB[0][1]
    for (z0, a0), (z1, a1) in zip(A_TAB, A_TAB[1:]):
        if z <= z1:
            t = (z - z0) / (z1 - z0); t = t * t * (3 - 2 * t)
            return a0 + (a1 - a0) * t
    return A_TAB[-1][1]

def gauss(x, z, cx, cz, sx, sz, amp, ang=0.0):
    dx, dz = x - cx, z - cz
    c, s = math.cos(ang), math.sin(ang)
    a = dx * c + dz * s; b = -dx * s + dz * c
    return amp * math.exp(-(a / sx) ** 2 - (b / sz) ** 2)

MZ, MRX = -0.7, 0.6
def mouth_d(x, z):
    # snarl: taller in the middle, upper lip lifted
    rz = 0.15 + 0.13 * max(0.0, 1 - (x / MRX) ** 2)
    return math.sqrt((x / MRX) ** 2 + ((z - MZ) / rz) ** 2)

EX, EZ = 0.37, 0.2
def H(x, z):
    u = max(-1.0, min(1.0, x / half_w(z)))
    h = 0.6 * max(0.0, 1 - u * u) ** 0.5 * (1 - 0.18 * ((z + 0.1) / 1.3) ** 2)
    for s in (-1, 1):
        h += gauss(x, z, s * 0.36, 0.46, 0.33, 0.1, 0.27, s * math.radians(24))    # heavy angry brows
        h += gauss(x, z, s * 0.62, 0.62, 0.12, 0.08, 0.06, s * math.radians(35))   # brow tips
        h += gauss(x, z, s * EX, EZ, 0.2, 0.12, -0.16)                              # deep eye sockets
        h += gauss(x, z, s * 0.17, -0.33, 0.1, 0.08, 0.13)                          # flared nostrils
        h += gauss(x, z, s * 0.62, -0.14, 0.2, 0.22, 0.12)                          # cheekbones
        h += gauss(x, z, s * 0.4, -0.38, 0.05, 0.22, 0.07, s * math.radians(-35))   # snarl fold
        h += gauss(x, z, s * 0.5, -0.5, 0.05, 0.2, 0.05, s * math.radians(-28))     # second fold
        h += gauss(x, z, s * 0.28, 0.86, 0.18, 0.12, 0.05)                          # forehead knots
    h += gauss(x, z, 0, -0.1, 0.16, 0.3, 0.24)     # nose
    h += gauss(x, z, 0, 0.15, 0.09, 0.2, 0.07)     # bridge
    h += gauss(x, z, 0, 0.42, 0.06, 0.16, 0.11)    # frown knot
    h += gauss(x, z, 0, -1.1, 0.24, 0.14, 0.08)    # chin
    # forehead wrinkles
    if z > 0.6:
        h += 0.01 * math.sin((z - 0.6) * 38) * min(1, (z - 0.6) * 4) * max(0, 1 - (z - 0.6) / 0.45) * max(0, 1 - (x / 0.8) ** 2)
    d = mouth_d(x, z)
    h += 0.11 * math.exp(-((d - 1.02) / 0.22) ** 2)        # lips
    if d < 1.0:
        h -= 0.3 * (1 - d * d)                              # gentle cavity (no solidify spikes)
    return h

NU, NV = 150, 210
ZB, ZT = -1.35, 1.22
me = bpy.data.meshes.new("Oni_Face"); bm = bmesh.new()
grid = []
for j in range(NV + 1):
    v = j / NV
    row = []
    for i in range(NU + 1):
        u = -1 + 2 * i / NU
        z = ZB + 0.1 * u * u + v * ((ZT - 0.5 * u * u) - (ZB + 0.1 * u * u))
        x = u * half_w(z)
        row.append(bm.verts.new((x, -H(x, z), z)))
    grid.append(row)
for j in range(NV):
    for i in range(NU):
        f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
        c = f.calc_center_median()
        f.material_index = 1 if mouth_d(c.x, c.z) < 0.86 else 0
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
face = bpy.data.objects.new("Oni_Face", me); col.objects.link(face); face.parent = root
mid = me.polygons[(NV // 2) * NU + NU // 2]
if mid.normal.y > 0: me.flip_normals()
sol = face.modifiers.new("Thickness", "SOLIDIFY"); sol.thickness = 0.06; sol.offset = 1
face.modifiers.new("Subsurf", "SUBSURF").levels = 1

# ---------------------------------------------------------------- horns
def bez(p, t):
    m = 1 - t
    return p[0] * m**3 + p[1] * 3 * m * m * t + p[2] * 3 * m * t * t + p[3] * t**3

def tube(name, P, r0, ridges=0.0, R=28, N=90):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for k in range(N + 1):
        t = k / N
        p = bez(P, t); tan = (bez(P, min(1, t + 1e-3)) - bez(P, max(0, t - 1e-3))).normalized()
        side = tan.cross(Vector((0, 1, 0))).normalized(); up = side.cross(tan).normalized()
        r = (r0 * (1 - t) ** 0.85 + 0.006) * (1 + ridges * math.sin(t * 46) * (1 - t))
        rings.append([bm.verts.new(p + (side * math.cos(a) + up * math.sin(a)) * r)
                      for a in (2 * math.pi * q / R for q in range(R))])
    for a, b in zip(rings, rings[1:]):
        for q in range(R): bm.faces.new((a[q], a[(q + 1) % R], b[(q + 1) % R], b[q]))
    bm.faces.new(list(reversed(rings[0])))
    tip = bm.verts.new(bez(P, 1.0) + (bez(P, 1.0) - bez(P, 0.98)).normalized() * 0.015)
    for q in range(R): bm.faces.new((rings[-1][q], rings[-1][(q + 1) % R], tip))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.parent = root
    return o

for s in (-1, 1):
    x0, z0 = s * 0.46, 0.92
    y0 = -H(x0, z0) + 0.1
    tube(f"Oni_Horn_{s}", [Vector((x0, y0, z0)), Vector((s * 0.74, y0 + 0.02, 1.38)),
                           Vector((s * 1.05, y0 + 0.12, 1.7)), Vector((s * 0.92, y0 + 0.26, 2.12))], 0.2, ridges=0.05)

# ---------------------------------------------------------------- eyes
for s in (-1, 1):
    ex = s * EX
    y = -H(ex, EZ)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=(ex, y - 0.01, EZ - 0.01))
    e = bpy.context.object; e.name = f"Oni_Eye_{s}"; e.scale = (0.2, 0.12, 0.12); e.rotation_euler.y = s * math.radians(-20)
    bpy.ops.object.shade_smooth(); e.parent = root
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=(ex, y - 0.125, EZ - 0.01))
    p = bpy.context.object; p.name = f"Oni_Pupil_{s}"; p.scale = (0.035, 0.012, 0.095)
    bpy.ops.object.shade_smooth(); p.parent = root

# ---------------------------------------------------------------- teeth & tusks
def cone(name, base, tipdir, length, r):
    tipdir = Vector(tipdir).normalized()
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=0.003, depth=length, location=base + tipdir * (length / 2))
    o = bpy.context.object; o.name = name
    o.rotation_euler = Vector((0, 0, 1)).rotation_difference(tipdir).to_euler()
    bpy.ops.object.shade_smooth(); o.parent = root
    return o

top_z = lambda x: MZ + (0.15 + 0.13 * max(0.0, 1 - (x / MRX) ** 2)) * math.sqrt(max(0, 1 - (x / MRX) ** 2))
for k in range(7):
    x = -0.33 + k * 0.11
    zt = top_z(x) - 0.01
    cone("Oni_Tooth_Upper", Vector((x, -H(x, zt - 0.06) - 0.04, zt)), (0, -0.15, -1), 0.14, 0.05)
for s in (-1, 1):
    x = s * 0.27
    zt = top_z(x) - 0.01
    cone("Oni_Fang_Upper", Vector((x, -H(x, zt - 0.08) - 0.05, zt)), (s * 0.08, -0.2, -1), 0.24, 0.055)
    xb = s * 0.42
    cone("Oni_Tusk_Lower", Vector((xb, -H(xb, MZ - 0.1) - 0.06, MZ - 0.12)), (s * 0.3, -0.25, 1), 0.48, 0.075)

# ---------------------------------------------------------------- materials
def principled(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]

LAQ, nt, b = principled("Oni_Lacquer_Violet")
b.inputs["Base Color"].default_value = (0.2, 0.04, 0.5, 1); b.inputs["Roughness"].default_value = 0.42
b.inputs["Coat Weight"].default_value = 0.8; b.inputs["Coat Roughness"].default_value = 0.18
gold = nt.nodes.new("ShaderNodeBsdfPrincipled")
gold.inputs["Base Color"].default_value = (1.0, 0.72, 0.32, 1); gold.inputs["Metallic"].default_value = 1
gold.inputs["Roughness"].default_value = 0.3
gold.inputs["Emission Color"].default_value = (1, 0.65, 0.25, 1); gold.inputs["Emission Strength"].default_value = 0.6
tc = nt.nodes.new("ShaderNodeTexCoord")
noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 2.0; noise.inputs["Detail"].default_value = 3
mixv = nt.nodes.new("ShaderNodeMix"); mixv.data_type = "VECTOR"; mixv.inputs["Factor"].default_value = 0.45
vor = nt.nodes.new("ShaderNodeTexVoronoi"); vor.feature = "DISTANCE_TO_EDGE"; vor.inputs["Scale"].default_value = 1.1
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
ramp.color_ramp.elements[1].position = 0.014; ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
mixs = nt.nodes.new("ShaderNodeMixShader")
L = nt.links.new
L(tc.outputs["Object"], mixv.inputs["A"]); L(tc.outputs["Object"], noise.inputs["Vector"])
L(noise.outputs["Color"], mixv.inputs["B"]); L(mixv.outputs["Result"], vor.inputs["Vector"])
L(vor.outputs["Distance"], ramp.inputs["Fac"]); L(ramp.outputs["Color"], mixs.inputs["Fac"])
L(b.outputs["BSDF"], mixs.inputs[1]); L(gold.outputs["BSDF"], mixs.inputs[2])
L(mixs.outputs["Shader"], nt.nodes["Material Output"].inputs["Surface"])

MOUTH, _, b = principled("Oni_Mouth")
b.inputs["Base Color"].default_value = (0.04, 0.0, 0.01, 1); b.inputs["Roughness"].default_value = 0.7
b.inputs["Emission Color"].default_value = (1, 0.06, 0.15, 1); b.inputs["Emission Strength"].default_value = 1.2

GOLD, _, b = principled("Oni_Gold")
b.inputs["Base Color"].default_value = (1.0, 0.74, 0.36, 1); b.inputs["Metallic"].default_value = 1; b.inputs["Roughness"].default_value = 0.32

EYE, _, b = principled("Oni_Eye_Glow")
b.inputs["Base Color"].default_value = (1, 0.8, 0.35, 1); b.inputs["Roughness"].default_value = 0.12
b.inputs["Emission Color"].default_value = (1, 0.6, 0.18, 1); b.inputs["Emission Strength"].default_value = 14

PUP, _, b = principled("Oni_Pupil")
b.inputs["Base Color"].default_value = (0.01, 0.005, 0.01, 1); b.inputs["Roughness"].default_value = 0.1

IVORY, _, b = principled("Oni_Ivory")
b.inputs["Base Color"].default_value = (0.9, 0.84, 0.72, 1); b.inputs["Roughness"].default_value = 0.35

def setm(o, *ms):
    o.data.materials.clear()
    for m in ms: o.data.materials.append(m)
for o in col.objects:
    n = o.name
    if n == "Oni_Face": setm(o, LAQ, MOUTH)
    elif n.startswith("Oni_Horn") or n.startswith("Oni_Tusk"): setm(o, GOLD)
    elif n.startswith("Oni_Eye"): setm(o, EYE)
    elif n.startswith("Oni_Pupil"): setm(o, PUP)
    elif n.startswith(("Oni_Tooth", "Oni_Fang")): setm(o, IVORY)

# ---------------------------------------------------------------- world, lights, camera
w = bpy.data.worlds.get("Oni_World") or bpy.data.worlds.new("Oni_World"); w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.06, 0.03, 0.09, 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0
scn.world = w
tg = bpy.data.objects.new("Oni_LightTarget", None); col.objects.link(tg); tg.location = (0, 0, 0.3)
def area(name, loc, energy, color, size):
    Ld = bpy.data.lights.new(name, "AREA"); Ld.energy = energy; Ld.color = color; Ld.size = size
    o = bpy.data.objects.new(name, Ld); o.location = loc; col.objects.link(o)
    c = o.constraints.new("TRACK_TO"); c.target = tg; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
area("Oni_Key_Gold", (-3.5, -6, 5), 1100, (1, 0.84, 0.64), 5)
area("Oni_Rim_Violet_L", (-4.5, 3.5, 2.5), 4500, (0.6, 0.3, 1), 3)
area("Oni_Rim_Violet_R", (4.5, 3.5, 2.5), 4500, (0.6, 0.3, 1), 3)
area("Oni_Fill_Red", (3.5, -5, -2.5), 500, (1, 0.25, 0.3), 4)

cd = bpy.data.cameras.new("Oni_Cam"); cd.lens = 85
cam = bpy.data.objects.new("Oni_Cam", cd); col.objects.link(cam)
cam.location = (0, -11, 0.45); cam.rotation_euler = (math.radians(90), 0, 0)
scn.camera = cam

r = scn.render
r.engine = "BLENDER_EEVEE"; r.resolution_x = 1000; r.resolution_y = 1250; r.film_transparent = True
scn.view_settings.view_transform = "AgX"; scn.view_settings.look = "AgX - Punchy"
scn.eevee.taa_render_samples = 64
try: scn.eevee.use_raytracing = True
except Exception: pass

# ---------------------------------------------------------------- turntable (-40deg -> +40deg)
scn.frame_start, scn.frame_end = 1, 33
root.rotation_euler.z = math.radians(-40); root.keyframe_insert("rotation_euler", index=2, frame=1)
root.rotation_euler.z = math.radians(40); root.keyframe_insert("rotation_euler", index=2, frame=33)
try:
    for fc in root.animation_data.action.layers[0].strips[0].channelbag(root.animation_data.action_slot).fcurves:
        for k in fc.keyframe_points: k.interpolation = "LINEAR"
except Exception:
    for fc in root.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation = "LINEAR"
r.image_settings.file_format = "WEBP"; r.image_settings.color_mode = "RGBA"; r.image_settings.quality = 82
r.resolution_percentage = 100
r.filepath = r"C:/Users/LUCKY/Desktop/c-w/public/oni-mask/m_##"
