// Capítulos 1 e 2: o amanhecer em Hell Creek e o mundo do fim do Cretáceo (0 a ~95 s).
import { W, H, clamp, lerp, smooth, ease, seg, back, rnd, TAU, circle, oval, path, capsule, inside, vgrad, glow, box, view, cloud, dragonfly, bush, leaf, rock } from './flat.js';
import { line, CAPS } from './timeline.js';
import { gaitPlan, easedPath } from './gait.js';
import { trex, edmonto, trike, mammal, bird, blinkAt, tint, TREX, EDMO } from './dinos.js';
import { valley, PAL, broadleaf, log, fernClump } from './world.js';
import { flyer, solid, scenery, show } from './check.js';
import { titleCard, placeTag, speciesCard, pill, inout } from './ui.js';
import { roar } from './cap3.js';

/* ---------- utilidades ---------- */
/** instante em que uma expressão começa a ser dita dentro da fala (proporcional ao texto) */
export const say = (id, phrase) => { const l = line(id), i = phrase ? l.txt.indexOf(phrase) : 0; return l.a + (l.b - l.a) * Math.max(0, i) / l.txt.length; };
/** câmera por quadros-chave [t, cx, cy, z] (centro do quadro no mundo, profundidade 1), velocidade contínua */
export function camAt(keys, t) {
  const n = keys.length; let v;
  if (t <= keys[0][0]) v = keys[0].slice(1); else if (t >= keys[n - 1][0]) v = keys[n - 1].slice(1);
  else {
    let i = 0; while (t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
    const slope = (j, k) => { if (j <= 0 || j >= n - 1) return 0; const p = (keys[j][k] - keys[j - 1][k]) / (keys[j][0] - keys[j - 1][0]), q = (keys[j + 1][k] - keys[j][k]) / (keys[j + 1][0] - keys[j][0]); return p * q <= 0 ? 0 : (p + q) / 2; };
    v = [1, 2, 3].map((k) => (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * slope(i, k) + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * h * slope(i + 1, k));
  }
  return { x: v[0] - W / 2 + Math.sin(t * 0.9) * 3, y: v[1] - H / 2 + Math.sin(t * 1.2) * 2, z: v[2] };
}
/** enquadramentos da câmera virtual: divide [a, b] em trechos de no máximo 'max' segundos, alternando os quadros */
export function autoViews(a, b, frames, max = 4.6) { const n = Math.max(frames.length, Math.ceil((b - a) / max)), d = (b - a) / n; return Array.from({ length: n }, (_, i) => [a + i * d, ...frames[i % frames.length]]); }
/** vários ângulos de câmera na mesma cena: setups = [[tInício, keys], ...]; corte seco entre eles */
export function camCuts(setups, t) { let k = setups[0][1]; for (const [ts, keys] of setups) if (t >= ts) k = keys; return camAt(k, t); }
/** converte um ponto desenhado na profundidade d para o centro de câmera que o centraliza com zoom aparente zd */
export const aim = (x, y, d, zd) => [W / 2 + (x - W / 2) / d, H / 2 + (y - H / 2) / d, 1 + (zd - 1) / d];
export const ripples = (g, x, y, t, w, seed = 0) => { for (let i = 0; i < 3; i++) { const k = ((t * 0.7 + i / 3 + seed) % 1); g.globalAlpha = (1 - k) * 0.8; g.lineWidth = 3; g.strokeStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, w * (0.4 + k * 0.9), w * (0.08 + k * 0.12), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; };
const smallBird = (g, id, x, y, s, t, facing, P) => { flyer(id, x, y, facing); bird(g, x, y, { s, facing, flap: t * 3.2 + rnd(s * 100), P }, t); };
/** libélula voando numa curva; o corpo sempre aponta para onde ela vai */
function dfly(g, id, pathFn, t, s) {
  const [x, y] = pathFn(t), [x2, y2] = pathFn(t + 0.03), fc = x2 >= x ? 1 : -1;
  flyer(id, x, y, fc); g.save(); g.translate(x, y); g.scale(fc, 1); dragonfly(g, 0, 0, s, t, clamp(Math.atan2(y2 - y, Math.abs(x2 - x)), -0.5, 0.5)); g.restore();
}
const trexGait = (path, t0, t1, s) => gaitPlan({ path, t0, t1, legs: [0, 0.5], stride: (v) => s * clamp(150 + 0.95 * v / s, 170, 600), duty: (v) => (v / s > 420 ? 0.5 : 0.62), maxSwing: 0.5, settleGap: 0.3, settleDur: 0.28 });
const quadGait = (path, t0, t1, s, base = 130) => gaitPlan({ path, t0, t1, legs: [0, 0.25, 0.5, 0.75], stride: (v) => s * clamp(base + 0.8 * v / s, base, 420), duty: () => 0.66, maxSwing: 0.42, settleGap: 0.14 });

/* ---------- 1. abertura: gancho no T. rex, cortes a cada 3–5 s, céu com a "estrela" que se move; título ---------- */
function abertura() {
  const V = valley('dawn', PAL.dawn), P = PAL.dawn;
  const a = 0, b = line('2.1').a - 0.9, l11 = line('1.1'), l12 = line('1.2'), l13 = line('1.3');
  // rei de perto, na margem de cá (x 2400), e um segundo tiranossauro saindo da mata na outra margem
  const R1 = { x: 2400, y: 1000, s: 0.5 }, eye1 = [R1.x + 547 * R1.s - 50, R1.y - 590 * R1.s + 8];
  const tFar = say('1.2', 'Do outro lado'), farPath = easedPath(tFar - 1.0, tFar + 7, 360, 1.0, 1.2), farG = trexGait(farPath, tFar - 1.5, tFar + 8, 0.17);
  // manada atravessando o rio (na água rasa, na frente da outra margem)
  const t13 = l13.a, herd = [0, 1, 2, 3, 4].map((i) => ({ x0: -400 - i * 360, lane: 884 + (i % 2) * 14, s: 0.24 - (i % 2) * 0.02 }));
  const herdPath = easedPath(t13 - 2.2, t13 + 9, 1500, 0.8, 1.0), herdG = herd.map((h) => quadGait(herdPath, t13 - 3, t13 + 10, h.s));
  const tRoar = 2.0, tLook = say('1.3', 'E nenhum') - 0.2, tSky = say('1.3', 'E nenhum') + 1.6, tTitle = l13.b - 0.1;
  const farAim = (t) => { const st = farG.at(t); return aim(150 + st.d + 60, 766 - 60, 0.6, 2.4); };
  const fa = farAim(tFar), fb = farAim(tFar + 4.8);
  const S = [
    [0, [[0, eye1[0], eye1[1], 4.8], [1.6, eye1[0] - 10, eye1[1] + 4, 4.4]]],                                  // olho abre no escuro
    [1.6, [[1.6, R1.x + 260, R1.y - 330, 1.85], [5.2, R1.x + 230, R1.y - 300, 2.0]]],                          // rugido, câmera baixa
    [5.2, [[5.2, 300, 600, 0.95], [10.0, 1500, 640, 1.0]]],                                                   // panorâmica do rio ao nascer do sol
    [10.0, [[10.0, 560, 880, 1.5], [14.6, 900, 870, 1.5]]],                                                    // entre as samambaias
    [14.6, [[14.6, fa[0], fa[1], fa[2]], [19.6, fb[0], fb[1], fb[2]]]],                                       // teleobjetiva: o outro rei
    [19.6, [[19.6, -560, 860, 1.22], [24.4, 260, 860, 1.26]]],                                                  // a manada atravessa o rio
    [24.4, [[24.4, 960, 560, 0.9], [28.2, 1060, 520, 0.92]]],                                                  // o vale inteiro, nuvens em tempo acelerado
    [28.2, [[28.2, R1.x + 280, R1.y - 360, 2.3], [30.0, R1.x + 290, R1.y - 380, 2.45]]],                       // o rei olha para cima
    [30.0, [[30.0, 1150, 420, 1.1], [b, 1150, 160, 1.2]]],                                                     // a câmera sobe para o céu
  ];
  const star = (t) => [1500 - (t - a) * 6, 140 + (t - a) * 2.2];
  return {
    id: 'abertura', a, b, cuts: S.map((s) => s[0]),
    draw(g, t) {
      const cam = camCuts(S, t), timelapse = t >= 24.4 && t < 28.2 ? (t - 24.4) * 12 : 0;
      V.back(g, cam, t + timelapse, {
        sunX: 1180, sunY: lerp(720, 430, smooth(t / 34)),
        flock: (g) => {
          for (let i = 0; i < 7; i++) { const x = -400 + (t - 3 - i * 0.35) * 70 + rnd(i) * 200, y = 300 + (i % 3) * 40 + rnd(i + 3) * 40; smallBird(g, 'ave' + i, x, y, 0.32, t, 1, tint({ base: '#3a1a6a', shade: '#2a1050', belly: '#5a2a7a', wing: '#24104a', beak: '#5a2a7a', leg: '#2a1050', eye: '#000000', deep: '#1a0a30', rim: '#6a3a8a', crest: '#3a1a6a' }, '#ff8aa0', 0.15)); }
          // a "estrela" que se move devagar: o asteroide, ainda longe
          const [sx, sy] = star(t), tw = 0.7 + 0.3 * Math.sin(t * 7); glow(g, sx, sy, 40, '255,240,220', 0.8 * tw); circle(g, sx, sy, 4, '#ffffff'); g.globalAlpha = 0.5; capsule(g, [[sx, sy], [sx + 40, sy - 14]], 2, '#ffe8d0'); g.globalAlpha = 1;
        },
        farBank: (g) => {
          const st = farG.at(t);
          trex(g, 150 + st.d, 766, { s: 0.17, st, P: tint(TREX, P.hill, 0.25), id: 'rex-longe', lane: 766, shadow: false, blink: blinkAt(t, 5), head: Math.sin(t * 0.7) * 0.1 + (t > tFar + 3 ? 0.15 : 0), look: 1 }, t);
        },
      });
      view(g, cam, 0.85); for (let i = 0; i < 6; i++) { g.globalAlpha = 0.18; capsule(g, [[-800 + i * 700 + Math.sin(t * 0.2 + i) * 80, 800 + i * 18], [-300 + i * 700 + Math.sin(t * 0.2 + i) * 80, 800 + i * 18]], 40, '#ffd0e0'); } g.globalAlpha = 1;
      // a manada dentro da água rasa, com ondinhas e respingos
      view(g, cam, 1);
      herd.forEach((h, i) => { const s2 = herdG[i].at(t), x = h.x0 + s2.d; ripples(g, x + 30, h.lane + 4, t, 70, i * 0.3); edmonto(g, x, h.lane, { s: h.s, st: s2, P: tint(EDMO, '#ff9ab0', 0.12), neck: -0.1 + 0.1 * Math.sin(t + i), id: 'manada' + i, lane: h.lane, shadow: false, seed: i }, t); });
      V.bank(g, cam, t, { bankY: 960, ferns: [[380, 1000, 150, 1], [520, 1010, 120, 2], [1420, 990, 160, 3], [1560, 1000, 130, 4], [2150, 995, 150, 5]], horsetails: [[860, 140, 5], [890, 170, 6], [1300, 150, 7]], bushes: [[300, 990, 90, 2], [1900, 980, 100, 3], [3000, 985, 110, 4]] });
      view(g, cam, 1);
      const r = roar(t, tRoar, 2.4), look = smooth(clamp((t - tLook) / 0.8));
      trex(g, R1.x, R1.y, { s: R1.s, id: 'rei', lane: R1.y, blink: t < 0.7 ? 1 - smooth(clamp((t - 0.35) / 0.35)) : blinkAt(t, 2), look: 0.6, jaw: r.jaw, head: r.head + look * 0.55 + Math.sin(t * 0.8) * 0.03, arms: r.arms, crouch: r.crouch, lean: r.lean, breathe: 1.4 }, t);
      if (t > tRoar && t < tRoar + 2.6) for (let i = 0; i < 8; i++) { const q = ((t - tRoar) * 0.8 + rnd(i)) % 1; g.save(); g.translate(R1.x + 400 + rnd(i + 2) * 300, R1.y - 700 + q * 600); g.rotate(t * 3 + i); path(g, 'M -10 0 Q 0 -7 10 0 Q 0 7 -10 0 Z', P.leaf); g.restore(); }
      dfly(g, 'libelula1', (tt) => [700 + tt * 18 + Math.sin(tt * 1.7) * 160, 880 + Math.sin(tt * 2.3) * 40], t, 0.9);
      // samambaias que passam rente à lente (o "você está no meio das samambaias")
      view(g, cam, 1.25); for (const [x, sc, sd] of [[420, 260, 11], [700, 300, 12], [980, 240, 13], [1250, 280, 14]]) fernClump(g, x, 1110, sc, P.front, P.front2, t, sd);
      V.front(g, cam, t, { frame: 'top', leaves: 8 });
      // abre do preto
      if (t < 1.0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(0,0,0,${1 - smooth(t / 1.0)})`; g.fillRect(0, 0, W, H); }
      titleCard(g, t, tTitle, b - 0.1, 'O ÚLTIMO DIA DOS DINOSSAUROS', '66 milhões de anos atrás');
    },
  };
}

/* ---------- 2.1 hoje x Cretáceo: uma cortina que revela o passado ---------- */
function badlands(g, cam, t) {
  view(g, cam, 0.05); g.fillStyle = vgrad(g, -400, 800, ['#2a8ee8', '#6cc6f4', '#cdeefa']); g.fillRect(-1600, -600, 5000, 1700);
  view(g, cam, 0.12); [[200, 180, 1, 5], [1100, 120, 1.3, 7], [1800, 220, 0.9, 6]].forEach(([x, y, s, v]) => cloud(g, x + t * v, y, s, '#f2fbff', '#ffffff'));
  const butte = (y, amp, c1, stripes, seed, x0 = -1600, x1 = 3600) => {
    let d = `M ${x0} ${H + 600} L ${x0} ${y}`; for (let x = x0; x <= x1; x += 60) { const k = Math.abs(Math.sin((x + seed * 77) / 520)); d += ` L ${x} ${y - (k > 0.55 ? amp : amp * k * 1.4)}`; }
    const p = path(g, d + ` L ${x1} ${H + 600} Z`, c1); inside(g, p, () => stripes.forEach(([yy, h, c]) => { g.fillStyle = c; g.fillRect(x0, yy, x1 - x0, h); }));
  };
  view(g, cam, 0.3); butte(640, 170, '#d9a07a', [[560, 18, '#c88a6a'], [600, 14, '#e8c0a0'], [630, 30, '#b87a5a']], 1);
  view(g, cam, 0.6); butte(760, 230, '#e0905a', [[600, 24, '#c96a4a'], [650, 16, '#f2c08a'], [690, 30, '#a85a46'], [740, 18, '#f0d0a0']], 5);
  view(g, cam, 1); path(g, `M -1600 900 C 0 880 900 910 1800 890 C 2600 876 3200 900 3600 890 L 3600 1800 L -1600 1800 Z`, '#e9c08a');
  for (let i = 0; i < 80; i++) { const x = -1200 + rnd(i) * 4400, y = 900 + rnd(i + 5) * 260, r = 14 + rnd(i + 2) * 26; bush(g, x, y, r, '#8a9a6a', '#b0bf86', i); }
}
function hojeAntes() {
  const V = valley('day', PAL.day), a = line('2.1').a - 0.9, cut = say('2.1', 'Mas aqui'), b = line('2.2').a - 0.6;
  const KEYS = [[a, 760, 620, 1.05], [b, 1160, 640, 1.12]];
  return {
    id: 'hoje-antes', a, b, tin: { kind: 'fade', dur: 0.9 }, views: [[a, 960, 540, 1], [a + 4.2, 700, 620, 1.4], [cut - 0.4, 960, 540, 1], [cut + 3.2, 1250, 640, 1.4], [b - 2.2, 900, 560, 1.1]],
    draw(g, t) {
      const cam = camAt(KEYS, t), k = smooth(clamp((t - cut) / 1.6)), xw = lerp(-60, W + 60, k);
      // passado (à direita da cortina) e presente (à esquerda)
      if (xw > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, xw, H); g.clip();
        V.back(g, cam, t, { sunX: 1400, sunY: 230 }); V.bank(g, cam, t, { ferns: [[400, 980, 140, 1], [1500, 970, 150, 2]], bushes: [[100, 980, 90, 4], [1800, 970, 100, 5]] }); V.front(g, cam, t, { leaves: 6, frame: 'top' });
        g.restore(); }
      if (xw < W) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(xw, 0, W - xw, H); g.clip(); badlands(g, cam, t); g.restore(); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (k > 0 && k < 1) { g.fillStyle = '#fff6e0'; g.fillRect(xw - 6, 0, 12, H); glowLine(g, xw); }
      placeTag(g, t, a + 1.2, cut - 0.2, 'Hell Creek, Montana', 'hoje');
      placeTag(g, t, cut + 1.6, b - 0.2, 'Hell Creek', '66 milhões de anos atrás', '#ff2f6d');
    },
  };
}
const glowLine = (g, x) => { const gr = g.createLinearGradient(x - 60, 0, x + 60, 0); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.5, 'rgba(255,240,200,0.6)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(x - 60, 0, 120, H); };

/* ---------- 2.2 o planeta quente e o dia mais curto ---------- */
const CONT = [
  [[-150, 65], [-120, 70], [-90, 72], [-60, 60], [-65, 40], [-85, 25], [-100, 18], [-110, 30], [-125, 45], [-140, 55]],
  [[-80, 10], [-55, 5], [-35, -10], [-40, -30], [-60, -50], [-72, -40], [-76, -15]],
  [[-15, 30], [25, 32], [40, 10], [38, -20], [20, -38], [5, -20], [-10, 5]],
  [[0, 45], [20, 50], [35, 45], [25, 38], [5, 40]],
  [[40, 50], [80, 60], [130, 65], [150, 50], [130, 30], [100, 25], [70, 35], [50, 40]],
  [[60, -20], [75, -15], [78, -30], [65, -35]],
  [[-60, -68], [0, -66], [60, -60], [120, -48], [150, -44], [150, -60], [100, -74], [0, -80], [-60, -80]],
];
export function globe(g, cx, cy, R, rot, t) {
  glow(g, cx, cy, R * 1.5, '120,220,255', 0.5, false);
  const sea = new Path2D(); sea.arc(cx, cy, R, 0, TAU);
  g.fillStyle = vgrad(g, cy - R, cy + R, ['#3fd6ff', '#1b8ee8', '#1550c0']); g.fill(sea);
  inside(g, sea, () => {
    for (const C of CONT) {
      const pts = C.map(([lo, la]) => { const l = (lo + rot) * Math.PI / 180, p = la * Math.PI / 180; return [cx + R * Math.cos(p) * Math.sin(l), cy - R * Math.sin(p), Math.cos(l)]; });
      if (pts.every((p) => p[2] < 0.05)) continue;
      const d = 'M ' + pts.map((p) => (p[2] < 0 ? [cx + Math.sign(p[0] - cx) * Math.sqrt(Math.max(0, R * R - (p[1] - cy) ** 2)), p[1]] : p).slice(0, 2).join(' ')).join(' L ') + ' Z';
      path(g, d, '#3fc46a'); g.save(); g.translate(-6, 6); path(g, d, 'rgba(10,80,60,0.25)'); g.restore();
    }
    for (let i = 0; i < 6; i++) { const x = cx - R + ((i * 260 + t * 40 + rnd(i) * 200) % (2 * R + 200)) - 100, y = cy - R * 0.6 + i * R * 0.22; capsule(g, [[x, y], [x + 120, y]], 16, 'rgba(255,255,255,0.75)'); }
    g.fillStyle = vgrad(g, cy - R, cy + R, ['rgba(255,255,255,0.18)', 'rgba(0,0,40,0)', 'rgba(0,0,60,0.35)']); g.fill(sea);
    path(g, `M ${cx + R * 0.2} ${cy - R} A ${R} ${R} 0 0 1 ${cx + R * 0.2} ${cy + R} A ${R * 1.15} ${R} 0 0 0 ${cx + R * 0.2} ${cy - R} Z`, 'rgba(0,0,50,0.3)');
  });
}
function relogio() {
  const a = line('2.2').a - 0.6, b = line('2.3').a - 0.6, tDia = say('2.2', 'a Terra gira');
  return {
    id: 'planeta', a, b, tin: { kind: 'iris', dur: 0.8 }, views: [[a, 960, 540, 1.2], [a + 3.6, 720, 480, 1.6], [tDia + 0.3, 960, 540, 1], [tDia + 3.8, 1360, 600, 1.6], [tDia + 7.6, 980, 560, 1.1]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#14044a', '#22137a', '#1638b8', '#0b7de0']); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 160; i++) { g.globalAlpha = 0.4 + 0.5 * Math.max(0, Math.sin(t * 2 + i)); circle(g, rnd(i + 7) * W, rnd(i + 99) * H, 1 + rnd(i) * 2.2, i % 5 ? '#b8a6ff' : '#7ff0ff'); } g.globalAlpha = 1;
      const u = smooth(clamp((t - a) / 1.2)), gx = lerp(W / 2, 640, smooth(clamp((t - tDia + 0.5) / 1.2)));
      g.save(); g.translate(gx, 540); g.scale(lerp(0.6, 1, u), lerp(0.6, 1, u)); g.rotate(-0.15); globe(g, 0, 0, 300, t * 34, t); g.restore();
      pill(g, t, a + 1.8, b - 0.3, 'quase sem gelo nos polos', gx, 170, '#ff2f6d', 40);
      // relógio de 24 h: o arco enche até 23 h 30
      const k = clamp((t - tDia - 0.4) / 3.2), cx = 1360, cy = 560, R = 250;
      if (t > tDia - 0.2) {
        const v = smooth(clamp((t - tDia + 0.2) / 0.6)); g.globalAlpha = v;
        g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(cx, cy, R + 34, 0, TAU); g.stroke();
        g.font = '400 30px Poppins'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText('hoje: 24 h', cx, cy - R - 54);
        for (let i = 0; i < 24; i++) { const an = -Math.PI / 2 + i / 24 * TAU; capsule(g, [[cx + Math.cos(an) * (R - 22), cy + Math.sin(an) * (R - 22)], [cx + Math.cos(an) * (R - 6), cy + Math.sin(an) * (R - 6)]], i % 6 ? 4 : 8, '#ffffff'); }
        const end = -Math.PI / 2 + ease(k) * (23.5 / 24) * TAU;
        g.lineWidth = 30; g.lineCap = 'round'; g.strokeStyle = '#ffd24a'; g.beginPath(); g.arc(cx, cy, R - 60, -Math.PI / 2, end); g.stroke();
        circle(g, cx + Math.cos(end) * (R - 60), cy + Math.sin(end) * (R - 60), 22, '#fff6e0');
        const hrs = ease(k) * 23.5, hh = Math.floor(hrs), mm = Math.floor((hrs - hh) * 60 / 5) * 5;
        g.font = '700 76px Poppins'; g.fillStyle = '#ffffff'; g.textBaseline = 'middle'; g.fillText(`${hh}h${String(mm).padStart(2, '0')}`, cx, cy - 6);
        g.font = '400 30px Poppins'; g.fillStyle = '#ffe9b0'; g.fillText('duração de um dia', cx, cy + 330);
        g.globalAlpha = 1;
      }
      pill(g, t, tDia + 4.2, b - 0.3, 'cerca de 372 dias por ano', 1360, 940, '#8b2cff', 36);
    },
  };
}

/* ---------- 2.3 e 2.4: a margem, a manada e o tricerátopo ---------- */
function margem() {
  const V = valley('day', PAL.day), a = line('2.3').a - 0.6, b = line('2.5').a - 0.4, tT = line('2.4').a;
  // filhote e mãe entrando pela esquerda, andando
  const S = 0.3, walkM = easedPath(a - 0.5, a + 7, 980, 0.6, 1.3), gM = quadGait(walkM, a - 1, a + 9, S), gJ = quadGait((t) => walkM(t - 0.35), a - 1, a + 9.4, 0.17, 150);
  const mx = (t) => -380 + walkM(t);
  const SET = [
    [a, [[a, 1040, 800, 1.26], [a + 3.2, 1100, 800, 1.3]]],                                   // a margem inteira
    [a + 3.2, [[a + 3.2, mx(a + 3.2) + 20, 960, 1.7], [a + 6.2, mx(a + 6.2) + 60, 960, 1.75]]],  // mãe e filhote chegando
    [a + 6.2, [[a + 6.2, 1500, 760, 1.75], [a + 8.2, 1490, 740, 1.85]]],                       // de pé, puxando galhos
    [a + 8.2, [[a + 8.2, 950, 880, 1.9], [tT - 0.2, 980, 880, 2.0]]],                          // bebendo, de perto
    [tT - 0.2, [[tT - 0.2, 2420, 840, 1.45], [tT + 3.6, 2560, 840, 1.5]]],                      // o tricerátopo
    [tT + 3.6, [[tT + 3.6, 2740, 900, 2.3], [b, 2760, 900, 2.4]]],                             // a cabeça e o bico de perto
  ];
  const branch = [1580, 600];
  return {
    id: 'margem', a, b, tin: { kind: 'trunk', dur: 1.1 }, cuts: SET.map((s) => s[0]),
    draw(g, t) {
      const cam = camCuts(SET, t);
      V.back(g, cam, t, { sunX: 1500, sunY: 210 });
      V.bank(g, cam, t, { ferns: [[260, 960, 120, 1], [2740, 975, 150, 7], [2840, 980, 120, 8], [3060, 975, 140, 9]], horsetails: [[2300, 120, 3], [2330, 150, 4]], bushes: [[-160, 970, 100, 4], [2000, 965, 80, 5]], rocks: [[1900, 965, 130, 80]] });
      if (scenery()) solid('pedra', 1835, 1965, 965);
      view(g, cam, 1);
      // árvore com flor na margem: o edmontossauro de pé arranca ramos dela
      broadleaf(g, 1700, 960, 520, PAL.day.tree2, PAL.day.tree3, PAL.day.flower2, PAL.day.trunk, PAL.day.flower, 17, t);
      if (scenery()) solid('arvore', 1675, 1725, 960);
      // dois bebendo dentro da água rasa, com ondinhas
      const drink1 = 0.75 + 0.25 * Math.sin(t * 0.6), drink2 = 0.8 + 0.2 * Math.sin(t * 0.5 + 2);
      ripples(g, 700 + 196, 912, t, 60, 0.2); edmonto(g, 700, 910, { s: S, neck: drink1, blink: blinkAt(t, 1), id: 'bebe1', lane: 910, seed: 1 }, t);
      ripples(g, 1240 - 196, 918, t, 60, 0.6); edmonto(g, 1240, 918, { s: S, facing: -1, neck: drink2, blink: blinkAt(t, 2), id: 'bebe2', lane: 918, seed: 2 }, t);
      // de pé, comendo da árvore; folhas caem quando ela puxa
      const pull = Math.max(0, Math.sin(t * 1.3)), rear = 0.9 + 0.1 * Math.sin(t * 0.7);
      edmonto(g, 1450, 985, { s: S * 1.05, rear, neck: -0.55, reach: 24 + pull * 18, chew: 1, blink: blinkAt(t, 3), id: 'come', lane: 985, seed: 3 }, t);
      for (let i = 0; i < 5; i++) { const k = ((t * 0.45 + i * 0.2) % 1); g.save(); g.translate(branch[0] - 40 + i * 30 + Math.sin(t * 2 + i) * 20, branch[1] + 40 + k * 360); g.rotate(t * 3 + i); g.globalAlpha = 1 - k * 0.6; leaf(g, 0, 0, 22, 0, PAL.day.tree3, PAL.day.b4, 0.4); g.restore(); } g.globalAlpha = 1;
      // mãe e filhote chegando
      const sm = gM.at(t), sj = gJ.at(t);
      edmonto(g, -560 + sj.d, 1046, { s: 0.17, st: sj, neck: -0.2 + 0.2 * Math.sin(t * 1.3), blink: blinkAt(t, 4), id: 'filhote', lane: 1046, seed: 4 }, t);
      edmonto(g, -380 + sm.d, 1030, { s: S, st: sm, neck: 0.15, blink: blinkAt(t, 5), id: 'mae', lane: 1030, seed: 5 }, t);
      // tricerátopo pastando samambaias, sacode a cabeça para espantar um inseto
      const shake = Math.sin((t - tT - 3.2) * 14) * 0.14 * Math.max(0, 1 - Math.abs(t - tT - 3.6) / 0.6), graze = t < tT + 2.6 || t > tT + 4.3 ? 1 : 0.2;
      trike(g, 2560, 990, { s: 0.36, graze: smooth(graze), bite: 1, shake, blink: blinkAt(t, 6), id: 'trike', lane: 990, seed: 6 }, t);
      fernClump(g, 2760, 1000, 90, PAL.day.fern, PAL.day.fern2, t, 21);
      const fx = 2700 + Math.sin(t * 5) * 40, fy = 860 + Math.cos(t * 7) * 24; circle(g, fx, fy, 4, '#1a1a2a'); g.globalAlpha = 0.6; oval(g, fx - 3, fy - 4, 5, 3, '#ffffff'); g.globalAlpha = 1; flyer('mosca', fx, fy, Math.cos(t * 5) >= 0 ? 1 : -1);
      dfly(g, 'libelula2', (tt) => [800 + (tt - a) * 120 + Math.sin(tt * 1.9) * 120, 760 + Math.sin(tt * 2.7) * 50], t, 1);
      V.front(g, cam, t, { frame: 'top', leaves: 10 });
      speciesCard(g, t, line('2.3').a + 1.5, tT - 0.6, 'Edmontosaurus annectens', ['herbívoro de bico de pato', 'até cerca de 12 m', 'vivia em manadas']);
      speciesCard(g, t, tT + 1.2, b - 0.2, 'Triceratops horridus', ['herbívoro, uns 9 m', 'três chifres e um escudo de osso'], 96, 150, '#ff7a2c');
    },
  };
}

/* ---------- 2.5: libélulas, aves e o mamífero debaixo do tronco ---------- */
function miudos() {
  const V = valley('day', PAL.day), a = line('2.5').a - 0.4, b = CAPS.find((c) => c.cap === 3).ini, tM = say('2.5', 'E, debaixo'), tG = say('2.5', 'Guarde');
  const SET = [
    [a, [[a, 3080, 860, 2.4], [a + 3.2, 3160, 870, 2.5]]],                // libélulas de perto
    [a + 3.2, [[a + 3.2, 3330, 940, 2.6], [tM - 0.6, 3350, 940, 2.7]]],     // aves no tronco
    [tM - 0.6, [[tM - 0.6, 3260, 900, 1.7], [tM + 2, 3300, 910, 1.8]]],     // o tronco inteiro
    [tM + 2, [[tM + 2, 3520, 975, 2.7], [tM + 5, 3530, 975, 2.75]]],       // o mamífero de perto
    [tM + 5, [[tM + 5, 3480, 940, 2.0], [tG + 1.2, 3500, 950, 2.1]]],     // o mamífero e o tronco
    [tG + 1.2, [[tG + 1.2, 3600, 970, 2.3], [b, 3640, 975, 2.4]]],          // a fuga para a toca
  ];
  const logX = 3260, logY = 1012, logL = 230, logR = 34;
  const runAt = tG + 1.5, burrowX = 3700, runPath = easedPath(runAt, runAt + 0.9, 3700 - (3260 + 230 - 60 + 95) + 30, 0.25, 0.05);
  return {
    id: 'miudos', a, b, tin: { kind: 'fade', dur: 0.6 }, cuts: SET.map((s) => s[0]),
    draw(g, t) {
      const cam = camCuts(SET, t);
      V.back(g, cam, t, { sunX: 1500, sunY: 210 });
      V.bank(g, cam, t, { ferns: [[3060, 1010, 110, 1], [3900, 1018, 130, 2], [3980, 1020, 100, 3]], horsetails: [[3150, 110, 4], [3860, 130, 5]] });
      // toca no chão
      view(g, cam, 1); oval(g, burrowX, logY + 14, 46, 16, '#5a1f3a'); oval(g, burrowX, logY + 16, 36, 11, '#2a0a20'); capsule(g, [[burrowX - 52, logY + 8], [burrowX + 50, logY + 6]], 7, PAL.day.bank2);
      view(g, cam, 1);
      // mamífero: espia debaixo do tronco, fareja, olha para a câmera e corre
      const peek = smooth(clamp((t - tM - 0.4) / 0.9)), run = t > runAt, d = runPath(t);
      const mx = logX + logL - 60 + peek * 95 + d, my = logY + 4;
      // perto da toca ele mergulha de focinho; o que passa da boca da toca some
      const dive = run ? smooth(clamp((mx - (burrowX - 70)) / 90)) : 0;
      g.save(); if (run) { g.beginPath(); g.rect(-5000, -5000, 10000, 5000 + logY + 12); g.clip(); g.translate(mx, my); g.rotate(dive * 0.7); g.translate(-mx, -my + dive * 70); }
      mammal(g, mx, my, { s: 0.62, facing: 1, sniff: run ? 0 : 1, ear: Math.sin(t * 1.7) * 0.3, blink: blinkAt(t, 7), look: t > tG - 0.5 && !run ? 1 : 0, run: run ? (t - runAt) * 4.5 : undefined, id: 'mamifero', lane: my - 16, shadow: !run }, t); g.restore();
      log(g, logX, logY, logL, logR, PAL.day);
      if (scenery()) solid('tronco', logX - logR, logX + logL + logR * 0.5, logY + 8, 10);
      // duas aves no tronco: ciscam e pulam; uma voa embora para a esquerda
      const hop = (k) => Math.max(0, Math.sin((t + k) * 2.2)) ** 3;
      bird(g, logX + 50, logY - 2 * logR, { s: 0.38, peck: Math.max(0, Math.sin(t * 3)) ** 4, hop: hop(0.5), blink: blinkAt(t, 8) }, t);
      const fly = Math.max(0, t - (tM + 0.8)), bx = logX + 140 - fly * 260, by = logY - 2 * logR - fly * 120;
      if (fly > 0) smallBird(g, 'ave-tronco', bx, by, 0.38, t, -1); else bird(g, logX + 140, logY - 2 * logR, { s: 0.38, facing: -1, peck: Math.max(0, Math.sin(t * 2.6 + 1)) ** 4, hop: hop(1.7), blink: blinkAt(t, 9) }, t);
      dfly(g, 'libelula3', (tt) => [3000 + (tt - a) * 60 + Math.sin(tt * 2.1) * 100, 900 + Math.sin(tt * 3.1) * 40], t, 0.8);
      dfly(g, 'libelula4', (tt) => [3600 - (tt - a) * 50 + Math.sin(tt * 1.7) * 90, 860 + Math.cos(tt * 2.5) * 50], t, 0.7);
      // anel que destaca o mamífero
      const ring = inout(t, tG - 0.3, runAt + 0.2, 0.4, 0.3);
      if (ring > 0 && show('rotulo')) { g.globalAlpha = ring; g.lineWidth = 6; g.strokeStyle = '#ffd24a'; g.setLineDash([18, 12]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(mx + 40, my - 30, 92 + Math.sin(t * 5) * 4, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      V.front(g, cam, t, { frame: 'bottom', leaves: 8 });
    },
  };
}

export function shots() { return [abertura(), hojeAntes(), relogio(), margem(), miudos()]; }
