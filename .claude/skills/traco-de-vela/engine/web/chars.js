// personagens originais: a menina (franja inteira ou torta) e a mãe. Partes frontais desenhadas de um lado e espelhadas.
import { INK, shape, ellipse, rect, stroke, inside, blob, limb, clamp, lerp, noise, rnd } from './draw.js';

const both = (g, fn) => { for (const s of [1, -1]) { g.save(); g.scale(s, 1); fn(g, s); g.restore(); } };

function eyes(g, o, t, cfg) {
  const slot = Math.floor(t / 2.9), bt = slot * 2.9 + 0.5 + rnd(slot + cfg.seed) * 1.8;
  const blink = o.noBlink ? 0 : clamp(1 - Math.abs(t - bt) / 0.09);
  const open = clamp((o.open ?? 1) * (1 - blink));
  const [lx, ly] = o.look || [0, 0];
  for (const s of [1, -1]) {
    const x = s * cfg.x, y = cfg.y;
    if (open < 0.16) { stroke(g, `M ${x - cfg.rx} ${y} q ${cfg.rx} ${o.happy ? -20 : 14} ${cfg.rx * 2} 0`, INK, 7); continue; }
    const ry = cfg.ry * open;
    g.beginPath(); g.ellipse(x, y, cfg.rx, ry, 0, 0, 7); g.fillStyle = '#fbf6ec'; g.fill(); const clip = new Path2D(); clip.ellipse(x, y, cfg.rx, ry, 0, 0, 7);
    inside(g, clip, () => {
      const ir = cfg.iris * (o.small ? 0.72 : 1);
      ellipse(g, x + lx * 7, y + 2 + ly * 7, ir, ir, '#4a2414', 0); ellipse(g, x + lx * 7, y + 2 + ly * 7, ir * 0.58, ir * 0.58, '#130a08', 0);
      ellipse(g, x + lx * 7 - ir * 0.38, y + ly * 7 - ir * 0.34, ir * 0.3, ir * 0.3, '#ffffff', 0); ellipse(g, x + lx * 7 + ir * 0.4, y + 8 + ly * 7, ir * 0.14, ir * 0.14, '#ffffff', 0);
    });
    ellipse(g, x, y, cfg.rx, ry, null, 4);
    stroke(g, `M ${x - cfg.rx - 2} ${y - ry * 0.28} Q ${x} ${y - ry - 9} ${x + cfg.rx + 2} ${y - ry * 0.28}`, INK, 8);
    if (cfg.lashes) stroke(g, `M ${x + s * cfg.rx} ${y - ry * 0.3} l ${s * 12} -9`, INK, 5);
  }
}
function brows(g, o, cfg, color) {
  // brow: -1 preocupada, +1 brava
  const b = o.brow || 0, up = o.browUp || 0;
  for (const s of [1, -1]) {
    const x = s * cfg.x, y = cfg.y - cfg.ry - 17 - up * 12;
    stroke(g, `M ${x - s * 20} ${y + b * 12} Q ${x} ${y - 8} ${x + s * 22} ${y - b * 7 + 3}`, color, 8);
  }
}
function mouth(g, o, y, lip) {
  const kind = o.mouth || 'flat', open = o.talk || 0;
  if (open > 0.06 || kind === 'o') {
    const ry = kind === 'o' ? 13 : 6 + open * 19, rx = kind === 'o' ? 10 : 22 - open * 4;
    ellipse(g, 0, y + 3, rx, ry, '#4a1018', 5);
    const c = new Path2D(); c.ellipse(0, y + 3, rx, ry, 0, 0, 7);
    inside(g, c, () => { ellipse(g, 0, y + 3 + ry, rx * 0.8, ry * 0.55, '#d2606a', 0); rect(g, -rx, y + 2 - ry, rx * 2, Math.min(7, ry * 0.45), 2, '#f6efe4', 0); });
    return;
  }
  if (kind === 'tight') { stroke(g, `M -20 ${y + 4} Q 0 ${y - 1} 20 ${y + 4}`, lip, 8); stroke(g, `M -26 ${y + 1} l 5 6 M 26 ${y + 1} l -5 6`, INK, 4); }
  else if (kind === 'wavy') stroke(g, `M -24 ${y + 6} q 12 -9 24 -1 q 12 8 24 -2`, lip, 6);
  else if (kind === 'smile') stroke(g, `M -27 ${y - 4} Q 0 ${y + 22} 27 ${y - 4}`, lip, 7);
  else if (kind === 'frown') stroke(g, `M -22 ${y + 10} Q 0 ${y - 8} 22 ${y + 10}`, lip, 7);
  else stroke(g, `M -18 ${y + 3} Q 0 ${y + 8} 18 ${y + 3}`, lip, 7);
}

/* ---------- menina ---------- */
const SKIN = '#d99a6e', SKIN2 = '#b97a50', HAIR = '#2e1b17', HAIR2 = '#4a2d24', PJ = '#d9a23c', PJ2 = '#b9842a';
const FACE = 'M -96 -18 C -99 52 -62 101 0 106 C 62 101 99 52 96 -18 C 93 -90 52 -114 0 -114 C -52 -114 -93 -90 -96 -18 Z';
export function girlHead(g, o = {}, t = 0) {
  // cabelo de trás
  shape(g, 'M -118 -20 C -128 -112 -66 -146 0 -146 C 66 -146 128 -112 118 -20 C 124 40 130 74 118 100 C 100 112 74 106 66 88 L -66 88 C -74 106 -100 112 -118 100 C -130 74 -124 40 -118 -20 Z', HAIR, 7);
  both(g, () => { ellipse(g, 96, 14, 17, 22, SKIN, 6); stroke(g, 'M 96 6 q 9 7 0 18', SKIN2, 4); });
  const face = shape(g, FACE, SKIN, 7);
  inside(g, face, () => { g.globalAlpha = 0.28; both(g, () => ellipse(g, 58, 46, 26, 15, '#e0503c', 0)); g.globalAlpha = 1; ellipse(g, 0, 150, 150, 60, 'rgba(120,60,30,0.18)', 0); });
  eyes(g, o, t, { x: 40, y: 8, rx: 24, ry: 28, iris: 16, seed: 3 });
  brows(g, o, { x: 40, y: 8, ry: 28 }, HAIR);
  stroke(g, 'M -7 43 q 7 7 14 0', SKIN2, 6);
  g.fillStyle = SKIN2; for (const [x, y] of [[50, 39], [63, 47], [74, 37]]) for (const s of [1, -1]) { g.beginPath(); g.arc(x * s, y, 3.2, 0, 7); g.fill(); }
  mouth(g, o, 68, '#8a3434');
  // franja: antes do corte é inteira; depois fica torta
  const crooked = o.fringe !== 'inteira';
  const d = crooked
    ? 'M -104 -4 C -112 -92 -62 -132 0 -132 C 62 -132 112 -92 104 -24 L 90 -66 L 76 -57 L 62 -82 L 46 -70 L 30 -84 L 14 -66 L -2 -72 L -18 -50 L -34 -58 L -50 -34 L -66 -44 L -82 -16 Z'
    : 'M -104 -4 C -112 -92 -62 -132 0 -132 C 62 -132 112 -92 104 -4 L 86 -30 L 70 -12 L 48 -30 L 28 -10 L 4 -28 L -18 -9 L -40 -29 L -62 -12 L -82 -32 Z';
  const fr = shape(g, d, HAIR, 6);
  inside(g, fr, () => { for (let i = -4; i <= 4; i++) stroke(g, `M ${i * 9} -134 Q ${i * 24 + 10} -100 ${i * 23 + (crooked ? 18 : 4)} -46`, HAIR2, 4); });
  both(g, () => shape(g, 'M 92 -44 C 118 -20 112 30 122 82 C 108 92 94 84 92 66 C 100 30 88 0 80 -30 Z', HAIR, 6));
  stroke(g, 'M -70 -112 Q -30 -134 14 -131', HAIR2, 6);
  // presilha em forma de lua
  g.save(); g.translate(74, -86); g.rotate(0.5); shape(g, 'M 0 -17 A 18 18 0 1 0 15 11 A 13 13 0 1 1 0 -17 Z', '#8fd0e8', 4); g.restore();
}
function moons(g, path, x0, y0, x1, y1) {
  // estampa em grade alternada e espelhada
  inside(g, path, () => { g.fillStyle = '#fff0c8'; let row = 0; for (let y = y0 + 22; y < y1; y += 42, row++) for (let x = row % 2 ? 22 : 0; x <= x1; x += 44) for (const sx of x ? [1, -1] : [1]) { g.save(); g.translate(x * sx, y); g.scale(sx, 1); g.rotate(-0.5); g.fill(new Path2D('M 0 -8 A 8 8 0 1 0 7 5 A 6 6 0 1 1 0 -8 Z')); g.restore(); } });
}
export function hand(g, x, y, ang, s = 1, skin = SKIN, mir = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s * mir, s);
  // palma com quatro dedos e polegar, apontando para -y
  const p = 'M -25 14 C -29 -4 -27 -22 -26 -40 C -25 -50 -13 -50 -13 -40 L -12 -22 L -11 -50 C -10 -60 2 -60 2 -50 L 2 -23 L 4 -49 C 6 -59 17 -57 16 -47 L 15 -21 L 18 -38 C 21 -47 31 -44 29 -35 C 28 -20 28 -8 25 2 C 34 -8 46 -14 50 -6 C 54 3 40 16 26 24 C 14 34 -18 34 -25 14 Z';
  shape(g, p, skin, 5.5);
  g.restore();
}
/** o: {pose:'stand', arms:{L:[cotovelo, mao, angulo], R:...}, handsInFront} ; origem = pescoço */
export function girlBody(g, o = {}, t = 0) {
  const br = Math.sin(t * 2.2) * 2.5;
  // pernas
  if (!o.bust) for (const s of [1, -1]) { limb(g, [[s * 34, 250], [s * 38, 340], [s * 40, 440]], 54, PJ, 6); shape(g, `M ${s * 40 - 36} 462 C ${s * 40 - 38} 432 ${s * 40 + 38} 432 ${s * 40 + 36} 462 C ${s * 40 + 20} 478 ${s * 40 - 20} 478 ${s * 40 - 36} 462 Z`, '#e8e0d0', 6); }
  limb(g, [[0, -20], [0, 8], [0, 34]], 46, SKIN, 6);
  const torso = shape(g, `M -78 40 C -62 18 -34 14 -24 16 Q 0 44 24 16 C 34 14 62 18 78 40 C 94 ${96 + br} 90 190 86 262 Q 0 ${286 + br} -86 262 C -90 190 -94 ${96 + br} -78 40 Z`, PJ, 7);
  moons(g, torso, -90, 20, 90, 280);
  stroke(g, 'M -24 16 Q 0 46 24 16', PJ2, 10);
}
/** braço por cima do corpo; a = {s: lado (+1/-1), elbow:[x,y], hand:[x,y], ang} */
export function girlArm(g, a) {
  const sh = [a.s * 70, 62];
  limb(g, [sh, a.elbow, a.hand], 44, PJ, 6);
  const dx = a.hand[0] - a.elbow[0], dy = a.hand[1] - a.elbow[1], l = Math.hypot(dx, dy) || 1;
  hand(g, a.hand[0] + dx / l * 22, a.hand[1] + dy / l * 22, a.ang ?? Math.atan2(dy, dx) + Math.PI / 2, a.size ?? 0.82, SKIN, a.s);
}
export function girl(g, x, y, s, o = {}, t = 0) {
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
  girlBody(g, o, t);
  const arms = o.arms || [{ s: -1, elbow: [-112, 150], hand: [-104, 236] }, { s: 1, elbow: [112, 150], hand: [104, 236] }];
  for (const a of arms) if (!a.front) girlArm(g, a);
  g.save(); g.translate((o.headX || 0), -88 + Math.sin(t * 2.2) * 1.6); g.rotate((o.tilt || 0) + noise(t * 0.5, 2) * 0.012); girlHead(g, o, t); g.restore();
  for (const a of arms) if (a.front) girlArm(g, a);
  g.restore();
}

/* ---------- mãe ---------- */
const MS = '#b87450', MS2 = '#935838', CURL = '#241512', CURL2 = '#43281f', KNIT = '#2c7a7c', KNIT2 = '#1f5c60';
const CURLS = [[0, -128, 66], [62, -112, 56], [-62, -112, 56], [108, -66, 52], [-108, -66, 52], [124, -8, 46], [-124, -8, 46], [112, 46, 40], [-112, 46, 40], [36, -146, 50], [-36, -146, 50], [88, -126, 38], [-88, -126, 38]];
export function momHead(g, o = {}, t = 0) {
  blob(g, CURLS, CURL, 7);
  both(g, () => { ellipse(g, 94, 18, 16, 22, MS, 6); ellipse(g, 100, 52, 14, 17, null, 6, '#f0c24a'); });
  const face = shape(g, 'M -94 -22 C -96 48 -56 108 0 112 C 56 108 96 48 94 -22 C 90 -92 52 -116 0 -116 C -52 -116 -90 -92 -94 -22 Z', MS, 7);
  inside(g, face, () => { g.globalAlpha = 0.2; both(g, () => ellipse(g, 56, 48, 24, 14, '#c0382a', 0)); g.globalAlpha = 1; });
  eyes(g, o, t, { x: 38, y: 6, rx: 20, ry: 20, iris: 12.5, lashes: true, seed: 9 });
  brows(g, o, { x: 38, y: 6, ry: 20 }, CURL);
  stroke(g, 'M -3 14 C -2 30 -14 42 -9 49 Q 0 56 11 49', MS2, 6);
  mouth(g, o, 74, '#8e2f3c');
  // cachos da testa e faixa
  blob(g, [[-62, -84, 28], [-24, -98, 30], [20, -100, 30], [60, -86, 28], [84, -62, 20], [-84, -62, 20]], CURL, 6);
  shape(g, 'M -92 -98 Q 0 -150 92 -98 L 86 -76 Q 0 -124 -86 -76 Z', '#d9583e', 6);
  for (const [x, y] of [[-96, -118], [-44, -158], [10, -170], [66, -148], [112, -88], [-130, -42], [128, 22], [-112, 40]]) stroke(g, `M ${x - 15} ${y} a 15 13 0 1 1 24 8`, CURL2, 5);
}
export function momBody(g, o = {}, t = 0) {
  const br = Math.sin(t * 2) * 2;
  if (!o.bust) {
    for (const s of [1, -1]) limb(g, [[s * 42, 340], [s * 46, 470], [s * 46, 590]], 66, '#4b4a6a', 6);
    for (const s of [1, -1]) { const bare = o.oneShoe && s > 0; shape(g, `M ${s * 46 - 44} 622 C ${s * 46 - 48} 586 ${s * 46 + 48} 586 ${s * 46 + 44} 622 C ${s * 46 + 26} 640 ${s * 46 - 26} 640 ${s * 46 - 44} 622 Z`, bare ? '#e8ded0' : '#a83a34', 6); }
  }
  limb(g, [[0, -10], [0, 14], [0, 40]], 52, MS, 6);
  const torso = shape(g, `M -100 52 C -78 26 -44 20 -30 22 L 30 22 C 44 20 78 26 100 52 C 116 ${120 + br} 96 220 102 350 Q 0 374 -102 350 C -96 220 -116 ${120 + br} -100 52 Z`, KNIT, 7);
  inside(g, torso, () => { for (let x = -120; x <= 120; x += 22) stroke(g, `M ${x} 20 L ${x * 0.94} 380`, KNIT2, 4); });
  shape(g, 'M -34 22 L 0 150 L 34 22 Q 0 46 -34 22 Z', '#efe3cc', 6);
  both(g, () => stroke(g, 'M 36 24 L 4 158 L 8 352', KNIT2, 12));
  for (const y of [196, 246, 296]) ellipse(g, 20, y, 9, 9, '#e8d6a8', 4);
}
export function momArm(g, a) {
  const sh = [a.s * 92, 78];
  limb(g, [sh, a.elbow, a.hand], 52, KNIT, 6);
  const dx = a.hand[0] - a.elbow[0], dy = a.hand[1] - a.elbow[1], l = Math.hypot(dx, dy) || 1;
  hand(g, a.hand[0] + dx / l * 28, a.hand[1] + dy / l * 28, a.ang ?? Math.atan2(dy, dx) + Math.PI / 2, a.size ?? 0.95, MS, a.s);
}
export function mom(g, x, y, s, o = {}, t = 0) {
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
  momBody(g, o, t);
  const arms = o.arms || [{ s: -1, elbow: [-144, 190], hand: [-132, 300] }, { s: 1, elbow: [144, 190], hand: [132, 300] }];
  for (const a of arms) if (!a.front) momArm(g, a);
  g.save(); g.translate(o.headX || 0, -92 + Math.sin(t * 2) * 1.4); g.rotate((o.tilt || 0) + noise(t * 0.45, 7) * 0.012); momHead(g, o, t); g.restore();
  for (const a of arms) if (a.front) momArm(g, a);
  g.restore();
}
/** silhueta do Eco: só o contorno dos cachos e dos ombros, sem rosto */
export function echo(g, x, y, s, tilt, fill = '#05060c') {
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(g, 'M -100 52 C -78 26 -44 20 -30 22 L 30 22 C 44 20 78 26 100 52 C 122 150 100 330 118 640 L -118 640 C -100 330 -122 150 -100 52 Z', fill, 0);
  g.translate(0, -92); g.rotate(tilt); blob(g, CURLS, fill, 0, fill); ellipse(g, 0, 0, 96, 112, fill, 0);
  g.restore();
}
