import { CHK } from './check.js';
const q = new URLSearchParams(location.search);
const labName = q.get('lab');
const mod = labName ? await import('./lab.js') : await import('./film.js');
const draw = labName ? (g, t) => mod.lab(g, t, labName) : mod.renderAt;
const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; document.body.appendChild(cv);
const g = cv.getContext('2d');
await document.fonts.load('700 60px Poppins'); await document.fonts.load('400 60px Poppins');
window.DURATION = labName ? mod.LAB_DUR(labName) : mod.TOTAL; window.FPS = 60;
window.INFO = () => (mod.info ? mod.info() : {});
window.frameJPEG = (f, qq) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; draw(g, f / 60); return cv.toDataURL('image/jpeg', qq); };

/* teste de movimento: colisão na mesma raia, parede, andar de ré, voar ao contrário, pé deslizando ou flutuando */
window.audit = (a, b, fps) => {
  const issues = {}, seen = {}, add = (type, key, t, val) => { const k = type + ' | ' + key; const r = (issues[k] ||= { tipo: type, quem: key, quadros: 0, primeiro: +t.toFixed(2), pior: 0 }); r.quadros++; r.pior = Math.max(r.pior, +val.toFixed(2)); };
  let prev = new Map(), frames = 0;
  for (let i = 0; a + i / fps <= b; i++) {
    const t = a + i / fps; CHK.rec = []; CHK.on = true; g.setTransform(1, 0, 0, 1, 0, 0); draw(g, t); CHK.on = false; frames++;
    const R = CHK.rec, cur = new Map();
    const bodies = R.filter((r) => r.k === 'body'), solids = R.filter((r) => r.k === 'solid');
    for (const r of R) { const key = r.s + ':' + r.id + (r.k === 'foot' ? '#' + r.leg : '') + ':' + r.k; cur.set(key, r); seen[r.k] = (seen[r.k] || 0) + 1; }
    for (let i1 = 0; i1 < bodies.length; i1++) for (let j = i1 + 1; j < bodies.length; j++) {
      const A = bodies[i1], B = bodies[j]; if (A.s !== B.s || Math.abs(A.lane - B.lane) >= 14) continue;
      const ov = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0); if (ov > 2) add('corpo entrando em corpo', A.s + ': ' + A.id + ' x ' + B.id, t, ov);
    }
    for (const A of bodies) for (const S of solids) {
      if (A.s !== S.s || Math.abs(A.lane - S.lane) >= S.tol) continue;
      const ov = Math.min(A.x1, S.x1) - Math.max(A.x0, S.x0); if (ov > 2) add('corpo entrando em objeto', A.s + ': ' + A.id + ' x ' + S.id, t, ov);
    }
    for (const [key, r] of cur) {
      const p = prev.get(key); if (!p) continue;
      if (r.k === 'body' || r.k === 'fly') { const vx = (r.x - p.x) * fps; if (Math.abs(vx) > 25 && Math.sign(vx) !== Math.sign(r.facing)) add(r.k === 'body' ? 'andando de ré' : 'voando/nadando ao contrário', r.s + ': ' + r.id, t, Math.abs(vx)); }
      if (r.k === 'foot' && r.planted && p.planted) { const d = Math.abs(r.x - p.x); if (d > 0.75) add('pé deslizando', r.s + ': ' + r.id + ' pata ' + r.leg, t, d); }
    }
    prev = cur;
  }
  return { de: a, ate: b, quadros: frames, medidos: seen, problemas: Object.values(issues) };
};

/* sobreposição por pixel entre dois grupos (rótulos, insetos, personagens que não usam raia) */
window.overlap = (a, b, fps, pairs) => {
  const full = document.createElement('canvas'); full.width = 1920; full.height = 1080; const f = full.getContext('2d');
  const small = document.createElement('canvas'); small.width = 480; small.height = 270; const sg = small.getContext('2d', { willReadFrequently: true });
  const mask = (t, n) => { CHK.probe = n; f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, 1920, 1080); draw(f, t); CHK.probe = null; sg.clearRect(0, 0, 480, 270); sg.drawImage(full, 0, 0, 480, 270); return sg.getImageData(0, 0, 480, 270).data; };
  return pairs.map(([p, qq]) => {
    let frames = 0, bad = 0, worst = 0, at = null; const drawn = [0, 0];
    for (let i = 0; a + i / fps <= b; i++) {
      const t = a + i / fps, A = mask(t, p), B = mask(t, qq); let n = 0;
      for (let k = 3; k < A.length; k += 4) { if (A[k] > 200) drawn[0]++; if (B[k] > 200) drawn[1]++; if (A[k] > 200 && B[k] > 200) n++; }
      frames++; if (n > 0) { bad++; if (n > worst) { worst = n; at = +t.toFixed(2); } }
    }
    return { par: p + ' x ' + qq, quadros: frames, comSobreposicao: bad, piorPx: worst, em: at, desenhou: drawn.every((v) => v > 0) };
  });
};
window.READY = true;
