---
type: decision
tags: [decision, threejs, performance, webgl]
status: accepted
date: 2026-11-16
---
# Luzes diretas em vez de PMREM na vitrine

O ambiente PMREM (RoomEnvironment) compilava shaders de forma síncrona e travava a página ~640 ms; trocado por luzes diretas compiladas com compileAsync. Junto com tirar o teste de WebGL que criava contexto, o Lighthouse mobile foi de 69 para 98.

## Contexto
Meta da spec: Lighthouse mobile ≥ 85. A 1ª rodada deu 69 (TBT 1.320 ms). Marcas `performance.mark` mostraram a trava entre `renderer` e `environment`; o custo era compilação (cubo menor e sem blur não mudou nada).

## Alternativas
- PMREM em idle: a mesma trava, só que no meio do scroll.
- Carregar o 3D só na 1ª interação no celular: bom no Lighthouse, mas trava no primeiro toque.
- Pré-assar o ambiente: o three converte de novo via PMREM.

## Consequências
Metal menos reflexivo (metalness 0,45). Lição: não criar contexto WebGL só para testar suporte; usar `compileAsync` e medir com GPU real (`npm run measure`).

## Relacionados
- [[_Decisions]]
- [[Vitrine Orbe One]]
- [[Celular ficticio em Three.js na vitrine]]
- [[HDRI pequeno carregado antes do compile na vitrine]]
