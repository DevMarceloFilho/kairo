// base de desenho: traço, formas, membros, luz, chuva e textura. Tudo é função pura do tempo.
export const W = 1920, H = 1080;
export const INK = '#17121e';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => smooth((t - a) / (b - a));
export const back = (u) => { u = clamp(u); const c = 1.6; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
export const rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i; return lerp(rnd(i + s * 57), rnd(i + 1 + s * 57), smooth(f)) * 2 - 1; };

export function shape(g, d, fill, line = 6, ink = INK) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (line) { g.strokeStyle = ink; g.lineWidth = line; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(p); }
  return p;
}
export function ellipse(g, x, y, rx, ry, fill, line = 6, ink = INK, rot = 0) {
  g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (line) { g.strokeStyle = ink; g.lineWidth = line; g.stroke(); }
}
export function rect(g, x, y, w, h, r, fill, line = 6, ink = INK) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (line) { g.strokeStyle = ink; g.lineWidth = line; g.stroke(); }
}
export function stroke(g, d, color = INK, w = 6) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); }
/** recorta em um caminho e desenha por dentro (sombra, estampa) sem nunca vazar */
export function inside(g, path, fn) { g.save(); g.clip(path); fn(g); g.restore(); }
/** várias bolas fundidas num contorno só (cabelo cacheado, nuvem) */
export function blob(g, circles, fill, line = 6, ink = INK) {
  g.fillStyle = ink; for (const [x, y, r] of circles) { g.beginPath(); g.arc(x, y, r + line / 2, 0, 7); g.fill(); }
  g.fillStyle = fill; for (const [x, y, r] of circles) { g.beginPath(); g.arc(x, y, Math.max(0.1, r - line / 2), 0, 7); g.fill(); }
}
/** membro com contorno: curva grossa com borda de tinta */
export function limb(g, [a, c, b], w, fill, line = 6) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [col, wd] of [[INK, w + line * 1.6], [fill, w]]) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); }
}
export function glow(g, x, y, r, color, a = 1) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, color); gr.addColorStop(1, color.slice(0, 7) + '00');
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}

/** chama de vela tremendo */
export function flame(g, x, y, s, t, seed = 0) {
  const f = 1 + noise(t * 9, seed) * 0.09, sway = noise(t * 5, seed + 3) * 5 * s;
  glow(g, x, y - 22 * s, 190 * s * f, '#ff9a2e', 0.42);
  glow(g, x, y - 22 * s, 70 * s * f, '#ffd070', 0.55);
  shape(g, `M ${x} ${y} C ${x - 17 * s} ${y - 8 * s} ${x - 12 * s + sway * 0.4} ${y - 32 * s} ${x + sway} ${y - 54 * s * f} C ${x + 10 * s + sway * 0.4} ${y - 30 * s} ${x + 18 * s} ${y - 8 * s} ${x} ${y} Z`, '#ffb43a', 0);
  shape(g, `M ${x} ${y - 3 * s} C ${x - 8 * s} ${y - 9 * s} ${x - 6 * s} ${y - 22 * s} ${x + sway * 0.55} ${y - 33 * s * f} C ${x + 6 * s} ${y - 21 * s} ${x + 9 * s} ${y - 9 * s} ${x} ${y - 3 * s} Z`, '#fff3c4', 0);
}
export function candle(g, x, y, s, t, seed = 0) {
  ellipse(g, x, y, 52 * s, 12 * s, '#9a7a45', 5 * s);
  rect(g, x - 18 * s, y - 78 * s, 36 * s, 76 * s, 7 * s, '#efe4c8', 5 * s);
  shape(g, `M ${x - 18 * s} ${y - 68 * s} q ${7 * s} ${20 * s} ${13 * s} ${2 * s} q ${4 * s} ${-9 * s} ${10 * s} ${-1 * s}`, null, 4 * s, '#c9b995');
  stroke(g, `M ${x} ${y - 78 * s} l 0 ${-9 * s}`, INK, 4 * s);
  flame(g, x, y - 84 * s, s, t, seed);
}

/** mapa de luz: ambiente escuro + fontes; multiplica a cena para unificar tudo */
const lm = document.createElement('canvas'); lm.width = W / 2; lm.height = H / 2; const lg = lm.getContext('2d');
export function lighting(g, ambient, lights) {
  lg.globalCompositeOperation = 'source-over'; lg.fillStyle = ambient; lg.fillRect(0, 0, W / 2, H / 2);
  lg.globalCompositeOperation = 'lighter';
  for (const [x, y, r, color, a = 1] of lights) { const gr = lg.createRadialGradient(x / 2, y / 2, 0, x / 2, y / 2, r / 2); gr.addColorStop(0, color); gr.addColorStop(0.55, color + '99'); gr.addColorStop(1, color + '00'); lg.globalAlpha = a; lg.fillStyle = gr; lg.fillRect(0, 0, W / 2, H / 2); }
  lg.globalAlpha = 1;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(lm, 0, 0, W, H); g.restore();
}
export function rain(g, t, n, alpha, len = 46, slant = 0.22) {
  g.save(); g.strokeStyle = `rgba(190,210,255,${alpha})`; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const speed = 1500 + rnd(i) * 900, y = ((rnd(i + 7) * (H + 300) + t * speed) % (H + 300)) - 150, x = ((rnd(i + 13) * (W + 500) - y * slant) % (W + 500) + W + 500) % (W + 500) - 250;
    g.lineWidth = 1 + rnd(i + 3) * 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * slant, y + len * (0.6 + rnd(i + 5) * 0.6)); g.stroke();
  }
  g.restore();
}
const grain = document.createElement('canvas'); grain.width = 512; grain.height = 512;
{ const c = grain.getContext('2d'), im = c.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const v = 128 + (rnd(i) - 0.5) * 120; im.data.set([v, v, v, 255], i * 4); } c.putImageData(im, 0, 0); }
/** brilho (bloom): pega só as partes claras do quadro, desfoca e soma por cima, como lente de cinema */
const blc = document.createElement('canvas'); blc.width = W / 4; blc.height = H / 4; const blg = blc.getContext('2d');
export function bloom(g, k = 0.5) {
  blg.clearRect(0, 0, W / 4, H / 4); blg.filter = 'brightness(0.75) contrast(3.2) saturate(1.4) blur(5px)'; blg.drawImage(g.canvas, 0, 0, W / 4, H / 4); blg.filter = 'none';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = k; g.filter = 'blur(10px)'; g.drawImage(blc, 0, 0, W, H); g.filter = 'none'; g.restore();
}
/** cor da cena (grade): tinge sombras/meios-tons com soft-light */
export function grade(g, color, a = 0.3) { if (!color) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = a; g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore(); }
/** gotas de chuva paradas na lente (primeiríssimo plano, desfocadas) */
export function lensDrops(g, t, n = 9, a = 1) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(1.5px)';
  for (let i = 0; i < n; i++) { const r = 14 + rnd(i + 40) * 30, x = rnd(i + 41) * W, y = (rnd(i + 42) * H + t * (8 + rnd(i + 43) * 30)) % (H + 80) - 40;
    g.globalAlpha = 0.55 * a; g.fillStyle = 'rgba(190,210,255,0.10)'; g.beginPath(); g.ellipse(x, y, r, r * 1.12, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(230,240,255,0.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r, r * 1.12, 0, 0.3, 2.2); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.16, r * 0.12, 0, 0, 7); g.fill(); }
  g.restore();
}
export function finish(g, t, o = {}) {
  if (o.bloom !== 0) bloom(g, o.bloom ?? 0.45);
  if (o.grade) grade(g, o.grade, o.gradeA ?? 0.3);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${o.vig ?? 0.55})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.09;
  const f = Math.floor(t * 12), ox = -Math.floor(rnd(f) * 512), oy = -Math.floor(rnd(f + 99) * 512);
  for (let x = ox; x < W; x += 512) for (let y = oy; y < H; y += 512) g.drawImage(grain, x, y);
  g.restore();
}
