# UX e movimento premium (regra fixa do Kairo)

Motion é um SISTEMA com números, nunca efeito solto. Fonte: pesquisa de dez/2026 (NN/g, Material 3, Apple HIG, WCAG, Laws of UX, GSAP, Motion).

## Checklist obrigatório
1. Tokens abaixo em todo projeto. Proibido `transition: all 300ms ease`.
2. Animar só `transform`, `opacity`, `clip-path` (e `filter` com moderação). Nunca width/height/top/left em loop.
3. Entrar = ease-out (decelerate); sair = ease-in (accelerate) e mais curto (~60-75% da entrada); mover = standard. `linear` só em progresso/marquee/scroll.
4. Durações: feedback 100-160ms, componentes 200-300ms, grandes 350-500ms. >500ms só hero/storytelling não bloqueante.
5. Todo clicável: hover só em `(hover:hover) and (pointer:fine)`, `:active` scale .96-.98, `:focus-visible` visível.
6. Nunca animar de `scale(0)`: comece em `.95` + opacity 0.
7. Ação frequente = pouca ou nenhuma animação (≤150ms).
8. Stagger 30-60ms, no máximo ~8 itens em cascata.
9. `prefers-reduced-motion`: motion decorativo é opt-in; no modo reduzido troque deslocamento por fade curto (não zere o feedback). GSAP: `gsap.matchMedia()`.
10. Alvo de toque ≥44×44 (piso legal 24×24), ≥8px entre alvos.
11. Texto sobre vidro: contraste ≥4.5:1 no pior fundo + fallback opaco com `@supports`.
12. Feedback nunca só por cor/movimento: texto, ícone, `aria-live`.
13. `will-change` só durante a animação.
14. Mídia com `width/height` ou `aspect-ratio` (CLS ≤ 0,1; LCP ≤ 2,5s; INP ≤ 200ms).
15. Herói `min-height:100vh; min-height:100svh`; menus/modais `100dvh`.
16. Celular: sem pin/scrolljacking, sem cursor custom/magnético, scroll de toque nativo.
17. Recurso novo (scroll-timeline, View Transitions, corner-shape) sempre atrás de `@supports`/detecção.

## Tokens
```css
:root{
  --dur-instant:100ms; --dur-fast:160ms; --dur-base:240ms; --dur-medium:300ms; --dur-slow:400ms; --dur-hero:600ms;
  --ease-standard:cubic-bezier(.2,0,0,1); --ease-decel:cubic-bezier(.05,.7,.1,1);
  --ease-accel:cubic-bezier(.3,0,.8,.15); --ease-overshoot:cubic-bezier(.34,1.56,.64,1);
  --stagger:40ms; --target-min:44px;
}
@media (prefers-reduced-motion:reduce){:root{--dur-fast:1ms;--dur-base:1ms;--dur-medium:120ms;--dur-slow:120ms;--stagger:0ms}}
```
Springs (Motion): press/indicador stiffness 500 damping 30-35; cards 300/30; entradas visualDuration .4-.5 bounce .1-.2. Bounce ≤ .25 em UI funcional.

## Os 20 princípios (valor-chave)
| # | Princípio | Aplicar assim |
|---|---|---|
| 1 | Squash & stretch | press `scale(.97)` 160ms; knob de toggle estica 15-25% |
| 2 | Antecipação | recuo 2-6px por 60-100ms antes do movimento (nunca atrasar clique >100ms) |
| 3 | Encenação (foco) | uma coisa se move por vez; scrim 40-60%; modal 200-300ms |
| 4 | Pose a pose | estados nomeados: rest/hover/active/focus/disabled/loading/success |
| 5 | Follow through | filhos atrasam 30-60ms; spring bounce .1-.25 |
| 6 | Slow in/out | entrar `.05,.7,.1,1`; sair `.3,0,.8,.15`; mover `.2,0,0,1` |
| 7 | Arcos | x e y com easings diferentes; 350-500ms em trajetória longa |
| 8 | Ação secundária | ícone anda 2-4px no hover, 150-200ms |
| 9 | Timing ágil | 100 / 200-300 / ≤400ms |
| 10 | Feedback exagerado | shake ±6px 300ms + aria-invalid; sucesso 300-400ms spring; confete só em marco |
| 11 | Volume 3D | perspective 800-1200px; tilt ≤8°; sombras 2-3 camadas, uma luz |
| 12 | Apelo | uma curva-assinatura; coerência > quantidade |
| 13 | Fitts | CTA grande perto do polegar (barra fixa embaixo no celular, 48-56px) |
| 14 | Área de toque | 44px (pseudo-elemento `inset:-10px` em ícone de 24px) |
| 15 | Hick | 1 CTA primário por tela; menu ≤5-7 itens |
| 16 | Miller | blocos de 3-5; formulário em etapas; máscaras |
| 17 | Doherty | resposta visual <100ms, spinner só após ~400ms, UI otimista |
| 18 | Postel | aceitar telefone/CPF/CEP em qualquer formato, normalizar no blur |
| 19 | Jakob | convenções: logo→início, carrinho no canto, scroll nativo |
| 20 | Frequência | quanto mais usado, menos animado |

## Glassy sidebar (rail de vidro → menu, item ativo "escorre" no painel)
- Grid `72px` ↔ `240px` (transição em grid-template-columns, 300ms standard). Rail: fundo 10% + `backdrop-filter: blur(16px) saturate(170%)` + borda 1px 18%; fallback opaco.
- UM indicador absoluto, da cor exata do painel, com cantos côncavos via mask (Temani Afif):
```css
.nav-indicator{--r:14px;position:absolute;left:12px;right:0;top:calc(-1*var(--r));block-size:48px;background:#fff;
  border-block:var(--r) solid #0000;border-radius:var(--r) 0 0 var(--r)/calc(2*var(--r));
  mask:radial-gradient(var(--r) at 0 var(--r),#0000 98%,#000 101%) 100% calc(-1*var(--r))/var(--r) 100% repeat-y,
       conic-gradient(#000 0 0) padding-box}
```
- Mover com spring (`animate(ind,{y},{type:"spring",visualDuration:.35,bounce:.2})`), labels entram com stagger 30ms.
- Alternativas: pseudo-elementos com box-shadow, SVG, `clip-path: shape()`, `corner-shape: scoop` (só Chrome 139+, com @supports), Anchor Positioning.
- Vidro: só em navegação/overlays, precisa de algo colorido atrás, ruído feTurbulence .04-.06, blur ≤10-12px no celular. No celular a sidebar vira tab bar ou drawer.

## Catálogo premium (quando usar / quando NÃO)
| Técnica | Usar | Não usar |
|---|---|---|
| Botão magnético (gsap.quickTo .4s, fator .3) | 1-2 CTAs no desktop | touch, formulários |
| Scroll-driven CSS (`animation-timeline: view()`) | reveals, barra de progresso | conteúdo essencial só no scroll |
| Split text (GSAP SplitText, grátis desde 3.13) | título do herói/seções | parágrafos; >1 por tela |
| Cursor custom | portfólio/agência | e-commerce, touch |
| Stagger reveal | grids de cards | >8 itens |
| Gooey (filtro SVG) | FAB, toggles | áreas grandes, celular fraco |
| Morphing (MorphSVG/clip-path) | play↔pause, transição de seção | loop contínuo |
| Lenis | desktop com roda | touch (deixe nativo), modais (`data-lenis-prevent`) |
| Sticky storytelling | 3-5 passos, ≤2 pins, ≤150svh | celular |
| Press "háptico" | todo botão | — |
| View Transitions / FLIP / layoutId | lista→detalhe, aba que desliza | se atrasar >400ms |
| Clip-path reveal | imagens do herói | imagem LCP (revelar depois do paint) |
| Marquee | logos | texto a ler; sem pausa no hover/foco |
| Tilt / spotlight | cards no desktop | touch |
| Contador / scramble | números de impacto | dado que precisa ler já (use aria-label) |

## Celular: por que site cinematográfico falha
1. `100vh` no iOS esconde o fundo → `svh`. 2. Sequência de quadros em resolução de desktop estoura memória → set móvel 720-1080px, DPR ≤2, menos quadros, pôster estático. 3. Pin longo cansa → empilhar sem pin. 4. Hover não existe → `:active`. 5. Alvos minúsculos. 6. CLS de fonte/imagem. 7. backdrop-filter pesa no scroll. 8. Smooth scroll briga com o dedo. 9. Loops fora da tela gastam bateria → IntersectionObserver. 10. iOS: `-webkit-backdrop-filter`, vídeo `muted playsinline`, `overscroll-behavior:contain`, safe-area.
Celular premium = coreografia mais curta (400-500ms, 16-24px), feedback de toque impecável, bottom nav/sheets, LCP em imagem estática, teste em aparelho real.

## Fontes principais
- NN/g, Executing UX Animations: https://www.nngroup.com/articles/animation-duration/
- Material 3 motion tokens: https://m3.material.io/styles/motion/easing-and-duration/tokens-specs
- Laws of UX: https://lawsofux.com/
- WCAG 2.5.8: https://accessibility.build/wcag/2-5-8
- Canto invertido (css-tip): https://css-tip.com/vertical-rounded-tab/
- GSAP 3.13 grátis: https://gsap.com/blog/3-13/
- Scroll-driven CSS (WebKit): https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/
- Lenis: https://github.com/darkroomengineering/lenis
- Frame sequences (Codrops): https://tympanus.net/codrops/2025/10/16/creating-smooth-scroll-synchronized-animation-for-optikka-from-html5-video-to-frame-sequences/
