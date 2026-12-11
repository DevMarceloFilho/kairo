// base vetorial chapada: sem contorno, volume por tons, fio de luz, brilho. Tudo é função pura do tempo.
export const W = 1920, H = 1080;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ease = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const seg = (t, a, b, e = ease) => e((t - a) / (b - a));
export const back = (u) => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
export const rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const TAU = Math.PI * 2;

export const circle = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, TAU); g.fillStyle = fill; g.fill(); };
export const oval = (g, x, y, rx, ry, fill, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); g.fillStyle = fill; g.fill(); };
export const path = (g, d, fill) => { const p = new Path2D(d); g.fillStyle = fill; g.fill(p); return p; };
export const box = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
/** traço grosso de pontas redondas: a "cápsula", assinatura do estilo */
export const capsule = (g, pts, w, color) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); };
export const inside = (g, p, fn) => { g.save(); g.clip(p); fn(g); g.restore(); };
export const vgrad = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; };
export function glow(g, x, y, r, rgb, a = 1, add = true) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.save(); if (add) g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
/** camada desenhada uma vez, com margem para a câmera se mexer */
export const PAD = 260, SS = 1.6;
export function layer(draw) { const c = document.createElement('canvas'); c.width = (W + PAD * 2) * SS; c.height = (H + PAD * 2) * SS; const g = c.getContext('2d'); g.scale(SS, SS); g.translate(PAD, PAD); draw(g); return c; }
export const blit = (g, img) => g.drawImage(img, -PAD, -PAD, W + PAD * 2, H + PAD * 2);
/** paralaxe: depth 0 = infinito, 1 = plano dos personagens, >1 = frente */
export function view(g, cam, depth) { const z = 1 + (cam.z - 1) * depth; g.setTransform(1, 0, 0, 1, 0, 0); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2 - cam.x * depth, -H / 2 - cam.y * depth); }

/* ---------- natureza ---------- */
/** moita: bolhas fundidas, luz em cima recortada por dentro */
export function bush(g, x, y, r, base, light, seed = 0, flatBottom = true) {
  const blobs = [[0, 0, r], [-r * 0.9, r * 0.28, r * 0.68], [r * 0.9, r * 0.28, r * 0.68], [-r * 0.45, -r * 0.42, r * 0.66], [r * 0.45, -r * 0.42, r * 0.66]];
  for (let i = 0; i < 8; i++) { const a = Math.PI + (i / 7) * Math.PI; blobs.push([Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.74, r * (0.24 + rnd(seed + i) * 0.14)]); }
  const p = new Path2D(); for (const [bx, by, br] of blobs) { p.moveTo(x + bx + br, y + by); p.arc(x + bx, y + by, br, 0, TAU); }
  g.save(); if (flatBottom) { g.beginPath(); g.ellipse(x, y - r * 0.9, r * 2.3, r * 1.78, 0, 0, TAU); g.clip(); }
  g.fillStyle = base; g.fill(p);
  inside(g, p, () => { oval(g, x - r * 0.25, y - r * 0.78, r * 1.15, r * 0.52, light); for (let i = 0; i < 7; i++) { const lx = x + (rnd(seed + i * 3) - 0.5) * r * 2.4, ly = y + (rnd(seed + i * 5) - 0.35) * r; capsule(g, [[lx, ly], [lx + r * 0.16, ly + r * 0.03]], r * 0.1, light); } });
  g.restore();
}
/** folha larga com nervura */
export function leaf(g, x, y, len, ang, base, light, width = 0.34) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const w = len * width, d = `M 0 0 C ${len * 0.22} ${-w} ${len * 0.78} ${-w * 0.92} ${len} 0 C ${len * 0.78} ${w * 0.92} ${len * 0.22} ${w} 0 0 Z`;
  const p = path(g, d, base); inside(g, p, () => path(g, `M 0 0 C ${len * 0.22} ${-w} ${len * 0.78} ${-w * 0.92} ${len} 0 Z`, light));
  capsule(g, [[len * 0.04, 0], [len * 0.5, -w * 0.1], [len * 0.9, 0]], Math.max(2, len * 0.022), base);
  g.restore();
}
export function palm(g, x, y, s, t, seed, c = {}) {
  const trunk = c.trunk || '#2c2a63', f1 = c.f1 || '#1d7a4c', f2 = c.f2 || '#55b34b';
  const sway = Math.sin(t * 1.5 + seed) * 0.085 + Math.sin(t * 3.4 + seed * 2) * 0.018, lean = (rnd(seed) - 0.5) * 90 * s;
  const tx = x + lean + sway * 120 * s, ty = y - 230 * s;
  capsule(g, [[x, y], [x + lean * 0.1, y - 130 * s], [tx, ty]], 22 * s, trunk);
  [-2.75, -2.2, -1.55, -0.9, -0.35, 0.25, 2.95].forEach((a, i) => leaf(g, tx, ty, (118 + rnd(seed + i) * 40) * s, a + Math.sin(t * 2.5 + seed + i * 0.9) * 0.14, i % 2 ? f2 : f1, i % 2 ? c.h1 || '#7fcf55' : c.h2 || '#2f9457', 0.2));
  for (const [dx, dy] of [[-13, 8], [11, 12], [0, -4]]) { circle(g, tx + dx * s, ty + dy * s, 12 * s, c.nut || '#f59a1b'); circle(g, tx + (dx - 3) * s, ty + (dy - 3) * s, 5 * s, c.nut2 || '#ffd04a'); }
}
export function fern(g, x, y, len, ang, color, t, seed) {
  const a = ang + Math.sin(t * 2.2 + seed) * 0.11, tip = [x + Math.cos(a) * len, y + Math.sin(a) * len], mid = [x + Math.cos(a - 0.35) * len * 0.62, y + Math.sin(a - 0.35) * len * 0.62];
  capsule(g, [[x, y], mid, tip], len * 0.035, color);
  for (let i = 1; i < 9; i++) { const u = i / 9.5, q = 1 - u, px = q * q * x + 2 * q * u * mid[0] + u * u * tip[0], py = q * q * y + 2 * q * u * mid[1] + u * u * tip[1], L = len * 0.2 * (1 - u * 0.7); for (const s of [-1, 1]) capsule(g, [[px, py], [px + Math.cos(a + s * 1.05) * L, py + Math.sin(a + s * 1.05) * L]], len * 0.045 * (1 - u * 0.5), color); }
}
export function cloud(g, x, y, s, base, hi) {
  for (const [dx, dy, r] of [[0, 0, 62], [-68, 18, 42], [70, 16, 46], [30, -34, 38], [-30, -26, 34], [128, 30, 24], [-122, 32, 20]]) circle(g, x + dx * s, y + dy * s, r * s, base);
  box(g, x - 130 * s, y + 20 * s, 270 * s, 36 * s, 18 * s, base);
  oval(g, x + 2 * s, y - 8 * s, 40 * s, 28 * s, hi); oval(g, x + 74 * s, y + 8 * s, 24 * s, 16 * s, hi);
}
export function rock(g, x, y, w, h, base, side, hi) {
  const d = `M ${x - w / 2} ${y} C ${x - w * 0.52} ${y - h * 0.55} ${x - w * 0.34} ${y - h} ${x - w * 0.06} ${y - h * 0.97} C ${x + w * 0.14} ${y - h * 1.06} ${x + w * 0.32} ${y - h * 0.9} ${x + w * 0.38} ${y - h * 0.62} C ${x + w * 0.5} ${y - h * 0.42} ${x + w * 0.5} ${y - h * 0.18} ${x + w / 2} ${y} Z`;
  const p = path(g, d, base);
  inside(g, p, () => {
    path(g, `M ${x + w * 0.1} ${y - h * 1.1} C ${x - w * 0.04} ${y - h * 0.6} ${x + w * 0.16} ${y - h * 0.34} ${x + w * 0.06} ${y} L ${x + w} ${y} L ${x + w} ${y - h * 1.2} Z`, side);
    capsule(g, [[x - w * 0.3, y - h * 0.66], [x - w * 0.3, y - h * 0.28]], w * 0.075, hi);
    capsule(g, [[x - w * 0.15, y - h * 0.84], [x - w * 0.15, y - h * 0.6]], w * 0.055, hi);
    capsule(g, [[x - w * 0.12, y - h * 0.46], [x - w * 0.12, y - h * 0.42]], w * 0.055, hi);
    capsule(g, [[x - w * 0.34, y - h * 0.8], [x - w * 0.08, y - h * 0.97], [x + w * 0.2, y - h * 0.9]], w * 0.035, hi);
  });
}
/** faixas de luz diagonais, translúcidas */
export function rays(g, t, color, alpha, x0 = 900) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  [[0, 90], [190, 36], [330, 150], [610, 54]].forEach(([dx, w], i) => { g.globalAlpha = alpha * (0.75 + 0.25 * Math.sin(t * 0.8 + i * 1.7)); g.fillStyle = color; const x = x0 + dx + Math.sin(t * 0.25 + i) * 22; g.beginPath(); g.moveTo(x, -40); g.lineTo(x + w, -40); g.lineTo(x + w - 620, H + 40); g.lineTo(x - 620, H + 40); g.fill(); });
  g.restore();
}
export function dragonfly(g, x, y, s, t, ang = 0) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  const f = Math.abs(Math.sin(t * 38));
  for (const [ox, a, l] of [[-4, -2.05, 62], [12, -1.15, 70]]) { for (const k of [0, 1]) { g.save(); g.globalAlpha = k ? 0.85 : 0.35; g.translate(ox, -4); g.rotate(a + (k ? f * 0.55 : f * 0.2) - 0.25); oval(g, l / 2, 0, l / 2, 9, '#f3fbff'); g.restore(); } }
  capsule(g, [[-58, 6], [-8, 0]], 9, '#6a1b55'); oval(g, 6, 0, 18, 12, '#8a2466'); circle(g, 26, -2, 12, '#3a1048'); circle(g, 31, -6, 4.5, '#ffd0f0');
  for (const lx of [-2, 10, 20]) capsule(g, [[lx, 8], [lx + 3, 22]], 3, '#3a1048');
  g.restore();
}
export function butterfly(g, x, y, s, t, seed, c = '#ffffff') {
  const f = 0.25 + 0.75 * Math.abs(Math.sin(t * 9 + seed));
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 2 + seed) * 0.25); g.scale(s, s);
  for (const sx of [-1, 1]) { oval(g, sx * 9 * f, -5, 10 * f, 9, c, sx * 0.5); oval(g, sx * 7 * f, 6, 7 * f, 6, c, -sx * 0.5); }
  capsule(g, [[0, -9], [0, 9]], 3.5, '#33285e'); g.restore();
}
/** grão leve e vinheta suave */
const noiseC = document.createElement('canvas'); noiseC.width = noiseC.height = 384;
{ const c = noiseC.getContext('2d'), im = c.createImageData(384, 384); for (let i = 0; i < 384 * 384; i++) { const v = 128 + (rnd(i) - 0.5) * 90; im.data.set([v, v, v, 255], i * 4); } c.putImageData(im, 0, 0); }
export function finish(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const vg = g.createRadialGradient(W / 2, H * 0.48, H * 0.5, W / 2, H / 2, W * 0.66); vg.addColorStop(0, 'rgba(10,5,50,0)'); vg.addColorStop(1, 'rgba(10,5,50,0.38)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.05; for (let x = 0; x < W; x += 384) for (let y = 0; y < H; y += 384) g.drawImage(noiseC, x, y);
  g.restore();
}

/** garça vista de longe: o desenho das asas muda ao longo da batida */
export function heron(g, x, y, s, t, seed, color = '#ffffff', shade = '#c9f1ee') {
  const ph = t * 7.2 + seed * 2.1, f = Math.sin(ph), glide = Math.max(0, Math.sin(t * 0.9 + seed) - 0.6) * 2.5, w = f * (1 - Math.min(1, glide)) + 0.12;
  g.save(); g.translate(x, y + Math.cos(ph) * 5 * s); g.scale(s, s); g.rotate(-0.05 + f * 0.04);
  const wing = (c, k, dx) => { path(g, `M ${-8 + dx} 0 Q ${-4 + dx} ${-52 * w * k} ${-44 + dx} ${-66 * w * k} Q ${-6 + dx} ${-40 * w * k} ${22 + dx} 2 Z`, c); };
  wing(shade, 0.85, 12);
  capsule(g, [[-30, 3], [-2, 5], [22, 0]], 13, color); capsule(g, [[20, -1], [34, -9], [44, -8]], 6, color);
  capsule(g, [[43, -8], [60, -6]], 3.5, '#f59a1b'); capsule(g, [[-28, 6], [-58, 12]], 2.6, '#f59a1b'); circle(g, 42, -10, 5, color); circle(g, 44, -11, 1.6, '#14204a');
  wing(color, 1, 0);
  g.restore();
}
/** respingo: gotas alongadas em leque, com gravidade, e anéis que se abrem na água */
export function splash(g, x, y, age, size = 1, seed = 0, color = '#ffffff') {
  if (age < 0 || age > 1.3) return;
  for (let i = 0; i < 3; i++) { const u = (age - i * 0.13) / 0.9; if (u <= 0 || u >= 1) continue; g.globalAlpha = (1 - u) * 0.85; g.strokeStyle = color; g.lineWidth = 7 * (1 - u) + 1.5; g.beginPath(); g.ellipse(x, y, (22 + u * 130) * size, (5 + u * 26) * size, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  for (let i = 0; i < 18; i++) {
    const ang = -Math.PI / 2 + ((i / 17) - 0.5) * 2.3 + (rnd(seed + i) - 0.5) * 0.2, sp = (230 + rnd(seed + i + 5) * 260) * size, vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp, G = 950;
    const px = x + vx * age, py = y + vy * age + 0.5 * G * age * age; if (py > y + 4) continue;
    const dvy = vy + G * age, l = Math.hypot(vx, dvy) || 1, len = Math.min(30, l * 0.055) * size;
    capsule(g, [[px, py], [px - (vx / l) * len, py - (dvy / l) * len]], (4 + rnd(seed + i + 9) * 6) * size * Math.max(0.25, 1 - age * 0.7), color);
  }
}
export function fish(g, x, y, ang, s, t) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  const w = Math.sin(t * 34) * 0.35;
  g.save(); g.translate(-34, 0); g.rotate(w); path(g, 'M 2 0 L -28 -20 Q -20 0 -28 20 Z', '#ff7a1a'); g.restore();
  const body = path(g, 'M -38 0 C -18 -28 28 -24 42 0 C 28 22 -18 26 -38 0 Z', '#ffb21f');
  inside(g, body, () => { oval(g, 4, 18, 40, 15, '#ffe27a'); oval(g, -6, -18, 36, 11, '#ff7a1a'); });
  capsule(g, [[-8, -2], [4, 10]], 5, '#ff7a1a'); circle(g, 24, -5, 7, '#ffffff'); circle(g, 26, -5, 4, '#2a0f3d');
  g.restore();
}
/** poeira de passada */
export function puff(g, x, y, age, color) {
  if (age < 0 || age > 0.55) return; const u = age / 0.55;
  g.globalAlpha = (1 - u) * 0.75; for (const [dx, dy, r] of [[-26, -6, 11], [-6, -14, 14], [16, -5, 10]]) circle(g, x + dx * (0.6 + u), y + dy * (0.4 + u), r * (0.5 + u * 0.8), color); g.globalAlpha = 1;
}
