"""Compares what a transcription heard with what the script says, by sound: "50 $" = "cinquante dollars",
"achetez" = "acheté", "stopp" = "stop". Shared by cb_voice.py (choosing a take) and hear.py (final check)."""
import difflib
import re
import unicodedata

SAME = {w: 'trade' for w in ('trèd', 'trède', 'trèdes', 'tred', 'traide', 'trade', 'trades', 'threads', 'thread')}
UNITS = ('zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize '
         'dix-sept dix-huit dix-neuf').split()
TENS = {2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante', 8: 'quatre-vingt'}


def spell(n):
    """0 to 999 999 in French words."""
    if n < 20:
        return UNITS[n]
    if n < 100:
        t, u = divmod(n, 10)
        if t in (7, 9):
            t, u = t - 1, u + 10
        return TENS[t] + (' et ' if u in (1, 11) and t < 8 else ' ' if u else '') + (UNITS[u] if u else '')
    if n < 1000:
        h, r = divmod(n, 100)
        return (UNITS[h] + ' ' if h > 1 else '') + 'cent' + (' ' + spell(r) if r else '')
    k, r = divmod(n, 1000)
    return (spell(k) + ' ' if k > 1 else '') + 'mille' + (' ' + spell(r) if r else '')


def toks(s):
    """Words, numbers and units spelled out."""
    s = unicodedata.normalize('NFC', s.lower().replace('’', "'"))
    s = re.sub(r'(?<=\d)[\s\u202f\u00a0](?=\d{3}\b)', '', s)
    s = re.sub(r'(^|\s)[-−–](?=\d)', ' moins ', s)
    s = re.sub(r'\d+', lambda m: ' ' + spell(int(m[0])) + ' ' if int(m[0]) < 10 ** 6 else m[0], s)
    s = s.replace('%', ' pour cent ').replace('$', ' dollars ').replace('€', ' euros ').replace('+', ' plus ')
    return [SAME.get(w, w) for w in re.findall(r"[a-zà-ÿœ]+", s)]


def sound(word):
    """Rough French spelling-to-sound key, only good enough to make homophones equal."""
    w = word
    if len(w) > 3:
        w = re.sub(r'(er|ez|ée|és|ées)$', 'é', w)
    for a, b in ((r'eau|au|ô', 'o'), (r'ai|ei|è|ê|ë', 'è'), (r'ph', 'f'), (r'qu|q', 'k'), (r'ç|c(?=[eéèiy])', 's'),
                 (r'c(?!h)', 'k'), (r'(?<=[aeiouéè])s(?=[aeiouéè])', 'z'), (r'en|em(?=[bp])|am(?=[bp])', 'an'),
                 (r'y', 'i'), (r'[àâ]', 'a'), (r'[ûù]', 'u'), (r'î|ï', 'i'), (r'œu', 'eu'), (r'(?<!c)h', '')):
        w = re.sub(a, b, w)
    w = re.sub(r'(.)\1', r'\1', w)
    if len(w) > 2:
        w = re.sub(r'e$', '', re.sub(r'(?<=[a-zéè])(s|t|d|x|z|p)+$', '', w)) if not w.endswith('op') else w
    return w


def match(say, heard):
    """How well a listener who has NOT read the script understood the line: (score 0 to 1, words lost).
    Half of the score counts whole words, half counts sounds, so "tu rattends" for "tu rates un" costs a little and
    "vont du haut" for "vendu en" costs a lot. A word is lost when nothing close enough was heard in its place."""
    want, got = toks(say), toks(heard)
    a, b = list(map(sound, want)), list(map(sound, got))
    ratio = lambda x, y: difflib.SequenceMatcher(None, x, y, autojunk=False).ratio()
    lost = []
    for op, a0, a1, b0, b1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op in ('replace', 'delete') and ratio(''.join(a[a0:a1]), ''.join(b[b0:b1])) < 0.65:
            lost += [w for w in want[a0:a1] if len(w) > 2]
    return (ratio(a, b) + ratio(''.join(a), ''.join(b))) / 2, lost


if __name__ == '__main__':
    for say, heard, low, high, missing in (
        ('Le prix revient et tient à cinquante dollars ? Tu entres, stop dessous.', 'le prix revient et tient à 50$, tu entre stopp dessou', .97, 1, 0),
        ('Moins cent dollars ? Je vends, je vends tout !', '-100 $, je vend, je vends tout', .97, 1, 0),
        ('Alors tu rates un trède. Ça coûte combien ? Zéro dollar.', 'Alors tu rates un trade, ça coûte combien ? 0 dollars', .97, 1, 0),
        ('Alors tu rates un trède. Ça coûte combien ? Zéro dollar.', 'Alors tu rattends trade. Ça coûte combien ? Zéro dollars.', .8, .95, 0),
        ('Acheté en haut, vendu en bas. Du grand art.', 'Acheter en haut, vendu en bas, du grand-art.', .97, 1, 0),
        ('Acheté en haut, vendu en bas. Du grand art.', 'achetez en haut, vont du haut-bas, du grand-tard.', 0, .85, 1),
        ('Acheté en haut, vendu en bas. Du grand art.', 'HTON vont du Hombat, du Gontar.', 0, .6, 3),
        ('Cravates à moins cinquante pour cent, plus que deux minutes !', 'Rabattent à moins 50% plus que deux minutes', 0, .95, 1),
        ('Tout le monde gagne, sauf moi !', 'Tout le monde gagne, sauve-moi', 0, .95, 0),
    ):
        c, lost = match(say, heard)
        print('ok  ' if low <= c <= high and len(lost) >= missing and bool(lost) == bool(missing) else 'FAIL', f'{c:.2f}', heard, lost)
