import sys,json,os,torch,numpy as np,soundfile as sf
S=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,sys.argv[1])
from reparto import VOCES
from qwen_tts import Qwen3TTSModel
from transformers import WhisperProcessor, WhisperForConditionalGeneration
exec(open(S+'/medidas.py').read())
torch.set_num_threads(4); m=Qwen3TTSModel.from_pretrained(S+'/q',device_map='cpu',dtype=torch.bfloat16)
wp=WhisperProcessor.from_pretrained(S+'/w'); wm=WhisperForConditionalGeneration.from_pretrained(S+'/w')
t='Me llamo Inés Quiroga. Trabajo para el gobierno, en una oficina que no sale en el directorio.'
for s in (map(int,sys.argv[2:]) if sys.argv[2:] else (3,4,5,6,7,8)):
    torch.manual_seed(s); w,sr=m.generate_voice_design(text=t,language='Spanish',instruct=VOCES['ines'][0],max_new_tokens=150); w=np.asarray(w[0],dtype='float32'); sf.write(f'{S}/cand/ines_b{s}.wav',w,sr)
    n=int(len(w)*16000/sr); x=np.interp(np.arange(n)*sr/16000,np.arange(len(w)),w).astype('float32')
    with torch.no_grad(): h=wp.batch_decode(wm.generate(wp(x,sampling_rate=16000,return_tensors='pt').input_features,language='es',task='transcribe',max_new_tokens=120),skip_special_tokens=True)[0]
    print('semilla',s,medidas(w,sr,t),h,flush=True)
print('FIN')
