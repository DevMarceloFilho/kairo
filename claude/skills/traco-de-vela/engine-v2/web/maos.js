import { W, H, INK, shape, ellipse, rect, stroke, finish } from './draw.js';
import { fillAll, vgrad } from './kit.js';
import { hand } from './chars.js';
export const DURATION = 2;
const lbl = (g, t, x, y) => { g.font = '700 34px Poppins'; g.textAlign = 'center'; g.fillStyle = '#fffaf0'; g.fillText(t, x, y); };
export function renderAt(g, t) {
  fillAll(g, '#2a3154'); g.fillStyle = vgrad(g, 0, H, '#3a4470', '#232a4a'); g.fillRect(0, 0, W, H);
  const poses = ['open', 'relaxed', 'fist', 'point', 'wave'];
  poses.forEach((p, i) => { hand(g, 220 + i * 360, 380, 0, 3.2, '#d99a6e', 1, p); lbl(g, p, 220 + i * 360, 470); });
  // pegadas: o cabo passa pelo punho na horizontal (y -30), entre a palma e os dedos
  hand(g, 300, 860, 0, 3.0, '#d99a6e', 1, 'grip', (g) => { rect(g, -70, -40, 150, 20, 8, '#3a2a2a', 4); ellipse(g, 150, -30, 70, 16, '#2a2a34', 5); });
  lbl(g, 'segurando a panela', 380, 1010);
  hand(g, 960, 860, 0, 3.0, '#d99a6e', 1, 'grip', (g) => { rect(g, -150, -110, 110, 120, 12, '#f6f0e6', 4); rect(g, -44, -44, 60, 28, 12, null, 7, '#f6f0e6'); });
  lbl(g, 'alça da caneca', 960, 1010);
  hand(g, 1600, 860, 0, 3.0, '#b87450', -1, 'grip', (g) => { for (let k = -4; k <= 4; k++) ellipse(g, k * 18, -30, 11, k % 2 ? 4 : 7, null, 5, '#d9b968', 0); });
  lbl(g, 'corrente', 1600, 1010);
  finish(g, t);
}
