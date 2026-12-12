// kit do estilo Traço de Vela: câmera, cômodo, porta, corrente, mesa, janela, balão e legenda
import { W, H, INK, clamp, lerp, smooth, rnd, shape, ellipse, rect, stroke, inside } from './draw.js';

/** câmera: aproxima de (x,y) com zoom z */
export const cam = (g, z, x = W / 2, y = H / 2) => { g.setTransform(1, 0, 0, 1, 0, 0); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-x, -y); };
export const reset = (g) => g.setTransform(1, 0, 0, 1, 0, 0);
export const fillAll = (g, c) => { reset(g); g.fillStyle = c; g.fillRect(0, 0, W, H); };
export const vgrad = (g, y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };

/* ---------- cozinha / entrada ---------- */
export function wall(g, warm) {
  g.fillStyle = warm ? '#e9d2a8' : '#6d7496'; g.fillRect(-300, -200, W + 600, 1080);
  g.strokeStyle = warm ? '#dfc596' : '#636a8c'; g.lineWidth = 3; for (let x = -280; x < W + 300; x += 74) { g.beginPath(); g.moveTo(x, -200); g.lineTo(x, 880); g.stroke(); }
  g.fillStyle = warm ? '#9a6a45' : '#3d3f5c'; g.fillRect(-300, 880, W + 600, 500);
  for (let i = -8; i < 20; i++) stroke(g, `M ${i * 150 + 60} 884 L ${i * 190 - 120} 1180`, warm ? '#80543a' : '#32344e', 4);
  rect(g, -300, 856, W + 600, 28, 0, warm ? '#caa878' : '#565d80', 5);
}
export function door(g, x, y, w, h, o = {}) {
  rect(g, x - 30, y - 30, w + 60, h + 30, 8, '#7a5a46', 8);
  g.save();
  if (o.open) { rect(g, x, y, w, h, 2, '#04060f', 6); o.beyond(g); const dw = w * (1 - o.open); g.beginPath(); g.rect(x + w - dw, y, dw, h); g.clip(); }
  const ox = o.open ? w * o.open * 0.0 : 0;
  rect(g, x + ox, y, w, h, 4, '#8f5f47', 7);
  for (const [px, py, pw, ph] of [[0.1, 0.06, 0.34, 0.36], [0.56, 0.06, 0.34, 0.36], [0.1, 0.52, 0.34, 0.4], [0.56, 0.52, 0.34, 0.4]]) { rect(g, x + w * px, y + h * py, w * pw, h * ph, 8, '#7f5240', 5); rect(g, x + w * px + 14, y + h * py + 14, w * pw - 28, h * ph - 28, 5, '#98664c', 3); }
  ellipse(g, x + w / 2, y + h * 0.3, 15, 15, '#c9a35a', 5); ellipse(g, x + w / 2, y + h * 0.3, 6, 6, '#0b0d18', 0);
  g.restore();
}
export function chain(g, a, b, sag, sw = 0) {
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = lerp(a[0], b[0], u) + sw * Math.sin(u * Math.PI), y = lerp(a[1], b[1], u) + sag * Math.sin(u * Math.PI);
    const u2 = (i + 0.5) / n, x2 = lerp(a[0], b[0], u2) + sw * Math.sin(u2 * Math.PI), y2 = lerp(a[1], b[1], u2) + sag * Math.sin(u2 * Math.PI);
    const ang = Math.atan2(y2 - y, x2 - x), r = Math.hypot(b[0] - a[0], b[1] - a[1]) / n * 0.72;
    ellipse(g, x, y, r, i % 2 ? r * 0.34 : r * 0.62, null, r * 0.52, INK, ang); ellipse(g, x, y, r, i % 2 ? r * 0.34 : r * 0.62, null, r * 0.28, '#d9b968', ang);
  }
}
export function table(g, x, y, w) {
  for (const px of [x + 26, x + w - 26]) rect(g, px - 13, y + 20, 26, 880 - y - 20, 6, '#6e4633', 6);
  rect(g, x - 10, y, w + 20, 30, 10, '#9a6a4a', 7);
}
export function rainWindow(g, x, y, w, h, t, warm) {
  rect(g, x - 14, y - 14, w + 28, h + 28, 8, warm ? '#f3e6cc' : '#8a90ae', 7);
  rect(g, x, y, w, h, 4, warm ? '#ffcf8a' : '#141d3c', 6);
  const p = new Path2D(); p.rect(x, y, w, h);
  inside(g, p, () => {
    if (warm) { ellipse(g, x + w * 0.68, y + h * 0.66, 46, 46, '#fff0b8', 0); for (let i = 0; i < 6; i++) rect(g, x + i * w / 5.5 - 10, y + h - 70 - rnd(i) * 70, w / 7, 150, 3, '#d98f6a', 0); }
    else { g.save(); g.translate(0, 0); for (let i = 0; i < 46; i++) { const yy = y + ((rnd(i) * h + t * (700 + rnd(i + 2) * 300)) % (h + 40)) - 20, xx = x + rnd(i + 8) * w; stroke(g, `M ${xx} ${yy} l -6 24`, 'rgba(180,200,255,0.55)', 2); } g.restore(); }
  });
  stroke(g, `M ${x + w / 2} ${y} v ${h} M ${x} ${y + h / 2} h ${w}`, INK, 8); stroke(g, `M ${x + w / 2} ${y} v ${h} M ${x} ${y + h / 2} h ${w}`, warm ? '#f3e6cc' : '#8a90ae', 4);
  rect(g, x - 30, y + h + 12, w + 60, 20, 6, warm ? '#f3e6cc' : '#8a90ae', 6);
}

// posições de luz seguem a câmera
export const camX = (g, x, y) => { const m = g.getTransform(); return m.a * x + m.c * y + m.e; };
export const camY = (g, x, y) => { const m = g.getTransform(); return m.b * x + m.d * y + m.f; };

export function bubble(g, text, x, y, pop, rot) {
  if (pop <= 0) return;
  g.save(); g.translate(x, y); g.scale(pop, pop); g.rotate(rot); g.font = '700 46px Poppins'; const w = g.measureText(text).width + 70;
  shape(g, `M ${-w / 2 + 40} -48 H ${w / 2 - 40} Q ${w / 2} -48 ${w / 2} -8 V 8 Q ${w / 2} 48 ${w / 2 - 40} 48 H 14 L -16 82 L -14 48 H ${-w / 2 + 40} Q ${-w / 2} 48 ${-w / 2} 8 V -8 Q ${-w / 2} -48 ${-w / 2 + 40} -48 Z`, '#fffaf0', 6);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore();
}
/* ---------- legendas ---------- */
export function caption(g, t, caps) {
  const c = caps.find(([a, b]) => t >= a && t < b); if (!c) return;
  const k = clamp((t - c[0]) / 0.14);
  g.save(); g.translate(W / 2, H - 92 + (1 - smooth(k)) * 12); g.globalAlpha = k; g.font = '700 56px Poppins'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const parts = c[2].split('*'), widths = parts.map((p) => g.measureText(p).width); let x = -widths.reduce((a, b) => a + b, 0) / 2;
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 16; g.shadowOffsetY = 4;
  parts.forEach((p, i) => { g.lineWidth = 12; g.strokeStyle = '#0e0a16'; g.strokeText(p, x, 0); g.shadowColor = 'transparent'; g.fillStyle = i % 2 ? '#ffc455' : '#fffaf0'; g.fillText(p, x, 0); x += widths[i]; });
  g.restore();
}

