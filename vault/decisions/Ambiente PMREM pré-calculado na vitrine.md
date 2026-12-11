---
type: decision
tags: [decision, threejs, performance, webgl, lighthouse]
status: accepted
date: 2026-11-19
---
# Ambiente PMREM pré-calculado na vitrine

O PMREM é gerado uma vez por scripts/bake-environment.mjs (Chromium) e gravado num .hdr; o site carrega como CompressedCubeTexture com isPMREMTexture, sem PMREMGenerator. O stage só renderiza depois do compileAsync.

## Contexto

## Alternativas

## Consequências

## Relacionados
- [[_Decisions]]
- [[Vitrine Orbe One]]
- [[HDRI pequeno carregado antes do compile na vitrine]]
