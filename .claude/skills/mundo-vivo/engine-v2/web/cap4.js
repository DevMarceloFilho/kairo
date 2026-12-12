// Capítulo 4: o céu e o mar. Quetzalcoatlus em voo, comparação de envergadura, caça a pé; mosassauro e amonites.
import { W, H, clamp, lerp, smooth, ease, seg, back, rnd, TAU, circle, oval, path, capsule, inside, vgrad, glow, box, view, cloud } from './flat.js';
import { line, CAPS } from './timeline.js';
import { gaitPlan, easedPath } from './gait.js';
import { quetzalFly, quetzalWalk, blinkAt, tint, QUETZ, eye as eyeDraw } from './dinos.js';
import { valley, PAL } from './world.js';
import { flyer, body, show } from './check.js';
import { speciesCard, pill, inout } from './ui.js';
import { say, camAt, camCuts } from './cap12.js';

const C4 = CAPS.find((c) => c.cap === 4);
const DUSK = { ...PAL.day, sky: ['#3b1d8f', '#a02fa0', '#ff5a7a', '#ffa04a', '#ffe08a'], sun: '#fff0b0', sunGlow: '255,180,110', cloud: '#ff9ab0', cloudHi: '#ffd6a8',
  m1: '#c0509a', m2: '#94408a', haze: 'rgba(255,160,150,0.45)', pine1: '#5a3a8a', pine2: '#4a2f7a', hill: '#3f2a72', hillHi: '#56388a', tree1: '#3a4a8a', tree2: '#4a62a8', tree3: '#7a8ad8',
  water: ['#ffb0a0', '#e070a8', '#8a4ab8'], glint: '#fff0e0', sandF: '#ffbe6a', sandF2: '#f08a5a', bank: '#e0704a', bank2: '#b84a5a', bank3: '#7a2f5a', rim: '#ffb07a', b1: '#3a4a8a', b3: '#4a5a9a', b4: '#8a9ae0', fern: '#4a6aaa', fern2: '#7a9ae0', leaf: '#ffb04a' };
const qGait = (path, t0, t1, s) => gaitPlan({ path, t0, t1, legs: [0, 0.25, 0.5, 0.75], stride: (v) => s * clamp(160 + 0.8 * v / s, 170, 420), duty: () => 0.64, maxSwing: 0.4, settleGap: 0.16 });

/* ---------- 4.1–4.2: o bando no céu do entardecer ---------- */
function ceu() {
  const V = valley('dusk', DUSK), a = C4.ini, b = say('4.2', 'a envergadura') - 0.4;
  // herói: atravessa da esquerda para a direita, bate as asas e plana; a câmera acompanha
  const hx = (t) => -300 + (t - a) * 210, hy = (t) => 430 + Math.sin((t - a) * 0.5) * 50;
  const flock = [[0.12, 260, 120, 0.6, 2.1], [0.16, 330, 80, -1.4, 1.3], [0.2, 210, 150, 2.4, 3.3], [0.1, 380, 100, 0.2, 5.2], [0.14, 300, 135, -2, 0.7]];
  const SET = [
    [a, [[a, -40, 600, 1.3], [a + 3.6, 400, 600, 1.28]]],                                   // o pterossauro entra
    [a + 3.6, [[a + 3.6, hx(a + 3.6) + 160, hy(a + 3.6), 2.1], [a + 7.4, hx(a + 7.4) + 160, hy(a + 7.4), 2.15]]], // de perto, batendo asas
    [a + 7.4, [[a + 7.4, hx(a + 7.4) - 200, 520, 0.92], [a + 11, hx(a + 11) - 100, 520, 0.94]]],                 // o bando no céu do entardecer
    [a + 11, [[a + 11, hx(a + 11) + 60, 620, 1.3], [b, hx(b) + 60, 620, 1.25]]],
  ];
  return {
    id: 'ceu', a, b, tin: { kind: 'fade', dur: 1.0 }, cuts: SET.map((s) => s[0]),
    draw(g, t) {
      const cam = camCuts(SET, t);
      V.back(g, cam, t, {
        sunX: 900 + (t - a) * 140, sunY: 560,
        flock: (g) => flock.forEach(([s, y, v, ph, dl], i) => { const x = -400 + (t - a + dl) * v + i * 380; const fl = (t * (0.7 + i * 0.07) + ph) % 1; quetzalFly(g, x, y + Math.sin(t * 0.6 + i) * 20, { s, flap: fl, glide: Math.max(0, Math.sin(t * 0.4 + i)) > 0.6 ? 1 : 0, P: tint(QUETZ, DUSK.m2, 0.45), id: 'bando' + i }, t); }),
      });
      V.bank(g, cam, t, { bankY: 960, ferns: [[300, 990, 120, 1], [1400, 990, 130, 2], [2600, 990, 120, 3]], bushes: [[800, 975, 80, 4], [2100, 975, 90, 5]] });
      view(g, cam, 1);
      const glide = clamp((Math.sin((t - a) * 0.8) - 0.3) * 3), x = hx(t), y = hy(t);
      quetzalFly(g, x, y, { s: 0.62, flap: (t - a) * 0.85, glide, blink: blinkAt(t, 2), id: 'heroi', bank: Math.sin((t - a) * 0.5) * 0.06 }, t);
      // sombra do herói correndo no chão
      oval(g, x + 40, 985, 150, 12, 'rgba(60,20,70,0.22)');
      V.front(g, cam, t, { frame: 'top', leaves: 6 });
      speciesCard(g, t, line('4.2').a + 0.3, b, 'Quetzalcoatlus northropi', ['pterossauro: primo dos dinossauros', 'envergadura de 10 a 11 m'], 1180, 760, '#ff6a3d');
    },
  };
}

/* ---------- 4.2: envergadura vista de cima ---------- */
function topQuetz(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const flap = Math.sin(t * 2) * 0.04;
  for (const sd of [-1, 1]) { g.save(); g.scale(1, sd); g.rotate(flap); path(g, 'M 30 -10 C 70 -80 90 -170 70 -230 C 60 -330 40 -430 20 -505 C -20 -460 -70 -360 -110 -260 C -130 -180 -120 -80 -90 -20 Z', '#ff6a3d'); path(g, 'M 20 -505 C -20 -460 -70 -360 -110 -260 C -130 -180 -120 -80 -90 -20 L -60 -20 C -80 -120 -60 -260 20 -505 Z', '#d8452a'); capsule(g, [[30, -10], [76, -190], [20, -505]], 10, '#ffe8cc'); g.restore(); }
  oval(g, -20, 0, 70, 22, '#fff0dc'); capsule(g, [[40, 0], [180, 0]], 18, '#ffe8d0'); path(g, 'M 180 -14 L 420 0 L 180 14 Z', '#ffcf3a'); path(g, 'M 170 -6 L 120 -40 L 150 -4 Z', '#ff2f6d');
  g.restore();
}
function topPlane(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  path(g, 'M -60 -22 L 40 -24 L 40 24 L -60 22 Z', '#e8f4ff'); path(g, 'M -20 -540 L 40 -540 L 46 540 L -14 540 Z', '#cfe6ff'); capsule(g, [[10, -530], [16, 530]], 8, '#ffffff');
  path(g, 'M 40 -16 C 90 -16 120 -8 130 0 C 120 8 90 16 40 16 Z', '#e8f4ff'); path(g, 'M -250 -14 L -60 -10 L -60 10 L -250 14 Z', '#e8f4ff');
  path(g, 'M -250 -110 L -200 -110 L -200 110 L -250 110 Z', '#cfe6ff'); circle(g, 100, 0, 8, '#4a7ad0'); capsule(g, [[132, -40], [132, 40]], 6, '#5a6a8a');
  g.restore();
}
function envergadura() {
  const a = say('4.2', 'a envergadura') - 0.4, b = line('4.3').a - 0.6;
  return {
    id: 'envergadura', a, b, tin: { kind: 'slide', dur: 0.7 },
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#14044a', '#22137a', '#1638b8', '#0b7de0']); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 120; i++) { g.globalAlpha = 0.3; circle(g, rnd(i + 5) * W, rnd(i + 50) * H, 1 + rnd(i) * 2, '#b8a6ff'); } g.globalAlpha = 1;
      const u = back(clamp((t - a - 0.3) / 0.6)), v = back(clamp((t - a - 1.0) / 0.6));
      const S = 0.46; // mesma escala para os dois: 1 unidade = 1 cm
      if (u > 0) topQuetz(g, 560, 560, S * u, t);
      if (v > 0) topPlane(g, 1400, 560, S * v);
      const k = smooth(clamp((t - a - 1.6) / 0.8));
      if (k > 0) {
        g.globalAlpha = k; g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = '#ffd24a';
        for (const [x, half, lab] of [[560 + 60 * S, 500 * S, '≈ 10 m'], [1400 + 14 * S, 540 * S, '≈ 11 m']]) { g.beginPath(); g.moveTo(x + 120, 560 - half); g.lineTo(x + 120, 560 + half); g.stroke(); g.font = '700 44px Poppins'; g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(lab, x + 140, 560); }
        g.setLineDash([]); g.globalAlpha = 1;
      }
      pill(g, t, a + 0.5, b - 0.2, 'Quetzalcoatlus', 560, 140, '#ff6a3d', 40, true);
      pill(g, t, a + 1.2, b - 0.2, 'avião pequeno', 1400, 140, '#36a0f0', 40, true);
    },
  };
}

/* ---------- 4.3: a pé, como uma cegonha gigante ---------- */
function lizard(g, x, y, s, t, run, facing) {
  g.save(); g.translate(x, y); g.scale(s * facing, s);
  const w = run ? Math.sin(t * 30) : Math.sin(t * 2) * 0.2;
  capsule(g, [[-60, -6], [-110, -4 + w * 8], [-150, -10]], 7, '#2f9a54'); oval(g, 0, -10, 48, 12, '#3fc46a'); oval(g, 46, -12, 18, 10, '#3fc46a'); circle(g, 52, -15, 3, '#102010');
  for (const [lx, k] of [[-30, 0], [26, 1]]) { capsule(g, [[lx, -6], [lx - 8 + w * 10 * (k ? 1 : -1), 4]], 6, '#2f9a54'); capsule(g, [[lx + 4, -6], [lx + 12 - w * 10 * (k ? 1 : -1), 4]], 6, '#2f9a54'); }
  g.restore();
}
/** silhueta de girafa (cerca de 5 m), mesma escala do pterossauro */
function giraffe(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a;
  const c = '#ffffff';
  for (const [lx, d] of [[-80, 0], [-50, 6], [70, -4], [96, 4]]) capsule(g, [[lx, -200], [lx + d, -20], [lx + d + 4, 0]], 16, c);
  path(g, 'M -110 -200 C -110 -250 -40 -270 60 -262 C 120 -258 140 -230 130 -196 C 90 -170 -60 -170 -110 -200 Z', c);
  capsule(g, [[-110, -220], [-150, -150]], 6, c);
  path(g, 'M 70 -250 C 110 -330 150 -420 170 -470 L 200 -460 C 180 -400 150 -310 120 -232 Z', c);
  path(g, 'M 160 -470 C 170 -500 230 -500 250 -476 C 240 -456 200 -452 170 -458 Z', c);
  capsule(g, [[180, -488], [176, -512]], 7, c); capsule(g, [[196, -490], [194, -514]], 7, c); oval(g, 168, -484, 14, 6, c, -0.6);
  g.restore(); g.globalAlpha = 1;
}
function cegonha() {
  const V = valley('dusk2', { ...DUSK, sky: ['#ff7a5a', '#ffa04a', '#ffd07a', '#ffe8b0'] }), a = line('4.3').a - 0.6, b = line('4.4').a - 0.4, S = 0.62;
  const tWalk = a + 0.3, tPeck = say('4.3', 'catando') - 0.3, tGir = say('4.3', 'a altura') - 0.4;
  const walk = easedPath(tWalk, tPeck - 0.2, 520, 0.7, 1.0), G = qGait(walk, a - 0.5, b + 0.5, S);
  const liz = (t) => 1120 - Math.max(0, t - (tPeck - 0.6)) * 0;
  const SET = [
    [a, [[a, 640, 720, 1.4], [a + 3.4, 700, 725, 1.42]]],
    [a + 3.4, [[a + 3.4, 520, 700, 1.15], [tPeck - 0.7, 560, 700, 1.17]]],        // a comparação com a girafa
    [tPeck - 0.7, [[tPeck - 0.7, 1040, 930, 2.3], [tPeck + 2.4, 1040, 925, 2.4]]], // o bico e o lagarto de perto
    [tPeck + 2.4, [[tPeck + 2.4, 950, 640, 1.7], [b, 960, 640, 1.72]]],
  ];
  return {
    id: 'cegonha', a, b, tin: { kind: 'fade', dur: 0.6 }, cuts: SET.map((s) => s[0]),
    draw(g, t) {
      const cam = camCuts(SET, t), st = G.at(t);
      V.back(g, cam, t, { sunX: 1400, sunY: 520 });
      V.bank(g, cam, t, { bankY: 930, ferns: [[200, 975, 120, 1], [1700, 975, 130, 2]], bushes: [[-40, 965, 90, 3], [1900, 960, 100, 4]] });
      view(g, cam, 1);
      // girafa fantasma para comparar a altura
      const ga = inout(t, tGir, b - 0.2, 0.5, 0.3) * 0.5; if (ga > 0 && show('rotulo')) giraffe(g, 180, 1000, S, ga);
      const pk = t > tPeck ? Math.sin(clamp((t - tPeck) / 0.5) * Math.PI) : 0, lift = t > tPeck + 0.5 ? clamp((t - tPeck - 0.5) / 0.4) : 0;
      const tall = seg(t, tGir - 0.4, tGir + 0.6) - seg(t, tPeck - 0.8, tPeck - 0.4);
      quetzalWalk(g, 500 + st.d, 1000, { s: S, st, neck: lerp(-0.2, -1, tall) + pk * 1.2 - lift * 0.4, beakOpen: pk * 0.8, blink: blinkAt(t, 3), id: 'quetz', lane: 1000 }, t);
      // lagartinho: corre, mas é pego (some no bico)
      const caught = t > tPeck + 0.25; if (!caught) { const lx = liz(t); lizard(g, lx, 1004, 0.55, t, t > tPeck - 0.8, -1); body('lagarto', lx - 80, lx + 40, 1030, lx, -1); }
      V.front(g, cam, t, { frame: 'bottom', leaves: 6 });
      pill(g, t, tGir + 0.3, tPeck - 0.6, 'da altura de uma girafa', 420, 180, '#ff6a3d', 40);
    },
  };
}

/* ---------- 4.4: no mar, mosassauro e amonites ---------- */
export function mosasaur(g, x, y, s, t, facing, id) {
  g.save(); g.translate(x, y); g.scale(facing * s, s);
  const w = (i) => Math.sin(t * 3 - i * 0.7) * (4 + i * 6);
  const spine = [[-520, w(5)], [-380, w(4)], [-220, w(3)], [-60, w(2) * 0.5], [100, 0], [240, -4], [330, -6]];
  const ws = [14, 46, 76, 100, 96, 70, 50];
  // nadadeira de cauda (lua crescente) e nadadeiras
  const tip = spine[0]; path(g, `M ${tip[0] + 30} ${tip[1]} C ${tip[0] - 20} ${tip[1] - 40} ${tip[0] - 60} ${tip[1] - 120} ${tip[0] - 40} ${tip[1] - 150} C ${tip[0]} ${tip[1] - 90} ${tip[0] + 20} ${tip[1] - 40} ${tip[0] + 60} ${tip[1] - 10} Z`, '#2a2a7a');
  path(g, `M ${tip[0] + 30} ${tip[1]} C ${tip[0] - 10} ${tip[1] + 20} ${tip[0] - 40} ${tip[1] + 50} ${tip[0] - 60} ${tip[1] + 60} C ${tip[0] - 10} ${tip[1] + 50} ${tip[0] + 30} ${tip[1] + 30} ${tip[0] + 60} ${tip[1] + 10} Z`, '#2a2a7a');
  for (const [px, k] of [[150, 0], [-140, 1.2]]) { g.save(); g.translate(px, 40); g.rotate(0.5 + Math.sin(t * 3 + k) * 0.35); path(g, 'M 0 0 C 30 30 40 90 10 120 C -10 90 -16 40 0 0 Z', '#3a3a9a'); g.restore(); }
  const pts = [], R = [], L = [];
  for (let i = 0; i < spine.length; i++) { pts.push(spine[i]); }
  const P2 = new Path2D(); const top = spine.map((p, i) => [p[0], p[1] - ws[i]]), bot = spine.map((p, i) => [p[0], p[1] + ws[i]]).reverse();
  P2.moveTo(...top[0]); top.slice(1).forEach((p) => P2.lineTo(...p)); bot.forEach((p) => P2.lineTo(...p)); P2.closePath();
  g.fillStyle = '#3d3aa8'; g.fill(P2);
  inside(g, P2, () => { g.fillStyle = '#ffb06a'; g.beginPath(); g.moveTo(-600, 20); spine.forEach((p, i) => g.lineTo(p[0], p[1] + ws[i] * 0.3)); g.lineTo(600, 200); g.lineTo(-600, 200); g.fill(); for (let i = 0; i < 9; i++) circle(g, -380 + i * 80, spine[Math.min(6, Math.floor(i * 0.8))][1] - 30, 8, '#2a2a7a'); });
  // cabeça comprida com dentes
  g.save(); g.translate(330, -6); const jaw = 0.1 + 0.1 * Math.sin(t * 1.5);
  path(g, 'M -20 -34 C 60 -44 170 -30 230 -6 C 200 4 120 6 -10 10 Z', '#3d3aa8');
  g.save(); g.rotate(jaw); path(g, 'M -10 10 C 80 12 170 8 220 4 C 190 24 110 34 -10 30 Z', '#ffb06a'); for (let i = 0; i < 7; i++) path(g, `M ${40 + i * 24} 8 l 6 -10 l 6 10 Z`, '#fff4dc'); g.restore();
  circle(g, 40, -16, 10, '#1a0a3a'); circle(g, 42, -18, 5, '#ffd23f'); circle(g, 40, -20, 2, '#ffffff');
  g.restore();
  g.restore();
  flyer(id, x, y, facing);
}
export function ammonite(g, x, y, s, t, seed) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 0.7 + seed) * 0.08);
  for (let i = 0; i < 8; i++) { const a = 0.6 + (i - 3.5) * 0.12; capsule(g, [[30, 10], [70 + Math.cos(a) * 30, 10 + Math.sin(t * 3 + i + seed) * 10 + (i - 3.5) * 8]], 6, '#ff8a6a'); }
  circle(g, 0, 0, 60, '#ffd08a');
  for (let k = 0; k < 4; k++) { const r = 54 - k * 13; g.lineWidth = 5; g.strokeStyle = '#e08a4a'; g.beginPath(); g.arc(-6 + k * 2, 0, r, 0, TAU); g.stroke(); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; capsule(g, [[Math.cos(a) * 20, Math.sin(a) * 20], [Math.cos(a) * 56, Math.sin(a) * 56]], 4, '#c86a3a'); }
  g.restore();
}
function mar() {
  const a = line('4.4').a - 0.4, b = C4.fim, tEnd = say('4.4', 'Todos eles');
  const mx = (t) => -200 + (t - a) * 170;
  return {
    id: 'mar', a, b, tin: { kind: 'fade', dur: 0.8 }, views: [[a, 960, 540, 1], [a + 3.8, 640, 600, 1.6], [a + 7.6, 1320, 460, 1.7], [tEnd - 0.2, 960, 560, 1.05]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      const cam = { x: (t - a) * 30, y: 0, z: 1.05 };
      g.fillStyle = vgrad(g, 0, H, ['#38d0f0', '#1488d8', '#1250a8', '#0a2a6a']); g.fillRect(0, 0, W, H);
      view(g, cam, 0.3); for (let i = 0; i < 6; i++) { g.globalAlpha = 0.12; path(g, `M ${200 + i * 360 + Math.sin(t * 0.3 + i) * 40} -100 L ${320 + i * 360} -100 L ${520 + i * 360 + Math.sin(t * 0.3 + i) * 60} 1200 L ${300 + i * 360} 1200 Z`, '#e0ffff'); } g.globalAlpha = 1;
      view(g, cam, 0.5); path(g, 'M -800 900 C -200 860 400 920 1000 880 C 1600 850 2200 900 2800 870 L 2800 1400 L -800 1400 Z', '#0e3a7a');
      for (let i = 0; i < 18; i++) { const x = -600 + i * 190, h = 120 + rnd(i) * 140; capsule(g, [[x, 920], [x + Math.sin(t + i) * 20, 920 - h * 0.5], [x + Math.sin(t * 1.2 + i) * 30, 920 - h]], 10, i % 2 ? '#1a7a8a' : '#2a9a7a'); }
      view(g, cam, 0.7); for (let i = 0; i < 5; i++) ammonite(g, 300 + i * 420 + Math.sin(t * 0.5 + i) * 30, 300 + rnd(i + 3) * 400 + Math.sin(t * 0.8 + i) * 20, 0.6 + rnd(i) * 0.4, t, i);
      view(g, cam, 1); for (let i = 0; i < 26; i++) { const x = ((rnd(i) * 2600 + t * 60) % 2600) - 300, y = 200 + rnd(i + 9) * 700; g.save(); g.translate(x, y); path(g, 'M 0 0 C -10 -8 -30 -8 -40 0 C -30 8 -10 8 0 0 Z M -36 0 L -50 -10 L -50 10 Z', '#9fe8ff'); g.restore(); flyer('peixe' + i + '_' + Math.floor((rnd(i) * 2600 + t * 60) / 2600), x, y, 1); }
      mosasaur(g, mx(t), 600 + Math.sin(t * 0.6) * 30, 0.95, t, 1, 'mosassauro');
      view(g, cam, 1.2); for (let i = 0; i < 30; i++) { const y = ((rnd(i) * 1300 - t * (40 + rnd(i + 1) * 60)) % 1300 + 1300) % 1300 - 100; g.globalAlpha = 0.5; circle(g, rnd(i + 7) * 2400 - 200, y, 3 + rnd(i + 2) * 6, '#dffaff'); } g.globalAlpha = 1;
      // no fim, a cor vai embora
      const fade = smooth(clamp((t - tEnd) / 3)); if (fade > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'saturation'; g.globalAlpha = fade; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade * 0.5; g.fillStyle = '#05051a'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      speciesCard(g, t, a + 0.8, tEnd - 0.3, 'Mosassauros e amonites', ['répteis marinhos gigantes', 'amonites: parentes das lulas'], 96, 150, '#36c6f0');
    },
  };
}

export function shots() { return [ceu(), envergadura(), cegonha(), mar()]; }
