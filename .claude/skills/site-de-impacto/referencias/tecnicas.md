# Técnicas testadas — blocos pra montar a cena

Copie, adapte os nomes e as cores à direção de arte. Todos respeitam as leis
da skill: conteúdo visível em repouso, movimento reduzido, celular.

## 1. Esqueleto

```html
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Nome do negócio · a tese em poucas palavras</title>
<meta name="description" content="Uma frase específica, com o fato mais forte.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,300..900,0..100,0..1&family=Inter+Tight:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="estilo.css">
<script>document.documentElement.classList.add("js");</script>
</head>
<body>
  ...
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>
  <script src="app.js" defer></script>
</body>
</html>
```

## 2. Arranque seguro do JS (sempre o primeiro bloco do app.js)

```js
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const temGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
if (temGsap) gsap.registerPlugin(ScrollTrigger);
const animar = temGsap && !calmo;   // sem GSAP ou com movimento reduzido: página parada e completa
```

## 3. Revelar ao entrar (nasce visível, anima por cima)

```js
if (animar) {
  gsap.utils.toArray("[data-revela]").forEach((el) => {
    gsap.from(el, {
      y: 60, opacity: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true }
    });
  });
}
```
`gsap.from` parte do estado final que já está no CSS: se o JS falhar, tudo
aparece. Nunca coloque `opacity:0` no CSS.

## 4. Título que se monta (letra a letra ou palavra a palavra)

```js
function quebrar(el, por = "letra") {
  const texto = el.textContent;
  el.setAttribute("aria-label", texto);
  const partes = por === "letra" ? [...texto] : texto.split(/(\s+)/);
  el.innerHTML = partes.map((p) => /^\s+$/.test(p) ? p
    : `<span class="pedaco" aria-hidden="true" style="display:inline-block">${p === " " ? "&nbsp;" : p}</span>`).join("");
  return el.querySelectorAll(".pedaco");
}
if (animar) {
  const pedacos = quebrar(document.querySelector("h1 .linha-1"));
  gsap.from(pedacos, { yPercent: 110, rotate: 8, opacity: 0, stagger: 0.03, duration: 0.9, ease: "back.out(1.6)" });
}
```
CSS: `.linha-1 { display:block; overflow:hidden; }` pra as letras subirem "de dentro".

## 5. Cena presa com scrub (uso raro)

A seção fica parada na tela enquanto a rolagem conduz a animação.

**Atenção:** cena presa custa telas de rolagem, e a página inteira tem teto de
5 telas no celular. O momento-assinatura **não** é mais isso: ele é a própria
ação, na primeira tela, respondendo ao toque (bloco 16). Só use cena presa
abaixo da primeira tela, com `end` de no máximo `+=80%`, e se couber no teto.

```js
if (animar) {
  const cena = gsap.timeline({
    scrollTrigger: { trigger: "#cena", start: "top top", end: "+=300%", scrub: 1, pin: true }
  });
  cena.to("#fundo", { backgroundColor: "#1f3a5f" })          // primeiro estado → segundo (cores da SUA paleta)
      .to("#peca", { "--progresso": 1 }, "<")                 // variável CSS que transforma o objeto-assinatura
      .to("#marcador", { rotate: 360, transformOrigin: "50% 100%" }, "<")
      .to("#fundo", { backgroundColor: "#e8e3d8" });          // segundo estado → terceiro
}
```
No celular, prefira `end: "+=180%"` (`ScrollTrigger.matchMedia` ou
`gsap.matchMedia()`), pra não cansar o polegar.

Objeto que muda de cor com variável CSS:
```css
#peca path { fill: color-mix(in oklab, #cfd8e3, #1f3a5f calc(var(--progresso, 0) * 100%)); }
```

## 6. Trilho lateral (catálogo como vitrine que passa)

No celular, use rolagem lateral nativa (`overflow-x: auto` com
`scroll-snap`), sem prender a seção: assim o catálogo ocupa uma faixa só.

```js
if (animar && matchMedia("(min-width: 900px)").matches) {
  const trilho = document.querySelector(".trilho");
  gsap.to(trilho, {
    x: () => -(trilho.scrollWidth - innerWidth + 64),
    ease: "none",
    scrollTrigger: { trigger: ".vitrine", start: "top top", end: () => "+=" + trilho.scrollWidth, scrub: 1, pin: true, invalidateOnRefresh: true }
  });
}
```
No celular o trilho vira lista vertical ou rolagem lateral nativa
(`overflow-x:auto; scroll-snap-type:x mandatory` **dentro** do trilho).

## 7. Número que conta

```js
document.querySelectorAll("[data-conta]").forEach((el) => {
  const fim = Number(el.dataset.conta);
  if (!animar) { el.textContent = fim; return; }
  const obj = { v: 0 };
  gsap.to(obj, { v: fim, duration: 2, ease: "power2.out",
    scrollTrigger: { trigger: el, start: "top 80%", once: true },
    onUpdate: () => (el.textContent = Math.round(obj.v)) });
});
```
HTML: `<span data-conta="15">15</span>` (o número real já está escrito).

## 8. Fundo que muda de cor por seção

```js
if (animar) {
  document.querySelectorAll("[data-cor]").forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec, start: "top 50%", end: "bottom 50%",
      onToggle: (s) => s.isActive && gsap.to("body", { backgroundColor: sec.dataset.cor, color: sec.dataset.tinta || "", duration: 0.6 })
    });
  });
}
```

## 9. Partículas em canvas (poeira, faísca, fumaça, neve)

```js
function particulas(canvas, { cor = "255,240,220", qtd = 60, sobe = true } = {}) {
  if (calmo) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W, H, vivo = true;
  const ps = [];
  function medir() { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function nova() { return { x: Math.random() * W, y: H + Math.random() * H * 0.3, r: 8 + Math.random() * 26, v: 0.3 + Math.random() * 0.8, a: 0, o: Math.random() * Math.PI * 2 }; }
  medir(); for (let i = 0; i < qtd; i++) { const p = nova(); p.y = Math.random() * H; ps.push(p); }
  addEventListener("resize", medir);
  new IntersectionObserver(([e]) => { vivo = e.isIntersecting; if (vivo) requestAnimationFrame(passo); }).observe(canvas);
  function passo(t) {
    if (!vivo) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.y -= p.v * (sobe ? 1 : -1); p.x += Math.sin(t / 900 + p.o) * 0.4; p.a = Math.min(1, p.a + 0.01);
      const vida = 1 - Math.abs(p.y / H - 0.5) * 2;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, `rgba(${cor},${0.18 * vida * p.a})`); g.addColorStop(1, `rgba(${cor},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      if (p.y < -p.r || p.y > H + p.r * 2) Object.assign(p, nova());
    }
    requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
}
particulas(document.querySelector("#particulas"));
```
O canvas fica `position:absolute; inset:0; pointer-events:none` atrás do texto.

## 10. Desenho que se traça (SVG)

```js
if (animar) {
  document.querySelectorAll("[data-traca] path").forEach((p) => {
    const L = p.getTotalLength();
    gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: "none",
      scrollTrigger: { trigger: p.closest("svg"), start: "top 80%", end: "bottom 40%", scrub: true } });
  });
}
```

## 11. Relógio vivo com o horário real (fuso de São Paulo)

```js
function agoraSP() {
  const p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false })
    .formatToParts(new Date()).reduce((o, x) => (o[x.type] = x.value, o), {});
  return { h: +p.hour % 24, m: +p.minute, dia: p.weekday };
}
const HORARIOS = [9, 14];                     // troque: SÓ horários que estão na VERDADE.md
function proximoHorario() {
  const { h, m } = agoraSP(); const agora = h * 60 + m;
  const prox = HORARIOS.map((x) => x * 60).find((x) => x > agora);
  return prox == null ? { texto: `Amanhã às ${HORARIOS[0]}h`, min: null }
                      : { texto: `${Math.floor(prox / 60)}h`, min: prox - agora };
}
function atualizarRelogio() {
  const f = proximoHorario();
  document.querySelector("[data-proximo]").textContent =
    f.min == null ? `Próximo horário: ${f.texto}` : `Próximo horário às ${f.texto} — em ${f.min} min`;
}
atualizarRelogio(); setInterval(atualizarRelogio, 30000);
```
O HTML já traz um texto de reserva (ex.: "Atendimento às 9h e às 14h").
Troque "horário" pela palavra que o cliente usa pro evento dele.

## 12. Botão fixo no celular

```css
.fixo {
  position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  z-index: 50; display: none;
}
@media (max-width: 760px) { .fixo { display: flex; } body { padding-bottom: 84px; } }
```
```html
<a class="fixo botao" href="https://wa.me/55DDDNUMERO?text=Oi!%20Quero%20agendar%20um%20hor%C3%A1rio">Agendar no WhatsApp</a>
```
(Use o número que está no site original. O texto do botão e a mensagem são a
**ação principal** do objetivo, com as palavras do cliente.)

## 13. Grão (matéria no fundo)

```css
body::after {
  content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 100; opacity: .07; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

## 14. Faixa corrida (marquee) sem JS

```css
.faixa { overflow: hidden; white-space: nowrap; }
.faixa > div { display: inline-flex; gap: 3rem; animation: corre 28s linear infinite; }
@keyframes corre { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .faixa > div { animation: none; } }
```
Duplique o conteúdo dentro da `div` pra a volta não ter buraco.

## 15. Ilustração em SVG com cara de feito à mão

- Formas orgânicas: `path` com curvas (`C`/`Q`), nunca só retângulos.
- Profundidade com 2–3 tons da mesma cor + um brilho (`radialGradient`).
- Objeto alongado (ferramenta, garrafa, pincel): corpo com `linearGradient`
  do claro ao escuro + 2–4 detalhes em diagonal num tom mais claro.
- Fachada ou vitrine: arco (`A`) ou toldo em `path` ondulado, textura em
  `pattern`, luz de dentro com `radialGradient`, e o canvas de partículas
  por cima.
- Use `filter: drop-shadow(...)` no CSS pra a peça descolar do fundo.

## 16. A ação na primeira tela (o momento-assinatura)

A primeira tela do celular (390 × 844) fecha a ação inteira: frase clara,
escolhas e botão. Reserve a altura antes de desenhar:

```css
.topo { min-height: 100svh; display: grid; grid-template-rows: auto auto 1fr auto; }
/* cabeçalho · título (até ~30% da tela) · objeto com as escolhas · botão */
.topo h1 { font-size: clamp(2.6rem, 11vw, 11rem); line-height: .9; }
.escolhas { align-self: end; }
.concluir { position: sticky; bottom: max(12px, env(safe-area-inset-bottom)); }
```

Escolha por toque (mais/menos) que muda o desenho e a mensagem na hora:

```js
const estado = { item: "", quantidade: 1, nome: "" };   // comece pelo pedido mais comum do negócio
function montarMensagem() {
  const linhas = ["Oi! Quero " + estado.quantidade + " " + estado.item + "."];
  if (estado.nome.trim()) linhas.push("Nome: " + estado.nome.trim());   // campo vazio não entra
  return linhas.join("\n");
}
function atualizar() {
  botao.href = "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(montarMensagem());
  desenho.style.setProperty("--quantidade", estado.quantidade);         // o objeto reage ao toque
}
```

O link do botão já vem escrito no HTML com o pedido padrão, pra funcionar sem
JavaScript; o script só atualiza.
