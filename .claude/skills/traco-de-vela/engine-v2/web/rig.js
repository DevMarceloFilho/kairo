// Esqueleto v2 do Traço de Vela: braços por IK (o comprimento não estica), pés plantados, peso, inércia,
// virada de cabeça, cabelo com atraso e boca falando. Tudo continua função pura do tempo.
import { INK, clamp, lerp, smooth, back, noise, shape, ellipse, limb } from './draw.js';
import { girlBody, girlHead, girlArm } from './chars.js';

export function ik2(ax, ay, bx, by, l1, l2, bend) {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), base = Math.atan2(dy, dx);
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), a = base - bend * Math.acos(c);
  return [ax + Math.cos(a) * l1, ay + Math.sin(a) * l1];
}
/** ponto de controle para a curva do membro passar pelo cotovelo */
const thru = (S, E, Hd) => [2 * E[0] - (S[0] + Hd[0]) / 2, 2 * E[1] - (S[1] + Hd[1]) / 2];
/** mão nunca além do alcance: puxa o alvo para dentro do círculo do braço */
const reach = (S, P, L) => { const dx = P[0] - S[0], dy = P[1] - S[1], d = Math.hypot(dx, dy); return d <= L ? P : [S[0] + dx / d * L, S[1] + dy / d * L]; };

/* ---------- trilhas de pose (quadros-chave) ---------- */
const EASE = { s: smooth, back, lin: (u) => clamp(u), out: (u) => 1 - (1 - clamp(u)) ** 3 };
/**
 * keys: [[t, {prop: valor, ...}, ease?], ...] — números e listas de números interpolam; o resto troca no meio.
 * Cada propriedade usa as chaves em que aparece (pode animar o braço sem repetir a cabeça).
 */
export function track(keys, t) {
  const out = {}, props = new Set(keys.flatMap((k) => Object.keys(k[1])));
  for (const p of props) {
    const ks = keys.filter((k) => p in k[1]);
    if (t <= ks[0][0]) { out[p] = ks[0][1][p]; continue; }
    let i = ks.length - 1; for (let j = 0; j < ks.length - 1; j++) if (t < ks[j + 1][0]) { i = j; break; }
    if (i === ks.length - 1) { out[p] = ks[i][1][p]; continue; }
    const [ta, A] = ks[i], [tb, B, e] = ks[i + 1], u = (EASE[e || 's'])((t - ta) / (tb - ta)), a = A[p], b = B[p];
    out[p] = typeof a === 'number' ? lerp(a, b, u) : Array.isArray(a) ? a.map((v, k) => lerp(v, b[k], u)) : (u < 0.5 ? a : b);
  }
  return out;
}
/** boca falando: sílabas irregulares entre a e b (abre e fecha, nunca robótico) */
export const speak = (t, a, b, rate = 11) => (t < a || t > b ? 0 : clamp(0.25 + 0.75 * Math.abs(Math.sin(t * rate + noise(t * 3, 4) * 2)) * (0.6 + 0.4 * noise(t * 7, 9))) * smooth((t - a) / 0.08) * smooth((b - t) / 0.08));

/* ---------- menina v2 ---------- */
const PJ = '#d9a23c', SHOE = '#e8e0d0', UP = 92, LO = 92;
/**
 * X, ground: posição no mundo (pés no chão). s: escala. P: pose (de track):
 *   hl, hr: alvo das mãos [x, y] no corpo (origem no pescoço; hl é a mão do lado esquerdo da tela)
 *   turn -1..1, tilt, look [x,y], brow, browUp, mouth, open, talk, crouch 0..1, lean (rad), sink (encolher)
 * feet: [{dx, y}] da caminhada (gait.at) ou nada (parada). vx: velocidade em px/s para a inércia.
 * prev: a mesma pose um pouco antes (para o cabelo e a cabeça atrasarem).
 */
export function girl2(g, X, ground, s, P, t, o = {}) {
  const cr = P.crouch || 0, br = Math.sin(t * (o.breath || 2.2)) * 2.5, vx = o.vx || 0, feet = o.feet;
  const walkBob = feet ? Math.abs(Math.sin((o.sig || 0) * Math.PI * 2)) * -10 : 0;
  g.save(); g.translate(X, ground); g.scale(s, s);
  // sombra no chão
  ellipse(g, 0, 0, 120, 16, 'rgba(0,0,0,0.25)', 0);
  g.translate(0, -478 + cr * 60 + walkBob);
  // pernas: quadril fixo no corpo, pé plantado no chão (o chão fica em +478 - descida)
  const gy = 478 - cr * 60 - walkBob;
  for (const [i, sd] of [[0, -1], [1, 1]]) {
    const f = feet ? feet[i] : { dx: 0, y: 0 }, fx = sd * 58 + clamp(f.dx / s, sd < 0 ? -90 : -20, sd < 0 ? 20 : 90), fy = gy - 16 - f.y * 40;
    const hip = [sd * 34, 250], knee = [lerp(hip[0], fx, 0.5) + sd * cr * 34, lerp(hip[1], fy, 0.5) - f.y * 6];
    limb(g, [hip, thru(hip, knee, [fx, fy - 10]), [fx, fy - 10]], 54, PJ, 6);
    shape(g, `M ${fx - 36} ${fy} C ${fx - 38} ${fy - 30} ${fx + 38} ${fy - 30} ${fx + 36} ${fy} C ${fx + 20} ${fy + 16} ${fx - 20} ${fy + 16} ${fx - 36} ${fy} Z`, SHOE, 6);
  }
  g.save(); g.translate(0, 250); g.rotate((P.lean || 0) + clamp(-vx * 0.00012, -0.05, 0.05) + (feet ? Math.sin((o.sig || 0) * Math.PI * 2) * 0.035 : 0)); g.translate(0, -250);
  girlBody(g, { ...P, bust: true }, t);
  const sh = (sd) => [sd * 70, 62 + (P.sink || 0) * 10];
  const arm = (sd, target, front) => {
    const S = sh(sd), Hd = reach(S, target, UP + LO - 2), E1 = ik2(S[0], S[1], Hd[0], Hd[1], UP, LO, 1), E2 = ik2(S[0], S[1], Hd[0], Hd[1], UP, LO, -1);
    // cotovelo de gente: sempre para baixo e para fora (nunca arqueado para cima/para dentro)
    const sc = (e) => e[1] + sd * e[0] * 0.6, E = sc(E1) >= sc(E2) ? E1 : E2;
    const dx = Hd[0] - E[0], dy = Hd[1] - E[1];
    return { s: sd, elbow: thru(S, E, Hd), hand: Hd, ang: P[sd < 0 ? 'hlAbs' : 'hrAbs'] ?? Math.atan2(dy, dx) + Math.PI / 2 + (P[sd < 0 ? 'hlAng' : 'hrAng'] || 0), front, pose: P[sd < 0 ? 'hlPose' : 'hrPose'], obj: o[sd < 0 ? 'hlObj' : 'hrObj'] };
  };
  const swing = feet ? Math.sin((o.sig || 0) * Math.PI * 2) * 26 : 0;
  const A = [arm(-1, P.hl || [-104 + swing, 236], P.hlFront), arm(1, P.hr || [104 - swing, 236], P.hrFront)];
  for (const a of A) if (!a.front) girlArm(g, a);
  // cabeça: inércia (atrasa quando o corpo anda ou gira) e cabelo balançando
  const lagX = clamp(-vx * 0.035, -14, 14), dTilt = (P.tilt || 0) - ((o.prev && o.prev.tilt) || 0), dTurn = (P.turn || 0) - ((o.prev && o.prev.turn) || 0);
  const sway = clamp(-dTilt * 4 - dTurn * 1.4 - vx * 0.0006 + Math.sin(t * 1.7) * 0.02, -0.35, 0.35);
  g.save(); g.translate((P.headX || 0) + lagX, -88 + Math.sin(t * 2.2) * 1.6 + (P.sink || 0) * 22 + br * 0.3);
  g.rotate((P.tilt || 0) + noise(t * 0.5, 2) * 0.012); girlHead(g, { ...P, sway, fringe: o.fringe || 'torta' }, t); g.restore();
  for (const a of A) if (a.front) girlArm(g, a);
  g.restore();
  g.restore();
}
/** converte um ponto do mundo para o sistema do corpo da menina (para a mão alcançar um objeto) */
export const toBody = (X, ground, s, wx, wy, crouch = 0) => [(wx - X) / s, (wy - ground) / s + 478 - crouch * 60];
