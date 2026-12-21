"""Exécuté par voix.py dans l'environnement Chatterbox : génère une liste de phrases en une fois (le modèle n'est chargé qu'une fois)."""
import json, os, sys
import torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

job = json.load(open(sys.argv[1]))
m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
torch.manual_seed(job.get('graine', 0)); ref = job['ref'] if os.path.exists(job['ref']) else None
for text, out in zip(job['texts'], job['outs']):
    w = m.generate(text, language_id='fr', audio_prompt_path=ref, exaggeration=job.get('emo', 0.5), cfg_weight=0.5)
    ta.save(out, w, m.sr)
    print('ok', os.path.basename(out), flush=True)
