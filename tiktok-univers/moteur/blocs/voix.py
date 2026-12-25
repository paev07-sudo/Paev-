#!/usr/bin/env python3
"""Voix d'un épisode à plusieurs personnages, calée sur les plans.

    python3 voix.py <episode> [--brouillon]     lit <episode>/texte.txt, écrit <episode>/voix.wav et <episode>/timings.json

texte.txt : « {plan} » ouvre un nouveau plan, « {+repere} » note un instant, « [0.5] » ajoute un silence,
« nom: » en début de ligne fait parler un personnage. En-tête : « @nom voix clé=valeur… »
(voix : 02 Chatterbox timbre Pierre, 02-siwis / 02-gilles / 02-jessica Chatterbox avec un autre timbre,
04 Pierre, jessica, siwis, gilles en Piper ; vitesse, hauteur en demi-tons, emotion, volume, echo=0.5 haut-parleur, mur=1100 voix à travers un mur (coupure en Hz), silence=0.2 longueur
maximale des silences entre les phrases d'une même ligne : le débit devient plus vif).
Les prises Chatterbox sont relues par Whisper : une prise mal prononcée est refaite, la meilleure est gardée.
Chaque ligne est une prise gardée dans <episode>/prises/ : seules les lignes modifiées sont refaites.
--brouillon : tout en Piper (instantané), pour caler les images avant la vraie voix.
--verifie : réécoute aussi les prises déjà faites et refait les mauvaises.
"""
import difflib, hashlib, json, os, re, subprocess, sys, tempfile, unicodedata, wave
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__)); MOTEUR = os.path.dirname(ICI); MOD = os.path.join(MOTEUR, 'modeles')
SR, HZ = 48000, 30
PIPER = {'04': ('fr_FR-upmc-medium', 1), 'pierre': ('fr_FR-upmc-medium', 1), 'jessica': ('fr_FR-upmc-medium', 0), 'siwis': ('fr_FR-siwis-medium', None), 'gilles': ('fr_FR-gilles-low', None)}
CB_PY = os.environ.get('CHATTERBOX_PY', os.path.expanduser('~/.venvs/chatterbox/bin/python')); REF = os.path.join(MOD, 'reference-pierre.wav')
PRONONCE = {'chihuahua': 'chihouawa', 'seven': 'sévène', 'huss': 'housse', 'brr': 'brrr', 'pizza': 'pidza', 'pizzas': 'pidzas', 'cp': 'cé pé',
            'ce1': 'cé heu un', 'ce2': 'cé heu deux', 'cm1': 'cé aime un', 'cm2': 'cé aime deux'}  # sans ça, « CM1 » est lu « centimètre un »
prononce = lambda t: re.sub(r'\b(' + '|'.join(PRONONCE) + r')\b', lambda m: PRONONCE[m[1].lower()].capitalize() if m[1][0].isupper() else PRONONCE[m[1].lower()], t, flags=re.I)


def lire(p, filtre=None):
    c = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', filtre] if filtre else []) + ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, np.float32).copy()


def analyse(chemin):
    roles, lignes = {'voix': {'v': '02'}}, []
    for brut in open(chemin, encoding='utf8'):
        l = brut.strip()
        if not l or l.startswith('#'): continue
        if l.startswith('@'):
            q = l[1:].split(); d = {'v': q[1]}
            for kv in q[2:]: k, v = kv.split('='); d[k] = float(v)
            roles[q[0]] = d; continue
        m = re.match(r'^([a-zà-ÿ_]+):\s+(.*)$', l); qui, l = (m[1], m[2]) if m and m[1] in roles else ('voix', l)
        jetons = [t for t in re.findall(r'\{[^}]+\}|\[[\d.]+\]|[^\s{}\[\]]+', l)]; mots, marques = [], []
        for t in jetons:
            if t[0] == '{': marques.append((len(mots), 'evt' if t[1] == '+' else 'plan', t.strip('{}+')))
            elif t[0] == '[': marques.append((len(mots), 'silence', float(t[1:-1])))
            elif re.fullmatch(r'[?!:;…«».,–—-]+', t) and mots: mots[-1] += '\u202f' + t if t[0] in '?!:;»' else t
            else: mots.append(t)
        lignes.append(dict(qui=qui, mots=mots, marques=marques))
    return roles, lignes


def coupe(x, seuil=.006):
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); i = np.where(e > seuil * max(.2, e.max() * 4))[0]
    if not len(i): return x
    a, b = max(0, i[0] - int(.02 * SR)), min(len(x), i[-1] + int(.07 * SR)); x = x[a:b].copy(); n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-n * 3:] *= np.linspace(1, 0, n * 3); return x


norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode())


def whisper(x, amorce=None):
    from faster_whisper import WhisperModel
    global _W
    if '_W' not in globals(): _W = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
    a = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32); a = np.concatenate([a, np.zeros(8000, np.float32)])
    return [w for s in _W.transcribe(a, language='fr', word_timestamps=True, initial_prompt=amorce, condition_on_previous_text=False)[0] for w in s.words]


def phon(t):
    """prononciation (API), pour que « ni échangé » et « n'y changez » soient jugés pareils"""
    global _P
    if '_P' not in globals():
        from piper.phonemize_espeak import EspeakPhonemizer
        _P = EspeakPhonemizer()
    return re.sub(r'[^a-zà-ÿœɑɔəɛɡɥɲŋʁʃʒʀøœ̃]', '', unicodedata.normalize('NFC', ''.join(c for q in _P.phonemize('fr', re.sub(r'[…«»—–]', ' ', t)) for c in q)).lower())


def trous(x, mini=.11):
    """silences d'au moins « mini » secondes : [(début, fin)…] ; le silence final compte aussi"""
    e = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, 'same')); calme = np.concatenate([[False], e < max(.004, .07 * e.max()), [False]]); d = np.flatnonzero(np.diff(calme.astype(int))); return [(a / SR, b / SR) for a, b in zip(d[::2], d[1::2]) if (b - a) / SR >= mini]


def serre(x, maxi):
    """raccourcit les silences intérieurs de plus de « maxi » secondes, pour un débit vif"""
    d = len(x) / SR; l, p = [], 0; n = int(.004 * SR)
    for a, b in trous(x, maxi + .03):
        if a < .05 or b > d - .05: continue
        i, j = int((a + maxi * .45) * SR), int((b - maxi * .55) * SR); m = x[p:i].copy(); m[-n:] *= np.linspace(1, 0, n)
        if l: m[:n] *= np.linspace(0, 1, n)
        l.append(m); p = j
    m = x[p:].copy()
    if l: m[:n] *= np.linspace(0, 1, n)
    return np.concatenate(l + [m])


def nettoie(x, txt):
    """coupe ce que le modèle ajoute après la phrase (mot répété, souffle, bafouillage)"""
    if len([m for m in txt.split() if norm(m)]) == 1:
        g = [(a, b) for a, b in trous(x, .22) if a > .12]
        if g: return x[:int((g[0][0] + .06) * SR)]
    try: h = whisper(x)
    except Exception: return x
    A, B = [norm(m) for m in txt.split() if norm(m)], [norm(w.word) for w in h]; b = [q for q in difflib.SequenceMatcher(None, A, B, False).get_matching_blocks() if q.size]
    if not b: return x
    f = h[b[-1].b + b[-1].size - 1].end if b[-1].a + b[-1].size >= len(A) - 1 else h[-1].end
    if len(B) > len(A) and A == B[:len(A)]: f = h[len(A) - 1].end
    e = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, 'same')); i = max(0, int((f - .06) * SR)); calme = e < max(.008, .06 * e.max()); n = int(.11 * SR); c = np.cumsum(np.concatenate([[0], calme.astype(int)]))
    for k in range(i, len(x) - n, 240):
        if c[k + n] - c[k] >= n * .97: return x[:k + int(.05 * SR)]
    return x


def cale(mots, x):
    """début et fin de chaque mot : jusqu'à trois écoutes, on garde celle dont les durées de mots sont les plus vraisemblables"""
    L = np.array([max(2, len(norm(m))) for m in mots], float); ess = []
    for amorce in (' '.join(mots), None, 'Voici la phrase : ' + ' '.join(mots)):
        r = _phrases(mots, x, _cale(mots, x, amorce)); D = np.array([b - a for a, b in r]); c = float(np.mean(np.abs(np.log(np.maximum(D, .02) / (D.sum() * L / L.sum()))))) + max(0, D.max() - 1.1); ess.append((c, r))
        if c < .55: break
    c, r = min(ess, key=lambda q: q[0])
    if c > .9: print(f'  calage douteux ({c:.2f}) : {" ".join(mots)}', file=sys.stderr)
    return r


def _phrases(mots, x, r):
    """recale chaque début de phrase sur la fin du silence qui la précède, et étale les mots de la phrase entre les deux silences"""
    n, d = len(mots), len(x) / SR; B = [i for i in range(1, n) if re.search(r'[.!?…]\W*$', mots[i - 1])]; G = [g for g in trous(x, .16) if g[0] > .05 and g[1] < d - .05]
    if not B or not G: return r
    INF = 1e9; C = [[INF] * (len(G) + 1) for _ in range(len(B) + 1)]; V = {}
    for j in range(len(G) + 1): C[0][j] = 0
    for i, b in enumerate(B, 1):
        for j in range(len(G) + 1):
            ch = [(C[i - 1][j] + .8, 0)]
            if j: ch += [(C[i][j - 1], 1), (C[i - 1][j - 1] + min(abs(G[j - 1][1] - r[b][0]), .9) - .5 * min(.5, G[j - 1][1] - G[j - 1][0]), 2)]
            C[i][j], V[i, j] = min(ch)
    i, j, pris = len(B), len(G), {}
    while i:
        v = V[i, j]
        if v == 2: pris[B[i - 1]] = G[j - 1]; i -= 1; j -= 1
        elif v == 1: j -= 1
        else: i -= 1
    bornes = sorted(pris); deb = [0] + bornes; fin = bornes + [n]; q = [list(w) for w in r]
    for a, b in zip(deb, fin):
        s0, s1 = r[a][0], r[b - 1][1]; t0 = pris[a][1] - .015 if a in pris else s0; t1 = pris[b][0] + .03 if b in pris else max(s1, t0 + .1); k = (t1 - t0) / max(.05, s1 - s0)
        for w in range(a, b): q[w] = [t0 + (r[w][0] - s0) * k, t0 + (r[w][1] - s0) * k]
    return q


def _cale(mots, x, amorce):
    """Whisper, recollé au texte ; les mots manquants sont répartis entre leurs voisins"""
    n, d = len(mots), len(x) / SR; t = [None] * n
    try:
        h = whisper(x, amorce)
        A, B = [norm(m) for m in mots], [norm(w.word) for w in h]
        for i, j, k in difflib.SequenceMatcher(None, A, B, False).get_matching_blocks():
            for q in range(k): t[i + q] = (h[j + q].start, h[j + q].end)
        if len(A) == len(B): t = [u or (w.start, w.end) for u, w in zip(t, h)]
    except Exception as e: print('  calage approximatif :', e, file=sys.stderr)
    i = 0
    while i < n:
        if t[i]: i += 1; continue
        j = i
        while j < n and not t[j]: j += 1
        a, b = t[i - 1][1] if i else 0, t[j][0] if j < n else d; L = np.array([max(2, len(norm(m))) for m in mots[i:j]], float); c = np.concatenate([[0], np.cumsum(L)]) / L.sum() * max(b - a, .05) + a
        for q in range(i, j): t[q] = (c[q - i], c[q - i + 1])
        i = j
    r, p = [], 0
    for a, b in t: a = min(max(a, p), d); b = min(max(b, a + .05), d); r.append([a, b]); p = a + .03
    r[0][0] = min(r[0][0], .06); return r


_notes, SEUIL = {}, .93
def note(txt, f):
    """0 à 1 : la prise dit-elle bien le texte, sans longueur anormale ? (écoutée sans indice)"""
    k = (f, os.path.getmtime(f))
    if k in _notes: return _notes[k]
    try: x = coupe(nettoie(lire(f), txt)); d = len(x) / SR; h = ' '.join(w.word for w in whisper(x)); s = max(difflib.SequenceMatcher(None, u(txt), u(h), False).ratio() for u in (phon, norm)); s -= max(0, d / (.35 + len(norm(txt)) * .062) - 1.6) * .4
    except Exception as e: print('  note impossible :', e, file=sys.stderr); s = .95; h = '?'
    if s < SEUIL: print(f'  {s:.2f} « {txt} » entendu « {h.strip()} »', file=sys.stderr)
    _notes[k] = s; return s


def prises(ep, roles, lignes, brouillon, verifie=False):
    dos = os.path.join(ep, 'prises'); os.makedirs(dos, exist_ok=True); cb, res = {}, []
    for l in lignes:
        if not l['mots']: res.append(None); continue
        r = roles[l['qui']]; txt = ' '.join(l['mots']).replace('\u202f', ' ').replace('«', '').replace('»', '').strip(); txt = prononce(' '.join(txt.split())); txt = r.get('avant', '') + txt
        v = r['v'] if not (brouillon and r['v'][:2] == '02') else r['v'][3:] or '04'; emo = r.get('emotion', .5); cle = hashlib.md5(json.dumps([v, txt, emo if v[:2] == '02' else 0, r.get('prise', 0)]).encode()).hexdigest()[:10]; f = os.path.join(dos, f'{v}-{cle}.wav'); res.append(f)
        if os.path.exists(f) and not (verifie and v[:2] == '02' and note(txt, f) < SEUIL): continue
        if v[:2] == '02':
            q = cb.setdefault((emo, v[3:] or 'pierre'), [])
            if (txt, f) not in q: q.append((txt, f))
        else:
            m, s = PIPER[v]; c = [sys.executable, '-m', 'piper', '-m', os.path.join(MOD, m + '.onnx')] + (['-s', str(s)] if s is not None else []) + ['-f', f]; subprocess.run(c, input=txt.encode(), check=True, capture_output=True)
    for (emo, timbre), l in cb.items():
        ref = os.path.join(MOD, f'reference-{timbre}.wav'); assert os.path.exists(ref), ref
        for essai in range(3):  # une prise ratée (mots manquants, souffle, bafouillage) est refaite, on garde la meilleure
            j = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump(dict(texts=[a for a, _ in l], outs=[b + f'.e{essai}.wav' for _, b in l], ref=ref, emo=emo, graine=100 + essai), j); j.close(); subprocess.run([CB_PY, '-I', os.path.join(MOTEUR, 'chatterbox_job.py'), j.name], check=True)
            reste = []
            for a, b in l:
                n, best = note(a, b + f'.e{essai}.wav'), -1
                if os.path.exists(b): best = note(a, b)
                if n > best: os.replace(b + f'.e{essai}.wav', b)
                else: os.remove(b + f'.e{essai}.wav')
                if max(n, best) < (.7 if re.search(r'brr|housse', a, re.I) else SEUIL): reste.append((a, b))
            l = reste
            if not l: break
    return res


def propre(f, mots):
    """version sans ajout parasite d'une prise Chatterbox, mise en cache"""
    if not os.path.basename(f).startswith('02-'): return f
    g = f[:-4] + '.net2.wav'
    if not os.path.exists(g) or os.path.getmtime(g) < os.path.getmtime(f):
        x = nettoie(lire(f), ' '.join(mots).replace('\u202f', ' '))
        with wave.open(g, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    return g


def derriere(x, fc):
    """voix entendue à travers un mur : aigus étouffés à partir de fc (Hz), même force"""
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); y = np.fft.irfft(F * (.94 / np.sqrt(1 + (f / fc) ** 6) + .06), len(x)); e = lambda z: np.sqrt(np.mean(z ** 2) + 1e-12)
    return (y * e(x) / e(y) * .92).astype(np.float32)


def main():
    ep = os.path.abspath(sys.argv[1]); brouillon = '--brouillon' in sys.argv; roles, lignes = analyse(os.path.join(ep, 'texte.txt')); fs = prises(ep, roles, lignes, brouillon, '--verifie' in sys.argv)
    pause = roles['voix'].get('pause', .16); T = .12; piste = np.zeros(int(400 * SR), np.float32); mots, coupes, evts, env = [], [], {}, {}; fin_prec = 0.
    for l, f in zip(lignes, fs):
        if f is None:
            for _, g, v in l['marques']:
                if g == 'plan': coupes.append((v, fin_prec + .1 if T - fin_prec > .12 and not (coupes and coupes[-1][1] > fin_prec) else T))  # deux plans muets de suite : le second commence après le silence du premier
                elif g == 'evt': evts[v] = T
                else: T += v
            continue
        r = roles[l['qui']]; vit, ht = r.get('vitesse', 1), r.get('hauteur', 0); flt = [f'rubberband=tempo={vit}:pitch={2 ** (ht / 12):.5f}:formant={"shifted" if r.get("formant", 1) else "preserved"}'] if vit != 1 or ht else []; x = coupe(lire(propre(f, l['mots']), ','.join(flt) or None))
        x = serre(x, r['silence']) if r.get('silence') else x; rms = np.sqrt(np.mean(x[np.abs(x) > .01] ** 2) + 1e-9); x = x * (.115 * r.get('volume', 1) / rms); x = np.tanh(x * 1.1) / 1.1
        for i, g, v in l['marques']:
            if g == 'silence' and i == 0: T += v
        cc = f[:-4] + f'-{int(os.path.getmtime(f)) % 100000}{hashlib.md5(json.dumps([vit, ht, l["mots"], r.get("silence", 0), 4]).encode()).hexdigest()[:6]}.json'
        if os.path.exists(cc): w = json.load(open(cc))
        else: w = cale(l['mots'], x); json.dump(w, open(cc, 'w'))
        i0 = int(T * SR); piste[i0:i0 + len(x)] += derriere(x, r['mur']) if r.get('mur') else x; s = [(T + a, T + b) for a, b in w]
        if r.get('echo'):  # haut-parleur : trois retours de plus en plus faibles, sous la suite
            for k in (1, 2, 3): j = i0 + int(k * .24 * SR); piste[j:j + len(x)] += x * r['echo'] ** k
        for i, g, v in l['marques']:
            if g == 'evt': evts[v] = s[i][0] if i < len(s) else T + len(x) / SR
            elif g == 'plan':
                a = s[i][0] if i < len(s) else T + len(x) / SR + .1; p = s[i - 1][1] if i else fin_prec; coupes.append((v, max(p, a - .1, a - (a - p) * .6) if a > p else a))
        for (a, b), m in zip(s, l['mots']): mots.append(dict(w=m, d=a, f=b, qui=l['qui']))
        e = env.setdefault(l['qui'], np.zeros(400 * HZ)); k = SR // HZ; q = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same'))[::k]; e[round(T * HZ):round(T * HZ) + len(q)] = np.clip(q / .16, 0, 1); fin_prec = T + len(x) / SR; T = fin_prec + pause
        for i, g, v in l['marques']:
            if g == 'silence' and i > 0: T += v
    duree = round(max(T, fin_prec + .3), 3); coupes.sort(key=lambda c: c[1]); coupes[0] = (coupes[0][0], 0.)
    plans = [dict(id=c[0], debut=round(c[1], 3), fin=round(coupes[i + 1][1] if i + 1 < len(coupes) else duree, 3)) for i, c in enumerate(coupes)]
    # sous-titres : un mot à la fois, les mots trop brefs sont collés au suivant
    st, i = [], 0; net = lambda m: re.sub(r'[\u202f\s]*[.,:;…«»]+$', '', re.sub(r'^[«\s\u202f]+', '', m)).replace('\u202f', '\u00a0')
    while i < len(mots):
        j = i
        while j + 1 < len(mots) and mots[j + 1]['d'] - mots[i]['d'] < .17 and mots[j + 1]['qui'] == mots[i]['qui'] and not re.search(r'[.!?:…]$', mots[j]['w']) and len(' '.join(m['w'] for m in mots[i:j + 2])) <= 13: j += 1
        st.append(dict(txt=' '.join(net(m['w']) for m in mots[i:j + 1]), d=round(mots[i]['d'], 3), f=round(mots[j]['f'], 3), **({'qui': mots[i]['qui']} if mots[i]['qui'] != 'voix' else {}))); i = j + 1
    x = piste[:int(duree * SR)]; x = x / max(1e-6, np.abs(x).max()) * .89
    with wave.open(os.path.join(ep, 'voix.wav'), 'wb') as g: g.setnchannels(1); g.setsampwidth(2); g.setframerate(SR); g.writeframes((x * 32767).astype(np.int16).tobytes())
    json.dump(dict(duree=duree, plans=plans, evts={k: round(v, 3) for k, v in evts.items()}, mots=st, envHz=HZ, env={k: [round(float(v), 2) for v in e[:int(duree * HZ) + 2]] for k, e in env.items() if k != 'voix'}), open(os.path.join(ep, 'timings.json'), 'w'), ensure_ascii=False)
    n = len(mots); print(f'{n} mots, {len(plans)} plans, {duree:.1f} s, {n / duree * 60:.0f} mots/min, {duree / len(plans):.2f} s par plan'); courts = [f"{p['id']} {p['fin'] - p['debut']:.2f}" for p in plans if p['fin'] - p['debut'] < .55]
    if courts: print('plans très courts :', ', '.join(courts))


if __name__ == '__main__': main()
