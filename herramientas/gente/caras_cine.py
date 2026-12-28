"""Cara completa de los personajes con diálogo: bocas para hablar, gestos, párpados y mirada, tal como las hizo el autor de Rocketbox (licencia MIT).
Uso: python3 caras_cine.py <carpeta de Rocketbox> <carpeta gente/> p24 p12 …
Formato .cine: u16 puntos; u16 formas; u16 índice de cada punto; por forma, f32 escala e i8 x,y,z de cada punto (fracción de la escala). El orden de las formas es el de FORMAS y el de src/personajes/actores.js."""
import bpy, sys, os, glob, json
import numpy as np
from mathutils import kdtree
RB, OUT = sys.argv[1:3]; AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from huesos import C
LISTA = open(AQUI + '/lista.txt').read().split(); FICHA = {f['id']: f for f in json.load(open(OUT + '/gente.json'))['gente']}
V = lambda n: {'AA_VI_' + n: 1}
FORMAS = [('pp', V('01_PP')), ('ff', V('02_FF')), ('dd', V('04_DD')), ('kk', V('05_KK')), ('ch', V('06_CH')), ('ss', V('07_SS')), ('nn', V('08_nn')), ('rr', V('09_RR')), ('aa', V('10_aa')), ('e', V('11_E')), ('i', V('12_I')), ('o', V('13_O')), ('u', V('14_U')),
    ('parpa', {'AK_09_EyeBlinkLeft': 1, 'AK_10_EyeBlinkRight': 1}), ('entorna', {'AU_07_LidTightener': 1, 'AK_19_EyeSquintLeft': .6, 'AK_20_EyeSquintRight': .6}), ('abre', {'AU_05_UpperLidRaiser': 1}),
    ('cejas', {'AU_01_InnerBrowRaiser': .8, 'AU_02_OuterBrowRaiser': .9}), ('ceno', {'AU_04_BrowLowerer': 1, 'AK_01_BrowDownLeft': .4, 'AK_02_BrowDownRight': .4}), ('pena', {'AU_01_InnerBrowRaiser': 1, 'AU_04_BrowLowerer': .35}), ('ceja', {'AU_02_L_OuterBrowRaiser': 1}),
    ('sonrie', {'AK_44_MouthSmileLeft': 1, 'AK_45_MouthSmileRight': 1, 'AU_06_CheekRaiser': .5}), ('media', {'AK_45_MouthSmileRight': 1, 'AK_29_MouthDimpleRight': .4}), ('triste', {'AU_15_LipCornerDepressor': 1, 'AU_17_ChinRaiser': .35}), ('rabia', {'AK_50_NoseSneerLeft': .8, 'AK_51_NoseSneerRight': .8, 'AU_10_UpperLipRaiser': .4}), ('aprieta', {'AU_24_LipPressor': 1}),
    ('izq', {'AU_61_EyesTurnLeft': 1}), ('der', {'AU_62_EyesTurnRight': 1}), ('arriba', {'AU_63_EyesUp': 1}), ('abajo', {'AU_64_EyesDown': 1})]
tres = lambda M: M @ C.T
for pid in sys.argv[3:]:
    nom = LISTA[int(pid[1:]) - 1]; f = FICHA[pid]; S = f['S']; nv = f['lod'][0][0]; P = np.frombuffer(open(f'{OUT}/{pid}.bin', 'rb').read(nv * 6), '<i2').reshape(-1, 3) / 32767 * 2.2
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=glob.glob(f'{RB}/Assets/Avatars/*/{nom}/Export/{nom}_facial.fbx')[0]); B, D, falta = [], [], set()
    for me in [o for o in bpy.data.objects if o.type == 'MESH']:
        M = np.array(me.matrix_world); sk = me.data.shape_keys; m = len(me.data.vertices); b0 = np.empty(m * 3)
        lee = lambda b: (a := np.empty(m * 3), b.data.foreach_get('co', a), a.reshape(-1, 3))[2]
        if sk: b0 = lee(sk.key_blocks[0])
        else: me.data.vertices.foreach_get('co', b0); b0 = b0.reshape(-1, 3)
        d = np.zeros((len(FORMAS), m, 3))
        for i, (_, g) in enumerate(FORMAS):
            for s, w in g.items():
                if sk and s in sk.key_blocks: d[i] += (lee(sk.key_blocks[s]) - b0) * w
                elif sk: falta.add(s)
        B.append(tres(b0 @ M[:3, :3].T + M[:3, 3]) * S); D.append(np.stack([tres(x @ M[:3, :3].T) * S for x in d]))
    B, D = np.concatenate(B), np.concatenate(D, 1); t = kdtree.KDTree(len(B)); [t.insert(v, i) for i, v in enumerate(B)]; t.balance()
    near = [t.find(v) for v in P]; ix = np.array([a[1] for a in near]); err = np.array([a[2] for a in near]); d = D[:, ix]; v = np.nonzero(np.abs(d).max((0, 2)) > .0002)[0]
    o = np.array([len(v), len(FORMAS)], '<u2').tobytes() + v.astype('<u2').tobytes(); mm = []
    for x in d[:, v]: e = max(float(np.abs(x).max()), 1e-6); mm.append(round(e * 1000, 1)); o += np.array([e], '<f4').tobytes() + np.round(x / e * 127).astype('i1').tobytes()
    open(f'{OUT}/{pid}.cine', 'wb').write(o); print('LISTO', pid, nom, 'puntos', len(v), 'de', nv, 'desajuste mm', round(float(err[v].max() * 1000), 2), 'faltan', sorted(falta), 'mm', dict(zip([k for k, _ in FORMAS], mm)), len(o) // 1024, 'KB', flush=True)
