// EXEMPLO APROVADO: abertura de "Se a sua mãe voltar no apagão" (31,5 s). Em um vídeo novo, reescreva este arquivo.
import { W, H, INK, clamp, lerp, smooth, seg, back, rnd, noise, shape, ellipse, rect, stroke, inside, glow, candle, lighting, rain, finish } from './draw.js';
import { girl, mom, echo } from './chars.js';
import { cam, reset, fillAll, vgrad, camX, camY, wall, door, chain, table, rainWindow, bubble, caption } from './kit.js';
import { CAPS } from './caps.js';

export const DURATION = 31.5;

/* ---------- 1. o prédio na chuva ---------- */
function building(g, t, k) {
  fillAll(g, '#000'); g.fillStyle = vgrad(g, 0, H, '#0b1024', '#232c4e'); g.fillRect(0, 0, W, H);
  cam(g, lerp(1.0, 1.32, k), lerp(960, 900, k), lerp(540, 505, k));
  const off = (delay) => t > 2.0 + delay && !(t > 2.1 + delay && t < 2.17 + delay);
  // cidade ao fundo
  for (let i = 0; i < 18; i++) {
    const x = -80 + i * 122, hh = 260 + rnd(i) * 260; if (x > 430 && x < 1390) continue;
    rect(g, x, 960 - hh, 104, hh, 4, '#121a36', 4, '#0a0f22');
    for (let r = 0; r < Math.floor(hh / 44) - 1; r++) for (let c = 0; c < 3; c++) if (rnd(i * 31 + r * 7 + c) > 0.55) { g.fillStyle = off(0.55 + rnd(i) * 0.25) ? '#1a2342' : '#e8b866'; g.fillRect(x + 14 + c * 28, 960 - hh + 18 + r * 44, 16, 22); }
  }
  // prédio
  rect(g, 500, 130, 920, 850, 6, '#2c3358', 8);
  rect(g, 476, 104, 968, 40, 6, '#3a4270', 8);
  for (const x of [585, 1335]) { rect(g, x - 34, 66, 68, 40, 4, '#232a4a', 6); }
  for (let r = 0; r < 6; r++) {
    stroke(g, `M 506 ${296 + r * 124} H 1414`, '#222848', 7);
    for (let c = 0; c < 5; c++) {
      const x = 560 + c * 172, y = 178 + r * 124, dark = off((5 - r) * 0.11), mine = r === 2 && c === 1;
      const lit = !dark && rnd(r * 11 + c) > 0.22;
      rect(g, x, y, 112, 86, 5, lit ? (rnd(r + c * 5) > 0.5 ? '#f3c877' : '#e7a95c') : '#141a33', 6);
      if (lit) { g.fillStyle = 'rgba(120,70,30,0.35)'; g.fillRect(x + 6, y + 6, 24 + rnd(c * 9 + r) * 20, 74); }
      if (mine && t > 3.0) { const a = seg(t, 3.0, 3.35); g.globalAlpha = a; rect(g, x + 4, y + 4, 104, 78, 4, '#5a3a22', 0); candle(g, x + 56, y + 82, 0.4, t, 5); g.globalAlpha = 1; }
      stroke(g, `M ${x + 56} ${y} v 86 M ${x} ${y + 40} h 112`, INK, 4);
      rect(g, x - 8, y + 86, 128, 12, 3, '#434b7c', 4);
    }
  }
  rect(g, 900, 872, 120, 108, 5, '#171d38', 7); stroke(g, 'M 960 874 V 978', INK, 5);
  g.fillStyle = '#0d1224'; g.fillRect(-200, 976, W + 400, 300);
  for (let i = 0; i < 40; i++) { const x = rnd(i) * W, y = 990 + rnd(i + 5) * 80, u = (t * 1.6 + rnd(i + 9)) % 1; ellipse(g, x, y, 6 + u * 34, 1.5 + u * 7, null, 2, `rgba(170,195,255,${0.4 * (1 - u)})`); }
  reset(g); rain(g, t, 520, 0.34);
  const flash = Math.max(0, 1 - Math.abs(t - 1.93) / 0.09); if (flash > 0) { g.fillStyle = `rgba(215,225,255,${flash * 0.5})`; g.fillRect(0, 0, W, H); }
  if (t > 2.45) { g.fillStyle = `rgba(5,7,18,${0.3 * seg(t, 2.45, 2.9)})`; g.fillRect(0, 0, W, H); }
}

/* ---------- 2. dentro de casa ---------- */
function inHall(g, t, k) {
  fillAll(g, '#05060d'); cam(g, lerp(1.0, 1.12, k), lerp(960, 1050, k), lerp(540, 560, k));
  wall(g, false); rainWindow(g, 140, 190, 330, 300, t, false);
  door(g, 1220, 220, 390, 660);
  chain(g, [1262, 560], [1196, 556], 34, noise(t * 2, 3) * 2);
  rect(g, 1254, 540, 26, 40, 6, '#c9a35a', 5); ellipse(g, 1292, 640, 17, 17, '#c9a35a', 5);
  rect(g, 1236, 880, 358, 11, 3, '#090b14', 0);
  const under = seg(t, 5.0, 5.35);
  g.fillStyle = `rgba(120,150,230,${0.75})`; g.fillRect(1242, 883, 346, 5);
  if (under > 0) for (const fx of [1350, 1480]) ellipse(g, fx, 886, 44 * under, 9, '#04050a', 0);
  girl(g, 810, 880 - 478 * 0.74, 0.74, { fringe: 'torta', look: [1, 0.1], brow: -0.7 * seg(t, 5.2, 5.5), mouth: t > 5.3 ? 'wavy' : 'flat', headX: 8 * under, tilt: 0.05 * under }, t);
  table(g, 280, 690, 320);
  lighting(g, '#333c66', [[camX(g, 470, 560), camY(g, 470, 560), 900, '#ffd49a'], [camX(g, 230, 330), camY(g, 230, 330), 420, '#6f86d8', 0.7]]);
  candle(g, 470, 690, 1.05, t, 1);
  reset(g);
}
function underDoor(g, t, k) {
  fillAll(g, '#05060d'); cam(g, lerp(2.7, 3.0, k), 1415, 800);
  wall(g, false); door(g, 1220, 220, 390, 660);
  lighting(g, '#29315a', [[260, 1000, 1500, '#ffbf7c']]);
  g.fillStyle = '#9db4ff'; g.fillRect(1232, 879, 366, 13); glow(g, 1415, 888, 230, '#5a78d8', 0.3);
  // dois pés chegam, um de cada vez
  const a = seg(t, 5.45, 5.65), b = seg(t, 5.8, 6.0);
  for (const [fx, u] of [[1356, a], [1478, b]]) if (u > 0) { ellipse(g, fx, 886, 42 * u, 8.5, '#03040a', 0); g.fillStyle = `rgba(3,4,10,${0.45 * u})`; g.beginPath(); g.moveTo(fx - 40 * u, 890); g.lineTo(fx + 40 * u, 890); g.lineTo(fx + 66 * u, 930); g.lineTo(fx - 66 * u, 930); g.fill(); }
  reset(g);
}
/* ---------- 3. as três batidas ---------- */
function knocks(g, t, k) {
  fillAll(g, '#05060d'); const hits = [6.6, 7.0, 7.4];
  let sh = 0; for (const a of hits) { const u = t - a; if (u >= 0 && u < 0.3) sh += Math.sin(u * 90) * 9 * Math.exp(-u * 14); }
  cam(g, lerp(1.9, 2.12, k), 1235 + sh, 520);
  wall(g, false); door(g, 1220 + sh * 0.5, 220, 390, 660);
  let sw = 0; for (const a of hits) { const u = t - a; if (u >= 0) sw += Math.sin(u * 16) * 15 * Math.exp(-u * 2.6); }
  rect(g, 1150, 536, 34, 52, 6, '#c9a35a', 5);
  chain(g, [1300 + sh * 0.5, 566], [1174, 560], 40, sw);
  rect(g, 1292 + sh * 0.5, 540, 30, 52, 7, '#c9a35a', 5);
  lighting(g, '#333c66', [[260, 900, 1500, '#ffca88']]);
  [[1072, 415, -0.14], [1082, 495, 0.1], [1060, 338, -0.04]].forEach(([x, y, r], i) => {
    const u = t - hits[i]; if (u < 0) return;
    g.save(); g.translate(x, y); g.rotate(r); const sc = back(u / 0.18); g.scale(sc, sc); g.globalAlpha = 1 - seg(u, 1.1, 1.45); g.font = '700 54px Poppins'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = INK; g.strokeText('TOC', 0, 0); g.fillStyle = '#fff3da'; g.fillText('TOC', 0, 0); g.restore();
    if (u < 0.28) for (let j = 0; j < 7; j++) { const an = -1.2 + j * 0.4, r0 = 26 + u * 120; stroke(g, `M ${1262 - Math.cos(an) * r0} ${y - 20 + Math.sin(an) * r0} L ${1262 - Math.cos(an) * (r0 + 26)} ${y - 20 + Math.sin(an) * (r0 + 26)}`, `rgba(255,243,218,${1 - u / 0.28})`, 5); }
  });
  reset(g);
}

/* ---------- 4. a voz do outro lado ---------- */
function voice(g, t, k) {
  fillAll(g, '#05060d'); cam(g, lerp(1.22, 1.45, k), 1415, 500);
  wall(g, false); door(g, 1220, 220, 390, 660); chain(g, [1262, 560], [1196, 556], 34); rect(g, 1254, 540, 26, 40, 6, '#c9a35a', 5); ellipse(g, 1292, 640, 17, 17, '#c9a35a', 5);
  g.fillStyle = 'rgba(120,150,230,0.75)'; g.fillRect(1242, 883, 346, 5); for (const fx of [1350, 1480]) ellipse(g, fx, 886, 44, 9, '#04050a', 0);
  lighting(g, '#303a64', [[330, 820, 1500, '#ffca88']]);
  // ondas da voz atravessando a madeira
  const amp = 0.55 + 0.45 * Math.abs(noise(t * 7, 4));
  for (let j = 0; j < 7; j++) { const u = ((t * 0.55 + j / 7) % 1), r = 40 + u * 430; g.strokeStyle = `rgba(185,210,255,${Math.min(1, (1 - u) * 1.15 * amp)})`; g.lineWidth = 10 * (1 - u) + 3; g.beginPath(); for (let a = 0; a <= 64; a++) { const an = a / 64 * Math.PI * 2, rr = r + Math.sin(an * 11 + t * 9 + j) * 7 * amp * (1 - u); const px = 1415 + Math.cos(an) * rr * 0.72, py = 418 + Math.sin(an) * rr; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  reset(g);
}

/* ---------- 5 e 6. o rosto à luz da vela ---------- */
function face(g, t, k) {
  fillAll(g, '#080a16');
  const push = seg(t, 15.0, 19.6);
  cam(g, lerp(1.0, 1.07, k) + push * 0.1, 960, 500);
  g.fillStyle = vgrad(g, -100, H, '#1b2142', '#0b0d1c'); g.fillRect(-300, -200, W + 600, H + 500);
  g.globalAlpha = 0.5; rainWindow(g, 190, 150, 300, 350, t, false); g.globalAlpha = 1;
  const wide = seg(t, 13.0, 13.35);
  const o = { fringe: 'torta', bust: true, brow: -0.55 - 0.45 * wide, browUp: wide * 0.7, small: wide > 0.5, look: [t < 15 ? -0.9 : -0.5 + Math.sin(t * 1.3) * 0.1, 0], mouth: 'wavy' };
  if (t >= 15 && t < 16.5) { o.mouth = t < 15.55 ? 'o' : 'tight'; }
  else if (t >= 16.5) o.mouth = 'tight';
  const up = seg(t, 18.05, 18.75);
  const rest = { s: -1, elbow: [-112, 150], hand: [-104, 236] };
  const arm = { s: 1, elbow: [lerp(112, 156, up), lerp(150, 142, up)], hand: [lerp(104, 24, up), lerp(236, 19, up)], ang: up > 0.5 ? lerp(-3.6, -1.35 , (up - 0.5) * 2) : undefined, size: lerp(0.82, 1.06, up), front: up > 0.25 };
  o.arms = [rest, arm];
  girl(g, 960, 640, 2.15, o, t);
  lighting(g, '#2b3158', [[camX(g, 1420, 830), camY(g, 1420, 830), 1450, '#ffd095'], [camX(g, 230, 260), camY(g, 230, 260), 800, '#6c86e0', 0.65]]);
  candle(g, 1520, 920, 1.7, t, 2);
  reset(g);
  const w = seg(t, 12.7, 13.2) * (1 - seg(t, 14.4, 14.95));
  if (w > 0) { g.save(); g.globalAlpha = w * 0.75; g.font = '700 82px Poppins'; g.fillStyle = '#b9c8ff'; g.textAlign = 'center'; g.translate(lerp(400, 500, seg(t, 12.7, 14.9)), 640 + Math.sin(t * 2.6) * 10); g.rotate(-0.05 + Math.sin(t * 1.7) * 0.02); g.fillText('filha...', 0, 0); g.restore(); }
}

/* ---------- 7. a fresta ---------- */
function gap(g, t, k) {
  fillAll(g, '#04050b'); cam(g, lerp(1.2, 1.55, k), lerp(1330, 1340, k), lerp(560, 480, k));
  wall(g, false);
  const x = 1220, y = 220, w = 390, h = 660, open = 0.5;
  door(g, x, y, w, h, { open, beyond: (g) => {
    const p = new Path2D(); p.rect(x, y, w, h);
    inside(g, p, () => {
      g.fillStyle = vgrad(g, y, y + h, '#121c40', '#04060f'); g.fillRect(x, y, w, h);
      rect(g, x + 36, y + 60, 120, 150, 4, '#26376e', 0); stroke(g, `M ${x + 96} ${y + 60} v 150`, '#0a1030', 5);
      stroke(g, `M ${x} ${y + 520} L ${x + w} ${y + 520}`, '#162048', 4);
      const come = seg(t, 20.6, 22.2), tilt = 0.28 * seg(t, 22.5, 23.2) + noise(t * 0.5, 9) * 0.015;
      if (come > 0.01) { const mixC = (a, b) => '#' + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), come)).toString(16).padStart(2, '0')).join(''); const low = (1 - come) * 24; echo(g, x + 108, y + 235 + low, 0.62, tilt, mixC('#0f1836', '#51649f')); echo(g, x + 112, y + 237 + low, 0.62, tilt, mixC('#0f1836', '#020308')); }
      for (let j = 0; j < 3; j++) { const u = ((t * 0.7 + j / 3) % 1); if (t > 22.8) ellipse(g, x + 112, y + 630, 20 + u * 120, 4 + u * 18, null, 3, `rgba(120,150,235,${(1 - u) * 0.8 * seg(t, 22.8, 23.4)})`); }
    });
  } });
  chain(g, [x + w * open + 34, 560], [x - 26, 556], 20, noise(t * 1.4, 6) * 3);
  rect(g, x + w * open + 18, 536, 28, 46, 6, '#c9a35a', 5); rect(g, x - 52, 534, 32, 48, 6, '#c9a35a', 5);
  lighting(g, '#2a3258', [[camX(g, 1880, 800), camY(g, 1880, 800), 1250, '#ffc884'], [camX(g, 1320, 330), camY(g, 1320, 330), 330, '#8097e8', 0.9]]);
  reset(g);
}

/* ---------- 8 e 9. a mãe perguntadeira (lembrança quente) ---------- */
function kitchenDay(g, t) {
  wall(g, true);
  rainWindow(g, 150, 200, 360, 300, t, true);
  rect(g, 1560, 250, 280, 630, 26, '#e8e4da', 8); stroke(g, 'M 1562 480 H 1838', INK, 6); rect(g, 1590, 360, 16, 90, 8, '#b9b4a8', 4); rect(g, 1590, 510, 16, 120, 8, '#b9b4a8', 4);
  rect(g, 1700, 300, 74, 92, 4, '#fffdf4', 4); stroke(g, 'M 1712 372 l 22 -34 l 16 20 l 14 -26', '#d9583e', 5);
}
function chatty(g, t, k) {
  fillAll(g, '#e9d2a8'); cam(g, lerp(1.04, 1.13, k), 960, lerp(540, 520, k));
  kitchenDay(g, t);
  const talk = clamp(Math.abs(noise(t * 9, 5)) * 1.15), a = smooth(0.5 + 0.5 * Math.sin(t * 3.3)), b = smooth(0.5 + 0.5 * Math.sin(t * 3.3 + 2.4));
  mom(g, 960, 880 - 640 * 0.78, 0.78, { talk, browUp: 0.6 + 0.4 * a, mouth: 'smile', look: [noise(t * 1.2, 2) * 0.6, 0], tilt: Math.sin(t * 2.1) * 0.05,
    arms: [{ s: -1, elbow: [lerp(-150, -182, a), lerp(195, 176, a)], hand: [lerp(-150, -204, a), lerp(268, 96, a)] }, { s: 1, elbow: [lerp(150, 182, b), lerp(195, 176, b)], hand: [lerp(150, 204, b), lerp(268, 96, b)] }] }, t);
  lighting(g, '#c9ad92', [[camX(g, 330, 340), camY(g, 330, 340), 1500, '#fff0d0']]);
  reset(g);
  const Q = [[25.45, 'Comeu?', 600, 215, -0.05], [26.05, 'Fez a lição?', 1370, 195, 0.04], [26.65, 'Que desenho é esse?', 480, 660, 0.03], [27.25, 'Por que essa cara?', 1450, 635, -0.04], [27.8, 'Quem pegou meu carregador?', 425, 420, 0.015]];
  for (const [at, s, x, y, r] of Q) bubble(g, s, x, y + noise(t * 0.8, at) * 6, back((t - at) / 0.28), r);
}
function shoe(g, t, k) {
  fillAll(g, '#e9d2a8'); cam(g, lerp(1.1, 1.0, k), 960, 540);
  wall(g, true); door(g, 200, 220, 390, 660);
  // a menina sentada à mesa, revirando os olhos
  const roll = seg(t, 29.9, 30.5);
  g.save(); g.beginPath(); g.rect(0, 0, W, 737); g.clip();
  girl(g, 1440, 590, 0.72, { fringe: 'inteira', bust: true, look: [lerp(-0.9, 0.2, roll), lerp(0, -1, roll)], open: 1 - 0.25 * roll, brow: 0.1, mouth: 'flat', tilt: 0.07 * roll, arms: [{ s: -1, elbow: [-128, 150], hand: [-62, 172], ang: 1.75, front: true }, { s: 1, elbow: [128, 150], hand: [62, 172], ang: -1.75, front: true }] }, t);
  g.restore();
  table(g, 1230, 735, 430);
  shape(g, 'M 1232 762 H 1658 L 1676 868 Q 1640 884 1606 868 Q 1570 886 1534 868 Q 1498 886 1462 868 Q 1426 886 1390 868 Q 1354 886 1318 868 Q 1282 886 1246 868 Q 1228 880 1214 868 Z', '#d9583e', 6);
  for (const x of [1300, 1390, 1500, 1590]) stroke(g, `M ${x} 768 q -8 52 4 96`, '#b64430', 5);
  rect(g, 1262, 690, 58, 48, 10, '#f3e6cc', 6); stroke(g, 'M 1262 702 q -24 4 0 22', INK, 6);
  const lean = Math.sin(t * 2.4) * 0.02, talk = clamp(Math.abs(noise(t * 9, 8)) * 1.1);
  const sx = 810, sy = 880 - 640 * 0.76, S = 0.76;
  g.save(); g.translate(sx, sy + 640 * S); g.rotate(lean); g.translate(-sx, -sy - 640 * S);
  mom(g, sx, sy, S, { oneShoe: true, talk, browUp: 0.9, look: [0.9, 0.1], tilt: 0.06, arms: [{ s: -1, elbow: [-172, 168], hand: [-240, 236] }, { s: 1, elbow: [188, 188], hand: [214, 92], ang: 0.35, front: true }] }, t);
  // o sapato na mão
  g.save(); g.translate(sx + 222 * S, sy + 40 * S); g.rotate(-0.35 + Math.sin(t * 5) * 0.08); shape(g, 'M -58 8 C -58 -30 -16 -34 6 -22 C 20 -12 50 -12 60 4 C 66 22 52 28 32 28 L -46 28 C -58 28 -60 20 -58 8 Z', '#a83a34', 6); stroke(g, 'M -54 17 H 56', '#7a2824', 5); g.restore();
  g.restore();
  lighting(g, '#c9ad92', [[camX(g, 960, 240), camY(g, 960, 240), 1500, '#fff0d0']]);
  reset(g);
  bubble(g, 'Já jantou?', 1180, 250, back((t - 29.15) / 0.28), 0.04);
}

const SHOTS = [[0, building], [3.4, inHall], [5.25, underDoor], [6.4, knocks], [8.6, voice], [11.6, face], [19.8, gap], [25.0, chatty], [28.8, shoe]];
export function renderAt(g, t) {
  let i = SHOTS.length - 1; while (i > 0 && t < SHOTS[i][0]) i--;
  const [at, fn] = SHOTS[i], end = SHOTS[i + 1]?.[0] ?? DURATION;
  g.save(); fn(g, t, clamp((t - at) / (end - at))); g.restore();
  finish(g, t, { vig: t >= 25 ? 0.34 : 0.6 });
  reset(g);
  if (t < 0.35) { g.fillStyle = `rgba(0,0,0,${1 - t / 0.35})`; g.fillRect(0, 0, W, H); }
  const warm = t < 25.0 ? seg(t, 24.55, 25.0) : 1 - seg(t, 25.0, 25.5);
  if (warm > 0) { g.fillStyle = `rgba(255,233,190,${warm})`; g.fillRect(0, 0, W, H); }
  caption(g, t, CAPS);
  if (t > 31.1) { g.fillStyle = `rgba(0,0,0,${seg(t, 31.1, 31.48)})`; g.fillRect(0, 0, W, H); }
}
