# estatua.py entrada.glb salida.bin triángulos [giro_en_grados]: aligera el escaneo de una escultura (sin cambiar su forma),
# le calcula la sombra propia por vértice y lo guarda en binario compacto. Ejecutar con: python3 -I estatua.py …
# Formato: uint32 vértices, uint32 triángulos, float32 ancho, alto (=1) y fondo; int16 posiciones (/32767, en alturas);
# uint8 sombra por vértice (rellenada a par); uint16 índices.
import sys, math, random, struct
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

ent, sal, meta = sys.argv[1], sys.argv[2], int(sys.argv[3])
giro = math.radians(float(sys.argv[4])) if len(sys.argv) > 4 else 0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ent)
bm = bmesh.new()
for o in bpy.context.scene.objects:
    if o.type != 'MESH': continue
    me = o.data.copy(); me.transform(o.matrix_world); bm.from_mesh(me)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bmesh.ops.triangulate(bm, faces=bm.faces)
me = bpy.data.meshes.new('e'); bm.to_mesh(me); bm.free()
ob = bpy.data.objects.new('e', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
n0 = len(me.polygons)
if n0 > meta:
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = meta / n0; m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=m.name)
me = ob.data
me.transform(Matrix.Rotation(giro, 4, 'Z'))
co = [v.co.copy() for v in me.vertices]
mn = Vector([min(c[i] for c in co) for i in range(3)]); mx = Vector([max(c[i] for c in co) for i in range(3)])
H = mx.z - mn.z; cx, cy = (mn.x + mx.x) / 2, (mn.y + mx.y) / 2
co = [Vector(((c.x - cx) / H, (c.y - cy) / H, (c.z - mn.z) / H)) for c in co]
tris = [list(p.vertices) for p in me.polygons if len(p.vertices) == 3]
for v, c in zip(me.vertices, co): v.co = c
me.update()
nor = [v.normal.copy() for v in me.vertices]
arbol = BVHTree.FromPolygons(co, tris)
random.seed(7)
dirs = []
while len(dirs) < 64:
    d = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1)))
    if .1 < d.length <= 1: dirs.append(d.normalized())
ao = []
for c, n in zip(co, nor):
    tot = hit = 0.0
    for d in dirs:
        k = d.dot(n)
        if k <= .05: continue
        tot += k
        r = arbol.ray_cast(c + n * .003, d, .22)
        if r[0] is not None: hit += k * (1 - .5 * r[3] / .22)
    ao.append(1 - (hit / tot if tot else 0))
ancho = max(c.x for c in co) - min(c.x for c in co); fondo = max(c.y for c in co) - min(c.y for c in co)
q = lambda v: max(-32767, min(32767, int(round(v * 32767))))
with open(sal, 'wb') as f:
    f.write(struct.pack('<IIfff', len(co), len(tris), ancho, 1.0, fondo))
    # de Z arriba (Blender) a Y arriba (three): (x, z, -y)
    for c in co: f.write(struct.pack('<hhh', q(c.x), q(c.z), q(-c.y)))
    f.write(bytes(int(max(0, min(1, a)) * 255) for a in ao))
    if len(co) % 2: f.write(b'\0')
    if (20 + len(co) * 6 + len(co) + len(co) % 2) % 2: f.write(b'\0')
    for t in tris: f.write(struct.pack('<HHH', *t))
print(sal, 'vértices', len(co), 'triángulos', len(tris), 'de', n0, 'ancho %.2f fondo %.2f' % (ancho, fondo))
