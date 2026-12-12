// capivara original, de lado, virada para +x. Origem no chão, entre as patas. Sem contorno: as juntas somem.
import { TAU, circle, oval, path, capsule, inside, clamp, lerp, rnd } from './flat.js';

export const SKINS = {
  dia: { base: '#c2572f', shade: '#8f3350', deep: '#6d2552', belly: '#ee9048', rim: '#ffbd5c', far: '#7d2c55', nose: '#4a1a4a', ear: '#f08a6a', eye: '#ffd23f' },
  noite: { base: '#5b3a9e', shade: '#41287c', deep: '#2f1c62', belly: '#7453bd', rim: '#8fb4ff', far: '#33206b', nose: '#1f0f44', ear: '#9a73d6', eye: '#c9d8ff' },
};

function foot(g, x, y, c, toe) {
  oval(g, x + 8, y - 12, 34, 14, c);
  for (const [dx, r] of [[-8, 11], [14, 12], [34, 10]]) circle(g, x + dx, y - 9, r, c);
  for (const dx of [2, 24]) capsule(g, [[x + dx, y - 12], [x + dx + 2, y - 3]], 3.5, toe);
}
/** passo de um pé: no apoio recua na mesma velocidade do corpo (não desliza); no balanço sobe e avança */
export function stepCycle(dist, stride, offset, duty) {
  const p = ((dist / stride + offset) % 1 + 1) % 1;
  if (p < duty) return { x: stride * duty * (0.5 - p / duty), y: 0, swing: 0 };
  const u = (p - duty) / (1 - duty), m = 1 - duty;
  // curva de Hermite: sai e chega com a mesma velocidade do apoio, sem tranco
  const h = (u * u * u - 2 * u * u + u) * (-stride * m) + (-2 * u * u * u + 3 * u * u) * (stride * duty) + (u * u * u - u * u) * (-stride * m) - stride * duty / 2;
  return { x: h, y: Math.sin(u * Math.PI), swing: Math.sin(u * Math.PI) };
}
export const STRIDE = 150, DUTY = 0.64;
/** gait: { d: distância andada em unidades do modelo, amp 0..1 } */
function leg(g, hipX, hipY, footX, c, toe, w, gait, off, bend, bob) {
  const plan = gait && gait.feet && gait.feet[off];
  const amp = plan ? 1 : gait ? gait.amp : 0, st = plan || (gait ? stepCycle(gait.d, gait.stride || STRIDE, off, DUTY) : { x: 0, y: 0, swing: 0 });
  const fx = footX + st.x * amp, fy = -st.y * 38 * amp, hy = hipY + bob;
  const kx = (hipX + fx) / 2 - 6 + st.swing * bend * amp, ky = (hy + fy - 22) / 2;
  capsule(g, [[hipX, hy], [kx, ky], [fx, fy - 22]], w, c);
  g.save(); g.translate(fx, fy); g.rotate(st.swing * 0.42 * amp); foot(g, 0, 0, c, toe); g.restore();
}

/** o: { gait {d, amp}, headLag, earLag, jiggle, yawn 0..1, headUp, lie 0..1 (deitada), drink 0..1, blink 0..1, ear (rad), sniff (rad), mouth 0..1, look } */
export function capy(g, x, y, s, o = {}, t = 0) {
  const C = o.skin || SKINS.dia, seed = o.seed || 0;
  const breath = Math.sin(t * 2.4 + seed) * 0.5 + 0.5;
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
  oval(g, 10, 2, 250, 24, o.shadow || 'rgba(40,10,70,0.28)');
  const lie = clamp(o.lie || 0), down = 52 * lie;
  const G = o.gait && (o.gait.amp > 0.01 || o.gait.feet) ? o.gait : null, ph = G ? (G.d / (G.stride || STRIDE)) * TAU : 0;
  // o corpo sobe e desce duas vezes por ciclo; as patas continuam no chão
  const bob = G ? (-Math.abs(Math.sin(ph)) * 9 + 4) * G.amp : 0, jig = o.jiggle || 0, pitch = G ? Math.sin(ph * 2 + 0.6) * 0.012 * G.amp : 0;
  // patas de trás (tom mais frio e escuro: separa a profundidade)
  if (lie < 0.5) { leg(g, -92, -130, -68, C.far, C.deep, 46, G, 0.5, -16, bob); leg(g, 112, -128, 150, C.far, C.deep, 38, G, 0.75, 24, bob); }
  g.save(); g.translate(0, down + bob); g.rotate(pitch);
  const lift = breath * 5 - jig * 0.5;
  const body = new Path2D(`M -214 -150 C -226 ${-252 - lift} -120 ${-296 - lift} -26 ${-278 - lift} C 54 ${-262 - lift} 108 ${-262 - lift} 168 -232 C 222 -202 224 -134 188 -102 C 140 -62 40 ${-58 + lift} -56 ${-62 + lift} C -146 -58 -208 -84 -214 -150 Z`);
  g.fillStyle = C.base; g.fill(body);
  inside(g, body, () => {
    oval(g, -150, -120, 130, 108, C.shade, -0.2);                           // anca
    oval(g, 40, -50 + jig, 200, 62 + breath * 6 + Math.abs(jig) * 0.4, C.belly, -0.03);                  // barriga
    oval(g, -178, -86, 96, 58, C.deep, -0.35);
    capsule(g, [[-192, -214], [-132, -284 - lift], [-34, -272 - lift]], 15, C.rim); // fio de luz no dorso
    capsule(g, [[6, -268 - lift], [64, -252 - lift], [122, -250 - lift]], 11, C.rim);
    for (let i = 0; i < 16; i++) { const fx = -170 + rnd(seed + i) * 300, fy = -238 + rnd(seed + i + 30) * 120; capsule(g, [[fx, fy], [fx - 15, fy + 5]], 6, i % 3 ? C.shade : C.rim); }
  });
  // patas da frente (em pé) ou recolhidas (deitada)
  oval(g, -118, -122, 66, 74, C.shade, -0.25);
  if (lie < 0.5) { g.save(); g.rotate(-pitch); g.translate(0, -down - bob); leg(g, -128, -104, -128, C.shade, C.deep, 56, G, 0, -16, bob); leg(g, 92, -126, 100, C.base, C.deep, 46, G, 0.25, 24, bob); g.restore(); oval(g, -128, -142, 40, 42, C.shade); }
  capsule(g, [[-150, -196], [-92, -192], [-70, -140]], 8, C.base);

  // pescoço + cabeça giram a partir do peito
  const drink = clamp(o.drink || 0);
  const up = o.headUp || 0, nod = G ? Math.sin(ph * 2 - 1.1) * G.amp : 0, lag = o.headLag || 0;
  const hx = lerp(212, 258, drink) + lag * 60, hy = lerp(-268, -112, drink) + nod * 7 - up * 16 + Math.abs(lag) * 22;
  const ha = lerp(-0.03, 0.62, drink) + (o.sniff || 0) + Math.sin(t * 1.3 + seed) * 0.018 + nod * 0.035 + lag * 0.42 - up * 0.14;
  capsule(g, [[112, -184], [lerp(170, 206, drink), lerp(-244, -190, drink)], [hx - 34, hy + 8]], 112, C.base);
  g.save(); g.translate(hx, hy); g.rotate(ha); const k = o.head || 1; g.scale(k, k);
  const ear = (o.ear || 0) + (o.earLag || 0) + (G ? Math.sin(ph * 2 - 2.2) * 0.14 * G.amp : 0) + (o.yawn || 0) * 0.35;
  // orelha de trás
  g.save(); g.translate(-34, -66); g.rotate(-0.35 - ear * 0.6); oval(g, 0, -18, 19, 25, C.far); g.restore();
  const head = new Path2D('M -86 -22 C -80 -76 -24 -88 28 -78 C 76 -70 130 -56 146 -26 C 162 6 150 52 112 60 C 70 70 16 68 -24 58 C -72 46 -92 16 -86 -22 Z');
  g.fillStyle = C.base; g.fill(head);
  inside(g, head, () => {
    oval(g, 10, 66, 120, 36, C.belly, -0.04);
    oval(g, 138, 0, 46, 66, C.shade);                                   // focinho quadrado
    capsule(g, [[-70, -52], [-16, -82], [50, -70]], 13, C.rim);
    capsule(g, [[62, -66], [104, -56], [132, -38]], 9, C.rim);
  });
  const yawn = clamp(o.yawn || 0);
  if (yawn > 0.03) {
    const hinge = [58, 30], A = yawn * 0.62, rot = (px, py) => { const dx = px - hinge[0], dy = py - hinge[1]; return [hinge[0] + dx * Math.cos(A) - dy * Math.sin(A), hinge[1] + dx * Math.sin(A) + dy * Math.cos(A)]; };
    const tip = rot(142, 34), low = rot(118, 66), rear = rot(60, 64);
    const gape = new Path2D(`M ${hinge[0]} ${hinge[1]} Q 104 16 148 20 L ${tip[0]} ${tip[1]} Q ${(hinge[0] + tip[0]) / 2} ${(hinge[1] + tip[1]) / 2 + 6} ${hinge[0]} ${hinge[1]} Z`);
    g.fillStyle = '#4a0f2e'; g.fill(gape);
    inside(g, gape, () => { const m = rot(102, 36); oval(g, m[0], m[1], 38, 13, '#e0607a', A * 0.8); });
    for (const dx of [126, 138]) { g.fillStyle = '#fff2d6'; g.beginPath(); g.roundRect(dx - 5, 21, 10, 11 + 8 * yawn, 4); g.fill(); }
    path(g, `M ${hinge[0] - 12} ${hinge[1] + 4} Q ${(hinge[0] + tip[0]) / 2} ${(hinge[1] + tip[1]) / 2 + 8} ${tip[0]} ${tip[1]} Q ${low[0] + 18} ${low[1] - 4} ${low[0]} ${low[1]} Q ${rear[0]} ${rear[1] + 6} ${hinge[0] - 16} ${hinge[1] + 24} Z`, C.belly);
    capsule(g, [[hinge[0], hinge[1] + 2], [(hinge[0] + tip[0]) / 2, (hinge[1] + tip[1]) / 2 + 9], tip], 6, C.deep);
  }
  oval(g, 140, -22, 17, 11, C.nose, 0.5); oval(g, 108, -40, 7, 4.5, C.nose, 0.3);
  const mouth = clamp(o.mouth || 0);
  if (yawn <= 0.03) capsule(g, [[142, 28], [114, 38 + mouth * 8], [86, 30]], 5.5, C.deep);
  capsule(g, [[142, 6], [143, yawn > 0.03 ? 19 : 27]], 4.5, C.deep);
  for (const [wx, wy] of [[106, 14], [118, 20], [104, 25]]) circle(g, wx, wy, 3, C.deep);
  // olho: anéis concêntricos + pálpebra da cor da pele
  const ex = 22, ey = -34, blink = clamp(o.blink || 0), lx = (o.look || 0) * 3;
  circle(g, ex, ey, 26, C.deep);
  if (blink < 0.85) {
    circle(g, ex + 1, ey, 19, C.eye); circle(g, ex + 3 + lx, ey, 13, '#2a0f3d'); circle(g, ex - 2 + lx, ey - 5, 5, '#ffffff'); circle(g, ex + 8 + lx, ey + 5, 2.4, '#ffffff');
    if (blink > 0.02) { const clip = new Path2D(); clip.arc(ex, ey, 26, 0, TAU); inside(g, clip, () => { const yb = ey - 30 + 46 * blink; path(g, `M ${ex - 30} ${ey - 40} L ${ex + 30} ${ey - 40} L ${ex + 30} ${yb} Q ${ex} ${yb + 19} ${ex - 30} ${yb} Z`, C.base); capsule(g, [[ex - 24, yb + 1], [ex, yb + 11], [ex + 24, yb + 1]], 4, C.rim); }); }
  } else capsule(g, [[ex - 15, ey], [ex, ey + 9], [ex + 15, ey]], 5.5, C.rim);
  // orelha da frente
  g.save(); g.translate(-52, -58); g.rotate(-0.12 - ear); oval(g, 0, -20, 24, 31, C.base); oval(g, 2, -19, 12, 19, C.ear); capsule(g, [[-14, -34], [-2, -47], [12, -38]], 6, C.rim); g.restore();
  g.restore();
  g.restore();
  if (lie >= 0.5) { for (const [px, c] of [[-150, C.shade], [96, C.base]]) { capsule(g, [[px - 6, -22], [px + 56, -16]], 34, c); foot(g, px + 52, 0, c, C.deep); } }
  g.restore();
}
/** piscada automática: 0 aberto, 1 fechado */
export const spring = (t, at, amp, freq = 18, decay = 5) => (t < at ? 0 : amp * Math.exp(-(t - at) * decay) * Math.sin((t - at) * freq));
export const blinkAt = (t, seed) => { const slot = Math.floor((t + seed) / 2.7), at = slot * 2.7 - seed + 0.5 + rnd(slot + seed * 7) * 1.6; return clamp(1 - Math.abs(t - at) / 0.09); };
