"""Convierte personajes de Microsoft Rocketbox (licencia MIT) al esqueleto del juego.
Uso: python3 convierte.py <carpeta del repositorio Rocketbox> <carpeta de salida> <parte>/<partes>
Necesita: pip install bpy numpy pillow. Por persona deja un .bin (tres niveles de detalle) y un .webp (todas sus texturas en una)."""
import bpy, sys, os, io, json, glob, re
import numpy as np
from PIL import Image
RB, OUT, parte = sys.argv[1:4]; SOLO = sys.argv[4:]; k, n = map(int, parte.split('/')); AQUI = os.path.dirname(os.path.abspath(__file__))
LISTA = open(AQUI + '/lista.txt').read().split(); TRIS = (None, 2600, 750); LADO = 1024
sys.path.insert(0, AQUI); from huesos import H, I, C, destino, corto, quat
tres = lambda M: M @ C.T
# marcas, dibujos y rótulos que se tapan con tela de al lado: [x0, y0, x1, y1, dx, dy] en milésimas de la textura
TAPA = {'p26': [[218, 530, 298, 688, 0, 155], [262, 785, 310, 830, -70, 0]], 'p34': [[256, 492, 306, 524, 0, -45]], 'p21': [[225, 412, 280, 462, 0, -52]], 'p59': [[200, 176, 306, 254, 0, -82], [288, 550, 330, 590, 0, 50], [822, 456, 849, 478, -25, 0], [847, 456, 874, 478, 27, 0]],
        'p57': [[202, 216, 306, 288, 0, -76], [186, 468, 224, 500, 0, 40]], 'p58': [[56, 488, 100, 560, 0, 80], [416, 488, 460, 560, 0, 80], [262, 446, 302, 470, 0, 60]]}
def limpia(AT, pid):
    from PIL import ImageDraw, ImageFilter, ImageFont
    for x0, y0, x1, y1, dx, dy in TAPA.get(pid, []):
        a, b, c, d, ex, ey = (round(v * LADO / 1000) for v in (x0, y0, x1, y1, dx, dy)); t = AT.crop((a + ex, b + ey, c + ex, d + ey)); m = Image.new('L', t.size, 0); ImageDraw.Draw(m).rectangle((4, 4, t.size[0] - 5, t.size[1] - 5), fill=255); AT.paste(t, (a, b), m.filter(ImageFilter.GaussianBlur(2)))
    if pid == 'p59':
        t = Image.new('RGBA', (80, 26), (0, 0, 0, 0)); ImageDraw.Draw(t).text((40, 13), 'POLICÍA', font=ImageFont.truetype('DejaVuSans-Bold.ttf', 17), anchor='mm', fill=(232, 236, 240, 255)); AT.paste(t.rotate(180), (round(.254 * LADO) - 40, round(.215 * LADO) - 13), t.rotate(180)); c = t.resize((44, 14), Image.LANCZOS); AT.paste(c, (round(.848 * LADO) - 22, round(.467 * LADO) - 7), c)
def convierte(q):
    nom = LISTA[q]; pid = 'p%02d' % (q + 1); mujer = 'Female' in nom
    base = glob.glob(f'{RB}/Assets/Avatars/*/{nom}')[0]
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f'{base}/Export/{nom}.fbx')
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; mallas = [o for o in bpy.data.objects if o.type == 'MESH']
    J = {b.name.replace('Bip01 ', ''): tres(np.array([arm.matrix_world @ b.head_local]))[0] for b in arm.data.bones}
    V, W, T, UV, MI, mats = [], [], [], [], [], []
    for me in mallas:
        d = me.data; d.calc_loop_triangles(); M = np.array(me.matrix_world); co = np.empty(len(d.vertices) * 3); d.vertices.foreach_get('co', co); co = co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; b0 = sum(map(len, V))
        gr = [destino(g.name) for g in me.vertex_groups]; w = np.zeros((len(co), 28))
        for v in d.vertices:
            for g in v.groups:
                w[v.index, gr[g.group]] += g.weight
        w /= np.maximum(w.sum(1, keepdims=True), 1e-6); uv = d.uv_layers.active.data; m0 = len(mats); mats += [m.name for m in d.materials]
        V.append(tres(co)); W.append(w)
        for t in d.loop_triangles: T.append([b0 + i for i in t.vertices]); UV.append([uv[l].uv[:] for l in t.loops]); MI.append(m0 + t.material_index)
    V, W, T, UV, MI = np.concatenate(V), np.concatenate(W), np.array(T), np.array(UV), np.array(MI)
    # --- se queda en su postura original; solo se escala para que la cadera caiga donde la del juego (.96)
    S = .96 / ((J['L Thigh'][1] + J['R Thigh'][1]) / 2); P = V * S; ojo = [J['LEye'], J['REye']] if 'LEye' in J else [J['Head'] + [0, .07, .08]] * 2; J['Parpado'] = (ojo[0] + ojo[1]) / 2
    B = {corto(b.name): np.array((arm.matrix_world @ b.matrix_local).to_3x3()) for b in arm.data.bones}
    reposo = {'pos': [(J[h] * S).round(4).tolist() for h in H], 'giro': [quat(C @ B[h]).round(5).tolist() if h in B else [0, 0, 0, 1] for h in H], 'S': round(S, 4)}
    # --- una sola textura: cuerpo a la izquierda, cabeza arriba a la derecha y lo demás debajo
    tex = {re.sub(r'_color\.tga$', '', os.path.basename(f)).lower(): f for f in glob.glob(base + '/Textures/*_color.tga')}; tex.update({'f110_a_head': f for f in glob.glob(base + '/Textures/f110_head_color_a.tga')}); tex.update({t.replace('equipment', 'equpiment'): tex[t] for t in list(tex)})
    usados = sorted(set(MI)); resto = [m for m in usados if not re.search('body|head', mats[m].lower())]; AT = Image.new('RGBA', (LADO, LADO)); MD = LADO // 2; caja = {}; avisos = []
    for m in usados:
        nm = re.sub(r'\.\d+$', '', mats[m]).lower(); f = tex.get(nm) or next((tex[t] for t in tex if t.split('_', 1)[-1] == nm.split('_', 1)[-1]), None) or next((tex[t] for t in tex if nm.split('_')[-1] in t), None)
        if 'body' in nm: c = (0, 0, MD, LADO)
        elif 'head' in nm: c = (MD, 0, MD, MD)
        else: i = resto.index(m); c = (MD, MD, MD, MD) if len(resto) == 1 else (MD + i % 2 * MD // 2, MD + i // 2 * MD // 2, MD // 2, MD // 2)
        caja[m] = c
        if not f: avisos.append(mats[m]); AT.paste((40, 40, 44, 255), (c[0], c[1], c[0] + c[2], c[1] + c[3])); continue
        im = Image.open(f).convert('RGBA').resize(c[2:], Image.LANCZOS)
        if not re.search('opacity|hair|glass', nm): im.putalpha(255)
        AT.paste(im, c[:2])
    U = UV.copy(); fuera = 0
    for m in usados:
        s = MI == m; c = caja[m]; u = UV[s]; b = np.floor(u.mean(1, keepdims=True) + 1e-6); u = u - b; fuera += int(((u < -.02) | (u > 1.02)).sum()); u = np.clip(u, .001, .999); U[s, :, 0] = (c[0] + u[..., 0] * c[2]) / LADO; U[s, :, 1] = 1 - (c[1] + (1 - u[..., 1]) * c[3]) / LADO
    limpia(AT, pid); b = io.BytesIO(); AT.save(b, 'WEBP', quality=80, method=6, alpha_quality=70); open(f'{OUT}/{pid}.webp', 'wb').write(b.getvalue())
    # el pelo son láminas dobles: se deja una sola cara, mirando hacia fuera de la cabeza, y se ilumina como un volumen
    centro = J['Head'] * S + [0, .08, .02]; pelo = [m for m in usados if re.search('opacity', mats[m].lower())]; cajas = [caja[m] for m in pelo]; sirve = np.ones(len(T), bool); vistos = set()
    for i in np.nonzero(np.isin(MI, pelo))[0]:
        q3 = P[T[i]]; k3 = tuple(sorted(map(tuple, np.round(q3, 4).tolist())))
        if k3 in vistos: sirve[i] = False; continue
        vistos.add(k3)
        if np.cross(q3[1] - q3[0], q3[2] - q3[0]) @ (q3.mean(0) - centro) < 0: T[i] = T[i][::-1].copy(); U[i] = U[i][::-1].copy()
    T, U = T[sirve], U[sirve]
    # --- niveles de detalle
    cuerpo = io.BytesIO(); info = {'id': pid, 'mujer': int(mujer), 'lod': [], **reposo}
    for meta in TRIS:
        d = bpy.data.meshes.new('x'); d.from_pydata(P.tolist(), [], T.tolist()); o = bpy.data.objects.new('x', d); bpy.context.scene.collection.objects.link(o)
        uvl = d.uv_layers.new(); uvl.data.foreach_set('uv', U.reshape(-1)); gs = [o.vertex_groups.new(name=str(i)) for i in range(28)]
        for i in range(28):
            for j in np.nonzero(W[:, i] > .004)[0]: gs[i].add([int(j)], float(W[j, i]), 'REPLACE')
        if meta and meta < len(T):
            mo = o.modifiers.new('d', 'DECIMATE'); mo.ratio = meta / len(T); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d'); d = o.data
        d.calc_loop_triangles(); co = np.empty(len(d.vertices) * 3); d.vertices.foreach_get('co', co); co = co.reshape(-1, 3); w = np.zeros((len(co), 28))
        for v in d.vertices:
            for g in v.groups: w[v.index, g.group] = g.weight
        tv = np.array([t.vertices[:] for t in d.loop_triangles]); tl = np.array([t.loops[:] for t in d.loop_triangles]); uv = np.empty(len(d.loops) * 2); d.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
        # normales suaves, juntando los puntos que coinciden
        cla, inv = np.unique(np.round(co, 4), axis=0, return_inverse=True); inv = inv.reshape(-1); N = np.zeros_like(cla); a, b_, c = co[tv[:, 0]], co[tv[:, 1]], co[tv[:, 2]]; fn = np.cross(b_ - a, c - a)
        for i in range(3): np.add.at(N, inv[tv[:, i]], fn)
        N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); no = N[inv]
        qu = np.round(uv * 65535).astype(np.int64)[tl.reshape(-1)]; key = np.column_stack([tv.reshape(-1), qu]); un, idx = np.unique(key, axis=0, return_inverse=True); vi = un[:, 0].astype(int); nv = len(un)
        nv3 = no[vi].copy(); ux, uy = un[:, 1] / 65535 * LADO, (1 - un[:, 2] / 65535) * LADO
        for c4 in cajas: h3 = (ux >= c4[0]) & (ux <= c4[0] + c4[2]) & (uy >= c4[1]) & (uy <= c4[1] + c4[3]); d3 = co[vi][h3] - centro; nv3[h3] = d3 / np.maximum(np.linalg.norm(d3, axis=1, keepdims=True), 1e-6)
        orden = np.argsort(-w[vi], axis=1)[:, :4]; pw = np.take_along_axis(w[vi], orden, 1); pw /= np.maximum(pw.sum(1, keepdims=True), 1e-6); pi = np.round(pw * 255).astype(int); pi[:, 0] += 255 - pi.sum(1)
        for arr, t in ((np.round(co[vi] / 2.2 * 32767), '<i2'), (np.clip(un[:, 1:], 0, 65535), '<u2'), (idx.reshape(-1), '<u2'), (np.round(nv3 * 127), 'i1'), (orden, 'u1'), (pi, 'u1')): cuerpo.write(np.ascontiguousarray(arr).astype(t).tobytes())
        if cuerpo.tell() % 2: cuerpo.write(b'\0')
        info['lod'].append([nv, idx.size]); bpy.data.objects.remove(o)
    open(f'{OUT}/{pid}.bin', 'wb').write(cuerpo.getvalue()); json.dump(info, open(f'{OUT}/{pid}.json', 'w')); print('LISTO', pid, nom, info['lod'], cuerpo.tell() // 1024, 'KB +', len(b.getvalue()) // 1024, 'KB', 'fuera', fuera, 'mats', [mats[m] for m in usados], 'SIN TEXTURA' if avisos else '', avisos, 'z', round(float(P[:, 1].max()), 2), flush=True)
os.makedirs(OUT, exist_ok=True)
for q in range(k, len(LISTA), n):
    if SOLO and 'p%02d' % (q + 1) not in SOLO: continue
    try: convierte(q)
    except Exception as e: import traceback; print('FALLO', LISTA[q], traceback.format_exc()[-400:], flush=True)
