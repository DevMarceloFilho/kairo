// Capítulo 3: o rei. Olho, apresentação, mordida, população e a caçada (95,6 a ~181 s).
import { W, H, clamp, lerp, smooth, ease, seg, back, rnd, TAU, circle, oval, path, capsule, inside, vgrad, glow, box, view, puff } from './flat.js';
import { line, CAPS } from './timeline.js';
import { gaitPlan, easedPath } from './gait.js';
import { trex, edmonto, blinkAt, TREX, EDMO } from './dinos.js';
import { valley, PAL, fernClump, broadleaf } from './world.js';
import { flyer, solid, scenery, show } from './check.js';
import { speciesCard, pill, inout } from './ui.js';
import { say, camAt, camCuts } from './cap12.js';

const C3 = CAPS.find((c) => c.cap === 3);
const trexGait = (path, t0, t1, s, fast = false) => gaitPlan({ path, t0, t1, legs: [0, 0.5], stride: (v) => s * clamp(150 + 0.95 * v / s, 170, fast ? 760 : 600), duty: (v) => (v / s > 420 ? 0.5 : 0.62), maxSwing: 0.5, settleGap: 0.3, settleDur: 0.28 });
const bipedRun = (path, t0, t1, s) => gaitPlan({ path, t0, t1, legs: [0, 0.5], stride: (v) => s * clamp(200 + 0.9 * v / s, 220, 820), duty: (v) => (v / s > 500 ? 0.36 : 0.6), maxSwing: 0.3, minSwing: 0.12, settleGap: 0.26, startRest: true });
/** rugido com o corpo inteiro: antecipa (abaixa), joga a cabeça para cima, abre a boca e os braços, segura tremendo e fecha */
export function roar(t, t0, dur = 2.4) {
  const u = t - t0; if (u < -0.6 || u > dur + 0.6) return { jaw: 0, head: 0, arms: 0, crouch: 0, lean: 0 };
  const ant = Math.sin(clamp((u + 0.6) / 0.6) * Math.PI) * (u < 0 ? 1 : 0), open = seg(u, 0, 0.35) * (1 - seg(u, dur - 0.3, dur + 0.2)), shake = Math.sin(u * 38) * 0.05 * open;
  return { jaw: open, head: -0.3 * ant + 0.78 * open + shake, arms: open, crouch: 0.4 * ant + 0.12 * open, lean: -0.12 * open + 0.08 * ant };
}

/* ---------- 3.1: o olho que abre entre as folhas ---------- */
function olho() {
  const V = valley('day', PAL.day), a = C3.ini, b = line('3.2').a - 0.2;
  const KEYS = [[a, 1050, 752, 4.6], [b - 1.2, 1030, 760, 3.9], [b, 1010, 770, 3.5]];
  return {
    id: 'olho', a, b, tin: { kind: 'fade', dur: 1.0 },
    draw(g, t) {
      const cam = camAt(KEYS, t);
      V.back(g, cam, t, { sunX: 1500, sunY: 210 });
      view(g, cam, 1);
      const open = seg(t, a + 1.0, a + 1.5), look = seg(t, a + 2.2, a + 2.8);
      trex(g, 820, 1000, { s: 0.42, blink: 1 - open, look: look, head: Math.sin(t * 0.6) * 0.04, breathe: 1.4, shadow: false }, t);
      // folhas na frente, muito perto da lente
      view(g, cam, 1.08);
      for (const [x, y, sc, s] of [[880, 900, 120, 3], [1230, 880, 130, 4], [1200, 700, 70, 5]]) fernClump(g, x, y, sc, PAL.day.fern, PAL.day.fern2, t, s);
    },
  };
}

/* ---------- 3.2: o rei aparece, câmera baixa ---------- */
function rei() {
  const V = valley('day', PAL.day), a = line('3.2').a - 0.2, b = line('3.3').a - 0.3, S = 0.42;
  const walk = easedPath(a + 0.3, b - 1.2, 520, 1.0, 1.4), G = trexGait(walk, a, b, S);
  const X = (t) => 560 + walk(t);
  const SET = [
    [a, [[a, 820, 790, 1.55], [a + 3.6, 900, 795, 1.55]]],
    [a + 3.6, [[a + 3.6, X(a + 3.6) + 175, 770, 2.5], [a + 7.2, X(a + 7.2) + 175, 770, 2.6]]],
    [a + 7.2, [[a + 7.2, X(a + 7.2) + 40, 940, 2.1], [b, X(b) + 60, 930, 2.2]]],
  ];
  return {
    id: 'rei', a, b, tin: { kind: 'fade', dur: 0.6 }, cuts: SET.map((s) => s[0]),
    draw(g, t) {
      const cam = camCuts(SET, t), st = G.at(t);
      V.back(g, cam, t, { sunX: 1500, sunY: 260 });
      V.bank(g, cam, t, { bankY: 920, ferns: [[300, 960, 150, 1], [1800, 960, 160, 2]], bushes: [[100, 960, 100, 3], [2000, 950, 110, 4]] });
      view(g, cam, 1);
      const r = roar(t, b - 2.6, 1.6);
      trex(g, 560 + st.d, 1010, { s: S, st, id: 'rex', lane: 1010, blink: blinkAt(t, 3), look: 0.5, head: 0.05 + Math.sin(t * 0.8) * 0.05 + r.head, jaw: r.jaw * 0.6, arms: r.arms * 0.5, crouch: r.crouch }, t);
      for (const [at, x] of [[a + 1.2, 640], [a + 2.6, 760], [a + 4, 900]]) puff(g, x + 150, 1012, t - at, '#ffb866');
      V.front(g, cam, t, { frame: 'bottom', leaves: 10 });
      speciesCard(g, t, a + 0.6, b - 0.3, 'Tyrannosaurus rex', ['até 12 m de comprimento', 'cerca de 8 toneladas', 'carnívoro'], 1180, 150, '#ff2f6d');
    },
  };
}

/* ---------- 3.3: a mordida ---------- */
function carIcon(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, s); box(g, -60, -30, 120, 34, 12, c); path(g, 'M -36 -30 L -22 -56 L 26 -56 L 42 -30 Z', c); path(g, 'M -26 -34 L -16 -50 L 0 -50 L 0 -34 Z', '#bfe8ff'); path(g, 'M 6 -34 L 6 -50 L 22 -50 L 32 -34 Z', '#bfe8ff'); circle(g, -34, 6, 15, '#1a0a3a'); circle(g, 34, 6, 15, '#1a0a3a'); circle(g, -34, 6, 6, '#c0c0d0'); circle(g, 34, 6, 6, '#c0c0d0'); g.restore(); }
function mordida() {
  const a = line('3.3').a - 0.3, b = line('3.4').a - 0.3, tN = say('3.3', 'até cerca'), tC = say('3.3', 'É como');
  return {
    id: 'mordida', a, b, tin: { kind: 'slide', dur: 0.7 }, views: [[a, 560, 520, 1.5], [a + 3.4, 960, 540, 1], [tN + 0.6, 1450, 580, 1.75], [tC + 0.2, 1450, 700, 1.3], [b - 3.0, 960, 540, 1.05]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#2a0838', '#5a0f4a', '#a01f4a']); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { g.globalAlpha = 0.15; circle(g, rnd(i) * W, (rnd(i + 3) * H + t * 20 * (0.5 + rnd(i + 5))) % H, 3 + rnd(i + 1) * 8, '#ff9ab0'); } g.globalAlpha = 1;
      // a cabeça grande à esquerda, mordendo em ciclos
      const bite = (t - a) % 1.6, jaw = bite < 0.6 ? seg(bite, 0, 0.45) : 1 - seg(bite, 0.6, 0.72, (u) => u * u);
      g.save(); trex(g, -500, 1500, { s: 1.75, jaw: 0.25 + 0.75 * jaw, head: 0.1, blink: blinkAt(t, 5), shadow: false, breathe: 0 }, t); g.restore();
      if (bite > 0.6 && bite < 0.9) for (let i = 0; i < 10; i++) { const k = (bite - 0.6) / 0.3, an = -1.2 + i * 0.28; g.globalAlpha = 1 - k; circle(g, 860 + Math.cos(an) * k * 150, 520 + Math.sin(an) * k * 120, 9 - k * 6, '#fff3d6'); } g.globalAlpha = 1;
      // medidor de força
      const k = smooth(clamp((t - tN + 0.3) / 1.8)), cx = 1450, cy = 560, R = 230;
      g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = 'rgba(255,255,255,0.15)'; g.beginPath(); g.arc(cx, cy, R, Math.PI * 0.8, Math.PI * 2.2); g.stroke();
      g.strokeStyle = '#ffd24a'; g.beginPath(); g.arc(cx, cy, R, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * k)); g.stroke();
      g.font = '700 86px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(Math.round(k * 35).toLocaleString('pt-BR') + '.000', cx, cy - 10);
      g.font = '400 36px Poppins'; g.fillStyle = '#ffe9b0'; g.fillText('newtons de força', cx, cy + 62);
      // três carros pequenos empilhados
      for (let i = 0; i < 3; i++) { const u = back(clamp((t - tC - i * 0.35) / 0.5)); if (u > 0) carIcon(g, cx - 140 + i * 140, 930 - (1 - u) * 60, 0.9 * u, ['#36c6f0', '#ff7a2c', '#8b2cff'][i]); }
      pill(g, t, tC + 1.4, b - 0.2, 'o bastante para triturar osso', cx, 230, '#ff2f6d', 38);
    },
  };
}

/* ---------- 3.4: quantos tiranossauros ---------- */
const NA = [[-170, 70], [-140, 72], [-100, 75], [-70, 68], [-58, 52], [-70, 40], [-82, 28], [-97, 18], [-106, 24], [-117, 33], [-125, 44], [-135, 56], [-160, 62]];
function populacao() {
  const a = line('3.4').a - 0.3, b = line('3.5').a - 1.2, t2 = say('3.4', 'Ao longo');
  const px = (lo, la) => [640 + (lo + 110) * 8.5, 540 - (la - 50) * 10.5];
  const dots = []; for (let i = 0; i < 260; i++) { const lo = -125 + rnd(i) * 30, la = 34 + rnd(i + 9) * 24; if (lo < -100 + (la - 30) * 0.35) dots.push(px(lo, la)); }
  return {
    id: 'populacao', a, b, tin: { kind: 'fade', dur: 0.6 }, views: [[a, 600, 560, 1.7], [a + 4.2, 960, 540, 1], [t2 - 0.3, 1380, 600, 1.35], [t2 + 3.6, 960, 540, 1]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#0b2a6a', '#0e4a9a', '#1a7ac0']); g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.3; for (let y = 0; y < H; y += 60) capsule(g, [[0, y], [W, y]], 2, '#7fd0ff'); for (let x = 0; x < W; x += 60) capsule(g, [[x, 0], [x, H]], 2, '#7fd0ff'); g.globalAlpha = 1;
      const shape = 'M ' + NA.map(([lo, la]) => px(lo, la).join(' ')).join(' L ') + ' Z';
      g.save(); g.translate(8, 10); path(g, shape, 'rgba(0,0,30,0.35)'); g.restore(); path(g, shape, '#3fc46a');
      g.font = '400 32px Poppins'; g.fillStyle = '#d0ffe0'; g.textAlign = 'center'; g.fillText('América do Norte (fim do Cretáceo)', 600, 990);
      const k = clamp((t - a - 0.8) / 4);
      dots.forEach(([x, y], i) => { const u = clamp((k * dots.length - i) / 6); if (u > 0) { circle(g, x, y, 7 * back(u), '#ff2f6d'); circle(g, x - 2, y - 2, 2.5 * u, '#ffb0c8'); } });
      g.font = '700 92px Poppins'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.fillText('≈ ' + Math.round(smooth(k) * 20).toLocaleString('pt-BR') + ' mil', 1180, 420);
      g.font = '400 38px Poppins'; g.fillStyle = '#ffe9b0'; g.fillText('vivos ao mesmo tempo', 1186, 486);
      const u2 = smooth(clamp((t - t2 - 0.2) / 1)); g.globalAlpha = u2;
      g.font = '700 92px Poppins'; g.fillStyle = '#ffd24a'; g.fillText('≈ 2,5 bilhões', 1180, 680);
      g.font = '400 38px Poppins'; g.fillStyle = '#ffe9b0'; g.fillText('em toda a história da espécie', 1186, 746); g.globalAlpha = 1;
      pill(g, t, a + 1.2, b - 0.3, 'estimativa de 2021', 1460, 180, '#8b2cff', 36);
    },
  };
}

/* ---------- 3.5 a 3.8: a caçada ---------- */
function cacada() {
  const V = valley('day', PAL.day), a = line('3.5').a - 1.2, b = C3.fim, S = 0.34, HS = 0.3;
  const tStalk = line('3.5').a, tAlarm = say('3.6', 'Um sinal'), tLook = line('3.6').a + 0.2, tRun = tAlarm + 0.5, tEsc = line('3.8').a, tRoar = say('3.8', 'Ele vai') - 0.4;
  // tiranossauro: esgueira devagar, depois caminhada rápida até a beira do rio, para e ruge
  const rexStalk = easedPath(a, tAlarm + 0.2, 640, 1.2, 1.2), rexDash = easedPath(tAlarm + 0.4, tEsc + 1.0, 2400, 1.4, 1.6);
  const rexPath = (t) => rexStalk(t) + rexDash(t), G = trexGait(rexPath, a - 0.5, b + 0.5, S, true);
  // manada: bebe virada para a direita; ao sinal, corre (nas patas de trás) e atravessa o rio
  const HERD = [[1500, 1000, 0], [1830, 985, 0.15], [2160, 1015, 0.3], [2480, 995, 0.08]];
  const herdRun = HERD.map(([x, lane, dl]) => { const p = easedPath(tRun + dl, tEsc + 3, 3200, 0.6, 1.2); return { x, lane, dl, p, G: bipedRun(p, tRun + dl - 0.2, tEsc + 4, HS) }; });
  const RX = (t) => 200 + rexPath(t), HX = (t) => HERD[1][0] + herdRun[1].p(t);
  const SET = [
    [a, [[a, 1000, 790, 1.35], [a + 3.8, 1200, 800, 1.35]]],                                         // por entre as samambaias
    [a + 3.8, [[a + 3.8, RX(a + 3.8) + 150, 880, 2.3], [a + 7.6, RX(a + 7.6) + 150, 880, 2.35]]],     // o rei agachado, de perto
    [a + 7.6, [[a + 7.6, 1830, 920, 2.0], [tLook, 1850, 920, 2.05]]],                                // a manada bebendo
    [tLook, [[tLook, 1985, 875, 2.7], [tRun - 0.1, 1990, 870, 2.8]]],                                // a cabeça que levanta
    [tRun - 0.1, [[tRun - 0.1, 1500, 800, 1.12], [tRun + 3, 1700, 800, 1.1]]],                        // a fuga, aberto
    [tRun + 3, [[tRun + 3, RX(tRun + 3) + 120, 870, 1.9], [tRun + 7, RX(tRun + 7) + 120, 870, 1.9]]], // o rei avançando, câmera baixa
    [tRun + 7, [[tRun + 7, HX(tRun + 7) + 100, 880, 1.45], [tRun + 11, HX(tRun + 11) + 100, 880, 1.45]]], // acompanhando a manada
    [tRun + 11, [[tRun + 11, 2600, 800, 1.0], [tRun + 15, 3000, 800, 1.0]]],                           // a perseguição de longe
    [tRun + 15, [[tRun + 15, RX(tRun + 15) + 140, 860, 2.0], [tEsc - 1, RX(tEsc - 1) + 140, 860, 2.0]]], // o rei de perto
    [tEsc - 1, [[tEsc - 1, 3900, 790, 1.02], [tRoar - 0.4, 3950, 790, 1.04]]],                         // a presa escapa pelo rio
    [tRoar - 0.4, [[tRoar - 0.4, 3420, 820, 1.7], [tRoar + 3.2, 3400, 800, 1.85]]],                    // o rugido
    [tRoar + 3.2, [[tRoar + 3.2, 4500, 830, 1.4], [tRoar + 5.4, 4560, 830, 1.42]]],                    // a manada do outro lado
    [tRoar + 5.4, [[tRoar + 5.4, 3500, 760, 2.4], [b, 3510, 760, 2.5]]],                               // o rei sacode a cabeça
  ];
  const water = 4400; // onde o rio cruza a margem: a manada atravessa, o rei para
  return {
    id: 'cacada', a, b, tin: { kind: 'trunk', dur: 1.1 }, cuts: SET.map((s) => s[0]),
    draw(g, t) {
      const cam = camCuts(SET, t), st = G.at(t);
      V.back(g, cam, t, { sunX: 1500, sunY: 230 });
      V.bank(g, cam, t, { ferns: [[700, 950, 140, 1], [900, 952, 120, 2], [2900, 950, 120, 4]], bushes: [[300, 945, 90, 5], [3000, 942, 80, 6]] });
      view(g, cam, 1);
      // água que entra pela margem (o vau) à direita
      const inlet = `M ${water - 260} 920 C ${water - 120} 922 ${water - 40} 990 ${water - 10} 1080 C ${water + 20} 1170 ${water + 60} 1240 ${water + 80} 1400 L 6000 1400 L 6000 900 Z`;
      capsule(g, [[water - 280, 924], [water - 120, 930], [water - 30, 1000], [water + 10, 1100], [water + 60, 1260]], 26, PAL.day.sandF);
      path(g, inlet, PAL.day.water[1]); inside(g, new Path2D(inlet), () => { g.fillStyle = vgrad(g, 900, 1400, PAL.day.water); g.fillRect(water - 300, 900, 3000, 500); });
      for (let i = 0; i < 14; i++) { const y = 940 + i * 26, x = water - 60 + (y - 940) * 0.3 + 40 + ((i * 97 + t * 30) % 400); g.globalAlpha = 0.6; capsule(g, [[x, y], [x + 40 + (i % 3) * 30, y]], 5, '#c8fbff'); } g.globalAlpha = 1;
      g.globalAlpha = 0.8; capsule(g, [[water - 250, 926 + Math.sin(t * 2) * 2], [water - 120, 932], [water - 40, 996], [water, 1090]], 6, '#ffffff'); g.globalAlpha = 1;
      // manada
      herdRun.forEach((h, i) => {
        const running = t >= tRun + h.dl, s2 = h.G.at(t), x = h.x + s2.d, alarm = seg(t, tLook + i * 0.18, tLook + 0.4 + i * 0.18);
        const inWater = x > water + 60, sink = inWater ? Math.min(40, (x - water - 60) * 0.12) : 0;
        if (!running) edmonto(g, h.x, h.lane, { s: HS, neck: lerp(0.85 + 0.1 * Math.sin(t + i), -0.9, alarm), mouth: i === 1 ? alarm * Math.max(0, Math.sin((t - tLook) * 9)) : 0, blink: blinkAt(t, 10 + i), look: alarm, id: 'edmo' + i, lane: h.lane, seed: i }, t);
        else {
          g.save(); if (sink > 0) { g.beginPath(); g.rect(-9999, -9999, 30000, 9999 + h.lane - sink + 4); g.clip(); }
          edmonto(g, x, h.lane + sink, { s: HS, st: s2, neck: -0.5, blink: 0, id: 'edmo' + i, lane: h.lane, seed: i, shadow: sink === 0 }, t); g.restore();
          if (inWater) for (let k = 0; k < 4; k++) { const q = ((t * 3 + k * 0.25 + i) % 1); g.globalAlpha = 1 - q; circle(g, x + 60 - q * 80 + k * 10, h.lane - sink - q * 60, 8 * (1 - q) + 3, '#ffffff'); } g.globalAlpha = 1;
          if (s2.feet.some((f) => f.y > 0.9)) puff(g, x, h.lane + 2, ((t * 4) % 1) * 0.6, '#ffb866');
        }
      });
      // o rei
      const r = roar(t, tRoar, 3.0), stalking = t < tAlarm, shake = t > tRoar + 2.6 ? Math.sin((t - tRoar - 2.6) * 22) * 0.12 * Math.max(0, 1 - (t - tRoar - 2.6) / 0.8) : 0;
      trex(g, 200 + st.d, 1010, { s: S, st, id: 'rex', lane: 1010, blink: blinkAt(t, 4), crouch: stalking ? 0.85 : r.crouch, head: (stalking ? -0.12 : 0.02) + r.head + shake, jaw: r.jaw, arms: r.arms, lean: (stalking ? 0 : 0.08 * clamp(st.v / 300)) + r.lean, look: stalking ? 1 : 0.3 }, t);
      // samambaias na frente: a câmera "espia" a caçada por entre as folhas
      view(g, cam, 1.18); for (const [x, y, sc, s] of [[620, 1120, 210, 11], [1250, 1130, 230, 12], [1900, 1140, 200, 13]]) fernClump(g, x, y, sc, PAL.day.fern, PAL.day.fern2, t, s);
      V.front(g, cam, t, { frame: 'top', leaves: 10 });
      const sp = inout(t, line('3.7').a + 1.5, line('3.7').b + 0.4); if (sp > 0) pill(g, t, line('3.7').a + 1.5, line('3.7').b + 0.4, '≈ 20 km/h', 960, 160, '#ff7a2c', 46);
    },
  };
}

export function shots() { return [olho(), rei(), mordida(), populacao(), cacada()]; }
