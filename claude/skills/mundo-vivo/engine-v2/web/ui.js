// Grafismo de documentário: título, legenda de local, ficha de espécie, etiquetas e régua.
import { W, H, clamp, lerp, smooth, back, box, capsule, path, inside, circle, rnd } from './flat.js';
import { show } from './check.js';

const font = (w, px) => `${w} ${px}px Poppins`;
/** volta para a tela (ignora a câmera virtual da tomada) */
export const screen = (g) => (g.__raw || g).setTransform(1, 0, 0, 1, 0, 0);
/** entra (0..1) e sai (1..0) em torno de [a, b] */
export const inout = (t, a, b, ein = 0.5, eout = 0.4) => Math.min(clamp((t - a) / ein), clamp((b - t) / eout));

/** título grande: letras entram uma a uma com espaçamento que fecha */
export function titleCard(g, t, a, b, text, sub) {
  if (t < a || t > b + 0.6 || !show('titulo')) return;
  screen(g);
  const k = inout(t, a, b, 1.2, 0.6), sp = lerp(16, 4, smooth((t - a) / 2.5));
  g.globalAlpha = k * 0.35; g.fillStyle = '#0a0530'; g.fillRect(0, 380, W, 300); g.globalAlpha = 1;
  g.font = font(700, 78); g.textAlign = 'left'; g.textBaseline = 'middle';
  const chars = [...text]; let wTot = 0; const ws = chars.map((c) => { const w = g.measureText(c).width + sp; wTot += w; return w; });
  let x = W / 2 - wTot / 2;
  chars.forEach((c, i) => {
    const u = clamp((t - a - i * 0.035) / 0.5), y = 510 + (1 - back(u)) * 40;
    g.globalAlpha = u * k; g.fillStyle = '#2a0a40'; g.fillText(c, x + 5, y + 6); g.fillStyle = '#fff6e0'; g.fillText(c, x, y); x += ws[i];
  });
  if (sub) { const u = clamp((t - a - 1.2) / 0.6); g.globalAlpha = u * k; g.font = font(700, 38); g.textAlign = 'center'; g.fillStyle = '#ffd24a'; g.fillText(sub, W / 2, 610); }
  g.globalAlpha = 1;
}
/** legenda de local, canto de baixo à esquerda: linha que cresce + texto */
export function placeTag(g, t, a, b, line1, line2, color = '#ffd24a') {
  if (t < a || t > b + 0.5 || !show('rotulo')) return;
  screen(g);
  const k = inout(t, a, b, 0.7, 0.5), L = smooth(clamp((t - a) / 0.6)) * 520;
  g.globalAlpha = k;
  capsule(g, [[96, 900], [96 + L, 900]], 6, color);
  g.font = font(700, 50); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1a0a3a'; g.fillText(line1, 100, 878); g.fillStyle = '#ffffff'; g.fillText(line1, 96, 874);
  g.font = font(400, 34); g.fillStyle = '#ffffff'; g.fillText(line2, 96, 950);
  g.globalAlpha = 1;
}
/** ficha de espécie: nome científico em itálico + dados */
export function speciesCard(g, t, a, b, name, facts, x = 96, y = 150, color = '#ff2f6d') {
  if (t < a || t > b + 0.5 || !show('rotulo')) return;
  screen(g);
  const k = inout(t, a, b, 0.6, 0.5), u = back(clamp((t - a) / 0.55));
  g.save(); g.globalAlpha = k; g.translate(x, y); g.scale(u, u);
  g.font = 'italic ' + font(700, 52); const w = Math.max(g.measureText(name).width + 70, 420);
  box(g, 10, 12, w, 86 + facts.length * 52, 16, 'rgba(10,4,40,0.35)'); box(g, 0, 0, w, 86 + facts.length * 52, 16, 'rgba(18,8,60,0.82)');
  box(g, 0, 0, 14, 86 + facts.length * 52, 7, color);
  g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(name, 40, 46);
  g.font = font(400, 34); facts.forEach((f, i) => { const v = clamp((t - a - 0.4 - i * 0.25) / 0.4); g.globalAlpha = k * v; g.fillStyle = '#ffe9b0'; g.fillText(f, 40 + (1 - v) * 20, 112 + i * 52); });
  g.restore();
}
/** etiqueta colorida que entra passando do ponto */
export function pill(g, t, at, until, text, x, y, color, size = 42, world = false) {
  const k = clamp((t - at) / 0.5), out = until ? clamp((until - t) / 0.35) : 1; if (k <= 0 || out <= 0 || !show('rotulo')) return;
  g.save(); if (!world) screen(g); g.translate(x, y + (1 - smooth(k)) * 40); const s = back(k) * out; g.scale(s, s);
  g.font = font(700, size); const w = g.measureText(text).width + size * 1.3, h = size * 1.75;
  box(g, -w / 2 + 8, -h / 2 + 10, w, h, 12, 'rgba(8,3,45,0.4)'); box(g, -w / 2, -h / 2, w, h, 12, color);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2);
  g.restore();
}
/** legenda da narração (só na prévia) */
export function caption(g, text) {
  if (!text) return; screen(g);
  g.font = font(700, 40); g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 60; box(g, W / 2 - w / 2, 984, w, 66, 14, 'rgba(10,4,40,0.62)'); g.fillStyle = '#ffffff'; g.fillText(text, W / 2, 1018);
}
