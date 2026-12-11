---
type: doc
tags: [doc, hypit, video]
date: 2026-11-27
---
# hypit - uso

Skill de direção e produção de vídeo; o executável Hypit é separado e ainda não foi instalado.

## Essencial
Chamar `/hypit` ou pedir para clonar/produzir um vídeo. A skill só orienta. Renderizar exige o executável (Node 22.15+); geração exige conta ou chave própria (HypiHub recomendado, pago).

## Exemplo
```
/hypit recrie este vídeo de referência trocando o produto: <arquivo>
```

## Armadilhas
- Instalar executável, WhisperX, `uv` e Providers: pedir aprovação antes.
- Gasto: combinar conta e custo antes de gerar.
- Chaves só via `hypit auth`, nunca no vault.
- `npx skills update` não atualiza a cópia manual.

## Fonte
github.com/hypit-ai/hypit, `skills/hypit/references/environment/distribution.md` (commit e4abc8b)

## Relacionados
- [[_Docs]]
- [[Jarvis]]
- [[Instalar skill hypit sem o executável]]
- [[Instalar executavel Hypit 0.3.5]]
- [[Terror do apagao - clone de formato com historia nova]]
