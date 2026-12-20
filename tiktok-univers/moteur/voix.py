#!/usr/bin/env python3
"""Voix off d'un épisode : une prise par phrase, puis assemblage avec des pauses.

    python3 voix.py <projet>            lit <projet>/story.json
                                        écrit <projet>/audio/vo.wav et <projet>/audio/vo.words.json

story.json : "voix": "02" (Chatterbox, naturelle) ou "04" (Piper Pierre, instantanée).
Chaque mot reçoit {w, s, e, p} : texte, début, fin (secondes), indice de phrase.
Le timing de chaque phrase est exact (prises séparées). À l'intérieur d'une phrase, Whisper aligne
les mots quand il est disponible ; sinon ils sont répartis selon leur longueur.
"""
import json, os, re, subprocess, sys, tempfile, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 24000
PIPER_MODEL = os.environ.get('PIPER_MODEL', os.path.join(HERE, 'modeles', 'fr_FR-upmc-medium.onnx'))
CB_PY = os.environ.get('CHATTERBOX_PY', os.path.expanduser('~/.venvs/chatterbox/bin/python'))
REF_VOICE = os.path.join(HERE, 'modeles', 'reference-pierre.wav')


def read(path):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, dtype=np.float32).copy()


def trim(x, thr=0.012):
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a, b = max(0, idx[0] - int(0.03 * SR)), min(len(x), idx[-1] + int(0.06 * SR))
    return x[a:b]


def piper(text, out, speed=1.0):
    subprocess.run([sys.executable, '-m', 'piper', '-m', PIPER_MODEL, '-s', '1', '--length-scale', str(1 / speed), '-f', out],
                   input=text.encode(), check=True, capture_output=True)


def chatterbox_batch(texts, outs, emo):
    job = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False)
    json.dump({'texts': texts, 'outs': outs, 'ref': REF_VOICE, 'emo': emo}, job); job.close()
    subprocess.run([CB_PY, '-I', os.path.join(HERE, 'chatterbox_job.py'), job.name], check=True)


def say_text(s):
    # ce que la voix prononce : sans guillemets ni didascalies
    s = re.sub(r'\[[^\]]*\]', '', s)
    return s.replace('«', '').replace('»', '').replace('"', '').strip()


def align(words, clip, t0):
    """répartit les mots d'une phrase dans sa prise : Whisper si possible, sinon au prorata des lettres"""
    dur = len(clip) / SR
    try:
        from faster_whisper import WhisperModel
        global _WM
        if '_WM' not in globals():
            _WM = WhisperModel('small', device='cpu', compute_type='int8')
        a16 = np.interp(np.arange(0, len(clip), SR / 16000), np.arange(len(clip)), clip).astype(np.float32)
        segs, _ = _WM.transcribe(a16, language='fr', word_timestamps=True)
        hw = [w for s in segs for w in s.words]
        if len(hw) == len(words):
            return [{'w': w, 's': round(t0 + h.start, 3), 'e': round(t0 + h.end, 3)} for w, h in zip(words, hw)]
    except Exception:
        pass
    L = np.array([max(2, len(re.sub(r'\W', '', w))) for w in words], float)
    edges = np.concatenate([[0], np.cumsum(L)]) / L.sum() * dur
    return [{'w': w, 's': round(t0 + edges[k], 3), 'e': round(t0 + edges[k + 1] - 0.02, 3)} for k, w in enumerate(words)]


def main(proj):
    story = json.load(open(os.path.join(proj, 'story.json')))
    os.makedirs(os.path.join(proj, 'audio', 'prises'), exist_ok=True)
    voice = str(story.get('voix', '04'))
    phrases = story['phrases']
    outs = [os.path.join(proj, 'audio', 'prises', f'p{i:03d}.wav') for i in range(len(phrases))]
    if voice == '02' and os.path.exists(CB_PY):
        todo = [(say_text(p), o) for p, o in zip(phrases, outs) if not os.path.exists(o)]
        if todo: chatterbox_batch([t for t, _ in todo], [o for _, o in todo], story.get('emotion', 0.5))
    else:
        if voice == '02': print('Chatterbox absent : voix 04 utilisée', file=sys.stderr)
        for p, o in zip(phrases, outs):
            if not os.path.exists(o): piper(say_text(p), o, story.get('vitesse', 1.08))
    pause = story.get('pause', 0.26)
    t = 0.35
    audio = [np.zeros(int(t * SR), np.float32)]
    words = []
    for i, (p, o) in enumerate(zip(phrases, outs)):
        clip = trim(read(o))
        ws = say_text(p).split()
        for w in align(ws, clip, t): w['p'] = i; words.append(w)
        audio.append(clip); t += len(clip) / SR
        gap = pause * (2.4 if p.rstrip().endswith(('…', '...')) or i in story.get('silences', []) else 1)
        audio.append(np.zeros(int(gap * SR), np.float32)); t += gap
    x = np.concatenate(audio)
    x = x / max(1e-6, np.abs(x).max()) * 0.89
    with wave.open(os.path.join(proj, 'audio', 'vo.wav'), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype(np.int16).tobytes())
    json.dump(words, open(os.path.join(proj, 'audio', 'vo.words.json'), 'w'), ensure_ascii=False)
    n = len(words); span = words[-1]['e'] - words[0]['s']
    print(f'voix {voice} : {len(phrases)} phrases, {n} mots, {len(x) / SR:.1f} s, {n / span * 60:.0f} mots/min')


if __name__ == '__main__':
    main(sys.argv[1])
