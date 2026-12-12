// Capítulos 5 e 6: o visitante e o impacto.
import { W, H, clamp, lerp, smooth, ease, seg, back, rnd, TAU, circle, oval, path, capsule, inside, vgrad, glow, box, view, cloud } from './flat.js';
import { line, CAPS } from './timeline.js';
import { pill, speciesCard, inout } from './ui.js';
import { say, globe } from './cap12.js';
import { show } from './check.js';

const C5 = CAPS.find((c) => c.cap === 5), C6 = CAPS.find((c) => c.cap === 6);
const tImpact = line('6.3').a - 3.6; // o clarão acontece no silêncio antes da fala 6.3

function stars(g, t, n = 220, drift = 0) {
  for (let i = 0; i < n; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); g.globalAlpha = 0.35 + 0.55 * tw; circle(g, ((rnd(i + 3) * W + drift * (0.2 + rnd(i) * 0.8)) % W + W) % W, rnd(i + 77) * H, 0.8 + rnd(i + 9) * 2, i % 6 ? '#d8d0ff' : '#8ff0ff'); }
  g.globalAlpha = 1;
}
/** rocha irregular, girando; luz do sol de um lado e crateras */
export function asteroid(g, x, y, r, rot, light = 1, hot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  let d = ''; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, rr = r * (0.82 + rnd(i + 31) * 0.3); d += (i ? ' L ' : 'M ') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr * 0.86).toFixed(1); }
  const p = path(g, d + ' Z', '#5a4a7a');
  inside(g, p, () => {
    g.save(); g.rotate(-rot); oval(g, r * 0.35, -r * 0.3, r * 1.1, r * 0.95, '#8a76a8'); oval(g, r * 0.55, -r * 0.45, r * 0.6, r * 0.5, '#a894c4'); g.restore();
    for (let i = 0; i < 9; i++) { const cx = (rnd(i + 5) - 0.5) * r * 1.4, cy = (rnd(i + 15) - 0.5) * r * 1.2, cr = r * (0.08 + rnd(i + 25) * 0.12); oval(g, cx, cy, cr, cr * 0.8, '#3f3260'); oval(g, cx - cr * 0.2, cy - cr * 0.2, cr * 0.7, cr * 0.5, '#4a3a6e'); }
    if (hot > 0) { g.save(); g.rotate(-rot); g.globalAlpha = hot; oval(g, -r * 0.4, r * 0.3, r * 1.1, r * 0.9, '#ff7a2c'); oval(g, -r * 0.6, r * 0.5, r * 0.7, r * 0.6, '#ffd24a'); g.restore(); }
  });
  g.restore();
}
function airplane(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); path(g, 'M -90 -6 C -40 -12 60 -12 100 -4 C 110 0 100 6 80 8 L -90 8 Z', '#ffffff'); path(g, 'M -10 -4 L -50 -50 L -30 -50 L 20 -4 Z', '#e0ecff'); path(g, 'M -80 -6 L -100 -40 L -86 -40 L -64 -6 Z', '#e0ecff'); for (let i = 0; i < 6; i++) circle(g, -40 + i * 18, -2, 3, '#6a8ad0'); g.restore(); }

/* ---------- 5: no espaço ---------- */
function espaco() {
  const a = C5.ini, b = line('5.3').a - 0.5, tCmp = say('5.2', 'Se ele'), tCmpEnd = say('5.2', 'E ele viaja') - 0.2, tSpd = say('5.2', 'E ele viaja');
  return {
    id: 'espaco', a, b, tin: { kind: 'fade', dur: 1.2 }, views: [[a, 420, 430, 1.8], [a + 3.6, 960, 540, 1], [a + 7.2, 1250, 820, 1.45], [tCmp + 0.2, 960, 520, 1], [tCmp + 3.4, 760, 640, 1.55], [tSpd, 700, 460, 1.45], [b - 2.4, 960, 540, 1]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#05021a', '#0c0636', '#1a0a4a']); g.fillRect(0, 0, W, H);
      stars(g, t, 240, -(t - a) * 12);
      glow(g, 1650, 160, 360, '255,240,200', 0.5, false); circle(g, 1650, 160, 40, '#fffbe8');
      const k = smooth(clamp((t - a) / (b - a)));
      g.save(); g.translate(1460, 1180 - k * 90); globe(g, 0, 0, 640, t * 6, t); g.restore();
      const cmp = inout(t, tCmp, tCmpEnd, 0.6, 0.5);
      // a rocha se aproxima girando; some atrás do quadro de comparação
      const ax = lerp(300, 760, k), ay = lerp(380, 470, k), ar = lerp(120, 230, k);
      asteroid(g, ax, ay, ar, t * 0.25, 1, 0);
      if (t > tSpd) { const u = clamp((t - tSpd) / 0.6); g.globalAlpha = u * 0.5; for (let i = 0; i < 10; i++) capsule(g, [[ax - ar - 40 - rnd(i) * 300, ay - ar * 0.6 + i * ar * 0.13], [ax - ar - 300 - rnd(i) * 300, ay - ar * 0.9 + i * ar * 0.13]], 4, '#cfe0ff'); g.globalAlpha = 1; pill(g, t, tSpd + 0.2, b - 0.2, 'dezenas de milhares de km/h', 760, 160, '#ff2f6d', 40); }
      if (cmp > 0 && show('rotulo')) {
        // quadro: a rocha pousada no chão alcançaria a altura de cruzeiro dos aviões
        g.save(); g.globalAlpha = cmp; g.fillStyle = 'rgba(8,4,40,0.86)'; g.fillRect(0, 0, W, H);
        const gy = 900, km = 62; // px por km
        g.fillStyle = vgrad(g, 120, gy, ['#1a4aa8', '#36a0e8', '#9fe8ff']); g.fillRect(260, 120, 1400, gy - 120);
        path(g, `M 260 ${gy} L 1660 ${gy} L 1660 ${gy + 40} L 260 ${gy + 40} Z`, '#3fc46a');
        for (let i = 0; i < 14; i++) { const bx = 1180 + i * 30, bh = 18 + rnd(i) * 40; g.fillStyle = '#2a3a7a'; g.fillRect(bx, gy - bh, 24, bh); }
        asteroid(g, 760, gy - 10 * km / 2, 10 * km / 2 * 1.05, 0.3, 1, 0);
        g.setLineDash([16, 12]); g.lineWidth = 4; g.strokeStyle = '#ffd24a'; g.beginPath(); g.moveTo(300, gy - 10 * km); g.lineTo(1620, gy - 10 * km); g.stroke(); g.setLineDash([]);
        airplane(g, 1240 + Math.sin(t) * 10 + (t - tCmp) * 30, gy - 10 * km - 6, 1.2);
        g.font = '700 40px Poppins'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.fillText('altitude de voo dos aviões: ~10 km', 1000, gy - 10 * km - 60);
        g.font = '700 38px Poppins'; g.fillStyle = '#ffe9b0'; g.fillText('≈ 10 km', 300, gy - 10 * km / 2);
        g.restore();
      }
      if (t < tCmp) pill(g, t, line('5.1').a + 0.6, tCmp - 0.3, 'um asteroide', 760, 160, '#8b2cff', 40);
    },
  };
}
/* ---------- 5.3: o caminho cruzado ---------- */
function orbita() {
  const a = line('5.3').a - 0.5, b = line('5.4').a - 0.5;
  return {
    id: 'orbita', a, b, tin: { kind: 'iris', dur: 0.8 }, views: [[a, 960, 540, 1], [a + 3.8, 1080, 430, 1.55]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#05021a', '#120840']); g.fillRect(0, 0, W, H); stars(g, t, 160);
      const cx = 760, cy = 560, R = 380; glow(g, cx, cy, 160, '255,220,140', 0.8, false); circle(g, cx, cy, 46, '#fff2b0');
      g.lineWidth = 3; g.strokeStyle = 'rgba(160,220,255,0.6)'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
      const k = smooth(clamp((t - a) / (b - a - 0.6))), ea = -2.2 + k * 1.75, ex = cx + Math.cos(ea) * R, ey = cy + Math.sin(ea) * R;
      // trajetória da rocha: uma elipse comprida que cruza a órbita
      g.setLineDash([10, 10]); g.strokeStyle = 'rgba(255,180,200,0.7)'; g.beginPath(); g.ellipse(cx + 420, cy - 120, 620, 260, -0.35, 0, TAU); g.stroke(); g.setLineDash([]);
      const aa = 2.7 + k * 0.65, axp = cx + 420 + Math.cos(aa) * 620 * Math.cos(-0.35) - Math.sin(aa) * 260 * Math.sin(-0.35), ayp = cy - 120 + Math.cos(aa) * 620 * Math.sin(-0.35) + Math.sin(aa) * 260 * Math.cos(-0.35);
      glow(g, ex, ey, 40, '80,180,255', 0.8, false); circle(g, ex, ey, 18, '#3fa0ff'); circle(g, ex - 4, ey - 4, 7, '#7fe0a0');
      asteroid(g, axp, ayp, 16, t, 1, 0);
      pill(g, t, a + 0.8, b - 0.2, 'no lugar errado, na hora errada', 1360, 220, '#ff2f6d', 40);
      g.font = '400 32px Poppins'; g.fillStyle = 'rgba(255,255,255,0.75)'; g.textAlign = 'center'; g.fillText('Terra', ex, ey + 50); g.fillText('Sol', cx, cy + 90);
    },
  };
}
/* ---------- 5.4: a entrada em brasa ---------- */
function entrada() {
  const a = line('5.4').a - 0.5, b = C5.fim;
  return {
    id: 'entrada', a, b, tin: { kind: 'fade', dur: 0.6 }, views: [[a, 1380, 260, 1.5], [a + 3.4, 960, 540, 1], [a + 6.8, 1200, 430, 1.5]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      const k = clamp((t - a) / (b - a));
      g.fillStyle = vgrad(g, 0, H, ['#0a1a6a', '#1a6ad0', '#5ad0f0', '#bff6ff']); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) cloud(g, 200 + i * 520 - k * 80, 760 + (i % 2) * 60, 1.4, '#e8f8ff', '#ffffff');
      path(g, `M 0 ${H - 120} C 600 ${H - 160} 1200 ${H - 110} ${W} ${H - 140} L ${W} ${H} L 0 ${H} Z`, '#1aa0c8'); path(g, `M 0 ${H - 60} C 500 ${H - 90} 1300 ${H - 50} ${W} ${H - 80} L ${W} ${H} L 0 ${H} Z`, '#ffd26a');
      // vem do nordeste (de cima, à direita) num ângulo íngreme
      const x = lerp(1700, 1050, k), y = lerp(-160, 560, k), heat = smooth(clamp(k * 1.6));
      g.save(); g.globalAlpha = heat; const L = 900;
      for (let i = 0; i < 4; i++) capsule(g, [[x + L * 0.5 * (1 - i * 0.2), y - L * 0.55 * (1 - i * 0.2)], [x, y]], 90 - i * 22, ['rgba(255,120,60,0.25)', 'rgba(255,170,80,0.45)', 'rgba(255,230,150,0.7)', '#ffffff'][i]);
      g.restore();
      glow(g, x, y, 260 * (0.5 + heat), '255,220,150', 0.9 * heat, false);
      asteroid(g, x, y, 70, t * 0.8, 1, heat);
      g.globalAlpha = heat * 0.9; path(g, `M ${x - 110} ${y + 40} Q ${x - 40} ${y + 120} ${x + 40} ${y + 110} Q ${x - 20} ${y + 60} ${x - 110} ${y + 40} Z`, '#fff6d0'); g.globalAlpha = 1;
      // o céu clareia como um segundo sol
      g.fillStyle = `rgba(255,250,230,${smooth(clamp((k - 0.6) / 0.4)) * 0.7})`; g.fillRect(0, 0, W, H);
      pill(g, t, line('5.4').a + 0.8, b - 0.3, 'atravessa o céu em segundos', 520, 160, '#ff7a2c', 40);
    },
  };
}

/* ---------- 6.1–6.2: o alvo e o ângulo ---------- */
const GULF = [[-98, 30], [-94, 29.5], [-90, 30], [-85, 30], [-82, 27], [-81, 25], [-80.4, 23], [-83, 22.5], [-87, 21.5], [-86.8, 21], [-87.5, 18.5], [-88.5, 17], [-91, 18.5], [-94, 18.3], [-96, 19.5], [-97.5, 22], [-97.7, 26]];
function alvo() {
  const a = C6.ini, b = tImpact - 0.2, tAng = line('6.2').a - 0.3;
  const P = (lo, la) => [960 + (lo + 89.5) * 42, 540 - (la - 22) * 46];
  return {
    id: 'alvo', a, b, tin: { kind: 'iris', dur: 0.7, at: [960, 540] }, views: [[a, 960, 540, 1], [a + 4, 960, 560, 1.8], [a + 8, 960, 500, 1.15], [tAng + 0.2, 960, 540, 1], [tAng + 4, 1150, 600, 1.6], [tAng + 8, 700, 360, 1.35]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      const ang = t > tAng, u = smooth(clamp((t - tAng) / 0.8));
      if (!ang || u < 1) {
        g.globalAlpha = 1 - u;
        g.fillStyle = vgrad(g, 0, H, ['#1aa0e8', '#1478d0']); g.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) { g.globalAlpha = 0.25 * (1 - u); capsule(g, [[rnd(i) * W, rnd(i + 4) * H], [rnd(i) * W + 60, rnd(i + 4) * H]], 3, '#bff0ff'); } g.globalAlpha = 1 - u;
        const LAND = [[-112, 36], [-79, 36], [-81, 31], [-80.4, 28], [-80.1, 26], [-81, 25.2], [-81.8, 26.4], [-82.8, 28], [-84, 30], [-86, 30.4], [-88, 30.4], [-89.4, 29.1], [-91, 29.4], [-94, 29.7], [-97, 28], [-97.4, 26], [-97.7, 24], [-97.4, 22], [-96.5, 20.4], [-95, 18.7], [-94, 18.2], [-92.5, 18.6], [-91.4, 18.5], [-90.6, 19.6], [-90.4, 21], [-89, 21.35], [-87.2, 21.55], [-86.8, 20.5], [-87.4, 19], [-88, 18], [-88.3, 16.4], [-88.9, 15.8], [-86, 15.9], [-84, 15.9], [-83.2, 15], [-83.5, 12], [-83.8, 11], [-112, 8]];
        const CUBA = [[-85, 21.9], [-82.4, 23.1], [-79.5, 22.9], [-77, 21.6], [-75, 20.7], [-74.2, 20.2], [-77.6, 19.9], [-80.2, 21.7], [-84, 21.7]];
        for (const [poly, c] of [[LAND, '#3fc46a'], [CUBA, '#3fc46a']]) { const d = 'M ' + poly.map(([lo, la]) => P(lo, la).join(' ')).join(' L ') + ' Z'; g.save(); g.translate(8, 10); path(g, d, 'rgba(0,40,80,0.3)'); g.restore(); path(g, d, c); }
        g.globalAlpha = (1 - u) * 0.5; path(g, 'M ' + [[-91.2, 22.6], [-86.6, 22.4], [-86.6, 21.5], [-90.4, 21.0], [-91.4, 21.6]].map(([lo, la]) => P(lo, la).join(' ')).join(' L ') + ' Z', '#9ff0ff'); g.globalAlpha = 1 - u;
        g.font = '400 30px Poppins'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText('Golfo do México', ...P(-91, 25.5)); g.fillStyle = 'rgba(20,60,30,0.75)'; g.fillText('América do Norte', ...P(-98, 33)); g.fillText('México', ...P(-101, 21));
        const [tx, ty] = P(-89.5, 21.4), pul = 1 + Math.sin(t * 5) * 0.08;
        g.lineWidth = 6; g.strokeStyle = '#ff2f6d'; g.beginPath(); g.arc(tx, ty, 40 * pul, 0, TAU); g.stroke(); capsule(g, [[tx - 60, ty], [tx + 60, ty]], 5, '#ff2f6d'); capsule(g, [[tx, ty - 60], [tx, ty + 60]], 5, '#ff2f6d');
        pill(g, t, a + 0.6, tAng, 'península de Iucatã (México)', tx, ty + 120, '#ff2f6d', 38, true);
        pill(g, t, say('6.1', 'Na época') - 0.2, tAng, 'mar raso, rochas ricas em enxofre', 960, 150, '#8b2cff', 38);
        g.globalAlpha = 1;
      }
      if (ang) {
        // corte: mar raso, calcário e camadas com enxofre; a trajetória chega a ~60°
        g.globalAlpha = u; g.fillStyle = vgrad(g, 0, H, ['#0a1a6a', '#2a7ad8', '#9fe8ff']); g.fillRect(0, 0, W, H);
        g.fillStyle = '#2ac4f0'; g.fillRect(0, 720, W, 70); g.fillStyle = '#e8d08a'; g.fillRect(0, 790, W, 90); g.fillStyle = '#ffe85a'; g.fillRect(0, 880, W, 70); g.fillStyle = '#c08a5a'; g.fillRect(0, 950, W, 200);
        g.font = '400 30px Poppins'; g.textAlign = 'left'; g.fillStyle = '#10204a'; g.fillText('mar raso', 60, 768); g.fillText('calcário', 60, 846); g.fillText('rochas com enxofre (gipsita)', 60, 926);
        const k = smooth(clamp((t - tAng - 0.6) / 2.4)), X = 1100, Y = 720, A = 60 * Math.PI / 180, L = 900;
        const sx = X + Math.cos(A) * L, sy = Y - Math.sin(A) * L, px = lerp(sx, X, k), py = lerp(sy, Y, k);
        g.setLineDash([16, 12]); g.lineWidth = 5; g.strokeStyle = '#ffd24a'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(X, Y); g.stroke(); g.setLineDash([]);
        g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(X, Y, 180, -A, 0); g.stroke();
        g.font = '700 54px Poppins'; g.fillStyle = '#ffffff'; g.fillText('≈ 60°', X + 200, Y - 70);
        glow(g, px, py, 90, '255,200,120', 0.8, false); asteroid(g, px, py, 40, t, 1, 0.8);
        pill(g, t, tAng + 0.4, b, 'vindo do nordeste', 560, 200, '#36a0f0', 38);
        pill(g, t, say('6.2', 'Segundo') - 0.2, b, 'quase o pior ângulo para o clima', 560, 300, '#ff2f6d', 38);
        g.globalAlpha = 1;
      }
    },
  };
}

/* ---------- o impacto: clarão, bola de fogo, cratera em corte ---------- */
function impacto() {
  const a = tImpact - 0.2, b = line('6.4').a - 0.6, tCr = say('6.3', 'Em minutos') - 0.4;
  return {
    id: 'impacto', a, b, tin: { kind: 'cut', dur: 0 }, views: [[a, 960, 600, 1], [tImpact + 1.6, 960, 520, 1.4], [tImpact + 5, 960, 560, 1.0], [tCr, 960, 620, 1.25], [tCr + 3.5, 960, 560, 1]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      const u = t - tImpact, sh = u > 0 && u < 2.5 ? (1 - u / 2.5) * 22 : 0;
      g.translate(Math.sin(t * 61) * sh, Math.cos(t * 47) * sh);
      if (t < tCr) {
        // visão de longe: o mar, o horizonte e a bola de fogo subindo
        g.fillStyle = vgrad(g, -40, H + 40, ['#2a0a4a', '#a02a5a', '#ff7a3a', '#ffd06a']); g.fillRect(-40, -40, W + 80, H + 80);
        path(g, `M -40 760 L ${W + 40} 760 L ${W + 40} ${H + 40} L -40 ${H + 40} Z`, '#3a1a5a');
        if (u > 0) {
          const k = clamp(u / 3.5), R = 110 + 190 * Math.sqrt(k);
          // anel de choque correndo sobre o mar
          g.globalAlpha = clamp(1 - k); g.lineWidth = 10; g.strokeStyle = '#ffe8b0'; g.beginPath(); g.ellipse(960, 762, R * 2.2, R * 0.16, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
          glow(g, 960, 700, R * 2.4, '255,190,110', 0.9, false);
          // cortina de destroços em cone
          g.globalAlpha = 0.32; path(g, `M ${960 - R * 0.35} 760 L ${960 - R * 1.6} ${760 - R * 1.5} L ${960 - R * 1.1} ${760 - R * 1.7} L 960 760 Z`, '#ff8a3a'); path(g, `M ${960 + R * 0.35} 760 L ${960 + R * 1.6} ${760 - R * 1.5} L ${960 + R * 1.1} ${760 - R * 1.7} L 960 760 Z`, '#ff8a3a'); g.globalAlpha = 1;
          // coluna e nuvem de fogo em bolhas
          for (let i = 0; i < 14; i++) { const h = rnd(i) * R * 1.9 + Math.sin(t * 2 + i) * R * 0.05, w = R * (0.32 + rnd(i + 5) * 0.28) * (0.6 + h / R / 3) * (1 + 0.07 * Math.sin(t * 3.3 + i * 1.7)); circle(g, 960 + (rnd(i + 9) - 0.5) * R * 0.5 + Math.sin(t * 1.7 + i) * R * 0.06, 760 - h, w, ['#ff5a3a', '#ff8a2c', '#ffb02e'][i % 3]); }
          for (let i = 0; i < 9; i++) { const an = Math.PI + i / 8 * Math.PI + Math.sin(t * 1.3 + i) * 0.08; circle(g, 960 + Math.cos(an) * R * 0.75, 760 - R * 1.7 + Math.sin(an) * R * 0.35, R * 0.38 * (1 + 0.08 * Math.sin(t * 2.7 + i)), ['#ffb02e', '#ff7a2c', '#ffd24a'][i % 3]); }
          circle(g, 960, 760 - R * 0.6, R * 0.42, '#fff2c0'); circle(g, 960, 760 - R * 1.7, R * 0.3, '#ffe8a0');
          for (let i = 0; i < 50; i++) { const a2 = -Math.PI * (0.08 + rnd(i) * 0.84), d = u * (220 + rnd(i + 3) * 520); circle(g, 960 + Math.cos(a2) * d * 1.3, 760 + Math.sin(a2) * d * 0.9 + u * u * 30, 3 + rnd(i) * 5, '#ffe08a'); }
        }
      } else {
        // corte da crosta: a cratera escava, o centro sobe e desaba num anel de picos
        g.fillStyle = vgrad(g, 0, H, ['#1a0838', '#3a1050']); g.fillRect(-40, -40, W + 80, H + 80);
        const k = clamp((t - tCr) / 6), depth = Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (1 - smooth(clamp((k - 0.45) / 0.4)) * 0.75), up = smooth(clamp((k - 0.4) / 0.3)) * (1 - smooth(clamp((k - 0.7) / 0.3)) * 0.85);
        const Y = 560, Wd = 1500 * (0.6 + 0.4 * smooth(clamp(k * 1.5)));
        const layers = [['#e8d08a', 0], ['#ffe85a', 60], ['#c08a5a', 120], ['#8a5a6a', 220], ['#5a3a6a', 360]];
        layers.forEach(([c, dy]) => { g.fillStyle = c; g.fillRect(-40, Y + dy, W + 80, 600); });
        let d = `M ${960 - Wd / 2 - 60} ${Y}`; for (let i = 0; i <= 60; i++) { const x = -1 + 2 * i / 60, prof = (1 - x * x) * 420 * depth - Math.exp(-x * x * 40) * 520 * up + Math.exp(-((Math.abs(x) - 0.35) ** 2) * 120) * -60 * smooth(clamp((k - 0.8) / 0.2)); d += ` L ${960 + x * Wd / 2} ${Y + prof}`; }
        path(g, d + ` L ${960 + Wd / 2 + 60} ${Y} L ${960 + Wd / 2 + 60} ${Y - 30} L ${960 - Wd / 2 - 60} ${Y - 30} Z`, '#1a0838');
        g.globalAlpha = 0.85; path(g, d + ` L ${960 + Wd / 2 + 60} ${Y} Z`, '#ff5a2a'); g.globalAlpha = 1;
        for (let i = 0; i < 30; i++) { const q = (k * 3 + rnd(i)) % 1, a2 = -Math.PI * (0.15 + rnd(i + 2) * 0.7); g.globalAlpha = 1 - q; circle(g, 960 + Math.cos(a2) * q * 800, Y + Math.sin(a2) * q * 500, 6, '#ffd24a'); } g.globalAlpha = 1;
        const lw = smooth(clamp((k - 0.6) / 0.3)); if (lw > 0) { g.globalAlpha = lw; capsule(g, [[960 - 750, 300], [960 + 750, 300]], 4, '#ffffff'); capsule(g, [[210, 280], [210, 320]], 4, '#ffffff'); capsule(g, [[1710, 280], [1710, 320]], 4, '#ffffff'); g.font = '700 50px Poppins'; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText('≈ 180 km', 960, 260); g.globalAlpha = 1; }
      }
      // clarão branco
      if (u > -0.05 && u < 1.6) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,252,240,${clamp(1 - u / 1.6) ** 1.5})`; g.fillRect(0, 0, W, H); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      pill(g, t, line('6.3').a + 0.3, tCr - 0.1, 'mais energia que bilhões de bombas de Hiroshima', 960, 150, '#ff2f6d', 36);
    },
  };
}
/* ---------- 6.4: rocha para o espaço e o tsunami ---------- */
function tsunami() {
  const a = line('6.4').a - 0.6, b = line('6.5').a - 0.4, tW = say('6.4', 'O mar recua');
  return {
    id: 'tsunami', a, b, tin: { kind: 'fade', dur: 0.5 }, views: [[a, 960, 500, 1], [a + 2.6, 960, 380, 1.7], [tW, 960, 540, 1], [tW + 3.4, 800, 450, 1.5], [tW + 6.6, 960, 540, 1]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (t < tW) {
        // a Terra vista de longe com a pluma de rocha saindo da atmosfera
        g.fillStyle = vgrad(g, 0, H, ['#05021a', '#120840']); g.fillRect(0, 0, W, H); stars(g, t, 160);
        g.save(); g.translate(960, 1250); globe(g, 0, 0, 900, 95, t); g.restore();
        const k = clamp((t - a) / (tW - a));
        for (let i = 0; i < 160; i++) { const an = -Math.PI / 2 + (rnd(i) - 0.5) * 1.6, d = 80 + k * (300 + rnd(i + 4) * 600); circle(g, 960 + Math.cos(an) * d * 1.3, 350 + Math.sin(an) * d * 0.5 + d * 0.2, 2 + rnd(i + 2) * 4, i % 3 ? '#ffb04a' : '#ffe08a'); }
        glow(g, 960, 350, 200, '255,180,100', 0.8, false);
        pill(g, t, a + 0.8, tW - 0.2, 'rocha derretida sai da atmosfera', 960, 140, '#ff7a2c', 38);
      } else {
        // a onda: uma parede de água que vem da direita
        const k = clamp((t - tW) / (b - tW));
        g.fillStyle = vgrad(g, 0, H, ['#3a1a6a', '#8a2a6a', '#ff7a5a']); g.fillRect(0, 0, W, H);
        path(g, `M 0 820 L ${W} 820 L ${W} ${H} L 0 ${H} Z`, '#1a6ab8');
        const x = lerp(2200, 500, smooth(k)), hgt = 560 + Math.sin(t * 2) * 10;
        // corpo da onda (vai para a esquerda): frente íngreme, costas longas
        const back2 = `M ${x - 60} 820 C ${x - 40} ${820 - hgt * 0.6} ${x - 10} ${820 - hgt} ${x + 120} ${820 - hgt} C ${x + 400} ${820 - hgt * 0.9} ${x + 900} ${820 - hgt * 0.3} ${x + 1500} 820 Z`;
        path(g, back2, '#1f86d0'); inside(g, new Path2D(back2), () => { g.fillStyle = vgrad(g, 820 - hgt, 820, ['#5fd8ff', '#1f86d0', '#155aa8']); g.fillRect(x - 100, 820 - hgt - 50, 1700, hgt + 60); for (let i = 0; i < 8; i++) capsule(g, [[x + 100 + i * 120, 820 - hgt * (0.85 - i * 0.07)], [x + 220 + i * 120, 820 - hgt * (0.8 - i * 0.07)]], 8, 'rgba(255,255,255,0.35)'); });
        // crista enrolando para a frente
        path(g, `M ${x + 120} ${820 - hgt} C ${x + 20} ${820 - hgt - 40} ${x - 120} ${820 - hgt + 10} ${x - 150} ${820 - hgt + 110} C ${x - 100} ${820 - hgt + 60} ${x - 40} ${820 - hgt + 50} ${x} ${820 - hgt + 90} C ${x + 20} ${820 - hgt + 30} ${x + 60} ${820 - hgt + 5} ${x + 120} ${820 - hgt} Z`, '#2a9ae0');
        capsule(g, [[x - 150, 820 - hgt + 110], [x - 80, 820 - hgt + 20], [x + 60, 820 - hgt - 18], [x + 180, 820 - hgt + 4]], 22, '#ffffff');
        for (let i = 0; i < 40; i++) { const q = (t * 1.2 + rnd(i)) % 1; g.globalAlpha = 1 - q; circle(g, x - 160 + rnd(i + 3) * 360 - q * 120, 820 - hgt + 60 - q * 120 + rnd(i) * 40, 5 + rnd(i) * 12, '#e8fbff'); } g.globalAlpha = 1;
        for (let i = 0; i < 12; i++) { const q = (t * 0.8 + rnd(i + 20)) % 1; circle(g, x - 80 - q * 200, 800 - rnd(i) * 30, 14 * (1 - q), 'rgba(255,255,255,0.6)'); }
        // escala: um prédio de 300 m e a altura de 1 km
        g.setLineDash([12, 10]); g.lineWidth = 4; g.strokeStyle = '#ffd24a'; g.beginPath(); g.moveTo(120, 820 - hgt); g.lineTo(W - 120, 820 - hgt); g.stroke(); g.setLineDash([]);
        pill(g, t, tW + 0.6, b - 0.2, 'onda inicial com mais de 1 km de altura', 620, 150, '#36a0f0', 38);
      }
    },
  };
}
/* ---------- 6.5: o primeiro dia, em camadas ---------- */
function primeiroDia() {
  const a = line('6.5').a - 0.4, b = C6.fim, tCh = say('6.5', 'No meio');
  return {
    id: 'primeiro-dia', a, b, tin: { kind: 'slide', dur: 0.7 }, views: [[a, 960, 540, 1], [a + 4, 860, 560, 1.3], [a + 8, 1200, 580, 1.3], [a + 11, 960, 540, 1.05]],
    draw(g, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#14044a', '#22137a', '#1638b8']); g.fillRect(0, 0, W, H);
      const k = smooth(clamp((t - a - 0.5) / 5)), X = 760, top = 180, bot = 960, Hc = bot - top;
      box(g, X - 140, top - 20, 280, Hc + 40, 30, 'rgba(255,255,255,0.12)');
      const lay = [['#6a4a8a', 0.2], ['#8a5a7a', 0.15], ['#b0604a', 0.25], ['#d08a4a', 0.2], ['#3a2a3a', 0.05], ['#e8d08a', 0.15]];
      let y = bot; lay.forEach(([c, f], i) => { const h = Hc * f * clamp(k * lay.length - i); g.fillStyle = c; g.fillRect(X - 120, y - h, 240, h); y -= h; });
      if (t > tCh) for (let i = 0; i < 8; i++) { const v = back(clamp((t - tCh - i * 0.15) / 0.4)); if (v > 0) { g.save(); g.translate(X - 80 + rnd(i) * 160, bot - Hc * 0.72 + rnd(i + 4) * 40); g.scale(v, v); g.rotate(rnd(i + 9) * 3); path(g, 'M -14 -6 L 12 -10 L 16 4 L -8 10 Z', '#1a1a1a'); g.restore(); } }
      g.font = '700 64px Poppins'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.fillText('> 100 m', 1000, 520);
      g.font = '400 38px Poppins'; g.fillStyle = '#ffe9b0'; g.fillText('de rocha derretida e destroços', 1004, 586); g.fillText('em um único dia', 1004, 636);
      pill(g, t, tCh + 0.4, b - 0.2, 'carvão: florestas já queimavam', 1300, 820, '#ff7a2c', 36);
      pill(g, t, a + 0.6, b - 0.2, 'perfuração da cratera, 2016', 1300, 220, '#8b2cff', 34);
    },
  };
}

export function shots() { return [espaco(), orbita(), entrada(), alvo(), impacto(), tsunami(), primeiroDia()]; }
