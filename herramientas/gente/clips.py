"""Convierte animaciones grabadas de Rocketbox: giro global de cada hueso a 15 imágenes por segundo y sitio de la cadera.
Uso: python3 clips.py <carpeta Rocketbox> <lista de .fbx> <carpeta de salida> <parte>/<partes>"""
import bpy, sys, os, json
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); from huesos import H, C, corto, quat
RB, lista, OUT, parte = sys.argv[1:5]; k, n = map(int, parte.split('/')); os.makedirs(OUT, exist_ok=True); FPS = 15; HH = H[:26]
for f in open(lista).read().splitlines()[k::n]:
    if not f.strip(): continue
    nom = os.path.basename(f).split('.')[0]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f'{RB}/{f}'); sc = bpy.context.scene
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; ac = arm.animation_data.action; f0, f1 = ac.frame_range; fps = sc.render.fps / sc.render.fps_base; dur = (f1 - f0) / fps; N = max(2, round(dur * (30 if '_walk_' in nom or '_run_' in nom else FPS))); pb = {corto(b.name): b for b in arm.pose.bones}
    falta = [h for h in HH if h not in pb]; Q = np.zeros((N + 1, 26, 4)); R = np.zeros((N + 1, 3)); pie = []
    for i in range(N + 1):
        x = f0 + (f1 - f0) * i / N; sc.frame_set(int(x), subframe=x - int(x)); M = arm.matrix_world
        for j, h in enumerate(HH):
            if h in pb: Q[i, j] = quat(C @ np.array((M @ pb[h].matrix).to_3x3()))
            if i and Q[i, j] @ Q[i - 1, j] < 0: Q[i, j] *= -1
        R[i] = C @ np.array((M @ pb['Pelvis'].matrix).translation); pie.append([(C @ np.array((M @ pb[q].matrix).translation)).tolist() for q in ('L Foot', 'R Foot')])
    np.savez_compressed(f'{OUT}/{nom}.npz', Q=Q, R=R, pie=np.array(pie), dur=dur); print('CLIP', nom, 'dur %.2f' % dur, 'avance', (R[-1] - R[0]).round(2), 'alto %.3f' % R[:, 1].mean(), 'falta', falta, 'cierre %.2f' % np.degrees(2 * np.arccos(np.clip(np.abs((Q[0] * Q[-1]).sum(1)), 0, 1))).max(), flush=True)
