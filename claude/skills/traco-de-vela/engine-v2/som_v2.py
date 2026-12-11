# Som do Traço de Vela v2: efeitos GRAVADOS (Sonniss GDC 2024, uso comercial sem crédito), cada um no quadro certo.
# Uso: python som_v2.py out/passos.json out/som.wav [duracao]
import sys, os, json, subprocess
import numpy as np
SR = 48000
LIB = os.path.expanduser('~/sfx/sonniss/sons')
info = json.load(open(sys.argv[1])); OUT = sys.argv[2]; DUR = float(sys.argv[3]) if len(sys.argv) > 3 else 15.0
N = int(DUR * SR); L = np.zeros(N); R = np.zeros(N)
rg = np.random.default_rng(3)

def load(name, a=0.0, d=None):
    f = next(x for x in os.listdir(LIB) if x.startswith(name))
    args = ['ffmpeg', '-v', 'error', '-ss', str(a)] + (['-t', str(d)] if d else []) + ['-i', os.path.join(LIB, f), '-ac', '2', '-ar', str(SR), '-f', 's16le', '-']
    x = np.frombuffer(subprocess.run(args, capture_output=True, check=True).stdout, np.int16).astype(float).reshape(-1, 2) / 32768
    return x
def lp(x, k):  # passa-baixa simples (média móvel) por canal: som "do outro lado da porta"
    if k <= 1: return x
    c = np.cumsum(np.vstack([np.zeros((1, 2)), x]), axis=0); y = (c[k:] - c[:-k]) / k
    return np.vstack([y, np.zeros((k - 1, 2))])
def fade(x, a=0.005, r=0.05):
    n = len(x); e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return x * e[:, None]
def norm(x, peak=1.0): m = np.abs(x).max(); return x * (peak / m) if m > 0 else x
def room(x, size=0.35, mix=0.25):  # reverberação curta de corredor (ruído com decaimento)
    n = int(size * SR); ir = rg.normal(0, 1, n) * np.exp(-np.arange(n) / (size * SR / 6)); ir /= np.abs(ir).sum() / 8
    wet = np.stack([np.convolve(x[:, k], ir)[:len(x)] for k in (0, 1)], 1)
    return x * (1 - mix) + wet * mix
def add(t, x, g=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(x))
    if j <= i or i >= N: return
    gl, gr = g * min(1, 1 - pan), g * min(1, 1 + pan)
    L[i:j] += x[:j - i, 0] * gl; R[i:j] += x[:j - i, 1] * gr
def bed(x, g, a=0.0, b=None, fin=1.0, fout=1.0):
    b = DUR if b is None else b; n = int((b - a) * SR)
    y = np.tile(x, (n // len(x) + 1, 1))[:n]
    e = np.ones(n); fi, fo = int(fin * SR), int(fout * SR); e[:fi] = np.linspace(0, 1, fi); e[-fo:] *= np.linspace(1, 0, fo)
    add(a, y * e[:, None], g)

K1, K2 = info['K1'], info['K2']
# chuva lá fora (abafada pela parede) e grave do quarto
rain = lp(norm(load('RAIN_Distant Thunder', 5, 20)), 6); bed(rain, 0.30, 0, DUR, 1.5, 0.8)
drone = norm(load('UI_BACKGROUND_LOW_DarkDrone', 0, 9.5)); bed(lp(drone, 3), 0.10, 0, DUR, 2, 1)
tick = norm(load('CLOCKTick_Clock53', 0, 10)); bed(tick, 0.05, 0, K1 - 0.1, 0.5, 0.2)          # relógio some no susto
tense = norm(load('DSGNDron_Tense Metallic Tone', 0, 12)); add(K1 + 0.6, fade(tense[: int(9.5 * SR)], 2.5, 1.5), 0.22)
# batidas: impactos de madeira, abafados e com corredor
hits = norm(load('DOORCreak_Wooden Door, Door Slams', 0))
# acha os golpes mais fortes e isolados (pico exato) e recorta 0,3 s a partir de cada um
_m = np.abs(hits).max(1); _hop = 240; _e = np.array([_m[i:i + _hop].max() for i in range(0, len(_m) - _hop, _hop)])
_cand = sorted([i for i in range(1, len(_e) - 1) if _e[i] >= _e[i - 1] and _e[i] >= _e[i + 1] and _e[i] > 0.25], key=lambda i: -_e[i])
PEAKS = []
for i in _cand:
    if all(abs(i - j) > 60 for j in PEAKS): PEAKS.append(i)
    if len(PEAKS) == 4: break
PEAKS = [i * _hop + int(np.argmax(_m[i * _hop:(i + 1) * _hop])) for i in sorted(PEAKS)]
print('golpes usados (s):', [round(p / SR, 2) for p in PEAKS])
def knock(k):
    p = PEAKS[k % len(PEAKS)]; x = hits[p - int(0.004 * SR): p + int(0.3 * SR)]
    return room(lp(fade(x, 0.003, 0.12), 3 + k % 2), 0.5, 0.3)
for i in range(3): add(K1 + 0.1 + i * 0.3, knock(i), 0.95 - i * 0.08, 0.35)
for i in range(2): add(K2 + 0.1 + i * 0.25, knock(i + 1), 1.05, 0.35)
boom = norm(load('DSGNBoom_Cinematic Metallic Hit', 0, 5)); add(K2 + 0.08, fade(lp(boom, 2), 0.002, 1.2), 0.55)
riser = norm(load('DSGNRise_Cinematic Metallic Riser, Trailer, Designed Eerie Wail', 0, 6.05)); add(K2 + 0.08 - 6.05, fade(riser, 2.5, 0.05), 0.35)
creak = norm(load('DOORGate_Wooden Metal Hinge Creaks', 11.3, 1.6)); add(K2 + 1.2, fade(lp(creak, 2), 0.05, 0.4), 0.25, 0.35)
# roupa: susto, estender a mão, puxar a mão
cloth = norm(load('FOLYMisc_FabricMask_Movement06', 0));
for t0, g in ((K1 + 0.12, 0.5), (8.05, 0.35), (K2 + 0.15, 0.55)): add(t0, fade(cloth[: int(0.8 * SR)], 0.02, 0.3), g)
# passos: madeira rangendo de leve sob meias, cada um quando o pé pousa (vem do plano de passos)
wood = norm(load('WOODMvmt_FoleyMovement01', 0))
for k, t0 in enumerate(info['passos']):
    a = [0.61, 1.58, 3.0][k % 3]; x = wood[int((a - 0.02) * SR): int((a + 0.25) * SR)]
    add(t0 - 0.01, fade(lp(x, 2), 0.003, 0.1), 0.22 + 0.06 * rg.random(), -0.2 + 0.4 * (k % 2))
# corrente: o metal tilinta quando a mão encosta e quando ela puxa
rattle = norm(load('DSGNRise_Deep Metallic Rattle', 0.7, 1.2))
add(8.85, fade(rattle[: int(0.5 * SR)], 0.01, 0.25), 0.18, 0.3); add(K2 + 0.2, fade(rattle, 0.005, 0.5), 0.3, 0.3)
# respiração acelerada depois do segundo susto
br = norm(load('HMNBrth_Human, Adult, Female, Breathe, Growing Panic', 2, 6)); add(K2 + 0.7, fade(br, 0.4, 1.0), 0.32)
mix = np.stack([L, R], 1)
f = int(0.4 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = np.tanh(mix * 1.1) * 0.9
import wave
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print('som', OUT, DUR, 's')
