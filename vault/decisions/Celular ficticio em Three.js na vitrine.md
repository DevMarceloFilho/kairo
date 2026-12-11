---
type: decision
tags: [decision, threejs, marca, arquitetura]
status: accepted
date: 2026-11-16
---
# Celular ficticio em Three.js na vitrine

A vitrine usa um celular fictício modelado em código com Three.js, em vez de iPhone ou modelo 3D baixado.

## Contexto
O usuário queria uma vitrine de iPhone para o primeiro projeto do portfólio; o site será público.

## Alternativas
- Conceito de iPhone: risco de marca da Apple e cara de clone.
- Sequência de imagens: precisaria de 100–150 renders de origem incerta.
- CSS 3D: leve, mas visual simples.

## Consequências
Nada externo para licenciar; o 3D é feito em código (RoundedBoxGeometry, RoomEnvironment). Exige fallback em pôsteres e cuidado com bundle (~150 KB do Three.js). Spec e plano em `Documents\vitrine-celular`.

## Relacionados
- [[_Decisions]]
- [[Vitrine Orbe One]]
- [[Usar Astro, GSAP e Lenis no portfolio]]
- [[Modelo do celular feito por script no Blender]]
