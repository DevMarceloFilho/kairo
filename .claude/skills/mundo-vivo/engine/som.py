# ambiente do teste: rio, passarinhos, pulos, mastigação, transições, etiquetas e grilos. Sem voz.
import numpy as np, wave, os, json
SR = 48000; DUR = 20.0; N = int(SR * DUR); rg = np.random.default_rng(5); mix = np.zeros(N)
def tt(d): return np.arange(int(d * SR)) / SR
def add(t, x, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if j > i: mix[i:j] += x[:j - i] * g
def lp(x, k):
    c = np.cumsum(np.insert(x, 0, 0)); y = (c[k:] - c[:-k]) / k
    return np.pad(y, (0, len(x) - len(y)))
def env(x, a=.01, r=.1):
    n = len(x); e = np.ones(n); na = min(n, max(1, int(a * SR))); nr = min(n, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return x * e
def noise(d): return rg.uniform(-1, 1, int(d * SR))
def sine(f, t): return np.sin(2 * np.pi * f * t)
def chirp(f0, f1, d=.09): t = tt(d); return env(np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * d))), .008, .04)
def boing(f): t = tt(.28); return env(np.sin(2 * np.pi * (f * t + 700 * t * t)) * np.exp(-t * 9), .004, .05)
def thud(): t = tt(.2); return env(sine(95, t) * np.exp(-t * 26) + lp(noise(.2), 30) * np.exp(-t * 40), .002, .04)
def crunch(): t = tt(.09); return env((noise(.09) - lp(noise(.09), 6)) * np.exp(-t * 34), .002, .02)
def whoosh(d): t = tt(d); return lp(noise(d), 12) * np.sin(np.pi * t / d) ** 2 * 3
def pop(f): t = tt(.12); return env(np.sin(2 * np.pi * (f * t + 2400 * t * t)) * np.exp(-t * 28), .002, .03)
def bell(f, d=1.4): t = tt(d); return env((sine(f, t) + .4 * sine(f * 2.01, t)) * np.exp(-t * 3), .004, .3)
t = tt(DUR)
water = (lp(noise(DUR), 7) * .6 + lp(noise(DUR), 40) * 1.4) * (.8 + .2 * sine(.7, t))
mix += water * np.interp(t, [0, 8.8, 9.5, 14.3, 15.3, DUR], [.1, .1, .008, .008, .05, .05])
mix += (sine(196, t) * .5 + sine(246.9, t) * .35 + sine(293.7, t) * .25) * np.interp(t, [0, 1.5, 8.6, 9.5, 14.3, 15.5, DUR], [0, .022, .022, .035, .035, .018, .018])
for a, f in ((0.5, 2600), (0.66, 3100), (1.9, 2300), (2.05, 2800), (2.2, 3300), (4.0, 2500), (4.15, 3000), (6.5, 2700), (6.65, 3200), (8.1, 2400)): add(a, chirp(f, f * 1.25), .06)
# pisadas (do plano de passos das patas)
for quem, at in json.load(open('out/passos.json')):
    if 0 < at < DUR:
        k = {'mae': 1.0, 'filhote': .38, 'quadro': .8}[quem]
        add(at, thud(), .085 * k * rg.uniform(.8, 1.15)); add(at, crunch(), .03 * k)
add(5.98, boing(260), .22); add(6.54, thud(), .3)
for a in np.arange(4.35, 5.75, .24): add(a, crunch(), .13)
def splash(d=.45): t = tt(d); x = noise(d); return env((x - lp(x, 5)) * np.exp(-t * 9) + lp(noise(d), 24) * np.exp(-t * 7) * 2, .006, .1)
add(5.0, splash(), .2); add(5.78, splash(.6), .28); add(18.25, splash(.3), .08)
def breath(d): t = tt(d); return lp(noise(d), 18) * np.sin(np.pi * t / d) ** 3 * 2.4
add(6.8, breath(1.1), .12); add(7.3, breath(.7), .06); add(15.9, breath(1.1), .07)
add(8.65, whoosh(1.0), .22); add(14.25, whoosh(1.2), .3)
for a, f in ((10.85, 620), (11.07, 700), (11.29, 780)): add(a, pop(f), .1)
for a, f in ((11.0, 520), (11.85, 660), (12.45, 800)): add(a, pop(f), .24)
add(11.65, chirp(300, 900, .8), .07)
for a in np.arange(15.4, 19.5, .42):
    for k in range(4): add(a + k * .045, chirp(4300, 4350, .028), .05)
for k, f in enumerate((659, 523, 587, 440)): add(15.7 + k * .75, bell(f), .1)
add(16.9, bell(1318, .9), .07); add(17.05, bell(1760, .9), .05)
mix[:int(.4 * SR)] *= np.linspace(0, 1, int(.4 * SR)); mix[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))
mix = np.tanh(mix * 1.1); mix *= .6 / np.abs(mix).max()
os.makedirs('out', exist_ok=True)
with wave.open('out/som.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('som ok')
