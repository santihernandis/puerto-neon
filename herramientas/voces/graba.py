"""Graba las frases que falten copiando la voz base de cada personaje y comprueba con un reconocedor que dicen su texto.
Uso: python graba.py modelo_base modelo_whisper anclas frases.json tomas   (se puede cortar y volver a lanzar)"""
import sys, json, os, re, time, unicodedata, difflib, torch, numpy as np, soundfile as sf
from qwen_tts import Qwen3TTSModel
from transformers import WhisperProcessor, WhisperForConditionalGeneration
from reparto import VOCES
MB, MW, A, F, O = sys.argv[1:6]; LOTE = 6; torch.set_num_threads(4); os.makedirs(O, exist_ok=True); T = json.load(open(A + '/textos.json'))
m = Qwen3TTSModel.from_pretrained(MB, device_map='cpu', dtype=torch.bfloat16); wp = WhisperProcessor.from_pretrained(MW); wm = WhisperForConditionalGeneration.from_pretrained(MW)
def llano(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
def oye(w, sr):
    n = int(len(w) * 16000 / sr); x = np.interp(np.arange(n) * sr / 16000, np.arange(len(w)), w).astype('float32')
    with torch.no_grad(): return wp.batch_decode(wm.generate(wp(x, sampling_rate=16000, return_tensors='pt').input_features, language='es', task='transcribe', max_new_tokens=120), skip_special_tokens=True)[0]
def nota(f, w, sr):
    r = len(f['texto']) / (len(w) / sr); h = oye(w, sr); p = difflib.SequenceMatcher(None, llano(f['texto']), llano(h), autojunk=False).ratio(); return p - (.3 if not 5 < r < 24 else 0), h
actas = O + '/actas.json'; D = json.load(open(actas)) if os.path.exists(actas) else {}
for q in VOCES:
    fs = sorted((f for f in json.load(open(F)) if f['quien'] == q), key=lambda f: len(f['texto'])); P = None
    for ronda in range(3):
        faltan = [f for f in fs if D.get(f['id'], [0])[0] < .86 and D.get(f['id'], [0, 0, 0])[2] <= ronda]
        for i in range(0, len(faltan), LOTE):
            if P is None: P = m.create_voice_clone_prompt(ref_audio=sf.read(f'{A}/{q}.wav', dtype='float32'), ref_text=T[q])
            l = faltan[i:i + LOTE]; torch.manual_seed(11 + ronda); t = time.time(); ws, sr = m.generate_voice_clone(text=[f['texto'] for f in l], language=['Spanish'] * len(l), voice_clone_prompt=P * len(l), max_new_tokens=30 + int(max(len(f['texto']) for f in l) * 1.6)); tg = time.time() - t; s = 0
            for f, w in zip(l, ws):
                w = np.asarray(w, 'float32'); s += len(w) / sr; n, h = nota(f, w, sr); v = D.get(f['id'], [0, '', 0])
                if n > v[0] or not os.path.exists(f'{O}/{f["id"]}.wav'): sf.write(f'{O}/{f["id"]}.wav', w, sr); v = [round(n, 3), h, 0]
                D[f['id']] = [v[0], v[1], ronda + 1]
            json.dump(D, open(actas, 'w'), ensure_ascii=False, indent=0); print(q, 'ronda', ronda + 1, len(l), 'frases, %.0f s de voz en %.0f + %.0f s' % (s, tg, time.time() - t - tg), 'notas', [D[f['id']][0] for f in l], flush=True)
print('FIN_GRABA')
