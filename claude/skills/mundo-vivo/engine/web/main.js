import { renderAt, probe, footReport, footfalls, DURATION } from './scenes.js';
window.feet = footReport; window.footfalls = footfalls;
const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; document.body.appendChild(cv);
const g = cv.getContext('2d');
await document.fonts.load('700 60px Poppins');
window.DURATION = DURATION; window.FPS = 60;
window.frameJPEG = (f, q) => { renderAt(g, f / 60); return cv.toDataURL('image/jpeg', q); };
/* sobreposição entre grupos, quadro a quadro (pixels opacos nos dois), em 1/4 de resolução */
window.overlap = (fps) => {
  const full = document.createElement('canvas'); full.width = 1920; full.height = 1080; const f = full.getContext('2d');
  const small = document.createElement('canvas'); small.width = 480; small.height = 270; const sg = small.getContext('2d', { willReadFrequently: true });
  const mask = (t, n) => { probe(f, t, n); sg.clearRect(0, 0, 480, 270); sg.drawImage(full, 0, 0, 480, 270); return sg.getImageData(0, 0, 480, 270).data; };
  const phases = [['dia', 0, 8.7, [['mae', 'filhote'], ['mae', 'libelula'], ['filhote', 'libelula'], ['mae', 'peixe'], ['mae', 'borboletaBebe'], ['filhote', 'borboletaBebe']]], ['quadro', 9.5, 14.3, [['mae', 'rotulo'], ['mae', 'regua'], ['mae', 'borboleta'], ['rotulo', 'borboleta']]], ['noite', 15.4, 20, [['mae', 'filhote']]]];
  const out = [];
  for (const [name, a, b, pairs] of phases) for (const [p, q] of pairs) {
    let frames = 0, bad = 0, worst = 0, at = null, drawn = [0, 0];
    for (let t = a; t < b; t += 1 / fps) {
      const A = mask(t, p), B = mask(t, q); let n = 0;
      for (let i = 3; i < A.length; i += 4) { if (A[i] > 200) drawn[0]++; if (B[i] > 200) drawn[1]++; if (A[i] > 200 && B[i] > 200) n++; }
      frames++; if (n > 0) { bad++; if (n > worst) { worst = n; at = +t.toFixed(2); } }
    }
    out.push({ fase: name, par: p + ' x ' + q, quadros: frames, comSobreposicao: bad, piorPx: worst, em: at, desenhou: drawn.every((v) => v > 0) });
  }
  return out;
};
window.READY = true;
