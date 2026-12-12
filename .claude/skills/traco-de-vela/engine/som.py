# EXEMPLO de som: os instrumentos servem para qualquer vídeo; troque os tempos no fim.
# som do teste: chuva, trovão, queda de luz, batidas, coração e caixinha de música. Sem voz.
import numpy as np, wave
SR = 48000; DUR = 31.5; N = int(SR * DUR); rg = np.random.default_rng(11)
mix = np.zeros(N)
def tt(d): return np.arange(int(d * SR)) / SR
def add(t, x, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if j > i: mix[i:j] += x[:j - i] * g
def lp(x, k):
    c = np.cumsum(np.insert(x, 0, 0)); y = (c[k:] - c[:-k]) / k
    return np.pad(y, (0, len(x) - len(y)))
def env(x, a=.01, r=.2):
    n = len(x); e = np.ones(n); na = min(n, max(1, int(a * SR))); nr = min(n, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return x * e
def noise(d): return rg.uniform(-1, 1, int(d * SR))
def sine(f, t): return np.sin(2 * np.pi * f * t)
def knock(): t = tt(.25); return env((sine(175, t) + .7 * sine(108, t)) * np.exp(-t * 30) + lp(noise(.25), 5) * np.exp(-t * 85), .001, .03)
def heart(): t = tt(.55); b = lambda o: np.where(t > o, sine(52, t - o) * np.exp(-(t - o) * 22), 0); return b(0) + .7 * b(.2)
def thunder(d=2.6): t = tt(d); return env(lp(noise(d), 180) * 9 * np.exp(-t * 1.2) + lp(noise(d), 30) * np.exp(-t * 9), .004, .8)
def powerdown(d=1.1): t = tt(d); f = 220 * np.exp(-t * 3) + 30; return env(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2), .002, .3)
def box(f, d=1.4): t = tt(d); return env((sine(f, t) + .35 * sine(f * 2.01, t) + .1 * sine(f * 5.4, t) * np.exp(-t * 12)) * np.exp(-t * 3), .003, .3)
def pop(f): t = tt(.12); return env(np.sin(2 * np.pi * (f * t + 2200 * t * t)) * np.exp(-t * 28), .002, .03)
def creak(d=1.2): t = tt(d); f = 150 + 90 * sine(1.4, t); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); return env(lp(s, 8) * (.5 + .5 * sine(19, t)), .15, .35) * .5
def clink(): t = tt(.18); return env((sine(2300, t) + sine(3150, t) * .6) * np.exp(-t * 34), .001, .02)
# chuva: forte na rua, abafada dentro de casa, some na lembrança
t = tt(DUR)
rain = (noise(DUR) - lp(noise(DUR), 3)) * .45 + lp(noise(DUR), 25) * 1.1
muffled = lp(rain, 14)
out_k = np.interp(t, [0, 3.3, 3.5, DUR], [1, 1, 0, 0]); in_k = np.interp(t, [0, 3.3, 3.5, 24.6, 25.1, DUR], [0, 0, 1, 1, 0, 0])
mix += rain * out_k * .11 + muffled * in_k * .13
# cama grave
drone = (sine(55, t) + .7 * sine(55.6, t) + .4 * sine(82.4, t) * (.5 + .5 * sine(.13, t))) * np.interp(t, [0, 2, 3.5, 15, 19.8, 22, 24.6, 25.1, DUR], [0, .3, .55, .8, 1, 1.35, 1.3, 0, 0]) * .045
mix += drone
add(1.9, thunder(), .55); add(2.0, powerdown(), .45)
add(5.45, knock(), .1); add(5.8, knock(), .1)
for a in (6.6, 7.0, 7.4): add(a, knock(), .75); add(a + .03, clink(), .07)
add(8.8, creak(1.6), .12)
for a in np.arange(12.4, 19.4, .92): add(a, heart(), .32)
add(13.05, thunder(2.0), .18)
add(20.0, creak(2.2), .22); add(22.5, creak(.9), .2); add(22.9, lp(noise(1.4), 60) * np.sin(np.pi * tt(1.4) / 1.4) ** 2 * 3, .12)
for a in (23.2, 24.0): add(a, heart(), .5)
for k, f in enumerate([523, 659, 784, 659, 698, 880, 784, 659, 523, 659, 784, 1046]): add(25.1 + k * .52, box(f), .11)
for k, a in enumerate((25.45, 26.05, 26.65, 27.25, 27.8, 29.15)): add(a, pop(420 + k * 60), .16)
mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
mix = np.tanh(mix * 1.1); mix *= .6 / np.abs(mix).max()
import os; os.makedirs('out', exist_ok=True)
with wave.open('out/som.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
