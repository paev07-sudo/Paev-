"""Petit outil pour écrire un plan.json : "at": "@mot" ou "@mot#2" -> "wN" (indice du mot dans la phrase)."""
import json, re, sys


def resoudre(plan):
    for b in plan['beats']:
        toks = [re.sub(r"[^\w'-]", '', t).lower() for t in b['text'].split()]
        def w(v):
            if not (isinstance(v, str) and v.startswith('@')):
                return v
            m = re.match(r'@(.+?)(?:#(\d+))?([+-][\d.]+)?$', v)
            mot, n, off = m.group(1).lower(), int(m.group(2) or 1), m.group(3) or ''
            idx = [i for i, t in enumerate(toks) if t == mot]
            if len(idx) < n:
                sys.exit('mot introuvable « %s » dans : %s' % (v, b['text']))
            return 'w%d%s' % (idx[n - 1], off)
        for d in b.get('do', []) + b.get('shots', []):
            for k in ('at', 'until'):
                if k in d: d[k] = w(d[k])
        for s in b.get('signs', []):
            for k in ('show', 'hide'):
                if k in s: s[k] = w(s[k])
        for s in b.get('sfx', []):
            s[1] = w(s[1])
    return plan


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    json.dump(resoudre(json.load(open(src, encoding='utf8'))), open(dst, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
