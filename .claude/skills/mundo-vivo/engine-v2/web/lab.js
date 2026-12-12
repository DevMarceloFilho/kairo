// Bancada de testes dos personagens: poses paradas e caminhadas, sem cenário.
import { W, H, vgrad, clamp } from './flat.js';
import { CHK } from './check.js';
import { gaitPlan, easedPath } from './gait.js';
import { trex, edmonto, trike, quetzalFly, quetzalWalk, mammal, blinkAt, tint, TREX } from './dinos.js';
import { valley, PAL } from './world.js';

export const LAB_DUR = (n) => ({ trex: 4, trexwalk: 9, edmowalk: 9, edmorun: 6 }[n] || 6);
const bg = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = vgrad(g, 0, H, ['#bfe9e4', '#8fd6cf', '#5bb8a8']); g.fillRect(0, 0, W, H); g.fillStyle = '#3f9b6e'; g.fillRect(0, 900, W, 180); };
const trexGait = (path, t0, t1, s) => gaitPlan({ path, t0, t1, legs: [0, 0.5], stride: (v) => s * clamp(150 + 0.95 * v / s, 170, 600), duty: (v) => (v / s > 420 ? 0.5 : 0.62), maxSwing: 0.5, settleGap: 0.3, settleDur: 0.28 });
let walk;
export function lab(g, t, name) {
  CHK.shot = name; bg(g);
  if (name === 'trex') {
    const s = 0.165;
    trex(g, 330, 900, { s, blink: blinkAt(t, 1) }, t);
    trex(g, 820, 900, { s, jaw: 0.5 + 0.5 * Math.sin(t * 2), head: 0.35 }, t);
    trex(g, 1260, 900, { s, crouch: 1, head: -0.15, look: 1 }, t);
    trex(g, 1720, 900, { s, facing: -1, jaw: 0.2 }, t);
  }
  if (name === 'trexbig') {
    trex(g, 760, 960, { s: 0.62, blink: blinkAt(t, 1), jaw: t > 2 ? 0.8 : 0, head: t > 2 ? 0.3 : 0 }, t);
  }
  if (name === 'edmobig') edmonto(g, 900, 960, { s: 0.75, blink: blinkAt(t, 1), neck: t > 3 ? 1 : 0, chew: t > 3 ? 1 : 0 }, t);
  if (name === 'dawn' || name === 'day') {
    const V = valley(name, PAL[name]), cam = { x: Math.sin(t * 0.3) * 60, y: 0, z: 1 };
    V.back(g, cam, t, { sunX: name === 'dawn' ? 1250 : 1500, sunY: name === 'dawn' ? 640 : 220, farBank: (g) => trex(g, 900 + t * 60, 772, { s: 0.11, P: tint(TREX, PAL[name].m2, 0.45), blink: 0 }, t) });
    V.bank(g, cam, t, { bushes: [[-120, 950, 80, 3], [1830, 940, 90, 5]], ferns: [[220, 980, 120, 1], [1500, 970, 140, 3], [1640, 985, 100, 4]], horsetails: [[420, 100, 1], [450, 130, 2], [1720, 110, 3]], rocks: [[1050, 960, 120, 70]] });
    edmonto(g, 640, 1000, { s: 0.2, neck: 1, blink: blinkAt(t, 1) }, t);
    edmonto(g, 1260, 1030, { s: 0.22, neck: 0.1, blink: blinkAt(t, 2), seed: 2 }, t);
    V.front(g, cam, t, { frontBushes: [[-60, 1090, 150, 1], [1960, 1080, 160, 2]], frontLeaves: [[-60, -20, 380, 0.55, 1], [30, -60, 330, 1.05, 2], [1990, -30, 400, 2.62, 3], [1880, -70, 320, 2.08, 4]] });
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (name === 'mamifero') {
    mammal(g, 420, 700, { s: 2.2, sniff: 1, blink: blinkAt(t, 1) }, t);
    mammal(g, 1300, 700, { s: 2.2, run: t * 4.5 }, t);
    mammal(g, 900, 1000, { s: 2.2, curl: 1 }, t);
  }
  if (name === 'quetz') {
    for (let i = 0; i < 4; i++) quetzalFly(g, 260 + i * 440, 330, { s: 0.55, flap: i * 0.25, blink: 0 }, t);
    quetzalFly(g, 1500, 700, { s: 0.55, flap: t * 0.9, glide: 0 }, t);
    quetzalWalk(g, 380, 1000, { s: 0.6, neck: 0 }, t); quetzalWalk(g, 900, 1000, { s: 0.6, neck: 1, beakOpen: 0.5 }, t);
  }
  if (name === 'trike') {
    trike(g, 700, 960, { s: 0.85, blink: blinkAt(t, 3), graze: t > 3 ? 1 : 0, bite: t > 3 ? 1 : 0 }, t);
    trike(g, 1600, 600, { s: 0.3, facing: -1, shake: Math.sin(t * 7) * 0.12 }, t);
  }
  if (name === 'edmo') {
    const s = 0.24;
    edmonto(g, 260, 560, { s, blink: blinkAt(t, 1) }, t);
    edmonto(g, 780, 560, { s, neck: 1, chew: 0 }, t);
    edmonto(g, 1380, 560, { s, rear: 0.5 + 0.5 * Math.sin(t * 1.2), neck: -0.7, reach: 30, chew: 1 }, t);
    edmonto(g, 400, 1000, { s, neck: -1, mouth: 0.5 + 0.5 * Math.sin(t * 3) }, t);
    edmonto(g, 1150, 1000, { s, facing: -1, neck: 0.4 }, t);
  }
  if (name === 'edmowalk' || name === 'edmorun') {
    const run = name === 'edmorun', s = 0.42;
    walk ||= run ? gaitPlan({ path: easedPath(0.3, 5.5, 4200, 0.5, 0.9), t0: 0, t1: 6, legs: [0, 0.5], stride: (v) => s * clamp(200 + 0.9 * v / s, 220, 760), duty: (v) => (v / s > 500 ? 0.38 : 0.6), maxSwing: 0.34, settleGap: 0.26 })
      : gaitPlan({ path: easedPath(0.5, 7.5, 2400, 0.9, 1.2), t0: 0, t1: 8.5, legs: [0, 0.25, 0.5, 0.75], stride: (v) => s * clamp(120 + 0.8 * v / s, 140, 420), duty: () => 0.66, maxSwing: 0.4, settleGap: 0.14 });
    const st = walk.at(t), cam = st.d - 800;
    g.save(); g.translate(-cam, 0); g.fillStyle = '#2f7d55'; for (let x = -400; x < 5600; x += 160) g.fillRect(x, 960, 70, 10);
    edmonto(g, st.d, 960, { s, st, id: 'edmo', lane: 960, blink: blinkAt(t, 2), neck: run ? -0.3 : 0.1 }, t); g.restore();
  }
  if (name === 'trexwalk') {
    // câmera acompanha o bicho; marcas no chão mostram o deslocamento real
    const s = 0.5;
    walk ||= trexGait(easedPath(0.5, 7.5, 2600, 0.9, 1.2), 0, 8.5, s);
    const st = walk.at(t), cam = st.d - 800;
    g.save(); g.translate(-cam, 0); g.fillStyle = '#2f7d55'; for (let x = -400; x < 3600; x += 160) g.fillRect(x, 960, 70, 10);
    trex(g, st.d, 960, { s, st, id: 'rex', lane: 960, blink: blinkAt(t, 2) }, t); g.restore();
  }

}
