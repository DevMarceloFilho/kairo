---
type: decision
tags: [decision, astro, gsap, lenis, arquitetura]
status: accepted
date: 2026-11-16
---
# Usar Astro, GSAP e Lenis no portfolio

Portfólio em Astro 7 estático, GSAP 3.15 + Lenis 1.3, PT/EN via i18n nativo, deploy no GitHub Pages.

## Contexto
Portfólio é site estático, bilíngue e cheio de animação de scroll; cada projeto futuro vira um estudo de caso em Markdown.

## Alternativas
- Vite + JS puro: sem coleções nem i18n prontos.
- Next.js: mostra React, mas pesa mais para um site estático.

## Consequências
JS só onde há animação; Lenis e ScrollTrigger dividem o ticker do GSAP; movimento reduzido e breakpoints via `gsap.matchMedia()`. Spec, plano e tarefas em `SPEC.md` e `tasks/` do projeto.

## Relacionados
- [[_Decisions]]
- [[Portfolio Dev]]
- [[Astro 7 - i18n, colecoes e fontes]]
- [[Lenis - integracao com GSAP]]
