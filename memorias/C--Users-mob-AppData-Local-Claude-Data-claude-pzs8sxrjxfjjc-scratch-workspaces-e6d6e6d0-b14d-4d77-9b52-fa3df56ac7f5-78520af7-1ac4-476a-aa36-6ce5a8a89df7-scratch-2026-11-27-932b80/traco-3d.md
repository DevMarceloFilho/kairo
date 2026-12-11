---
name: traco-3d
description: Estilo aprovado em 2026-12-04 para vídeo longo educativo — nosso traço 2D como cartão iluminado dentro de mundo 3D toon (Remotion + three.js)
metadata:
  node_type: memory
  type: project
  originSessionId: d8e1d18d-6a33-4704-ba55-4fea97960115
  modified: 2026-12-04T15:28:28.007Z
---

Em 2026-12-04 o usuário aprovou o estilo "nosso traço em 3D" para o vídeo longo "E se você ficasse 11 dias SEM DORMIR?". O projeto fica em `~/shorts/sono/`:
- `ROTEIRO.md`: roteiro aprovado;
- `motor/`: motor 2D com o elenco em `web/voce.js` (Você com controle de cansaço de 0 a 1, o garoto de 1964 e o cientista);
- `3d/`: projeto Remotion + three.js. O mundo fica em `src/sono/world.tsx`, a cena de teste aprovada em `src/sono/Teste.tsx`, e o elenco 2D está copiado em `src/traco/`.

Técnica do cartão (componente `Card`):
- o personagem desenhado no canvas vira textura de um plano;
- o plano gira só no eixo Y para a câmera;
- usa material toon com mapa de normais em cilindro, para pegar a luz da cena como se tivesse volume;
- projeta sombra recortada pela silhueta (`customDepthMaterial`/`customDistanceMaterial`).

O mundo usa caixas toon com contorno de tinta e luzes reais com sombras (abajur quente + janela fria). A câmera nunca para.

**Render:** `npx remotion render <id> out.mp4 --gl=angle --concurrency=4`. Com concorrência maior, o Chrome fica sem memória. Medido: 5 s levam 82 s.

**Playwright:** o motor 2D usa a cópia em `C:/Users/mob/career-ops/node_modules/playwright`, porque o cache do plugin sumiu.

**How to apply:** use isto para vídeos longos educativos nesse estilo. O elenco 2D é editado em `motor/web/voce.js` e copiado para `3d/src/traco/`. Ver [[playbook-viral]] e [[so-narracao]].
