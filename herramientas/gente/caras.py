"""Expresiones de la cara: saca de los *_facial.fbx de Rocketbox (licencia MIT) las formas que hizo su autor, las mezcla en gestos y deja, por persona, un .cara con lo que se mueve cada punto.
Uso: python3 caras.py <carpeta de Rocketbox> <carpeta gente/> <parte>/<partes> [p24 …]
Formato .cara: u16 puntos; u16 índice de cada punto en el modelo cercano; por gesto, i16 x,y,z de cada punto (en décimas de milésima de metro)."""
import bpy, sys, os, glob, json
import numpy as np
from mathutils import kdtree
RB, OUT, parte = sys.argv[1:4]; SOLO = sys.argv[4:]; k, n = map(int, parte.split('/')); AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from huesos import C
LISTA = open(AQUI + '/lista.txt').read().split(); FICHA = {f['id']: f for f in json.load(open(OUT + '/gente.json'))['gente']}
GESTOS = {   # con las formas estándar de cara; los números son cuánto de cada una
    'enfado': {'AU_04_BrowLowerer': 1, 'AK_01_BrowDownLeft': .5, 'AK_02_BrowDownRight': .5, 'AU_07_LidTightener': .6, 'AK_50_NoseSneerLeft': .7, 'AK_51_NoseSneerRight': .7, 'AU_10_UpperLipRaiser': .45, 'AU_16_LowerLipDepressor': .5, 'AU_23_LipTightener': .35, 'AU_15_LipCornerDepressor': .4},
    'miedo': {'AU_01_InnerBrowRaiser': 1, 'AU_02_OuterBrowRaiser': .55, 'AU_04_BrowLowerer': .3, 'AU_05_UpperLidRaiser': 1, 'AU_20_LipStretcher': .8, 'AU_26_JawDrop': .7, 'AU_16_LowerLipDepressor': .3}}
tres = lambda M: M @ C.T
def saca(q):
    nom, pid = LISTA[q], 'p%02d' % (q + 1); f = FICHA[pid]; S = f['S']; nv = f['lod'][0][0]
    P = np.frombuffer(open(f'{OUT}/{pid}.bin', 'rb').read(nv * 6), '<i2').reshape(-1, 3) / 32767 * 2.2
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=glob.glob(f'{RB}/Assets/Avatars/*/{nom}/Export/{nom}_facial.fbx')[0]); B, D = [], []
    for me in [o for o in bpy.data.objects if o.type == 'MESH']:
        M = np.array(me.matrix_world); sk = me.data.shape_keys; m = len(me.data.vertices)
        def lee(b): a = np.empty(m * 3); b.data.foreach_get('co', a); return a.reshape(-1, 3)
        if sk: b0 = lee(sk.key_blocks[0])
        else: b0 = np.empty(m * 3); me.data.vertices.foreach_get('co', b0); b0 = b0.reshape(-1, 3)
        d = np.zeros((len(GESTOS), m, 3))
        for i, g in enumerate(GESTOS.values()):
            for s, w in g.items():
                if sk and s in sk.key_blocks: d[i] += (lee(sk.key_blocks[s]) - b0) * w
                elif sk: print('SIN', pid, s)
        B.append(tres(b0 @ M[:3, :3].T + M[:3, 3]) * S); D.append(np.stack([tres(x @ M[:3, :3].T) * S for x in d]))
    B, D = np.concatenate(B), np.concatenate(D, 1); t = kdtree.KDTree(len(B)); [t.insert(v, i) for i, v in enumerate(B)]; t.balance()
    near = [t.find(v) for v in P]; ix = np.array([a[1] for a in near]); err = np.array([a[2] for a in near]); duda = 0
    d = D[:, ix]; mueve = np.abs(d).max((0, 2)) > .0002
    for i in np.nonzero(mueve)[0]:
        o = [j for _, j, _ in t.find_range(P[i], err[i] + 2e-5)]; duda += len(o) > 1 and np.abs(D[:, o] - D[:, o[:1]]).max() > .001
    v = np.nonzero(mueve)[0]; mx = [round(float(np.linalg.norm(x, axis=1).max() * 1000), 1) for x in d]
    open(f'{OUT}/{pid}.cara', 'wb').write(np.array([len(v)], '<u2').tobytes() + v.astype('<u2').tobytes() + np.clip(np.round(d[:, v] * 10000), -32767, 32767).astype('<i2').tobytes())
    print('LISTO', pid, nom, 'puntos', len(v), 'de', nv, 'desajuste cara mm', round(float(err[mueve].max() * 1000), 2), 'dudosos', int(duda), 'mueve mm', mx, os.path.getsize(f'{OUT}/{pid}.cara') // 1024, 'KB', flush=True)
for q in range(k, len(LISTA), n):
    if SOLO and 'p%02d' % (q + 1) not in SOLO: continue
    try: saca(q)
    except Exception: import traceback; print('FALLO', LISTA[q], traceback.format_exc()[-500:], flush=True)
