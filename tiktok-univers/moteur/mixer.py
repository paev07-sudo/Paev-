#!/usr/bin/env python3
"""Mixage d'un épisode : voix + musique de registre (musique.py) + bruitages du moteur, -14 LUFS.

    python3 mixer.py <episode> <engine_dir>
Prérequis : <episode>/audio/cues.json (node film.mjs cues <episode>), vo.wav, vo.words.json.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ep, engine = sys.argv[1], sys.argv[2]
sys.path.insert(0, os.path.join(engine, 'audio')); sys.path.insert(1, HERE)
import mix
from musique import score_registre

story = json.load(open(os.path.join(ep, 'story.json'), encoding='utf-8'))
words = json.load(open(os.path.join(ep, 'audio', 'vo.words.json'), encoding='utf-8'))
start = {}
for w in words: start.setdefault(w['p'], w['s'])
stops = [start[i] for i in story.get('silences', []) if i in start]
tag = start.get(len(story['phrases']) - 1)
cf = os.path.join(ep, 'audio', 'cues.json')
cues = json.load(open(cf, encoding='utf-8'))
cues['music'] = {'on': True, 'stops': stops, 'tag': tag, 'gain': story.get('musiqueGain', 0)}
json.dump(cues, open(cf, 'w', encoding='utf-8'), indent=1)
reg = story.get('registre', 'larmes')
mix.score = lambda dur, acts, stops, tag, bpm, seed: score_registre(dur, reg, stops, tag, seed)
mix.main(ep)
