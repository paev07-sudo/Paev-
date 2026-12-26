"""Voice pipeline: Piper TTS per line -> pitch/tempo per character -> trimmed, levelled
line files -> one dialogue track with pauses -> word timings (faster-whisper) aligned to the
script words -> mouth cues (Rhubarb, phonetic recognizer) -> video/src/data/timeline.json.

Usage: /opt/serie/venv/bin/python tools/voice.py   (defaults to the tools installed by tools/setup.sh)
"""
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import wave

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
try:
    from piper import PiperVoice, SynthesisConfig
except ImportError:  # only needed for Piper fallback
    PiperVoice = SynthesisConfig = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = os.environ.get('SERIE_TOOLS', '/opt/serie')
PV = sys.argv[1] if len(sys.argv) > 1 else ''
WM = sys.argv[2] if len(sys.argv) > 2 else os.path.join(T, 'fw-small')
RHUBARB = sys.argv[3] if len(sys.argv) > 3 else os.path.join(T, 'rhubarb', 'rhubarb')
SR = 48000
cfg = json.load(open(os.path.join(ROOT, 'sound', 'lines.json')))
out_dir = os.path.join(ROOT, 'video', 'public', 'audio', 'lines')
tmp = os.path.join(ROOT, 'sound', 'tmp')
os.makedirs(out_dir, exist_ok=True)
os.makedirs(tmp, exist_ok=True)

voices = {}


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def synth(line):
    v = cfg['voices'][line['who']]
    cb = os.path.join(ROOT, 'sound', 'cb', line['id'] + '.wav')
    if line.get('fixed'):  # locked series audio (the mentor's CTA)
        raw = os.path.join(ROOT, line['fixed'])
    elif os.path.exists(cb):  # expressive take from tools/cb_voice.py (Chatterbox)
        raw = cb
    else:
        raw = piper(line, v)
    if line.get('tight') and not line.get('fixed'):
        raw = tighten(raw, line['tight'], os.path.join(tmp, line['id'] + '_tight.wav'))
    if line.get('breath') and not line.get('fixed'):
        raw = breathe(raw, line['breath'], os.path.join(tmp, line['id'] + '_breath.wav'))
    return finish(line, v, raw)


def tighten(src, longest, dst):
    """Silences inside a line longer than `longest` seconds are cut down to it. The speech itself is never sped up.
    Set it per line in sound/lines.json ("tight": 0.3) when the episode is a little too long."""
    y, sr = sf.read(src, dtype='float32')
    hop = int(sr * 0.01)
    n = len(y) // hop
    level = np.sqrt(np.mean(y[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    quiet = level < np.max(np.abs(y)) * 10 ** (-38 / 20)
    out, pos, i = [], 0, 0
    fade = int(sr * 0.008)
    while i < n:
        j = i
        while j < n and quiet[j]:
            j += 1
        if j > i and i > 0 and j < n and (j - i) * 0.01 > longest:
            a = int(i * hop + longest * sr / 2)  # keep half of the pause on each side
            b = int(j * hop - longest * sr / 2)
            ramp = np.linspace(0, 1, fade, dtype=np.float32)
            out += [y[pos:a], y[a: a + fade] * (1 - ramp) + y[b - fade: b] * ramp]
            pos = b
        i = max(j, i + 1)
    sf.write(dst, np.concatenate(out + [y[pos:]]), sr)
    return dst


def breathe(src, pauses, dst):
    """Lengthen a pause inside a take, the voice itself is untouched: {"1": 0.5} = the first inner silence of 0.15 s or more
    lasts at least 0.5 s. For two sentences that would mean the opposite when run together (« Surtout pas ! Moins de trades. »)."""
    y, sr = sf.read(src, dtype='float32')
    hop = int(sr * 0.01)
    n = len(y) // hop
    level = np.sqrt(np.mean(y[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    quiet = level < np.max(np.abs(y)) * 10 ** (-38 / 20)
    gaps, i = [], 0
    while i < n:
        j = i
        while j < n and quiet[j]:
            j += 1
        if i > 0 and j < n and j - i >= 15:
            gaps.append((i * hop, j * hop))
        i = max(j, i + 1)
    out, pos = [], 0
    for k, (a, b) in enumerate(gaps, 1):
        more = pauses.get(str(k), 0) - (b - a) / sr
        if more > 0:
            mid = (a + b) // 2
            fade = min(int(sr * 0.008), mid - a, b - mid)
            ramp = np.linspace(1, 0, fade, dtype=np.float32)
            out += [y[pos: mid - fade], y[mid - fade: mid] * ramp, np.zeros(int(more * sr), dtype=np.float32), y[mid: mid + fade] * ramp[::-1]]
            pos = mid + fade
    sf.write(dst, np.concatenate(out + [y[pos:]]), sr)
    return dst


def piper(line, v):
    if v['model'] not in voices:
        voices[v['model']] = PiperVoice.load(os.path.join(PV, v['model'] + '.onnx'))
    raw = os.path.join(tmp, line['id'] + '_raw.wav')
    with wave.open(raw, 'wb') as w:
        voices[v['model']].synthesize_wav(
            line['say'], w,
            syn_config=SynthesisConfig(speaker_id=v['speaker'], length_scale=v['length_scale'], noise_scale=0.6, noise_w_scale=0.75),
        )
    return raw


def finish(line, v, raw):
    pitch = 2 ** (v.get('semitones', 0) / 12)
    af = [f'aresample={SR}']
    if abs(pitch - 1) > 1e-3 or abs(v.get('tempo', 1) - 1) > 1e-3:
        af.append(f"rubberband=pitch={pitch:.5f}:tempo={v.get('tempo', 1)}:formant=preserved")
    # trim silence at both ends, small fades, level each line to the same loudness
    af += [
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02',
        'areverse',
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06',
        'areverse',
        'afade=t=in:d=0.01',
        'loudnorm=I=-18:TP=-2:LRA=11',
        f'aresample={SR}',
    ]
    dst = os.path.join(out_dir, line['id'] + '.wav')
    run(['ffmpeg', '-y', '-i', raw, '-af', ','.join(af), '-ac', '1', '-c:a', 'pcm_s16le', dst])
    return dst


def norm_words(s):
    return [w for w in re.findall(r"[\wÀ-ÿœ'’−%$]+", s.lower())]


def glue(text):
    """Displayed words. Punctuation, unit signs and thousands stay with their number: "2 000 $ !" is one word."""
    out = []
    for tok in text.split():
        prev_is_number = out and re.search(r'\d$', out[-1])
        if out and not re.search(r'[\wÀ-ÿ%$€]', tok):
            out[-1] += '\u00a0' + tok
        elif prev_is_number and re.match(r'[%$€]', tok):
            out[-1] += '\u00a0' + tok
        elif prev_is_number and re.search(r'(^|[^\d,])\d{1,3}(\u202f\d{3})*$', out[-1]) and re.match(r'\d{3}(?!\d)', tok):
            out[-1] += '\u202f' + tok
        else:
            out.append(tok)
    return out


_wm = None


def whisper():
    global _wm
    if _wm is None:
        _wm = WhisperModel(WM, device='cpu', compute_type='int8')
    return _wm


def analyse(line, f, dur):
    """Word times and mouth shapes of one line, counted from the start of its file. Kept in sound/tmp/cache: a line
    whose sound and text have not changed is not analysed twice."""
    key = hashlib.sha1(open(f, 'rb').read() + repr((line['say'], line['text'], 1)).encode()).hexdigest()
    kept = os.path.join(tmp, 'cache', key + '.json')
    if os.path.exists(kept):
        return json.load(open(kept))
    # word timings from whisper, mapped onto the words as displayed
    y16 = subprocess.run(['ffmpeg', '-i', f, '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout
    a16 = np.frombuffer(y16, dtype=np.float32)
    said_tokens = [re.sub(r'[^\wÀ-ÿœ\']', '', w) for w in norm_words(line['say'])]
    heard, heard_tokens = None, None
    for prompt in (line['say'], None):  # the prompt sometimes triggers a stock hallucination
        segs, _ = whisper().transcribe(a16, language='fr', word_timestamps=True, initial_prompt=prompt)
        h = [w for s in segs for w in (s.words or [])]
        ht = [re.sub(r'[^\wÀ-ÿœ\']', '', w.word.lower()) for w in h]
        r = difflib.SequenceMatcher(a=said_tokens, b=ht, autojunk=False).ratio()
        if heard is None or r > best_r:
            heard, heard_tokens, best_r = h, ht, r
        if r > 0.8:
            break
    sm = difflib.SequenceMatcher(a=said_tokens, b=heard_tokens, autojunk=False)
    said_times = [None] * len(said_tokens)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            said_times[blk.a + k] = (heard[blk.b + k].start, heard[blk.b + k].end)
    # fill gaps by spreading over the neighbours, weighted by word length
    n = len(said_tokens)
    i = 0
    while i < n:
        if said_times[i] is None:
            j = i
            while j < n and said_times[j] is None:
                j += 1
            a = said_times[i - 1][1] if i > 0 else 0.0
            b = said_times[j][0] if j < n else dur
            lens = [max(1, len(said_tokens[k])) for k in range(i, j)]
            tot = sum(lens)
            acc = a
            for k in range(i, j):
                d = (b - a) * lens[k - i] / tot
                said_times[k] = (acc, acc + d)
                acc += d
            i = j
        else:
            i += 1
    # map spoken tokens to displayed words: matched words keep their time, each run of
    # unmatched displayed words ("1 %") takes the time of the unmatched spoken run ("un pour cent")
    shown = glue(line['text'])
    shown_n = [re.sub(r'[^\wÀ-ÿœ\']', '', w.lower()) for w in shown]
    sm2 = difflib.SequenceMatcher(a=shown_n, b=said_tokens, autojunk=False)
    shown_span = [None] * len(shown)
    prev_a, prev_b = 0, 0
    for blk in sm2.get_matching_blocks():
        ga, gb = range(prev_a, blk.a), range(prev_b, blk.b)
        if len(ga):
            a0 = said_times[gb[0]][0] if len(gb) else (said_times[prev_b - 1][1] if prev_b else 0.0)
            b0 = said_times[gb[-1]][1] if len(gb) else a0
            step = (b0 - a0) / len(ga)
            for q, k in enumerate(ga):
                shown_span[k] = (a0 + q * step, a0 + (q + 1) * step)
        for k in range(blk.size):
            shown_span[blk.a + k] = said_times[blk.b + k]
        prev_a, prev_b = blk.a + blk.size, blk.b + blk.size
    # mouth cues
    cues_json = os.path.join(tmp, line['id'] + '_mouth.json')
    dlg = os.path.join(tmp, line['id'] + '.txt')
    open(dlg, 'w').write(line['say'])
    run([RHUBARB, '-r', 'phonetic', '-f', 'json', '--extendedShapes', 'GHX', '-d', dlg, '-o', cues_json, f])
    cues = json.load(open(cues_json))['mouthCues']
    found = {
        'words': [{'w': shown[k], 's': float(shown_span[k][0]), 'e': float(shown_span[k][1])} for k in range(len(shown))],
        'mouth': cues,
        'heard': ' '.join(w.word.strip() for w in heard),
    }
    os.makedirs(os.path.dirname(kept), exist_ok=True)
    json.dump(found, open(kept, 'w'), ensure_ascii=False)
    return found


def on_sound(words, y, sr):
    """After a pause, whisper starts a word at the beginning of the silence: the caption (and the picture anchored on it) would come
    up to 0.4 s before the voice. A word that starts with 0.12 s of silence or more starts at its first sound instead."""
    hop = int(0.01 * sr)
    loud = [float(np.sqrt((y[k:k + 2 * hop] ** 2).mean())) > 10 ** (-45 / 20) for k in range(0, max(1, len(y) - 2 * hop), hop)]
    out = [dict(w) for w in words]
    for i in range(1, len(out)):
        a, b = int(out[i]['s'] * 100), min(len(loud), int(out[i]['e'] * 100))
        k = a
        while k < b and not loud[k]:
            k += 1
        if k - a < 12 or k >= b:
            continue
        q = a
        while q > 0 and not loud[q - 1]:
            q -= 1
        out[i]['s'] = k / 100 - 0.02
        out[i - 1]['e'] = max(out[i - 1]['s'] + 0.05, min(out[i - 1]['e'], q / 100 + 0.02))
    return out


def main():
    t = cfg['start']
    timeline = []
    track = []
    if t > 0:
        track.append(np.zeros(int(t * SR), dtype=np.float32))
    for line in cfg['lines']:
        f = synth(line)
        y, sr = sf.read(f, dtype='float32')
        dur = len(y) / SR
        found = analyse(line, f, dur)
        found['words'] = on_sound(found['words'], y, sr)
        timeline.append({
            'id': line['id'], 'who': line['who'], 'text': line['text'],
            'start': round(t, 3), 'end': round(t + dur, 3),
            'words': [{'w': w['w'], 's': round(t + w['s'], 3), 'e': round(t + w['e'], 3)} for w in found['words']],
            'mouth': [{'s': round(t + c['start'], 3), 'e': round(t + c['end'], 3), 'v': c['value']} for c in found['mouth']],
            'heard': found['heard'],
        })
        print(f"{line['id']} {line['who']:9s} {dur:5.2f}s  heard: {timeline[-1]['heard']}", flush=True)
        track.append(y)
        t += dur
        if line['pause'] > 0:
            track.append(np.zeros(int(line['pause'] * SR), dtype=np.float32))
            t += line['pause']
    full = np.concatenate(track)
    sf.write(os.path.join(ROOT, 'video', 'public', 'audio', 'voice.wav'), full, SR, subtype='PCM_16')
    os.makedirs(os.path.join(ROOT, 'video', 'src', 'data'), exist_ok=True)
    json.dump({'duration': round(t, 3), 'lines': timeline}, open(os.path.join(ROOT, 'video', 'src', 'data', 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
    print('total', round(t, 2), 's')


main()
