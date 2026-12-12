// Capítulos 7 e 8: a primeira hora em Hell Creek e o inverno do impacto.
import { W, H, clamp, lerp, smooth, ease, seg, back, rnd, TAU, circle, oval, path, capsule, inside, vgrad, glow, box, view, bush } from './flat.js';
import { line, CAPS } from './timeline.js';
import { gaitPlan, easedPath } from './gait.js';
import { trex, edmonto, trike, bird, mammal, quetzalFly, blinkAt, tint, TREX, EDMO, TRIKE, QUETZ, MAMMAL, BIRD } from './dinos.js';
import { mosasaur, ammonite } from './cap4.js';
import { CHK } from './check.js';
import { valley, PAL, shiftPal, conifer } from './world.js';
import { flyer, show } from './check.js';
import { pill, speciesCard, inout } from './ui.js';
import { say, camAt, globe, autoViews } from './cap12.js';
import { roar } from './cap3.js';

const C7 = CAPS.find((c) => c.cap === 7), C8 = CAPS.find((c) => c.cap === 8);
const trexGait = (path, t0, t1, s) => gaitPlan({ path, t0, t1, legs: [0, 0.5], stride: (v) => s * clamp(150 + 0.95 * v / s, 170, 600), duty: (v) => (v / s > 420 ? 0.5 : 0.62), maxSwing: 0.5, settleGap: 0.3, settleDur: 0.28 });
const bipedRun = (path, t0, t1, s) => gaitPlan({ path, t0, t1, legs: [0, 0.5], stride: (v) => s * clamp(200 + 0.9 * v / s, 220, 820), duty: (v) => (v / s > 500 ? 0.36 : 0.6), maxSwing: 0.3, minSwing: 0.12, settleGap: 0.26, startRest: true });
/** tinge a cena: multiplica por uma cor (mais forte no alto) e acende o horizonte */
function skyTint(g, k, top, bottom, glowAt) {
  if (k <= 0) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = k;
  g.fillStyle = vgrad(g, 0, H, [top, bottom]); g.fillRect(0, 0, W, H); g.restore();
  if (glowAt) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = k; glow(g, glowAt[0], glowAt[1], 900, '255,140,80', 0.8, false); g.restore(); }
}
function spherules(g, t, n, k, seed = 0) {
  for (let i = 0; i < n; i++) {
    const per = 1.2 + rnd(i + seed) * 1.4, q = ((t / per + rnd(i + 3 + seed)) % 1), x = -200 + rnd(i + 7 + seed) * 2400 - q * 500, y = -100 + q * 1000;
    g.globalAlpha = k * Math.sin(q * Math.PI); capsule(g, [[x + 120, y - 160], [x, y]], 4, '#ffb04a'); circle(g, x, y, 5, '#fff2c0'); glow(g, x, y, 22, '255,200,120', 0.6 * k);
  }
  g.globalAlpha = 1;
}
function flames(g, x, y, s, t, seed) {
  for (let i = 0; i < 6; i++) { const h = (60 + rnd(i + seed) * 60) * (0.85 + 0.15 * Math.sin(t * 9 + i + seed)), w = 26 + rnd(i + seed + 3) * 16, dx = (i - 2.5) * 22; path(g, `M ${x + dx * s - w * s} ${y} Q ${x + dx * s} ${y - h * s * 1.2} ${x + dx * s + Math.sin(t * 7 + i) * 8 * s} ${y - h * s * 1.6} Q ${x + dx * s + 6 * s} ${y - h * s * 0.8} ${x + dx * s + w * s} ${y} Z`, i % 2 ? '#ff7a2c' : '#ffb02e'); }
  path(g, `M ${x - 60 * s} ${y} Q ${x} ${y - 70 * s} ${x + 60 * s} ${y} Z`, '#fff2a0');
  for (let i = 0; i < 6; i++) { const q = (t * 0.6 + rnd(i + seed)) % 1; g.globalAlpha = 0.5 * (1 - q); circle(g, x + Math.sin(t + i) * 20 * s, y - 120 * s - q * 260 * s, (20 + q * 40) * s, '#3a2a3a'); } g.globalAlpha = 1;
}

/* ---------- 7.1–7.2: de volta a Hell Creek; o céu muda e o chão treme ---------- */
function voltaHellCreek() {
  const V = valley('day', PAL.day), a = C7.ini, b = line('7.3').a - 0.7, tSky = say('7.2'), tQuake = say('7.2', 'Minutos depois');
  const KEYS = [[a, 1000, 760, 1.15], [tSky, 1100, 700, 1.05], [b, 1150, 740, 1.12]];
  const S = 0.3;
  return {
    id: 'volta', a, b, views: autoViews(a, b, [[960, 540, 1], [700, 560, 1.7], [1450, 620, 1.6], [960, 500, 1.25]]), tin: { kind: 'fade', dur: 1.0 },
    draw(g, t) {
      const q = t > tQuake ? Math.min(1, (t - tQuake) / 0.4) * (1 - clamp((t - tQuake - 3.5) / 2)) : 0, sh = q * 14;
      const cam = camAt(KEYS, t); cam.x += Math.sin(t * 53) * sh; cam.y += Math.cos(t * 41) * sh;
      const k = smooth(clamp((t - tSky) / 3));
      V.back(g, cam, t, { sunX: 1500, sunY: 230, flock: (g) => { if (t > tSky + 0.5) for (let i = 0; i < 12; i++) { const u = t - tSky - 0.5 - rnd(i) * 0.6; if (u < 0) continue; const x = 900 + rnd(i + 3) * 600 - u * (260 + rnd(i) * 120), y = 620 - u * 120 - rnd(i + 5) * 60; flyer('fuga' + i, x, y, -1); bird(g, x, y, { s: 0.3, facing: -1, flap: t * 3 + i, P: tint({ base: '#3a3a8a', shade: '#2a2a6a', belly: '#6a6aa8', wing: '#2a2a6a', beak: '#ffb02e', leg: '#ff8a3a', eye: '#000000', deep: '#101030', rim: '#8a8ad0', crest: '#ff4f7a' }, '#ffffff', 0.2) }, t); } } });
      V.bank(g, cam, t, { ferns: [[260, 960, 120, 1], [1700, 970, 130, 2]], bushes: [[-160, 970, 100, 4], [2000, 965, 80, 5]] });
      view(g, cam, 1);
      // o rio balança no tremor
      for (let i = 0; i < 10; i++) { g.globalAlpha = 0.6 * q; capsule(g, [[200 + i * 180 + Math.sin(t * 9 + i) * 30 * q, 860 + Math.sin(t * 12 + i) * 12 * q], [300 + i * 180, 860]], 6, '#ffffff'); } g.globalAlpha = 1;
      const alarm = seg(t, tQuake + 0.2, tQuake + 0.8);
      edmonto(g, 700, 910, { s: S, neck: lerp(0.85 + 0.1 * Math.sin(t * 0.6), -0.9, Math.max(alarm, seg(t, tSky + 1, tSky + 1.6) * 0.6)), blink: blinkAt(t, 1), look: k, id: 'bebe1', lane: 910, seed: 1, mouth: alarm * Math.max(0, Math.sin(t * 8)) }, t);
      edmonto(g, 1240, 918, { s: S, facing: -1, neck: lerp(0.8, -0.8, Math.max(alarm, seg(t, tSky + 1.4, tSky + 2) * 0.6)), blink: blinkAt(t, 2), look: k, id: 'bebe2', lane: 918, seed: 2 }, t);
      trike(g, 1650, 1000, { s: 0.36, graze: 1 - Math.max(alarm, k * 0.6), bite: 1 - k, shake: q * Math.sin(t * 20) * 0.1, blink: blinkAt(t, 6), id: 'trike', lane: 1000, seed: 6 }, t);
      // folhas caindo no tremor
      for (let i = 0; i < 20 * q; i++) { const u = ((t * 0.8 + rnd(i)) % 1); g.save(); g.translate(400 + rnd(i + 2) * 1600, 300 + u * 700); g.rotate(t * 3 + i); path(g, 'M -10 0 Q 0 -7 10 0 Q 0 7 -10 0 Z', '#7be04a'); g.restore(); }
      V.front(g, cam, t, { frame: 'top', leaves: 10 + Math.round(q * 20) });
      skyTint(g, k * 0.55, '#ff6a5a', '#ffd0a0', [1500, 700]);
    },
  };
}

/* ---------- 7.3: Tanis ---------- */
function paddlefish(g, x, y, s, t, f) {
  g.save(); g.translate(x, y); g.scale(f * s, s); const w = Math.sin(t * 5) * 8;
  path(g, `M -150 ${w} L -190 ${-30 + w} L -180 ${w} L -190 ${30 + w} Z`, '#5a7aa8');
  path(g, `M -40 -28 L -20 ${-64 + w * 0.3} L 10 -30 Z`, '#5a7aa8'); path(g, 'M -60 22 L -40 48 L -20 22 Z', '#5a7aa8');
  path(g, 'M -160 0 C -120 -40 40 -44 90 -14 C 100 0 90 14 60 18 C 0 30 -120 30 -160 0 Z', '#7a9ad0');
  for (let i = 0; i < 6; i++) circle(g, -110 + i * 30, -14 + (i % 2) * 6, 4, '#5a7aa8');
  path(g, 'M -140 4 C -80 10 40 12 90 4 C 60 20 -60 26 -140 4 Z', '#cfe0ff');
  path(g, 'M 90 -10 L 260 -4 L 262 4 L 90 10 Z', '#9ab8e0');
  capsule(g, [[40, -10], [44, 10]], 5, '#ff5a7a'); circle(g, 70, -6, 5, '#1a1a2a');
  g.restore();
}
function tanis() {
  const a = line('7.3').a - 0.7, b = line('7.4').a - 0.6, tG = say('7.3', 'Elas caíram') - 0.4, tDeb = say('7.3', 'A interpretação'), tSpr = say('7.3', 'era primavera') - 0.4;
  return {
    id: 'tanis', a, b, views: autoViews(a, b, [[960, 540, 1], [760, 600, 1.6], [1500, 360, 1.5], [960, 320, 1.4], [1250, 740, 1.5]]), tin: { kind: 'slide', dur: 0.7 },
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = vgrad(g, 0, 420, ['#ff6a5a', '#ffb07a']); g.fillRect(0, 0, W, 420);
      // margem ao fundo: árvores e samambaias em silhueta
      for (let i = 0; i < 14; i++) { const x = i * 150 + rnd(i) * 60, h = 120 + rnd(i + 3) * 120; path(g, `M ${x - h * 0.3} 400 Q ${x} ${400 - h * 1.3} ${x + h * 0.3} 400 Z`, '#7a3a5a'); }
      for (let i = 0; i < 20; i++) bush(g, i * 100 + rnd(i) * 40, 400, 40 + rnd(i + 2) * 30, '#5a2a4a', '#8a4a6a', i, true);
      // a superfície balança (onda de seiche provocada pelo tremor)
      const amp = 10 + 26 * Math.max(0, Math.sin((t - a) * 0.6)); let sd = 'M 0 ' + H; for (let x = 0; x <= W; x += 40) sd += ` L ${x} ${400 + Math.sin(x * 0.006 + t * 2.2) * amp}`;
      g.fillStyle = vgrad(g, 380, H, ['#4ab8d8', '#2a7ab0', '#1a4a80']); g.fill(new Path2D(sd + ` L ${W} ${H} Z`));
      for (let i = 0; i < 8; i++) { const x = (i * 260 + t * 30) % (W + 200) - 100; g.globalAlpha = 0.25; path(g, `M ${x} 420 L ${x + 120} 420 L ${x + 260} 1000 L ${x + 160} 1000 Z`, '#dff8ff'); } g.globalAlpha = 1;
      path(g, `M 0 ${H} L 0 900 C 400 880 800 940 1200 910 C 1500 890 1700 920 ${W} 900 L ${W} ${H} Z`, '#8a6a4a');
      for (let i = 0; i < 30; i++) oval(g, rnd(i) * W, 920 + rnd(i + 2) * 140, 10 + rnd(i + 4) * 22, 6 + rnd(i) * 8, i % 2 ? '#6a4a3a' : '#a08060');
      for (let i = 0; i < 12; i++) { const x = 80 + i * 160, h = 80 + rnd(i) * 80; capsule(g, [[x, 920], [x + Math.sin(t * 1.3 + i) * 16, 920 - h * 0.5], [x + Math.sin(t * 1.1 + i) * 26, 920 - h]], 8, i % 2 ? '#2a8a6a' : '#3aa878'); }
      // esferas de vidro caindo na água, com rastro de bolhas
      for (let i = 0; i < 40; i++) { const per = 2 + rnd(i) * 2, q = ((t / per + rnd(i + 5)) % 1), x = 100 + rnd(i + 9) * 1720, y = -40 + q * 1000; if (y < 400) { capsule(g, [[x + 30, y - 50], [x, y]], 3, '#ffb04a'); circle(g, x, y, 5, '#fff2c0'); } else { circle(g, x, y, 6, '#a0ffe0'); for (let j = 1; j < 4; j++) circle(g, x + Math.sin(t * 5 + j) * 4, y - j * 18, 3, 'rgba(255,255,255,0.5)'); } }
      paddlefish(g, 760 + Math.sin(t * 0.5) * 60, 640, 1.2, t, 1); flyer('peixe-espatula', 760 + Math.sin(t * 0.5) * 60, 640, Math.cos(t * 0.5) >= 0 ? 1 : -1);
      paddlefish(g, 1300 - Math.sin(t * 0.4) * 80, 780, 0.9, t + 1, -1); flyer('peixe-espatula2', 1300 - Math.sin(t * 0.4) * 80, 780, Math.cos(t * 0.4) >= 0 ? -1 : 1);
      // close das guelras com as esferas presas
      const z = inout(t, tG, tDeb + 1, 0.6, 0.5);
      if (z > 0 && show('rotulo')) { g.globalAlpha = z; circle(g, 1500, 360, 210, 'rgba(10,20,60,0.85)'); g.save(); g.beginPath(); g.arc(1500, 360, 200, 0, TAU); g.clip(); paddlefish(g, 1500, 400, 4.2, t, 1); for (let i = 0; i < 7; i++) circle(g, 1650 + rnd(i) * 40, 370 + (rnd(i + 3) - 0.5) * 70, 10, '#a0ffe0'); g.restore(); g.lineWidth = 6; g.strokeStyle = '#ffd24a'; g.beginPath(); g.arc(1500, 360, 210, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      pill(g, t, a + 0.8, tG - 0.2, 'Tanis, Dakota do Norte', 560, 160, '#8b2cff', 40);
      pill(g, t, tG + 0.2, tDeb, 'menos de 1 hora depois do impacto', 560, 160, '#ff7a2c', 38);
      pill(g, t, tDeb + 0.2, tSpr, 'interpretação ainda debatida', 560, 160, '#36a0f0', 38);
      if (t > tSpr) { const br = smooth(clamp((t - tSpr) / 0.8)); capsule(g, [[-40, 120 - (1 - br) * 300], [420, 210 - (1 - br) * 300], [760, 160 - (1 - br) * 300]], 22, '#6a3a2a'); for (let i = 0; i < 9; i++) { const v = back(clamp((t - tSpr - 0.4 - i * 0.08) / 0.5)); if (v <= 0) continue; const x = 40 + i * 85, y = 150 + Math.sin(i * 1.3) * 30 + (i > 5 ? -20 : 0); g.save(); g.translate(x, y); g.scale(v, v); for (let p = 0; p < 5; p++) { const an = p / 5 * TAU + t * 0.3; oval(g, Math.cos(an) * 14, Math.sin(an) * 14, 12, 8, '#ffd0f0', an); } circle(g, 0, 0, 7, '#ffd24a'); g.restore(); } pill(g, t, tSpr + 0.3, b - 0.2, 'era primavera no hemisfério norte', 560, 160, '#3fc46a', 38); }
    },
  };
}

/* ---------- 7.4–7.5: a chuva de fogo ---------- */
function chuvaFogo() {
  const V = valley('day', PAL.day), a = line('7.4').a - 0.6, b = C7.fim, S = 0.42;
  const KEYS = [[a, 1200, 720, 1.05], [b, 900, 780, 1.45]];
  const run = HERD => 0;
  const herdP = [[1500, 1015, 0], [1250, 1035, 0.35]].map(([x, lane, dl]) => { const p = easedPath(a + 1 + dl, b + 2, 2400, 0.6, 0.6); return { x, lane, p, G: bipedRun(p, a + 0.5 + dl, b + 3, 0.28) }; });
  return {
    id: 'chuva', a, b, views: autoViews(a, b, [[960, 540, 1], [700, 640, 1.6], [1300, 600, 1.5], [900, 320, 1.4]]), tin: { kind: 'fade', dur: 0.6 },
    draw(g, t) {
      const cam = camAt(KEYS, t);
      V.back(g, cam, t, { sunX: 1500, sunY: 230 });
      V.bank(g, cam, t, { ferns: [[260, 960, 120, 1], [1700, 970, 130, 2]], bushes: [[-160, 970, 100, 4]] });
      view(g, cam, 0.6); for (const [x, s2, sd] of [[300, 1.4, 1], [900, 1.1, 2], [1700, 1.5, 3], [2300, 1.2, 4]]) flames(g, x, 760, s2, t, sd);
      view(g, cam, 1);
      herdP.forEach((h, i) => { const st = h.G.at(t); edmonto(g, h.x + st.d, h.lane, { s: 0.28, st, neck: -0.5, id: 'foge' + i, lane: h.lane, seed: i }, t); });
      const lookUp = smooth(clamp((t - a - 0.8) / 1.2));
      trex(g, 760, 1000, { s: S, head: 0.5 * lookUp + Math.sin(t * 1.3) * 0.05, jaw: 0.15 * lookUp, look: 0.6, blink: blinkAt(t, 9), id: 'rex', lane: 1000, arms: 0.2 * lookUp }, t);
      V.front(g, cam, t, { frame: 'top', leaves: 14 });
      skyTint(g, 0.75, '#ff4a5a', '#ffb07a', [1200, 400]);
      g.setTransform(1, 0, 0, 1, 0, 0); spherules(g, t, 60, 1);
    },
  };
}

/* ---------- 8.1–8.2: a escuridão e o véu de poeira ---------- */
function escuridao() {
  const a = C8.ini, b = line('8.3').a - 0.5, tV = say('8.2');
  return {
    id: 'escuridao', a, b, views: autoViews(a, b, [[960, 540, 1], [960, 560, 1.6], [760, 680, 2.0], [960, 540, 1.15], [1180, 460, 1.8]]), tin: { kind: 'fade', dur: 1.2 },
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#05021a', '#0c0636']); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 160; i++) { g.globalAlpha = 0.4; circle(g, rnd(i + 3) * W, rnd(i + 77) * H, 0.8 + rnd(i + 9) * 1.6, '#d8d0ff'); } g.globalAlpha = 1;
      g.save(); g.translate(960, 560); globe(g, 0, 0, 380, t * 8, t);
      // o véu cinza cobre o planeta a partir do ponto do impacto
      const k = smooth(clamp((t - tV + 1) / 8)), cv = new Path2D(); cv.arc(0, 0, 380, 0, TAU);
      inside(g, cv, () => { g.globalAlpha = 0.85; for (let i = 0; i < 26; i++) { const an = rnd(i) * TAU, d = rnd(i + 5) * 380 * k * 1.6; circle(g, -120 + Math.cos(an) * d, 80 + Math.sin(an) * d * 0.7, 60 + k * 260, i % 2 ? '#6a6070' : '#4a4252'); } g.globalAlpha = 1; });
      glow(g, 0, 0, 470, '120,110,140', 0.3 * k, false); g.restore();
      pill(g, t, tV + 0.6, say('8.2', 'Um estudo') - 0.2, 'poeira, fuligem e enxofre', 960, 140, '#6a6a8a', 40);
      pill(g, t, say('8.2', 'Um estudo') + 0.2, b - 0.2, 'poeira no ar por ~15 anos (estudo de 2023)', 960, 140, '#8b2cff', 38);
    },
  };
}
/* ---------- 8.3: os gráficos de luz e temperatura ---------- */
function graficos() {
  const a = line('8.3').a - 0.5, b = line('8.4').a - 0.6, tT = say('8.3', 'A temperatura');
  return {
    id: 'graficos', a, b, views: autoViews(a, b, [[960, 540, 1], [620, 520, 1.3], [1360, 520, 1.3]]), tin: { kind: 'slide', dur: 0.7 },
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#14044a', '#22137a', '#1638b8']); g.fillRect(0, 0, W, H);
      const chart = (x0, y0, w, h, k, fn, color, title, yl, xl) => {
        g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 + h); g.lineTo(x0 + w, y0 + h); g.stroke();
        g.font = '700 40px Poppins'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.fillText(title, x0, y0 - 30);
        g.font = '400 26px Poppins'; g.fillStyle = 'rgba(255,255,255,0.7)'; xl.forEach(([u, s]) => g.fillText(s, x0 + u * w - 20, y0 + h + 40)); yl.forEach(([v, s]) => g.fillText(s, x0 - 110, y0 + h - v * h + 8));
        g.lineWidth = 10; g.lineCap = 'round'; g.strokeStyle = color; g.beginPath(); for (let i = 0; i <= 200 * k; i++) { const u = i / 200; const p = [x0 + u * w, y0 + h - fn(u) * h]; i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
      };
      const k1 = smooth(clamp((t - a - 0.4) / 4)), k2 = smooth(clamp((t - tT) / 3));
      // eixo: 0 a 10 anos; a luz para por quase 2 anos e volta devagar
      chart(260, 240, 640, 520, k1, (u) => (u < 0.02 ? 1 : u < 0.2 ? 0.04 : Math.min(1, 0.04 + (u - 0.2) * 1.4)), '#ffd24a', 'Fotossíntese', [[1, 'normal'], [0, 'quase zero']], [[0, 'impacto'], [0.2, '2 anos'], [1, '10 anos']]);
      chart(1080, 240, 640, 520, k2, (u) => (u < 0.03 ? 1 : 1 - 0.85 * Math.min(1, (u - 0.03) * 8) * (u < 0.5 ? 1 : 1 - (u - 0.5) * 1.6)), '#36c6f0', 'Temperatura média', [[1, 'antes'], [0.15, 'até −15 °C']], [[0, 'impacto'], [1, 'anos depois']]);
      pill(g, t, a + 1.2, b - 0.2, 'modelo do estudo de 2023', 960, 960, '#8b2cff', 34);
    },
  };
}
/* ---------- 8.4: o inverno no vale; o rei sem comida ---------- */
function inverno() {
  const WIN = shiftPal(PAL.day, '#8a8aa0', 0.62), V = valley('inverno', { ...WIN, leaf: '#9a8a7a', pollen: '#ffffff' }), a = line('8.4').a - 0.6, b = line('8.5').a - 0.5, S = 0.4;
  const walk = easedPath(a + 0.5, b - 1, 700, 1.2, 1.6), G = trexGait(walk, a, b + 1, S);
  const KEYS = [[a, 900, 760, 1.2], [b, 1300, 780, 1.3]];
  return {
    id: 'inverno', a, b, views: autoViews(a, b, [[960, 540, 1], [900, 620, 1.6], [960, 500, 1.2]]), tin: { kind: 'fade', dur: 1.0 },
    draw(g, t) {
      const cam = camAt(KEYS, t), st = G.at(t);
      V.back(g, cam, t, { sunX: 1300, sunY: 300 });
      V.bank(g, cam, t, { bankY: 930, bushes: [[200, 960, 90, 1], [2000, 960, 90, 2]] });
      view(g, cam, 1);
      // neve no chão
      path(g, 'M -1800 924 C 0 900 900 934 1800 912 C 2600 898 3200 922 4800 912 L 4800 1800 L -1800 1800 Z', 'rgba(236,240,252,0.62)');
      for (let i = 0; i < 40; i++) oval(g, -600 + rnd(i) * 3600, 960 + rnd(i + 3) * 260, 40 + rnd(i + 5) * 70, 10 + rnd(i) * 10, 'rgba(255,255,255,0.7)');
      const P = tint(TREX, '#8a8aa0', 0.4);
      trex(g, 600 + st.d, 1000, { s: S, st, P, head: -0.18 + Math.sin(t * 0.6) * 0.04, blink: Math.max(blinkAt(t, 3), 0.35), id: 'rex', lane: 1000, breathe: 0.6 }, t);
      // névoa e neve caindo
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(200,205,225,0.25)'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 160; i++) { const q = ((t * (0.05 + rnd(i) * 0.06) + rnd(i + 3)) % 1); circle(g, (rnd(i + 5) * W + Math.sin(t + i) * 30), q * H, 2 + rnd(i + 2) * 3, 'rgba(255,255,255,0.8)'); }
      pill(g, t, a + 0.8, say('8.4', 'O tiranossauro') - 0.2, 'sem plantas → sem herbívoros → sem predadores', 960, 140, '#6a6a8a', 36);
    },
  };
}
/* ---------- 8.5: três quartos das espécies ---------- */
const SIL = ['M -40 10 C -30 -20 30 -24 44 -6 L 60 -14 L 56 0 C 40 12 -10 18 -40 10 Z', 'M -40 0 C -20 -30 20 -30 40 0 C 20 10 -20 10 -40 0 Z M 30 -10 L 50 -30 L 46 -6 Z', 'M -30 10 L -10 -20 L 20 -24 L 40 -10 L 20 8 Z', 'M 0 -30 A 30 30 0 1 1 -0.1 -30 Z'];
function tresQuartos() {
  const a = line('8.5').a - 0.5, b = C8.fim, tList = say('8.5', 'Os dinossauros');
  return {
    id: 'tres-quartos', a, b, views: autoViews(a, b, [[960, 540, 1], [600, 560, 1.7], [1300, 620, 1.7], [960, 600, 1.25]]), tin: { kind: 'fade', dur: 0.6 },
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#120838', '#1a0a4a']); g.fillRect(0, 0, W, H);
      const k = clamp((t - a - 0.8) / 7.5);
      // 100 bichos em miniatura: 3 em cada 4 escurecem (os que somem); mamíferos e aves continuam
      const was = CHK.on; CHK.on = false;
      for (let i = 0; i < 100; i++) {
        const cx = 210 + (i % 20) * 79, cy = 330 + Math.floor(i / 20) * 108, surv = rnd(i + 40) >= 0.75, kind = surv ? (rnd(i + 3) < 0.5 ? 6 : 7) : Math.floor(rnd(i + 7) * 6);
        const gone = surv ? 0 : clamp((k * 100 - i * 0.75) / 8), dark = (P) => tint(P, '#2a2040', gone * 0.8);
        g.save(); g.globalAlpha = 1 - gone * 0.45;
        if (kind === 0) trex(g, cx, cy + 22, { s: 0.05, P: dark(TREX), shadow: false }, t);
        else if (kind === 1) edmonto(g, cx, cy + 22, { s: 0.06, P: dark(EDMO), shadow: false, seed: i }, t);
        else if (kind === 2) trike(g, cx - 4, cy + 22, { s: 0.07, P: dark(TRIKE), shadow: false, seed: i }, t);
        else if (kind === 3) quetzalFly(g, cx - 8, cy, { s: 0.08, flap: t * 0.8 + i * 0.1, P: dark(QUETZ) }, t);
        else if (kind === 4) { g.globalAlpha *= 1; ammonite(g, cx, cy, 0.35, t, i); if (gone > 0) { g.globalAlpha = gone * 0.75; circle(g, cx, cy, 24, '#2a2040'); } }
        else if (kind === 5) { mosasaur(g, cx + 6, cy, 0.06, t, 1, 'icone'); if (gone > 0) { g.globalAlpha = gone * 0.7; oval(g, cx, cy, 40, 14, '#2a2040'); } }
        else if (kind === 6) mammal(g, cx, cy + 16, { s: 0.28, shadow: false, sniff: 1, blink: blinkAt(t, i) }, t);
        else bird(g, cx, cy + 20, { s: 0.5, peck: Math.max(0, Math.sin(t * 2 + i)) ** 4 }, t);
        g.restore();
      }
      CHK.on = was;
      g.globalAlpha = 1;
      g.font = '700 84px Poppins'; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText('≈ 3 em cada 4 espécies', 960, 170);
      const items = ['dinossauros não avianos', 'pterossauros', 'grandes répteis marinhos', 'amonites'];
      items.forEach((s, i) => pill(g, t, tList + i * 0.9, b - 0.2, s, 360 + i * 400, 860, ['#ff2f6d', '#ff7a2c', '#36a0f0', '#ffb02e'][i], 30));
    },
  };
}

export function shots() { return [voltaHellCreek(), tanis(), chuvaFogo(), escuridao(), graficos(), inverno(), tresQuartos()]; }
