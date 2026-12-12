// Teste de atuação v2: batida na porta, susto, virada de cabeça, caminhada com pé plantado, mão na corrente.
import { W, H, INK, clamp, lerp, smooth, seg, rnd, noise, shape, ellipse, rect, stroke, glow, candle, lighting, rain, finish } from './draw.js';
import { girl } from './chars.js';
import { cam, reset, fillAll, camX, camY, wall, door, chain, table, rainWindow, bubble } from './kit.js';
import { girl2, track, speak, toBody } from './rig.js';
import { gaitPlan, easedPath } from './gait.js';

export const DURATION = 15;
const S = 0.74, GROUND = 880, CHAIN = [1196, 556], K1 = 2.0, K2 = 10.4;
const X0 = 700, X1 = 1010;
const walk = easedPath(4.1, 7.6, X1 - X0, 0.5, 0.7), back1 = easedPath(K2 + 0.25, K2 + 0.85, 70, 0.15, 0.3);
const G = gaitPlan({ path: walk, t0: 3.9, t1: 8.2, legs: [0, 0.5], stride: (v) => S * clamp(46 + v * 0.18, 46, 80), duty: () => 0.55, maxSwing: 0.3, minSwing: 0.16, settleGap: 0.2, startRest: true });
const xAt = (t) => X0 + walk(t) - back1(t);
const hand = toBody(X1, GROUND, S, CHAIN[0] + 10, CHAIN[1] + 6);
const POSE = [
  [0, { hl: [-104, 236], hr: [104, 236], turn: -0.35, look: [-1, 0.3], brow: 0, mouth: 'flat', tilt: -0.03, crouch: 0, sink: 0, lean: 0 }],
  // TOC TOC: antecipa encolhendo, as mãos sobem ao peito
  [K1 + 0.08, { hl: [-104, 236], hr: [104, 236], crouch: 0, sink: 0, brow: 0, mouth: 'flat' }],
  [K1 + 0.28, { hl: [-30, 150], hr: [36, 160], crouch: 0.28, sink: 1, brow: -0.9, browUp: 1, mouth: 'o', look: [-1, 0] }, 'back'],
  // vira a cabeça para a porta, depois o corpo
  [K1 + 0.6, { turn: -0.35, tilt: -0.03, look: [-1, 0] }],
  [K1 + 1.2, { turn: 0.75, tilt: 0.05, look: [1, 0] }, 'out'],
  [3.6, { crouch: 0.28, sink: 1, mouth: 'o' }],
  [4.1, { crouch: 0.06, sink: 0.3, mouth: 'wavy', hl: [-30, 150], hr: [36, 160] }],
  [4.6, { hl: [-90, 220], hr: [90, 226] }],
  // chega e estica a mão para a corrente
  [8.0, { hr: [90, 226], turn: 0.75, lean: 0 }],
  [8.9, { hr: hand, turn: 0.55, lean: 0.05, look: [1, -0.2] }, 'out'],
  [K2, { hr: hand, crouch: 0.06, sink: 0.3, brow: -0.6, mouth: 'wavy' }],
  // segunda batida: puxa a mão, recua um passo
  [K2 + 0.22, { hr: [40, 150], crouch: 0.3, sink: 1, brow: -1, browUp: 1, mouth: 'o', lean: -0.08 }, 'back'],
  [K2 + 1.4, { hr: [44, 156], crouch: 0.12, sink: 0.6, lean: 0, mouth: 'flat' }],
  [12.3, { hl: [-30, 150], tilt: 0.05, turn: 0.75 }],
  [12.9, { tilt: -0.04, turn: 0.4 }],
];
function scene(g, t) {
  fillAll(g, '#05060d');
  const sh = (k) => Math.max(0, 1 - Math.abs(t - k) / 0.5);
  const sets = t < 4 ? [1.15, 900, 560] : t < 8.1 ? [lerp(1.0, 1.05, (t - 4) / 4), 960, 560] : t < K2 ? [1.75, 1140, 520] : [1.25, 1050, 560];
  cam(g, sets[0], sets[1] + noise(t * 13, 1) * 3 * (sh(K1) + sh(K2)), sets[2]);
  wall(g, false); rainWindow(g, 140, 190, 330, 300, t, false);
  const dk = (sh(K1 + 0.1) + sh(K1 + 0.4) + sh(K1 + 0.7) + sh(K2 + 0.1) + sh(K2 + 0.35)) * Math.sin(t * 60) * 3;
  g.save(); g.translate(dk, 0); door(g, 1220, 220, 390, 660); g.restore();
  const tug = t > 8.9 && t < K2 ? noise(t * 14, 5) * 4 : 0;
  chain(g, [1262, 560], [1196 + tug, 556], 34, noise(t * 2, 3) * 2 + (sh(K2) * 8));
  rect(g, 1254, 540, 26, 40, 6, '#c9a35a', 5); ellipse(g, 1292, 640, 17, 17, '#c9a35a', 5);
  rect(g, 1236, 880, 358, 11, 3, '#090b14', 0); g.fillStyle = 'rgba(120,150,230,0.75)'; g.fillRect(1242, 883, 346, 5);
  table(g, 280, 690, 320);
  const P = track(POSE, t), prev = track(POSE, t - 0.08), x = xAt(t), vx = (xAt(t + 0.03) - xAt(t - 0.03)) / 0.06;
  const st = G.at(t), walking = t > 4.1 && t < 8.2;
  if (t > K2 + 0.25 && t < K2 + 1.0) { const u = clamp((t - K2 - 0.25) / 0.6), u1 = seg(u, 0, 0.5), u2 = seg(u, 0.5, 1), b = 70 * smooth(u); st.feet = [{ dx: -70 * u1 + b, y: Math.sin(u1 * Math.PI) * 0.5 }, { dx: -70 * u2 + b, y: Math.sin(u2 * Math.PI) * 0.5 }]; }
  P.talk = speak(t, 12.95, 13.7);
  P.hr = t > 8.6 && t < K2 ? [P.hr[0] + noise(t * 11, 7) * 3, P.hr[1] + noise(t * 13, 8) * 3] : P.hr;
  girl2(g, x, GROUND, S, P, t, { vx, prev, feet: (walking || (t > K2 + 0.25 && t < K2 + 1)) ? st.feet : null, sig: st.sig, breath: t > K2 ? 4.2 : 2.2 });
  lighting(g, '#333c66', [[camX(g, 470, 560), camY(g, 470, 560), 900, '#ffd49a'], [camX(g, 230, 330), camY(g, 230, 330), 420, '#6f86d8', 0.7], [camX(g, 1400, 880), camY(g, 1400, 880), 260, '#7f96e8', 0.5], [camX(g, xAt(t) - 60, 600), camY(g, xAt(t) - 60, 600), 560, '#ffcf96', 0.55]]);
  candle(g, 470, 690, 1.05, t, 1);
  reset(g);
  g.font = '700 84px Poppins'; g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 10;
  for (const [k, n] of [[K1, 3], [K2, 2]]) for (let i = 0; i < n; i++) { const u = t - k - i * 0.3; if (u < 0 || u > 1.1) continue; g.globalAlpha = clamp(1.4 - u * 1.3); const sx = 1280 + i * 40, sy = 260 + i * 96; g.strokeText('TOC', sx, sy); g.fillText('TOC', sx, sy); g.globalAlpha = 1; }
}
export function renderAt(g, t) {
  scene(g, t);
  if (t > 12.9) { const pop = smooth((t - 12.9) / 0.3); P_talk(g, t, pop); }
  finish(g, t);
}
function P_talk(g, t, pop) { bubble(g, 'Mãe...?', 760, 300, pop, -0.04); }

/** pés: deslize enquanto apoiado e distância mínima entre os pés (px de tela), a 120 quadros/s */
export function check() {
  let slide = 0, minGap = 1e9, prev = null, at = 0;
  for (let t = 3.9; t < 11.5; t += 1 / 120) {
    const st = G.at(t), x = xAt(t), walking = t > 4.1 && t < 8.2;
    let feet = walking ? st.feet : [{ dx: 0, y: 0 }, { dx: 0, y: 0 }];
    if (t > K2 + 0.25 && t < K2 + 1.0) { const u = clamp((t - K2 - 0.25) / 0.6), u1 = seg(u, 0, 0.5), u2 = seg(u, 0.5, 1), b = 70 * smooth(u); feet = [{ dx: -70 * u1 + b, y: Math.sin(u1 * Math.PI) * 0.5 }, { dx: -70 * u2 + b, y: Math.sin(u2 * Math.PI) * 0.5 }]; }
    const fx = feet.map((f, i) => { const sd = i ? 1 : -1; return x + S * (sd * 58 + clamp(f.dx / S, sd < 0 ? -90 : -20, sd < 0 ? 20 : 90)); });
    const gap = fx[1] - fx[0]; if (gap < minGap) { minGap = gap; at = t; }
    if (prev) feet.forEach((f, i) => { if (f.y === 0 && prev.f[i].y === 0) slide = Math.max(slide, Math.abs(fx[i] - prev.x[i])); });
    prev = { f: feet, x: fx };
  }
  return { deslizeMaxPx: +slide.toFixed(2), menorDistanciaEntrePesPx: +minGap.toFixed(1), em: +at.toFixed(2), larguraSapatoPx: +(72 * S).toFixed(1) };
}
/** instantes em que um pé pousa (para o som dos passos) */
export function steps() {
  const out = []; for (let i = 0; i < 2; i++) { const st0 = G.at(0); }
  const prevY = [0, 0];
  for (let t = 3.9; t < 11.6; t += 1 / 120) {
    const walking = t > 4.1 && t < 8.2; let feet = walking ? G.at(t).feet : [{ y: 0 }, { y: 0 }];
    if (t > K2 + 0.25 && t < K2 + 1.0) { const u = clamp((t - K2 - 0.25) / 0.6), u1 = seg(u, 0, 0.5), u2 = seg(u, 0.5, 1); feet = [{ y: Math.sin(u1 * Math.PI) * 0.5 }, { y: Math.sin(u2 * Math.PI) * 0.5 }]; }
    feet.forEach((f, i) => { if (prevY[i] > 0.02 && f.y <= 0.02) out.push(+t.toFixed(3)); prevY[i] = f.y; });
  }
  return { passos: out, K1, K2 };
}
