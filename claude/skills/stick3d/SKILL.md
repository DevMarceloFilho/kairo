---
name: stick3d
description: Vídeo vertical de bonecos palito 2D em mundo 3D toon, com Remotion.
triggers: /stick3d, stick figure 3d, boneco palito 3d, stickman 3d, rick's clips, historinha de palitinho, stick-in-3d
---

# stick3d — fábrica de vídeos "Stick-in-3D"

O pack completo está em `pack/` nesta pasta (somente leitura; é o modelo). O estilo é bonecos palito 2D grossos num mundo 3D toon com contorno de tinta e câmera cinematográfica, em 9:16, 720x1280, 30 fps, com legendas sincronizadas palavra por palavra.

## Uso
1. **Workspace:** use `~/shorts/stick3d/` (já preparado). Se não existir, copie `pack/` para lá e rode o setup (passo 2).
2. **Setup:** já feito em `~/shorts/stick3d` (engine com node_modules, `sfx/`, `.gl-flag`=swangle). Para um workspace novo no Windows:
   - Python: venv com Python 3.12 (`py -3.12 -m venv .venv`; `.venv/Scripts/python -m pip install pocketsphinx numpy pillow`). O pocketsphinx não tem wheel para o 3.15.
   - Rode as ferramentas Python com `.venv/Scripts/python`, nunca com `python3`.
   - `remotion.config.ts` e `tools/voice/align.py` do pack já trazem as correções para Windows (Chromium do Playwright e pasta temporária).
   - Não rode o `setup.sh` inteiro: ele usa `bc` e `python3`.
   - Render: use `--gl=angle` (não swangle). Medido em 2026-11-27 no PC do usuário (AMD RX590, 20 threads): 30 quadros em 19 s com angle contra 45 s com swangle. Sem NVIDIA, o `setup.sh` escolhe swangle por engano; corrija o `.gl-flag`.
3. **Siga `MASTER-PROMPT.md`** do workspace: leia os arquivos de `rules/`, peça só o roteiro e o voiceover, e rode `python tools/prep_voice.py <voz> <script.txt>`. Depois: plano, build em `engine/src/videos/<nome>.tsx`, stills, render, mux, entrega com SendUserFile.
4. **Referência de qualidade:** `engine/src/videos/NvidiaV4.tsx`, `style/extra.tsx`, `examples/nvidia-demo/BENCHMARK-quality-v3.mp4` e `examples/demo.mp4`.

## Regras próprias (sobrepõem o MASTER-PROMPT)
- Narração em outro idioma que não inglês: peça o SRT e use `tools/srt_words.py <audio> <srt> engine` (no workspace) no lugar do `prep_voice.py`. Não corta o áudio.
- Série "Hana": reaproveite `engine/src/videos/HanaP1.tsx`.
- Responda em português (o MASTER-PROMPT padrão usa Roman Urdu).
- Histórias e personagens originais. Sem pessoas reais vivas como personagem, sem logos de marca.
- Para ideias e roteiro, ofereça a skill `cartoon-audio-short`, estágios 2 e 3: 10 ideias, fatos verificados, cerca de 3,7 palavras/s.
- Cada pose ou prop novo vai para `style/` e é registrado em `rules/ACTION-LIBRARY.md` do workspace.
