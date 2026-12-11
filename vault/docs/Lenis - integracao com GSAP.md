---
type: doc
tags: [doc, lenis, gsap, scroll]
date: 2026-11-16
---
# Lenis - integracao com GSAP

Scroll suave Lenis 1.3 sincronizado com o ticker do GSAP e o ScrollTrigger.

## Essencial
- Importar `lenis/dist/lenis.css`.
- `anchors: true` para links `#id` funcionarem (por padrão o Lenis os bloqueia durante o scroll).
- `respectReducedMotion` é `true` por padrão: sem suavização com movimento reduzido.
- Touch não é suavizado por padrão (`syncTouch: false`).

## Exemplo
```js
const lenis = new Lenis({ anchors: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

## Armadilhas
- Com o ticker do GSAP, não usar `autoRaf: true` (seria loop duplo).
- Não precisa de `ScrollTrigger.scrollerProxy()`.

## Fonte
github.com/darkroomengineering/lenis README: GSAP ScrollTrigger, Recommended CSS, Options, Anchor links

## Relacionados
- [[_Docs]]
- [[gsap-skills - uso]]
- [[Usar Astro, GSAP e Lenis no portfolio]]
