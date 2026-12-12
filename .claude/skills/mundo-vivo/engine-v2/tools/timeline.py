# Monta a linha do tempo a partir das falas (voz guia ou narração real):
# web/timeline.js (falas e capítulos), out/narracao.wav e out/legendas.srt.
# Uso: python timeline.py [pasta_das_falas]
import sys, os, re, glob, wave, json
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOZ = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'voz-guia')
SR = 48000
INICIO, GAP, FIM = 1.5, 0.45, 4.0
# segundos extras antes de cada fala: momentos só de imagem (título, caçada, impacto, transições)
PAUSA = {'1.3': .6, '2.1': 4.0, '2.3': 1.0, '3.1': 2.0, '3.5': 1.5, '3.6': 1.5, '3.7': 2.5, '3.8': 2.0,
         '4.1': 2.0, '4.3': 1.0, '5.1': 2.5, '5.4': 1.5, '6.1': 1.0, '6.3': 3.5, '6.4': 1.0, '7.1': 2.5,
         '7.3': 2.0, '7.5': 1.0, '8.1': 2.5, '8.4': 1.0, '9.1': 2.5, '9.3': .8, '10.1': 2.5, '11.1': 2.5, '11.4': 1.5}

falas = []
for l in open(os.path.join(ROOT, 'roteiro.md'), encoding='utf-8'):
    m = re.match(r'^- \[(\d+\.\d+)\] (.+)$', l.strip())
    if m: falas.append((m.group(1), m.group(2)))

def load(path):
    w = wave.open(path); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
    loud = np.abs(a) > 0.025; i = int(np.argmax(loud)); j = len(a) - int(np.argmax(loud[::-1]))
    a = a[max(0, i - int(.03 * sr)): min(len(a), j + int(.08 * sr))]
    n = int(len(a) * SR / sr); return np.interp(np.arange(n) * sr / SR, np.arange(len(a)), a)

t = INICIO; linhas = []; clips = []
for fid, txt in falas:
    t += PAUSA.get(fid, 0)
    a = load(os.path.join(VOZ, fid + '.wav')); d = len(a) / SR
    linhas.append({'id': fid, 'cap': int(fid.split('.')[0]), 'a': round(t, 3), 'b': round(t + d, 3), 'txt': txt}); clips.append((t, a))
    t += d + GAP
total = round(t + FIM, 2)
caps = []
for c in sorted({l['cap'] for l in linhas}):
    ls = [l for l in linhas if l['cap'] == c]; caps.append({'cap': c, 'a': ls[0]['a'], 'b': ls[-1]['b']})
# o capítulo começa um pouco antes da primeira fala e vai até o começo do próximo
for i, c in enumerate(caps):
    c['ini'] = 0 if i == 0 else round(caps[i - 1]['b'] + (c['a'] - caps[i - 1]['b']) * 0.5, 3)
for i, c in enumerate(caps): c['fim'] = caps[i + 1]['ini'] if i + 1 < len(caps) else total

mix = np.zeros(int(total * SR) + SR)
for t0, a in clips: i = int(t0 * SR); mix[i:i + len(a)] += a
os.makedirs(os.path.join(ROOT, 'motor/out'), exist_ok=True)
with wave.open(os.path.join(ROOT, 'motor/out/narracao.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())

def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}'
def partes(txt, n=46):
    words, out, cur = txt.split(), [], ''
    for w_ in words:
        if len(cur) + len(w_) + 1 > n and cur: out.append(cur); cur = w_
        else: cur = (cur + ' ' + w_).strip()
    if cur: out.append(cur)
    return out
srt, k = [], 1
for l in linhas:
    ps = partes(l['txt']); tot = sum(len(p) for p in ps); t0 = l['a']
    for p in ps:
        d = (l['b'] - l['a']) * len(p) / tot; srt.append(f'{k}\n{ts(t0)} --> {ts(t0 + d)}\n{p}\n'); k += 1; t0 += d
open(os.path.join(ROOT, 'motor/out/legendas.srt'), 'w', encoding='utf-8').write('\n'.join(srt))
open(os.path.join(ROOT, 'motor/web/timeline.js'), 'w', encoding='utf-8').write(
    '// gerado por tools/timeline.py — não editar à mão\n'
    f'export const TOTAL = {total};\nexport const LINES = {json.dumps(linhas, ensure_ascii=False)};\nexport const CAPS = {json.dumps(caps)};\n'
    'export const line = (id) => LINES.find((l) => l.id === id);\n')
print('total', total, 's =', f'{int(total // 60)}:{total % 60:04.1f}')
for c in caps: print(f"cap {c['cap']:2d}: {c['ini']:7.2f} -> {c['fim']:7.2f}  ({c['fim'] - c['ini']:5.1f} s)")
