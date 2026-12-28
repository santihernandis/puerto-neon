# buscar.py "expresión" [salida.json] [--min 5000] [--max 40000]:
# Busca armas con licencia abierta (cc0/by) en el catálogo Objaverse (modelos de Sketchfab).
# Adaptado de herramientas/coches/buscar.py.
#   python3 herramientas/armas/buscar.py "pistol|handgun" scratch/pistols.json
#   python3 herramientas/armas/buscar.py --baja <id> salida.glb
import sys, json, gzip, re, urllib.request
from concurrent.futures import ProcessPoolExecutor

B = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'

EXCLUDE_RE = re.compile(
    r'\b(low\s*poly|lowpoly|voxel|pixel|minecraft|roblox|fortnite|lego|toy|nerf|water\s*gun|'
    r'sci[-\s]*fi|scifi|cyberpunk|futuristic|plasma|laser|blaster|halo|star\s*wars|'
    r'fallout|counter[-\s]*strike|csgo|cs2|valorant|cod|call\s*of\s*duty|pubg|apex|overwatch|'
    r'resident\s*evil|doom|borderlands|destiny|warhammer|tf2|team\s*fortress|bioshock|'
    r'cartoon|stylized|anime|chibi|toy|airsoft|bb\s*gun|prop\s*replica|cosplay|'
    r'character|soldier|girl|woman|man|pose|statue|turret|tank|mech|robot)\b',
    re.I
)

REAL_BRAND_RE = re.compile(
    r'\b(glock|beretta|colt|sig\s*sauer|smith\s*&?\s*wesson|desert\s*eagle|deagle|walther|'
    r'heckler|hk\s*mp|mp5|mp7|ump|fn\s*scar|fn\s*p90|p90|steyr|aug|famas|m4a1|m4a4|m16|ar-?15|'
    r'ak-?47|ak-?74|akm|kalashnikov|remington|mossberg|benelli|winchester|browning|spas-?12|'
    r'barrett|dragunov|svd|kar98|mauser|luger|makarov|tt-?33|tokarev|uzi|mac-?10|kriss\s*vector|'
    r'sks|lee[-\s]*enfield|garand|thompson|ppsh|sten|bren|saiga|vepr|bren|g36|tar-?21|tavor|'
    r'awp|awm|cheytac|m200|m24|m40|m14|m1911|1911|p226|p320|usp|g17|g18|g19|m9|m92|'
    r'python|anaconda|magnum\s*44|\.44\s*magnum|357\s*magnum|aa-?12|ksg|dp-?12)\b',
    re.I
)

def lee(u):
    req = urllib.request.Request(B + u, headers={'User-Agent': 'puerto-neon-armas/1.0'})
    return urllib.request.urlopen(req, timeout=90).read()

def f(a):
    i, exp, min_f, max_f = a
    for _ in range(3):
        try:
            d = json.loads(gzip.decompress(lee(f'metadata/000-{i:03d}.json.gz')))
            break
        except Exception as e:
            err = str(e)
    else:
        return [('ERR', i, err)]
    o = []
    pat = re.compile(r'\b(' + exp + r')\b', re.I)
    for k, m in d.items():
        if m.get('license') not in ('by', 'cc0'):
            continue
        fc = m.get('faceCount') or 0
        if fc < min_f or fc > max_f:
            continue
        n = m.get('name') or ''
        tg = ' '.join(t.get('name', '') for t in m.get('tags', []))
        desc = (m.get('description') or '')
        hay = f"{n} {tg}"
        if not pat.search(hay):
            continue
        if EXCLUDE_RE.search(n + ' ' + tg):
            continue
        if REAL_BRAND_RE.search(n):
            continue
        # Score bonus for pbr/game-ready/realistic keywords
        bonus = 0
        full = hay + ' ' + desc[:400]
        if re.search(r'\b(pbr|game[-\s]*ready|realistic|textured|substance)\b', full, re.I):
            bonus += 50
        if re.search(r'\b(cc0)\b', m.get('license'), re.I):
            bonus += 20
        o.append((
            k, n, m['license'], fc, m.get('likeCount') or 0,
            m['user'].get('username'), tg[:180],
            desc[:600].replace('\n', ' '), m.get('viewerUrl'), bonus
        ))
    return o

if __name__ == '__main__':
    if sys.argv[1] == '--baja':
        J = json.loads(gzip.decompress(lee('object-paths.json.gz')))
        k = next(k for k in J if k.startswith(sys.argv[2]))
        with open(sys.argv[3], 'wb') as out:
            out.write(lee(J[k]))
        print(k)
        sys.exit(0)

    exp = sys.argv[1]
    out_json = sys.argv[2] if len(sys.argv) > 2 else None
    min_f, max_f = 5000, 40000
    with ProcessPoolExecutor(8) as p:
        r = [x for l in p.map(f, [(i, exp, min_f, max_f) for i in range(160)]) for x in l]
    mal = [x for x in r if x[0] == 'ERR']
    r = sorted((x for x in r if x[0] != 'ERR'), key=lambda x: -(x[4] + x[9]))
    if mal:
        print('SIN LEER', len(mal), 'partes del catálogo:', mal[0])
    if out_json:
        with open(out_json, 'w', encoding='utf-8') as fh:
            json.dump(r, fh, ensure_ascii=False, indent=1)
    print(f"TOTAL encontrados: {len(r)}")
    for x in r[:40]:
        print(f"{x[0][:8]} {x[2]:3s} {x[3]:5d}f ♥{x[4]:3d} {x[5][:16]:16s} | {x[1][:50]:50s} | {x[6][:70]}")
