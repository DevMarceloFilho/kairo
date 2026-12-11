# python srt.py narracao.srt [palavra1,palavra2]  -> grava web/caps.js a partir do SRT
import re, sys, json

MAX = 46  # letras por legenda, para caber na largura da tela


def sec(x):
    h, m, rest = x.strip().split(':'); s, ms = re.split('[,.]', rest)
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000


def split(t):
    out, cur = [], ''
    for w in t.split():
        if cur and len(cur) + 1 + len(w) > MAX:
            out.append(cur); cur = w
        else:
            cur = (cur + ' ' + w).strip()
        if cur and cur[-1] in '.!?;:,' and len(cur) >= MAX * 0.55:
            out.append(cur); cur = ''
    if cur:
        out.append(cur)
    # não deixar uma palavra solta no fim
    if len(out) > 1 and len(out[-1].split()) == 1 and len(out[-2].split()) > 2:
        head = out[-2].split(); tail = head[-1] + ' ' + out[-1]
        if len(tail) <= MAX:
            out[-2] = ' '.join(head[:-1]); out[-1] = tail
    return out


txt = open(sys.argv[1], encoding='utf-8-sig').read().replace('\r', '')
marks = [w for w in (sys.argv[2].split(',') if len(sys.argv) > 2 else []) if w]
caps = []
for block in re.split(r'\n\s*\n', txt.strip()):
    lines = [l for l in block.split('\n') if l.strip()]
    at = next((i for i, l in enumerate(lines) if '-->' in l), None)
    if at is None:
        continue
    a, b = lines[at].split('-->')
    t = ' '.join(l.strip() for l in lines[at + 1:])
    # o tempo da frase é dividido entre os pedaços pelo tamanho de cada um
    parts = split(t); total = sum(len(x) for x in parts) or 1; start, end = sec(a), sec(b); acc = 0
    for x in parts:
        t0 = start + (end - start) * acc / total; acc += len(x); t1 = start + (end - start) * acc / total
        for w in marks:
            x = re.sub(r'(?i)(?<![\w*])(' + re.escape(w) + r')(?![\w*])', r'*\1*', x)
        caps.append([round(t0, 3), round(t1, 3), x])
assert caps, 'nenhuma legenda encontrada'
open('web/caps.js', 'w', encoding='utf-8').write('export const CAPS = ' + json.dumps(caps, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(caps), 'legendas, fim em', caps[-1][1], 's')
