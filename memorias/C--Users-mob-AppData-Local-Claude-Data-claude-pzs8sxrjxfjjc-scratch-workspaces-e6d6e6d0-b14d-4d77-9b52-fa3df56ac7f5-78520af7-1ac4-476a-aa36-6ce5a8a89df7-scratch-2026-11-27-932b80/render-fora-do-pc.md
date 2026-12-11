---
name: render-fora-do-pc
description: Vídeos longos devem ser renderizados na nuvem ou fora do PC do usuário; o PC dele não aguenta
metadata:
  node_type: memory
  type: feedback
  originSessionId: d8e1d18d-6a33-4704-ba55-4fea97960115
  modified: 2026-12-06T17:05:18.961Z
---

Para os próximos vídeos, o render pesado vai para a nuvem ou outro lugar, não para o PC do usuário (dito em 2026-12-06, depois de 2 dias travados no doc alemão DDR de 17 min).

**Why:** o PC (Xeon E5-2680 v2, 16 GB, AMD RX590, Windows Defender ativo) engasgou com Remotion: cada render copia a pasta public (~1,4 GB) para o temp, o Defender varre, o disco satura e tudo fica de 10 a 100 vezes mais lento. TaskStop não mata o script filho e sobram cópias do render brigando.

**How to apply:**
- Proponha render em nuvem antes de começar, com custo estimado e aprovação, ou mídia leve com render ffmpeg-only.
- Se for local: bundle uma vez só (`npx remotion bundle`), `--gl=vulkan`, Chromium em `~/shorts/ddr/browser`, blocos com processo novo e, depois de parar, matar render_blocos/remotion/chrome-headless.

Ver [[traco-3d]] e [[so-narracao]].
