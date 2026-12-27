"""Junta los clips en gente/clips.bin y las fichas en gente/gente.json. Uso: python3 empaqueta.py <carpeta de clips> <carpeta de personas> <carpeta final>"""
import sys, glob, json, os, shutil
import numpy as np
CL, PE, OUT = sys.argv[1:4]; MAX = 14; clips = {}; datos = b''
for f in sorted(glob.glob(CL + '/*.npz')):
    z = np.load(f); n = os.path.basename(f)[:-4]; Q, R, dur = z['Q'], z['R'], float(z['dur']); N = len(Q) - 1; loco = '_walk_' in n or '_run_' in n
    paso = 1 if loco else 1.5; fps = N / dur; corte = min(N, int(MAX * fps)); M = max(2, round(corte / paso)); x = np.linspace(0, corte, M + 1)
    i = np.minimum(x.astype(int), N - 1); k = (x - i)[:, None]; q = Q[i] * (1 - k[..., None]) + Q[i + 1] * k[..., None]; q /= np.linalg.norm(q, axis=2, keepdims=True); r = R[i] * (1 - k) + R[i + 1] * k
    av = np.hypot(*(R[-1] - R[0])[[0, 2]]); v = av / dur if loco else 0
    if loco: r[:, 2] -= np.linspace(0, R[-1, 2] - R[0, 2], M + 1); 
    r[:, [0, 2]] -= r[:, [0, 2]].mean(0)
    pie = z['pie']; fase = int(np.argmax(pie[:-1, 0, 2] - pie[:-1, 1, 2])) / N      # pie izquierdo más adelantado: para casar pasos entre andares
    clips[n] = {'o': len(datos), 'n': M + 1, 'd': round(corte / fps, 4), 'v': round(v, 3), 'f': round(fase, 3), 'c': int(corte < N)}
    datos += np.round(q * 32767).astype('<i2').tobytes() + np.round(r * 16000).astype('<i2').tobytes()
    if len(datos) % 4: datos += b'\0\0'
os.makedirs(OUT, exist_ok=True); open(OUT + '/clips.bin', 'wb').write(datos); gente = []
for f in sorted(glob.glob(PE + '/*.json')):
    gente.append(json.load(open(f)))
    for e in ('bin', 'webp'): shutil.copy(f[:-4] + e, OUT)
json.dump({'clips': clips, 'gente': gente}, open(OUT + '/gente.json', 'w'), separators=(',', ':')); print(len(clips), 'clips', len(datos) // 1024, 'KB;', len(gente), 'personas')
