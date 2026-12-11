// teste original: capivaras de dia -> quadro informativo -> noite
import { W, H, PAD, TAU, clamp, lerp, smooth, ease, seg, back, rnd, circle, oval, path, box, capsule, inside, vgrad, glow, layer, view, bush, leaf, palm, fern, cloud, rock, rays, dragonfly, butterfly, finish, blit, heron, splash, fish, puff } from './flat.js';
import { capy, blinkAt, spring, stepCycle, DUTY, SKINS } from './capy.js';

export const DURATION = 20;
/* sonda do teste de sobreposição: quando ligada, desenha só o grupo pedido, sem cenário */
let PROBE = null;
const show = (n) => !PROBE || PROBE === n;
const reset = (g) => g.setTransform(1, 0, 0, 1, 0, 0);
const put = (g, cam, depth, img) => { view(g, cam, depth); blit(g, img); };
const ridge = (g, y, amp, step, color, seed, bottom = H + PAD) => { g.fillStyle = color; g.beginPath(); g.moveTo(-PAD, bottom); g.lineTo(-PAD, y); for (let x = -PAD, i = 0; x < W + PAD; x += step, i++) { const h = amp * (0.45 + rnd(seed + i) * 0.75); g.quadraticCurveTo(x + step * 0.28, y - h, x + step * 0.5, y - h * 0.96); g.quadraticCurveTo(x + step * 0.74, y - h * 0.9, x + step, y - amp * 0.12 * rnd(seed + i + 9)); } g.lineTo(W + PAD, bottom); g.fill(); };
const pines = (g, y, color, seed, n, h) => { for (let i = 0; i < n; i++) { const x = -PAD + (i / n) * (W + PAD * 2) + rnd(seed + i) * 20, s = h * (0.6 + rnd(seed + i + 3) * 0.8); path(g, `M ${x - s * 0.34} ${y} Q ${x - s * 0.1} ${y - s * 0.62} ${x} ${y - s} Q ${x + s * 0.1} ${y - s * 0.62} ${x + s * 0.34} ${y} Z`, color); } box(g, -PAD, y - 4, W + PAD * 2, 90, 0, color); };

/* ---------- cenário (dia e noite usam o mesmo desenho com outra paleta) ---------- */
const DAY = {
  sky: ['#06b8f2', '#2fdbe6', '#8ff0cf', '#d8f9c2'], sun: '255,250,190', cloud: '#d9fbef', cloudHi: '#ffffff',
  m1: '#35c6c9', m2: '#139fb0', pine1: '#0f8697', pine2: '#0a6a7e', hill: '#0b566b', hillHi: '#12707a',
  rockB: '#5a3fc4', rockS: '#3d2796', rockH: '#7c63e8', fall: '#22cdf5', fallHi: '#9cf2ff', foam: '#ffffff',
  water: ['#2fdcee', '#10bfe8', '#0b92d6'], glint: '#c8fbff', sandF: '#ffd24a', sandF2: '#f6a31f',
  bank: '#e8742a', bank2: '#c4492f', bank3: '#8f2c48', b1: '#12704f', b2: '#2f9d52', b3: '#1a8a4e', b4: '#62bd4a', fg1: '#161c52', fg2: '#222a6c', fg3: '#0f5148',
};
const NIGHT = {
  sky: ['#0d0436', '#1c0a58', '#33147a', '#552a92'], sun: '190,205,255', cloud: '#2b1a6e', cloudHi: '#3a2685',
  m1: '#33208a', m2: '#271872', pine1: '#1f1463', pine2: '#180f54', hill: '#130b47', hillHi: '#1d1359',
  rockB: '#2f1f82', rockS: '#20146a', rockH: '#4a37a8', fall: '#3b5fd8', fallHi: '#8fb6ff', foam: '#cfd8ff',
  water: ['#2c2a96', '#1f1c7e', '#17135f'], glint: '#9fc2ff', sandF: '#4a3292', sandF2: '#3a2580',
  bank: '#3d2480', bank2: '#2f1a6e', bank3: '#22115a', b1: '#142a63', b2: '#1f3f7e', b3: '#182f6e', b4: '#2a5590', fg1: '#080330', fg2: '#10083f', fg3: '#0a1442',
};

function buildWorld(P, night) {
  const sky = layer((g) => {
    g.fillStyle = vgrad(g, -PAD, 720, P.sky); g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2);
    if (night) { for (let i = 0; i < 260; i++) circle(g, -PAD + rnd(i) * (W + PAD * 2), -PAD + rnd(i + 400) * 760, 1 + rnd(i + 800) * 2.2, rnd(i + 5) > 0.8 ? '#7fe0ff' : '#cfc2ff'); glow(g, 1420, 190, 300, P.sun, 0.45); circle(g, 1420, 190, 78, '#eef2ff'); for (const [dx, dy, r] of [[-24, -14, 20], [26, 18, 14], [14, -34, 10], [-34, 30, 9]]) circle(g, 1420 + dx, 190 + dy, r, '#c6cdf5'); }
    else { glow(g, 1300, 250, 520, P.sun, 0.75, false); circle(g, 1300, 250, 150, 'rgba(255,255,225,0.35)'); circle(g, 1300, 250, 96, '#fffde0'); }
  });
  const far = layer((g) => {
    ridge(g, 620, 200, 380, P.m1, 11); ridge(g, 650, 130, 300, P.m2, 31);
    g.fillStyle = vgrad(g, 480, 660, ['rgba(120,240,220,0)', night ? 'rgba(90,70,190,0.35)' : 'rgba(150,250,215,0.45)']); g.fillRect(-PAD, 480, W + PAD * 2, 180);
    pines(g, 652, P.pine1, 3, 120, 76); pines(g, 678, P.pine2, 57, 90, 66);
  });
  const mid = layer((g) => {
    for (let i = 0; i < 17; i++) bush(g, 560 + i * 98 + rnd(i) * 40, 700 - rnd(i + 2) * 34, 56 + rnd(i + 4) * 34, P.hill, P.hillHi, i * 7);
    // praia ao fundo
    path(g, `M 700 704 C 960 668 1240 712 1520 690 C 1760 672 1980 684 ${W + PAD} 676 L ${W + PAD} 790 C 1700 772 1400 760 1100 748 C 940 742 800 734 700 720 Z`, P.sandF2);
    path(g, `M 780 716 C 1040 692 1260 730 1540 712 C 1800 696 2000 706 ${W + PAD} 700 L ${W + PAD} 790 C 1700 772 1400 760 1100 748 C 960 744 860 736 780 716 Z`, P.sandF);
    for (let i = 0; i < 34; i++) oval(g, 900 + rnd(i + 70) * 1100, 726 + rnd(i + 90) * 30, 8 + rnd(i) * 18, 4, P.sandF2);
    // encosta da cachoeira
    for (let i = 0; i < 9; i++) bush(g, -90 + i * 74, 250 + i * 40 + rnd(i + 9) * 30, 84, P.b1, P.b3, 100 + i, false);
    path(g, `M ${-PAD} 330 C 120 310 330 380 470 470 C 600 550 690 650 760 760 L ${-PAD} 760 Z`, P.rockS);
    for (const [x, y, w, h] of [[20, 760, 240, 420], [600, 760, 230, 300], [720, 764, 170, 190]]) rock(g, x, y, w, h, P.rockB, P.rockS, P.rockH);
    for (const [bx, by, r] of [[24, 350, 70], [180, 422, 44], [400, 424, 54], [524, 436, 38], [600, 468, 46]]) bush(g, bx, by, r, P.b3, P.b4, Math.round(bx));
  });
  const river = layer((g) => {
    g.fillStyle = vgrad(g, 742, H + 80, P.water); g.beginPath(); g.moveTo(-PAD, 752); g.bezierCurveTo(500, 736, 900, 740, 1100, 748); g.bezierCurveTo(1400, 760, 1700, 772, W + PAD, 790); g.lineTo(W + PAD, H + PAD); g.lineTo(-PAD, H + PAD); g.fill();
  });
  const bank = layer((g) => {
    path(g, `M ${-PAD} 812 C 130 786 460 812 700 868 C 980 934 1320 902 1560 934 C 1780 962 1980 946 ${W + PAD} 920 L ${W + PAD} ${H + PAD} L ${-PAD} ${H + PAD} Z`, P.bank);
    path(g, `M ${-PAD} 880 C 200 868 430 900 660 944 C 960 1002 1300 968 1580 1004 C 1780 1030 1990 1008 ${W + PAD} 996 L ${W + PAD} ${H + PAD} L ${-PAD} ${H + PAD} Z`, P.bank2);
    path(g, `M ${-PAD} 976 C 260 962 520 1000 800 1032 C 1100 1066 1420 1040 1700 1064 C 1890 1080 2060 1064 ${W + PAD} 1060 L ${W + PAD} ${H + PAD} L ${-PAD} ${H + PAD} Z`, P.bank3);
    capsule(g, [[-PAD, 818], [260, 782], [694, 866]], 9, night ? '#6a4ab4' : '#ffb13c');
    for (let i = 0; i < 60; i++) oval(g, -100 + rnd(i + 200) * 2100, 905 + rnd(i + 300) * 160, 7 + rnd(i) * 22, 5 + rnd(i + 1) * 6, rnd(i + 2) > 0.5 ? P.bank2 : P.bank3);
  });
  const front = layer((g) => {
    // moldura de silhuetas escuras
    for (const [x, y, r] of [[-190, -30, 170], [W + 200, -30, 180], [-200, 190, 110], [W + 210, 210, 120]]) bush(g, x, y, r, P.fg1, P.fg2, 41, false);
    for (const [x, y, r] of [[-40, 1070, 150], [210, 1130, 130], [1900, 1060, 160], [1660, 1140, 140]]) bush(g, x, y, r, P.fg1, P.fg2, Math.round(x), false);
    for (const [x, y, l, a] of [[-60, -20, 380, 0.55], [30, -60, 330, 1.05], [-80, 120, 300, 0.12], [W + 70, -30, 400, 2.62], [W - 40, -70, 320, 2.08], [W + 90, 150, 290, 3.02]]) leaf(g, x, y, l, a, P.fg1, P.fg2, 0.27);
    capsule(g, [[-PAD, 40], [180, 80], [420, -90]], 54, P.fg1); capsule(g, [[W + PAD, 90], [1700, 96], [1540, -110]], 48, P.fg1);
    capsule(g, [[150, 66], [226, 330], [318, 40]], 13, P.fg3); capsule(g, [[1700, 80], [1776, 290], [1850, 60]], 12, P.fg3);
  });
  return { P, night, sky, far, mid, river, bank, front };
}

function sheet(g, t, P, i, x, y, w, h) {
  // lâmina d'água com a borda de cima arredondada, abrindo um pouco na base
  const d = new Path2D(`M ${x + 14} ${y} L ${x + w - 14} ${y} Q ${x + w + 4} ${y + 6} ${x + w + 8} ${y + 40} L ${x + w + 16} ${y + h} L ${x - 16} ${y + h} L ${x - 8} ${y + 40} Q ${x - 4} ${y + 6} ${x + 14} ${y} Z`);
  g.fillStyle = P.fall; g.fill(d);
  inside(g, d, () => { const n = Math.round(w / 22); for (let k = 0; k < n; k++) { const lx = x + (k + 0.5) * (w / n) + (rnd(i * 20 + k) - 0.5) * 9, sp = 170 + rnd(k + i) * 120, len = 20 + rnd(k * 3 + i) * 36; for (let j = 0; j < 4; j++) { const yy = y - 50 + ((t * sp + j * 62 + rnd(k) * 90) % (h + 100)); capsule(g, [[lx, yy], [lx, yy + len]], k % 3 ? 7 : 12, k % 3 ? P.fallHi : P.foam); } } });
  capsule(g, [[x + 14, y + 3], [x + w - 14, y + 3]], 11, P.foam);
}
function foam(g, t, P, i, x, y, w) {
  const n = Math.round(w / 30);
  for (let k = 0; k <= n; k++) { const pulse = Math.sin(t * 5.5 + k * 1.9 + i); circle(g, x + (k / n) * w, y + Math.sin(t * 3 + k) * 3, 17 + 5 * pulse + (k % 2) * 6, P.foam); }
  for (let k = 0; k < 7; k++) { const u = (t * 1.1 + rnd(i * 9 + k)) % 1; g.globalAlpha = 1 - u; circle(g, x + rnd(k + i * 3) * w, y - Math.sin(u * Math.PI) * 48, 4.5 * (1 - u * 0.5), P.foam); g.globalAlpha = 1; }
}
function ledge(g, P, x, y, w, h) {
  box(g, x, y, w, h, 34, P.rockS); box(g, x, y, w, h * 0.46, 28, P.rockB);
  capsule(g, [[x + 28, y + 12], [x + w - 40, y + 12]], 9, P.rockH);
  for (let k = 0; k < Math.floor(w / 74); k++) capsule(g, [[x + 36 + k * 74, y + 30], [x + 36 + k * 74, y + 30 + 16 + rnd(k + x) * 30]], 13, P.rockH);
}
function waterfall(g, t, P) {
  ledge(g, P, 20, 436, 520, 150);
  for (const [x, y, w, h] of [[86, 560, 150, 138], [466, 556, 130, 128]]) rock(g, x, y, w, h, P.rockB, P.rockS, P.rockH);
  sheet(g, t, P, 0, 170, 438, 190, 116);
  ledge(g, P, -60, 548, 660, 150); foam(g, t, P, 0, 168, 550, 196);
  for (const [x, y, w, h] of [[150, 668, 160, 128], [560, 670, 150, 140]]) rock(g, x, y, w, h, P.rockB, P.rockS, P.rockH);
  sheet(g, t, P, 1, 236, 552, 244, 108);
  ledge(g, P, -120, 650, 800, 130); foam(g, t, P, 1, 232, 656, 254);
  sheet(g, t, P, 2, 130, 656, 400, 96); foam(g, t, P, 2, 122, 752, 420);
}
function glints(g, t, P) {
  for (let i = 0; i < 120; i++) {
    const row = rnd(i), y = 768 + row * row * 190, len = 10 + row * 46, sp = 14 + row * 36;
    const x = ((rnd(i + 50) * (W + 300) + t * sp * (i % 2 ? 1 : -0.6)) % (W + 300) + W + 300) % (W + 300) - 150;
    const a = Math.max(0, Math.sin(t * 2.2 + i * 2.1)); if (a < 0.05) continue;
    g.globalAlpha = a * 0.85; capsule(g, [[x, y], [x + len * a, y]], 3 + row * 4, P.glint); g.globalAlpha = 1;
  }
}

function world(g, t, WD, cam, actors, flock) {
  if (PROBE) { view(g, cam, 1); actors(g); return; }
  const P = WD.P;
  put(g, cam, 0.06, WD.sky);
  view(g, cam, 0.12);
  if (!WD.night) [[170, 150, 1.05, 9], [640, 235, 0.62, 15], [1010, 95, 0.85, 11], [1620, 180, 1.2, 7], [1880, 340, 0.55, 18]].forEach(([x, y, s, v], i) => cloud(g, x + t * v, y + Math.sin(t * 0.5 + i) * 4, s, P.cloud, P.cloudHi));
  else { [[260, 320, 1.1, 6], [900, 150, 0.8, 9], [1700, 330, 1.3, 5]].forEach(([x, y, s, v]) => cloud(g, x + t * v, y, s, P.cloud, P.cloudHi)); for (let i = 0; i < 26; i++) { const a = Math.max(0, Math.sin(t * 2.6 + i * 2.3)); const x = rnd(i + 31) * W, y = rnd(i + 61) * 430, r = 3 + 9 * a; g.globalAlpha = a; capsule(g, [[x - r, y], [x + r, y]], 2.4, '#ffffff'); capsule(g, [[x, y - r], [x, y + r]], 2.4, '#ffffff'); g.globalAlpha = 1; } }
  // bando distante: atrás das montanhas e palmeiras, na frente das nuvens
  if (flock) { view(g, cam, 0.2); flock(g); }
  put(g, cam, 0.25, WD.far);
  put(g, cam, 0.55, WD.mid);
  view(g, cam, 0.55);
  [[150, 352, 0.84, 1], [486, 420, 0.66, 2], [1585, 694, 0.62, 3], [1790, 690, 0.85, 4], [1905, 706, 0.66, 5]].forEach(([x, y, s, seed]) => palm(g, x, y, s, t, seed, WD.night ? { trunk: '#150b4a', f1: '#15275a', f2: '#1f3a72', h1: '#294c86', h2: '#1c346a', nut: '#6a52a8', nut2: '#8f78c8' } : undefined));
  waterfall(g, t, P);
  for (const [x, y, w, h] of [[58, 768, 170, 150], [584, 766, 150, 124]]) rock(g, x, y, w, h, P.rockB, P.rockS, P.rockH);
  for (const [bx, by, r] of [[60, 622, 40], [590, 648, 34]]) bush(g, bx, by, r, P.b3, P.b4, bx);
  put(g, cam, 0.8, WD.river);
  view(g, cam, 0.8); glints(g, t, P);
  // ilhota com tufo
  oval(g, 1650, 856, 210, 30, 'rgba(255,255,255,0.18)'); oval(g, 1650, 846, 170, 34, P.sandF2); oval(g, 1632, 838, 130, 22, P.sandF);
  bush(g, 1700, 822, 46, P.b1, P.b4, 77); [-2.5, -1.9, -1.25, -0.7].forEach((a, i) => fern(g, 1595, 838, 100 - i * 6, a, P.b2, t, i));
  put(g, cam, 1, WD.bank);
  view(g, cam, 1);
  [[96, 862, 150, -1.95], [140, 872, 128, -1.2], [60, 874, 120, -2.55], [760, 968, 96, -1.75], [800, 976, 84, -1.05]].forEach(([x, y, l, a], i) => fern(g, x, y, l, a, i % 2 ? P.b4 : P.b2, t, i * 3));
  actors(g);
  view(g, cam, 1.32); blit(g, WD.front);
  for (let i = 0; i < 16; i++) {
    const sp = 70 + rnd(i + 21) * 90, x = ((rnd(i + 8) * (W + 500) + t * sp) % (W + 500)) - 250, y = 90 + rnd(i + 44) * 560 + Math.sin(t * 1.7 + i * 2.2) * 42 + ((t * 14 + i * 37) % 120);
    if (y > 700) continue; // não passa na frente das capivaras
    if (WD.night) { g.globalAlpha = 0.35 + 0.3 * Math.sin(t * 3 + i); circle(g, x, y, 3 + rnd(i) * 3, '#b9c4ff'); g.globalAlpha = 1; }
    else leaf(g, x, y, 17 + rnd(i) * 15, t * (1.4 + rnd(i + 3)) + i, i % 3 ? '#4fae45' : '#f2a02a', i % 3 ? '#8fd45a' : '#ffc94a', 0.42);
  }
}

let dayW, nightW;
const day = () => (dayW ||= buildWorld(DAY, false));
const nightWorld = () => (nightW ||= buildWorld(NIGHT, true));

/* ---------- câmera: quadros-chave [t, x, y, zoom] com velocidade contínua ---------- */
function spline(keys, t) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0; while (t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
  return [1, 2, 3].map((k) => {
    const slope = (j) => { if (j <= 0 || j >= n - 1) return 0; const p = (keys[j][k] - keys[j - 1][k]) / (keys[j][0] - keys[j - 1][0]), q = (keys[j + 1][k] - keys[j][k]) / (keys[j + 1][0] - keys[j][0]); return p * q <= 0 ? 0 : (p + q) / 2; };
    return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * slope(i) + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * h * slope(i + 1);
  });
}
function camAt(keys, t) {
  let [cx, cy, z] = spline(keys, t);
  cx = clamp(cx, 960 / z - 56, W - 960 / z + 56); cy = clamp(cy, 540 / z - 40, H - 540 / z + 52);
  return { x: cx - W / 2 + Math.sin(t * 0.9) * 4, y: cy - H / 2 + Math.sin(t * 1.25) * 3, z, cx, cy };
}
const DAY_CAM = [[0, 600, 780, 1.55], [1.3, 660, 770, 1.46], [2.5, 900, 740, 1.3], [3.55, 1010, 710, 1.14], [4.6, 1140, 780, 1.34], [5.35, 1155, 765, 1.33], [6.3, 890, 775, 1.37], [7.1, 990, 715, 1.25], [7.9, 1120, 675, 1.36], [8.55, 1200, 668, 1.9], [9.45, 1228, 672, 3.0]];
const NIGHT_CAM = [[14.3, 700, 800, 1.64], [16.2, 820, 780, 1.46], [18.0, 1090, 735, 1.28], [20.0, 960, 560, 1.02]];

/* ---------- caminhada: posição e passada são funções do tempo ---------- */
const WALK = {
  mae: { t0: 0.15, t1: 3.3, x0: -330, x1: 1000, s: 0.98, stride: 150 },
  filhote: { t0: 0.45, t1: 3.85, x0: -820, x1: 530, s: 0.45, stride: 190 },
  quadro: { t0: 9.0, t1: 10.75, x0: -470, x1: 760, s: 1.566, stride: 150 },
};
function bodyDist(w, t) {
  const T = w.t1 - w.t0, dec = 0.75, u = clamp(t - w.t0, 0, T), v = (w.x1 - w.x0) / (T - dec / 2);
  return (u < T - dec ? v * u : (w.x1 - w.x0) - 0.5 * v * (T - u) * (T - u) / dec) / w.s;
}
/* plano de passos: cada apoio é um ponto fixo no chão; só a pata no ar se move */
const SETTLE_ORDER = { 0: 0, 0.5: 1, 0.25: 2, 0.75: 3 };
function footPlan(w, off) {
  const S = w.stride, D = (w.x1 - w.x0) / w.s, speed = bodyDist(w, w.t0 + 0.1) / 0.1;
  const plant = (k) => Math.min(S * (k - off + DUTY / 2), D);
  const timeAt = (d) => { if (d <= 0) return w.t0 + d / speed; if (d >= D) return w.t1; let lo = w.t0, hi = w.t1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (bodyDist(w, m) < d) lo = m; else hi = m; } return lo; };
  const steps = []; let at = plant(0), landed = -1e9;
  for (let k = 0; k < 200; k++) {
    const lift = S * (k - off + DUTY); if (lift >= D) break;
    const a = Math.max(timeAt(lift), landed), b = Math.min(timeAt(S * (k + 1 - off)), a + 0.3), to = plant(k + 1);
    if (to - at > 1) { steps.push({ a, b, from: at, to, lift: 1 }); landed = b; at = to; }
  }
  if (D - at > 2) { const a = Math.max(landed + 0.04, w.t1 - 0.36 + SETTLE_ORDER[off] * 0.12); steps.push({ a, b: a + 0.24, from: at, to: D, lift: 0.55 }); }
  return { first: plant(0), steps };
}
function footAt(plan, t) {
  let world = plan.first, y = 0;
  for (const st of plan.steps) {
    if (t < st.a) break;
    if (t < st.b) { const u = (t - st.a) / (st.b - st.a); world = lerp(st.from, st.to, u * u * (3 - 2 * u)); y = Math.sin(u * Math.PI) * st.lift; } else world = st.to;
  }
  return { world, y };
}
const PLANS = new Map();
function walkState(w, t) {
  let plans = PLANS.get(w);
  if (!plans) PLANS.set(w, plans = Object.fromEntries([0, 0.25, 0.5, 0.75].map((off) => [off, footPlan(w, off)])));
  const d = bodyDist(w, t), feet = {};
  for (const off of [0, 0.25, 0.5, 0.75]) { const f = footAt(plans[off], t); feet[off] = { x: f.world - d, y: f.y, swing: f.y }; }
  // o balanço do corpo diminui no último instante, quando quase parou
  const amp = t >= w.t1 ? 0 : smooth(clamp((w.t1 - t) / 0.42));
  return { x: w.x0 + d * w.s, d, amp, stride: w.stride, feet };
}
/** instantes em que cada pata toca o chão, para a poeira */
const STEPS = [];
{ const w = WALK.mae; for (const [off, base] of [[0, -128], [0.25, 100]]) { let prev = null; for (let t = w.t0; t < w.t1 - 0.3; t += 1 / 120) { const st = walkState(w, t), c = st.feet[off], on = c.y === 0; if (prev === false && on) STEPS.push([t, st.x + (base + c.x) * w.s]); prev = on; } } }
export function footfalls() { walkState(WALK.mae, 0); const out = []; for (const [quem, w] of Object.entries(WALK)) { walkState(w, 0); for (const plan of Object.values(PLANS.get(w))) for (const st of plan.steps) out.push([quem, +st.b.toFixed(3)]); } return out; }
/** teste dos pés: quanto cada pata apoiada se move no chão (pixels), do começo até depois da parada */
export function footReport() {
  const out = [];
  for (const [name, w] of Object.entries(WALK)) {
    let slide = 0, runs = 0, reach = 0, rest = 0;
    for (const [off, base] of [[0.5, -68], [0.75, 150], [0, -128], [0.25, 100]]) {
      let run = null;
      const close = () => { if (run && run.length > 3) { slide = Math.max(slide, Math.max(...run) - Math.min(...run)); runs++; } run = null; };
      for (let t = w.t0; t < w.t1 + 0.8; t += 1 / 240) {
        const st = walkState(w, t), c = st.feet[off]; reach = Math.max(reach, Math.abs(c.x));
        if (c.y !== 0) { close(); continue; }
        (run ||= []).push(st.x + (base + c.x) * w.s);
      }
      close(); const end = walkState(w, w.t1 + 0.8).feet[off]; rest = Math.max(rest, Math.abs(end.x) + end.y * 38);
    }
    out.push({ quem: name, apoiosMedidos: runs, deslizePx: +slide.toFixed(3), alcanceMax: +(reach / w.stride).toFixed(2), foraDoRepousoNoFim: +rest.toFixed(3) });
  }
  return out;
}
/** inércia: a cabeça fica para trás quando o corpo acelera ou freia */
const inertia = (w, t) => { const h = 0.07, x = (tt) => walkState(w, tt).x; return clamp(-(x(t + h) - 2 * x(t) + x(t - h)) / (h * h) / 9000, -0.2, 0.2); };

const tuft = (g, t, bx, k, bend = 0, dy = 0) => { g.save(); g.translate(0, dy); for (let i = -5; i <= 5; i++) capsule(g, [[bx + i * 9, 972], [bx + i * 13 + bend * 24, 972 - (52 - Math.abs(i) * 5) * k], [bx + i * 20 + Math.sin(t * 2 + i) * 5 + bend * 60, 972 - (84 - Math.abs(i) * 9) * k + Math.abs(bend) * 18]], 7, i % 2 ? '#3f9e45' : '#78c84a'); g.restore(); };

function sceneDay(g, t) {
  const cam = camAt(DAY_CAM, t);
  world(g, t, day(), cam, (g) => {
    const M = walkState(WALK.mae, t), B = walkState(WALK.filhote, t);
    // poeira das passadas e capim que se curva quando a mãe passa
    if (!PROBE) for (const [at, x] of STEPS) puff(g, x, 970, t - at, '#ffb866');
    const bendAt = (x) => 0.85 * Math.exp(-(((M.x - x) / 150) ** 2)) * (t < WALK.mae.t1 - 0.4 ? 1 : 0) + spring(t, 2.5, x === 780 ? 0.35 : 0, 14, 3);
    const eaten = seg(t, 4.35, 5.75);
    if (!PROBE) { tuft(g, t, 1385, 1 - eaten * 0.45); tuft(g, t, 780, 0.55, bendAt(780), -30); }
    // peixe pulando atrás da ilhota
    const jump = (t - 5.0) / 0.78;
    if (show('peixe')) {
      if (jump > 0 && jump < 1) { const x = lerp(1520, 1760, jump), y = 806 - Math.sin(jump * Math.PI) * 205, dy = -Math.cos(jump * Math.PI) * Math.PI * 205; fish(g, x, y, Math.atan2(dy, 240), 1.05, t); }
      splash(g, 1520, 806, t - 5.0, 0.85, 3); splash(g, 1760, 806, t - 5.78, 1.05, 9);
    }
    // mãe: anda, freia, pasta, levanta e boceja
    if (show('mae')) {
      const drink = seg(t, 3.85, 4.4) - seg(t, 5.75, 6.3), chewing = drink > 0.95;
      const yawn = seg(t, 6.8, 7.22) - seg(t, 7.6, 7.92), anticipate = Math.sin(clamp((t - 6.62) / 0.2) * Math.PI);
      capy(g, M.x, 968, 0.98, {
        shadow: PROBE ? 'rgba(0,0,0,0)' : undefined, gait: M, drink,
        headLag: inertia(WALK.mae, t) + spring(t, 3.2, 0.2, 11, 4.2) + spring(t, 6.28, -0.13, 13, 4.5),
        earLag: spring(t, 3.25, 0.5, 20, 4.5) + spring(t, 6.34, 0.42, 22, 5) + spring(t, 7.92, 0.55, 34, 5.5),
        jiggle: spring(t, 3.08, 13, 21, 5.5),
        sniff: (chewing ? Math.sin(t * 13) * 0.035 : 0) + anticipate * 0.09 + spring(t, 7.92, 0.14, 30, 6),
        mouth: chewing ? Math.abs(Math.sin(t * 13)) : 0, yawn, headUp: yawn,
        blink: Math.max(blinkAt(t, 1.3), seg(t, 6.97, 7.05) - seg(t, 7.72, 7.8), seg(t, 4.55, 4.75) - seg(t, 5.3, 5.5)),
        look: t > 7.9 ? 0.2 : Math.sin(t * 0.9), seed: 2,
      }, t);
    }
    // filhote: trota atrás, olha a borboleta, pula e imita o bocejo
    const bx0 = B.x, k = (t - 5.98) / 0.56; let bx = bx0, by = 0, sq = 1;
    if (t >= 5.98) bx = lerp(530, 572, clamp(k));
    if (k > 0 && k < 1) by = -Math.sin(k * Math.PI) * 112;
    const prep = (5.98 - t) / 0.24; if (prep > 0 && prep < 1) sq = 1 - Math.sin((1 - prep) * Math.PI) * 0.17;
    if (k > 0 && k < 1) sq = 1 + Math.sin(k * Math.PI) * 0.08;
    sq += spring(t, 6.54, -0.2, 22, 7) + spring(t, 3.7, -0.07, 20, 6);
    const flutter = [690 + Math.sin(t * 2.6) * 48, 712 + Math.sin(t * 4.1) * 24], watching = seg(t, 4.0, 4.4) - seg(t, 5.65, 5.95);
    if (!PROBE) oval(g, bx, 972, 112 * (1 + by / 300), 13, 'rgba(40,10,70,0.26)');
    if (show('filhote')) {
      g.save(); g.translate(bx, 970 + by); g.rotate(k > 0 && k < 1 ? -Math.cos(k * Math.PI) * 0.13 : 0); g.scale(1 / Math.sqrt(sq), sq);
      const copy = seg(t, 7.25, 7.55) - seg(t, 7.85, 8.15);
      capy(g, 0, 0, 0.45, { head: 1.17, shadow: 'rgba(0,0,0,0)', gait: B, headLag: inertia(WALK.filhote, t) * 0.8 + spring(t, 6.54, 0.2, 15, 5), earLag: spring(t, 3.75, 0.55, 22, 5) + spring(t, 6.56, 0.7, 24, 5) + (k > 0 && k < 1 ? Math.cos(k * Math.PI) * 0.5 : 0), headUp: watching * (0.75 + Math.sin(t * 4.1) * 0.25) + copy * 0.8, sniff: -watching * (0.07 + Math.sin(t * 2.6) * 0.05), yawn: copy * 0.8, blink: Math.max(blinkAt(t, 4.9), copy > 0.5 ? 1 : 0), look: watching ? Math.sin(t * 2.6) : 1, seed: 8 }, t);
      g.restore();
    }
    if (!PROBE) puff(g, 572, 972, t - 6.54, '#ffb866');
    if (show('borboletaBebe') && t > 3.6 && t < 6.2) { const enter = seg(t, 3.6, 4.2), leave = seg(t, 5.6, 6.2); butterfly(g, flutter[0] - (1 - enter) * 340 - leave * 160, flutter[1] - (1 - enter) * 190 - leave * 420, 1.25, t, 3, '#fff2a8'); }
    // libélula numa trajetória suave, acima das capivaras
    const bug = (tt) => [lerp(-160, 2100, clamp((tt - 0.5) / 7.2)) + Math.sin(tt * 3.1) * 90, 452 + Math.sin(tt * 2.3) * 80 + Math.sin(tt * 5.7) * 18];
    const [dx, dy] = bug(t), [dx2, dy2] = bug(t + 0.05);
    if (show('libelula')) dragonfly(g, dx, dy, 1.1, t, clamp(Math.atan2(dy2 - dy, Math.abs(dx2 - dx)), -0.45, 0.45));
    if (!PROBE) for (let i = 0; i < 8; i++) butterfly(g, 260 + i * 230 + Math.sin(t * 0.7 + i * 2) * 120 + t * 14, 300 + rnd(i) * 250 + Math.sin(t * 1.5 + i) * 62, 0.9 + rnd(i + 4) * 0.4, t, i * 1.7, i % 3 ? '#ffffff' : '#fff2a8');
  }, (g) => {
    for (let i = 0; i < 6; i++) heron(g, 2050 - (t - 1.2 - i * 0.28) * (150 + i * 9) + rnd(i) * 90, 215 + (i % 3) * 62 + rnd(i + 4) * 30 - t * 4, 0.62 + rnd(i + 2) * 0.3, t, i, '#2b8fa8', '#1c6f8c');
  });
  if (!PROBE) rays(g, t, '#fffbd0', 0.042, 1180 - cam.x * 0.35);
}

function sceneNight(g, t) {
  const cam = camAt(NIGHT_CAM, t);
  world(g, t, nightWorld(), cam, (g) => {
    if (!PROBE) {
      // estrela cadente e reflexo da lua tremendo na água
      view(g, cam, 0.08); const s = (t - 16.9) / 0.75;
      if (s > 0 && s < 1) { const x = lerp(560, 1120, s), y = lerp(90, 330, s), a = Math.sin(s * Math.PI); g.globalAlpha = a; capsule(g, [[x - 190 * a, y - 81 * a], [x, y]], 4, '#9fc2ff'); capsule(g, [[x - 70 * a, y - 30 * a], [x, y]], 7, '#ffffff'); glow(g, x, y, 34, '220,235,255', a); g.globalAlpha = 1; }
      view(g, cam, 0.8); for (let i = 0; i < 13; i++) { const y = 772 + i * 11, wdt = 18 + rnd(i) * 70 + Math.sin(t * 3.2 + i * 1.7) * 22; g.globalAlpha = 0.5 - i * 0.025; capsule(g, [[1470 - wdt / 2 + Math.sin(t * 2.1 + i) * 14, y], [1470 + wdt / 2 + Math.sin(t * 2.1 + i) * 14, y]], 5, '#dfe8ff'); g.globalAlpha = 1; }
      view(g, cam, 1); splash(g, 1490, 836, t - 18.25, 0.34, 21, '#aac6ff');
    }
    const babyYawn = seg(t, 15.85, 16.3) - seg(t, 16.75, 17.15), momYawn = 0;
    const close = (a, d = 0.45) => seg(t, a, a + d);
    if (show('mae')) capy(g, 1010, 968, 0.98, { skin: SKINS.noite, shadow: PROBE ? 'rgba(0,0,0,0)' : undefined, lie: 1, drink: 0.18 + 0.13 * seg(t, 17.9, 19.0), yawn: momYawn, blink: Math.max(close(18.15), seg(t, 15.7, 15.82) - seg(t, 15.86, 16.0), seg(t, 17.35, 17.5) - seg(t, 17.6, 17.8)), look: t < 17.8 ? -1 : 0, earLag: spring(t, 18.8, 0.5, 20, 4) + spring(t, 15.55, 0.3, 18, 5), seed: 2 }, t * 0.55);
    if (show('filhote')) capy(g, 552, 970, 0.45, { skin: SKINS.noite, shadow: PROBE ? 'rgba(0,0,0,0)' : undefined, head: 1.17, lie: 1, yawn: babyYawn, headUp: babyYawn * 0.9, drink: 0.04 + 0.22 * seg(t, 17.1, 17.9), blink: Math.max(seg(t, 15.95, 16.15) - seg(t, 16.8, 16.95), close(17.15)), earLag: spring(t, 17.15, 0.35, 16, 4), seed: 8 }, t * 0.55 + 1);
    if (PROBE) return;
    for (let i = 0; i < 44; i++) { const x = 160 + rnd(i + 3) * 1650 + Math.sin(t * 0.9 + i * 1.9) * 78 + Math.sin(t * 2.2 + i) * 20, y = 430 + rnd(i + 13) * 520 + Math.cos(t * 0.75 + i) * 58, a = 0.3 + 0.7 * Math.max(0, Math.sin(t * 2.6 + i * 1.3)); if (((x - 1300) / 240) ** 2 + ((y - 790) / 190) ** 2 < 1 || ((x - 652) / 150) ** 2 + ((y - 900) / 110) ** 2 < 1) continue; glow(g, x, y, 30, '170,255,150', a * 0.7); circle(g, x, y, 3.6 * a + 1, '#e8ffb0'); }
    g.font = '700 54px Poppins'; g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const k = (t - 18.4) * 0.72 - i * 0.33; if (k < 0) continue; const q = k % 1; g.globalAlpha = Math.sin(q * Math.PI) * 0.9; g.fillStyle = '#c9d8ff'; g.save(); g.translate(1400 + q * 120 + Math.sin(q * 6) * 16, 700 - q * 200); g.rotate(Math.sin(q * 5) * 0.18); g.scale(0.7 + q * 0.5, 0.7 + q * 0.5); g.fillText('z', 0, 0); g.restore(); g.globalAlpha = 1; }
  });
  if (!PROBE) rays(g, t, '#b8c8ff', 0.045, 1240 - cam.x * 0.3);
}

/* ---------- quadro informativo ---------- */
let infoBg;
function pill(g, text, x, y, at, t, color, size = 40) {
  const k = clamp((t - at) / 0.5); if (k <= 0) return;
  const s = back(k), wob = spring(t, at + 0.35, 0.07, 19, 5); g.save(); g.translate(x, y + (1 - smooth(k)) * 46); g.rotate(wob * 0.5); g.scale(s * (1 + wob), s * (1 - wob));
  g.font = `700 ${size}px Poppins`; const w = g.measureText(text).width + size * 1.3, h = size * 1.75;
  box(g, -w / 2 + 8, -h / 2 + 10, w, h, 10, 'rgba(8,3,45,0.4)'); box(g, -w / 2, -h / 2, w, h, 10, color); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2);
  const shine = (t - at - 0.55) / 0.5; if (shine > 0 && shine < 1) { const clip = new Path2D(); clip.roundRect(-w / 2, -h / 2, w, h, 10); inside(g, clip, () => { g.fillStyle = 'rgba(255,255,255,0.35)'; const sx = -w / 2 - 80 + shine * (w + 160); g.beginPath(); g.moveTo(sx, -h); g.lineTo(sx + 46, -h); g.lineTo(sx + 6, h); g.lineTo(sx - 40, h); g.fill(); }); }
  g.restore();
}
function sceneInfo(g, t) {
  infoBg ||= layer((g) => {
    g.fillStyle = vgrad(g, -PAD, H, ['#14044a', '#22137a', '#1638b8', '#0b7de0']); g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2);
    for (let i = 0; i < 220; i++) circle(g, -PAD + rnd(i + 7) * (W + PAD * 2), -PAD + rnd(i + 99) * 880, 1 + rnd(i) * 2.4, rnd(i + 2) > 0.82 ? '#6fe6ff' : '#a996ff');
    path(g, `M ${-PAD} 872 C 400 838 900 866 1300 852 C 1620 842 1860 856 ${W + PAD} 846 L ${W + PAD} ${H + PAD} L ${-PAD} ${H + PAD} Z`, '#17d2c0');
    path(g, `M ${-PAD} 905 C 420 884 960 912 1360 894 C 1650 882 1880 900 ${W + PAD} 886 L ${W + PAD} ${H + PAD} L ${-PAD} ${H + PAD} Z`, '#0fa89f');
  });
  const u = seg(t, 8.7, 14.4, smooth), cam = { x: lerp(-60, 38, u), y: lerp(26, -8, u) + Math.sin(t * 0.9) * 6, z: lerp(1.13, 1.02, seg(t, 8.65, 10.6)) + 0.065 * seg(t, 10.6, 14.4, smooth) };
  if (!PROBE) { put(g, cam, 0.4, infoBg); }
  // nuvens rasteiras, poeira de estrelas e riscos no chão, em camadas diferentes
  if (!PROBE) {
    view(g, cam, 0.55); [[150, 806, 0.42, 26], [860, 826, 0.3, 38], [1640, 800, 0.5, 20], [2050, 828, 0.34, 33]].forEach(([x, y, s, v]) => cloud(g, ((x + t * v) % 2500) - 220, y, s, '#2f6fe0', '#4a8cf0'));
    view(g, cam, 0.7); for (let i = 0; i < 70; i++) { const x = rnd(i + 301) * W, y = ((rnd(i + 331) * 900 - t * (16 + rnd(i) * 36)) % 860 + 860) % 860, a = 0.25 + 0.5 * Math.max(0, Math.sin(t * 2.4 + i * 1.9)); g.globalAlpha = a; circle(g, x, y, 2 + rnd(i + 5) * 3.4, i % 4 ? '#b8a6ff' : '#7ff0ff'); g.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const q = (t * 0.42 + i * 0.37) % 1, x = 300 + rnd(i + Math.floor(t * 0.42 + i * 0.37) * 9) * 1500; g.globalAlpha = Math.sin(q * Math.PI) * 0.8; capsule(g, [[x - q * 220, 70 + i * 50 + q * 95], [x - q * 220 + 70, 70 + i * 50 + q * 95 - 30]], 3.4, '#cfe0ff'); g.globalAlpha = 1; }
    view(g, cam, 1.15); for (let i = 0; i < 70; i++) { const x = ((rnd(i) * 2300 - t * (60 + rnd(i + 3) * 40)) % 2300 + 2300) % 2300 - 190, y = 932 + rnd(i + 5) * 140; capsule(g, [[x, y], [x + 24 + rnd(i + 1) * 50, y]], 7, '#13c0b2'); }
  }
  view(g, cam, 1);
  const ground = 872, PX = 8, Q = walkState(WALK.quadro, t);
  if (!PROBE || PROBE === 'regua') [[0, '0 cm'], [25, '25 cm'], [55, '55 cm']].forEach(([cm, label], i) => {
    const k = seg(t, 10.85 + i * 0.22, 11.5 + i * 0.22); if (k <= 0) return; const y = ground - cm * PX;
    if (!PROBE) { g.globalAlpha = 0.28; capsule(g, [[210, y], [lerp(211, 1730, k), y]], 5, '#ffffff'); g.globalAlpha = 1; capsule(g, [[210, y], [lerp(211, 330, k), y]], 8, '#ffffff'); }
    g.font = '700 36px Poppins'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.globalAlpha = k; g.fillText(label, 210, y - 18 + (1 - k) * 14); g.globalAlpha = 1;
  });
  const s = (55 * PX) / 281;
  if (show('mae')) {
    const proud = seg(t, 11.15, 11.6) - seg(t, 12.1, 12.5);
    capy(g, Q.x, ground, s, { shadow: PROBE ? 'rgba(0,0,0,0)' : undefined, gait: Q, headLag: inertia(WALK.quadro, t) * 0.6 + spring(t, 10.62, 0.18, 12, 4.2), earLag: spring(t, 10.68, 0.5, 21, 4.6) + spring(t, 13.25, 0.55, 28, 5), jiggle: spring(t, 10.52, 12, 21, 5.5), headUp: proud * 0.75, sniff: spring(t, 13.25, 0.07, 26, 6), blink: Math.max(blinkAt(t, 2.2), seg(t, 12.7, 12.8) - seg(t, 12.86, 12.98)), look: 1, seed: 2 }, t);
  }
  const m = seg(t, 11.65, 12.45);
  if (m > 0 && show('rotulo')) {
    const x = 385, top = ground - 55 * PX * m;
    g.setLineDash([16, 14]); g.lineDashOffset = -t * 52; capsule(g, [[x, ground], [x, top]], 6, '#ffe55c'); g.setLineDash([]);
    path(g, `M ${x} ${top - 4} l -17 26 h 34 Z`, '#ffe55c');
  }
  if (show('rotulo')) {
    pill(g, 'de altura', 385, ground - 55 * PX - 82, 12.45, t, '#ff7a1a', 34);
    pill(g, 'Capivara', 1540, 138, 11.0, t, '#8b2cff', 52);
    pill(g, 'o maior roedor do mundo', 1540, 236, 11.85, t, '#ff2d7a', 42);
  }
  if (show('borboleta')) for (let i = 0; i < 5; i++) butterfly(g, 1500 + i * 90 + Math.sin(t * 1.3 + i) * 60, 590 + Math.sin(t * 1.9 + i * 2) * 85, 0.85, t, i, '#bff4ff');
}

/* ---------- transições ---------- */
function circleWipe(g, t, at, dur, from, to, center) {
  const k = ease((t - at) / dur);
  from(g, t); if (k <= 0) return; reset(g);
  const [cx, cy] = center(t), R = Math.hypot(W, H) * k;
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); to(g, t); g.restore(); reset(g);
  if (k < 1) { g.lineWidth = 26 * (1 - k) + 6; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); g.lineWidth = 60 * (1 - k); g.strokeStyle = 'rgba(255,230,120,0.5)'; g.beginPath(); g.arc(cx, cy, R + 40 * (1 - k), 0, TAU); g.stroke(); }
}
function trunkWipe(g, t, at, dur, from, to) {
  const k = clamp((t - at) / dur), x = lerp(W + 520, -620, smooth(k));
  from(g, t); reset(g);
  const edge = x + 160;
  g.save(); g.beginPath(); g.rect(edge, 0, Math.max(0, W + 700 - edge), H); g.clip(); to(g, t); g.restore(); reset(g);
  box(g, x - 40, -80, 400, H + 160, 90, '#120a46');
  capsule(g, [[x + 70, -60], [x + 70, H * 0.62]], 46, '#231768'); capsule(g, [[x + 150, H * 0.2], [x + 150, H + 60]], 30, '#231768'); capsule(g, [[x + 290, -60], [x + 290, H * 0.4]], 18, '#35238c');
  capsule(g, [[x - 20, 180], [x - 190, 260], [x - 210, 460]], 40, '#120a46'); capsule(g, [[x + 340, 640], [x + 520, 600], [x + 560, 420]], 34, '#120a46');
  for (const [bx, by, r] of [[x + 40, 60, 170], [x + 330, 20, 130], [x + 60, H - 10, 190], [x + 360, H + 20, 140]]) bush(g, bx, by, r, '#120a46', '#231768', 5, false);
}
/** o círculo nasce no olho da mãe, onde a câmera mergulhou */
const eyeOnScreen = (t) => { const c = camAt(DAY_CAM, t); return [W / 2 + (1228 - W / 2 - c.x) * c.z, H / 2 + (672 - H / 2 - c.y) * c.z]; };
const T_IRIS = 8.72, T_TRUNK = 14.3;

/** desenha só um grupo (fundo transparente) para o teste de sobreposição */
export function probe(g, t, name) {
  PROBE = name; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (t < T_IRIS) sceneDay(g, t); else if (t >= T_IRIS + 0.75 && t < T_TRUNK) sceneInfo(g, t); else if (t >= T_TRUNK + 1.1) sceneNight(g, t);
  PROBE = null; g.setTransform(1, 0, 0, 1, 0, 0);
}

export function renderAt(g, t) {
  g.save(); reset(g);
  if (t < T_IRIS) sceneDay(g, t);
  else if (t < T_IRIS + 0.75) circleWipe(g, t, T_IRIS, 0.75, sceneDay, sceneInfo, eyeOnScreen);
  else if (t < T_TRUNK) sceneInfo(g, t);
  else if (t < T_TRUNK + 1.1) trunkWipe(g, t, T_TRUNK, 1.1, sceneInfo, sceneNight);
  else sceneNight(g, t);
  g.restore(); reset(g);
  finish(g);
  const f = Math.max(1 - t / 0.45, seg(t, DURATION - 0.5, DURATION)); if (f > 0) { g.fillStyle = `rgba(12,4,48,${f})`; g.fillRect(0, 0, W, H); }
}
