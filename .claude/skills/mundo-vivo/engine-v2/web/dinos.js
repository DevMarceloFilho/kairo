// Personagens do vídeo, de lado, olhando para +x. Unidades do modelo em centímetros; s = px por cm.
// Origem: no chão, embaixo do quadril. facing -1 espelha.
import { TAU, circle, oval, path, capsule, inside, clamp, lerp, rnd } from './flat.js';
import { body, foot, flyer } from './check.js';

/* ---------- cores ---------- */
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mixc = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
/** aplica névoa (perspectiva aérea) ou sombra a uma paleta inteira */
export const tint = (P, color, k) => (k <= 0 ? P : Object.fromEntries(Object.entries(P).map(([n, c]) => [n, typeof c === 'string' && c[0] === '#' ? mixc(c, color, k) : c])));

/** IK de dois ossos: joelho entre a (quadril) e b (tornozelo); bend +1 joelho para a frente */
export function ik2(ax, ay, bx, by, l1, l2, bend) {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), base = Math.atan2(dy, dx);
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), a = base - bend * Math.acos(c);
  return [ax + Math.cos(a) * l1, ay + Math.sin(a) * l1];
}
/** forma de cauda/pescoço: espinha de pontos com espessura variável */
function tube(g, pts, widths, fill) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const ang = Math.atan2(q[1] - o[1], q[0] - o[0]), nx = -Math.sin(ang), ny = Math.cos(ang), w = widths[i];
    L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]);
  }
  const P = new Path2D(); P.moveTo(...L[0]);
  for (let i = 1; i < L.length; i++) { const m = [(L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2]; P.quadraticCurveTo(L[i - 1][0], L[i - 1][1], m[0], m[1]); }
  P.lineTo(...L[L.length - 1]); P.lineTo(...R[R.length - 1]);
  for (let i = R.length - 2; i >= 0; i--) { const m = [(R[i + 1][0] + R[i][0]) / 2, (R[i + 1][1] + R[i][1]) / 2]; P.quadraticCurveTo(R[i + 1][0], R[i + 1][1], m[0], m[1]); }
  P.lineTo(...R[0]); P.closePath();
  g.fillStyle = fill; g.fill(P); return { P, L, R };
}
const spline = (pts, n) => { // catmull-rom pelos pontos
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3))); }
  }
  out.push(pts[pts.length - 1]); return out;
};
const stripes = (g, clipPath, xs, color, w, tilt = 0.35, y0 = -900, y1 = 200) => inside(g, clipPath, () => { for (const x of xs) capsule(g, [[x, y0], [x + (y1 - y0) * tilt, y1]], w, color); });
export function eye(g, x, y, r, P, blink = 0, look = 0) {
  circle(g, x, y, r * 1.25, P.deep);
  if (blink < 0.9) {
    circle(g, x, y, r, P.eye); circle(g, x + r * 0.15 + look * r * 0.15, y, r * 0.62, P.pupil);
    circle(g, x - r * 0.25 + look * r * 0.1, y - r * 0.32, r * 0.26, '#ffffff'); circle(g, x + r * 0.35, y + r * 0.3, r * 0.12, '#ffffff');
    if (blink > 0.02) { const c = new Path2D(); c.arc(x, y, r * 1.26, 0, TAU); inside(g, c, () => { const yb = y - r * 1.3 + r * 2.3 * blink; path(g, `M ${x - r * 1.4} ${y - r * 1.6} L ${x + r * 1.4} ${y - r * 1.6} L ${x + r * 1.4} ${yb} Q ${x} ${yb + r * 0.8} ${x - r * 1.4} ${yb} Z`, P.base); }); }
  } else capsule(g, [[x - r * 0.9, y], [x, y + r * 0.35], [x + r * 0.9, y]], r * 0.3, P.rim);
}
/** piscada automática: 0 aberto, 1 fechado */
export const blinkAt = (t, seed) => { const slot = Math.floor((t + seed) / 3.1), at = slot * 3.1 - seed + 0.6 + rnd(slot + seed * 7) * 1.8; return clamp(1 - Math.abs(t - at) / 0.08); };

/* ---------- pernas ---------- */
/** perna de coluna (quadrúpede pesado): quadril -> joelho -> pé chato */
function legPillar(g, hip, footX, footY, lift, L, c, cDark, w, bend = 1) {
  const [kx, ky] = ik2(hip[0], hip[1], footX, footY - w * 0.3, L[0], L[1], bend);
  oval(g, (hip[0] + kx) / 2, (hip[1] + ky) / 2, w * 1.05, Math.hypot(kx - hip[0], ky - hip[1]) * 0.6, c, Math.atan2(ky - hip[1], kx - hip[0]) - Math.PI / 2);
  capsule(g, [[kx, ky], [footX, footY - w * 0.35]], w * 0.95, c);
  g.save(); g.translate(footX, footY); g.rotate(lift * 0.35); oval(g, w * 0.08, -w * 0.22, w * 0.62, w * 0.3, cDark); for (let i = 0; i < 3; i++) circle(g, w * (0.2 + i * 0.18), -w * 0.12, w * 0.12, '#f6e2c4'); g.restore();
}

/* ---------- Tyrannosaurus rex ---------- */
export const TREX = {
  base: '#d23a3f', shade: '#a52746', far: '#8a3a96', farDark: '#62287a', deep: '#3d0f38', belly: '#ffb648', belly2: '#ff8f3c',
  stripe: '#6e1150', rim: '#ff9c78', eye: '#ffe04a', pupil: '#1c0a18', teeth: '#fff6dc', mouth: '#6a1238', tongue: '#ff4f7a',
  toe: '#ffd59a', claw: '#fff3df', freckle: '#ff7a5a',
};
const rot = (p, c, a) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
/** perna digitígrada: quadril -> joelho (para a frente) -> tornozelo (para trás) -> dedos no chão */
export function legBird(g, hip, foot, lift, L, P, near, w) {
  const c = near ? P.base : P.far, cd = near ? P.shade : P.farDark;
  const ang = -1.98 + lift * 0.6; // metatarso inclinado para trás e para cima; levanta os dedos no ar
  const ax = foot[0] + Math.cos(ang) * L[2], ay = foot[1] + Math.sin(ang) * L[2];
  const [kx, ky] = ik2(hip[0], hip[1], ax, ay, L[0], L[1], 1);
  const th = Math.atan2(ky - hip[1], kx - hip[0]), len = Math.hypot(kx - hip[0], ky - hip[1]);
  g.save(); g.translate(hip[0], hip[1]); g.rotate(th - Math.PI / 2);
  const drum = (dx, col) => path(g, `M ${-w * 1.4 + dx} ${-w * 0.5} C ${-w * 1.6 + dx} ${len * 0.45} ${-w * 0.75 + dx} ${len * 0.92} ${dx} ${len + w * 0.3} C ${w * 0.8 + dx} ${len * 0.9} ${w * 1.45 + dx} ${len * 0.45} ${w * 1.25 + dx} ${-w * 0.6} C ${w * 0.6 + dx} ${-w * 1.2} ${-w * 0.8 + dx} ${-w * 1.2} ${-w * 1.4 + dx} ${-w * 0.5} Z`, col);
  if (near) { drum(-w * 0.2, P.shade); drum(0, c); } else drum(0, c);
  g.restore();
  capsule(g, [[kx, ky], [ax, ay]], w * 0.95, c); circle(g, kx, ky, w * 0.52, c);
  capsule(g, [[ax, ay], [foot[0] - w * 0.12, foot[1] - w * 0.32]], w * 0.68, cd);
  for (let i = 0; i < 3; i++) {
    const a = -0.3 + i * 0.24 - lift * 0.7, tx = foot[0] + Math.cos(a) * w * 1.3, ty = foot[1] - w * 0.22 + Math.sin(a) * w * 0.5;
    capsule(g, [[foot[0] - w * 0.2, foot[1] - w * 0.28], [tx, ty]], w * 0.4, i === 1 ? c : cd);
    capsule(g, [[tx, ty], [tx + w * 0.26, ty + w * 0.08]], w * 0.18, P.claw);
  }
}
/** braço curto mas articulado: ombro -> cotovelo -> mão de dois dedos com garras */
function armRex(g, sx, sy, a1, a2, P, near, w) {
  const c = near ? P.base : P.far, L1 = 74, L2 = 64;
  const ex = sx + Math.cos(a1) * L1, ey = sy + Math.sin(a1) * L1, hx = ex + Math.cos(a1 + a2) * L2, hy = ey + Math.sin(a1 + a2) * L2;
  capsule(g, [[sx, sy], [ex, ey]], w, c); capsule(g, [[ex, ey], [hx, hy]], w * 0.82, near ? P.shade : P.farDark);
  if (near) capsule(g, [[sx + 4, sy - w * 0.3], [ex + 2, ey - w * 0.35]], w * 0.22, P.rim);
  const ha = a1 + a2;
  for (const [k, l] of [[-0.35, 30], [0.25, 34]]) { const fx = hx + Math.cos(ha + k) * l, fy = hy + Math.sin(ha + k) * l; capsule(g, [[hx, hy], [fx, fy]], w * 0.42, c); capsule(g, [[fx, fy], [fx + Math.cos(ha + k + 0.9) * 13, fy + Math.sin(ha + k + 0.9) * 13]], w * 0.24, P.claw); }
}
/**
 * o: { s, facing, st (gaitPlan.at), id, lane, P, jaw 0..1, head (rad, + para cima), crouch 0..1, blink, look,
 *      breathe, tail (fase), lean (rad), arms 0..1 (abre os braços), shadow, shadowColor }
 */
export function trex(g, X, Y, o, t) {
  const s = o.s, f = o.facing || 1, P = o.P || TREX, st = o.st || { feet: [{ dx: 0, y: 0 }, { dx: 0, y: 0 }], v: 0, sig: 0 };
  const sp = clamp(st.v / (s * 420)), ph = st.sig * TAU, cr = o.crouch || 0, br = Math.sin(t * 1.7) * (o.breathe ?? 1);
  const bob = (Math.cos(ph * 2) * 13 - 5) * sp + br * 3 + cr * 70;
  const pitch = (o.lean || 0) + Math.sin(ph * 2 + 0.8) * 0.02 * sp - cr * 0.07;
  if (o.shadow !== false) oval(g, X + f * 40 * s, Y + 2, 430 * s, 26 * s, o.shadowColor || 'rgba(30,10,40,0.22)');
  g.save(); g.translate(X, Y); g.scale(f * s, s);
  const hipY = -360 + bob, LEG = [175, 165, 118];
  const fr = [18 + st.feet[0].dx / s, -st.feet[0].y * 62], bk = [-16 + st.feet[1].dx / s, -st.feet[1].y * 62];
  legBird(g, [-8, hipY + 24], bk, st.feet[1].y, LEG, P, false, 56);
  g.save(); g.translate(0, hipY); g.rotate(pitch);
  // cauda: onda que corre da base para a ponta (atraso), e a ponta levanta um pouco
  const hd = (o.head || 0) + Math.sin(t * 0.8) * 0.03, wave = (i) => Math.sin(t * 1.6 + (o.tail || 0) - i * 0.75) * (10 + i * 9) + Math.sin(ph - i * 0.6) * 8 * sp * i;
  // pescoço e cabeça: o balanço da cabeça vem atrasado em relação ao do corpo
  const nod = Math.sin(ph * 2 - 1.0) * 0.045 * sp + br * 0.012, neckC = [290, -10], na = -hd * 0.45 - nod;
  const spine = [[-690, -46 + wave(4)], [-560, -4 + wave(3)], [-405, 14 + wave(2)], [-250, 0 + wave(1) * 0.5], [-95, -18], [55, -16], [180, -2], [280, -24],
    rot([342, -78], neckC, na), rot([378, -136], neckC, na), rot([414, -162], neckC, na)];
  const ws = [10, 40, 68, 94, 116, 132, 134 + br * 2, 120, 94, 80, 74];
  const pts = spline(spine, 5), wsI = spline(ws.map((w, i) => [i, w]), 5).map((p) => p[1]);
  // braço de trás (atrás do corpo)
  const sw = Math.sin(ph * 2 - 1.4) * 0.22 * sp, idle = Math.sin(t * 2.1) * 0.08, open = o.arms || 0;
  armRex(g, 262, 60, 1.05 + sw * 0.7 - idle - open * 0.5, -1.45 + open * 0.6, P, false, 30);
  const B = tube(g, pts, wsI, P.base);
  inside(g, B.P, () => {
    const belly = pts.map((p, i) => [p[0], p[1] + wsI[i] * 0.3]);
    path(g, 'M ' + belly.map((p) => p.join(' ')).join(' L ') + ' L 520 400 L -760 400 Z', P.belly);
    const belly2 = pts.map((p, i) => [p[0], p[1] + wsI[i] * 0.78]);
    path(g, 'M ' + belly2.map((p) => p.join(' ')).join(' L ') + ' L 520 400 L -760 400 Z', P.belly2);
    oval(g, 0, 70, 160, 100, P.shade);
    for (let i = 4; i < B.R.length - 8; i += 3) { const [x, y] = B.R[i], w = wsI[i]; if (x > 240) continue; path(g, `M ${x - w * 0.22} ${y - 8} L ${x + w * 0.16} ${y - 8} L ${x - w * 0.08} ${y + w * 0.55} Z`, P.stripe); }
    for (let i = 0; i < 14; i++) { const k = Math.floor(rnd(i + 5) * (pts.length - 26)) + 10, p = pts[k], w = wsI[k]; if (p[0] > 200) continue; circle(g, p[0] + rnd(i) * 30, p[1] + w * (0.02 + rnd(i + 9) * 0.16), 3.5 + rnd(i + 2) * 3.5, P.freckle); }
  });
  capsule(g, B.R.slice(3, -4).filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y + 6]), 9, P.rim);
  // cabeça grande: crânio, mandíbula articulada, garganta clara
  const hb = spine[spine.length - 1], jaw = clamp(o.jaw || 0);
  g.save(); g.translate(hb[0] - 26, hb[1] + 16); g.rotate(na - hd * 0.5); g.scale(1.38, 1.38);
  g.save(); g.translate(4, 14); g.rotate(jaw * 0.62);
  if (jaw > 0.02) { path(g, 'M -6 -10 L 172 -16 L 166 8 L 8 26 Z', P.mouth); capsule(g, [[24, 4], [120, -2]], 14, P.tongue); for (let i = 0; i < 8; i++) path(g, `M ${36 + i * 16.5} -12 l 6.5 -14 l 6.5 14 Z`, P.teeth); }
  const jawP = path(g, 'M -26 -12 C 30 -16 120 -18 176 -16 C 184 -2 172 14 146 20 C 100 34 28 46 -18 34 Z', P.base);
  inside(g, jawP, () => { path(g, 'M -40 14 C 60 16 140 6 200 0 L 200 60 L -40 60 Z', P.belly); });
  g.restore();
  const skull = path(g, 'M -44 -30 C -34 -82 60 -96 136 -82 C 176 -74 204 -54 206 -26 C 207 -8 197 4 182 6 L 24 18 C -16 20 -52 6 -44 -30 Z', P.base);
  if (jaw > 0.02) { g.save(); g.translate(4, 14); for (let i = 0; i < 9; i++) path(g, `M ${30 + i * 16.5} -10 l 6.5 16 l 6.5 -16 Z`, P.teeth); g.restore(); }
  else for (let i = 0; i < 7; i++) path(g, `M ${58 + i * 17.5} 8 l 5 10 l 5 -10 Z`, P.teeth);
  inside(g, skull, () => {
    path(g, 'M -60 -2 C 40 -10 130 -8 216 -14 L 216 40 L -60 40 Z', P.shade);
    path(g, 'M 96 -86 L 132 -86 L 112 -58 Z', P.stripe); path(g, 'M 146 -80 L 172 -74 L 152 -56 Z', P.stripe);
    oval(g, 6, -22, 30, 22, P.shade);
    for (let i = 0; i < 5; i++) circle(g, 120 + i * 14, -30 + (i % 2) * 8, 4, P.freckle);
  });
  capsule(g, [[-18, -62], [56, -90], [150, -80], [194, -58]], 7, P.rim);
  path(g, 'M 14 -70 C 30 -92 64 -92 74 -74 C 58 -78 36 -76 14 -70 Z', P.deep); // crista sobre o olho
  eye(g, 46, -50, 15, P, o.blink || 0, o.look || 0);
  oval(g, 184, -44, 8, 5, P.deep, -0.3);
  g.restore();
  // braço da frente
  armRex(g, 282, 64, 1.0 - sw - idle * 0.8 - open * 0.6, -1.5 + open * 0.7 + Math.sin(t * 2.1 - 0.6) * 0.1, P, true, 34);
  g.restore();
  legBird(g, [10, hipY + 20], fr, st.feet[0].y, LEG, P, true, 62);
  g.restore();
  if (o.id) {
    body(o.id, X - f * 720 * s, X + f * 690 * s, o.lane ?? Y, X, f);
    [0, 1].forEach((i) => foot(o.id, i, X + f * (i ? -16 : 18) * s + f * st.feet[i].dx, Y - st.feet[i].y * 62 * s, st.feet[i].y === 0));
  }
}

/* ---------- Edmontosaurus annectens ----------
   Crista de carne no pescoço e no dorso, que vira espinhos no quadril e na cauda; cascos nas patas
   (múmias descritas por Sereno et al. 2025, Science). Sem crista na cabeça. */
export const EDMO = {
  base: '#ffaa22', shade: '#ec7b1c', far: '#c4648c', farDark: '#9a4a78', deep: '#4a1a3a', belly: '#ffe680', belly2: '#ffd060',
  stripe: '#e2462c', rim: '#fff3a8', crest: '#ff2f6d', crestHi: '#ff7aa0', beak: '#fff1c4', beakDark: '#e0b46a',
  eye: '#2b1a12', pupil: '#120a08', hoof: '#5a2a3a', mouth: '#8a1f3a', claw: '#5a2a3a', freckle: '#ff8a3a',
};
/** perna da frente do hadrossauro: ombro -> cotovelo (para trás) -> mão em casco */
function legFore(g, sh, foot, lift, P, near, w, free) {
  const c = near ? P.base : P.far, cd = near ? P.shade : P.farDark, L1 = 118, L2 = 108;
  let ex, ey, hx, hy;
  if (free) { // pata no ar (de pé nas patas de trás): pendurada, balançando
    const a1 = free.a1, a2 = free.a2;
    ex = sh[0] + Math.cos(a1) * L1; ey = sh[1] + Math.sin(a1) * L1; hx = ex + Math.cos(a1 + a2) * L2; hy = ey + Math.sin(a1 + a2) * L2;
  } else { hx = foot[0]; hy = foot[1] - w * 0.35; [ex, ey] = ik2(sh[0], sh[1], hx, hy, L1, L2, -1); }
  capsule(g, [[sh[0], sh[1]], [ex, ey]], w * 1.15, c); circle(g, ex, ey, w * 0.5, c); capsule(g, [[ex, ey], [hx, hy]], w * 0.86, c);
  g.save(); g.translate(hx, hy); g.rotate(free ? free.a1 + free.a2 - Math.PI / 2 : lift * 0.5);
  path(g, `M ${-w * 0.45} ${-w * 0.1} C ${-w * 0.5} ${w * 0.5} ${w * 0.6} ${w * 0.55} ${w * 0.62} ${w * 0.05} C ${w * 0.4} ${-w * 0.35} ${-w * 0.3} ${-w * 0.4} ${-w * 0.45} ${-w * 0.1} Z`, cd);
  path(g, `M ${-w * 0.2} ${w * 0.32} C ${w * 0.1} ${w * 0.6} ${w * 0.6} ${w * 0.5} ${w * 0.62} ${w * 0.05} C ${w * 0.45} ${w * 0.3} ${w * 0.1} ${w * 0.4} ${-w * 0.2} ${w * 0.32} Z`, P.hoof); g.restore();
}
function hindHadro(g, hip, foot, lift, P, near, w) {
  const c = near ? P.base : P.far, cd = near ? P.shade : P.farDark, L = [150, 140, 92];
  const ang = -2.05 + lift * 0.55, ax = foot[0] + Math.cos(ang) * L[2], ay = foot[1] + Math.sin(ang) * L[2];
  const [kx, ky] = ik2(hip[0], hip[1], ax, ay, L[0], L[1], 1), th = Math.atan2(ky - hip[1], kx - hip[0]), len = Math.hypot(kx - hip[0], ky - hip[1]);
  g.save(); g.translate(hip[0], hip[1]); g.rotate(th - Math.PI / 2);
  const drum = (dx, col) => path(g, `M ${-w * 1.45 + dx} ${-w * 0.6} C ${-w * 1.6 + dx} ${len * 0.5} ${-w * 0.7 + dx} ${len * 0.95} ${dx} ${len + w * 0.3} C ${w * 0.8 + dx} ${len * 0.9} ${w * 1.4 + dx} ${len * 0.45} ${w * 1.25 + dx} ${-w * 0.7} C ${w * 0.6 + dx} ${-w * 1.3} ${-w * 0.8 + dx} ${-w * 1.3} ${-w * 1.45 + dx} ${-w * 0.6} Z`, col);
  if (near) drum(-w * 0.2, P.shade); drum(0, c); g.restore();
  capsule(g, [[kx, ky], [ax, ay]], w * 0.95, c); circle(g, kx, ky, w * 0.5, c);
  capsule(g, [[ax, ay], [foot[0] - w * 0.1, foot[1] - w * 0.35]], w * 0.72, cd);
  for (let i = 0; i < 3; i++) { const a = -0.28 + i * 0.22 - lift * 0.6, tx = foot[0] + Math.cos(a) * w * 0.95, ty = foot[1] - w * 0.25 + Math.sin(a) * w * 0.4; capsule(g, [[foot[0] - w * 0.2, foot[1] - w * 0.3], [tx, ty]], w * 0.42, i === 1 ? c : cd); oval(g, tx + w * 0.12, ty + w * 0.06, w * 0.22, w * 0.16, P.hoof); }
}
/**
 * o: { s, facing, st (pés: 4 = quadrúpede [traseira perto, dianteira perto, traseira longe, dianteira longe];
 *      2 = corrida nas patas de trás), id, lane, P, neck -1 (alto) .. 1 (até o chão), rear 0..1 (de pé),
 *      reach (x extra da cabeça ao esticar), chew 0..1, mouth 0..1, blink, look, run 0..1, tail (fase) }
 */
export function edmonto(g, X, Y, o, t) {
  const s = o.s, f = o.facing || 1, P = o.P || EDMO, st = o.st || { feet: [{ dx: 0, y: 0 }, { dx: 0, y: 0 }, { dx: 0, y: 0 }, { dx: 0, y: 0 }], v: 0, sig: 0 };
  const biped = st.feet.length === 2, run = o.run ?? (biped ? 1 : 0), rear = clamp(o.rear || 0), sp = clamp(st.v / (s * 380)), ph = st.sig * TAU;
  const br = Math.sin(t * 1.5 + (o.seed || 0)), bob = (biped ? Math.cos(ph * 2) * 16 : Math.cos(ph * 2) * 7) * sp + br * 2;
  if (o.shadow !== false) oval(g, X + f * 80 * s, Y + 2, 420 * s, 24 * s, o.shadowColor || 'rgba(30,10,40,0.2)');
  g.save(); g.translate(X, Y); g.scale(f * s, s);
  const hipY = -275 + bob, F = st.feet;
  const hN = [12 + F[0].dx / s, -F[0].y * 50], hF = [-12 + F[biped ? 1 : 2].dx / s, -F[biped ? 1 : 2].y * 50];
  // inclinação do tronco: de pé (rear) gira tudo em volta do quadril; correndo, o tronco levanta um pouco
  const tilt = -rear * 0.82 - run * 0.12 + Math.sin(ph * 2 + 0.7) * 0.02 * sp;
  hindHadro(g, [-4, hipY + 18], hF, F[biped ? 1 : 2].y, P, false, 46);
  g.save(); g.translate(0, hipY); g.rotate(tilt);
  const neck = clamp(o.neck || 0, -1, 1) + Math.sin(t * 0.9 + (o.seed || 0)) * 0.05, ch = (o.chew || 0) * Math.sin(t * 11);
  // pescoço: três segmentos a partir do ombro; 'neck' baixa (1) ou levanta (-1); 'reach' estica
  // ângulo absoluto de cada segmento (sem enrolar para trás): normal, alto (neck -1) e até o chão (neck 1)
  const sh = [330, 58], reach = o.reach || 0, up = Math.max(0, -neck), dn = Math.max(0, neck);
  const segA = [[-0.78, -0.52, -0.26], [-1.22, -0.98, -0.62], [0.5, 0.86, 1.18]].reduce((acc, arr, k) => acc.map((v, i) => v + (k === 0 ? arr[i] : (k === 1 ? up : dn) * (arr[i] - [-0.78, -0.52, -0.26][i]))), [0, 0, 0])
    .map((v) => v + rear * 0.62 + run * 0.28), nL = [74 + reach * 0.4, 68 + reach * 0.35, 60 + reach * 0.25];
  const nb = [296, -8], np = [nb]; let a = 0; for (let i = 0; i < 3; i++) { a = segA[i]; const p = np[i]; np.push([p[0] + Math.cos(a) * nL[i], p[1] + Math.sin(a) * nL[i]]); }
  // patas da frente (atrás do corpo a de longe)
  const fN = biped ? null : [330 + 10 + F[1].dx / s, -F[1].y * 44 - hipY], fF = biped ? null : [330 - 10 + F[3].dx / s, -F[3].y * 44 - hipY];
  const freeArm = (k) => (biped || rear > 0.3 ? { a1: 1.3 - rear * 0.9 + Math.sin(t * 2.3 + k) * 0.12 + Math.sin(ph * 2 + k) * 0.25 * sp, a2: -0.6 - rear * 0.5 + Math.sin(t * 2.3 + k - 0.7) * 0.15 } : null);
  // no modo quadrúpede a pata da frente toca o chão (no referencial do tronco)
  const groundFore = (p) => { if (!p) return p; const c = Math.cos(-tilt), sn = Math.sin(-tilt); return [p[0] * c - p[1] * sn, p[0] * sn + p[1] * c]; };
  legFore(g, [sh[0] - 14, sh[1] + 4], groundFore(fF), biped ? 0 : F[3].y, P, false, 32, freeArm(1.5));
  // cauda: onda e espinhos; em pé, a cauda se curva para não entrar no chão
  const wave = (i) => Math.sin(t * 1.4 + (o.tail || 0) - i * 0.7) * (6 + i * 7) + Math.sin(ph - i * 0.6) * 6 * sp * i;
  const tailPts = [[-600, 20 + wave(4) - rear * 110], [-470, 12 + wave(3) - rear * 64], [-330, 2 + wave(2) - rear * 28], [-185, -12 + wave(1) * 0.5]];
  // a cauda nunca entra no chão: se a borda de baixo passar do solo, a ponta sobe
  { const sn = Math.sin(tilt), cs = Math.cos(tilt), tw = [12, 42, 70, 96]; tailPts.forEach((p, i) => { const wy = hipY + p[0] * sn + (p[1] + tw[i]) * cs; if (wy > -6) p[1] -= (wy + 6) / cs; }); }
  const spine = [...tailPts, [-40, -26], [120, -6], [236, 8], nb, ...np.slice(1)];
  const ws = [12, 42, 70, 96, 120, 128, 112, 86, 70, 60, 52];
  const pts = spline(spine, 5), wsI = spline(ws.map((w, i) => [i, w]), 5).map((p) => p[1]);
  const B = tube(g, pts, wsI, P.base);
  inside(g, B.P, () => {
    const belly = pts.map((p, i) => [p[0], p[1] + wsI[i] * 0.34]);
    path(g, 'M ' + belly.map((p) => p.join(' ')).join(' L ') + ' L 900 900 L -800 900 Z', P.belly);
    oval(g, -10, 60, 140, 90, P.shade);
    for (let i = 6; i < B.R.length - 10; i += 4) { const [x, y] = B.R[i], w = wsI[i]; path(g, `M ${x - w * 0.3} ${y - 6} Q ${x - w * 0.05} ${y + w * 0.5} ${x + w * 0.25} ${y - 6} Z`, P.stripe); }
  });
  capsule(g, B.R.slice(4, -4).filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y + 6]), 7, P.rim);
  // crista de carne no pescoço e no dorso (balança com atraso) e espinhos do quadril à cauda
  const jig = (i) => Math.sin(t * 6.5 - i * 0.55) * (1.5 + 6 * sp) + Math.sin(ph * 2 - i * 0.4) * 5 * sp;
  const top = [], base = [];
  for (let i = 4; i < B.R.length - 3; i++) {
    const [x, y] = B.R[i], [x2, y2] = B.R[i + 1], n = Math.atan2(y2 - y, x2 - x) - Math.PI / 2;
    if (x < -110) { if (i % 4 === 0 && i > 6) { const h = 12 + wsI[i] * 0.16; path(g, `M ${x - 10} ${y + 4} Q ${x + Math.cos(n) * h * 0.6 - 4} ${y + Math.sin(n) * h * 0.6} ${x + Math.cos(n) * h + jig(i) * 0.4} ${y + Math.sin(n) * h} Q ${x + 6} ${y - 2} ${x + 10} ${y + 4} Z`, P.crest); } continue; }
    const k = clamp((x + 110) / 120) * clamp((B.R.length - 4 - i) / 5), h = (5 + 13 * k) + jig(i) * k * 0.7;
    top.push([x + Math.cos(n) * h, y + Math.sin(n) * h]); base.push([x - Math.cos(n) * 6, y - Math.sin(n) * 6]);
  }
  if (top.length > 2) { const cp = 'M ' + base[0].join(' ') + ' L ' + top.map((p) => p.join(' ')).join(' L ') + ' L ' + base.slice().reverse().map((p) => p.join(' ')).join(' L ') + ' Z'; path(g, cp, P.crest); capsule(g, top.filter((_, i) => i % 2 === 0), 5, P.crestHi); }
  // cabeça: bico de pato, bochecha que mastiga
  const hb = np[3], ha = a + 0.5 + neck * 0.3 - (o.mouth || 0) * 0.15;
  g.save(); g.translate(hb[0], hb[1]); g.rotate(ha); g.scale(1.22, 1.22);
  const m = clamp(o.mouth || 0);
  g.save(); g.translate(40, 16); g.rotate(m * 0.35 + Math.max(0, ch) * 0.05);
  path(g, 'M -30 -6 C 20 -8 70 -6 96 -2 C 100 8 92 16 80 18 C 40 22 0 22 -30 12 Z', P.base); path(g, 'M 62 -4 C 82 -4 100 -2 104 4 C 104 14 94 18 82 18 Z', P.beakDark); g.restore();
  const skull = path(g, 'M -34 -18 C -26 -48 16 -50 44 -38 C 74 -28 104 -20 132 -16 C 146 -12 150 4 140 14 C 110 18 60 22 20 26 C -10 30 -40 14 -34 -18 Z', P.base);
  inside(g, skull, () => { path(g, 'M 84 -40 C 120 -30 160 -20 170 0 L 170 40 L 84 40 Z', P.beak); oval(g, 18 + ch * 2, 12, 30 + Math.max(0, ch) * 4, 18 + Math.max(0, ch) * 3, P.shade); });
  capsule(g, [[-22, -38], [20, -48], [70, -32], [128, -20]], 6, P.rim);
  oval(g, 104, -10, 12, 4, P.deep, 0.1);
  eye(g, 6, -22, 11, { ...P, eye: '#fff4dc', pupil: P.pupil, base: P.base, deep: P.deep, rim: P.rim }, o.blink || 0, o.look || 0);
  g.restore();
  g.restore();
  // pata da frente de perto (por cima do tronco) e traseira de perto
  g.save(); g.translate(0, hipY); g.rotate(tilt);
  legFore(g, [sh[0] + 6, sh[1] + 10], groundFore(fN), biped ? 0 : F[1].y, P, true, 36, freeArm(0));
  g.restore();
  hindHadro(g, [10, hipY + 16], hN, F[0].y, P, true, 52);
  g.restore();
  if (o.id) {
    body(o.id, X - f * 640 * s, X + f * (hb[0] + 150) * s, o.lane ?? Y, X, f);
    const rest = biped ? [12, -12] : [12, 340, -12, 320];
    F.forEach((ft, i) => foot(o.id, biped ? [0, 2][i] : i, X + f * rest[i] * s + f * ft.dx, Y - ft.y * 50 * s, ft.y === 0));
  }
}

/* ---------- Triceratops horridus ---------- */
export const TRIKE = {
  base: '#7b52e0', shade: '#5b38bd', far: '#5a4a9c', farDark: '#40347a', deep: '#2a1650', belly: '#c4a6ff', stripe: '#4c2aa6',
  rim: '#b99cff', frill: '#ff7a2c', frillDark: '#e2502a', frillSpot: '#ffd93f', horn: '#fff0cc', hornDark: '#e8cf98',
  beak: '#3a2058', eye: '#ffd93f', pupil: '#1a0a2a', nail: '#f6e2c4',
};
function legHeavy(g, hip, foot, lift, P, near, w, bend, L) {
  const c = near ? P.base : P.far, cd = near ? P.shade : P.farDark;
  const [kx, ky] = ik2(hip[0], hip[1], foot[0], foot[1] - w * 0.45, L[0], L[1], bend);
  const th = Math.atan2(ky - hip[1], kx - hip[0]), len = Math.hypot(kx - hip[0], ky - hip[1]);
  g.save(); g.translate(hip[0], hip[1]); g.rotate(th - Math.PI / 2);
  if (near) oval(g, -w * 0.18, len * 0.42, w * 1.25, len * 0.68, P.shade); oval(g, 0, len * 0.42, w * 1.2, len * 0.66, c); g.restore();
  capsule(g, [[kx, ky], [foot[0], foot[1] - w * 0.4]], w * 1.15, c); circle(g, kx, ky, w * 0.62, c);
  g.save(); g.translate(foot[0], foot[1]); g.rotate(lift * 0.3);
  path(g, `M ${-w * 0.7} 0 C ${-w * 0.75} ${-w * 0.9} ${w * 0.75} ${-w * 0.9} ${w * 0.8} 0 Z`, cd);
  for (let i = 0; i < 3; i++) oval(g, -w * 0.3 + i * w * 0.42, -w * 0.08, w * 0.17, w * 0.12, P.nail);
  g.restore();
}
/**
 * o: { s, facing, st (pés: [traseira perto, dianteira perto, traseira longe, dianteira longe]), id, lane, P,
 *      graze 0..1 (cabeça até o chão), bite 0..1, shake (rad), blink, look, tail (fase), seed }
 */
export function trike(g, X, Y, o, t) {
  const s = o.s, f = o.facing || 1, P = o.P || TRIKE, z = { dx: 0, y: 0 }, st = o.st || { feet: [z, z, z, z], v: 0, sig: 0 };
  const sp = clamp(st.v / (s * 300)), ph = st.sig * TAU, F = st.feet, br = Math.sin(t * 1.3 + (o.seed || 0));
  const bob = Math.cos(ph * 2) * 7 * sp + br * 2.5, graze = clamp(o.graze || 0);
  if (o.shadow !== false) oval(g, X + f * 60 * s, Y + 2, 380 * s, 26 * s, o.shadowColor || 'rgba(30,10,40,0.22)');
  g.save(); g.translate(X, Y); g.scale(f * s, s);
  const hipY = -235 + bob, shY = -200 + bob * 0.8 + graze * 26;
  const feet = [[10, 0], [300, 1], [-10, 2], [280, 3]].map(([x, i]) => [x + F[i].dx / s, -F[i].y * 40]);
  legHeavy(g, [-8, hipY + 22], feet[2], F[2].y, P, false, 50, 1, [128, 122]);
  legHeavy(g, [288, shY + 20], feet[3], F[3].y, P, false, 44, -1, [104, 100]);
  // corpo: barril com cauda curta que balança
  const wave = (i) => Math.sin(t * 2.0 + (o.tail || 0) - i * 0.8) * (5 + i * 7);
  const spine = [[-400, hipY + 40 + wave(3)], [-280, hipY + 18 + wave(2)], [-140, hipY - 8 + wave(1) * 0.4], [0, hipY - 26], [150, hipY - 34 + br * 2], [270, shY - 16], [340, shY + 8]];
  const ws = [8, 38, 74, 118, 132, 112, 92];
  const pts = spline(spine, 5), wsI = spline(ws.map((w, i) => [i, w]), 5).map((p) => p[1]);
  const B = tube(g, pts, wsI, P.base);
  inside(g, B.P, () => {
    const belly = pts.map((p, i) => [p[0], p[1] + wsI[i] * 0.45]);
    path(g, 'M ' + belly.map((p) => p.join(' ')).join(' L ') + ' L 600 400 L -600 400 Z', P.belly);
    for (let i = 6; i < B.R.length - 6; i += 3) { const [x, y] = B.R[i], w = wsI[i]; oval(g, x, y + w * 0.32, w * 0.12, w * 0.3, P.stripe, 0.2); }
  });
  capsule(g, B.R.slice(3, -3).filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y + 6]), 8, P.rim);
  legHeavy(g, [300, shY + 24], feet[1], F[1].y, P, true, 48, -1, [104, 100]);
  legHeavy(g, [6, hipY + 26], feet[0], F[0].y, P, true, 56, 1, [128, 122]);
  // cabeça: escudo, chifres e bico; desce para pastar e sacode
  const nk = pts[pts.length - 1], ha = 0.16 + graze * 0.7 + (o.shake || 0) + Math.sin(t * 0.8 + (o.seed || 0)) * 0.04 + Math.sin(ph * 2 - 1) * 0.04 * sp;
  g.save(); g.translate(nk[0] - 20, nk[1] - 10); g.rotate(ha); g.scale(1.15, 1.15);
  path(g, 'M -70 -10 C -110 -120 -40 -210 40 -196 C 110 -186 130 -110 96 -40 C 70 10 -30 40 -70 -10 Z', P.frillDark);
  path(g, 'M -60 -14 C -96 -112 -36 -186 36 -176 C 98 -168 114 -104 84 -44 C 60 0 -24 26 -60 -14 Z', P.frill);
  for (const [x, y, r] of [[-30, -120, 16], [20, -150, 18], [70, -116, 15], [-44, -60, 12]]) { circle(g, x, y, r, P.frillSpot); circle(g, x, y, r * 0.45, P.frillDark); }
  for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.36, x = 20 + Math.cos(a) * 118, y = -92 + Math.sin(a) * 108; path(g, `M ${x - 9} ${y} L ${x + Math.cos(a) * 18} ${y + Math.sin(a) * 18} L ${x + 9} ${y} Z`, P.frillDark); }
  path(g, 'M 14 -44 C 50 -86 104 -126 168 -150 C 124 -104 84 -66 50 -30 Z', P.hornDark); // chifre do outro lado
  const skull = path(g, 'M -30 -30 C 10 -60 80 -50 120 -20 C 150 0 170 40 160 70 C 140 84 100 78 70 62 C 30 50 -20 40 -40 10 Z', P.base);
  inside(g, skull, () => { path(g, 'M -60 30 C 40 40 120 60 180 90 L 180 140 L -60 140 Z', P.shade); });
  path(g, 'M 132 30 C 160 34 176 56 170 84 C 156 80 138 70 128 56 Z', P.beak); // bico
  const bite = Math.max(0, Math.sin(t * 9)) * (o.bite || 0) * 0.25;
  g.save(); g.translate(118, 60); g.rotate(bite); path(g, 'M 0 0 C 20 4 40 16 48 28 C 30 30 10 24 -6 12 Z', P.beak); g.restore();
  // chifres: dois longos sobre os olhos e um curto no nariz
  path(g, 'M 30 -38 C 70 -80 130 -122 196 -142 C 150 -100 100 -60 60 -24 Z', P.horn);
  path(g, 'M 46 -30 C 90 -70 140 -108 196 -142 C 150 -94 104 -56 64 -20 Z', P.hornDark);
  path(g, 'M 120 6 C 132 -14 146 -24 160 -28 C 154 -10 146 4 136 16 Z', P.horn);
  capsule(g, [[-20, -40], [40, -54], [110, -36]], 6, P.rim);
  eye(g, 46, -4, 12, P, o.blink || 0, o.look || 0);
  g.restore();
  g.restore();
  if (o.id) {
    body(o.id, X - f * 400 * s, X + f * 560 * s, o.lane ?? Y, X, f);
    [10, 300, -10, 280].forEach((rx, i) => foot(o.id, i, X + f * rx * s + f * F[i].dx, Y - F[i].y * 40 * s, F[i].y === 0));
  }
}

/* ---------- bichos pequenos ---------- */
export const MAMMAL = { base: '#8f7fb0', shade: '#6f5f94', far: '#5a4c7e', belly: '#f2e8f6', face: '#fff4e6', leg: '#3a2c52', legFar: '#2a2040',
  ear: '#2f2448', earIn: '#ff9fb4', nose: '#ff7f9a', eye: '#1a0a18', pupil: '#000000', deep: '#2a1a38', rim: '#c8b8ff', whisker: '#fff6ee', tail: '#6a5a8e', tailTip: '#e8dcf4' };
/**
 * o: { s, facing, run (fase da corrida; undefined = parado), sniff 0..1, ear, blink, look, id, lane, rear 0..1, curl 0..1 (enrolado dormindo) }
 * origem: no chão, entre as patas; o corpo aponta para +x.
 */
export function mammal(g, X, Y, o, t) {
  const s = o.s, f = o.facing || 1, P = o.P || MAMMAL, run = o.run, ph = (run || 0) * TAU, moving = run !== undefined && run !== null;
  const stretch = moving ? Math.sin(ph) * 0.16 : 0, hop = moving ? Math.max(0, Math.sin(ph)) * 14 : 0, rear = clamp(o.rear || 0), curl = clamp(o.curl || 0);
  const sn = (o.sniff || 0) * Math.sin(t * 22), br = Math.sin(t * 2.6) * (1.5 + curl * 2);
  if (o.shadow !== false) oval(g, X, Y + 1, 74 * s * (1 - hop / 60), 8 * s, 'rgba(30,10,40,0.25)');
  g.save(); g.translate(X, Y - hop * s); g.scale(f * s, s); g.rotate(-rear * 0.7);
  if (curl > 0.5) { // enrolado, dormindo: bola de pelo respirando, cauda por baixo, focinho escondido
    const k = 1 + br * 0.012; g.save(); g.scale(k, k);
    capsule(g, [[-50, -4], [-10, 8], [40, 6], [60, -8]], 16, P.tail); capsule(g, [[56, -6], [64, -16]], 9, P.tailTip);
    const ball = path(g, 'M -62 -2 C -72 -66 52 -76 66 -14 C 70 6 40 12 0 12 C -40 12 -58 8 -62 -2 Z', P.base);
    inside(g, ball, () => { capsule(g, [[-52, -40], [0, -62], [50, -40]], 8, P.rim); oval(g, -10, 4, 70, 16, P.belly); });
    oval(g, 40, -14, 22, 14, P.face, -0.3); oval(g, 58, -8, 6, 4, P.nose); capsule(g, [[30, -18], [42, -17]], 3, P.deep);
    g.save(); g.translate(16, -40); g.rotate(-0.4); circle(g, 0, 0, 9, P.ear); circle(g, 1, 1, 4.5, P.earIn); g.restore();
    g.restore(); g.restore(); return;
  }
  // cauda: grossa na base, afina e enrola na ponta; balança devagar
  const tw = Math.sin(t * 2.4) * 7 + (moving ? Math.sin(ph) * 6 : 0);
  const tail = [[-50, -24], [-84, -16 + tw * 0.4], [-116, -18 + tw], [-138, -32 + tw * 1.2], [-142, -48 + tw * 1.3]];
  for (let i = 0; i < tail.length - 1; i++) capsule(g, [tail[i], tail[i + 1]], 16 - i * 3, i < 2 ? P.tail : P.tailTip);
  const legs = (near) => {
    const c = near ? P.leg : P.legFar, k = near ? 0 : 0.35;
    const fx = moving ? Math.cos(ph + k) * 20 : 0, bx = moving ? -Math.cos(ph + k) * 22 : 0, fl = moving ? Math.max(0, -Math.sin(ph + k)) * 9 : 0, bl = moving ? Math.max(0, Math.sin(ph + k)) * 9 : 0;
    capsule(g, [[-30, -30], [-36 + bx, -14 - bl], [-28 + bx, -3 - bl]], 15, c); for (let i = 0; i < 4; i++) capsule(g, [[-28 + bx, -3 - bl], [-19 + bx + i * 3, -1 - bl]], 3.5, c);
    if (rear < 0.5) { capsule(g, [[34, -28], [40 + fx, -12 - fl], [44 + fx, -3 - fl]], 12, c); for (let i = 0; i < 4; i++) capsule(g, [[44 + fx, -3 - fl], [52 + fx + i * 2, -1 - fl]], 3.5, c); }
  };
  legs(false);
  // corpo arredondado, pelo com luz no dorso e barriga clara
  const bodyP = path(g, `M ${-60 - stretch * 40} -24 C ${-64 - stretch * 40} -68 ${18} ${-72 + br} ${54 + stretch * 30} -46 C ${70 + stretch * 30} -34 ${60 + stretch * 30} -8 ${30} -5 C 0 0 -44 -2 ${-60 - stretch * 40} -24 Z`, P.base);
  inside(g, bodyP, () => {
    path(g, 'M -90 -14 C -20 -22 40 -24 90 -26 L 90 20 L -90 20 Z', P.belly);
    oval(g, -30, -30, 34, 22, P.shade);
    capsule(g, [[-54, -54], [-10, -68], [40, -60]], 7, P.rim);
  });
  // cabeça: cara clara, focinho longo e fino que fareja, orelhas pequenas e redondas
  g.save(); g.translate(52 + stretch * 30, -44); g.rotate(-0.06 + sn * 0.04 + (o.look || 0) * 0.1);
  path(g, 'M -22 -6 C -20 -30 14 -34 30 -20 C 50 -12 74 -2 84 4 C 74 12 40 14 14 12 C -6 12 -22 6 -22 -6 Z', P.face);
  path(g, 'M -22 -6 C -20 -30 10 -36 26 -22 C 10 -22 -6 -16 -22 -6 Z', P.base);
  oval(g, 84 + sn * 1.5, 4, 7, 5, P.nose);
  capsule(g, [[70, 10], [74, 15]], 2.5, '#ffffff');
  const ea = -0.35 + (o.ear || 0) + Math.sin(t * 2.3) * 0.08;
  g.save(); g.translate(-6, -24); g.rotate(ea); circle(g, 0, -6, 10, P.ear); circle(g, 1, -5, 5, P.earIn); g.restore();
  for (const a of [-0.14, 0.06, 0.26]) capsule(g, [[74, 6], [74 + Math.cos(a + sn * 0.15) * 30, 6 + Math.sin(a + sn * 0.15) * 30]], 1.6, P.whisker);
  eye(g, 22, -12, 6.5, { ...P, eye: '#2a1020', pupil: '#000', base: P.face, deep: P.deep, rim: P.rim }, o.blink || 0, 0.5);
  g.restore();
  legs(true);
  g.restore();
  if (o.id) body(o.id, X - f * 60 * s, X + f * 130 * s, o.lane ?? Y, X, f);
}

export const BIRD = { base: '#2f7fe8', shade: '#1f5ab8', belly: '#ffe27a', wing: '#1a4aa0', beak: '#ffb02e', leg: '#ff8a3a', eye: '#1a0a18', deep: '#0f2a6a', rim: '#9fd0ff', crest: '#ff4f7a' };
/** ave pequena do Cretáceo: cisca, pula, bate as asas. o: { s, facing, peck 0..1, hop 0..1 (altura do pulo), flap (fase) | null, blink } */
export function bird(g, X, Y, o, t) {
  const s = o.s, f = o.facing || 1, P = o.P || BIRD, peck = clamp(o.peck || 0), hop = o.hop || 0, flap = o.flap;
  g.save(); g.translate(X, Y - hop * 40 * s); g.scale(f * s, s);
  if (flap === undefined || flap === null) { capsule(g, [[-4, -18], [-6, -8], [-2, 0]], 3, P.leg); capsule(g, [[6, -18], [8, -8], [10, 0]], 3, P.leg); }
  g.rotate(peck * 0.55);
  capsule(g, [[-26, -30], [-44, -38 + Math.sin(t * 5) * 3]], 9, P.shade); // cauda
  const b = path(g, 'M -30 -30 C -24 -52 14 -54 26 -38 C 30 -26 20 -14 0 -14 C -16 -14 -30 -20 -30 -30 Z', P.base);
  inside(g, b, () => path(g, 'M -40 -24 C -10 -30 10 -30 40 -28 L 40 0 L -40 0 Z', P.belly));
  if (flap !== undefined && flap !== null) { const a = Math.sin(flap * TAU); path(g, `M -10 -36 C -20 ${-60 - a * 30} 4 ${-70 - a * 34} 16 ${-40 - a * 4} Z`, P.wing); }
  else path(g, 'M -18 -36 C -6 -44 10 -42 14 -32 C 2 -26 -10 -26 -18 -36 Z', P.wing);
  circle(g, 24, -46, 13, P.base); path(g, 'M 34 -48 L 50 -44 L 34 -40 Z', P.beak);
  capsule(g, [[16, -56], [10, -66 + Math.sin(t * 6) * 2]], 4, P.crest);
  eye(g, 28, -48, 3.6, { ...P, eye: P.eye, pupil: '#000', base: P.base, deep: P.deep, rim: P.rim }, o.blink || 0, 0);
  g.restore();
}

/* ---------- Quetzalcoatlus northropi (pterossauro azdarquídeo) ---------- */
export const QUETZ = {
  base: '#fff0dc', shade: '#f2cfa8', belly: '#ffe2c0', wing: '#ff6a3d', wingDark: '#d8452a', wingFar: '#b23a52', bone: '#ffe8cc',
  crest: '#ff2f6d', beak: '#ffcf3a', beakDark: '#f08a2a', neck: '#ffe8d0', stripe: '#ff8a5a', eye: '#1c0a18', pupil: '#000000',
  deep: '#5a2030', rim: '#ffffff', leg: '#e8b08a', far: '#d9a68a', farDark: '#b07a6a',
};
/** cabeça e pescoço comuns ao voo e ao chão */
function qHead(g, x, y, ang, P, o, t) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const bite = clamp(o.beakOpen || 0);
  path(g, `M 0 -16 C 40 -24 120 -16 250 ${-2 + bite * 6} L 250 4 C 140 4 60 10 0 14 Z`, P.beak);           // bico de cima
  g.save(); g.translate(10, 8); g.rotate(bite * 0.18); path(g, 'M 0 -4 C 60 0 150 4 236 6 C 150 12 60 14 0 12 Z', P.beakDark); g.restore();
  for (let i = 0; i < 4; i++) capsule(g, [[90 + i * 34, -12 + i * 2], [104 + i * 34, -9 + i * 2]], 3, P.beakDark);
  oval(g, -6, -6, 36, 24, P.base);                                                                           // crânio
  path(g, `M -30 -18 C -50 -60 ${-30 + Math.sin(t * 3) * 3} -90 ${-10 + Math.sin(t * 3) * 4} -96 C 0 -70 14 -40 20 -24 Z`, P.crest); // crista
  eye(g, 4, -10, 8, P, o.blink || 0, o.look || 0);
  g.restore();
}
/**
 * voo. o: { s, facing, flap (fase em ciclos), glide 0..1, bank (rad), blink, id }
 * a asa de perto muda de forma a cada batida: sobe esticada, desce rápido e dobra no punho na volta.
 */
export function quetzalFly(g, X, Y, o, t) {
  const s = o.s, f = o.facing || 1, P = o.P || QUETZ, ph = (o.flap || 0) % 1, gl = clamp(o.glide || 0);
  // descida rápida (0..0.4), subida lenta (0.4..1)
  const down = ph < 0.4, u = down ? ph / 0.4 : (ph - 0.4) / 0.6;
  let k = down ? lerp(1, -0.75, u * u * (3 - 2 * u)) : lerp(-0.75, 1, u * u * (3 - 2 * u)); k = lerp(k, 0.28, gl);
  const fold = down ? 0 : Math.sin(u * Math.PI) * 0.55 * (1 - gl); // na subida, o punho dobra
  const bob = -k * 16;
  g.save(); g.translate(X, Y + bob * s); g.scale(f * s, s); g.rotate(o.bank || 0);
  // asas abertas vistas um pouco de cima: a de longe aparece acima do corpo, a de perto abaixo; sobem e descem juntas
  const wing = (side, col, colDark, sc) => {
    const up = side < 0, sx = 30, sy = up ? -18 : 6;
    const ty = up ? -(300 + 250 * k) * sc : (250 - 290 * k) * sc, wy = up ? -(130 + 110 * k) * sc : (110 - 130 * k) * sc;
    const tx = -40 - fold * 150, wx = 110 - fold * 30, rx = -150, ry = up ? -6 : 18;
    const d = `M ${sx} ${sy} C ${sx + 50} ${sy + wy * 0.4} ${wx + 10} ${wy * 0.8} ${wx} ${wy} C ${wx - 30} ${(wy + ty) * 0.55} ${tx + 40} ${ty * 0.95} ${tx} ${ty} C ${tx - 50} ${ty * 0.6} ${rx + 10} ${ry + ty * 0.25} ${rx} ${ry} C ${rx + 60} ${ry} ${sx - 60} ${sy} ${sx} ${sy} Z`;
    const p = path(g, d, col);
    inside(g, p, () => { g.save(); g.translate(tx, ty); g.rotate(Math.atan2(ry - ty, rx - tx)); g.fillStyle = colDark; g.fillRect(0, -400, 2000, 400 * (up ? 1 : 1)); g.restore(); });
    capsule(g, [[sx, sy], [wx, wy], [tx, ty]], 10, P.bone);
  };
  wing(-1, P.wingFar, P.wingDark, 0.9);                       // asa de longe, acima do corpo
  capsule(g, [[-70, 6], [-130, 22]], 10, P.leg); capsule(g, [[-60, 14], [-128, 34]], 10, P.far); // pernas recolhidas
  const bodyP = path(g, 'M -110 2 C -100 -40 40 -46 76 -16 C 92 0 74 24 36 28 C -30 34 -100 26 -110 2 Z', P.base);
  inside(g, bodyP, () => path(g, 'M -100 8 C -20 4 40 4 80 2 L 80 40 L -100 40 Z', P.belly));
  // pescoço longo e reto para a frente, cabeça no fim
  const nx = 300, ny = -60 + Math.sin(t * 1.4) * 6;
  capsule(g, [[50, -8], [140, -30]], 36, P.neck); capsule(g, [[120, -26], [220, -46], [nx, ny]], 26, P.neck); for (let i = 1; i < 5; i++) capsule(g, [[50 + i * 50, -8 - i * 11], [58 + i * 50, -12 - i * 11]], 5, P.stripe);
  qHead(g, nx, ny, 0.12 + Math.sin(t * 1.1) * 0.04, P, o, t);
  wing(1, P.wing, P.wingDark, 1);                              // asa de perto, abaixo do corpo
  g.restore();
  if (o.id) flyer(o.id, X, Y, f);
}
/** no chão, andando de quatro (asas dobradas viram patas da frente). o: { s, facing, st (4 pés), neck -1..1 (1 = bico no chão), beakOpen, blink, id, lane } */
export function quetzalWalk(g, X, Y, o, t) {
  const s = o.s, f = o.facing || 1, P = o.P || QUETZ, z = { dx: 0, y: 0 }, st = o.st || { feet: [z, z, z, z], v: 0, sig: 0 }, F = st.feet;
  const sp = clamp(st.v / (s * 300)), ph = st.sig * TAU, bob = Math.cos(ph * 2) * 8 * sp + Math.sin(t * 1.6) * 2;
  if (o.shadow !== false) oval(g, X + f * 60 * s, Y + 2, 220 * s, 18 * s, 'rgba(30,10,40,0.22)');
  g.save(); g.translate(X, Y); g.scale(f * s, s);
  const hip = [-40, -190 + bob], sh = [70, -330 + bob];
  const leg = (h, ft, lift, c, L, bend, w) => { const [kx, ky] = ik2(h[0], h[1], ft[0], ft[1] - w * 0.4, L[0], L[1], bend); capsule(g, [h, [kx, ky], [ft[0], ft[1] - w * 0.4]], w, c); oval(g, ft[0] + w * 0.2, ft[1] - w * 0.2, w * 0.8, w * 0.35, P.deep); };
  const feet = [[-30, 0], [90, 1], [-50, 2], [70, 3]].map(([x, i]) => [x + F[i].dx / s, -F[i].y * 36]);
  leg([hip[0] - 8, hip[1]], feet[2], F[2].y, P.far, [110, 100], 1, 20);
  leg([sh[0] - 10, sh[1] + 6], feet[3], F[3].y, P.wingFar, [190, 170], -1, 20);
  // asa dobrada (de longe e de perto) sobre o braço
  const bodyP = path(g, `M ${hip[0] - 60} ${hip[1]} C ${hip[0] - 40} ${hip[1] - 70} ${sh[0] - 10} ${sh[1] - 50} ${sh[0] + 30} ${sh[1] - 10} C ${sh[0] + 40} ${sh[1] + 40} ${hip[0] + 40} ${hip[1] + 40} ${hip[0] - 60} ${hip[1]} Z`, P.base);
  inside(g, bodyP, () => path(g, `M ${hip[0] - 80} ${hip[1] + 10} L ${sh[0] + 60} ${sh[1] + 10} L ${sh[0] + 60} ${sh[1] + 300} L ${hip[0] - 80} ${hip[1] + 300} Z`, P.belly));
  const n = clamp(o.neck || 0, -1, 1), head = [sh[0] + 110 + n * 160, sh[1] - 230 + n * 320 + Math.sin(t * 1.3) * 6];
  capsule(g, [[sh[0] + 20, sh[1] - 20], [sh[0] + 70 + n * 70, sh[1] - 140 + n * 160], head], 30, P.neck);
  qHead(g, head[0], head[1], 0.5 + n * 0.5, P, o, t);
  leg([hip[0] + 6, hip[1] + 4], feet[0], F[0].y, P.leg, [110, 100], 1, 22);
  leg([sh[0] + 8, sh[1] + 10], feet[1], F[1].y, P.wingDark, [190, 170], -1, 22);
  path(g, `M ${sh[0] + 6} ${sh[1] + 4} C ${sh[0] - 70} ${sh[1] + 20} ${hip[0] - 20} ${hip[1] - 30} ${hip[0] - 70} ${hip[1] - 10} C ${hip[0]} ${hip[1] - 70} ${sh[0] - 30} ${sh[1] - 40} ${sh[0] + 6} ${sh[1] + 4} Z`, P.wingDark);
  g.restore();
  if (o.id) {
    body(o.id, X - f * 110 * s, X + f * 260 * s, o.lane ?? Y, X, f);
    [-30, 90, -50, 70].forEach((rx, i) => foot(o.id, i, X + f * rx * s + f * F[i].dx, Y - F[i].y * 36 * s, F[i].y === 0));
  }
}
