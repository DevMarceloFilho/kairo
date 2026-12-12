# Som provisório (sintetizado) + voz guia. Os efeitos definitivos virão de biblioteca real, se o usuário aprovar.
# Uso: python som.py <de> <ate> <saida.wav>
import sys, os, json, re, wave
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, B, OUT = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
SR = 48000; N = int((B - A) * SR); rg = np.random.default_rng(7)
mix = np.zeros(N); amb = np.zeros(N)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, k):
    c = np.cumsum(np.insert(x, 0, 0)); y = (c[k:] - c[:-k]) / k
    return np.pad(y, (0, len(x) - len(y)))
def env(x, a=.01, r=.1):
    n = len(x); e = np.ones(n); na = min(n, max(1, int(a * SR))); nr = min(n, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return x * e
def noise(d): return rg.uniform(-1, 1, int(d * SR))
def add(buf, t, x, g=1.0):
    i = int((t - A) * SR); j = min(N, i + len(x))
    if i < 0: x = x[-i:]; i = 0
    if j > i: buf[i:j] += x[:j - i] * g
def chirp(f0, f1, d=.09): t = tt(d); return env(np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * d))), .008, .04)
def whoosh(d): t = tt(d); return lp(noise(d), 14) * np.sin(np.pi * t / d) ** 2 * 3
def bell(f, d=1.6): t = tt(d); return env((np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 2.4), .004, .3)
s = open(os.path.join(ROOT, 'motor/web/timeline.js'), encoding='utf-8').read()
LINES = json.loads(re.search(r'LINES = (\[.*?\]);', s).group(1))
T = np.arange(N) / SR + A
def say(i, phrase=None):
    l = next(x for x in LINES if x['id'] == i); k = l['txt'].find(phrase) if phrase else 0
    return l['a'] + (l['b'] - l['a']) * max(0, k) / len(l['txt'])
# rio e vento
river = (lp(noise(B - A), 6) * .5 + lp(noise(B - A), 36) * 1.2) * (.8 + .2 * np.sin(2 * np.pi * .3 * T))
amb += river * np.interp(T, [0, 2, 34, 36, 49, 50, 62, 63, 95, 96], [.0, .08, .08, .02, .02, .0, .0, .09, .09, .09])
amb += lp(noise(B - A), 120) * 2.2 * (.5 + .5 * np.sin(2 * np.pi * .07 * T)) * np.interp(T, [0, 3, 35, 36], [.0, .05, .05, .03])
# pássaros e insetos
for k in range(int((B - A) * 1.3)):
    t0 = A + rg.uniform(0, B - A); f = rg.uniform(2200, 3600)
    if 49 < t0 < 63: continue
    for j in range(rg.integers(2, 5)): add(amb, t0 + j * .11, chirp(f, f * rg.uniform(1.1, 1.35)), .035)
buzz = np.sin(2 * np.pi * 240 * T + 3 * np.sin(2 * np.pi * 11 * T)) * (lp(noise(B - A), 400) * 20).clip(0, 1)
amb += buzz * .008 * np.interp(T, [62, 64, 95], [0, 1, 1])
# música: acordes suaves que mudam por capítulo
pad = sum(np.sin(2 * np.pi * f * T) * w for f, w in ((146.8, .5), (220, .35), (293.7, .3), (369.9, .18)))
mix += pad * np.interp(T, [0, 4, 30, 34, 36, 49, 62, 95, 96], [0, .02, .03, .045, .02, .03, .02, .02, .02])
# transições e grafismos
for t0, d, g in ((say('1.3') + 9, 1.6, .25), (say('2.1') - 1.2, 1.2, .2), (say('2.2') - .8, 1.0, .18), (say('2.3') - .8, 1.4, .25), (say('2.5') - .6, .8, .15)): add(mix, t0, whoosh(d), g)
for t0, f in ((say('1.3', 'E nenhum') + 1, 523), (say('1.3', 'E nenhum') + 1.6, 659), (say('1.3', 'E nenhum') + 2.2, 784)): add(mix, t0, bell(f), .06)
# ---------- capítulo 3: o rei ----------
def thud(d=.35, f=55): t = tt(d); return env(np.sin(2 * np.pi * f * t) * np.exp(-t * 14) + lp(noise(d), 40) * np.exp(-t * 22) * 1.5, .003, .08)
def crunch(): t = tt(.18); x = noise(.18); return env((x - lp(x, 4)) * np.exp(-t * 18) + lp(x, 12) * np.exp(-t * 30), .002, .03)
def pop(f): t = tt(.12); return env(np.sin(2 * np.pi * (f * t + 2400 * t * t)) * np.exp(-t * 28), .002, .03)
def splash(d=.5): t = tt(d); x = noise(d); return env((x - lp(x, 5)) * np.exp(-t * 8) + lp(noise(d), 24) * np.exp(-t * 6) * 2, .006, .12)
def honk(f=210, d=.55):
    t = tt(d); ff = f * (1 + .06 * np.sin(2 * np.pi * 6 * t)); ph = 2 * np.pi * np.cumsum(ff) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 7)); return env(np.tanh(x * 1.5) * (1 - t / d), .03, .15)
def roar(d=3.0):
    t = tt(d); f = 95 - 30 * t / d + 6 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    tone = sum(np.sin(k * ph) * (1 / k) for k in range(1, 12)); rough = lp(noise(d), 3) * (1 + np.sin(2 * np.pi * 28 * t))
    body = lp(tone * (1 + .6 * rough), 2) + lp(noise(d), 9) * 1.8
    e = np.minimum(1, t / .25) * np.minimum(1, (d - t) / .6); return np.tanh(body * 1.6) * e
c3 = say('3.1')
if A < 200 and B > 95:
    mix += np.sin(2 * np.pi * 41.2 * T) * np.interp(T, [95, 97, 139, 141, 171, 181, 183], [0, .05, .04, .06, .07, .02, 0])
    for k in range(14): add(mix, say('3.2') + .6 + k * .74, thud(), .22)
    a3 = say('3.3') - .3
    for k in range(9): add(mix, a3 + k * 1.6 + .62, crunch(), .3); add(mix, a3 + k * 1.6 + .62, thud(.2, 70), .2)
    for i in range(3): add(mix, say('3.3', 'É como') + i * .35, pop(520 + i * 120), .15)
    for k in range(60): add(mix, say('3.4') + .5 + k * .066, pop(900 + (k % 7) * 60), .025)
    tAl, tLook, tEsc = say('3.6', 'Um sinal'), say('3.6') + .2, say('3.8')
    for k in range(9): add(mix, say('3.5') - 1 + k * 1.1, thud(.3, 48), .12)
    add(mix, tLook + .3, honk(230), .22); add(mix, tAl, honk(260, .7), .26); add(mix, tAl + .45, honk(200, .5), .2)
    for k in range(70): add(mix, tAl + .5 + k * .16 + rg.uniform(0, .05), thud(.18, 80), .07)
    for k in range(26): add(mix, tAl + .6 + k * .55, thud(.4, 45), .2)
    for k in range(10): add(mix, tEsc - 2.2 + k * .35, splash(), .14)
    add(mix, say('3.8', 'Ele vai') - .4, roar(3.0), .55)
    drum = np.zeros(N)
    for k in range(60):
        tk = tAl - .5 + k * max(.28, .6 - k * .01)
        if tk < tEsc + 1: add(drum, tk, thud(.3, 62), 1)
    mix += drum * .08

# ---------- capítulo 4: céu e mar ----------
if A < 230 and B > 181:
    a4 = say('4.1') - 1.3
    for k in range(40): add(mix, a4 + .3 + k / .85 * 1.0, lp(noise(.3), 30) * env(np.ones(int(.3 * SR)), .02, .2) * 2.5, .08)  # batidas de asa
    amb += lp(noise(B - A), 90) * 3 * np.interp(T, [181, 183, 210, 211], [0, .04, .04, 0])                             # vento lá em cima
    tp = say('4.3', 'catando') - .3; add(mix, tp, chirp(3800, 2600, .12), .08); add(mix, tp + .25, crunch(), .2)
    for k in range(8): add(mix, say('4.3') - .3 + k * .62, thud(.2, 90), .05)
    am = say('4.4') - .4
    amb += lp(noise(B - A), 60) * 2.5 * np.interp(T, [am - .5, am, 222, 224], [0, .07, .07, 0])                       # som abafado do mar
    for k in range(30): add(mix, am + rg.uniform(0, 12), chirp(500, 900, .06), .03)                                    # bolhas
    for t0, f in ((say('4.2', 'a envergadura') + .1, 620), (say('4.2', 'a envergadura') + .8, 740)): add(mix, t0, pop(f), .15)
# ---------- capítulos 5 a 11 ----------
def boom(d=6.0):
    t = tt(d); x = lp(noise(d), 6) * 4 + np.sin(2 * np.pi * 34 * t) * 1.5 + np.sin(2 * np.pi * 52 * t)
    return np.tanh(x * np.exp(-t * .9) * 1.6) * np.minimum(1, t / .02)
def rumble(d): t = tt(d); return lp(noise(d), 60) * 6 * np.sin(np.pi * t / d) ** .7 * (1 + .4 * np.sin(2 * np.pi * 7 * t))
def swell(d): t = tt(d); return lp(noise(d), 10) * 3 * (t / d) ** 2
def fizz(): t = tt(.35); x = noise(.35); return env((x - lp(x, 3)) * np.exp(-t * 7), .002, .1)
tImp = say('6.3') - 3.6
if B > 223:
    amb += lp(noise(B - A), 200) * 6 * np.interp(T, [223.7, 226, 250, 251], [0, .05, .05, 0])              # zumbido do espaço
    add(mix, say('5.4') - .5, swell(9.5), .35)                                                            # entrada em brasa
    for t0 in (say('5.2', 'Se ele'), say('5.3') - .4, say('6.1') - .6, say('6.2') - .3): add(mix, t0, whoosh(1.0), .18)
    add(mix, tImp, boom(7), .9); add(mix, tImp + .4, rumble(9), .35)
    for k in range(12): add(mix, say('6.3', 'Em minutos') + k * .5, thud(.5, 40), .12)
    add(mix, say('6.4', 'O mar recua'), swell(6), .4); add(mix, say('6.4') - .2, rumble(4), .2)
    for k in range(10): add(mix, say('6.5') + .3 + k * .5, pop(500 + k * 40), .06)
    add(mix, say('7.2', 'Minutos depois'), rumble(4.5), .55)
    for k in range(80): add(mix, say('7.4') - .5 + rg.uniform(0, 15), fizz(), .07)
    amb += lp(noise(B - A), 4) * 1.4 * np.interp(T, [356, 358, 372, 374], [0, .06, .06, 0])              # fogo crepitando
    for k in range(40): add(amb, say('7.3') + rg.uniform(0, 19), chirp(400, 800, .06), .04)              # bolhas em Tanis
    amb += lp(noise(B - A), 160) * 5 * np.interp(T, [373, 376, 431, 433], [0, .06, .06, 0])              # vento frio
    for k, f in enumerate((660, 620, 580, 540, 500, 460, 420)): add(mix, say('8.5') + .6 + k * 1.1, bell(f, 1.2), .05)
    for t0 in (say('9.1'), say('9.5')): add(mix, t0, bell(784, 2), .08)
    for k in range(18): add(amb, say('9.4') - .4 + k * .6, chirp(2600, 3400, .08), .05)
    add(mix, say('10.4'), lp(noise(8), 2) * .5 * np.sin(2 * np.pi * 90 * tt(8)), .05)                  # sonda
    add(mix, say('10.5'), rumble(6), .15); add(mix, say('10.5', 'Mas, para'), thud(.4, 70), .3)
    for k in range(int(max(0, B - 545) * 1.5)): add(amb, 545 + rg.uniform(0, B - 545), chirp(2400, 3300, .09), .06)
    add(mix, say('11.4'), chirp(3000, 4200, .1), .12); add(mix, say('11.4') + .2, chirp(3200, 4400, .1), .1)
    for t0, f in ((say('11.3', 'As aves'), 523), (say('11.3', 'As aves') + .3, 659), (say('11.3', 'As aves') + .6, 784), (say('11.4') + 9.4, 523), (say('11.4') + 9.7, 784), (say('11.4') + 10.0, 1046)): add(mix, t0, bell(f, 2.2), .08)
    # trilha: acordes graves e tensos do impacto ao inverno; claros na volta da vida
    tense = sum(np.sin(2 * np.pi * f * T) * w for f, w in ((110, .5), (130.8, .35), (164.8, .3)))
    mix += tense * np.interp(T, [223, 226, 280, 283, 330, 335, 430, 433], [0, .025, .03, .045, .03, .035, .03, 0])
    mix += pad * np.interp(T, [430, 434, 540, 546, 600, 602], [0, .02, .02, .035, .04, 0])
# o rio e a mata só tocam nas cenas de natureza
_c = {c['cap']: c for c in json.loads(re.search(r'CAPS = (\[.*?\]);', s).group(1))}
amb *= np.interp(T, [_c[5]['ini'] - 1, _c[5]['ini'], _c[7]['ini'], _c[7]['ini'] + 1, say('7.3') - .7, say('7.3'), say('7.4') - .6, say('7.4'), _c[8]['ini'], _c[8]['ini'] + 1], [1, 0, 0, 1, 1, .2, .2, 1, 1, 0])
amb *= np.interp(T, [_c[10]['ini'], _c[10]['ini'] + 1, _c[11]['ini'], _c[11]['ini'] + 1], [1, 0, 0, 1])
# nos quadros informativos o ambiente da natureza quase some
_w = [(say('2.2') - .6, say('2.3') - .6), (say('3.3') - .3, say('3.5') - 1.2), (say('4.2', 'a envergadura') - .4, say('4.3') - .6)]
amb *= np.interp(T, sum([[a0 - .4, a0 + .4, b0 - .4, b0 + .4] for a0, b0 in _w], []), sum([[1, .12, .12, 1] for _ in _w], []))
voz = np.zeros(N)
w = wave.open(os.path.join(ROOT, 'motor/out/narracao.wav')); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
i0 = int(A * SR); voz[:max(0, min(N, len(v) - i0))] = v[i0:i0 + N]
duck = 1 - .45 * np.clip(lp((np.abs(voz) > .02).astype(float), int(.4 * SR)) * 3, 0, 1)
out = mix + amb * duck + voz * .9
fade = int(.5 * SR); out[:fade] *= np.linspace(0, 1, fade); out[-fade:] *= np.linspace(1, 0, fade)
out = np.tanh(out * 1.2); out *= .7 / max(1e-9, np.abs(out).max())
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('som', OUT, round(B - A, 2), 's')
