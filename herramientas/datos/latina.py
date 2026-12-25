"""Convierte los edificios reales de La Latina (OpenStreetMap, vía Overture Maps, licencia ODbL) en datos para el juego.
   python3 herramientas/datos/latina.py <carpeta con ed.json, par.json, seg.json y juego.json> -> src/contenido/barrio_latina.js
   Tres zonas del barrio, a escala .72 en planta para que quepan entre las calles del juego; las plantas son las reales."""
import json, math, sys, os, shapely
from shapely.geometry import shape, Polygon, MultiPolygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity, STRtree
from shapely.validation import make_valid
D = sys.argv[1]; J = lambda n: json.load(open(os.path.join(D, n + '.json')))
LO, LA = -3.7098, 40.4115; KX, KY = 111320 * math.cos(math.radians(LA)), 110950
geo = lambda g: affinity.affine_transform(shape(g), [KX, 0, 0, -KY, -LO * KX, LA * KY])
juego = J('juego'); extra = J('catastro') if os.path.exists(os.path.join(D, 'catastro.json')) else {}
calles = unary_union([LineString([(a, b), (c, d)]).buffer(hw + 3.3, cap_style=1) for n, hw, a, b, c, d in juego['e']])
libre = lambda *q: box(*q)
quita = unary_union([calles, box(-113.5, 17, -34, 82.5), box(-148, 32, -114, 64), Point(-150, 220).buffer(21), box(-121, 197, -86, 235)])
ESC = .72
# zona: polígono del juego, punto real que cae en el punto del juego, giro en grados
ZONAS = [('cavas', libre(-196, 64.5, -76, 124), (25, -72), (-154, 95), 0), ('humilladero', libre(-200, 134, -112, 222), (-88, 118), (-158, 163), 0), ('ruda', libre(-146, 98, -56, 232), (147, 92), (-98, 165), 7)]
polys = lambda g: [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon']
ed = J('ed'); par = [(geo(r['geometry']), r) for r in J('par')]; tp = STRtree([g for g, _ in par]); lin = [(geo(r['geometry']), r) for r in J('seg') if r.get('class') in ('residential', 'pedestrian', 'living_street', 'tertiary', 'steps', 'secondary')]
PEND = .4
def tejado(o):      # aguas hacia la calle y los patios; las medianeras no tienen alero
    g = o['g']; libres = [((e[0], e[1]), (r[(i + 1) % len(r)][0], r[(i + 1) % len(r)][1])) for r in o['R'] for i, e in enumerate(r) if e[2] > 0]
    if not libres: return []
    borde = unary_union([LineString(l) for l in libres]); lo, hi = .4, 9
    for _ in range(14):      # profundidad máxima hasta un borde libre: ahí va el caballete
        m = (lo + hi) / 2
        if g.difference(borde.buffer(m)).area > .3: lo = m
        else: hi = m
    d1 = max(.8, min(4.6, lo * .94)); T = []; resto = g; lista = sorted(libres, key=lambda l: -math.dist(*l)); sig = {}
    for r in o['R']:
        n = len(r)
        for i in range(n): a, b, c = r[i - 1], r[i], r[(i + 1) % n]; sig[(b[0], b[1])] = (a, b, c)
    def saca(P, f):
        P = P.simplify(.04)
        for t in shapely.constrained_delaunay_triangles(P).geoms:
            if t.area < .03: continue
            c = list(t.exterior.coords)[:3]; c = c if t.exterior.is_ccw else c[::-1]; T.extend(round(v, 2) for x, z in c for v in (x, z, f(x, z)))
    def bis(p, u, ini):      # desplazamiento de la esquina hacia dentro: bisectriz si el vecino también es libre
        a, b, c = sig[p]; otro, tipo = ((a, b), a[2]) if ini else ((b, c), b[2]); n1 = (u[1], -u[0])
        (x0, z0), (x1, z1) = otro[0][:2], otro[1][:2]; d = math.hypot(x1 - x0, z1 - z0) or 1; v = ((x1 - x0) / d, (z1 - z0) / d); n2 = (v[1], -v[0])
        if tipo > 0: k = 1 + n1[0] * n2[0] + n1[1] * n2[1]; k = max(k, .25); return ((n1[0] + n2[0]) / k, (n1[1] + n2[1]) / k)
        s = 1 if ini else -1; return (n1[0] - u[0] * 3 * s, n1[1] - u[1] * 3 * s)
    for a, b in lista:
        d = math.dist(a, b)
        if d < .3: continue
        u = ((b[0] - a[0]) / d, (b[1] - a[1]) / d); n = (u[1], -u[0]); p, q = bis(a, u, True), bis(b, u, False)
        z = make_valid(Polygon([a, b, (b[0] + q[0] * d1, b[1] + q[1] * d1), (a[0] + p[0] * d1, a[1] + p[1] * d1)])).intersection(resto)
        for P in polys(z):
            if P.area < .05: continue
            saca(P, lambda x, y: round(max(0, min(d1, (x - a[0]) * n[0] + (y - a[1]) * n[1])) * PEND, 2)); resto = resto.difference(P.buffer(.002))
    for P in polys(resto):
        if P.area > .05: saca(P, lambda x, y: round(min(d1, max(0, borde.distance(Point(x, y)))) * PEND, 2))
    return T
def choques(o, todo):
    K = []
    for r in o['R'][:1]:
        n = len(r); i = 0
        while i < n:
            j = i
            if r[i][2] != 1: i += 1; continue
            a = r[i]; b = r[(i + 1) % n]; u = math.atan2(b[1] - a[1], b[0] - a[0])
            while j + 1 < n and r[j + 1][2] == 1:
                c, e = r[j + 1], r[(j + 2) % n]
                if abs(math.remainder(math.atan2(e[1] - c[1], e[0] - c[0]) - u, 2 * math.pi)) > .05: break
                j += 1; b = e
            i = j + 1; d = math.dist(a[:2], b[:2])
            if d < .5: continue
            c, s = (b[0] - a[0]) / d, (b[1] - a[1]) / d; ok = todo.buffer(.12)
            for f, m in [(3.4, 0), (2.4, 0), (3.4, .8), (2.4, .8), (1.5, 0), (1.5, .5), (.8, 0), (.5, 0), (.3, 0)]:
                if d - 2 * m < .4: continue
                P = [(a[0] + c * t + s * w, a[1] + s * t - c * w) for t, w in ((m, 0), (d - m, 0), (d - m, f), (m, f))]
                if f == .3 or ok.contains(Polygon(P)): K.append([round(sum(p[0] for p in P) / 4, 2), round(sum(p[1] for p in P) / 4, 2), round(d / 2 - m, 2), f / 2, round(c, 4), round(s, 4)]); break
            if m: K.append([round((a[0] + b[0]) / 2 + s * .25, 2), round((a[1] + b[1]) / 2 - c * .25, 2), round(d / 2, 2), .25, round(c, 4), round(s, 4)])
    return K
SAL, CAL, mira = [], [], []
for zn, (nombre, caja, (rx, ry), (gx, gz), giro) in enumerate(ZONAS):
    Z = max(polys(caja.difference(quita)), key=lambda p: p.area); a = math.radians(giro); c, s = math.cos(a) * ESC, math.sin(a) * ESC
    M = [c, -s, s, c, gx - c * rx + s * ry, gz - s * rx - c * ry]; L = []
    for r in ed:
        g = geo(r['geometry']); real = make_valid(g)
        for p in polys(affinity.affine_transform(real, M)):
            q = p.intersection(Z)
            if q.area < 14 or q.area < p.area * .45: continue
            q = max(polys(q), key=lambda k: k.area).simplify(.22); q = Polygon(q.exterior, [h for h in q.interiors if Polygon(h).area > 1.6])
            if q.buffer(-1.3).is_empty: continue
            n = r['num_floors']; h = r['height']; fuente = 'osm' if n else ''
            if not n:      # algunas parcelas llevan las plantas en sus partes
                k = [par[i][1]['num_floors'] for i in tp.query(real) if par[i][0].representative_point().within(real) and par[i][1]['num_floors']]; n = max(k) if k else 0; fuente = 'osm' if n else ''
            x = extra.get(r['id'], {}); n = x.get('plantas') or n; fuente = 'catastro' if x.get('plantas') else fuente
            L.append({'g': q, 'n': n, 'f': fuente, 'c': r['facade_color'], 'm': r['facade_material'], 'cl': r['class'], 'id': r['id'], 'x': x})
    # solapes: manda el mayor
    L.sort(key=lambda o: -o['g'].area); ya = []
    for o in L:
        for k in ya:
            if o['g'].intersects(k['g']): o['g'] = o['g'].difference(k['g'].buffer(.001))
        P = [p for p in polys(o['g']) if p.area > 12]
        if P: o['g'] = max(P, key=lambda p: p.area); ya.append(o)
    L = ya
    # sin dato de plantas: la mediana de los vecinos que sí lo tienen
    con = [o for o in L if o['n']]
    for o in L:
        if not o['n']: v = sorted(con, key=lambda k: k['g'].distance(o['g']) + k['g'].centroid.distance(o['g'].centroid) * .1)[:3]; o['n'] = sorted(k['n'] for k in v)[len(v) // 2] if v else 4; o['est'] = 1
    todo = unary_union([o['g'].buffer(.12) for o in L]); hueco = polys(box(*[u + v for u, v in zip(Z.bounds, (-30, -30, 30, 30))]).difference(todo)); fuera = max(hueco, key=lambda p: p.area)
    arb = STRtree([o['g'] for o in L]); verts = [Point(v) for o in L for v in o['g'].exterior.coords[:-1]]; tv = STRtree(verts)
    def lados(o, ring):
        P = list(ring.coords)[:-1]; out = []
        for i in range(len(P)):
            a, b = P[i], P[(i + 1) % len(P)]; ln = LineString([a, b]); t = {0.0}
            for k in tv.query(ln.buffer(.25)):
                q = verts[k]; u = ln.project(q)
                if q.distance(ln) < .25 and .3 < u < ln.length - .3: t.add(round(u, 2))
            pts = [ln.interpolate(u) for u in sorted(t)] + [Point(b)]
            for u, v in zip(pts, pts[1:]):
                if u.distance(v) > .12: out.append((u.x, u.y, v.x, v.y))
        return out
    for o in L:
        g = o['g']; area2 = lambda r: Polygon(r).exterior.is_ccw; R = []
        for ring, hoyo in [(g.exterior, 0)] + [(h, 1) for h in g.interiors]:
            E = []
            for x0, z0, x1, z1 in lados(o, ring):
                d = math.hypot(x1 - x0, z1 - z0); nx, nz = (z1 - z0) / d, -(x1 - x0) / d; mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
                if g.contains(Point(mx + nx * .1, mz + nz * .1)): nx, nz = -nx, -nz
                q = Point(mx + nx * .35, mz + nz * .35); v = next((L[i] for i in arb.query(q) if L[i] is not o and L[i]['g'].buffer(.1).contains(q)), None)
                E.append([round(x0, 2), round(z0, 2), 2 if hoyo else -v['n'] if v else 1 if fuera.contains(q) else 2])
            x0, z0 = E[0][:2]; x1, z1 = E[1][:2]; d = math.hypot(x1 - x0, z1 - z0)
            if g.contains(Point((x0 + x1) / 2 - (z1 - z0) / d * .1, (z0 + z1) / 2 + (x1 - x0) / d * .1)):      # la calle queda siempre a la derecha de cada lado
                n = len(E); E = [[*E[(i + 1) % n][:2], E[i][2]] for i in range(n - 1, -1, -1)]
            R.append(E)
        o['R'] = R
    for o in L: o['T'], o['K'] = tejado(o), choques(o, todo)
    for o in L:
        if not any(e[2] == 1 for e in o['R'][0]): o['int'] = 1
        SAL.append([zn, o['n'], o['c'] or 0, o['R'], o['cl'] or '', 1 if o.get('est') else 0, o['id'][:8], o['x'].get('ano', 0), o['T'], o['K']])
    for g, r in lin:
        q = affinity.affine_transform(g, M).intersection(Z.buffer(2))
        for l in ([q] if q.geom_type == 'LineString' else getattr(q, 'geoms', [])):
            if l.geom_type == 'LineString' and l.length > 4: CAL.append([(r.get('names') or {}).get('primary') or '', [[round(x, 1), round(z, 1)] for x, z in l.simplify(.5).coords]])
    mira.append((Z, L)); print(nombre, len(L), 'edificios;', sum(1 for o in L if not o.get('est')), 'con plantas reales;', sum(1 for o in L if o['c']), 'con color; área', round(sum(o['g'].area for o in L) / Z.area * 100), '%')
zonas = [[[round(x, 1), round(z, 1)] for x, z in Z.simplify(.6).exterior.coords[:-1]] for Z, _ in mira]
with open('src/contenido/barrio_latina.js', 'w') as f:
    f.write('''/* La Latina: planta y alturas de sus edificios reales, adaptadas a la escala del juego.
   Datos: © colaboradores de OpenStreetMap, vía Overture Maps. Esta base de datos derivada se ofrece con licencia ODbL 1.0
   (https://opendatacommons.org/licenses/odbl/). Archivo generado por herramientas/datos/latina.py: no se edita a mano.
   edificio: [zona, plantas, color de fachada o 0, contornos, uso, 1 si las plantas son estimadas, id, año, tejado, choques]
   tejado: triángulos [x, z, alto sobre la cornisa] seguidos   ·   choques: [cx, cz, medio largo, medio fondo, cos, sen]
   contorno: [x, z, lado] por vértice; lado que empieza ahí: 1 calle, 2 patio, negativo = medianera con un vecino de esas plantas */\n''')
    f.write('const LATINA_ZONAS = ' + json.dumps(zonas, separators=(',', ':')) + ';\nconst LATINA_CALLES = ' + json.dumps(CAL, ensure_ascii=False, separators=(',', ':')) + ';\nconst LATINA_EDIFICIOS = [\n' + ''.join('  ' + json.dumps(b, separators=(',', ':')) + ',\n' for b in SAL) + '];\n\nexport { LATINA_CALLES, LATINA_EDIFICIOS, LATINA_ZONAS };\n')
if len(sys.argv) > 2:
    from PIL import Image, ImageDraw
    k = 9; T = lambda x, z: ((x + 200) * k, (z - 60) * k); im = Image.new('RGB', (1330, 1560), '#ddd'); d = ImageDraw.Draw(im)
    for Z, L in mira: d.polygon([T(*c) for c in Z.exterior.coords], fill='white')
    for b in SAL:
        for i, r in enumerate(b[3]): d.polygon([T(x, z) for x, z, _ in r], fill=['#eee', '#fde', '#fdc', '#fdc', '#fb8', '#f86', '#d54', '#a33', '#711'][min(8, b[1])] if not i else 'white')
        for r in b[3]:
            for i, (x, z, t) in enumerate(r): e = r[(i + 1) % len(r)]; d.line([T(x, z), T(e[0], e[1])], fill='#00f' if t == 1 else '#0a0' if t == 2 else '#999', width=4 if t == 1 else 2)
    for n, c in CAL: d.line([T(*q) for q in c], fill='#0bb', width=2)
    im.save(sys.argv[2])
