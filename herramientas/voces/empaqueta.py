"""Pasa las tomas (wav) a voces/*.mp3 y escribe src/contenido/voces.js. Uso: python empaqueta.py carpeta_tomas frases.json"""
import sys, json, os, subprocess, numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); T, F = sys.argv[1], json.load(open(sys.argv[2])); D = R + '/voces'; os.makedirs(D, exist_ok=True)
def una(f):
    p = f'{T}/{f["id"]}.wav'
    if not os.path.exists(p): return None
    w, sr = sf.read(p, dtype='float32'); m = np.abs(w).max(); k = np.where(np.abs(w) > .025 * m)[0]; w = w[max(0, k[0] - sr // 40):k[-1] + sr // 9]
    v = w[np.abs(w) > .05 * m]; w = np.clip(w * .12 / np.sqrt((v ** 2).mean()), -1, 1); w = np.tanh(w * 1.1) / 1.1; n = sr // 200; w[:n] *= np.linspace(0, 1, n); w[-n * 6:] *= np.linspace(1, 0, n * 6)
    h = sr // 20; e = np.array([np.sqrt((w[i:i + h] ** 2).mean()) for i in range(0, len(w), h)]); e = np.minimum(35, 35 * (e / max(1e-6, np.percentile(e, 92))) ** .7).astype(int)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', '48k', f'{D}/{f["id"]}.mp3'], input=w.astype('<f4').tobytes(), check=True)
    return f['id'], round(len(w) / sr, 2), ''.join('0123456789abcdefghijklmnopqrstuvwxyz'[i] for i in e)
r = [x for x in ThreadPoolExecutor(4).map(una, F) if x]
open(R + '/src/contenido/voces.js', 'w').write("/* Generado por herramientas/voces: frase → [segundos, fuerza de la voz cada 50 ms, de 0 a z] */\nconst GRABADAS = {\n" + '\n'.join('  ' + ' '.join(f"{i}: [{d}, '{e}']," for i, d, e in r[k:k + 4]) for k in range(0, len(r), 4)) + "\n};\n\nexport { GRABADAS };\n")
print(len(r), 'de', len(F), 'frases,', round(sum(x[1] for x in r) / 60, 1), 'min,', sum(os.path.getsize(f'{D}/{x[0]}.mp3') for x in r) // 1000, 'KB'); vivos = {x[0] + '.mp3' for x in r}; print('sobran:', [f for f in os.listdir(D) if f not in vivos])
