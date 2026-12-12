# Corta a narração por fala usando a legenda .srt que veio com o áudio (tempo de cada bloco de palavras).
# Uso: python alinhar_srt.py <audio> <legenda.srt> <pasta_saida>
# Casa as palavras do roteiro com as da legenda (difflib); o tempo de cada palavra é interpolado dentro do bloco.
import sys, os, re, subprocess, wave, difflib, unicodedata
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD, SRT, OUT = sys.argv[1:4]
SR = 48000
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode())
ts = lambda s: (lambda h, m, x: int(h) * 3600 + int(m) * 60 + float(x))(*s.strip().replace(',', '.').split(':'))
words, times = [], []  # palavra da legenda, (início, fim)
for b in open(SRT, encoding='utf-8').read().strip().split('\n\n'):
    L = b.strip().split('\n')
    if len(L) < 3 or '-->' not in L[1]: continue
    a, e = map(ts, L[1].split('-->')); ws = [w for w in ' '.join(L[2:]).split() if norm(w)]
    tot = sum(len(norm(w)) + 1 for w in ws); acc = 0
    for w in ws:
        k0 = acc / tot; acc += len(norm(w)) + 1; words.append(norm(w)); times.append((a + (e - a) * k0, a + (e - a) * acc / tot))
falas = [(m.group(1), m.group(2)) for l in open(os.path.join(ROOT, 'roteiro.md'), encoding='utf-8') if (m := re.match(r'^- \[(\d+\.\d+)\] (.+)$', l.strip()))]
sw, owner = [], []
for i, (_, t) in enumerate(falas):
    for w in t.split():
        if norm(w): sw.append(norm(w)); owner.append(i)
sm = difflib.SequenceMatcher(None, sw, words, autojunk=False)
m2 = {}
for a, b, n in sm.get_matching_blocks():
    for k in range(n): m2[a + k] = b + k
print(f'palavras do roteiro: {len(sw)}, da legenda: {len(words)}, casadas: {len(m2)} ({100 * len(m2) / len(sw):.1f}%)')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', AUD, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
os.makedirs(OUT, exist_ok=True)
bounds = []
for i, (fid, txt) in enumerate(falas):
    idx = [k for k in range(len(sw)) if owner[k] == i and k in m2]
    if not idx: raise SystemExit(f'fala {fid} sem palavras casadas')
    bounds.append([times[m2[idx[0]]][0], times[m2[idx[-1]]][1]])
# cada corte fica no meio do silêncio entre uma fala e a próxima
for i in range(len(bounds) - 1):
    mid = (bounds[i][1] + bounds[i + 1][0]) / 2
    bounds[i][1] = max(bounds[i][1], mid - 0.05); bounds[i + 1][0] = min(bounds[i + 1][0], mid + 0.05)
for (fid, txt), (a, b) in zip(falas, bounds):
    seg = x[max(0, int((a - 0.06) * SR)): int((b + 0.1) * SR)]
    with wave.open(os.path.join(OUT, fid + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(seg, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{fid:>5} {a:7.2f} -> {b:7.2f}  {txt[:44]}')
