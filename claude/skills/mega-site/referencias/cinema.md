# Técnicas de cinema no scroll

## 1. Vídeo → sequência de quadros (ffmpeg)

```bash
# desktop: 1280 px, ~24 qps, WebP leve
mkdir -p public/cena/desk public/cena/mob
ffmpeg -i cena.mp4 -vf "fps=24,scale=1280:-2" -c:v libwebp -quality 72 public/cena/desk/%03d.webp
# celular: 720 px e metade dos quadros
ffmpeg -i cena.mp4 -vf "fps=12,scale=720:-2" -c:v libwebp -quality 70 public/cena/mob/%03d.webp
```
Alvo: 60–120 quadros no desktop, 30–60 no celular, cena inteira < 3 MB no celular.

Vídeo com fundo a remover: extraia em PNG, recorte cada quadro (BiRefNet via `rembg -m birefnet-general` ou similar, rodando local), confira a borda sobre `#FFD400` e só então converta para WebP com alfa (`-c:v libwebp -lossless 0 -quality 80`).

## 2. Canvas guiado pela rolagem

```html
<section class="cena" id="cena-mel">
  <canvas id="canvas-mel" width="1280" height="720" aria-label="Mel caindo no pote"></canvas>
  <img class="cena-poster" src="/cena/desk/001.webp" alt="" width="1280" height="720">
</section>
```
```js
function sequencia({ canvas, pasta, total, gatilho }) {
  const ctx = canvas.getContext("2d");
  const imgs = Array.from({ length: total }, (_, i) => {
    const img = new Image();
    img.src = `${pasta}/${String(i + 1).padStart(3, "0")}.webp`;
    return img;
  });
  const estado = { quadro: 0 };
  const desenhar = () => {
    const img = imgs[Math.round(estado.quadro)];
    if (img?.complete) { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0, canvas.width, canvas.height); }
  };
  imgs[0].onload = desenhar;
  if (!animar) { estado.quadro = total - 1; imgs[total - 1].onload = desenhar; return; } // repouso: quadro final
  gsap.to(estado, {
    quadro: total - 1, ease: "none", onUpdate: desenhar,
    scrollTrigger: { trigger: gatilho, start: "top top", end: "+=150%", scrub: 0.5, pin: true }
  });
}
const celular = matchMedia("(max-width: 760px)").matches;
sequencia({ canvas: document.querySelector("#canvas-mel"), pasta: celular ? "/cena/mob" : "/cena/desk",
            total: celular ? 48 : 96, gatilho: "#cena-mel" });
```
- O pôster fica embaixo do canvas só até o primeiro quadro carregar; depois sai (`.cena.pronta .cena-poster{display:none}`), para não sobrar imagem atrás.
- Carregue os quadros da cena seguinte quando a atual entrar na tela (`IntersectionObserver`), não todos no início.
- Use o mesmo bloco "Arranque seguro" da `site-de-impacto` (`animar` = GSAP carregado e sem movimento reduzido).

## 3. Produto girando no topo (hero)
Vídeo curto (3 s, ~25° e volta) com quadro inicial = quadro final = foto do hero. Toque **uma vez**, 0,5 s depois de abrir; depois disso a rolagem conduz. Sem foto estática por trás.

## 4. Parallax com profundidade (mouse e rolagem)

```js
if (animar && matchMedia("(pointer: fine)").matches) {
  const camadas = [...document.querySelectorAll("[data-prof]")]; // data-prof="0.1" (fundo) a "1" (perto)
  addEventListener("pointermove", (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    camadas.forEach((c) => gsap.to(c, { x: x * 60 * c.dataset.prof, y: y * 40 * c.dataset.prof, duration: 0.8, ease: "power3.out" }));
  });
}
gsap.utils.toArray("[data-prof]").forEach((c) => animar && gsap.to(c, {
  yPercent: -30 * c.dataset.prof, ease: "none", scrollTrigger: { trigger: c.closest("section"), scrub: true }
}));
```
CSS: camadas com `data-prof` ≥ 0.8 ganham `filter: blur(2px)`; ingredientes espalhados pela cena toda, nunca amontoados.

## 5. Sombra que anda menos que o objeto
```js
if (animar) {
  const t = gsap.timeline({ scrollTrigger: { trigger: "#potes", scrub: true } });
  t.to(".pote", { x: 240, ease: "none" }, 0)
   .to(".sombra", { x: 60, ease: "none" }, 0); // 1/4 do pote: luz distante
}
```
CSS da sombra: `filter: blur(12px); opacity: .35;`, desenhada na parede atrás do objeto.

## 6. Texto com textura que escorre (logo com iogurte, chocolate, tinta)
1. Exporte a logo/título como PNG transparente.
2. Gere no modelo de imagem a mesma logo **sem mudar as letras**, só com a textura cobrindo o topo.
3. Empilhe as duas imagens e revele a com textura por `clip-path` guiado pela rolagem:
```js
animar && gsap.fromTo(".logo-textura", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", ease: "none",
  scrollTrigger: { trigger: "footer", start: "top 90%", end: "top 30%", scrub: true } });
```
Ajuste `start`/`end` até o efeito aparecer inteiro na tela, nem cedo nem tarde.

## 7. Montagem por camadas (hambúrguer, bolo, kit)
Cada camada é um PNG recortado; a timeline com `scrub` desce uma camada por vez (`y` de −120% a 0, `stagger` 0,3) e mostra o nome e o detalhe de cada camada ao lado. No celular, as legendas vão para baixo do objeto.

## 8. Fumaça, vapor, faíscas
Use o bloco de partículas em canvas da `site-de-impacto` (`referencias/tecnicas.md`, bloco 9) atrás do produto, com `pointer-events:none`.

## 9. Desempenho
- `preload` só do pôster do hero; fontes com `font-display: swap`.
- Pare canvases fora da tela (`IntersectionObserver`).
- Meça: Lighthouse mobile ≥ 90; se cair, reduza quadros, não a qualidade da primeira tela.
