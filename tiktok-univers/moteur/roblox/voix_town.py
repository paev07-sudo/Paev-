#!/usr/bin/env python3
"""Voix française pour un clip town-story-engine (style Roblox).

    python3 voix_town.py <clip_dir> [02|04]

Lit <clip_dir>/plan.json (une phrase par beat), fabrique la voix avec nos voix 02 (Chatterbox) ou 04 (Piper),
puis écrit ce que le moteur attend : script.txt, audio/vo.wav (48 kHz mono) et timings.json
({"words", "times", "duration"}), de sorte que `make_video.py check/preview/final` marche sans voix Microsoft.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import voix  # noqa: E402

# prononciation des mots de tendances (la voix française lit « seven » à la française sinon)
PRONONCE = {'seven': 'sévène', 'Seven': 'Sévène', 'huss': 'housse', 'Huss': 'Housse', 'tchiki': 'tchiki', 'brr': 'brrr'}


def _fr(t):
    return ' '.join(PRONONCE.get(w.strip('!?.,'), w.strip('!?.,')) + w[len(w.rstrip('!?.,')):] if w.strip('!?.,') in PRONONCE
                    else w for w in t.split())


_piper, _cb = voix.piper, voix.chatterbox_batch
voix.piper = lambda text, out, speed=1.0: _piper(_fr(text), out, speed)
voix.chatterbox_batch = lambda texts, outs, emo: _cb([_fr(t) for t in texts], outs, emo)

clip = os.path.abspath(sys.argv[1])
plan = json.load(open(os.path.join(clip, 'plan.json'), encoding='utf8'))
texts = [b['text'] for b in plan['beats']]
for t in texts:
    if voix.say_text(t).split() != t.split():
        sys.exit('beat avec guillemets ou [didascalie] : enlève-les du texte : ' + t)
work = os.path.join(clip, 'fr')
os.makedirs(work, exist_ok=True)
story = dict(phrases=texts, voix=sys.argv[2] if len(sys.argv) > 2 else plan.get('voix', '04'),
             vitesse=plan.get('vitesse', 1.12), pause=plan.get('pause', 0.2), emotion=plan.get('emotion', 0.55))
json.dump(story, open(os.path.join(work, 'story.json'), 'w'), ensure_ascii=False)
voix.main(work)
words = json.load(open(os.path.join(work, 'audio', 'vo.words.json')))
toks = ' '.join(texts).split()
assert [w['w'] for w in words] == toks, 'mots désalignés'
os.makedirs(os.path.join(clip, 'audio'), exist_ok=True)
open(os.path.join(clip, 'script.txt'), 'w', encoding='utf8').write(' '.join(texts))
out = os.path.join(clip, 'audio', 'vo.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(work, 'audio', 'vo.wav'), '-ar', '48000', '-ac', '1', out],
               check=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out],
                           capture_output=True, text=True).stdout)
json.dump(dict(words=toks, times=[[w['s'], w['e']] for w in words], duration=round(dur, 3)),
          open(os.path.join(clip, 'timings.json'), 'w'), indent=0)
print('timings.json : %d mots, %.1f s' % (len(toks), dur))
