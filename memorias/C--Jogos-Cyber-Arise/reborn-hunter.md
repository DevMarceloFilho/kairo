---
name: reborn-hunter
description: "Reborn Hunter (C:\\Rebornete) - outro cliente de Cyber Hunter do usuario, Rust/Bevy (nao NeoX); onde estao config, logs e a otimizacao feita"
metadata:
  node_type: memory
  type: project
  originSessionId: bcd3df45-86fa-47bf-8150-e965ae11e4e0
  modified: 2026-11-21T21:33:12.028Z
---

Instalacao atual: `C:\Rebornete` (launcher `Reborn Hunter.exe` = `dados\bin\client.exe`, mesmo binario). Antiga: `C:\RebornHunter` (9,8 GB, de 26/10) + launcher em AppData\Local\RebornHunter, para onde aponta o atalho antigo "Reborn Hunter".

- Motor proprio em Rust + Bevy (wgpu, Vulkan/DX12), recursos em `dados\recursos_*.rpk` (cabecalho RBRK, indice no fim: u16 len, nome, u64 pos, u32 csize, u32 usize, u32 flag). O mod_leve do Cyber Arise NAO se aplica.
- `usuario\config.ini` [graphic_setting]: beta_lite (Modo leve), reborn_desempenho, reborn_grass, reborn_render_api (0 DX12, 1 Vulkan), reborn_render_lines (0/720/540), reborn_view_range, fps_limit_pc. Em 21/11/2026 liguei beta_lite=1, reborn_desempenho=1, grama 0 (backup em `_otimizacao\backup`).
- `usuario\registro.log` mede travadas (hitch frame main/render, slow: read). Gargalo medido: leituras pequenas de sfx/ui/item presas na fila atras do streaming; cache do Windows resolve. `_otimizacao\precarregar.py` le ~1,3 GB para o cache; `jogar_reborn.ps1` + atalho "Reborn Hunter Otimizado" (prioridade Alta, pre-carga a cada 5 min).

**Why:** evita confundir com o Cyber Arise (NeoX) e redescobrir o formato.
**How to apply:** para medir melhora, comparar "slow: read >=100 ms" e "hitch frame >=200 ms" por partida nos registro*.log. Relacionado: [[cyber-arise-mod-leve]].
