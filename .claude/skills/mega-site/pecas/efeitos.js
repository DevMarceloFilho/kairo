/* Efeitos Jarvis — biblioteca própria, JS puro, sem dependências.
 * Todos respeitam "reduzir movimento" e deixam o conteúdo visível sem JS.
 * Uso: <script type="module"> import { aurora } from "./efeitos.js"; aurora(canvas); </script>
 */

export const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const toque = matchMedia("(pointer: coarse)").matches;

/* ---------- 1. Aurora: fundo com shader WebGL ---------- */
export function aurora(canvas, { cores = ["#0b0b1a", "#5b2bff", "#00d1b2", "#ff4d8d"], velocidade = 0.12 } = {}) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) { canvas.style.background = `linear-gradient(135deg, ${cores.join(",")})`; return () => {}; }
  const vs = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const fs = `precision mediump float;
    uniform vec2 r; uniform float t; uniform vec3 c0, c1, c2, c3;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*n(p); p *= 2.02; a *= .5; } return v; }
    void main(){
      vec2 uv = gl_FragCoord.xy / r; vec2 p = uv * vec2(r.x/r.y, 1.) * 2.2;
      float a = fbm(p + vec2(t*.6, -t*.4)), b = fbm(p*1.3 + a + vec2(-t*.3, t*.5));
      vec3 col = mix(c0, c1, smoothstep(.25, .75, a));
      col = mix(col, c2, smoothstep(.45, .9, b) * .8);
      col = mix(col, c3, smoothstep(.7, 1., a*b*1.6) * .6);
      col *= .65 + .5*uv.y;
      gl_FragColor = vec4(col, 1.);
    }`;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  ["c0", "c1", "c2", "c3"].forEach((k, i) => gl.uniform3fv(gl.getUniformLocation(prog, k), rgb(cores[i] || cores[0])));
  const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t");
  const escala = 0.5; // meia resolução: leve e suave
  const medir = () => { canvas.width = canvas.clientWidth * escala; canvas.height = canvas.clientHeight * escala;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uR, canvas.width, canvas.height); };
  medir(); addEventListener("resize", medir);
  let vivo = true, id;
  const quadro = (ms) => { gl.uniform1f(uT, (ms / 1000) * velocidade); gl.drawArrays(gl.TRIANGLES, 0, 3); if (vivo && !calmo) id = requestAnimationFrame(quadro); };
  new IntersectionObserver(([e]) => { vivo = e.isIntersecting; if (vivo && !calmo) id = requestAnimationFrame(quadro); }).observe(canvas);
  quadro(8000);
  return () => { vivo = false; cancelAnimationFrame(id); };
}

/* ---------- 2. Carta holográfica: inclina e brilha com o ponteiro ---------- */
export function cartaHolo(el, { inclinacao = 14 } = {}) {
  if (calmo) return;
  const mover = (x, y) => {
    const r = el.getBoundingClientRect(), px = (x - r.left) / r.width, py = (y - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - py) * inclinacao}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * inclinacao}deg`);
    el.style.setProperty("--px", `${px * 100}%`); el.style.setProperty("--py", `${py * 100}%`);
    el.style.setProperty("--ang", `${px * 180 + py * 90}deg`);
  };
  el.addEventListener("pointermove", (e) => mover(e.clientX, e.clientY));
  el.addEventListener("pointerleave", () => { ["--rx", "--ry"].forEach((v) => el.style.setProperty(v, "0deg")); el.style.setProperty("--px", "50%"); el.style.setProperty("--py", "50%"); });
}

/* ---------- 3. Orbe de vidro que segue o mouse de leve ---------- */
export function orbe(el, { forca = 0.06 } = {}) {
  if (calmo || toque) return;
  let x = 0, y = 0, ax = 0, ay = 0;
  addEventListener("pointermove", (e) => { x = (e.clientX - innerWidth / 2) * forca; y = (e.clientY - innerHeight / 2) * forca; });
  const passo = () => { ax += (x - ax) * 0.08; ay += (y - ay) * 0.08; el.style.translate = `${ax}px ${ay}px`; requestAnimationFrame(passo); };
  passo();
}

/* ---------- 4. Dither (Bayer 4x4) de uma imagem ou canvas ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export function dither(fonte, destino, { escuro = "#0d0d12", claro = "#e8ff5a", pixel = 3, contraste = 1.15 } = {}) {
  const w = Math.floor(destino.clientWidth / pixel), h = Math.floor(destino.clientHeight / pixel);
  const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h;
  const t = tmp.getContext("2d", { willReadFrequently: true }); t.drawImage(fonte, 0, 0, w, h);
  const d = t.getImageData(0, 0, w, h), px = d.data;
  const [e, c] = [escuro, claro].map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const lum = ((0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255 - 0.5) * contraste + 0.5;
    const cor = lum > BAYER[(y % 4) * 4 + (x % 4)] ? c : e;
    px[i] = cor[0]; px[i + 1] = cor[1]; px[i + 2] = cor[2]; px[i + 3] = 255;
  }
  t.putImageData(d, 0, 0);
  destino.width = w * pixel; destino.height = h * pixel;
  const ctx = destino.getContext("2d"); ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp, 0, 0, w * pixel, h * pixel);
}

/* ---------- 5. ASCII de uma imagem ou canvas ---------- */
export function ascii(fonte, pre, { colunas = 72, rampa = " .:-=+*#%@" } = {}) {
  const prop = fonte.height / fonte.width, linhas = Math.round(colunas * prop * 0.5);
  const tmp = document.createElement("canvas"); tmp.width = colunas; tmp.height = linhas;
  const t = tmp.getContext("2d", { willReadFrequently: true }); t.drawImage(fonte, 0, 0, colunas, linhas);
  const px = t.getImageData(0, 0, colunas, linhas).data; let out = "";
  for (let y = 0; y < linhas; y++) {
    for (let x = 0; x < colunas; x++) { const i = (y * colunas + x) * 4;
      const lum = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
      out += rampa[Math.min(rampa.length - 1, Math.floor(lum * rampa.length))]; }
    out += "\n";
  }
  pre.textContent = out; pre.setAttribute("aria-hidden", "true");
}

/* ---------- 6. Cursor próprio (ponto + anel com atraso) ---------- */
export function cursor({ seletorAtivo = "a, button, [data-cursor]" } = {}) {
  if (toque || calmo) return;
  const ponto = Object.assign(document.createElement("div"), { className: "cursor-ponto" });
  const anel = Object.assign(document.createElement("div"), { className: "cursor-anel" });
  document.body.append(ponto, anel); document.documentElement.classList.add("tem-cursor");
  let x = innerWidth / 2, y = innerHeight / 2, ax = x, ay = y;
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; ponto.style.translate = `${x}px ${y}px`; });
  document.addEventListener("pointerover", (e) => anel.classList.toggle("ativo", !!e.target.closest(seletorAtivo)));
  const passo = () => { ax += (x - ax) * 0.18; ay += (y - ay) * 0.18; anel.style.translate = `${ax}px ${ay}px`; requestAnimationFrame(passo); };
  passo();
}

/* ---------- 7. Texto que embaralha e se resolve ---------- */
export function embaralhar(el, { glifos = "!<>-_\\/[]{}—=+*^?#01", duracao = 700 } = {}) {
  const final = el.textContent; el.setAttribute("aria-label", final);
  const rodar = () => {
    if (calmo) return;
    const inicio = performance.now();
    const passo = (agora) => {
      const p = Math.min(1, (agora - inicio) / duracao), fixo = Math.floor(p * final.length);
      el.textContent = [...final].map((ch, i) => i < fixo || ch === " " ? ch : glifos[Math.floor(Math.random() * glifos.length)]).join("");
      if (p < 1) requestAnimationFrame(passo); else el.textContent = final;
    };
    requestAnimationFrame(passo);
  };
  el.addEventListener("pointerenter", rodar);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { rodar(); o.disconnect(); } }).observe(el);
}

/* ---------- 8. Botão magnético ---------- */
export function magnetico(el, { forca = 0.35 } = {}) {
  if (calmo || toque) return;
  el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect();
    el.style.translate = `${(e.clientX - r.left - r.width / 2) * forca}px ${(e.clientY - r.top - r.height / 2) * forca}px`; });
  el.addEventListener("pointerleave", () => (el.style.translate = "0 0"));
}

/* ---------- 9. Preloader com contagem (some sozinho; sem JS nem aparece) ---------- */
export function preloader(el, { duracao = 1400 } = {}) {
  const num = el.querySelector("[data-num]");
  if (calmo) { el.remove(); return; }
  const inicio = performance.now();
  const passo = (agora) => {
    const p = Math.min(1, (agora - inicio) / duracao), suave = 1 - Math.pow(1 - p, 3);
    if (num) num.textContent = String(Math.round(suave * 100)).padStart(3, "0");
    if (p < 1) requestAnimationFrame(passo);
    else { el.classList.add("saiu"); el.addEventListener("transitionend", () => el.remove(), { once: true }); setTimeout(() => el.remove(), 1200); }
  };
  requestAnimationFrame(passo);
}

/* ---------- Apoio: imagem de exemplo desenhada em código (esfera com luz) ---------- */
export function esferaDemo(tamanho = 480) {
  const c = document.createElement("canvas"); c.width = c.height = tamanho;
  const ctx = c.getContext("2d"), r = tamanho / 2;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, tamanho, tamanho);
  const g = ctx.createRadialGradient(r * 0.7, r * 0.6, r * 0.05, r, r, r * 0.9);
  g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#bbb"); g.addColorStop(0.8, "#333"); g.addColorStop(1, "#000");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(r, r, r * 0.82, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = tamanho * 0.012;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.ellipse(r, r, r * 0.82, r * 0.82 * (i / 4), -0.4, 0, Math.PI * 2); ctx.stroke(); }
  return c;
}
