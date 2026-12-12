// Montagem: tomadas de todos os capítulos em tempo absoluto, com transições.
import { W, H, clamp, smooth, ease, TAU, circle, capsule, box, vgrad } from './flat.js';
import { TOTAL, LINES } from './timeline.js';
import { CHK } from './check.js';
import { caption } from './ui.js';
import * as cap12 from './cap12.js';
import * as cap3 from './cap3.js';
import * as cap4 from './cap4.js';
import * as cap56 from './cap56.js';
import * as cap78 from './cap78.js';
import * as cap911 from './cap911.js';

export { TOTAL };
const SHOTS = [...cap12.shots(), ...cap3.shots(), ...cap4.shots(), ...cap56.shots(), ...cap78.shots(), ...cap911.shots()].sort((a, b) => a.a - b.a);
const LEG = new URLSearchParams(location.search).get('legenda') === '1';
let off = null;
const offscreen = () => { if (!off) { off = document.createElement('canvas'); off.width = W; off.height = H; } return off.getContext('2d'); };
const reset = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };

/* câmera virtual: um enquadramento por cima de tudo que a tomada desenha (vetor, então o zoom não perde nitidez) */
function viewProxy(g, M) {
  return new Proxy(g, {
    get(tg, p) {
      if (p === 'setTransform') return (a, b, c, d, e, f) => { tg.setTransform(...M); if (typeof a === 'object') tg.transform(a.a, a.b, a.c, a.d, a.e, a.f); else tg.transform(a, b, c, d, e, f); };
      if (p === 'resetTransform') return () => tg.setTransform(...M);
      if (p === '__raw') return tg;
      const v = tg[p]; return typeof v === 'function' ? v.bind(tg) : v;
    },
    set(tg, p, v) { tg[p] = v; return true; },
  });
}
/** views: [[t, cx, cy, z], ...] corte seco em cada t; dentro de cada enquadramento, aproximação lenta */
function viewMatrix(s, t) {
  let v = s.views[0]; for (const w of s.views) if (t >= w[0]) v = w;
  const z = v[3] * (1 + 0.022 * Math.max(0, t - v[0])); return [z, 0, 0, z, W / 2 - v[1] * z, H / 2 - v[2] * z];
}
function drawShot(g, s, t) {
  CHK.shot = s.id; reset(g); g.save();
  if (s.views) { const gp = viewProxy(g, viewMatrix(s, t)); gp.setTransform(1, 0, 0, 1, 0, 0); s.draw(gp, t); } else s.draw(g, t);
  g.restore(); reset(g);
}
function placeholder(g, t) {
  reset(g); g.fillStyle = vgrad(g, 0, H, ['#1a0b4a', '#2a1470']); g.fillRect(0, 0, W, H);
  g.font = '700 56px Poppins'; g.textAlign = 'center'; g.fillStyle = '#ffd24a'; g.fillText('em produção', W / 2, H / 2);
}

export function renderAt(g, t) {
  const i = SHOTS.findIndex((s) => t >= s.a && t < s.b);
  if (i < 0) placeholder(g, t);
  else {
    const s = SHOTS[i], prev = SHOTS[i - 1], tin = s.tin || { kind: 'cut', dur: 0 }, k = tin.dur ? clamp((t - s.a) / tin.dur) : 1;
    if (k >= 1 || !prev) drawShot(g, s, t);
    else if (tin.kind === 'fade') {
      drawShot(g, prev, t); const o = offscreen(); drawShot(o, s, t); reset(g); g.globalAlpha = smooth(k); g.drawImage(off, 0, 0); reset(g);
    } else if (tin.kind === 'iris') {
      drawShot(g, prev, t); const o = offscreen(); drawShot(o, s, t); reset(g);
      const R = Math.hypot(W, H) * 0.55 * ease(k), [cx, cy] = tin.at || [W / 2, H / 2];
      g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.drawImage(off, 0, 0); g.restore();
      g.lineWidth = 22 * (1 - k) + 5; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
    } else if (tin.kind === 'slide') { // painel novo desliza da direita, com borda clara
      drawShot(g, prev, t); const o = offscreen(); drawShot(o, s, t); reset(g);
      const x = W * (1 - ease(k)); g.save(); g.beginPath(); g.rect(x, 0, W, H); g.clip(); g.drawImage(off, 0, 0); g.restore(); box(g, x - 10, 0, 14, H, 6, '#fff6e0');
    } else if (tin.kind === 'trunk') { // tronco escuro passa na frente e troca a cena
      const x = W + 500 - (W + 1100) * smooth(k), edge = x + 150;
      drawShot(g, prev, t); const o = offscreen(); drawShot(o, s, t); reset(g);
      g.save(); g.beginPath(); g.rect(edge, 0, W, H); g.clip(); g.drawImage(off, 0, 0); g.restore();
      box(g, x - 40, -80, 380, H + 160, 90, '#151040'); capsule(g, [[x + 70, -60], [x + 70, H * 0.62]], 44, '#262070'); capsule(g, [[x + 150, H * 0.22], [x + 150, H + 60]], 28, '#262070');
      for (const [bx, by, r] of [[x + 40, 60, 160], [x + 320, 10, 120], [x + 60, H - 10, 180], [x + 340, H + 20, 130]]) circle(g, bx, by, r, '#151040');
    } else drawShot(g, s, t);
  }
  reset(g);
  if (LEG) { const l = LINES.find((l) => t >= l.a && t < l.b); if (l) { const words = l.txt.split(' '), parts = []; let cur = ''; for (const w of words) { if ((cur + ' ' + w).length > 48 && cur) { parts.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } parts.push(cur); const tot = parts.reduce((s, p) => s + p.length, 0); let acc = 0; for (const p of parts) { const a = l.a + (l.b - l.a) * acc / tot; acc += p.length; const b = l.a + (l.b - l.a) * acc / tot; if (t >= a && t < b) caption(g, p); } } }
  const f = Math.max(1 - t / 0.6, clamp((t - (TOTAL - 1)) / 1)); if (f > 0) { reset(g); g.fillStyle = `rgba(8,3,30,${f})`; g.fillRect(0, 0, W, H); }
}
export function info() {
  const cuts = [];
  for (const s of SHOTS) { cuts.push(s.a); for (const v of s.views || []) if (v[0] > s.a + 0.05) cuts.push(v[0]); for (const c of s.cuts || []) if (c > s.a + 0.05) cuts.push(c); }
  return { tomadas: SHOTS.map((s) => [s.id, +s.a.toFixed(2), +s.b.toFixed(2), s.tin?.kind || 'cut']), cortes: cuts.sort((a, b) => a - b).map((c) => +c.toFixed(2)) };
}
