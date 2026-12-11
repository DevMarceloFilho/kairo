---
type: doc
tags: [doc, gsap, scroll, animacao, plugin]
date: 2026-11-16
---
# gsap-skills - uso

Plugin oficial da GreenSock com 8 skills de GSAP (gsap-skills:<nome>); carregam por tarefa e não têm hooks, MCP nem scripts.

## Essencial
- Skills: `core`, `timeline`, `scrolltrigger`, `plugins`, `utils`, `react`, `frameworks`, `performance`.
- GSAP é 100% gratuito, inclusive SplitText, ScrollSmoother e MorphSVG: tudo vem do pacote npm público `gsap`.
- Em React: `useGSAP()` (pacote `@gsap/react`) faz a limpeza sozinho.

## Exemplo
```bash
claude plugin marketplace add greensock/gsap-skills
claude plugin install gsap-skills@gsap-skills
```
```javascript
gsap.registerPlugin(ScrollTrigger);
gsap.timeline({ scrollTrigger: { trigger: ".s1", pin: true, scrub: true } }).to(".a", { x: 100 });
```

## Armadilhas
- `scrollTrigger` vai na timeline ou num tween de topo, nunca num tween filho.
- `scrub` e `toggleActions` no mesmo trigger: vale o `scrub`.
- Chame `ScrollTrigger.refresh()` depois de carregar imagens, fontes ou conteúdo dinâmico; o resize já é automático.
- Crie os triggers de cima para baixo ou use `refreshPriority`.
- Scroll horizontal com `containerAnimation`: use `ease: "none"`.
- Remova `markers: true` em produção.

## Fonte
https://github.com/greensock/gsap-skills (README: Installing; skills/gsap-scrolltrigger/SKILL.md: Do Not)

## Relacionados
- [[_Docs]]
- [[Usar gsap-skills para animacao de scroll]]
- [[Lenis - integracao com GSAP]]
