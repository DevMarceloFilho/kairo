// Capítulos 9 a 11: os sobreviventes, como sabemos e o depois.
import { W, H, clamp, lerp, smooth, ease, seg, back, rnd, TAU, circle, oval, path, capsule, inside, vgrad, glow, box, view, fern, cloud, bush, leaf } from './flat.js';
import { line, CAPS, TOTAL } from './timeline.js';
import { gaitPlan, easedPath } from './gait.js';
import { trex, mammal, bird, blinkAt, tint, TREX, MAMMAL, BIRD } from './dinos.js';
import { valley, PAL, shiftPal, log } from './world.js';
import { flyer, body, show, CHK } from './check.js';
import { pill, titleCard, inout } from './ui.js';
import { say, camAt, globe, autoViews } from './cap12.js';
import { asteroid } from './cap56.js';

const C9 = CAPS.find((c) => c.cap === 9), C10 = CAPS.find((c) => c.cap === 10), C11 = CAPS.find((c) => c.cap === 11);
const bg = (g, stops) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, stops); g.fillRect(0, 0, W, H); };

/* ---------- 9.1–9.2: a toca (relevo certo: superfície, túnel até a boca, bicho andando no piso) ---------- */
function toca() {
  const a = C9.ini, b = line('9.3').a - 0.6, tWake = a + 2.2, tOut = say('9.2', 'Quem cabia') - 0.6;
  const ys = (x) => 300 + 14 * Math.sin(x * 0.004 + 1);                 // linha do chão
  const CH = { x: 860, y: 700, rx: 230, ry: 100 }, floorY = CH.y + CH.ry - 12;
  const B = [[1040, 720], [1190, 690], [1290, 520], [1380, ys(1380) + 6]], R = 58; // túnel (centro)
  const bez = (u) => { const q = 1 - u; return [0, 1].map((k) => q * q * q * B[0][k] + 3 * q * q * u * B[1][k] + 3 * q * u * u * B[2][k] + u * u * u * B[3][k]); };
  // piso: o lado de baixo do túnel (deslocado na direção da gravidade)
  const floor = [[CH.x - 60, floorY], [CH.x + 120, floorY], [1000, floorY - 4]];
  for (let i = 0; i <= 40; i++) { const u = i / 40, p = bez(u), q = bez(Math.min(1, u + 0.01)), o = bez(Math.max(0, u - 0.01)), an = Math.atan2(q[1] - o[1], q[0] - o[0]); let nx = -Math.sin(an), ny = Math.cos(an); if (ny < 0) { nx = -nx; ny = -ny; } floor.push([p[0] + nx * (R - 8), p[1] + ny * (R - 8)]); }
  for (let x = 1400; x <= 1560; x += 20) floor.push([x, ys(x)]);
  const cum = [0]; for (let i = 1; i < floor.length; i++) cum.push(cum[i - 1] + Math.hypot(floor[i][0] - floor[i - 1][0], floor[i][1] - floor[i - 1][1]));
  const along = (d) => { d = clamp(d, 0, cum[cum.length - 1]); let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const k = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), p0 = floor[i - 1], p1 = floor[i]; return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), Math.atan2(p1[1] - p0[1], p1[0] - p0[0])]; };
  const total = cum[cum.length - 1] - 60, walk = easedPath(tOut, tOut + 3.4, total, 0.5, 0.7);
  return {
    id: 'toca', a, b, tin: { kind: 'fade', dur: 1.0 }, views: [[a, 960, 560, 1.0], [a + 3.0, 880, 690, 2.1], [tOut, 1180, 560, 1.5], [tOut + 2.8, 1420, 330, 2.0], [tOut + 5.0, 1300, 420, 1.4]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, -200, 400, ['#4a4a62', '#6a6a82', '#8a8aa0']); g.fillRect(-400, -400, W + 800, 800);
      // solo em camadas abaixo da linha do chão
      let top = `M -400 ${H + 400} L -400 ${ys(-400)}`; for (let x = -400; x <= W + 400; x += 40) top += ` L ${x} ${ys(x)}`;
      path(g, top + ` L ${W + 400} ${H + 400} Z`, '#6a4a3a');
      for (const [dy, c] of [[120, '#5a3a2e'], [300, '#4a2e26'], [480, '#3a241e']]) { let d = `M -400 ${H + 400}`; for (let x = -400; x <= W + 400; x += 40) d += ` L ${x} ${ys(x) + dy + Math.sin(x * 0.01) * 12}`; path(g, d + ` L ${W + 400} ${H + 400} Z`, c); }
      for (let i = 0; i < 14; i++) { const x = 80 + i * 140; capsule(g, [[x, ys(x) + 4], [x + Math.sin(i) * 30, ys(x) + 90 + rnd(i) * 140]], 5, '#8a5a3a'); }
      for (let i = 0; i < 50; i++) oval(g, rnd(i) * W, 380 + rnd(i + 4) * 700, 8 + rnd(i + 1) * 18, 5 + rnd(i) * 6, '#7a5a46');
      // câmara e túnel escavados (nunca acima da linha do chão)
      g.save(); let clip = `M -400 ${H + 400}`; for (let x = -400; x <= W + 400; x += 20) clip += ` L ${x} ${ys(x) + 2}`; g.clip(new Path2D(clip + ` L ${W + 400} ${H + 400} Z`));
      oval(g, CH.x, CH.y, CH.rx, CH.ry, '#2a160f');
      g.lineCap = 'round'; g.lineWidth = R * 2; g.strokeStyle = '#2a160f'; g.beginPath(); g.moveTo(...B[0]); g.bezierCurveTo(...B[1], ...B[2], ...B[3]); g.lineTo(B[3][0] + 10, B[3][1] - 80); g.stroke();
      path(g, `M ${CH.x - CH.rx + 30} ${floorY + 4} Q ${CH.x} ${floorY + 30} ${CH.x + CH.rx - 40} ${floorY + 2} L ${CH.x + CH.rx} ${CH.y + CH.ry + 30} L ${CH.x - CH.rx} ${CH.y + CH.ry + 30} Z`, '#3a2018');
      // ninho de folhas secas
      for (let i = 0; i < 14; i++) { g.save(); g.translate(CH.x - 120 + i * 18, floorY - 4 - Math.abs(Math.sin(i)) * 8); g.rotate(-0.6 + rnd(i) * 1.2); path(g, 'M -16 0 Q 0 -8 16 0 Q 0 8 -16 0 Z', i % 2 ? '#c8a060' : '#a07a48'); g.restore(); }
      g.restore();
      // neve na superfície e montinho de terra ao redor da boca
      let snow = `M -400 ${ys(-400) - 14}`; for (let x = -400; x <= W + 400; x += 40) snow += ` L ${x} ${ys(x) - 14}`; for (let x = W + 400; x >= -400; x -= 40) snow += ` L ${x} ${ys(x) + 8}`; path(g, snow + ' Z', '#e8ecf6');
      const ex = B[3][0]; path(g, `M ${ex - 120} ${ys(ex - 120) + 4} Q ${ex - 80} ${ys(ex) - 40} ${ex - 40} ${ys(ex) - 6} L ${ex + 50} ${ys(ex) - 6} Q ${ex + 90} ${ys(ex) - 36} ${ex + 130} ${ys(ex + 130) + 4} Z`, '#7a5a46');
      oval(g, ex + 5, ys(ex) - 4, 48, 14, '#2a160f');
      // o bicho: dorme enrolado, acorda, sobe pelo piso do túnel e sai pela boca
      const d = walk(t), [fx, fy, an] = along(d + 40), moving = t > tOut && t < tOut + 3.4, awake = smooth(clamp((t - tWake) / 0.8));
      g.save(); let c2 = `M -400 ${H + 400}`; for (let x = -400; x <= W + 400; x += 20) c2 += ` L ${x} ${ys(x) - (x > ex - 60 && x < ex + 400 ? 300 : 2)}`; g.clip(new Path2D(c2 + ` L ${W + 400} ${H + 400} Z`));
      g.translate(fx, fy); g.rotate(t > tOut ? an : 0);
      mammal(g, 0, 0, { s: 0.85, facing: 1, curl: 1 - awake, sniff: awake > 0.5 && !moving ? 1 : 0, blink: awake < 0.5 ? 1 : blinkAt(t, 3), ear: Math.sin(t * 1.5) * 0.3, run: moving ? d / 60 : undefined, rear: t > tOut + 3.6 ? smooth(clamp((t - tOut - 3.6) / 0.6)) * 0.35 : 0, shadow: false }, t);
      g.restore();
      pill(g, t, line('9.1').a, tOut, 'mas nem todos', 960, 160, '#3fc46a', 44);
      ['cabia numa toca', 'comia de tudo', 'precisava de pouca comida'].forEach((s, i) => pill(g, t, say('9.2', ['toca', 'comia', 'precisava'][i]) - 0.2, b - 0.2, s, 420 + i * 540, 160, ['#ff7a2c', '#3fc46a', '#36a0f0'][i], 36));
    },
  };
}
/* ---------- 9.3: crocodilos e tartarugas ---------- */
function croc(g, x, y, s, t, f) {
  g.save(); g.translate(x, y); g.scale(f * s, s); const w = (i) => Math.sin(t * 2.2 - i * 0.8) * (3 + i * 4);
  capsule(g, [[-260, 6 + w(4)], [-180, 4 + w(3)], [-100, 2 + w(2)], [0, 0]], 30, '#3a7a4a');
  path(g, 'M -120 -10 C -60 -36 60 -36 120 -14 C 150 -6 150 8 120 10 L -120 14 Z', '#4a9a5a');
  for (let i = 0; i < 10; i++) path(g, `M ${-200 + i * 32} ${-8 + w(Math.max(0, 4 - i * 0.5)) * 0.3} l 8 -14 l 8 14 Z`, '#2f6a3e');
  path(g, 'M 110 -16 C 160 -26 260 -18 300 -4 C 260 6 160 10 110 8 Z', '#4a9a5a'); circle(g, 150, -24, 10, '#4a9a5a'); circle(g, 152, -26, 5, '#ffd24a'); circle(g, 153, -26, 2, '#101010');
  g.restore(); flyer('croc', x, y, f);
}
function turtle(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); const nod = Math.sin(t * 1.3) * 4;
  capsule(g, [[60, -14], [96, -22 + nod]], 16, '#6aa84a'); circle(g, 100, -24 + nod, 12, '#6aa84a'); circle(g, 106, -27 + nod, 2.5, '#101010');
  for (const lx of [-40, 40]) capsule(g, [[lx, -6], [lx + 10, 6]], 14, '#5a983a');
  path(g, 'M -70 -4 C -60 -60 60 -60 70 -4 Z', '#8a6a3a'); for (let i = 0; i < 4; i++) path(g, `M ${-45 + i * 30} -10 l 12 -26 l 12 26 Z`, '#a8844a');
  g.restore();
}
function rioVivo() {
  const a = line('9.3').a - 0.6, b = line('9.4').a - 0.4;
  return {
    id: 'rio-vivo', a, b, views: autoViews(a, b, [[960, 540, 1], [1100, 480, 2.0], [520, 760, 1.6]]), tin: { kind: 'fade', dur: 0.6 },
    draw(g, t) {
      bg(g, ['#6a6a80', '#8a8aa0', '#a8a8bc']);
      path(g, 'M 0 520 C 500 500 1300 530 1920 510 L 1920 1080 L 0 1080 Z', '#4a6a8a');
      g.fillStyle = vgrad(g, 520, H, ['#5a8aa8', '#3a5a80']); g.fillRect(0, 540, W, H);
      for (let i = 0; i < 20; i++) capsule(g, [[rnd(i) * W + Math.sin(t + i) * 10, 560 + rnd(i + 2) * 480], [rnd(i) * W + 70, 560 + rnd(i + 2) * 480]], 4, 'rgba(255,255,255,0.35)');
      log(g, 900, 560, 420, 30, { ...PAL.day, trunk: '#5a4a5a', b4: '#7a8a7a', fern2: '#8a9a8a' });
      turtle(g, 1180, 505, 1.5, t); turtle(g, 990, 512, 1.2, t + 1);
      const cx = -400 + (t - a) * 200; croc(g, cx, 740, 1.8, t, 1);
      // detritos (folhas mortas) afundando: a base da comida no rio
      for (let i = 0; i < 18; i++) { const q = ((t * 0.12 + rnd(i)) % 1); g.globalAlpha = 0.8; g.save(); g.translate(rnd(i + 3) * W, 560 + q * 500); g.rotate(t + i); path(g, 'M -8 0 Q 0 -5 8 0 Q 0 5 -8 0 Z', '#8a7a5a'); g.restore(); } g.globalAlpha = 1;
      pill(g, t, a + 0.8, b - 0.2, 'crocodilos e tartarugas resistiram', 960, 150, '#3fc46a', 40);
      pill(g, t, say('9.3', 'porque') - 0.2, b - 0.2, 'comida a partir de restos', 960, 250, '#8a7a5a', 36);
    },
  };
}
/* ---------- 9.4: aves do chão ---------- */
function avesChao() {
  const a = line('9.4').a - 0.4, b = line('9.5').a - 0.4;
  const BIRDS = [[420, 0], [800, 1.3], [1180, 2.1], [1540, 0.7]];
  return {
    id: 'aves-chao', a, b, views: autoViews(a, b, [[960, 540, 1], [700, 840, 1.8], [1300, 860, 1.8]]), tin: { kind: 'fade', dur: 0.6 },
    draw(g, t) {
      bg(g, ['#8a8090', '#a89aa0', '#c8b8a8']);
      path(g, 'M 0 760 C 600 740 1300 770 1920 750 L 1920 1080 L 0 1080 Z', '#5a4a46');
      for (let i = 0; i < 9; i++) { const x = 100 + i * 220 + rnd(i) * 60, h = 120 + rnd(i + 3) * 200; capsule(g, [[x, 760], [x + 6, 760 - h]], 20, '#2a2026'); capsule(g, [[x + 3, 760 - h * 0.6], [x + 50, 760 - h * 0.8]], 8, '#2a2026'); }
      for (let i = 0; i < 30; i++) oval(g, rnd(i) * W, 790 + rnd(i + 2) * 260, 10 + rnd(i) * 20, 4, '#3a2a2a');
      BIRDS.forEach(([x, ph], i) => { const hop = Math.max(0, Math.sin(t * 2 + ph)) ** 4, peck = Math.max(0, Math.sin(t * 3.1 + ph * 2)) ** 6; bird(g, x + Math.sin(t * 0.3 + i) * 20, 830 + i * 30, { s: 2.0, facing: i % 2 ? -1 : 1, hop, peck, blink: blinkAt(t, i + 3) }, t); });
      pill(g, t, a + 0.6, b - 0.2, 'aves que viviam no chão', 960, 150, '#36a0f0', 40);
      pill(g, t, say('9.4', 'porque') - 0.2, b - 0.2, 'as florestas tinham caído', 960, 250, '#6a6a8a', 36);
    },
  };
}
/* ---------- 9.5: as samambaias tomam conta ---------- */
function samambaias() {
  const a = line('9.5').a - 0.4, b = C9.fim;
  return {
    id: 'samambaias', a, b, views: autoViews(a, b, [[960, 540, 1], [700, 800, 1.7]]), tin: { kind: 'fade', dur: 0.6 },
    draw(g, t) {
      const k = smooth(clamp((t - a) / (b - a)));
      bg(g, [lerp(0, 1, k) > 0.5 ? '#7ac8d8' : '#8a8a9a', '#a8b8b0', '#c8c8a8']);
      path(g, 'M 0 760 C 600 740 1300 770 1920 750 L 1920 1080 L 0 1080 Z', '#5a4a46');
      for (let i = 0; i < 26; i++) {
        const x = 60 + i * 72 + rnd(i) * 30, y = 790 + (i % 3) * 40, u = clamp((t - a - rnd(i + 5) * 2) / 2.5);
        if (u <= 0) continue;
        // broto enrolado que se desenrola
        const len = 60 + u * 140, curl = (1 - u) * 2.6;
        g.save(); g.translate(x, y); for (let j = 0; j < 3; j++) { const an = -Math.PI / 2 + (j - 1) * 0.5; if (u > 0.6) fern(g, 0, 0, len * (0.8 + j * 0.1), an, j % 2 ? '#3fc46a' : '#7ee04a', t, i + j); }
        capsule(g, [[0, 0], [0, -len * 0.7]], 6, '#3fc46a'); g.lineWidth = 6; g.strokeStyle = '#7ee04a'; g.beginPath(); g.arc(10 * (1 - u), -len * 0.7 - 12, 12 * (1 - u) + 2, Math.PI, Math.PI + curl * Math.PI); g.stroke(); g.restore();
      }
      pill(g, t, a + 0.6, b - 0.2, 'primeiro, as samambaias', 960, 150, '#3fc46a', 40);
    },
  };
}

/* ---------- 10.1–10.2: as camadas de rocha ---------- */
function rocha() {
  const a = C10.ini, b = line('10.3').a - 0.6, tZoom = say('10.2', 'Ela tinha') - 0.8;
  return {
    id: 'rocha', a, b, views: autoViews(a, b, [[960, 540, 1], [700, 450, 1.4], [960, 540, 1], [1300, 700, 1.4], [960, 540, 1.1], [1500, 880, 1.5]]), tin: { kind: 'iris', dur: 0.8 },
    draw(g, t) {
      bg(g, ['#5ab8f0', '#9ad8f8', '#d8f0f8']);
      const z = lerp(1, 2.6, smooth(clamp((t - tZoom) / 2))), cy = 560;
      g.save(); g.translate(960, cy); g.scale(z, z); g.translate(-960, -cy);
      // penhasco de calcário em camadas, com mato no alto; a argila fina marca o fim do Cretáceo
      const face = path(g, 'M 140 1080 L 180 520 L 230 430 L 300 380 L 420 360 L 520 300 L 700 290 L 860 250 L 1040 270 L 1200 240 L 1380 280 L 1540 300 L 1660 380 L 1740 470 L 1790 1080 Z', '#f0d8cc');
      const yb = 640, glw = 0.5 + 0.5 * Math.sin(t * 3);
      inside(g, face, () => {
        for (let i = 0; i < 14; i++) { const y = 240 + i * 30; path(g, `M 100 ${y} C 600 ${y - 14} 1200 ${y + 12} 1800 ${y - 6} L 1800 ${y + 16} C 1200 ${y + 28} 600 ${y} 100 ${y + 16} Z`, i % 2 ? '#e8b8b0' : '#f4c8c0'); }
        for (let i = 0; i < 14; i++) { const y = yb + 30 + i * 32; path(g, `M 100 ${y} C 600 ${y - 10} 1200 ${y + 10} 1800 ${y - 4} L 1800 ${y + 18} C 1200 ${y + 26} 600 ${y + 6} 100 ${y + 18} Z`, i % 2 ? '#ece4d8' : '#f8f2e8'); }
        g.fillStyle = '#f8f2e8'; g.fillRect(100, yb + 18, 1700, 12);
        path(g, `M 100 ${yb} C 600 ${yb - 10} 1200 ${yb + 10} 1800 ${yb - 4} L 1800 ${yb + 18} C 1200 ${yb + 28} 600 ${yb + 8} 100 ${yb + 18} Z`, '#5a3a2e');
        for (let i = 0; i < 9; i++) capsule(g, [[200 + i * 180, 300 + rnd(i) * 200], [220 + i * 180, 900]], 6, 'rgba(120,80,80,0.18)');
        path(g, 'M 140 1080 L 180 520 L 230 430 L 300 380 L 330 1080 Z', 'rgba(90,60,70,0.18)');
      });
      for (let i = 0; i < 12; i++) bush(g, 260 + i * 130, 300 + Math.abs(Math.sin(i * 1.3)) * 60 - (i > 3 && i < 9 ? 40 : 0), 48 + rnd(i) * 20, '#2fa04a', '#7ee04a', i, true);
      g.globalAlpha = smooth(clamp((t - tZoom + 1) / 1)) * (0.4 + 0.4 * glw); glow(g, 960, yb + 8, 300, '255,200,80', 0.8, false); g.globalAlpha = 1;
      g.restore();
      g.font = '700 40px Poppins'; g.textAlign = 'left'; g.fillStyle = '#3a2a3a';
      if (z < 1.3) { g.fillStyle = '#2a1a2a'; g.fillText('depois do impacto', 1290, 600); g.fillText('Cretáceo', 1290, 720); }
      pill(g, t, a + 0.5, say('10.2', 'Em 1980') + 0.1, 'Gubbio, Itália', 600, 170, '#8b2cff', 40);
      pill(g, t, say('10.2', 'Em 1980') + 0.2, tZoom + 1.5, '1980: Luis e Walter Alvarez e colegas', 960, 170, '#ff2f6d', 36);
      pill(g, t, tZoom + 1.6, b - 0.2, 'dezenas de vezes mais irídio que o normal', 960, 170, '#ffb02e', 38);
      if (t > say('10.2', 'um metal') - 0.2) { const v = back(clamp((t - say('10.2', 'um metal') + 0.2) / 0.5)); g.save(); g.translate(1640, 900); g.scale(v, v); box(g, -70, -80, 140, 160, 14, '#ffd24a'); g.font = '700 70px Poppins'; g.textAlign = 'center'; g.fillStyle = '#2a1a3a'; g.fillText('Ir', 0, 10); g.font = '400 26px Poppins'; g.fillText('irídio', 0, 56); g.restore(); asteroid(g, 1460, 900, 50 * v, t, 1, 0); }
    },
  };
}
/* ---------- 10.3: a mesma camada no mundo e a cratera enterrada ---------- */
function crateraEscondida() {
  const a = line('10.3').a - 0.6, b = line('10.4').a - 0.5, tY = say('10.3', 'Ela estava') - 0.4, t91 = say('10.3', 'e em 1991') - 0.2;
  return {
    id: 'cratera-escondida', a, b, views: autoViews(a, b, [[960, 540, 1], [960, 560, 1.5], [700, 400, 1.6], [960, 540, 1], [900, 600, 1.6], [960, 540, 1.1]]), tin: { kind: 'fade', dur: 0.6 },
    draw(g, t) {
      if (t < tY) {
        bg(g, ['#0b2a6a', '#0e4a9a', '#1a7ac0']);
        g.save(); g.translate(960, 560); globe(g, 0, 0, 420, t * 12 - 40, t); g.restore();
        for (let i = 0; i < 14; i++) { const u = back(clamp((t - a - 0.6 - i * 0.18) / 0.4)); if (u <= 0) continue; const an = rnd(i) * TAU, r = rnd(i + 3) * 360; circle(g, 960 + Math.cos(an) * r, 560 + Math.sin(an) * r * 0.9, 10 * u, '#ffd24a'); }
        pill(g, t, a + 0.6, tY - 0.2, 'a mesma camada no mundo todo', 960, 120, '#ffb02e', 40);
      } else {
        // o Iucatã visto de cima, com os anéis da gravidade escondidos sob as rochas
        bg(g, ['#1aa0e8', '#1478d0']);
        path(g, 'M 0 520 C 400 500 700 540 900 600 C 1100 520 1500 500 1920 520 L 1920 1080 L 0 1080 Z', '#3fc46a');
        const k = smooth(clamp((t - tY - 0.5) / 1.5));
        for (let i = 6; i >= 0; i--) { g.globalAlpha = k * 0.75; g.lineWidth = 18; g.strokeStyle = ['#ff2f6d', '#ff7a2c', '#ffd24a', '#7ee04a', '#36c6f0', '#8b2cff', '#ff2f6d'][i]; g.beginPath(); g.arc(900, 600, 50 + i * 55 + Math.sin(t * 2 + i) * 3, 0, TAU); g.stroke(); }
        g.globalAlpha = 1; capsule(g, [[0, 600], [W, 600]], 6, 'rgba(255,255,255,0.6)');
        pill(g, t, tY + 0.6, t91, 'um círculo gigante nos dados da petroleira', 960, 140, '#36a0f0', 36);
        pill(g, t, t91 + 0.2, b - 0.2, '1991: rochas com marcas de choque', 960, 140, '#ff2f6d', 38);
        pill(g, t, say('10.3', 'Era a cratera') - 0.1, b - 0.2, 'cratera de Chicxulub', 900, 960, '#8b2cff', 44, true);
      }
    },
  };
}
/* ---------- 10.4: a perfuração de 2016 ---------- */
function perfuracao() {
  const a = line('10.4').a - 0.5, b = line('10.5').a - 0.4;
  return {
    id: 'perfuracao', a, b, views: autoViews(a, b, [[960, 540, 1], [960, 420, 1.6], [960, 800, 1.5]]), tin: { kind: 'slide', dur: 0.7 },
    draw(g, t) {
      bg(g, ['#4ab8f0', '#9ad8f8']);
      g.fillStyle = '#1f86d0'; g.fillRect(0, 420, W, 120);
      for (const [y, c] of [[540, '#e8d08a'], [640, '#c08a5a'], [760, '#8a5a6a'], [900, '#5a3a6a']]) { g.fillStyle = c; g.fillRect(0, y, W, H - y); }
      path(g, 'M 700 1080 C 760 900 860 860 960 860 C 1060 860 1160 900 1220 1080 Z', '#ff8a5a');
      // plataforma
      box(g, 760, 360, 400, 50, 8, '#e8e8f0'); for (const x of [790, 1110]) capsule(g, [[x, 400], [x, 560]], 16, '#a0a8c0');
      path(g, 'M 940 360 L 960 200 L 980 360 Z', '#ff7a2c'); capsule(g, [[960, 210], [960, 360]], 4, '#ffffff');
      const k = smooth(clamp((t - a - 0.6) / 4)); capsule(g, [[960, 360], [960, 360 + k * 520]], 8, '#3a3a4a');
      for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; circle(g, 960 + Math.sin(i) * 10, 360 + k * 520 - q * 40, 4, '#ffffff'); }
      pill(g, t, a + 0.6, b - 0.2, 'expedição de 2016', 1400, 200, '#8b2cff', 40);
      pill(g, t, say('10.4', 'e trouxe') - 0.2, b - 0.2, 'rochas do primeiro dia', 1400, 300, '#ff7a2c', 38);
    },
  };
}
/* ---------- 10.5: vulcões da Índia e o golpe do céu ---------- */
function balanca() {
  const a = line('10.5').a - 0.4, b = C10.fim, tSky = say('10.5', 'Mas, para') - 0.2;
  return {
    id: 'balanca', a, b, views: autoViews(a, b, [[960, 540, 1], [400, 700, 1.6], [1300, 650, 1.5]]), tin: { kind: 'fade', dur: 0.6 },
    draw(g, t) {
      bg(g, ['#2a0a4a', '#5a1a5a', '#a03a4a']);
      // vulcões em fissura (Decã) à esquerda
      for (let i = 0; i < 4; i++) { const x = 160 + i * 140; path(g, `M ${x - 90} 900 L ${x} 760 L ${x + 90} 900 Z`, '#3a2030'); capsule(g, [[x, 760], [x + Math.sin(t * 3 + i) * 10, 640 - Math.sin(t * 5 + i) * 20]], 18, '#ff7a2c'); for (let j = 0; j < 4; j++) { const q = (t * 0.5 + j / 4 + i * 0.1) % 1; g.globalAlpha = 0.5 * (1 - q); circle(g, x + Math.sin(t + j) * 30, 620 - q * 300, 30 + q * 50, '#4a3a4a'); g.globalAlpha = 1; } }
      g.font = '700 34px Poppins'; g.textAlign = 'center'; g.fillStyle = '#ffe9b0'; g.fillText('vulcões na Índia', 370, 980);
      // balança
      const tilt = lerp(0, 0.22, smooth(clamp((t - tSky) / 1.2))) + Math.sin(t * 2) * 0.01, cx = 1300, cy = 480;
      capsule(g, [[cx, cy], [cx, 900]], 16, '#c8c0d8'); g.save(); g.translate(cx, cy); g.rotate(tilt); capsule(g, [[-330, 0], [330, 0]], 14, '#e8e0f0'); g.restore();
      const lx = cx - Math.cos(tilt) * 330, ly = cy - Math.sin(tilt) * 330, rx = cx + Math.cos(tilt) * 330, ry = cy + Math.sin(tilt) * 330;
      for (const [x, y] of [[lx, ly], [rx, ry]]) { capsule(g, [[x, y], [x - 60, y + 120]], 3, '#e8e0f0'); capsule(g, [[x, y], [x + 60, y + 120]], 3, '#e8e0f0'); path(g, `M ${x - 90} ${y + 120} Q ${x} ${y + 170} ${x + 90} ${y + 120} Z`, '#e8e0f0'); }
      path(g, `M ${lx - 40} ${ly + 120} L ${lx} ${ly + 60} L ${lx + 40} ${ly + 120} Z`, '#ff7a2c');
      asteroid(g, rx, ry + 90, 44, t * 0.5, 1, 0);
      pill(g, t, a + 0.6, tSky, 'o peso dos vulcões ainda é discutido', 1300, 160, '#ff7a2c', 36);
      pill(g, t, tSky + 0.6, b - 0.2, 'para a maioria: o golpe decisivo veio do céu', 1200, 160, '#ff2f6d', 36);
    },
  };
}

/* ---------- 11.1: a vida volta ---------- */
function recuperacao() {
  const a = C11.ini, b = line('11.2').a - 0.4, V = valley('day', PAL.day), t1 = say('11.1', 'cem mil') - 0.3, t2 = say('11.1', 'Em trezentos') - 0.3;
  const KEYS = [[a, 900, 820, 1.35], [b, 1020, 840, 1.45]];
  return {
    id: 'recuperacao', a, b, views: autoViews(a, b, [[960, 540, 1], [760, 900, 1.8], [1150, 880, 1.8], [960, 320, 1.4]]), tin: { kind: 'fade', dur: 1.2 },
    draw(g, t) {
      const cam = camAt(KEYS, t);
      V.back(g, cam, t, { sunX: 1500, sunY: 230 });
      V.bank(g, cam, t, { ferns: [[400, 970, 140, 1], [1600, 970, 150, 2]], bushes: [[100, 965, 100, 3], [1900, 960, 110, 4]] });
      view(g, cam, 1);
      const grow = smooth(clamp((t - t2) / 1.5)), s = lerp(0.8, 0.8 * 1.45, grow);
      mammal(g, 760, 1000, { s, sniff: 1, blink: blinkAt(t, 2), id: 'mamifero', lane: 1000 }, t);
      if (t > t1) mammal(g, 1180, 1012, { s: 0.7, facing: -1, sniff: 1, blink: blinkAt(t, 5), id: 'mamifero2', lane: 1010 }, t);
      // a cor volta: começa cinza e desatura menos com o tempo
      const gray = 1 - smooth(clamp((t - a) / 6)); if (gray > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = gray; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.restore(); }
      // linha do tempo
      g.setTransform(1, 0, 0, 1, 0, 0); capsule(g, [[260, 140], [1660, 140]], 8, 'rgba(255,255,255,0.7)');
      const tk = [[260, 'impacto', a + 0.4], [900, '100 mil anos', t1], [1660, '300 mil anos', t2]];
      tk.forEach(([x, s2, at]) => { const v = back(clamp((t - at) / 0.4)); if (v > 0) { circle(g, x, 140, 16 * v, '#ffd24a'); g.font = '700 30px Poppins'; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText(s2, x, 200); } });
      pill(g, t, t1 + 0.4, t2, 'variedade de mamíferos: o dobro', 900, 280, '#3fc46a', 34);
      pill(g, t, t2 + 0.4, b - 0.2, 'o maior: 3 vezes mais pesado', 1400, 280, '#ff7a2c', 34);
    },
  };
}
/* ---------- 11.2: os mamíferos se espalham; um ramo chega até nós ---------- */
function ramos() {
  const a = line('11.2').a - 0.4, b = line('11.3').a - 0.4, tUs = say('11.2', 'Milhões') - 0.2;
  const human = (g, x, y, s, a2) => { g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a2; circle(g, 0, -170, 22, '#ffe0c0'); capsule(g, [[0, -146], [0, -70]], 34, '#36a0f0'); capsule(g, [[-6, -70], [-14, 0]], 16, '#2a3a7a'); capsule(g, [[6, -70], [14, 0]], 16, '#2a3a7a'); capsule(g, [[-14, -136], [-30, -86]], 12, '#36a0f0'); capsule(g, [[14, -136], [30, -86]], 12, '#36a0f0'); g.restore(); g.globalAlpha = 1; };
  return {
    id: 'ramos', a, b, views: autoViews(a, b, [[960, 540, 1], [960, 800, 1.5], [600, 380, 1.6], [1500, 300, 1.6]]), tin: { kind: 'slide', dur: 0.7 },
    draw(g, t) {
      bg(g, ['#14044a', '#22137a', '#1638b8']);
      const k = smooth(clamp((t - a - 0.3) / 3));
      const br = [[960, 980, 960, 760], [960, 760, 600, 560], [960, 760, 1320, 560], [600, 560, 400, 360], [600, 560, 760, 340], [1320, 560, 1180, 340], [1320, 560, 1520, 300]];
      br.forEach(([x1, y1, x2, y2], i) => { const u = clamp(k * br.length - i); if (u > 0) capsule(g, [[x1, y1], [lerp(x1, x2, u), lerp(y1, y2, u)]], 14, '#7ee04a'); });
      const tips = [[400, 330, 0.5], [760, 310, 0.9], [1180, 310, 0.6], [1520, 270, 1.4]];
      tips.forEach(([x, y, s2], i) => { const v = back(clamp((t - a - 1.5 - i * 0.4) / 0.5)); if (v > 0) mammal(g, x, y, { s: s2 * v, facing: i % 2 ? -1 : 1, sniff: 1, blink: blinkAt(t, i), shadow: false }, t); });
      const h = smooth(clamp((t - tUs) / 1)); if (h > 0) { capsule(g, [[1520, 300], [1700, 160]], 10, '#ffd24a'); human(g, 1720, 190, 1.0, h); pill(g, t, tUs + 0.4, b - 0.2, 'nós', 1720, 40 + 20, '#ffb02e', 34, true); }
      pill(g, t, a + 0.6, tUs, 'uns ficaram enormes, outros subiram nas árvores', 960, 1000, '#3fc46a', 34);
    },
  };
}
/* ---------- 11.3: as aves são dinossauros ---------- */
function avesDinos() {
  const a = line('11.3').a - 0.4, b = line('11.4').a - 0.6, tM = say('11.3', 'As aves') - 0.3;
  return {
    id: 'aves-dinos', a, b, views: autoViews(a, b, [[960, 540, 1], [950, 780, 1.7], [960, 560, 1.2]]), tin: { kind: 'fade', dur: 0.6 },
    draw(g, t) {
      bg(g, ['#1a0a4a', '#3a1a7a', '#6a2a9a']);
      const k = smooth(clamp((t - tM) / 1.6));
      const was = CHK.on; CHK.on = false;
      g.save(); g.globalAlpha = 1 - k; trex(g, 900, 860, { s: 0.55, blink: blinkAt(t, 1), head: 0.1 }, t); g.restore();
      g.save(); g.globalAlpha = k; bird(g, 1000, 840, { s: 4.5, peck: 0, blink: blinkAt(t, 4) }, t); g.restore();
      CHK.on = was; g.globalAlpha = 1;
      pill(g, t, tM + 0.6, b - 0.2, 'as aves são dinossauros', 960, 150, '#36a0f0', 46);
    },
  };
}
/* ---------- 11.4: o passarinho na janela ---------- */
function janela() {
  const a = line('11.4').a - 0.6, b = TOTAL + 0.5, tLand = a + 1.2, tEnd = line('11.4').b + 0.6;
  return {
    id: 'janela', a, b, views: autoViews(a, b, [[960, 540, 1], [1200, 820, 1.8], [960, 540, 1.1]]), tin: { kind: 'fade', dur: 0.8 },
    draw(g, t) {
      bg(g, ['#6ad0f8', '#a8e8ff', '#e8fbff']);
      for (let i = 0; i < 3; i++) cloud(g, 300 + i * 600 + t * 10, 200 + (i % 2) * 80, 1.1, '#ffffff', '#f0fbff');
      bush(g, 300, 900, 260, '#2fa04a', '#7ee04a', 3, false); bush(g, 1700, 950, 240, '#2fa04a', '#7ee04a', 5, false);
      // janela: moldura e parapeito
      box(g, 200, 140, 1520, 40, 10, '#f6e8d8'); box(g, 200, 140, 40, 760, 10, '#f6e8d8'); box(g, 1680, 140, 40, 760, 10, '#f6e8d8'); box(g, 940, 140, 40, 760, 8, '#f6e8d8');
      box(g, 140, 880, 1640, 70, 14, '#f0dcc4'); box(g, 140, 940, 1640, 30, 8, '#d8c0a8');
      const land = smooth(clamp((t - a) / (tLand - a))), x = lerp(1900, 1180, land), y = lerp(500, 880, land) - Math.sin(land * Math.PI) * 120;
      const flying = t < tLand;
      if (flying) { flyer('pardal', x, y, -1); bird(g, x, y, { s: 3.2, facing: -1, flap: t * 4, P: { ...BIRD, base: '#b07a4a', shade: '#8a5a3a', belly: '#f0dcc0', wing: '#6a4a3a', crest: '#b07a4a' } }, t); }
      else bird(g, 1180, 880, { s: 3.2, facing: -1, peck: Math.max(0, Math.sin((t - tLand) * 1.5)) ** 8, hop: Math.max(0, Math.sin((t - tLand) * 2.3)) ** 10 * 0.3, blink: blinkAt(t, 7), P: { ...BIRD, base: '#b07a4a', shade: '#8a5a3a', belly: '#f0dcc0', wing: '#6a4a3a', crest: '#b07a4a' } }, t);
      titleCard(g, t, tEnd, b, 'O ÚLTIMO DIA DOS DINOSSAUROS', 'fontes na descrição');
    },
  };
}

export function shots() { return [toca(), rioVivo(), avesChao(), samambaias(), rocha(), crateraEscondida(), perfuracao(), balanca(), recuperacao(), ramos(), avesDinos(), janela()]; }
