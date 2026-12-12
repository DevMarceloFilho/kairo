# Alinha UMA narração inteira (um arquivo só, sem tempos) às falas do roteiro e corta um WAV por fala.
# Uso: python alinhar.py <narracao.mp3|wav> <pasta_saida>   (depois: python timeline.py <pasta_saida>)
# Como funciona: acha as pausas (trechos de silêncio), e escolhe, por programação dinâmica, quais pausas viram
# divisões entre falas, de modo que a duração de cada fala fique proporcional ao tamanho do seu texto.
import sys, os, re, subprocess, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = sys.argv[1], sys.argv[2]
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
falas = [(m.group(1), m.group(2)) for l in open(os.path.join(ROOT, 'roteiro.md'), encoding='utf-8') if (m := re.match(r'^- \[(\d+\.\d+)\] (.+)$', l.strip()))]
n = len(falas)

# energia em janelas de 20 ms; silêncio = abaixo de um limiar relativo
hop = int(0.02 * SR); e = np.sqrt(np.convolve(x[: len(x) // hop * hop].reshape(-1, hop).__pow__(2).mean(1), np.ones(3) / 3, 'same'))
thr = max(1e-4, np.percentile(e[e > 0], 30) * 0.5 if np.any(e > 0) else 1e-4)
voiced = e > thr
first, last = np.argmax(voiced), len(voiced) - np.argmax(voiced[::-1])
pauses = []  # (meio da pausa em s, duração em s)
i = first
while i < last:
    if not voiced[i]:
        j = i
        while j < last and not voiced[j]: j += 1
        d = (j - i) * 0.02
        if d >= 0.18: pauses.append(((i + j) / 2 * 0.02, d))
        i = j
    else: i += 1
t0, t1 = first * 0.02, last * 0.02
cand = [t0] + [p[0] for p in pauses] + [t1]
pw = [0] + [p[1] for p in pauses] + [0]
m = len(cand)
if m - 1 < n: sys.exit(f'Achei só {m - 2} pausas para {n} falas. Gere a narração com uma pausa entre as falas.')
# custo: duração da fala vs. esperada pelo texto; bônus para pausas longas
chars = np.array([len(t) for _, t in falas], float); rate = (t1 - t0) / chars.sum()
INF = 1e18; D = np.full((n + 1, m), INF); P = np.zeros((n + 1, m), int); D[0][0] = 0
for k in range(1, n + 1):
    exp = chars[k - 1] * rate
    for j in range(k, m - (n - k)):
        best, arg = INF, 0
        for i2 in range(k - 1, j):
            if D[k - 1][i2] >= INF: continue
            dur = cand[j] - cand[i2]
            c = D[k - 1][i2] + ((dur - exp) / max(0.6, exp * 0.35)) ** 2 - (2.5 * min(pw[j], 1.2) if j < m - 1 else 0)
            if c < best: best, arg = c, i2
        D[k][j], P[k][j] = best, arg
cuts = [m - 1]
for k in range(n, 0, -1): cuts.append(P[k][cuts[-1]])
cuts = cuts[::-1]
os.makedirs(OUT, exist_ok=True)
print(f'{n} falas, {len(pauses)} pausas, {t1 - t0:.1f} s de narração')
for k, (fid, txt) in enumerate(falas):
    a, b = cand[cuts[k]], cand[cuts[k + 1]]
    seg = x[int(a * SR): int(b * SR)]
    with wave.open(os.path.join(OUT, fid + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(seg, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{fid:>5} {a:7.2f} -> {b:7.2f}  {txt[:40]}')
