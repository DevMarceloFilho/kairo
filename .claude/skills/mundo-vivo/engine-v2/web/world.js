// Cenário de Hell Creek: rio largo, mata densa de coníferas, palmeiras e árvores com flor, samambaias e cavalinhas.
// O mesmo desenho troca de paleta (amanhecer, dia, impacto, inverno). Coordenadas de mundo na profundidade 1.
import { W, H, clamp, lerp, rnd, TAU, circle, oval, path, capsule, inside, vgrad, glow, palm, fern, cloud, view, bush, leaf, rock } from './flat.js';
import { mixc } from './dinos.js';

export const PAL = {
  day: {
    sky: ['#06b8f2', '#2fdbe6', '#8ff0cf', '#d8f9c2'], sun: '#fffde0', sunGlow: '255,250,190', cloud: '#d9fbef', cloudHi: '#ffffff',
    m1: '#35c6c9', m2: '#139fb0', haze: 'rgba(150,250,215,0.5)', pine1: '#0f8697', pine2: '#0a6a7e', hill: '#0b566b', hillHi: '#12707a',
    tree1: '#0e7a5a', tree2: '#18a060', tree3: '#5fcf4a', trunk: '#5a2e4a', flower: '#ff5fa8', flower2: '#fff27a',
    rockB: '#5a3fc4', rockS: '#3d2796', rockH: '#7c63e8', water: ['#2fdcee', '#10bfe8', '#0b92d6'], glint: '#c8fbff', foam: '#ffffff', refl: 'rgba(10,90,110,0.35)',
    sandF: '#ffd24a', sandF2: '#f6a31f', bank: '#e8742a', bank2: '#c4492f', bank3: '#8f2c48', rim: '#ffb13c',
    b1: '#12704f', b2: '#2f9d52', b3: '#1a8a4e', b4: '#62bd4a', fern: '#1f9a54', fern2: '#58c24a', fg1: '#161c52', fg2: '#222a6c', fg3: '#0f5148',
    leaf: '#ffcf3a', pollen: '#ffffff', rays: '#fffbd0',
  },
  dawn: {
    sky: ['#2a0f7a', '#7a1fa8', '#ff3f86', '#ff9c42', '#ffe08a'], sun: '#fff4c0', sunGlow: '255,170,110', cloud: '#ff7fa6', cloudHi: '#ffc39a',
    m1: '#b04aa8', m2: '#8a3a9c', haze: 'rgba(255,150,170,0.45)', pine1: '#5a2a8a', pine2: '#45207a', hill: '#3a1a6a', hillHi: '#4d2582',
    tree1: '#2a3f8a', tree2: '#3a5aa0', tree3: '#6a7ad0', trunk: '#2a1450', flower: '#ff7ab8', flower2: '#ffe07a',
    rockB: '#6a2f9a', rockS: '#4a1f7a', rockH: '#a05ad0', water: ['#ffa0c0', '#d060c0', '#7a3fb8'], glint: '#ffe6f0', foam: '#ffe0f0', refl: 'rgba(60,20,90,0.35)',
    sandF: '#ffb070', sandF2: '#f07a5a', bank: '#d0506a', bank2: '#9a3a6a', bank3: '#62245a', rim: '#ff9a7a',
    b1: '#2a3a7a', b2: '#3f5a9a', b3: '#334a8a', b4: '#6a7fc8', fern: '#3a5a9a', fern2: '#6a86d0', fg1: '#1a0a40', fg2: '#26104f', fg3: '#1a0e44',
    leaf: '#ffb04a', pollen: '#ffe6c0', rays: '#ffd0a0',
  },
};
/** mistura toda a paleta com uma cor (céu em chamas, inverno) */
export const shiftPal = (P, color, k) => Object.fromEntries(Object.entries(P).map(([n, v]) => [n, Array.isArray(v) ? v.map((c) => (c[0] === '#' ? mixc(c, color, k) : c)) : typeof v === 'string' && v[0] === '#' ? mixc(v, color, k) : v]));

/* ---------- plantas ---------- */
export function conifer(g, x, y, h, c1, c2, t = 0, seed = 0, trunk = null) {
  const sw = Math.sin(t * 0.9 + seed) * 0.01 * h;
  if (trunk) capsule(g, [[x, y], [x, y - h * 0.3]], h * 0.06, trunk);
  for (let i = 0; i < 5; i++) {
    const k = i / 5, yy = y - h * (0.16 + k * 0.84), w = h * (0.27 - k * 0.19), dx = sw * k;
    const p = path(g, `M ${x + dx - w} ${yy + h * 0.13} C ${x + dx - w * 0.6} ${yy - h * 0.02} ${x + dx - w * 0.2} ${yy - h * 0.14} ${x + dx} ${yy - h * 0.16} C ${x + dx + w * 0.2} ${yy - h * 0.14} ${x + dx + w * 0.6} ${yy - h * 0.02} ${x + dx + w} ${yy + h * 0.13} Q ${x + dx} ${yy + h * 0.06} ${x + dx - w} ${yy + h * 0.13} Z`, c1);
    inside(g, p, () => path(g, `M ${x + dx} ${yy - h * 0.2} L ${x + dx + w * 1.2} ${yy + h * 0.2} L ${x + dx + w * 0.15} ${yy + h * 0.2} Z`, c2));
  }
}
export function broadleaf(g, x, y, h, c1, c2, c3, trunk, flower, seed = 0, t = 0) {
  const sw = Math.sin(t * 0.8 + seed) * h * 0.01;
  capsule(g, [[x, y], [x + sw, y - h * 0.5]], h * 0.06, trunk); capsule(g, [[x, y - h * 0.38], [x - h * 0.14, y - h * 0.58]], h * 0.03, trunk);
  bush(g, x + sw, y - h * 0.62, h * 0.24, c1, c2, seed, false);
  for (let i = 0; i < 6; i++) circle(g, x + sw + (rnd(seed + i + 9) - 0.5) * h * 0.5, y - h * (0.55 + rnd(seed + i) * 0.3), h * 0.022, i % 2 ? flower : c3);
}
export function horsetail(g, x, y, h, c, c2, t, seed) {
  const sw = Math.sin(t * 1.6 + seed) * h * 0.06;
  capsule(g, [[x, y], [x + sw * 0.5, y - h * 0.5], [x + sw, y - h]], h * 0.07, c);
  for (let i = 1; i < 7; i++) { const k = i / 7, px = x + sw * k * k, py = y - h * k; capsule(g, [[px - h * 0.09, py + h * 0.035], [px + h * 0.09, py + h * 0.035]], h * 0.03, c2); }
}
/** moita de samambaia: várias frondes em leque, balançando */
export function fernClump(g, x, y, s, c1, c2, t, seed) {
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.36 + Math.sin(t * 1.4 + seed + i) * 0.05; fern(g, x, y, s * (0.75 + rnd(seed + i) * 0.45), a, i % 2 ? c1 : c2, t, seed + i); }
}
export function log(g, x, y, len, r, P) {
  capsule(g, [[x, y - r], [x + len, y - r * 0.9]], r * 2, P.trunk);
  capsule(g, [[x + 10, y - r * 1.55], [x + len - 10, y - r * 1.45]], r * 0.3, mixc(P.trunk, '#ffffff', 0.25));
  oval(g, x + len, y - r * 0.9, r * 0.55, r, mixc(P.trunk, '#000000', 0.25)); oval(g, x + len, y - r * 0.9, r * 0.32, r * 0.62, mixc(P.trunk, '#ffd0a0', 0.5));
  bush(g, x + len * 0.3, y - r * 1.7, r * 0.5, P.b4, P.fern2, 9, true);
}
function ridge(g, y, amp, period, color, seed, x0, x1) {
  let d = `M ${x0} ${H + 400} L ${x0} ${y}`;
  for (let x = x0; x <= x1; x += 30) d += ` L ${x} ${y - amp * Math.pow(Math.abs(Math.sin((x + seed * 97) / period * Math.PI)), 0.75) - amp * 0.2 * Math.sin((x + seed * 31) / period * 4.1)}`;
  path(g, d + ` L ${x1} ${H + 400} Z`, color);
}
function pines(g, y, c, seed, step, h, x0, x1) {
  for (let x = x0, i = 0; x < x1; x += step * (0.6 + rnd(seed + i) * 0.5), i++) { const hh = h * (0.7 + rnd(seed + i + 3) * 0.6); path(g, `M ${x - hh * 0.32} ${y} Q ${x} ${y - hh * 1.2} ${x + hh * 0.32} ${y} Z`, c); }
  g.fillStyle = c; g.fillRect(x0, y - 2, x1 - x0, 400);
}

/* ---------- camadas em cache ---------- */
const cache = new Map();
function big(key, x0, y0, w, h, ss, draw) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = Math.round(w * ss); c.height = Math.round(h * ss);
  const g = c.getContext('2d'); g.scale(ss, ss); g.translate(-x0, -y0); draw(g);
  const L = { c, x0, y0, w, h }; cache.set(key, L); return L;
}
const blitL = (g, L) => g.drawImage(L.c, L.x0, L.y0, L.w, L.h);
export function dropCache(prefix) { for (const k of [...cache.keys()]) if (k.startsWith(prefix)) cache.delete(k); }

/** vale do rio. back(): céu até o rio; bank(): margem de cá; front(): moldura e partículas */
export function valley(name, P) {
  const X0 = -1800, X1 = 4800;
  const sky = () => big(name + ':sky', X0, -700, X1 - X0, 1500, 0.4, (g) => { g.fillStyle = vgrad(g, -700, 760, P.sky); g.fillRect(X0, -700, X1 - X0, 1500); });
  const far = () => big(name + ':far', X0, 150, X1 - X0, 900, 0.8, (g) => {
    ridge(g, 600, 230, 520, P.m1, 11, X0, X1); ridge(g, 640, 150, 380, P.m2, 31, X0, X1);
    g.fillStyle = vgrad(g, 470, 680, ['rgba(0,0,0,0)', P.haze]); g.fillRect(X0, 470, X1 - X0, 210);
    pines(g, 668, P.pine1, 3, 70, 70, X0, X1); pines(g, 690, P.pine2, 57, 56, 58, X0, X1);
  });
  const mid = () => big(name + ':mid', X0, 260, X1 - X0, 640, 1.1, (g) => {
    // mata da outra margem: coníferas atrás, moitas e árvores com flor na frente
    for (let i = 0; i < 40; i++) { const x = X0 + 60 + i * 142 + rnd(i) * 70, h = 230 + rnd(i + 5) * 190; conifer(g, x, 748 - rnd(i + 2) * 20, h, P.tree1, P.hill, 0, i); }
    for (let i = 0; i < 46; i++) bush(g, X0 + i * 125 + rnd(i + 9) * 60, 730 - rnd(i + 2) * 40, 50 + rnd(i + 4) * 38, P.hill, P.hillHi, i * 7);
    for (let i = 0; i < 18; i++) { const x = X0 + 200 + i * 310 + rnd(i + 30) * 120; broadleaf(g, x, 756, 200 + rnd(i + 8) * 80, P.tree2, P.tree3, P.flower2, P.trunk, P.flower, i * 3); }
    for (let i = 0; i < 60; i++) bush(g, X0 + i * 96 + rnd(i + 19) * 40, 748 - rnd(i + 3) * 14, 26 + rnd(i + 6) * 22, P.b3, P.b4, i * 5);
    // praia da outra margem, com duas faixas e pedrinhas
    path(g, `M ${X0} 752 C 0 742 900 766 1800 750 C 2600 738 3200 758 ${X1} 750 L ${X1} 800 L ${X0} 800 Z`, P.sandF2);
    path(g, `M ${X0} 762 C 200 752 1000 774 1900 760 C 2700 748 3300 766 ${X1} 760 L ${X1} 800 L ${X0} 800 Z`, P.sandF);
    for (let i = 0; i < 90; i++) oval(g, X0 + rnd(i + 70) * (X1 - X0), 768 + rnd(i + 90) * 16, 6 + rnd(i) * 14, 3, P.sandF2);
    for (const x of [-1300, -420, 640, 1580, 2560, 3300]) rock(g, x, 770, 120 + rnd(x) * 60, 70 + rnd(x + 1) * 40, P.rockB, P.rockS, P.rockH);
  });
  const river = () => big(name + ':river', X0, 770, X1 - X0, 280, 1.0, (g) => {
    g.fillStyle = vgrad(g, 772, 1040, P.water); g.fillRect(X0, 772, X1 - X0, 280);
    // reflexo da mata: faixa escura com a borda de baixo ondulada
    { let d = `M ${X0} 772`; for (let x = X0; x <= X1; x += 40) d += ` L ${x} ${800 + Math.abs(Math.sin(x * 0.011)) * 34 + Math.sin(x * 0.037) * 8}`; path(g, d + ` L ${X1} 772 Z`, P.refl); }
    g.globalAlpha = 0.5; for (let i = 0; i < 70; i++) { const x = X0 + rnd(i + 11) * (X1 - X0), y = 800 + rnd(i + 12) * 40; capsule(g, [[x, y], [x + 30 + rnd(i) * 70, y]], 5, P.glint); } g.globalAlpha = 1;
    // ilhotas com moita e samambaia
    for (const [x, y, w] of [[-900, 880, 170], [1120, 900, 130], [2700, 870, 190]]) { oval(g, x, y + 12, w * 1.15, 22, 'rgba(255,255,255,0.25)'); oval(g, x, y, w, 26, P.sandF2); oval(g, x - w * 0.1, y - 6, w * 0.78, 18, P.sandF); bush(g, x + w * 0.25, y - 16, w * 0.22, P.b1, P.b4, x); }
  });
  return {
    P, X0, X1,
    back(g, cam, t, o = {}) {
      view(g, cam, 0.04); blitL(g, sky());
      const sx = o.sunX ?? 1300, sy = o.sunY ?? 250;
      glow(g, sx, sy, 560, P.sunGlow, 0.7, false); circle(g, sx, sy, 150, 'rgba(255,255,225,0.3)'); circle(g, sx, sy, 94, P.sun);
      view(g, cam, 0.1);
      [[-500, 150, 1.3, 7], [260, 260, 0.8, 11], [900, 110, 1.1, 9], [1600, 220, 1.4, 6], [2300, 150, 0.9, 10], [3000, 240, 1.2, 8]].forEach(([x, y, s, v], i) => cloud(g, x + t * v, y + Math.sin(t * 0.4 + i) * 5, s, P.cloud, P.cloudHi));
      if (o.flock) { view(g, cam, 0.18); o.flock(g); }
      view(g, cam, 0.28); blitL(g, far());
      view(g, cam, 0.6); blitL(g, mid());
      // palmeiras da outra margem, balançando
      for (const [x, s] of [[-1500, 0.8], [-980, 0.7], [-250, 0.85], [420, 0.72], [1000, 0.9], [1750, 0.75], [2350, 0.85], [3000, 0.78]]) palm(g, x, 772, s, t, Math.round(x), { trunk: P.trunk, f1: P.tree2, f2: P.tree3, h1: P.tree3, h2: P.tree1, nut: P.leaf, nut2: P.sandF2 });
      if (o.farBank) o.farBank(g);
      view(g, cam, 0.8); blitL(g, river());
      for (let i = 0; i < 46; i++) { const x = X0 + ((rnd(i) * (X1 - X0) + t * (16 + rnd(i + 2) * 26)) % (X1 - X0)), y = 790 + rnd(i + 9) * 230, a = 0.3 + 0.4 * Math.sin(t * 2 + i); g.globalAlpha = a; capsule(g, [[x, y], [x + 24 + rnd(i) * 50, y]], 3 + (y - 790) / 45, P.glint); } g.globalAlpha = 1;
      g.globalAlpha = 0.7; for (let i = 0; i < 30; i++) { const x = X0 + i * 190 + Math.sin(t * 0.8 + i) * 12; capsule(g, [[x, 778 + Math.sin(t * 1.3 + i) * 2], [x + 90, 779]], 4, P.foam); } g.globalAlpha = 1;
      if (o.river) o.river(g);
    },
    bank(g, cam, t, o = {}) {
      view(g, cam, 1);
      const y0 = o.bankY ?? 930;
      path(g, `M ${X0} ${y0 + 6} C 0 ${y0 - 30} 700 ${y0 + 6} 1300 ${y0 - 16} C 2000 ${y0 - 34} 2800 ${y0 + 4} ${X1} ${y0 - 10} L ${X1} ${H + 700} L ${X0} ${H + 700} Z`, P.bank);
      capsule(g, [[X0, y0 + 8], [0, y0 - 26], [700, y0 + 8], [1300, y0 - 14], [2000, y0 - 32], [2800, y0 + 6], [X1, y0 - 8]], 8, P.rim);
      path(g, `M ${X0} ${y0 + 80} C 0 ${y0 + 50} 800 ${y0 + 90} 1500 ${y0 + 62} C 2200 ${y0 + 44} 2900 ${y0 + 84} ${X1} ${y0 + 70} L ${X1} ${H + 700} L ${X0} ${H + 700} Z`, P.bank2);
      path(g, `M ${X0} ${y0 + 190} C 200 ${y0 + 170} 900 ${y0 + 210} 1600 ${y0 + 186} C 2300 ${y0 + 166} 3000 ${y0 + 200} ${X1} ${y0 + 190} L ${X1} ${H + 700} L ${X0} ${H + 700} Z`, P.bank3);
      for (let i = 0; i < 160; i++) { const x = X0 + rnd(i + 40) * (X1 - X0), y = y0 + 30 + rnd(i + 80) * 300; oval(g, x, y, 6 + rnd(i) * 20, 3 + rnd(i + 1) * 6, rnd(i + 2) > 0.5 ? P.bank2 : P.bank3); }
      for (const [x, y, r, s] of o.bushes || []) bush(g, x, y, r, P.b1, P.b4, s);
      for (const [x, h, s] of o.horsetails || []) horsetail(g, x, y0 + 20, h, P.fern, P.b4, t, s);
      for (const [x, y, sc, s] of o.ferns || []) fernClump(g, x, y, sc, P.fern, P.fern2, t, s);
      for (const [x, y, w, h] of o.rocks || []) rock(g, x, y, w, h, P.rockB, P.rockS, P.rockH);
    },
    front(g, cam, t, o = {}) {
      if (o.frame) { // folhas e moitas presas aos cantos da tela, com leve deriva
        const dx = clamp(-cam.x * 0.08, -70, 70), dy = clamp(-cam.y * 0.05, -30, 30), f = o.frame;
        g.setTransform(1, 0, 0, 1, dx, dy);
        if (f.includes('top')) for (const [x, y, l, a, s] of [[-70, -30, 360, 0.55, 1], [10, -70, 300, 1.05, 2], [W + 70, -40, 380, 2.62, 3], [W - 20, -80, 300, 2.08, 4]]) leaf(g, x, y, l, a + Math.sin(t * 1.1 + s) * 0.05, P.fg1, P.fg2, 0.27);
        if (f.includes('bottom')) { for (const [x, y, r, s] of [[-80, H + 40, 150, 1], [W + 90, H + 30, 160, 2]]) bush(g, x, y, r, P.fg1, P.fg2, s, false); for (const [x, y, sc, s] of [[150, H + 40, 170, 7], [W - 160, H + 50, 180, 8]]) fernClump(g, x, y, sc, P.fg1, P.fg2, t, s); }
      }
      view(g, cam, 1.3);
      for (const [x, y, r, s] of o.frontBushes || []) bush(g, x, y, r, P.fg1, P.fg2, s, false);
      for (const [x, y, l, a, s] of o.frontLeaves || []) leaf(g, x, y, l, a + Math.sin(t * 1.1 + s) * 0.05, P.fg1, P.fg2, 0.27);
      for (const [x, y, sc, s] of o.frontFerns || []) fernClump(g, x, y, sc, P.fg1, P.fg2, t, s);
      // folhas caindo, girando
      view(g, cam, 1.1);
      for (let i = 0; i < (o.leaves ?? 12); i++) {
        const per = 7 + rnd(i) * 5, k = ((t / per + rnd(i + 3)) % 1), x = X0 + 1400 + rnd(i + 7) * 3400 + Math.sin(t * 1.3 + i) * 50 + k * 160, y = -80 + k * 1250;
        g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.scale(1, Math.sin(t * 3 + i)); path(g, 'M -10 0 Q 0 -7 10 0 Q 0 7 -10 0 Z', i % 3 ? P.leaf : P.fern2); g.restore();
      }
      view(g, cam, 0.9);
      for (let i = 0; i < 46; i++) { const x = X0 + 1400 + rnd(i + 50) * 3600 + Math.sin(t * 0.7 + i) * 40, y = 200 + rnd(i + 60) * 700 + Math.cos(t * 0.5 + i) * 30; g.globalAlpha = 0.25 + 0.4 * Math.max(0, Math.sin(t * 1.7 + i)); circle(g, x, y, 2 + rnd(i) * 2.5, P.pollen); } g.globalAlpha = 1;
    },
  };
}
