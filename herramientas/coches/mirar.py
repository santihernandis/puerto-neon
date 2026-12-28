# mirar.py modelo.glb salida: medidas, materiales, piezas y dos fotos (salida_0.png y salida_1.png)
import bpy,sys
from mathutils import Vector
f,o=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); bpy.context.view_layer.update()
ms=[x for x in bpy.data.objects if x.type=='MESH']
P=[x.matrix_world@Vector(c) for x in ms for c in x.bound_box]; a=[min(p[i] for p in P) for i in range(3)]; b=[max(p[i] for p in P) for i in range(3)]
print('MEDIDAS',[round(b[i]-a[i],2) for i in range(3)])
d={}
for x in ms: d.setdefault(x.data.materials[0].name if x.data.materials else '-',[]).append(x.name)
for k,v in d.items(): print(' ',k,':',' '.join(v)[:420])
T=bpy.data.objects.new('t',None); s=bpy.context.scene; s.collection.objects.link(T); T.location=[(a[i]+b[i])/2 for i in range(3)]
D=max(b[i]-a[i] for i in range(3)); C=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(C); s.camera=C; C.data.clip_end=D*20; C.data.lens=50
q=C.constraints.new('TRACK_TO'); q.target=T; q.track_axis='TRACK_NEGATIVE_Z'; q.up_axis='UP_Y'
L=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN')); L.data.energy=4; L.rotation_euler=(.7,.3,.5); s.collection.objects.link(L)
s.world=bpy.data.worlds.new('w'); s.world.color=(.6,.6,.65); s.render.engine='BLENDER_WORKBENCH'; s.display.shading.color_type='TEXTURE'; s.display.shading.light='STUDIO'; s.render.resolution_x=640; s.render.resolution_y=400
for i,(x,y,z) in enumerate(((-1.1,1.1,.5),(1.2,-1.0,.6))): C.location=Vector(T.location)+Vector((x,y,z))*D; s.render.filepath=f'{o}_{i}.png'; bpy.ops.render.render(write_still=True)
