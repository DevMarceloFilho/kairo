---
name: maos-e-pegada
description: Mãos em bolinha sutil (como os pés), cotovelo para baixo/fora, espada reta na mão com braço ao lado do corpo
metadata:
  type: feedback
---

Mãos dos personagens: **bolinha sutil, no mesmo traço dos pés** (sem dedos). Ao segurar algo, a bolinha fica por cima do cabo.
Cotovelo sempre dobra para baixo e para fora — nunca arqueado para cima ("braço virado ao contrário").
Segurando espada parado: braço solto ao lado do corpo, mão na altura do quadril, espada reta saindo da mão na diagonal para fora (~35°). Erguida: mão acima da cabeça, espada reta para cima. Nunca girar a espada dentro da mão nem passar na frente do rosto.

**Why:** em 2026-11-28 ("O Destino de Kael") o usuário reclamou do braço invertido e da pegada "bugada"; aprovou a mão em bolinha ("fica melhor") e desenhou a pose do braço com a espada.

**How to apply:** motor Traço de Vela v2 já tem `HAND_STYLE = 'ball'` (chars.js), escolha automática do cotovelo (rig.js) e `hrAbs` para o ângulo do objeto. Mandar close das mãos na revisão. Ver [[so-narracao]].
