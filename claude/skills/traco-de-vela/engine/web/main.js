import { W, H, finish } from './draw.js';
const page = new URLSearchParams(location.search).get('page') || 'film';
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
const g = cv.getContext('2d');
await document.fonts.load('700 60px Poppins');
if (page === 'sheet') {
  const { drawSheet } = await import('./sheet.js');
  window.frameJPEG = () => { drawSheet(g); return cv.toDataURL('image/jpeg', 0.95); };
} else {
  const { renderAt, DURATION } = await import('./shots.js');
  window.DURATION = DURATION;
  window.frameJPEG = (f, q) => { renderAt(g, f / 30); return cv.toDataURL('image/jpeg', q); };
}
window.READY = true;
